// Contact form: validation, email building and the request handler.
// Shared by the Hostinger Node server (server.mjs) and the Vercel function (api/contact.ts). No secrets live in the repo:
// RESEND_API_KEY and CONTACT_FROM are set as environment variables on the host.

export type Lang = 'en' | 'tr';

export interface ContactEnv {
  RESEND_API_KEY?: string;
  /** Verified sender, e.g. "North Western Clinic <website@northwesternclinic.com>". */
  CONTACT_FROM?: string;
  /** Recipient. Defaults to the clinic inbox. */
  CONTACT_TO?: string;
  /** Test hook only: overrides the Resend endpoint. */
  RESEND_API_URL?: string;
}

export const DEFAULT_TO = 'clinic@northwesternclinic.com';
export const MIN_FILL_MS = 3000; // a person needs more than 3 seconds to fill the form
export const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export const LIMITS = { name: 100, phone: 30, email: 200, messageMin: 10, messageMax: 2000 } as const;

export interface ContactData {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  message: string;
  lang: Lang;
}

export type FieldName = 'firstName' | 'lastName' | 'phone' | 'email' | 'message' | 'consent';

const clean = (v: unknown, max: number) =>
  (typeof v === 'string' ? v : '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max + 1);

export function validate(raw: Record<string, unknown>):
  | { ok: true; data: ContactData }
  | { ok: false; fields: FieldName[] } {
  const firstName = clean(raw.firstName, LIMITS.name);
  const lastName = clean(raw.lastName, LIMITS.name);
  const phone = clean(raw.phone, LIMITS.phone);
  const email = clean(raw.email, LIMITS.email);
  const message = clean(raw.message, LIMITS.messageMax);
  const fields: FieldName[] = [];
  if (!firstName || firstName.length > LIMITS.name || /[\r\n]/.test(firstName)) fields.push('firstName');
  if (!lastName || lastName.length > LIMITS.name || /[\r\n]/.test(lastName)) fields.push('lastName');
  if (!/^\+?[0-9 ()\-.]{7,30}$/.test(phone) || phone.replace(/\D/g, '').length < 7) fields.push('phone');
  if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(email) || email.length > LIMITS.email) fields.push('email');
  if (message.length < LIMITS.messageMin || message.length > LIMITS.messageMax) fields.push('message');
  const consent = raw.consent === 'on' || raw.consent === 'true' || raw.consent === true;
  if (!consent) fields.push('consent');
  if (fields.length) return { ok: false, fields };
  return { ok: true, data: { firstName, lastName, phone, email, message, lang: raw.lang === 'tr' ? 'tr' : 'en' } };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function buildEmail(d: ContactData, env: ContactEnv, sentAt = new Date()) {
  const name = `${d.firstName} ${d.lastName}`;
  const text = [
    'New message from the website contact form',
    '',
    `Name: ${name}`,
    `Phone: ${d.phone}`,
    `Email: ${d.email}`,
    `Page language: ${d.lang === 'tr' ? 'Turkish' : 'English'}`,
    `Consent to process the message (incl. any health information): yes`,
    `Received: ${sentAt.toISOString()}`,
    '',
    'Message:',
    d.message,
  ].join('\n');
  const html =
    `<p><strong>New message from the website contact form</strong></p>` +
    `<p>Name: ${esc(name)}<br>Phone: ${esc(d.phone)}<br>Email: ${esc(d.email)}<br>` +
    `Page language: ${d.lang === 'tr' ? 'Turkish' : 'English'}<br>Consent given: yes<br>Received: ${sentAt.toISOString()}</p>` +
    `<p style="white-space:pre-wrap">${esc(d.message)}</p>`;
  return {
    from: env.CONTACT_FROM as string,
    to: [env.CONTACT_TO || DEFAULT_TO],
    reply_to: d.email,
    subject: `Website enquiry from ${name}`.replace(/[\r\n]/g, ' ').slice(0, 150),
    text,
    html,
  };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function handleContact(request: Request, env: ContactEnv, now = Date.now()): Promise<Response> {
  // Same-origin only: browsers always send Origin on a cross-site POST.
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ ok: false, error: 'forbidden' }, 403);

  let raw: Record<string, unknown>;
  try {
    const ct = request.headers.get('content-type') || '';
    if (ct.includes('application/json')) raw = (await request.json()) as Record<string, unknown>;
    else raw = Object.fromEntries((await request.formData()).entries());
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  if (!raw || typeof raw !== 'object') return json({ ok: false, error: 'bad_request' }, 400);

  // Spam: the honeypot field is hidden from people. Pretend success so bots learn nothing.
  if (typeof raw.website === 'string' && raw.website.trim() !== '') return json({ ok: true });
  // Spam: the form stamps the time it was shown; instant or stale or missing stamps are not people.
  const age = now - Number(raw.t);
  if (!Number.isFinite(age) || age < MIN_FILL_MS || age > MAX_AGE_MS) return json({ ok: false, error: 'too_fast' }, 400);

  const v = validate(raw);
  if (!v.ok) return json({ ok: false, error: 'validation', fields: v.fields }, 422);

  if (!env.RESEND_API_KEY || !env.CONTACT_FROM) return json({ ok: false, error: 'not_configured' }, 503);

  try {
    const res = await fetch(env.RESEND_API_URL || 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(buildEmail(v.data, env, new Date(now))),
    });
    if (!res.ok) return json({ ok: false, error: 'send_failed' }, 502);
  } catch {
    return json({ ok: false, error: 'send_failed' }, 502);
  }
  return json({ ok: true });
}
