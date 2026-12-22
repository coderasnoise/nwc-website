// Decap CMS GitHub login, step 2: swaps GitHub's code for a token and hands it to the panel window.
// Env: GITHUB_OAUTH_ID, GITHUB_OAUTH_SECRET, ADMIN_ORIGIN (default https://northwesternclinic.com).
const env = () => (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;

function page(origin: string, status: 'success' | 'error', payload: object) {
  const message = `authorization:github:${status}:${JSON.stringify(payload)}`;
  const html = `<!doctype html><meta charset="utf-8"><script>
(function () {
  var msg = ${JSON.stringify(message)};
  var target = ${JSON.stringify(origin)};
  window.addEventListener('message', function (e) {
    if (e.data === 'authorizing:github') window.opener.postMessage(msg, target);
  });
  window.opener && window.opener.postMessage('authorizing:github', target);
})();
</script>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

export async function GET(request: Request) {
  const { GITHUB_OAUTH_ID, GITHUB_OAUTH_SECRET, ADMIN_ORIGIN } = env();
  const origin = ADMIN_ORIGIN ?? 'https://northwesternclinic.com';
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieState = /(?:^|; )oauth_state=([^;]+)/.exec(request.headers.get('cookie') ?? '')?.[1];
  if (!GITHUB_OAUTH_ID || !GITHUB_OAUTH_SECRET) return new Response('OAuth is not configured', { status: 500 });
  if (!code || !state || state !== cookieState) return page(origin, 'error', { message: 'Invalid login state. Please try again.' });
  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ client_id: GITHUB_OAUTH_ID, client_secret: GITHUB_OAUTH_SECRET, code }),
  });
  const data = (await res.json()) as { access_token?: string; error?: string };
  if (!data.access_token) return page(origin, 'error', { message: data.error ?? 'GitHub login failed' });
  return page(origin, 'success', { token: data.access_token, provider: 'github' });
}
