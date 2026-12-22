// Decap CMS GitHub login (served by server.mjs on Hostinger). Two steps:
//   GET /api/auth     -> redirects the editor to GitHub
//   GET /api/callback -> swaps GitHub's code for a token and hands it to the /admin/ window
// Env (set in hPanel, never committed): GITHUB_OAUTH_ID, GITHUB_OAUTH_SECRET, ADMIN_ORIGIN (default https://northwesternclinic.com).

export interface OAuthEnv {
  GITHUB_OAUTH_ID?: string;
  GITHUB_OAUTH_SECRET?: string;
  ADMIN_ORIGIN?: string;
  /** Test hook only. */
  GITHUB_TOKEN_URL?: string;
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

const origin = (env: OAuthEnv) => (env.ADMIN_ORIGIN ?? 'https://northwesternclinic.com').replace(/\/$/, '');

export function handleAuth(env: OAuthEnv): Response {
  if (!env.GITHUB_OAUTH_ID) return new Response('Login is not configured', { status: 500 });
  const state = crypto.randomUUID();
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', env.GITHUB_OAUTH_ID);
  url.searchParams.set('redirect_uri', `${origin(env)}/api/callback`);
  // public_repo is enough for this public repo; `repo` would expose every private repo of the editor.
  url.searchParams.set('scope', 'public_repo');
  url.searchParams.set('state', state);
  return new Response(null, {
    status: 302,
    headers: { Location: url.toString(), 'Cache-Control': 'no-store', 'Set-Cookie': `oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/api; Max-Age=600` },
  });
}

function page(env: OAuthEnv, status: 'success' | 'error', payload: object): Response {
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`;
  const html = `<!doctype html><meta charset="utf-8"><script>
(function () {
  var msg = ${JSON.stringify(message).replace(/</g, '\\u003c')};
  var target = ${JSON.stringify(origin(env))};
  window.addEventListener('message', function (e) {
    if (e.origin === target && e.data === 'authorizing:github') window.opener.postMessage(msg, target);
  });
  if (window.opener) window.opener.postMessage('authorizing:github', target);
})();
</script>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Set-Cookie': 'oauth_state=; Path=/api; Max-Age=0' } });
}

export async function handleCallback(request: Request, env: OAuthEnv): Promise<Response> {
  if (!env.GITHUB_OAUTH_ID || !env.GITHUB_OAUTH_SECRET) return new Response('Login is not configured', { status: 500 });
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieState = /(?:^|; )oauth_state=([^;]+)/.exec(request.headers.get('cookie') ?? '')?.[1];
  if (!code || !state || !cookieState || !safeEqual(state, cookieState)) return page(env, 'error', { message: 'Invalid login state. Please try again.' });
  let data: { access_token?: string; error?: string } = {};
  try {
    const res = await fetch(env.GITHUB_TOKEN_URL ?? 'https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ client_id: env.GITHUB_OAUTH_ID, client_secret: env.GITHUB_OAUTH_SECRET, code }),
    });
    data = (await res.json()) as typeof data;
  } catch {
    return page(env, 'error', { message: 'GitHub login failed. Please try again.' });
  }
  if (!data.access_token) return page(env, 'error', { message: 'GitHub login failed. Please try again.' });
  return page(env, 'success', { token: data.access_token, provider: 'github' });
}
