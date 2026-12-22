// Production server for Node hosts (Hostinger): serves dist/ with the legacy 301 redirects
// and handles POST /api/contact. Uses only Node built-ins plus server/contact.mjs (built by `npm run build`).
// Env: TURNSTILE_SECRET (optional, see src/config/site.ts), RESEND_API_KEY, CONTACT_FROM, CONTACT_TO (optional), PORT (set by the host),
// GITHUB_OAUTH_ID, GITHUB_OAUTH_SECRET, ADMIN_ORIGIN (blog panel login, see src/lib/oauth.ts),
// INSTAGRAM_TOKEN (+ optional INSTAGRAM_APP_ID, INSTAGRAM_APP_SECRET for automatic refresh), see src/lib/instagram.ts.
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, createReadStream } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { handleContact, createRateLimiter } from './server/contact.mjs';
import { createInstagramFeed } from './server/instagram.mjs';
import { handleAuth, handleCallback } from './server/oauth.mjs';

const ROOT = resolve(fileURLToPath(new URL('./dist', import.meta.url)));
const PORT = Number(process.env.PORT) || 3000;

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8', '.yml': 'text/yaml; charset=utf-8', '.yaml': 'text/yaml; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm', '.pdf': 'application/pdf',
};

// Redirects come from server/redirects.txt (moved out of the public dist/ by scripts/build-server.mjs; falls back to dist/_redirects) ("from to status"; "/x/*" is a prefix rule).
const exact = new Map();
const prefixes = [];
const privateRedirects = fileURLToPath(new URL('./server/redirects.txt', import.meta.url));
const redirectsFile = existsSync(privateRedirects) ? privateRedirects : join(ROOT, '_redirects');
if (existsSync(redirectsFile)) {
  for (const line of readFileSync(redirectsFile, 'utf8').split('\n')) {
    const [from, to, status] = line.trim().split(/\s+/);
    if (!from || from.startsWith('#') || !to) continue;
    const code = Number(status) || 301;
    if (from.endsWith('/*')) prefixes.push([from.slice(0, -1), to, code]);
    else exact.set(from, [to, code]);
  }
}
function redirectFor(pathname) {
  const hit = exact.get(pathname);
  if (hit) return hit;
  for (const [prefix, to, code] of prefixes) if (pathname.startsWith(prefix)) return [to, code];
  return null;
}

function resolveFile(pathname) {
  let p;
  try { p = decodeURIComponent(pathname); } catch { return null; }
  if (p.includes('\0')) return null;
  const full = normalize(join(ROOT, p));
  if (full !== ROOT && !full.startsWith(ROOT + sep)) return null;
  for (const c of [full, join(full, 'index.html'), full + '.html']) {
    if (existsSync(c) && statSync(c).isFile() && !c.endsWith('_redirects')) return c;
  }
  return null;
}

// Markdown for agents: `Accept: text/markdown` on a page serves its build-time index.md (see scripts/agent-files.mjs).
function wantsMarkdown(req) {
  const weights = {};
  for (const part of String(req.headers.accept || '').split(',')) {
    const [type, ...params] = part.trim().toLowerCase().split(';');
    const q = params.map((x) => x.trim()).find((x) => x.startsWith('q='));
    weights[type] = q ? Number(q.slice(2)) : 1;
  }
  return (weights['text/markdown'] ?? 0) > 0 && weights['text/markdown'] >= (weights['text/html'] ?? 0);
}
// RFC 8288 Link header for HTML pages: Markdown alternate, llms.txt and sitemap.
function linkHeader(pathname) {
  const links = ['</llms.txt>; rel="describedby"; type="text/plain"', '</sitemap.xml>; rel="sitemap"; type="application/xml"'];
  if (pathname.endsWith('/')) links.unshift(`<${pathname}index.md>; rel="alternate"; type="text/markdown"`);
  return links.join(', ');
}

