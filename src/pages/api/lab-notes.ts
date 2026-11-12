import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { PLAN_VERSION } from '../../data/mc8';
import { isGearId, isLabBank } from '../../data/mc8-lab';
import { field, json } from '../../lib/http';
import { isLabStatus, parseEndedOnText, parseLabEdit, parseLabNote, parseLabStatus } from '../../lib/lab-notes';
import { deleteLabNote, getLabNote, insertLabNote, listLabNotes, setLabNoteStatus, updateLabNote } from '../../lib/lab-notes-db';

export const prerender = false;

// Auth and the cross-origin POST check are in src/middleware.ts, as for /api/notes.

const OPTS = { planVersion: PLAN_VERSION, isGear: isGearId };
const FALLBACK = '/mc8/lab/inbox';
/** Largest field the checks will look at; anything longer is refused before parsing. */
const FIELD_MAX = 8000;

/** GET ?status=open|applied|wontfix|all (default open) &bank=<n> → { notes }, newest first */
export const GET: APIRoute = async ({ url }) => {
  const status = url.searchParams.get('status') || 'open';
  if (status !== 'all' && !isLabStatus(status)) return json({ error: 'status must be open, applied, wontfix or all' }, 400);
  const bankText = url.searchParams.get('bank');
  const bank = bankText ? Number(bankText) : undefined;
  if (bank != null && !isLabBank(bank)) return json({ error: 'bank must be 1–128' }, 400);
  const notes = await listLabNotes(env.DB, { status: status === 'all' ? undefined : status, bank });
  return json({ notes });
};

/**
 * form: _action = save | status | delete
 *   save   · no id: new note · bank, key, combo, gear, verdict, rating, body, ended_on (JSON object), plan_seen, ref
 *            id: edit · gear, combo, verdict, rating, body, ended_on or ended_on_text ("pedal.knob = value" lines), status, applied_in
 *   status · id, status (open | applied | wontfix), applied_in (needed for applied)
 *   delete · id
 * Answers JSON when asked (Accept: application/json), otherwise redirects to `return`
 * (errors as ?error=).
 */
export const POST: APIRoute = async ({ request }) => {
  const wantsJson = (request.headers.get('accept') || '').includes('application/json');
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return wantsJson ? json({ error: 'expected a form' }, 400) : new Response('expected a form', { status: 400 });
  }

  const target = () => {
    const r = field(form, 'return', 500);
    return r.startsWith('/') && !r.startsWith('//') ? r : FALLBACK;
  };
  const redirect = (location: string) => new Response(null, { status: 303, headers: { location } });
  const done = (o: Record<string, unknown>) => (wantsJson ? json(o) : redirect(target()));
  const fail = (error: string, status = 400) => {
    if (wantsJson) return json({ error }, status);
    const u = new URL(target(), 'http://x');
    u.searchParams.set('error', error);
    return redirect(u.pathname + u.search + u.hash);
  };

  const raw: Record<string, unknown> = {};
  for (const f of ['ref', 'bank', 'key', 'gear', 'combo', 'verdict', 'rating', 'body', 'ended_on', 'status', 'applied_in', 'plan_seen', 'recording_id']) {
    const v = form.get(f);
    if (typeof v !== 'string') continue;
    if (v.length > FIELD_MAX) return fail(`${f} is too long.`);
    raw[f] = v;
  }
  const endedText = form.get('ended_on_text');
  if (typeof endedText === 'string') {
    if (endedText.length > FIELD_MAX) return fail('ended_on_text is too long.');
    const e = parseEndedOnText(endedText);
    if (!e.ok) return fail(e.error);
    raw.ended_on = e.value;
  }

  const action = field(form, '_action', 20) || 'save';
  const id = field(form, 'id', 64);

  if (action === 'save' && !id) {
    const r = parseLabNote(raw, OPTS);
    if (!r.ok) return fail(r.error);
    return done({ note: await insertLabNote(env.DB, r.value) });
  }

  const note = id ? await getLabNote(env.DB, id) : null;
  if (!note) return fail('Note not found.', 404);

  if (action === 'save') {
    const r = parseLabEdit(note, raw, OPTS);
    if (!r.ok) return fail(r.error);
    await updateLabNote(env.DB, note.id, r.value);
    return done({ note: await getLabNote(env.DB, note.id) });
  }
  if (action === 'status') {
    if (!raw.status) return fail('status is missing.');
    const r = parseLabStatus(raw.status, raw.applied_in);
    if (!r.ok) return fail(r.error);
    await setLabNoteStatus(env.DB, note.id, r.value.status, r.value.applied_in);
    return done({ note: await getLabNote(env.DB, note.id) });
  }
  if (action === 'delete') {
    await deleteLabNote(env.DB, note.id);
    return done({ ok: true, id: note.id });
  }
  return fail('unknown action');
};
