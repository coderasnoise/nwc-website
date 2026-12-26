import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';

describe('blog CMS (Decap)', () => {
  const cfg = readFileSync('dist/admin/config.yml', 'utf8');
  it('admin page is noindex and not allowed in robots.txt', () => {
    expect(readFileSync('dist/admin/index.html', 'utf8')).toContain('noindex');
    expect(readFileSync('src/pages/robots.txt.ts', 'utf8')).toContain('Disallow: /admin/');
  });
  it('loads its config from an absolute path (works with or without the trailing slash)', () => {
    expect(readFileSync('dist/admin/index.html', 'utf8')).toContain('rel="cms-config-url"');
    expect(readFileSync('server.mjs', 'utf8')).toContain("'/admin'");
  });
  it('loads Decap from our own server, not a CDN', () => {
    const html = readFileSync('dist/admin/index.html', 'utf8');
    expect(html).toContain('/admin/decap-cms.js');
    expect(html).not.toContain('unpkg.com');
  });
  it('edits only the EN blog folder with the editorial workflow', () => {
    expect(cfg).toContain('folder: src/content/blog/en');
    expect(cfg).toContain('publish_mode: editorial_workflow');
    expect(cfg).not.toContain('blog/tr');
  });
  it('every blog frontmatter field the schema reads is editable in the panel', () => {
    for (const f of ['title', 'topic', 'description', 'date', 'updated', 'author', 'image', 'imageAlt', 'draft', 'body']) {
      expect(cfg, f).toMatch(new RegExp(`name: ${f}\\b`));
    }
  });
  it('no secrets in the repo and an upload folder exists', () => {
    expect(readdirSync('public')).toContain('uploads');
    expect(readFileSync('src/lib/oauth.ts', 'utf8')).not.toMatch(/gho_|client_secret: ['"]/);
  });
});

import { handleAuth, handleCallback } from '../src/lib/oauth';

describe('GitHub login handler', () => {
  const env = { GITHUB_OAUTH_ID: 'id', GITHUB_OAUTH_SECRET: 'secret' };
  it('auth redirects to GitHub with a state cookie and the Hostinger callback', () => {
    const r = handleAuth(env);
    expect(r.status).toBe(302);
    const loc = new URL(r.headers.get('location')!);
    expect(loc.host).toBe('github.com');
    expect(loc.searchParams.get('redirect_uri')).toBe('https://northwesternclinic.com/api/callback');
    expect(r.headers.get('set-cookie')).toContain(`oauth_state=${loc.searchParams.get('state')}`);
  });
  it('asks GitHub only for public_repo, never full repo access', () => {
    const loc = new URL(handleAuth(env).headers.get('location')!);
    expect(loc.searchParams.get('scope')).toBe('public_repo');
  });
  it('callback survives a GitHub outage with a clean error', async () => {
    const orig = globalThis.fetch;
    globalThis.fetch = (async () => { throw new Error('down'); }) as typeof fetch;
    try {
      const r = await handleCallback(new Request('https://x/api/callback?code=c&state=a', { headers: { cookie: 'oauth_state=a' } }), env);
      expect(await r.text()).toContain('authorization:github:error');
    } finally { globalThis.fetch = orig; }
  });
  it('callback rejects a missing or mismatched state', async () => {
    const r = await handleCallback(new Request('https://x/api/callback?code=c&state=a', { headers: { cookie: 'oauth_state=b' } }), env);
    expect(await r.text()).toContain('authorization:github:error');
  });
  it('callback returns the token to the opener only on a good state', async () => {
    const orig = globalThis.fetch;
    globalThis.fetch = (async () => new Response(JSON.stringify({ access_token: 'tok' }))) as typeof fetch;
    try {
      const r = await handleCallback(new Request('https://x/api/callback?code=c&state=a', { headers: { cookie: 'oauth_state=a' } }), env);
      const html = await r.text();
      expect(html).toContain('authorization:github:success');
      expect(html).toContain('https://northwesternclinic.com');
    } finally { globalThis.fetch = orig; }
  });
  it('is unconfigured without env', () => {
    expect(handleAuth({}).status).toBe(500);
  });
});
