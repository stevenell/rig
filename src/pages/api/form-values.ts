import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { formSpec } from '../../lib/form-specs';
import { FORM_LIMITS, isFormId, parseFormChange } from '../../lib/form-values';
import { listFormValues, setFormValues } from '../../lib/forms-db';
import { json } from '../../lib/http';

export const prerender = false;

// Auth and the cross-origin POST check are in src/middleware.ts, as for /api/checks.
// The body must be JSON, which a page on another site cannot send without a preflight.

/** GET ?form=rc505-cal → { form, values: { "<field>": "<value>" } } (cleared fields left out). */
export const GET: APIRoute = async ({ url }) => {
  const form = url.searchParams.get('form');
  if (!isFormId(form) || !formSpec(form)) return json({ error: 'unknown form' }, 400);
  try {
    return json({ form, values: await listFormValues(env.DB, form) });
  } catch (e: any) {
    return json({ error: `could not read the answers: ${String(e?.message || e).slice(0, 200)}` }, 500);
  }
};

/**
 * JSON body:
 *   { form, field, value }                     one answer ('' clears it)
 *   { form, values: { "<field>": value, … } }  several at once
 * Only the fields the form really has are accepted, each checked against its kind.
 * → { ok: true, form, values } with the form as it is after the change.
 */
export const POST: APIRoute = async ({ request }) => {
  if (!(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) {
    return json({ error: 'expected a JSON body' }, 415);
  }
  let raw: unknown;
  try {
    const text = await request.text();
    if (text.length > FORM_LIMITS.body) return json({ error: 'too much in one request' }, 413);
    raw = JSON.parse(text);
  } catch {
    return json({ error: 'the body is not JSON' }, 400);
  }
  const r = parseFormChange(raw, formSpec);
  if (!r.ok) return json({ error: r.error }, 400);
  try {
    await setFormValues(env.DB, r.value.form, r.value.values);
    return json({ ok: true, form: r.value.form, values: await listFormValues(env.DB, r.value.form) });
  } catch (e: any) {
    return json({ error: `could not save the answers: ${String(e?.message || e).slice(0, 200)}` }, 500);
  }
};
