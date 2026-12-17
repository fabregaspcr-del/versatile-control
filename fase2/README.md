# Versatile Control — Fase 2 (pedido automático)

Estado em 2026-12-17: estrutura pronta, **nenhum canal aprovado ainda para pedido automático**.
Não prometer automático antes de aprovação + teste com pedido real.

## Mercado Livre
- Aplicação "Versatile Revendedores" criada 2026-12-15, em revisão, segurança 70%.
- Checado 2026-12-16: ainda em revisão. E-mail 2026-12-17: nenhum aviso de aprovação (só alertas de acesso/pergunta em anúncio).
- Base OAuth já existe no projeto Revendedores (connect/callback/status/webhook, tabelas de conexão/eventos).
- Falta: aprovação → Client ID/Secret nos Secrets (nunca repo/chat) → PKCE → conectar conta do Fabricio → webhook de pedidos → upsert em `pedidos` → teste.
- Escopos pedidos: read/write/offline_access.

## Shopee (Open Platform)
- Conta desenvolvedor: no Brasil, vendedor empresa registrada (MEI/CNPJ), documentos válidos e **pelo menos 1 pedido nos últimos 30 dias**; pessoa física fechada.
- App tipo **Seller In-house System** (própria loja; categoria não muda depois).
- Go Live com análise (~24-48h após envio), domínio de redirect + IP whitelist (sem whitelist, dados do comprador mascarados).
- Loja autoriza (7-365 dias); access_token 4h, refresh 30 dias uso único; assinatura HMAC-SHA256.
- Pedidos: get_order_list/get_order_detail + push (set_app_push_config); taxa real via get_escrow_detail.
- Bloqueio atual provável: sem pedido Shopee recente (loja 0 pedidos em 2026-12-17) → pode travar cadastro desenvolvedor.

## TikTok Shop (Partner Center)
- Seller developer: loja ativa + Account Manager vinculado + mesmo e-mail da loja; app personalizado só própria loja.
- Escopos: Order Information, Fulfillment Basic, Logistics Basic, Finance Information (só pedir os necessários).
- OAuth, access_token ~7 dias, webhook; revisão pode levar dias/semanas conforme tipo.
- Falta confirmar: tem Account Manager? Se não, pedir suporte Seller Center.

## Arquivos
- `schema.sql` pedidos canal+id_externo único, conexões, webhook_eventos, taxas.
- `.env.example` variáveis sem segredo.
- `api/mercadolivre/webhook.ts` e `callback.ts` esqueletos.

## Só Fabricio pode fazer
1. ML: aguardar aprovação (nada a fazer; conferir DevCenter se pedir algo).
2. Shopee: confirmar 1 pedido últimos 30 dias ou fazer primeira venda; autorizar app com login da loja + código celular.
3. TikTok: confirmar Account Manager / autorizar no Partner Center com login proprietário.

## Banco + login reais (v7, 2026-12-17)
Código completo e publicado: `app/index.html` v7 + `app/config.js`, `schema.sql`
com `owner_id`, RLS por usuário, trigger de perfil/taxas padrão, anti-duplicado
canal+nº externo. Com `config.js` preenchido: login e-mail/senha (cadastro/entrar),
fila e taxas lendo/gravando no banco, importação dos pedidos locais não-exemplo
na primeira entrada, troca de senha da conta. Sem config: modo local v6 com aviso
claro na tela (fallback, nada quebra).

Falta só conectar o projeto (exige navegador/login, Lovable conector not_connected):
1. Lovable: importar repo fabregaspcr-del/versatile-control (ou criar projeto e
   conectar GitHub) e ativar Lovable Cloud — OU supabase.com: New project (free).
2. SQL Editor: colar e rodar `fase2/schema.sql` inteiro.
3. Authentication: manter e-mail/senha; desligar confirmação de e-mail se quiser
   entrar direto no cadastro (ou confirmar pelo e-mail).
4. Copiar Project URL + anon key para `app/config.js` (anon é pública, RLS protege;
   service_role nunca no navegador/repo) e publicar.
5. Abrir ?v=7, criar conta, cadastrar pedido teste, abrir em outro aparelho e
   conferir que caiu lá. Depois conectar ML quando a aplicação aprovar
   (Client ID/Secret só nos Secrets do servidor).
