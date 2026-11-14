/**
 * Saving from the browser without pretending. Every background save on the
 * site goes through postSave(), which only reports success when the rig itself
 * answered with JSON. The cases that used to look like a save and were not:
 *
 *   - Cloudflare Access session expired: the POST is answered by a redirect to
 *     the sign-in page and never reaches the rig.
 *   - No connection, or the request timed out.
 *   - The server failed (a 500 page) or refused the input.
 *
 * No imports, so the page scripts, the middleware and the tests can all use it.
 */

/** Sent by postSave(); the middleware then answers a redirect as JSON (see fetchAnswer). */
export const FETCH_HEADER = 'x-rig-fetch';

export type SaveFailure = 'offline' | 'timeout' | 'signed-out' | 'not-json' | 'rejected' | 'server';

export class SaveError extends Error {
  kind: SaveFailure;
  status: number;
  constructor(kind: SaveFailure, message: string, status = 0) {
    super(message);
    this.name = 'SaveError';
    this.kind = kind;
    this.status = status;
  }
  /** Worth trying again without the user changing anything. */
  get retryable() {
    return this.kind !== 'rejected';
  }
}

/** Plain words for each failure, ending without a full stop so a page can add what was kept. */
export const SAVE_MESSAGES: Record<SaveFailure, string> = {
  offline: 'no connection',
  timeout: 'the rig took too long to answer',
  'signed-out': 'you are signed out',
  'not-json': 'the answer did not come from the rig (probably the sign-in page)',
  rejected: 'the rig refused it',
  server: 'the rig had an error',
};

export interface ResponseFacts {
  /** Response.type: "opaqueredirect" is a redirect seen with redirect: "manual". */
  type: string;
  status: number;
  redirected: boolean;
  contentType: string | null;
}

/**
 * What a response to a save means, before reading its body.
 * "ok" still needs the JSON body to be read; the others are failures.
 */
export function classifyResponse(r: ResponseFacts): 'ok' | SaveFailure {
  // With redirect: "manual" any redirect is opaque (status 0). The rig's own
  // redirects are turned into JSON by the middleware, so this one is Access.
  if (r.type === 'opaqueredirect' || r.status === 0) return 'signed-out';
  // A followed redirect ended somewhere else: also not the rig's answer.
  if (r.redirected) return 'signed-out';
  if (r.status === 401) return 'signed-out';
  const isJson = /\bjson\b/i.test(r.contentType ?? '');
  // The app's own "Not authorized" page, or Access refusing the request (both HTML).
  if (r.status === 403 && /html/i.test(r.contentType ?? '')) return 'signed-out';
  if (r.status >= 200 && r.status < 300) return isJson ? 'ok' : 'not-json';
  if (r.status >= 400 && r.status < 500) return 'rejected';
  return 'server';
}

const plain = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);

export interface PostOptions {
  /** Give up after this long (ms). Default 30 s; uploads pass more. */
  timeout?: number;
  fetch?: typeof fetch;
}

/**
 * POST a form or a JSON object and return the rig's JSON answer.
 * Throws SaveError for anything that is not a confirmed save.
 */
export async function postSave<T = Record<string, unknown>>(url: string, body: FormData | Record<string, unknown>, opts: PostOptions = {}): Promise<T> {
  const doFetch = opts.fetch ?? fetch;
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers: Record<string, string> = { accept: 'application/json', [FETCH_HEADER]: '1' };
  if (!isForm) headers['content-type'] = 'application/json';
  const ctl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    ctl.abort();
  }, opts.timeout ?? 30000);

  let res: Response;
  try {
    res = await doFetch(url, {
      method: 'POST',
      body: isForm ? (body as FormData) : JSON.stringify(body),
      headers,
      redirect: 'manual',
      credentials: 'same-origin',
      signal: ctl.signal,
    });
  } catch {
    clearTimeout(timer);
    throw timedOut ? new SaveError('timeout', SAVE_MESSAGES.timeout) : new SaveError('offline', SAVE_MESSAGES.offline);
  }
  clearTimeout(timer);

  const kind = classifyResponse({ type: res.type, status: res.status, redirected: res.redirected, contentType: res.headers.get('content-type') });
  if (kind === 'signed-out' || kind === 'not-json') throw new SaveError(kind, SAVE_MESSAGES[kind], res.status);

  const text = await res.text().catch(() => '');
  let data: any = null;
  try {
    data = JSON.parse(text);
  } catch {}
  if (kind === 'ok') {
    if (!data || typeof data !== 'object') throw new SaveError('not-json', SAVE_MESSAGES['not-json'], res.status);
    if (typeof data.error === 'string' && data.error) throw new SaveError('rejected', data.error, res.status);
    return data as T;
  }
  const detail = (data && typeof data.error === 'string' && data.error) || plain(text);
  throw new SaveError(kind, detail ? `${SAVE_MESSAGES[kind]}: ${detail}` : `${SAVE_MESSAGES[kind]} (error ${res.status})`, res.status);
}

/** GET JSON from the rig with the same checks. */
export async function getJson<T = Record<string, unknown>>(url: string, opts: PostOptions = {}): Promise<T> {
  const doFetch = opts.fetch ?? fetch;
  let res: Response;
  try {
    res = await doFetch(url, { headers: { accept: 'application/json', [FETCH_HEADER]: '1' }, redirect: 'manual', credentials: 'same-origin', cache: 'no-store' });
  } catch {
    throw new SaveError('offline', SAVE_MESSAGES.offline);
  }
  const kind = classifyResponse({ type: res.type, status: res.status, redirected: res.redirected, contentType: res.headers.get('content-type') });
  if (kind !== 'ok') throw new SaveError(kind, SAVE_MESSAGES[kind], res.status);
  try {
    return (await res.json()) as T;
  } catch {
    throw new SaveError('not-json', SAVE_MESSAGES['not-json'], res.status);
  }
}

/**
 * Middleware side. A form endpoint answers a successful save with "303 → the
 * page to show". A fetch cannot tell that redirect from the Access sign-in
 * redirect, so for requests marked with FETCH_HEADER the redirect becomes
 * { ok: true, location } and the page script navigates itself.
 */
export function fetchAnswer(res: Response): Response {
  if (res.status < 300 || res.status >= 400) return res;
  const location = res.headers.get('location');
  if (!location) return res;
  return new Response(JSON.stringify({ ok: true, location }), { status: 200, headers: { 'content-type': 'application/json' } });
}

/** Where a saved form should go: the same page reloads (so the list is re-read), another page is opened. */
export function afterSave(location: string, here: { pathname: string; search: string; origin: string }): { reload: boolean; href: string } {
  let u: URL;
  try {
    u = new URL(location, here.origin + here.pathname + here.search);
  } catch {
    return { reload: true, href: here.pathname + here.search };
  }
  if (u.origin !== here.origin) return { reload: true, href: here.pathname + here.search };
  const href = u.pathname + u.search + u.hash;
  return { reload: u.pathname === here.pathname && u.search === here.search, href };
}
