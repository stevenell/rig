import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { isCheckList, parseCheckChange } from '../../lib/checks';
import { listAllChecks, listChecks, setChecks } from '../../lib/checks-db';
import { json } from '../../lib/http';

export const prerender = false;

// Auth and the cross-origin POST check are in src/middleware.ts, as for /api/notes.
// The body must be JSON, which a page on another site cannot send without a preflight.

/** Largest body the checks will read (600 items of 120 characters fit well inside). */
const BODY_MAX = 120_000;

/** GET ?list=setup → { list, checks: { "<item>": true } } · no list → { lists: { setup: {…}, … } } */
export const GET: APIRoute = async ({ url }) => {
  const list = url.searchParams.get('list');
  try {
    if (list == null) return json({ lists: await listAllChecks(env.DB) });
    if (!isCheckList(list)) return json({ error: 'unknown list' }, 400);
    return json({ list, checks: await listChecks(env.DB, list) });
  } catch (e: any) {
    return json({ error: `could not read the ticks: ${String(e?.message || e).slice(0, 200)}` }, 500);
  }
};

/**
 * JSON body:
 *   { list, item, checked }                 tick or un-tick one
 *   { list, items: { "<item>": bool, … } }  several at once
 *   mode: "merge"                           only tick (the first upload of a browser's old ticks: checked wins)
 * → { ok: true, list, checks } with the list as it is after the change.
 */
export const POST: APIRoute = async ({ request }) => {
  if (!(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) {
    return json({ error: 'expected a JSON body' }, 415);
  }
  let raw: unknown;
  try {
    const text = await request.text();
    if (text.length > BODY_MAX) return json({ error: 'too many items in one request' }, 413);
    raw = JSON.parse(text);
  } catch {
    return json({ error: 'the body is not JSON' }, 400);
  }
  const r = parseCheckChange(raw);
  if (!r.ok) return json({ error: r.error }, 400);
  try {
    await setChecks(env.DB, r.value.list, r.value.items);
    return json({ ok: true, list: r.value.list, checks: await listChecks(env.DB, r.value.list) });
  } catch (e: any) {
    return json({ error: `could not save the ticks: ${String(e?.message || e).slice(0, 200)}` }, 500);
  }
};
