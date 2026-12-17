-- Versatile Control v15 — tabela de custos por produto (editável no app).
-- Rodar no SQL Editor do Supabase. Idempotente. Sem segredos.
-- Enquanto não rodar, o app usa seed local (custos confirmados 2026-12-17)
-- e salva edições neste aparelho; com a tabela, sincroniza entre aparelhos.

create table if not exists public.custos_produto (
  owner_id uuid not null references auth.users(id) on delete cascade,
  chave text not null,
  nome text not null,
  custo numeric(12,2) not null default 0,
  atualizado_em timestamptz not null default now(),
  primary key (owner_id, chave)
);

alter table public.custos_produto enable row level security;
drop policy if exists custos_proprio on public.custos_produto;
create policy custos_proprio on public.custos_produto
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
grant select, insert, update, delete on public.custos_produto to authenticated;

-- Seed p/ usuários existentes (custos confirmados pelo Fabricio 2026-12-17)
insert into public.custos_produto (owner_id, chave, nome, custo)
select p.id, v.chave, v.nome, v.custo
from public.profiles p
cross join (values
  ('dry_lisa','Dry Fit lisa',14),
  ('dry_personalizada','Dry Fit personalizada',17),
  ('algodao','Algodão 30.1',14),
  ('polo_lisa','Polo lisa',22),
  ('polo_personalizada','Polo personalizada',30),
  ('oversized','Oversized lisa',28),
  ('segunda_pele','Segunda pele',29),
  ('bone','Boné',11),
  ('moletom','Moletom canguru',43),
  ('premium_personalizada','Premium personalizada',32)
) as v(chave,nome,custo)
on conflict (owner_id, chave) do nothing;

notify pgrst, 'reload schema';
