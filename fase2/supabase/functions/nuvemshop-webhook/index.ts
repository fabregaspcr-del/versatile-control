// Versatile Control — receptor de webhook Nuvemshop (Supabase Edge Function)
// Eventos: order/created e order/paid.
// Fluxo: valida HMAC -> registra evento -> busca pedido na API Nuvemshop ->
// upsert em public.pedidos (canal=nuvemshop, id_pedido_externo único por dono).
// Segredos só via env/Secrets do Supabase. Nada de segredo neste arquivo.

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const APP_SECRET = Deno.env.get("NUVEMSHOP_APP_SECRET") ?? ""; // client_secret do app parceiro
const ACCESS_TOKEN = Deno.env.get("NUVEMSHOP_ACCESS_TOKEN") ?? ""; // token da loja (OAuth)
const STORE_ID_ENV = Deno.env.get("NUVEMSHOP_STORE_ID") ?? ""; // opcional: trava loja esperada
const OWNER_ID_ENV = Deno.env.get("OWNER_ID") ?? ""; // opcional: dono dos pedidos
const USER_AGENT = Deno.env.get("NUVEMSHOP_USER_AGENT") ??
  "Versatile Control (contato: loja)";

const EVENTOS_ACEITOS = new Set(["order/created", "order/paid"]);

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function hex(bytes: ArrayBuffer): string {
  return [...new Uint8Array(bytes)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Comparação em tempo constante (evita vazar a assinatura por timing).
function igualSeguro(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hmacValido(rawBody: string, assinatura: string): Promise<boolean> {
  if (!APP_SECRET || !assinatura) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(APP_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(rawBody),
  );
  return igualSeguro(hex(sig), assinatura.trim().toLowerCase());
}

// REST do Supabase com service_role (ignora RLS; só servidor).
async function sb(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SERVICE_KEY,
      authorization: `Bearer ${SERVICE_KEY}`,
      "content-type": "application/json",
      ...(init.headers ?? {}),
    },
  });
}

async function resolverOwnerId(): Promise<string | null> {
  if (OWNER_ID_ENV) return OWNER_ID_ENV;
  // Sem OWNER_ID: primeiro profile criado (Fabricio, admin inicial).
  const r = await sb("profiles?select=id&order=criado_em.asc&limit=1");
  if (!r.ok) return null;
  const rows = await r.json().catch(() => []);
  return rows?.[0]?.id ?? null;
}

function numero(v: unknown): number {
  const n = typeof v === "string" ? parseFloat(v) : (v as number);
  return Number.isFinite(n) ? n : 0;
}

