import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { combinePhone } from '../src/lib/countries';
import { handleContact, validate, createRateLimiter, MIN_FILL_MS, DEFAULT_TO } from '../src/lib/contact';

const NOW = 1_800_000_000_000;
const good = { firstName: 'Ayşe', lastName: 'Yılmaz', phone: '+90 532 000 00 00', email: 'ayse@example.com', message: 'I would like to ask about a necklift.', consent: 'on', lang: 'tr', website: '', t: String(NOW - 10_000) };
const env = { RESEND_API_KEY: 'test-key', CONTACT_FROM: 'NWC <website@example.com>' };
const req = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('https://northwesternclinic.com/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

afterEach(() => vi.unstubAllGlobals());

describe('validate', () => {
  it('accepts a good submission', () => expect(validate(good).ok).toBe(true));
  it('reports each bad field and missing consent', () => {
    const r = validate({ ...good, firstName: '', phone: 'abc', email: 'nope', message: 'short', consent: undefined });
    expect(r).toEqual({ ok: false, fields: ['firstName', 'phone', 'email', 'message', 'consent'] });
  });
  it('rejects line breaks in names and over-long messages', () => {
    expect(validate({ ...good, firstName: 'a\nb' }).ok).toBe(false);
    expect(validate({ ...good, message: 'x'.repeat(2001) }).ok).toBe(false);
  });
});

describe('phone with country code', () => {
  it('prepends the selected code and drops a national leading 0', () => {
    expect(combinePhone('+90', '0532 000 00 00')).toBe('+90 532 000 00 00');
    expect(combinePhone('+44', '7700 900123')).toBe('+44 7700 900123');
  });
  it('lets a typed + or 00 prefix override the selector', () => {
    expect(combinePhone('+90', '+44 7700 900123')).toBe('+44 7700 900123');
    expect(combinePhone('+90', '0044 7700 900123')).toBe('+44 7700 900123');
  });
  it('falls back to +44 for an unknown code and validate combines the fields', () => {
    expect(combinePhone('+999', '7700 900123')).toBe('+44 7700 900123');
    const r = validate({ ...good, phone: '7700 900123', phoneCode: '+44' });
    expect(r.ok && r.data.phone).toBe('+44 7700 900123');
  });
});

describe('handleContact', () => {
  it('emails the clinic with reply-to set to the sender', async () => {
    const f = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', f);
    const res = await handleContact(req(good), env, NOW);
    expect(await res.json()).toEqual({ ok: true });
    const [url, init] = f.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    expect(init.headers.Authorization).toBe('Bearer test-key');
    const sent = JSON.parse(init.body);
    expect(sent.to).toEqual([DEFAULT_TO]);
    expect(sent.reply_to).toBe('ayse@example.com');
    expect(sent.text).toContain('necklift');
    expect(sent.text.split('\n')).toContain('+90 532 000 00 00');
    expect(sent.text.split('\n')[sent.text.split('\n').indexOf('Phone:') + 1]).toBe('+90 532 000 00 00');
    expect(sent.html).not.toMatch(/<table|<a /);
    expect(sent.html).toContain('New website enquiry');
  });
  it('escapes html in the message', async () => {
    const f = vi.fn().mockResolvedValue(new Response('{}'));
    vi.stubGlobal('fetch', f);
    await handleContact(req({ ...good, message: '<script>alert(1)</script> hello' }), env, NOW);
    expect(JSON.parse(f.mock.calls[0][1].body).html).not.toContain('<script>');
  });
  it('silently drops honeypot hits without sending', async () => {
    const f = vi.fn(); vi.stubGlobal('fetch', f);
    const res = await handleContact(req({ ...good, website: 'http://spam' }), env, NOW);
    expect((await res.json()).ok).toBe(true);
    expect(f).not.toHaveBeenCalled();
  });
  it('rejects too-fast, missing-stamp and cross-origin posts', async () => {
    const f = vi.fn(); vi.stubGlobal('fetch', f);
    expect((await handleContact(req({ ...good, t: String(NOW - MIN_FILL_MS + 1) }), env, NOW)).status).toBe(400);
    expect((await handleContact(req({ ...good, t: undefined }), env, NOW)).status).toBe(400);
    expect((await handleContact(req(good, { Origin: 'https://evil.example' }), env, NOW)).status).toBe(403);
    expect(f).not.toHaveBeenCalled();
  });
  it('returns 422 with fields on invalid input and 503 when not configured', async () => {
    expect((await handleContact(req({ ...good, email: 'x' }), env, NOW)).status).toBe(422);
    expect((await handleContact(req(good), {}, NOW)).status).toBe(503);
  });
  it('returns 502 when the mail provider fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('no', { status: 500 })));
    expect((await handleContact(req(good), env, NOW)).status).toBe(502);
  });
});

