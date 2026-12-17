-- Versatile Control — schema banco + login reais (Postgres/Supabase ou Lovable Cloud)
-- Rodar inteiro no SQL Editor do Supabase. Idempotente. Sem segredos aqui.
-- Pedido automático (ML/Shopee/TikTok) só entra após aprovação de cada canal.

create extension if not exists pgcrypto;

-- Perfil do dono (1 linha por usuário do Auth)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text,
  criado_em timestamptz not null default now()
);

create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  canal text not null check (canal in ('mercadolivre','shopee','tiktok','nuvemshop','whatsapp','manual')),
  id_pedido_externo text not null default '',
  cliente text,
  tipo text not null default 'pronta_entrega' check (tipo in ('pronta_entrega','personalizado','revendedor')),
  etapa text not null default 'aguardando_etiqueta' check (etapa in ('arte','producao','aguardando_etiqueta','separado','despachado','cancelado')),
  prazo_postagem date,
  valor_venda numeric(12,2) not null default 0,
  custo numeric(12,2) not null default 0,
  taxa numeric(6,3) not null default 0,          -- percentual do canal
  frete numeric(12,2) not null default 0,
  lucro_calculado numeric(12,2) generated always as
    (valor_venda - custo - valor_venda * taxa / 100 - frete) stored,
  observacao text,
  exemplo boolean not null default false,
  payload_bruto jsonb,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
-- Anti-duplicado do pedido automático/manual com número externo
create unique index if not exists pedidos_canal_externo_unico
  on public.pedidos (owner_id, canal, id_pedido_externo)
  where id_pedido_externo <> '';
create index if not exists pedidos_owner_prazo on public.pedidos (owner_id, prazo_postagem);

create table if not exists public.taxas_canal (
  owner_id uuid not null references auth.users(id) on delete cascade,
  canal text not null,
  taxa_percentual numeric(6,3) not null default 0,
  primary key (owner_id, canal)
);

-- Conexões de canal (tokens só cifrados, escritos pelo servidor; nunca pelo navegador)
create table if not exists public.canal_conexoes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  canal text not null,
  conta_externa_id text,
  access_token_cifrado text,
  refresh_token_cifrado text,
  expira_em timestamptz,
  escopos text[],
  atualizado_em timestamptz not null default now(),
  unique (owner_id, canal)
);

create table if not exists public.webhook_eventos (
  id uuid primary key default gen_random_uuid(),
  canal text not null,
  topico text,
  recurso text,
  payload jsonb not null,
  processado boolean not null default false,
  recebido_em timestamptz not null default now()
);

-- atualizado_em automático
create or replace function public.vc_touch() returns trigger
language plpgsql as $$ begin new.atualizado_em = now(); return new; end $$;
drop trigger if exists pedidos_touch on public.pedidos;
create trigger pedidos_touch before update on public.pedidos
  for each row execute function public.vc_touch();

-- Perfil + taxas padrão ao criar usuário
create or replace function public.vc_novo_usuario() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  insert into public.taxas_canal (owner_id, canal, taxa_percentual) values
    (new.id,'shopee',20),(new.id,'mercadolivre',14),(new.id,'tiktok',14),
    (new.id,'nuvemshop',0),(new.id,'whatsapp',0)
  on conflict (owner_id, canal) do nothing;
  return new;
end $$;
drop trigger if exists vc_auth_novo_usuario on auth.users;
create trigger vc_auth_novo_usuario after insert on auth.users
  for each row execute function public.vc_novo_usuario();

-- RLS: cada usuário só vê/mexe nos próprios dados.
-- canal_conexoes/webhook_eventos: sem policy p/ navegador (só service_role no servidor).
alter table public.profiles       enable row level security;
alter table public.pedidos        enable row level security;
alter table public.taxas_canal    enable row level security;
alter table public.canal_conexoes enable row level security;
alter table public.webhook_eventos enable row level security;

drop policy if exists profiles_proprio on public.profiles;
create policy profiles_proprio on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists pedidos_proprio on public.pedidos;
create policy pedidos_proprio on public.pedidos
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists taxas_proprio on public.taxas_canal;
create policy taxas_proprio on public.taxas_canal
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Correção 2026-12-17: banco foi criado com profiles/orders/order_log,
-- mas o app usa pedidos/taxas_canal. Rodar este arquivo inteiro no SQL Editor.
-- Grants para o papel authenticated (RLS continua protegendo linha a linha);
-- anon não recebe acesso às tabelas.
grant select, insert, update, delete on public.profiles    to authenticated;
grant select, insert, update, delete on public.pedidos     to authenticated;
grant select, insert, update, delete on public.taxas_canal to authenticated;
-- canal_conexoes/webhook_eventos: sem grant (só servidor/service_role).
notify pgrst, 'reload schema';
