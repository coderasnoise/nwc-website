// Decap CMS GitHub login, step 1: sends the editor to GitHub. Runs as a Vercel Function.
// Env: GITHUB_OAUTH_ID (public id of the GitHub OAuth App).
const env = () => (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;

export function GET(request: Request) {
  const id = env().GITHUB_OAUTH_ID;
  if (!id) return new Response('GITHUB_OAUTH_ID is not set', { status: 500 });
  const state = crypto.randomUUID();
  const callback = new URL('/api/callback', request.url).toString();
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', id);
  url.searchParams.set('redirect_uri', callback);
  url.searchParams.set('scope', 'repo');
  url.searchParams.set('state', state);
  return new Response(null, {
    status: 302,
    headers: { Location: url.toString(), 'Set-Cookie': `oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/api; Max-Age=600` },
  });
}
