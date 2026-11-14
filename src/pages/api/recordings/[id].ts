import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { deleteRecording, getRecording, updateRecording } from '../../../lib/db';
import { back, field, json } from '../../../lib/http';

export const prerender = false;

/**
 * form: _action = save (title, notes, song_id, ref) | delete
 * save changes only the fields the form carries, so naming a fresh take
 * (title and notes only) keeps its song and ref.
 */
export const POST: APIRoute = async ({ params, request }) => {
  const rec = await getRecording(env.DB, params.id!);
  if (!rec) return json({ error: 'not found' }, 404);
  const form = await request.formData();
  if (field(form, '_action') === 'delete') {
    await env.RIG.delete(rec.r2_key);
    await deleteRecording(env.DB, rec.id);
    return back(form, '/ideas');
  }
  const has = (name: string) => form.get(name) !== null;
  await updateRecording(env.DB, rec.id, {
    title: has('title') ? field(form, 'title', 200) || rec.title : rec.title,
    notes: has('notes') ? field(form, 'notes') : rec.notes,
    song_id: has('song_id') ? field(form, 'song_id', 64) || null : rec.song_id,
    ref: has('ref') ? field(form, 'ref', 200) : rec.ref,
  });
  return back(form, '/ideas');
};
