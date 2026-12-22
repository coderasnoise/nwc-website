// Contact form: validation, email building and the request handler.
// Used by the Hostinger Node server (server.mjs). No secrets live in the repo:
// RESEND_API_KEY and CONTACT_FROM are set as environment variables on the host.

import { combinePhone } from './countries';

export type Lang = 'en';

export interface ContactEnv {
  RESEND_API_KEY?: string;
  /** Verified sender, e.g. "North Western Clinic <website@northwesternclinic.com>". */
  CONTACT_FROM?: string;
  /** Recipient. Defaults to the clinic inbox. */
  CONTACT_TO?: string;
  /** Cloudflare Turnstile secret. When set, every submission must carry a valid Turnstile token. */
  TURNSTILE_SECRET?: string;
  /** Test hook only: overrides the Turnstile verify endpoint. */
  TURNSTILE_VERIFY_URL?: string;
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
  const phone = combinePhone(clean(raw.phoneCode, 8), clean(raw.phone, LIMITS.phone)).slice(0, LIMITS.phone + 6);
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
  return { ok: true, data: { firstName, lastName, phone, email, message, lang: 'en' } };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function buildEmail(d: ContactData, env: ContactEnv, sentAt = new Date()) {
  const name = `${d.firstName} ${d.lastName}`;
  const lang = 'English';
  const when = sentAt.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  const rows: Array<[string, string]> = [
    ['First name', d.firstName],
    ['Last name', d.lastName],
    ['Phone', d.phone],
    ['Email', d.email],
  ];
  // Plain text: label on its own line, value on the line below, so a triple-click
  // (or a line copy) selects exactly the value.
  const text = [
    'NEW WEBSITE ENQUIRY',
    '',
    ...rows.flatMap(([k, v]) => [`${k}:`, v, '']),
    'Message:',
    d.message,
    '',
    '-------',
    `Page language: ${lang}`,
    'Consent: yes (message incl. any health information may be processed to reply)',
    `Received: ${when}`,
    'Reply to this email to answer the sender directly.',
  ].join('\n');
  // HTML: no tables or styled boxes. Every value is a block of plain text (no tel/mailto
  // links), so triple-click selects just that value and nothing else.
  const label = (l: string) => `<div style="color:#6b7280;font-size:12px;margin-top:14px">${l}</div>`;
  const value = (v: string, extra = '') => `<div style="font-size:16px;${extra}">${esc(v)}</div>`;
  const html =
    `<div style="font-family:Arial,Helvetica,sans-serif;color:#14243b;max-width:600px">` +
    `<div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#6b7280">New website enquiry</div>` +
    rows.map(([k, v]) => label(k) + value(v)).join('') +
    label('Message') + value(d.message, 'white-space:pre-wrap;line-height:1.6') +
    `<div style="margin-top:24px;font-size:12px;color:#6b7280">Page language: ${lang}</div>` +
    `<div style="font-size:12px;color:#6b7280">Consent given: yes</div>` +
    `<div style="font-size:12px;color:#6b7280">Received: ${when}</div>` +
    `<div style="font-size:12px;color:#6b7280">Reply to this email to answer the sender directly.</div></div>`;
  return {
    from: env.CONTACT_FROM as string,
    to: [env.CONTACT_TO || DEFAULT_TO],
    reply_to: d.email,
    subject: `Website enquiry from ${name}`.replace(/[\r\n]/g, ' ').slice(0, 150),
    text,
    html,
  };
}

/** Sliding-window limiter kept in memory (one Node process). Returns true when the request is allowed. */
export function createRateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (key: string, now = Date.now()): boolean => {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) { hits.set(key, recent); return false; }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
    return true;
  };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export interface ContactOptions {
  /** Called once a submission is valid and about to be emailed; return false to refuse it with 429. Only real emails count. */
  allowSend?: () => boolean;
  /** Client address, passed on to Turnstile. */
  ip?: string;
}

async function turnstileOk(token: unknown, env: ContactEnv, ip?: string): Promise<boolean> {
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  try {
    const form = new URLSearchParams({ secret: env.TURNSTILE_SECRET as string, response: token });
    if (ip) form.set('remoteip', ip);
    const res = await fetch(env.TURNSTILE_VERIFY_URL || 'https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export async function handleContact(request: Request, env: ContactEnv, now = Date.now(), opts: ContactOptions = {}): Promise<Response> {
  // Same-origin only: browsers always send Origin on a cross-site POST.
  const origin = request.headers.get('origin');
  if (origin) {
    let ok = false;
    try { ok = new URL(origin).host === new URL(request.url).host; } catch { /* "null" or malformed */ }
    if (!ok) return json({ ok: false, error: 'forbidden' }, 403);
  }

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

  if (env.TURNSTILE_SECRET && !(await turnstileOk(raw['cf-turnstile-response'], env, opts.ip))) return json({ ok: false, error: 'captcha' }, 403);
  if (opts.allowSend && !opts.allowSend()) return json({ ok: false, error: 'rate_limited' }, 429);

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
