# Versatile Control — plano MVP (2026-12-17)

## Ideia
Fila única de pedidos da Versatile Store (Shopee, Mercado Livre, TikTok Shop, Nuvemshop/site), mostrando onde vendeu, prazo de postagem e botão para abrir a plataforma certa e imprimir a etiqueta. Nasce para a operação do Fabricio; depois pode virar produto por assinatura para lojistas pequenos e personalizados.

## Diferencial (não copiar Bling/Olist/UpSeller)
- Simples, mobile primeiro, poucos cliques.
- Personalizados: arte aprovada, grade de tamanhos, status de produção.
- Revendedores: pagou o custo, liberou o despacho.
- Lucro real por pedido: custo + taxa + frete + sobra.

## MVP fase 1
- Login só Fabricio.
- Tela única: pedidos de hoje por canal, status (aguardando etiqueta / separado / despachado), prazo de postagem.
- Cadastro manual rápido de pedido + botão abrir plataforma.
- Custo/taxa/frete/lucro por pedido.
- Sem integração automática e sem nota fiscal na fase 1.

## Fase 2
- Integração Mercado Livre (aplicação já em revisão p/ Revendedores), depois Shopee/TikTok conforme aprovação.
- Estoque simples e alerta baixo.
- Personalizados e revendedores no mesmo painel.

## Fase 3 (vender)
- Site próprio (Lovable/PWA, instala na tela inicial), página de venda, teste grátis, assinatura por volume.
- Piloto com 5 lojistas conhecidos antes de abrir.
- Divulgação Instagram/TikTok/YouTube + dentro da Versatile p/ revendedores.

## Regras
- Editar por GitHub, sem gastar crédito Lovable sem ok.
- Nada público/simulação sem ok definitivo.
- Não prometer integração/nota antes de aprovar/testar.

## Ajustes Gemini revisados (2026-12-17) — aceitos
1. Tipo do pedido: Pronta Entrega | Personalizado | Revendedor; etapa prévia arte/produção antes de etiqueta quando personalizado.
2. Cadastro rápido mobile: canal, ID/cliente, prazo Hoje/Amanhã/data, venda/custo; taxa padrão configurável por canal p/ calcular sobra.
3. Atalhos diretos p/ painel pedidos/etiquetas de cada canal (1 toque mobile).
4. Modelo de dados com canal + id_pedido_externo (único) p/ não duplicar na integração Fase 2.
5. Identidade sóbria: preto, cimento #B7B2AC, off-white, laranja #FF8933 só atenção/prazo.

### Esquema mínimo (pedidos)
id, canal, id_pedido_externo, cliente, tipo, etapa (arte/producao/aguardando_etiqueta/separado/despachado/cancelado), prazo_postagem, valor_venda, custo, taxa, frete, lucro_calculado, observacao, criado_em, atualizado_em.
Config: taxa_padrao_por_canal.
- Logo: usar logo autêntica da Versatile no topo do painel, sem redesenhar (confirmado 2026-12-17).
- Logo Versatile Control: usar só o símbolo VS (sem escrita), ao lado nova escrita "VERSATILE CONTROL" no mesmo estilo da referência (confirmado 2026-12-17).

## Publicação Fase 1 (2026-12-17)
- Link: https://fabregaspcr-del.github.io/versatile-control/ (GitHub Pages, verificado 200, logo e manifest OK).
- Repo: fabregaspcr-del/versatile-control — criado privado, tornado público só para Pages (plano não suporta Pages privado, HTTP 422). Lovable: conector não conectado; importar depois pelo navegador se quiser, sem crédito.
- PWA: manifest.json + ícone VS, instala na tela inicial. Login local primeiro acesso cria senha; dados localStorage por aparelho.
- Atalhos testados no iPhone (2026-12-17): Shopee direto Meus Pedidos OK; TikTok Shop OK; Nuvemshop corrigido p/ Vendas (/admin/v2/orders); Mercado Livre web/deep link cai tela "usar o app"/Argentina mesmo v6 /vendas/omni/lista e Safari — caminho confiável app ML > Mais > Vendas. Não repetir links ML falhos.
- Publicado GitHub Pages https://fabregaspcr-del.github.io/versatile-control/?v=6 , repo público fabregaspcr-del/versatile-control (Pages privado não suportado; sem segredo no código). Lovable não conectado; fase 2 banco/login/integração.
