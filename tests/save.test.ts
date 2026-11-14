import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { wantsBackgroundSave } from '../src/lib/forms-client.ts';
import { FETCH_HEADER, SAVE_MESSAGES, SaveError, afterSave, classifyResponse, fetchAnswer, getJson, postSave } from '../src/lib/save.ts';

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const JSON_TYPE = 'application/json';
const facts = (o: Partial<Parameters<typeof classifyResponse>[0]>) => classifyResponse({ type: 'basic', status: 200, redirected: false, contentType: JSON_TYPE, ...o });

/** A stand-in for fetch that records what was sent. */
function stub(answer: Response | (() => Response | Promise<Response>) | Error) {
  const calls: { url: string; init: RequestInit }[] = [];
  const f = (async (url: string, init: RequestInit = {}) => {
    calls.push({ url, init });
    if (answer instanceof Error) throw answer;
    return typeof answer === 'function' ? answer() : answer;
  }) as unknown as typeof fetch;
  return { fetch: f, calls };
}
const jsonRes = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': JSON_TYPE } });
const failure = async (p: Promise<unknown>): Promise<SaveError> => {
  try {
    await p;
  } catch (e) {
    assert.ok(e instanceof SaveError, `expected a SaveError, got ${e}`);
    return e;
  }
  assert.fail('expected the save to fail');
};

// ───────────── what an answer means ─────────────

test('classifyResponse: only a JSON answer from the rig is a save', () => {
  assert.equal(facts({}), 'ok');
  assert.equal(facts({ status: 201, contentType: 'application/json; charset=utf-8' }), 'ok');
});

test('classifyResponse: an expired Cloudflare Access session is "signed-out", never a save', () => {
  // fetch(…, { redirect: "manual" }) sees the redirect to the sign-in page as an opaque redirect.
  assert.equal(facts({ type: 'opaqueredirect', status: 0, contentType: null }), 'signed-out');
  // A followed redirect ends on the sign-in page: 200, HTML. The old code called that saved.
  assert.equal(facts({ redirected: true, contentType: 'text/html' }), 'signed-out');
  assert.equal(facts({ redirected: true }), 'signed-out');
  assert.equal(facts({ status: 401, contentType: 'text/html' }), 'signed-out');
  // The app's own "Not authorized" page and Access refusals are HTML 403s.
  assert.equal(facts({ status: 403, contentType: 'text/html; charset=utf-8' }), 'signed-out');
});

test('classifyResponse: a 200 that is not JSON did not come from the API', () => {
  assert.equal(facts({ contentType: 'text/html' }), 'not-json');
  assert.equal(facts({ contentType: null }), 'not-json');
  assert.equal(facts({ status: 204, contentType: null }), 'not-json');
});

test('classifyResponse: refusals and server errors', () => {
  assert.equal(facts({ status: 400 }), 'rejected');
  assert.equal(facts({ status: 413 }), 'rejected');
  // The cross-origin block and the API's own 403s are plain text or JSON, not the sign-in page.
  assert.equal(facts({ status: 403, contentType: 'text/plain' }), 'rejected');
  assert.equal(facts({ status: 403 }), 'rejected');
  assert.equal(facts({ status: 500, contentType: 'text/html' }), 'server');
  assert.equal(facts({ status: 502 }), 'server');
  assert.equal(facts({ status: 302, contentType: null }), 'server');
});

// ───────────── postSave ─────────────

test('postSave sends JSON or a form, marked so the middleware answers in JSON, and never follows a redirect', async () => {
  const a = stub(jsonRes({ ok: true, n: 1 }));
  assert.deepEqual(await postSave('/api/checks', { list: 'setup', item: 'a', checked: true }, { fetch: a.fetch }), { ok: true, n: 1 });
  const init = a.calls[0].init;
  assert.equal(a.calls[0].url, '/api/checks');
  assert.equal(init.method, 'POST');
  assert.equal(init.redirect, 'manual');
  assert.equal(init.credentials, 'same-origin');
  const h = init.headers as Record<string, string>;
  assert.equal(h[FETCH_HEADER], '1');
  assert.equal(h.accept, JSON_TYPE);
  assert.equal(h['content-type'], JSON_TYPE);
  assert.equal(init.body, '{"list":"setup","item":"a","checked":true}');

  const b = stub(jsonRes({ ok: true }));
  const fd = new FormData();
  fd.set('body', 'a note');
  await postSave('/api/notes', fd, { fetch: b.fetch });
  assert.equal(b.calls[0].init.body, fd);
  assert.ok(!('content-type' in (b.calls[0].init.headers as object)), 'the browser sets the multipart boundary itself');
});

