import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { deleteRecording, getRecording, updateRecording } from '../../../lib/db';
import { back, field, json } from '../../../lib/http';

export const prerender = false;

/** form: _action = save (title, notes, song_id, ref) | delete */
export const POST: APIRoute = async ({ params, request }) => {
  const rec = await getRecording(env.DB, params.id!);
  if (!rec) return json({ error: 'not found' }, 404);
  const form = await request.formData();
  if (field(form, '_action') === 'delete') {
    await env.RIG.delete(rec.r2_key);
    await deleteRecording(env.DB, rec.id);
    return back(form, '/ideas');
  }
  await updateRecording(env.DB, rec.id, {
    title: field(form, 'title', 200) || rec.title,
    notes: field(form, 'notes'),
    song_id: field(form, 'song_id', 64) || null,
    ref: field(form, 'ref', 200),
  });
  return back(form, '/ideas');
};
