/**
 * POST /api/contact  (Cloudflare Pages Function)
 *
 * Keeps the request/response contract of the endpoint on the previous site:
 *   request : JSON { name, email, message, company?, projectType?, budget?, phone?, contactMethod?, website? }
 *   200     : { ok: true }
 *   400     : { ok: false, error, fields: { [name]: message } }
 *   5xx     : { ok: false, error }
 *
 * Delivery is configured with environment variables (Cloudflare dashboard >
 * Pages > Settings > Variables and Secrets). At least one must be set:
 *   RESEND_API_KEY + CONTACT_TO + CONTACT_FROM   send an email through Resend
 *   CONTACT_WEBHOOK_URL                          POST the enquiry as JSON (Zapier, Make, n8n, Slack...)
 * If neither is configured the endpoint answers 503, and the form tells the
 * visitor to email or WhatsApp instead. It never reports a false success.
 */
interface Env {
  RESEND_API_KEY?: string;
  CONTACT_TO?: string;
  CONTACT_FROM?: string;
  CONTACT_WEBHOOK_URL?: string;
}
type Ctx = { request: Request; env: Env };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '');
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const onRequestPost = async ({ request, env }: Ctx): Promise<Response> => {
  let raw: Record<string, unknown>;
  try {
    if (Number(request.headers.get('content-length') || 0) > 20_000) return json({ ok: false, error: 'Message too large.' }, 413);
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: 'Invalid request.' }, 400);
  }

  // honeypot: pretend success to bots, deliver nothing
  if (clean(raw.website, 200)) return json({ ok: true });

  const d = {
    name: clean(raw.name, 120),
    email: clean(raw.email, 200),
    company: clean(raw.company, 160),
    phone: clean(raw.phone, 40),
    projectType: clean(raw.projectType, 80),
    budget: clean(raw.budget, 80),
    contactMethod: clean(raw.contactMethod, 30),
    message: clean(raw.message, 5000),
  };

  const fields: Record<string, string> = {};
  if (d.name.length < 2) fields.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) fields.email = 'Please enter a valid email address.';
  if (d.message.length < 20) fields.message = 'Please write at least 20 characters.';
  if (Object.keys(fields).length) return json({ ok: false, error: 'Please check the highlighted fields.', fields }, 400);

  const rows: [string, string][] = [
    ['Name', d.name], ['Company', d.company], ['Email', d.email], ['Phone', d.phone],
    ['Service of interest', d.projectType], ['Budget', d.budget], ['Preferred contact', d.contactMethod],
  ];
  const text = rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\n${d.message}\n`;
  const html = `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">${rows.filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="color:#666">${k}</td><td>${esc(v)}</td></tr>`).join('')}</table><p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${esc(d.message)}</p>`;

  const jobs: Promise<Response>[] = [];
  if (env.RESEND_API_KEY && env.CONTACT_TO && env.CONTACT_FROM) {
    jobs.push(fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM, to: env.CONTACT_TO.split(',').map((s) => s.trim()), reply_to: d.email,
        subject: `New enquiry: ${d.name}${d.company ? ` (${d.company})` : ''}`, text, html,
      }),
    }));
  }
  if (env.CONTACT_WEBHOOK_URL) {
    jobs.push(fetch(env.CONTACT_WEBHOOK_URL, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...d, source: 'censusbold.co.zw', receivedAt: new Date().toISOString() }),
    }));
  }
  if (!jobs.length) {
    console.error('contact: no delivery method configured');
    return json({ ok: false, error: 'The enquiry form is not available right now.' }, 503);
  }

  const results = await Promise.allSettled(jobs);
  const delivered = results.some((r) => r.status === 'fulfilled' && r.value.ok);
  if (!delivered) {
    console.error('contact: delivery failed', results.map((r) => (r.status === 'fulfilled' ? r.value.status : String(r.reason))));
    return json({ ok: false, error: 'We could not send your enquiry.' }, 502);
  }
  return json({ ok: true });
};

export const onRequest = async ({ request }: Ctx): Promise<Response> =>
  request.method === 'POST' ? json({ ok: false, error: 'Unhandled.' }, 500) : new Response('Method Not Allowed', { status: 405, headers: { allow: 'POST' } });
