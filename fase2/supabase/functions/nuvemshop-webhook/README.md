# Nuvemshop → Versatile Control (webhook)

Edge Function do Supabase que recebe `order/created` e `order/paid` da
Nuvemshop, valida a assinatura HMAC (`x-linkedstore-hmac-sha256`, com o
`client_secret` do app parceiro), busca o pedido completo na API
(`GET /2025-03/{store_id}/orders/{id}`) e faz upsert em `public.pedidos`
com `canal='nuvemshop'` e `id_pedido_externo` = id do pedido (sem duplicar;
reenvio do mesmo evento atualiza a linha e não regride a etapa já trabalhada).
Todo evento válido também fica registrado em `webhook_eventos`.

Projeto Supabase: `wsjirildsbkxhfhnmcok` (versatile-control, sa-east-1).

**URL final esperada da function:**

```
https://wsjirildsbkxhfhnmcok.supabase.co/functions/v1/nuvemshop-webhook
```

## Secrets necessários (nunca no repo/chat)

| Secret | O que é |
| --- | --- |
| `NUVEMSHOP_APP_SECRET` | `client_secret` do app no Portal de Parceiros (assina o HMAC) |
| `NUVEMSHOP_ACCESS_TOKEN` | token OAuth da loja após instalar o app |
| `NUVEMSHOP_STORE_ID` | (recomendado) id da loja; rejeita webhook de outra loja |
| `OWNER_ID` | (opcional) uuid do usuário dono; sem ele usa o primeiro profile (Fabricio) |
| `NUVEMSHOP_USER_AGENT` | (opcional) identificação exigida pela API, ex. `Versatile Control (email)` |

`SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` já vêm injetados pelo Supabase
nas Edge Functions; não cadastrar manualmente.

```bash
supabase secrets set --project-ref wsjirildsbkxhfhnmcok \
  NUVEMSHOP_APP_SECRET=... \
  NUVEMSHOP_ACCESS_TOKEN=... \
  NUVEMSHOP_STORE_ID=...
```

## Deploy

A function precisa aceitar chamada sem JWT (quem chama é a Nuvemshop;
a autenticação é o HMAC). O `config.toml` ao lado já traz `verify_jwt = false`.

```bash
# a partir de fase2/ (pasta que contém supabase/functions/...)
supabase functions deploy nuvemshop-webhook \
  --project-ref wsjirildsbkxhfhnmcok --no-verify-jwt
```

Sem CLI: Dashboard Supabase → Edge Functions → Deploy new function →
nome `nuvemshop-webhook`, colar `index.ts`, desligar "Verify JWT".

## Registrar os webhooks na Nuvemshop

Com o app instalado na loja (escopo de leitura de pedidos), cadastrar um
webhook por evento apontando para a URL acima:

```bash
curl -X POST "https://api.nuvemshop.com.br/2025-03/{store_id}/webhooks" \
  -H "Authorization: Bearer {access_token}" \
  -H "User-Agent: Versatile Control (email)" \
  -H "Content-Type: application/json" \
  -d '{"event":"order/created","url":"https://wsjirildsbkxhfhnmcok.supabase.co/functions/v1/nuvemshop-webhook"}'
# repetir com "order/paid"
```

## Teste

1. Fazer pedido de teste na loja (ou marcar um como pago no Admin).
2. Conferir no Control: pedido canal Nuvemshop na fila, etapa
   "aguardando etiqueta", valor/cliente/itens preenchidos, custo 0 para ajustar.
3. Se não cair: Supabase → Edge Functions → nuvemshop-webhook → Logs;
   e tabela `webhook_eventos` (evento chegou? `processado`?).
   Assinatura inválida = `NUVEMSHOP_APP_SECRET` errado (é o secret do app,
   não o token da loja).

## Pré-requisitos fora do código

1. Conta no Portal de Parceiros da Nuvemshop e app criado (leitura de pedidos).
2. Instalar o app na loja Versatile Store e guardar `store_id` + access token.
3. Cadastrar os secrets e fazer deploy (acima), registrar os 2 webhooks.
4. Pedido real de teste antes de confiar no automático.
