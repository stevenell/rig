import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { insertRecording, newId } from '../../../lib/db';
import { field, intField, json } from '../../../lib/http';

export const prerender = false;

const MAX_BYTES = 50 * 1024 * 1024;

const extFor = (mime: string) =>
  mime.includes('mp4') || mime.includes('aac') ? 'm4a' : mime.includes('ogg') ? 'ogg' : mime.includes('wav') ? 'wav' : 'webm';

/** multipart: audio (Blob), title, notes, song_id, ref, duration_ms */
export const POST: APIRoute = async ({ request }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'expected multipart form' }, 400);
  }
  const audio = form.get('audio');
  if (!(audio instanceof File) || audio.size === 0) return json({ error: 'missing audio' }, 400);
  if (audio.size > MAX_BYTES) return json({ error: 'recording is larger than 50 MB' }, 413);

  const mime = (audio.type || 'audio/webm').split(';')[0];
  if (!mime.startsWith('audio/') && !mime.startsWith('video/')) return json({ error: 'not an audio file' }, 415);

  const id = newId();
  const r2_key = `recordings/${id}.${extFor(mime)}`;
  await env.RIG.put(r2_key, await audio.arrayBuffer(), { httpMetadata: { contentType: mime } });

  const stamp = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  await insertRecording(env.DB, {
    id,
    title: field(form, 'title', 200) || `Idea · ${stamp}`,
    notes: field(form, 'notes'),
    song_id: field(form, 'song_id', 64) || null,
    ref: field(form, 'ref', 200),
    r2_key,
    mime,
    bytes: audio.size,
    duration_ms: intField(form, 'duration_ms'),
  });
  return json({ ok: true, id });
};
