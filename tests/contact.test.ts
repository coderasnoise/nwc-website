import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { combinePhone } from '../src/lib/countries';
import { handleContact, validate, MIN_FILL_MS, DEFAULT_TO } from '../src/lib/contact';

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
  it('falls back to +90 for an unknown code and validate combines the fields', () => {
    expect(combinePhone('+999', '532 000 00 00')).toBe('+90 532 000 00 00');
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
    expect(sent.text).toContain('Phone      : +90 532 000 00 00');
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
  it.each([['/contact/', 'en', 'consent'], ['/tr/iletisim/', 'tr', 'consent']])('%s has the form and consent', (p, lang, c) => {
    const h = readFileSync(`dist${p}index.html`, 'utf8');
    expect(h).toContain(`<html lang="${lang}"`);
    expect(h).toContain('action="/api/contact"');
    for (const n of ['firstName', 'lastName', 'phoneCode', 'phone', 'email', 'message', c, 'website']) expect(h).toContain(`name="${n}"`);
    expect(h).toMatch(/href="\/(tr\/gizlilik|privacy)\/"/);
  });
});

describe('host entry points', () => {
  it('Vercel and Cloudflare entries both delegate to the handler', async () => {
    const f = vi.fn().mockResolvedValue(new Response('{}'));
    vi.stubGlobal('fetch', f);
    vi.setSystemTime(NOW); // handler uses Date.now() by default
    const vercel = await import('../api/contact');
    const cf = await import('../functions/api/contact');
    expect((await vercel.POST(req({ ...good, t: String(Date.now() - 10_000) }))).status).toBe(503); // no env set here
    expect((await cf.onRequestPost({ request: req({ ...good, t: String(Date.now() - 10_000) }), env })).status).toBe(200);
    vi.useRealTimers();
  });
});