test('postSave fails loudly for every answer that is not a confirmed save', async () => {
  // The Access sign-in redirect, as fetch reports it with redirect: "manual".
  const opaque = { type: 'opaqueredirect', status: 0, redirected: false, headers: new Headers(), text: async () => '' } as unknown as Response;
  let e = await failure(postSave('/api/notes', {}, { fetch: stub(opaque).fetch }));
  assert.equal(e.kind, 'signed-out');
  assert.equal(e.message, SAVE_MESSAGES['signed-out']);
  assert.ok(e.retryable);

  // The sign-in page itself, 200 HTML.
  e = await failure(postSave('/api/notes', {}, { fetch: stub(new Response('<html>Sign in</html>', { headers: { 'content-type': 'text/html' } })).fetch }));
  assert.equal(e.kind, 'not-json');

  // JSON by its label only.
  e = await failure(postSave('/api/notes', {}, { fetch: stub(new Response('<html>', { headers: { 'content-type': JSON_TYPE } })).fetch }));
  assert.equal(e.kind, 'not-json');
  e = await failure(postSave('/api/notes', {}, { fetch: stub(jsonRes('saved')).fetch }));
  assert.equal(e.kind, 'not-json');

  // The API's own refusal, with its reason.
  e = await failure(postSave('/api/checks', {}, { fetch: stub(jsonRes({ error: 'list must be one of: setup' }, 400)).fetch }));
  assert.equal(e.kind, 'rejected');
  assert.equal(e.status, 400);
  assert.match(e.message, /refused it: list must be one of: setup/);
  assert.ok(!e.retryable, 'sending the same thing again will not help');

  // A 200 that carries an error is not a save either.
  e = await failure(postSave('/api/x', {}, { fetch: stub(jsonRes({ error: 'nope' })).fetch }));
  assert.equal(e.kind, 'rejected');
  assert.equal(e.message, 'nope');

  // A crash page: the HTML is reduced to plain words.
  e = await failure(postSave('/api/x', {}, { fetch: stub(new Response('<h1>Internal <b>Error</b></h1>', { status: 500, headers: { 'content-type': 'text/html' } })).fetch }));
  assert.equal(e.kind, 'server');
  assert.match(e.message, /had an error: Internal Error$/);
  e = await failure(postSave('/api/x', {}, { fetch: stub(new Response('', { status: 503 })).fetch }));
  assert.match(e.message, /\(error 503\)/);

  // No connection.
  e = await failure(postSave('/api/x', {}, { fetch: stub(new TypeError('Failed to fetch')).fetch }));
  assert.equal(e.kind, 'offline');
  assert.ok(e.retryable);
});

test('postSave gives up after the timeout and says so', async () => {
  const hang = ((_: string, init: RequestInit) =>
    new Promise((_, reject) => init.signal!.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))))) as unknown as typeof fetch;
  const e = await failure(postSave('/api/x', {}, { fetch: hang, timeout: 20 }));
  assert.equal(e.kind, 'timeout');
  assert.equal(e.message, SAVE_MESSAGES.timeout);
});

test('getJson applies the same checks to a read', async () => {
  const ok = stub(jsonRes({ checks: { a: true } }));
  assert.deepEqual(await getJson('/api/checks?list=setup', { fetch: ok.fetch }), { checks: { a: true } });
  assert.equal(ok.calls[0].init.redirect, 'manual');
  assert.equal(ok.calls[0].init.cache, 'no-store');
  const opaque = { type: 'opaqueredirect', status: 0, redirected: false, headers: new Headers() } as unknown as Response;
  assert.equal((await failure(getJson('/api/checks', { fetch: stub(opaque).fetch }))).kind, 'signed-out');
  assert.equal((await failure(getJson('/api/checks', { fetch: stub(new Error('down')).fetch }))).kind, 'offline');
  assert.equal((await failure(getJson('/api/checks', { fetch: stub(jsonRes({ error: 'x' }, 500)).fetch }))).kind, 'server');
});

// ───────────── middleware side ─────────────

