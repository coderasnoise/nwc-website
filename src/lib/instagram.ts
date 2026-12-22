// Instagram feed for the homepage: reads recent posts from the Meta Graph API and caches them in memory.
// Runs only on the Node server (server.mjs, built to server/instagram.mjs); the browser never sees the token.
//
// Env: INSTAGRAM_TOKEN (long-lived Facebook user token; needs instagram_basic, pages_show_list, pages_read_engagement, business_management).
// Optional INSTAGRAM_APP_ID + INSTAGRAM_APP_SECRET enable automatic token refresh (Meta requires them to extend a token).
// Optional INSTAGRAM_DATA_DIR: where a refreshed token is kept (default ~/.nwc-data, outside the app folder so deploys keep it).
// The saved token is used only while INSTAGRAM_TOKEN is unchanged; pasting a new token in the env vars replaces it.
//
// The token is only ever sent to graph.facebook.com. It is never logged and never returned to the browser;
// paging uses Meta's opaque `after` cursor, not Meta's paging URLs (those contain the token).

import { createHash } from 'node:crypto';

export interface InstagramEnv {
  INSTAGRAM_TOKEN?: string;
  INSTAGRAM_APP_ID?: string;
  INSTAGRAM_APP_SECRET?: string;
}
export interface Post { id: string; url: string; image: string; alt: string; video: boolean; date: string }
export interface TokenRecord { token: string; refreshedAt: number; envFp?: string }
export interface TokenStore { read(): TokenRecord | null; write(rec: TokenRecord): void }
export interface FeedOptions {
  fetch?: typeof fetch;
  now?: () => number;
  store?: TokenStore;
  log?: (msg: string) => void;
}
export interface FeedResult { status: number; body: { ok: boolean; posts?: Post[]; next?: string | null; error?: string } }

export const GRAPH = 'https://graph.facebook.com';
export const PAGE_SIZE = 12;
export const CACHE_MS = 30 * 60 * 1000; // posts
export const STALE_OK_MS = 24 * 60 * 60 * 1000; // serve old posts this long if Meta is failing
export const ACCOUNT_MS = 12 * 60 * 60 * 1000; // page / account lookup
export const REFRESH_AFTER_MS = 7 * 24 * 60 * 60 * 1000; // long-lived tokens last ~60 days
const fingerprint = (t: string) => createHash('sha256').update(t).digest('hex').slice(0, 16);
const CURSOR = /^[A-Za-z0-9_=-]{1,300}$/;

class GraphError extends Error {
  constructor(public code: number | string, public status: number) { super(`graph_${code}`); }
}

function altText(caption: unknown): string {
  const text = String(caption ?? '').replace(/\s+/g, ' ').trim();
  return text ? (text.length > 140 ? `${text.slice(0, 137)}…` : text) : 'Instagram post from North Western Clinic';
}

export function toPost(m: Record<string, unknown>): Post | null {
  const video = m.media_type === 'VIDEO';
  const image = String(video ? m.thumbnail_url ?? '' : m.media_url ?? '');
  const url = String(m.permalink ?? '');
  if (!m.id || !image.startsWith('https://') || !url.startsWith('https://www.instagram.com/')) return null;
  return { id: String(m.id), url, image, alt: altText(m.caption), video, date: String(m.timestamp ?? '') };
}

