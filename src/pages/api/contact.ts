import type { APIRoute } from 'astro';

// Ruta on-demand: se despliega como Worker de Cloudflare, no se prerenderiza.
export const prerender = false;

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

export const POST: APIRoute = async ({ request, locals }) => {
  let data: Record<string, string>;
  try {
    data = await request.json();
  } catch {
    return json(400, { ok: false, error: 'invalid_json' });
  }

  const { name, contact, service, budget, message, website, startedAt, consent, lang, privacyVersion } = data;

  // Honeypot: campo oculto que un humano nunca rellena. Se responde 200 sin
  // delatar el filtro, para no darle a un bot la pista de qué lo detuvo.
  if (website) {
    return json(200, { ok: true });
  }

  // Time-trap: un envío en menos de 3s desde que se pintó el formulario es,
  // casi siempre, un bot. Mismo criterio: 200 silencioso, no un error visible.
  const startTs = Number(startedAt);
  if (!startTs || Number.isNaN(startTs) || Date.now() - startTs < 3000) {
    return json(200, { ok: true });
  }

  if (!name || !contact || !message) {
    return json(400, { ok: false, error: 'missing_fields' });
  }

  // Consentimiento RGPD (casilla del formulario, ver src/data/legal.ts): sin él
  // no se reenvía nada a Telegram. El cliente ya lo comprueba; esto cubre a
  // quien llame a la API directamente.
  if (consent !== 'yes') {
    return json(400, { ok: false, error: 'consent_required' });
  }

  // En Cloudflare los secretos viven en locals.runtime.env (en local, .dev.vars).
  const env = (locals as { runtime?: { env?: Record<string, string | undefined> } }).runtime?.env ?? {};
  const token = env.TELEGRAM_BOT_TOKEN ?? import.meta.env.TELEGRAM_BOT_TOKEN;
  const chatId = env.TELEGRAM_CHAT_ID ?? import.meta.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return json(500, { ok: false, error: 'server_misconfigured' });
  }

  // Texto plano, sin parse_mode: un mensaje con "*", "_" o "[" del usuario
  // rompería el parser de Markdown de Telegram (400 can't parse entities) y
  // tiraría abajo envíos legítimos por un carácter suelto, no por spam.
  const text = [
    '📩 Nuevo lead — geomachine.es',
    `Nombre: ${name}`,
    `Contacto: ${contact}`,
    service ? `Servicio: ${service}` : null,
    budget ? `Presupuesto: ${budget}` : null,
    `Mensaje: ${message}`,
    // Prueba del consentimiento: cuándo, en qué idioma y qué versión de la política.
    `Consentimiento privacidad: sí · ${new Date().toISOString()} · ${lang || '?'} · v${privacyVersion || '?'}`,
  ]
    .filter(Boolean)
    .join('\n');

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
  });

  if (!res.ok) {
    return json(502, { ok: false, error: 'telegram_failed' });
  }
  return json(200, { ok: true });
};

export const GET: APIRoute = () => json(405, { ok: false, error: 'method_not_allowed' });
