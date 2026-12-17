# Versatile Control — Fase 1 (publicado 2026-12-17)

App web mobile-first de arquivo único (`index.html` + `logo-vs-simbolo.png`), sem build e sem dependências. Publicado com ok do Fabricio em https://fabregaspcr-del.github.io/versatile-control/ (GitHub Pages, sem crédito Lovable). Repo: https://github.com/fabregaspcr-del/versatile-control (público porque o plano atual não suporta Pages em repo privado; voltar a privado exige migrar a hospedagem, ex. Lovable).

## Como abrir/testar
- Abrir `index.html` no navegador (celular ou PC), ou servir a pasta: `python3 -m http.server 8765` dentro de `app/` e abrir `http://127.0.0.1:8765`.
- Primeiro acesso: o próprio Fabricio cria a senha (mín. 4 caracteres). Fica guardada como hash no aparelho (localStorage); trocar em **Taxas → Trocar senha de acesso**. Não há senha de teste embutida.
- Tela vazia oferece **Ver com pedidos de exemplo** (3 pedidos marcados EXEMPLO). Apagar em **Taxas → Apagar pedidos de exemplo**.

## O que funciona
- Fila única de pedidos por canal (Shopee, Mercado Livre, TikTok Shop, Nuvemshop, WhatsApp), ordenada por prazo de postagem; resumo postar hoje / em aberto / lucro aberto; filtros.
- Cadastro rápido: canal, nº do pedido externo (com trava anti-duplicado canal+nº), cliente, tipo (Pronta entrega/Personalizado/Revendedor), etapa (Arte/Produção/Aguardando etiqueta/Separado/Despachado/Cancelado), prazo Hoje/Amanhã/data, venda/custo/frete, taxa padrão configurável por canal, lucro calculado ao vivo, observação.
- Troca de etapa com 1 toque no card; editar/apagar pedido.
- Atalhos diretos para painéis de pedidos/etiquetas de cada canal + botão "Abrir <canal> / etiqueta" em cada pedido.
- Identidade preto/cimento #B7B2AC/off-white, laranja #FF8933 só em atenção/prazo/ação principal; símbolo VS autêntico + escrita VERSATILE CONTROL.
- Dados persistidos em localStorage neste aparelho (`vc_pedidos_v1`, `vc_taxas_v1`).

## Limitações da Fase 1
- Cadastro manual: sem integração automática com marketplaces e sem nota fiscal (por plano).
- Dados só neste navegador/aparelho: limpar dados do navegador apaga os pedidos; não sincroniza entre celular e PC.
- Login é trava simples local, não segurança de servidor.
- Links dos painéis são as telas gerais de pedidos de cada plataforma; podem pedir login na plataforma.

## Próximo passo para publicar (só com ok definitivo)
1. Criar repo GitHub `versatile-control` e subir `app/` (padrão dos projetos anteriores: editar por GitHub).
2. Importar no Lovable a partir do GitHub ou publicar como site estático/PWA; só então ele abre pelo link no celular e instala na tela inicial.
3. Fase 2: banco/login reais (Supabase/Lovable Cloud) + integração Mercado Livre quando a aplicação sair da revisão, reaproveitando canal + id_pedido_externo já no modelo.