export function createInstagramFeed(env: InstagramEnv, opts: FeedOptions = {}) {
  const doFetch = opts.fetch ?? fetch;
  const now = opts.now ?? Date.now;
  const log = opts.log ?? ((m: string) => console.error(m));
  const store = opts.store;

  let token = env.INSTAGRAM_TOKEN || '';
  // A saved (refreshed) token wins only while INSTAGRAM_TOKEN is still the one it came from.
  // Pasting a new token into the env vars therefore replaces a stale or dead saved one.
  const envFp = fingerprint(token);
  const saved = store?.read();
  const useSaved = !!saved?.token && saved.envFp === envFp;
  if (useSaved) token = saved!.token;
  let refreshedAt = useSaved ? saved!.refreshedAt : 0;
  let refreshing: Promise<void> | null = null;
  let account: { id: string; token: string; at: number } | null = null;
  const pages = new Map<string, { at: number; posts: Post[]; next: string | null }>();

  async function graph(path: string, params: Record<string, string>) {
    const url = `${GRAPH}/${path}?${new URLSearchParams(params)}`;
    let res: Response;
    try { res = await doFetch(url, { headers: { Accept: 'application/json' } }); } catch { throw new GraphError('network', 0); }
    const json: any = await res.json().catch(() => null);
    if (!res.ok || !json || json.error) throw new GraphError(json?.error?.code ?? res.status, res.status);
    return json;
  }

  // Exchange the current long-lived token for a fresh one (needs the app id and secret).
  async function refresh() {
    if (!env.INSTAGRAM_APP_ID || !env.INSTAGRAM_APP_SECRET || !token) return;
    try {
      const json = await graph('oauth/access_token', {
        grant_type: 'fb_exchange_token', client_id: env.INSTAGRAM_APP_ID, client_secret: env.INSTAGRAM_APP_SECRET, fb_exchange_token: token,
      });
      if (typeof json.access_token === 'string' && json.access_token) {
        token = json.access_token;
        refreshedAt = now();
        account = null;
        try { store?.write({ token, refreshedAt, envFp }); } catch { log('instagram: could not save refreshed token'); }
      }
    } catch (e) {
      log(`instagram: token refresh failed (${(e as GraphError).code})`);
    }
  }
  function maybeRefresh() {
    if (!env.INSTAGRAM_APP_ID || !env.INSTAGRAM_APP_SECRET || refreshing) return refreshing;
    if (refreshedAt && now() - refreshedAt < REFRESH_AFTER_MS) return null;
    refreshing = refresh().finally(() => { refreshing = null; });
    return refreshing;
  }

  async function findAccount() {
    if (account && now() - account.at < ACCOUNT_MS) return account;
    const json = await graph('me/accounts', { fields: 'access_token,instagram_business_account{id}', limit: '25', access_token: token });
    const page = (json.data ?? []).find((p: any) => p?.instagram_business_account?.id);
    if (!page) throw new GraphError('no_instagram_account', 200);
    account = { id: String(page.instagram_business_account.id), token: String(page.access_token || token), at: now() };
    return account;
  }

  async function load(after: string) {
    await maybeRefresh();
    if (!token) throw new GraphError('no_token', 0);
    const acc = await findAccount();
    const params: Record<string, string> = {
      fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp', limit: String(PAGE_SIZE), access_token: acc.token,
    };
    if (after) params.after = after;
    const json = await graph(`${acc.id}/media`, params);
    const posts = (json.data ?? []).map(toPost).filter(Boolean) as Post[];
    const next = json.paging?.next ? String(json.paging.cursors?.after ?? '') || null : null;
    return { at: now(), posts, next };
  }

  return {
    // Called at startup and on a timer, so the token is renewed even when nobody opens the feed for days.
    async refreshIfDue() { await maybeRefresh(); },
    async get(after = ''): Promise<FeedResult> {
      if (after && !CURSOR.test(after)) return { status: 400, body: { ok: false, error: 'bad_request' } };
      if (!token) return { status: 503, body: { ok: false, error: 'not_configured' } };
      const hit = pages.get(after);
      if (hit && now() - hit.at < CACHE_MS) return { status: 200, body: { ok: true, posts: hit.posts, next: hit.next } };
      try {
        const fresh = await load(after);
        pages.set(after, fresh);
        if (pages.size > 40) pages.delete(pages.keys().next().value as string);
        return { status: 200, body: { ok: true, posts: fresh.posts, next: fresh.next } };
      } catch (e) {
        const code = (e as GraphError).code;
        log(`instagram: feed failed (${code})`);
        if (code === 190) account = null; // token rejected: nothing to do but wait for a new one
        if (hit && now() - hit.at < STALE_OK_MS) return { status: 200, body: { ok: true, posts: hit.posts, next: hit.next } };
        return { status: 502, body: { ok: false, error: 'unavailable' } };
      }
    },
  };
}
