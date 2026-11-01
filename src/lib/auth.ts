/**
 * Identity from Cloudflare Access, following the books/records pattern but
 * stricter: the whole hostname is private, and an empty allowlist denies.
 *
 * In production Access injects `Cf-Access-Authenticated-User-Email`. During
 * `astro dev` there is no proxy, so requests are treated as a local dev user.
 */
import { env } from 'cloudflare:workers';

export interface Who {
  email: string | null;
  isDev: boolean;
}

function allowlist(): string[] {
  const e = env as unknown as Record<string, string | undefined>;
  return [e.STEVEN_EMAIL, e.EMILY_EMAIL, ...(e.RIG_EXTRA_EMAILS || '').split(',')]
    .map((s) => (s || '').trim().toLowerCase())
    .filter(Boolean);
}

/** Returns null when the caller has no allowlisted Access identity. */
export function whoami(request: Request): Who | null {
  const email = request.headers.get('Cf-Access-Authenticated-User-Email');
  if (!email) {
    if (!import.meta.env.DEV) return null;
    return { email: null, isDev: true };
  }
  const allowed = allowlist();
  if (!allowed.includes(email.toLowerCase())) return null;
  return { email, isDev: false };
}

export function forbiddenPage(request: Request): Response {
  const email = request.headers.get('Cf-Access-Authenticated-User-Email');
  const who = email
    ? `You are signed in as <strong>${email.replace(/[<>&]/g, '')}</strong>, which is not on the list.`
    : 'You are not signed in.';
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Not authorized</title>
<style>
  :root { color-scheme: dark; }
  body { margin:0; min-height:100vh; display:grid; place-items:center;
    font-family:system-ui,sans-serif; background:#0b0d12; color:#e8ecf4; padding:24px; }
  .card { max-width:26rem; text-align:center; line-height:1.5; }
  h1 { font-size:1.2rem; margin:0 0 10px; }
  p { color:#8b95ab; margin:0 0 16px; font-size:0.95rem; }
</style></head>
<body><div class="card">
  <h1>Not authorized</h1>
  <p>This rig hub is private. ${who}</p>
</div></body></html>`;
  return new Response(html, {
    status: 403,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}