// Security headers on every response. A full script-src CSP is not set: the site relies on inline scripts and
// third parties (Trustpilot, Clarity), so it needs a report-only trial first.
const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests",
};
// Stage 1 of a real CSP, report-only: nothing is blocked, the browser just reports what it would block (see /api/csp-report).
// 'unsafe-inline' stays for now because pages use inline scripts; the allowed hosts are the third parties the site loads.
const CSP_REPORT_ONLY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://widget.trustpilot.com https://*.clarity.ms https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline' https://widget.trustpilot.com",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self' https://*.clarity.ms https://widget.trustpilot.com https://*.trustpilot.com https://challenges.cloudflare.com",
  "frame-src https://widget.trustpilot.com https://*.trustpilot.com https://challenges.cloudflare.com",
  "report-uri /api/csp-report",
].join('; ');
// The blog panel and login pages must never be framed, even by our own pages.
function securityHeaders(pathname) {
  // Editor uploads are only ever embedded as images: an uploaded SVG/HTML opened directly gets no script rights.
  if (pathname.startsWith('/uploads/')) return { ...SECURITY_HEADERS, 'Content-Security-Policy': "sandbox; default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; media-src 'self'" };
  return pathname.startsWith('/admin') || pathname.startsWith('/api/')
    ? { ...SECURITY_HEADERS, 'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; upgrade-insecure-requests", 'X-Frame-Options': 'DENY' }
    : { ...SECURITY_HEADERS, 'X-Frame-Options': 'SAMEORIGIN', 'Content-Security-Policy-Report-Only': CSP_REPORT_ONLY };
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Cache-Control': 'no-store', ...securityHeaders(res.nwcPath || '/'), ...headers });
  res.end(body);
}

async function readBody(req, max = 100_000) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > max) throw new Error('too large');
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}

// Instagram: a refreshed token is kept in .data/ (the env var holds the first one). Never logged or sent to browsers.
// Default is outside the app folder so a redeploy cannot wipe it (the env token alone expires after ~60 days).
const DATA_DIR = resolve(process.env.INSTAGRAM_DATA_DIR || join(homedir(), '.nwc-data'));
const tokenFile = join(DATA_DIR, 'instagram-token.json');
const instagram = createInstagramFeed(process.env, {
  store: {
    read() { try { return JSON.parse(readFileSync(tokenFile, 'utf8')); } catch { return null; } },
    write(rec) { mkdirSync(DATA_DIR, { recursive: true }); writeFileSync(tokenFile, JSON.stringify(rec), { mode: 0o600 }); },
  },
});
instagram.refreshIfDue().catch(() => {});
setInterval(() => instagram.refreshIfDue().catch(() => {}), 12 * 60 * 60 * 1000).unref();
async function instagramApi(req, res, url) {
  if (req.method !== 'GET') return send(res, 405, '{"ok":false,"error":"method_not_allowed"}', { Allow: 'GET', 'Content-Type': 'application/json' });
  const r = await instagram.get(url.searchParams.get('after') || '');
  send(res, r.status, JSON.stringify(r.body), { 'Content-Type': 'application/json', 'Cache-Control': r.status === 200 ? 'public, max-age=300' : 'no-store' });
}

async function sendResponse(res, r) {
  const headers = Object.fromEntries(r.headers);
  const cookies = r.headers.getSetCookie?.() ?? [];
  if (cookies.length) headers['set-cookie'] = cookies;
  send(res, r.status, await r.text(), headers);
}
async function oauthApi(req, res, url) {
  if (req.method !== 'GET') return send(res, 405, 'Method Not Allowed', { Allow: 'GET' });
  if (url.pathname.startsWith('/api/auth')) return sendResponse(res, handleAuth(process.env));
  const request = new Request(`https://${req.headers.host || 'localhost'}${req.url}`, { headers: req.headers });
  return sendResponse(res, await handleCallback(request, process.env));
}

// Contact form flood protection. The proxy appends the real client address last, so that is the one we trust.
// Only submissions that are valid and about to be emailed count towards the email limits, so invalid junk can
// never lock real patients out. The loose request limit just keeps one address from hammering the server.
// Counters live in memory per Node process; with Turnstile switched on (TURNSTILE_SECRET) a script cannot reach them at all.
const requestsPerIp = createRateLimiter(120, 60 * 60 * 1000);
const emailsPerIp = createRateLimiter(5, 60 * 60 * 1000);
const emailsOverall = createRateLimiter(40, 60 * 60 * 1000);
function clientIp(req) {
  const xff = String(req.headers['x-forwarded-for'] || '').split(',').map((x) => x.trim()).filter(Boolean);
  return xff[xff.length - 1] || req.socket.remoteAddress || 'unknown';
}

