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