test('fetchAnswer turns the endpoint\'s own "303 → page" into JSON and leaves everything else alone', async () => {
  const out = fetchAnswer(new Response(null, { status: 303, headers: { location: '/notes?k=mc8' } }));
  assert.equal(out.status, 200);
  assert.equal(out.headers.get('content-type'), JSON_TYPE);
  assert.equal(out.headers.get('location'), null);
  assert.deepEqual(await out.json(), { ok: true, location: '/notes?k=mc8' });

  for (const res of [jsonRes({ ok: true }), jsonRes({ error: 'x' }, 400), new Response('boom', { status: 500 }), new Response(null, { status: 303 })]) {
    assert.equal(fetchAnswer(res), res);
  }
});

test('the middleware only answers in JSON for marked saves, after the auth and origin checks', () => {
  const m = read('../src/middleware.ts');
  const auth = m.indexOf('if (!who) return forbiddenPage');
  const origin = m.indexOf('origin !== ctx.url.origin');
  const marked = m.indexOf('ctx.request.headers.get(FETCH_HEADER)');
  const next = m.indexOf('await next()');
  assert.ok(auth > 0 && origin > auth && marked > origin && next > marked, 'auth, then origin, then the endpoint');
  assert.match(m, /const viaFetch = unsafe && /, 'pages and downloads are never rewritten');
  assert.match(m, /if \(!viaFetch\) throw e;/);
  assert.match(m, /if \(viaFetch\) res = fetchAnswer\(res\);/);
  assert.doesNotMatch(m, /pathname/, 'no path is exempt from auth');
});

// ───────────── forms ─────────────

test('afterSave: the same page reloads, another page is opened, and nothing leaves the site', () => {
  const here = { origin: 'https://rig.example', pathname: '/notes', search: '?k=mc8' };
  assert.deepEqual(afterSave('/notes?k=mc8', here), { reload: true, href: '/notes?k=mc8' });
  assert.deepEqual(afterSave('/notes?k=mc8#n-3', here), { reload: true, href: '/notes?k=mc8#n-3' });
  assert.deepEqual(afterSave('/notes', here), { reload: false, href: '/notes' });
  assert.deepEqual(afterSave('/mc8/backups/abc', here), { reload: false, href: '/mc8/backups/abc' });
  assert.deepEqual(afterSave('https://rig.example/songs/1', here), { reload: false, href: '/songs/1' });
  assert.deepEqual(afterSave('https://evil.example/x', here), { reload: true, href: '/notes?k=mc8' });
  assert.deepEqual(afterSave('//evil.example/x', here), { reload: true, href: '/notes?k=mc8' });
});

test('wantsBackgroundSave: same-site POST forms to /api/, unless the form opts out', () => {
  const origin = 'https://rig.example';
  const here = 'https://rig.example/notes?k=mc8';
  const f = (o: Partial<Parameters<typeof wantsBackgroundSave>[0]>) => wantsBackgroundSave({ method: 'post', action: '/api/notes', native: false, target: null, ...o }, origin, here);
  assert.ok(f({}));
  assert.ok(f({ method: 'POST', action: 'https://rig.example/api/learn/log' }));
  assert.ok(f({ target: '_self' }));
  assert.ok(!f({ method: 'get' }), 'search and compare forms are left alone');
  assert.ok(!f({ native: true }), 'data-native: the answer is a file download');
  assert.ok(!f({ target: '_blank' }));
  assert.ok(!f({ action: '/mc8/diff' }));
  assert.ok(!f({ action: null }), 'no action posts to the page itself, which is not an API');
  assert.ok(!f({ action: 'https://evil.example/api/notes' }));
  assert.ok(!f({ action: '//evil.example/api/notes' }));
});

test('every page gets the form handler; the one download form opts out', () => {
  const layout = read('../src/layouts/RigLayout.astro');
  assert.match(layout, /import \{ enhanceForms \} from '\.\.\/lib\/forms-client';\s+enhanceForms\(\);/);
  const forms = read('../src/lib/forms-client.ts');
  assert.match(forms, /if \(e\.defaultPrevented/, 'forms that handle submit themselves (confirm, own fetch) are left alone');
  assert.match(forms, /What you typed is still here/);
  const mc8 = read('../src/pages/mc8/index.astro');
  assert.match(mc8, /action="\/api\/mc8\/export\/full"[^>]*data-native/);
  // The other page scripts that save in the background use the same check.
  for (const f of ['../src/pages/mc8/history.astro', '../src/pages/mc8/lab/inbox.astro', '../src/pages/ideas.astro', '../src/lib/checks-client.ts']) {
    const src = read(f);
    assert.match(src, /postSave/, f);
    assert.doesNotMatch(src, /\bfetch\(/, `${f} has no unchecked fetch`);
    assert.doesNotMatch(src, /res\.redirected/, f);
  }
});
