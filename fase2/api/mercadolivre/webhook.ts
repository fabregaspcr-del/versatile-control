// Esqueleto webhook Mercado Livre — só ativar após aprovação da aplicação.
// ML envia {topic, resource, user_id, application_id, sent, attempts}.
// Responder 200 rápido, gravar webhook_eventos, processar async:
// buscar resource com access_token da conexão, upsert pedidos (canal,id_pedido_externo).
export async function POST(req: Request) {
  const payload = await req.json().catch(() => ({}));
  // TODO(fase2): validar application_id, persistir evento, enfileirar busca do pedido.
  return new Response(JSON.stringify({ ok: true, recebido: true, topico: payload?.topic ?? null }), {
    status: 200, headers: { "content-type": "application/json" },
  });
}
