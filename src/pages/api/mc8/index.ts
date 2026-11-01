import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { insertBackup, newId } from '../../../lib/db';
import { field, json } from '../../../lib/http';
import { msgCount, parseBackup } from '../../../lib/mc8';

export const prerender = false;

const MAX_BYTES = 15 * 1024 * 1024;

/** Import an MC8 editor backup (.json). multipart: file, label, note. */
export const POST: APIRoute = async ({ request }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'expected multipart form' }, 400);
  }
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) return json({ error: 'choose a backup .json file' }, 400);
  if (file.size > MAX_BYTES) return json({ error: 'file is larger than 15 MB' }, 413);

  const text = await file.text();
  let snapshot;
  try {
    snapshot = parseBackup(text);
  } catch (e: any) {
    return json({ error: String(e?.message || e) }, 422);
  }

  const id = newId();
  const r2_key = `mc8/${id}.json`;
  await env.RIG.put(r2_key, text, {
    httpMetadata: { contentType: 'application/json' },
    customMetadata: { filename: file.name },
  });

  const label = field(form, 'label', 200) || file.name.replace(/\.json$/i, '');
  await insertBackup(env.DB, {
    id,
    label,
    note: field(form, 'note'),
    filename: file.name,
    dump_type: snapshot.dumpType,
    device_model: snapshot.deviceModel,
    download_date: snapshot.downloadDate,
    hash: snapshot.hash,
    bank_count: snapshot.banks.length,
    msg_count: msgCount(snapshot),
    r2_key,
    snapshot,
  });
  return new Response(null, { status: 303, headers: { location: `/mc8/backups/${id}` } });
};