describe('contact pages', () => {
  it.each([['/contact/', 'en', 'consent']])('%s has the form and consent', (p, lang, c) => {
    const h = readFileSync(`dist${p}index.html`, 'utf8');
    expect(h).toContain(`<html lang="${lang}"`);
    expect(h).toContain('action="/api/contact"');
    for (const n of ['firstName', 'lastName', 'phoneCode', 'phone', 'email', 'message', c, 'website']) expect(h).toContain(`name="${n}"`);
    expect(h).toMatch(/href="\/privacy\/"/);
  });
});

describe('abuse protection', () => {
  it('rate limiter allows max requests per window, then recovers', () => {
    const allow = createRateLimiter(2, 1000);
    expect(allow('a', 0)).toBe(true);
    expect(allow('a', 10)).toBe(true);
    expect(allow('a', 20)).toBe(false);
    expect(allow('b', 20)).toBe(true);
    expect(allow('a', 1500)).toBe(true);
  });
  it('an Origin of "null" is refused with 403, not a crash', async () => {
    const r = await handleContact(new Request('https://x.test/api/contact', { method: 'POST', headers: { origin: 'null' }, body: 'a=1' }), {});
    expect(r.status).toBe(403);
  });
  it('invalid junk never counts towards the email limit; valid mail does', async () => {
    const f = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', f);
    let allowed = 1;
    const allowSend = () => allowed-- > 0;
    const bad = await handleContact(req({ ...good, email: 'nope' }), env, NOW, { allowSend });
    expect(bad.status).toBe(422);
    expect(allowed).toBe(1);
    expect((await handleContact(req(good), env, NOW, { allowSend })).status).toBe(200);
    expect((await handleContact(req(good), env, NOW, { allowSend })).status).toBe(429);
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('with a Turnstile secret, a missing or failed token is refused and no mail is sent', async () => {
    const f = vi.fn(async (url: string) => (String(url).includes('siteverify') ? new Response(JSON.stringify({ success: false })) : new Response('{}')));
    vi.stubGlobal('fetch', f);
    const e = { ...env, TURNSTILE_SECRET: 's' };
    expect((await handleContact(req(good), e, NOW)).status).toBe(403);
    expect((await handleContact(req({ ...good, 'cf-turnstile-response': 'x' }), e, NOW)).status).toBe(403);
    expect(f.mock.calls.every(([u]) => String(u).includes('siteverify'))).toBe(true);
  });
  it('with a Turnstile secret, a valid token lets the mail through', async () => {
    const f = vi.fn(async (url: string) => new Response(String(url).includes('siteverify') ? JSON.stringify({ success: true }) : '{}'));
    vi.stubGlobal('fetch', f);
    const r = await handleContact(req({ ...good, 'cf-turnstile-response': 'ok' }), { ...env, TURNSTILE_SECRET: 's' }, NOW);
    expect(r.status).toBe(200);
  });
  it('server.mjs sets security headers and rate limits the form', () => {
    const s = readFileSync('server.mjs', 'utf8');
    for (const h of ['Strict-Transport-Security', 'X-Content-Type-Options', 'frame-ancestors', 'Referrer-Policy']) expect(s).toContain(h);
    expect(s).toContain('createRateLimiter');
    expect(s).toContain('allowSend');
    expect(s).toContain('text/yaml');
    expect(s).toContain('server/redirects.txt');
    expect(s).toContain('rate_limited');
    expect(s).toContain('Content-Security-Policy-Report-Only');
    expect(s).toContain('/api/csp-report');
  });
});
