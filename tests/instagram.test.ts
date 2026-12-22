import { createHash } from 'node:crypto';
import { describe, it, expect, vi } from 'vitest';
import { createInstagramFeed, toPost, REFRESH_AFTER_MS, CACHE_MS } from '../src/lib/instagram';

const TOKEN = 'SECRET-TOKEN-123';
const fp = (t: string) => createHash('sha256').update(t).digest('hex').slice(0, 16);
const media = (n: number, extra: Record<string, unknown> = {}) => ({
  data: Array.from({ length: n }, (_, i) => ({ id: `m${i}`, media_type: 'IMAGE', media_url: `https://cdn.example/${i}.jpg`, permalink: `https://www.instagram.com/p/c${i}/`, caption: `Post ${i}`, timestamp: '2026-12-01T10:00:00+0000' })),
  paging: { cursors: { after: 'CUR1' }, next: `https://graph.facebook.com/next?access_token=${TOKEN}` },
  ...extra,
});
const accounts = { data: [{ access_token: 'PAGE-TOKEN', instagram_business_account: { id: '17841' } }] };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

function mock(handler: (url: URL) => Response) {
  const f = vi.fn(async (u: string | URL | Request) => handler(new URL(String(u))));
  return f;
}
const ok = (url: URL) => (url.pathname.endsWith('/me/accounts') ? json(accounts) : json(media(3)));

describe('toPost', () => {
  it('uses the thumbnail for videos and drops posts without an image or an instagram link', () => {
    expect(toPost({ id: '1', media_type: 'VIDEO', thumbnail_url: 'https://c/t.jpg', media_url: 'https://c/v.mp4', permalink: 'https://www.instagram.com/reel/x/' })?.image).toBe('https://c/t.jpg');
    expect(toPost({ id: '1', media_type: 'VIDEO', media_url: 'https://c/v.mp4', permalink: 'https://www.instagram.com/p/x/' })).toBeNull();
    expect(toPost({ id: '1', media_type: 'IMAGE', media_url: 'https://c/i.jpg', permalink: 'https://evil.example/p/x/' })).toBeNull();
  });
});

describe('feed', () => {
  it('returns posts and an opaque cursor, never the token or Meta paging URL', async () => {
    const f = mock(ok);
    const feed = createInstagramFeed({ INSTAGRAM_TOKEN: TOKEN }, { fetch: f as any });
    const r = await feed.get();
    expect(r.status).toBe(200);
    expect(r.body.posts).toHaveLength(3);
    expect(r.body.next).toBe('CUR1');
    expect(JSON.stringify(r.body)).not.toContain(TOKEN);
    expect(JSON.stringify(r.body)).not.toContain('graph.facebook.com');
    // media call uses the page token; the lookup uses the user token
    expect(f.mock.calls.every(([u]) => String(u).startsWith('https://graph.facebook.com/'))).toBe(true);
  });

  it('caches, and passes the after cursor through', async () => {
    const f = mock(ok);
    let t = 1_000;
    const feed = createInstagramFeed({ INSTAGRAM_TOKEN: TOKEN }, { fetch: f as any, now: () => t });
    await feed.get(); const calls = f.mock.calls.length;
    await feed.get();
    expect(f.mock.calls.length).toBe(calls);
    await feed.get('CUR1');
    expect(String(f.mock.calls.at(-1)![0])).toContain('after=CUR1');
    t += CACHE_MS + 1;
    await feed.get();
    expect(f.mock.calls.length).toBeGreaterThan(calls + 1);
  });

  it('rejects bad cursors and reports a missing token', async () => {
    const feed = createInstagramFeed({ INSTAGRAM_TOKEN: TOKEN }, { fetch: mock(ok) as any });
    expect((await feed.get('a&b=c')).status).toBe(400);
    expect((await createInstagramFeed({}, { fetch: mock(ok) as any }).get()).status).toBe(503);
  });

  it('falls back to stale posts, then to an error, without logging the token', async () => {
    const log = vi.fn();
    let fail = false; let t = 1_000;
    const f = mock((u) => (fail ? json({ error: { code: 190, message: `bad ${TOKEN}` } }, 400) : ok(u)));
    const feed = createInstagramFeed({ INSTAGRAM_TOKEN: TOKEN }, { fetch: f as any, now: () => t, log });
    await feed.get();
    fail = true; t += CACHE_MS + 1;
    expect((await feed.get()).body.posts).toHaveLength(3);
    expect((await feed.get('OTHER')).status).toBe(502);
    expect(log.mock.calls.flat().join(' ')).not.toContain(TOKEN);
  });

  it('refreshes the token when app credentials are set and it is old, and saves it', async () => {
    const written: any[] = [];
    let t = REFRESH_AFTER_MS * 2;
    const f = mock((u) => (u.pathname.endsWith('/oauth/access_token') ? json({ access_token: 'NEW', expires_in: 5000000 }) : ok(u)));
    const env = { INSTAGRAM_TOKEN: TOKEN, INSTAGRAM_APP_ID: 'id', INSTAGRAM_APP_SECRET: 'sec' };
    const store = { read: () => ({ token: 'OLD', refreshedAt: 1, envFp: fp(TOKEN) }), write: (r: any) => written.push(r) };
    const feed = createInstagramFeed(env, { fetch: f as any, now: () => t, store });
    await feed.get();
    expect(written).toEqual([{ token: 'NEW', refreshedAt: t, envFp: fp(TOKEN) }]);
    const lookup = f.mock.calls.map(([u]) => new URL(String(u))).find((u) => u.pathname.endsWith('/me/accounts'))!;
    expect(lookup.searchParams.get('access_token')).toBe('NEW');
    // fresh token: no second refresh
    const n = f.mock.calls.filter(([u]) => String(u).includes('oauth')).length;
    t += CACHE_MS + 1; await feed.get();
    expect(f.mock.calls.filter(([u]) => String(u).includes('oauth')).length).toBe(n);
  });

  it('keeps serving with the old token if refresh fails', async () => {
    const f = mock((u) => (u.pathname.endsWith('/oauth/access_token') ? json({ error: { code: 1 } }, 400) : ok(u)));
    const feed = createInstagramFeed({ INSTAGRAM_TOKEN: TOKEN, INSTAGRAM_APP_ID: 'id', INSTAGRAM_APP_SECRET: 's' }, { fetch: f as any, log: () => {} });
    expect((await feed.get()).status).toBe(200);
  });

  it('ignores a saved token when INSTAGRAM_TOKEN was replaced with a new one', async () => {
    const f = mock(ok);
    const store = { read: () => ({ token: 'DEAD-SAVED', refreshedAt: 5, envFp: fp('OLD-ENV') }), write: () => {} };
    await createInstagramFeed({ INSTAGRAM_TOKEN: TOKEN }, { fetch: f as any, store }).get();
    const lookup = f.mock.calls.map(([u]) => new URL(String(u))).find((u) => u.pathname.endsWith('/me/accounts'))!;
    expect(lookup.searchParams.get('access_token')).toBe(TOKEN);
  });

  it('refreshIfDue renews the token without anyone loading the feed', async () => {
    const f = mock((u) => (u.pathname.endsWith('/oauth/access_token') ? json({ access_token: 'NEW' }) : ok(u)));
    const written: any[] = [];
    const env = { INSTAGRAM_TOKEN: TOKEN, INSTAGRAM_APP_ID: 'id', INSTAGRAM_APP_SECRET: 's' };
    await createInstagramFeed(env, { fetch: f as any, store: { read: () => null, write: (r: any) => written.push(r) } }).refreshIfDue();
    expect(written[0].token).toBe('NEW');
  });
});