// Browsers POST violation reports here. Logged (short, one line) so they show in the host's app logs; never stored or emailed.
const reportLimit = createRateLimiter(30, 60 * 60 * 1000);
async function cspReport(req, res) {
  if (req.method !== 'POST') return send(res, 405, '', { Allow: 'POST' });
  if (reportLimit(clientIp(req))) {
    try {
      const raw = (await readBody(req, 10_000)).toString('utf8');
      const r = JSON.parse(raw)['csp-report'] || {};
      console.warn('csp-report', [r['violated-directive'], r['blocked-uri'], r['document-uri']].map((x) => String(x ?? '').replace(/[\r\n]/g, ' ').slice(0, 200)).join(' | '));
    } catch { /* ignore malformed reports */ }
  }
  send(res, 204, '');
}

async function api(req, res, url) {
  if (req.method !== 'POST') return send(res, 405, '{"ok":false,"error":"method_not_allowed"}', { Allow: 'POST', 'Content-Type': 'application/json' });
  const ip = clientIp(req);
  if (!requestsPerIp(ip)) return send(res, 429, '{"ok":false,"error":"rate_limited"}', { 'Content-Type': 'application/json', 'Retry-After': '3600' });
  let body;
  try { body = await readBody(req); } catch { return send(res, 413, '{"ok":false,"error":"bad_request"}', { 'Content-Type': 'application/json' }); }
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
  const request = new Request(`${proto}://${host}${url.pathname}`, { method: 'POST', headers: req.headers, body });
  try {
    const r = await handleContact(request, process.env, Date.now(), { ip, allowSend: () => emailsPerIp(ip) && emailsOverall('all') });
    send(res, r.status, await r.text(), { 'Content-Type': 'application/json' });
  } catch (e) {
    console.error('contact handler error', e?.message);
    send(res, 500, '{"ok":false,"error":"server_error"}', { 'Content-Type': 'application/json' });
  }
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    res.nwcPath = url.pathname;
    if (url.pathname === '/api/instagram' || url.pathname === '/api/instagram/') return await instagramApi(req, res, url);
    if (['/api/auth', '/api/auth/', '/api/callback', '/api/callback/'].includes(url.pathname)) return await oauthApi(req, res, url);
    if (url.pathname === '/api/csp-report') return await cspReport(req, res);
    if (url.pathname === '/api/contact' || url.pathname === '/api/contact/') return await api(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });

    if (url.pathname === '/admin') return send(res, 301, '', { Location: '/admin/' }); // the panel loads config.yml relative to /admin/

    const redirect = redirectFor(url.pathname.toLowerCase());
    if (redirect) return send(res, redirect[1], '', { Location: redirect[0] });

    let file = resolveFile(url.pathname);
    const isPage = file && file.endsWith('.html');
    if (isPage && wantsMarkdown(req)) {
      const md = file.replace(/\.html$/, '.md');
      if (existsSync(md)) file = md;
    }
    if (file) {
      const immutable = file.includes(`${sep}_astro${sep}`);
      res.writeHead(200, {
        ...securityHeaders(url.pathname),
        'Content-Type': TYPES[extname(file)] || 'application/octet-stream',
        'Content-Length': statSync(file).size,
        'Cache-Control': immutable ? 'public, max-age=31536000, immutable' : 'public, max-age=300',
        ...(isPage ? { Vary: 'Accept', Link: linkHeader(url.pathname.endsWith('/') || url.pathname.endsWith('.html') ? url.pathname : `${url.pathname}/`) } : {}),
        ...(url.pathname.startsWith('/.well-known/') ? { 'Access-Control-Allow-Origin': '*' } : {}),
      });
      if (req.method === 'HEAD') return res.end();
      return createReadStream(file).pipe(res);
    }
    const nf = join(ROOT, '404.html');
    if (existsSync(nf)) return send(res, 404, readFileSync(nf), { 'Content-Type': 'text/html; charset=utf-8' });
    send(res, 404, 'Not found', { 'Content-Type': 'text/plain' });
  } catch (e) {
    console.error('request error', e?.message);
    if (!res.headersSent) send(res, 500, 'Server error');
  }
});

server.listen(PORT, () => console.log(`nwc-website listening on ${PORT}`));