function resumoItens(order: Record<string, unknown>): string {
  const produtos = Array.isArray(order.products) ? order.products : [];
  return produtos
    .map((p: Record<string, unknown>) =>
      `${p.quantity ?? 1}x ${p.name ?? "item"}`
    )
    .join("; ")
    .slice(0, 500);
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ ok: false, erro: "metodo" }, 405);
  if (!SUPABASE_URL || !SERVICE_KEY || !APP_SECRET || !ACCESS_TOKEN) {
    console.error("secrets faltando (SUPABASE_*/NUVEMSHOP_*)");
    return json({ ok: false, erro: "configuracao" }, 500);
  }

  // HMAC sobre o corpo original, antes de qualquer parse.
  const raw = await req.text();
  const assinatura = req.headers.get("x-linkedstore-hmac-sha256") ?? "";
  if (!(await hmacValido(raw, assinatura))) {
    return json({ ok: false, erro: "assinatura invalida" }, 401);
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(raw);
  } catch {
    return json({ ok: false, erro: "json invalido" }, 400);
  }

  const evento = String(payload.event ?? "");
  const storeId = String(payload.store_id ?? "");
  const orderId = String(payload.id ?? payload.order_id ?? "");

  // Registra todo evento válido (auditoria/idempotência), mesmo ignorado.
  await sb("webhook_eventos", {
    method: "POST",
    headers: { prefer: "return=minimal" },
    body: JSON.stringify({
      canal: "nuvemshop",
      topico: evento,
      recurso: orderId,
      payload,
      processado: false,
    }),
  }).catch(() => null);

  if (!EVENTOS_ACEITOS.has(evento)) {
    return json({ ok: true, ignorado: evento });
  }
  if (!storeId || !orderId) return json({ ok: false, erro: "sem store/order" }, 400);
  if (STORE_ID_ENV && storeId !== STORE_ID_ENV) {
    return json({ ok: false, erro: "loja inesperada" }, 403);
  }

  // Busca o pedido completo na API Nuvemshop (webhook só traz id).
  const api = await fetch(
    `https://api.nuvemshop.com.br/2025-03/${storeId}/orders/${orderId}`,
    {
      headers: {
        authorization: `Bearer ${ACCESS_TOKEN}`,
        "user-agent": USER_AGENT,
        accept: "application/json",
      },
    },
  );
  if (!api.ok) {
    console.error("nuvemshop api", api.status);
    // 502 faz a Nuvemshop reenviar depois; evento já ficou registrado.
    return json({ ok: false, erro: "api nuvemshop", status: api.status }, 502);
  }
  const order = await api.json() as Record<string, unknown>;

  const ownerId = await resolverOwnerId();
  if (!ownerId) return json({ ok: false, erro: "sem dono (OWNER_ID/profile)" }, 500);

  const total = numero(order.total);
  const subtotal = numero(order.subtotal);
  const desconto = numero(order.discount);
  // Frete cobrado do cliente, quando a API expõe; senão estima total-subtotal+desconto.
  const frete = Math.max(
    0,
    numero(order.shipping_cost_customer) ||
      (total - subtotal + desconto > 0 ? total - subtotal + desconto : 0),
  );

  const linha = {
    owner_id: ownerId,
    canal: "nuvemshop",
    id_pedido_externo: String(order.id ?? orderId),
    cliente: (order.contact_name as string) ?? null,
    tipo: "pronta_entrega",
    etapa: "aguardando_etiqueta",
    valor_venda: total,
    custo: 0, // Fabricio ajusta no Control (custo não vem da Nuvemshop)
    taxa: 0, // taxa do canal configurada no Control
    frete,
    observacao: [
      order.number ? `Nuvemshop #${order.number}` : "Nuvemshop",
      evento === "order/paid" ? "pago" : "criado",
      resumoItens(order),
    ].filter(Boolean).join(" · ").slice(0, 1000),
    exemplo: false,
    payload_bruto: order,
  };

  // Upsert manual (índice único é parcial: where id_pedido_externo <> '';
  // select-then-write evita depender de inferência de ON CONFLICT).
  const q = `pedidos?select=id&owner_id=eq.${ownerId}` +
    `&canal=eq.nuvemshop&id_pedido_externo=eq.${encodeURIComponent(linha.id_pedido_externo)}&limit=1`;
  const existente = await sb(q);
  const rows = existente.ok ? await existente.json().catch(() => []) : [];

  let gravou: Response;
  if (rows?.[0]?.id) {
    // Atualiza valores, mas não regride etapa já trabalhada no Control.
    const { etapa: _etapa, ...atualizacao } = linha;
    gravou = await sb(`pedidos?id=eq.${rows[0].id}`, {
      method: "PATCH",
      headers: { prefer: "return=minimal" },
      body: JSON.stringify(atualizacao),
    });
  } else {
    gravou = await sb("pedidos", {
      method: "POST",
      headers: { prefer: "return=minimal" },
      body: JSON.stringify(linha),
    });
  }
  if (!gravou.ok) {
    console.error("gravar pedido", gravou.status, await gravou.text().catch(() => ""));
    return json({ ok: false, erro: "gravar pedido" }, 502);
  }

  await sb(
    `webhook_eventos?canal=eq.nuvemshop&recurso=eq.${encodeURIComponent(orderId)}&processado=eq.false`,
    {
      method: "PATCH",
      headers: { prefer: "return=minimal" },
      body: JSON.stringify({ processado: true }),
    },
  ).catch(() => null);

  return json({ ok: true, evento, pedido: linha.id_pedido_externo });
});
