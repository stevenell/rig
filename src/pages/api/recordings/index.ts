import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { getRecording, insertRecording, listRecordings, newId } from '../../../lib/db';
import { field, intField, json } from '../../../lib/http';
import { checkUpload, extFor, isRecordingId } from '../../../lib/recordings';

export const prerender = false;

const brief = (r: { id: string; title: string; bytes: number; duration_ms: number | null; created_at: string }) => ({
  id: r.id,
  title: r.title,
  bytes: r.bytes,
  duration_ms: r.duration_ms,
  created_at: r.created_at,
});

/**
 * GET ?id=<id> → { recording | null }: is this take on the rig (row and audio)?
 * GET          → { recordings }, newest first.
 * The /ideas page asks before re-sending a take whose first answer got lost.
 */
export const GET: APIRoute = async ({ url }) => {
  try {
    const id = url.searchParams.get('id');
    if (id != null) {
      if (!isRecordingId(id)) return json({ error: 'not a recording id' }, 400);
      const rec = await getRecording(env.DB, id);
      const head = rec ? await env.RIG.head(rec.r2_key) : null;
      return json({ recording: rec && head && head.size === rec.bytes ? brief(rec) : null });
    }
    return json({ recordings: (await listRecordings(env.DB)).map(brief) });
  } catch (e: any) {
    return json({ error: `could not read the recordings: ${String(e?.message || e).slice(0, 200)}` }, 500);
  }
};

/**
 * multipart: audio (Blob), id?, title, notes, song_id, ref, duration_ms
 * → { ok: true, id, bytes, title, created_at } only once the audio is in R2 and its row is in D1.
 *
 * `id` (16 hex, chosen by the browser) makes a retry safe: a take that already
 * arrived is answered as saved instead of being stored a second time.
 */
export const POST: APIRoute = async ({ request }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'expected multipart form' }, 400);
  }
  const audio = form.get('audio');
  const check = checkUpload(audio instanceof File ? audio : null);
  if (!check.ok) return json({ error: check.error }, check.status);
  const file = audio as File;
  const mime = check.mime;

  const given = field(form, 'id', 64);
  if (given && !isRecordingId(given)) return json({ error: 'id must be 16 hex characters' }, 400);
  const id = given || newId();

  try {
    const existing = await getRecording(env.DB, id);
    if (existing) {
      if (existing.bytes !== file.size) return json({ error: 'another recording already has this id' }, 409);
      const head = await env.RIG.head(existing.r2_key);
      // The row is there but its audio is not (an earlier attempt broke off in between): store the audio again.
      if (!head || head.size !== existing.bytes) {
        await env.RIG.put(existing.r2_key, await file.arrayBuffer(), { httpMetadata: { contentType: existing.mime } });
      }
      return json({ ok: true, id, bytes: existing.bytes, title: existing.title, created_at: existing.created_at, duplicate: true });
    }

    const r2_key = `recordings/${id}.${extFor(mime)}`;
    const stored = await env.RIG.put(r2_key, await file.arrayBuffer(), { httpMetadata: { contentType: mime } });
    if (!stored || stored.size !== file.size) return json({ error: 'storage did not keep the whole recording' }, 502);

    const stamp = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    await insertRecording(env.DB, {
      id,
      title: field(form, 'title', 200) || `Idea · ${stamp}`,
      notes: field(form, 'notes'),
      song_id: field(form, 'song_id', 64) || null,
      ref: field(form, 'ref', 200),
      r2_key,
      mime,
      bytes: file.size,
      duration_ms: intField(form, 'duration_ms'),
    });
    // Read it back: "saved" is only said once the row is really there.
    const row = await getRecording(env.DB, id);
    if (!row) return json({ error: 'the audio was stored but its list entry was not written' }, 500);
    return json({ ok: true, id, bytes: row.bytes, title: row.title, created_at: row.created_at });
  } catch (e: any) {
    // If the audio reached R2 and the row did not, a retry with the same id writes the same key again.
    return json({ error: `could not save the recording: ${String(e?.message || e).slice(0, 200)}` }, 500);
  }
};
