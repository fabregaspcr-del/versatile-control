# Aplicações plataformas — Versatile Control (2026-12-17)

Autorizado por Fabricio 2026-12-17 06:07: mandar análise já na fase 1.
Nada pago, nenhum crédito Lovable, nenhum segredo neste arquivo.

## Dados do app (usar nas aplicações)
- Nome: Versatile Control
- Finalidade: fila única de pedidos da própria loja Versatile Store (Shopee, Mercado Livre, TikTok Shop, Nuvemshop), status de postagem/etiqueta, lucro por pedido. Uso interno, própria loja.
- Site: https://fabregaspcr-del.github.io/versatile-control/
- Redirect (a confirmar na hospedagem fase 2): domínio do site acima; callback /api/<canal>/callback quando backend Lovable estiver no ar.

## Shopee Open Platform
- Portal: open.shopee.com > Console > App Management > App List
- Conta: Shopee Seller > Registered Business Seller (MEI/CNPJ, documentos válidos)
- App: Seller In-house System (categoria NÃO muda depois)
- Escopos/uso: pedidos (order list/detail, push status), logística/etiqueta, escrow/taxa
- Login salvo no cofre: sim (shopee.com.br)
- Bloqueios prováveis: 1 pedido últimos 30 dias (loja 0 pedidos em 17/12); código no celular na autorização da loja; documentos empresa
- Status: NÃO submetido por este agente (sem navegador ao vivo); pronto para submeter no navegador com login salvo

## TikTok Shop Partner Center
- Portal: partner.tiktokshop.com (fora dos EUA)
- Conta: seller developer, mesmo e-mail da loja, loja ativa verificada
- App: Custom App / personalizado, só própria loja, mercado Brasil, vendedor local
- Escopos: Order Information, Fulfillment Basic, Logistics Basic, Finance Information
- Login salvo no cofre: sim (tiktok.com) — conferir se é o e-mail proprietário da loja; login TikTok limitado a 1 tentativa (advertência)
- Bloqueio provável: Account Manager vinculado (não confirmado)
- Status: NÃO submetido por este agente (sem navegador ao vivo); pronto para submeter

## Mercado Livre
- Aplicação Versatile Revendedores criada 2026-12-15, em revisão, segurança 70%
- Sem e-mail de aprovação até 2026-12-17
- Login salvo no cofre p/ mercadolivre.com.br: não localizado
- Status: aguardando revisão; nada a submeter de novo
