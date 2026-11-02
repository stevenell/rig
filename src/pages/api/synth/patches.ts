import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { deleteNote, newId, now, saveNote } from '../../../lib/db';
import { back, field } from '../../../lib/http';
import { getPatch } from '../../../lib/synth-db';
import { PHOTO_MAX_BYTES, PHOTO_PREFIX, buildPatchBody, cleanLinks, patchRef, photoFileName } from '../../../lib/synth';

export const prerender = false;

const RETURN = '/learn/synth/patches';
const rand6 = () => crypto.randomUUID().replace(/-/g, '').slice(0, 6);

/**
 * multipart: _action = save | delete; id?, name, instrument, role, notes, links (one per line),
 * photo (image file), remove_photo, return. Patches are rig_notes rows
 * (ref synth-patch:<role> for the Volca Keys, synth-patch:<instrument>:<role> otherwise);
 * photos live in R2 under synth-patches/.
 */
export const POST: APIRoute = async ({ request }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return new Response('expected a form', { status: 400 });
  }
  const id = field(form, 'id', 64);
  const existing = id ? await getPatch(env.DB, id) : null;
  if (id && !existing) return new Response('patch not found', { status: 404 });

  if (field(form, '_action') === 'delete') {
    if (existing) {
      await deleteNote(env.DB, existing.id);
      if (existing.photo) await env.RIG.delete(PHOTO_PREFIX + existing.photo);
    }
    return back(form, RETURN);
  }

  const name = field(form, 'name', 200);
  const notes = field(form, 'notes');
  if (!name && !notes) return back(form, RETURN);

  const noteId = existing?.id ?? newId();
  let photo = existing?.photo ?? null;
  const upload = form.get('photo');
  if (upload instanceof File && upload.size > 0) {
    if (upload.size > PHOTO_MAX_BYTES) return new Response('photo is larger than 10 MB', { status: 413 });
    const file = photoFileName(noteId, upload.type || '', rand6());
    if (!file) return new Response('photo must be a JPEG, PNG, WebP, GIF or HEIC image', { status: 415 });
    await env.RIG.put(PHOTO_PREFIX + file, await upload.arrayBuffer(), { httpMetadata: { contentType: upload.type } });
    if (photo) await env.RIG.delete(PHOTO_PREFIX + photo);
    photo = file;
  } else if (photo && field(form, 'remove_photo')) {
    await env.RIG.delete(PHOTO_PREFIX + photo);
    photo = null;
  }

  const body = buildPatchBody({ notes, links: cleanLinks(field(form, 'links')), photo });
  const ref = patchRef(field(form, 'role', 20), field(form, 'instrument', 20));
  if (existing) {
    await saveNote(env.DB, { id: existing.id, ref, title: name, body: body || name });
  } else {
    const t = now();
    await env.DB.prepare('INSERT INTO rig_notes (id, ref, title, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(noteId, ref, name, body || name, t, t)
      .run();
  }
  return back(form, `${RETURN}#p-${noteId}`);
};
