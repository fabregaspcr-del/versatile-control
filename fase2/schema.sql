-- Versatile Control Fase 2 — schema (Postgres/Supabase)
-- Pedido automático só entra após aprovação de cada canal. Sem segredos aqui.
create table if not exists pedidos (
  id uuid primary key default gen_random_uuid(),
  canal text not null check (canal in ('mercadolivre','shopee','tiktok','nuvemshop','whatsapp','manual')),
  id_pedido_externo text not null,
  cliente text,
  tipo text not null default 'pronta_entrega' check (tipo in ('pronta_entrega','personalizado','revendedor')),
  etapa text not null default 'aguardando_etiqueta' check (etapa in ('arte','producao','aguardando_etiqueta','separado','despachado','cancelado')),
  prazo_postagem date,
  valor_venda numeric(12,2), custo numeric(12,2), taxa numeric(12,2), frete numeric(12,2),
  lucro_calculado numeric(12,2) generated always as (coalesce(valor_venda,0)-coalesce(custo,0)-coalesce(taxa,0)-coalesce(frete,0)) stored,
  observacao text, payload_bruto jsonb,
  criado_em timestamptz not null default now(), atualizado_em timestamptz not null default now(),
  unique (canal, id_pedido_externo)
);
create table if not exists canal_conexoes (
  id uuid primary key default gen_random_uuid(),
  canal text not null unique, conta_externa_id text,
  access_token_cifrado text, refresh_token_cifrado text, expira_em timestamptz,
  escopos text[], atualizado_em timestamptz not null default now()
);
create table if not exists webhook_eventos (
  id uuid primary key default gen_random_uuid(),
  canal text not null, topico text, recurso text, payload jsonb not null,
  processado boolean not null default false, recebido_em timestamptz not null default now()
);
create table if not exists taxas_canal (
  canal text primary key, taxa_percentual numeric(6,3) not null default 0
);
insert into taxas_canal values ('shopee',20),('mercadolivre',14),('tiktok',14),('nuvemshop',0),('whatsapp',0)
on conflict (canal) do nothing;
