// Esqueleto OAuth ML (PKCE) — requer MERCADOLIVRE_CLIENT_ID/SECRET aprovados.
// TODO: trocar code+code_verifier por tokens, cifrar e salvar canal_conexoes.
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code");
  if (!code) return new Response("sem code", { status: 400 });
  return new Response("callback recebido; troca de token pendente de aprovação ML", { status: 200 });
}
