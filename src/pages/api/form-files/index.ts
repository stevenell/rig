import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { newId } from '../../../lib/db';
import { checkZipUpload, hex, judgeRc505Zip, tooBigMessage, uploadKey } from '../../../lib/form-files';
import { MAX_UPLOAD_BYTES, formSpec } from '../../../lib/form-specs';
import { isFormId } from '../../../lib/form-values';
import { findFormFile, getFormFile, insertFormFile, listFormFiles } from '../../../lib/forms-db';
import { field, json } from '../../../lib/http';

export const prerender = false;

// Auth and the cross-origin POST check are in src/middleware.ts, as for /api/recordings.
// Nothing here replaces or removes a stored file: every upload gets its own key.

/** GET ?form=rc505-cal → { form, files }, newest first. */
export const GET: APIRoute = async ({ url }) => {
  const form = url.searchParams.get('form');
  if (!isFormId(form) || !formSpec(form)?.files) return json({ error: 'unknown form' }, 400);
  try {
    return json({ form, files: await listFormFiles(env.DB, form) });
  } catch (e: any) {
    return json({ error: `could not read the uploads: ${String(e?.message || e).slice(0, 200)}` }, 500);
  }
};

/**
 * multipart: form, slot, file (a .zip)
 * → { ok: true, file, files, warnings } only once the file is in R2 (whole) and its row is in D1.
 * The same file sent again for the same slot is answered as saved (duplicate: true), not stored twice.
 */
export const POST: APIRoute = async ({ request }) => {
  // Refuse an oversized body before reading it (the browser sends the length).
  const declared = Number(request.headers.get('content-length') || 0);
  if (declared > MAX_UPLOAD_BYTES + 1_000_000) return json({ error: tooBigMessage(declared, MAX_UPLOAD_BYTES) }, 413);
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'expected a multipart form with a file' }, 400);
  }
  const formId = field(form, 'form', 80);
  const spec = isFormId(formId) ? formSpec(formId)?.files : null;
  if (!spec) return json({ error: 'unknown form' }, 400);

  const slot = field(form, 'slot', 80);
  const upload = form.get('file');
  const file = upload instanceof File ? upload : null;
  const check = checkZipUpload(spec, slot, file);
  if (!check.ok) return json({ error: check.error }, check.status);

  try {
    const buf = await file!.arrayBuffer();
    const verdict = judgeRc505Zip(new Uint8Array(buf));
    if (verdict.error) return json({ error: verdict.error }, 415);
    const sha256 = hex(await crypto.subtle.digest('SHA-256', buf));

    const existing = await findFormFile(env.DB, formId, slot, sha256, buf.byteLength);
    if (existing) {
      const head = await env.RIG.head(existing.r2_key);
      // The row is there but the object is not (an earlier attempt broke off in between): store the bytes under the same key.
      if (!head || head.size !== existing.bytes) {
        await env.RIG.put(existing.r2_key, buf, { httpMetadata: { contentType: 'application/zip' } });
      }
      return json({ ok: true, duplicate: true, file: existing, files: await listFormFiles(env.DB, formId), warnings: verdict.warnings });
    }

    const id = newId();
    const when = new Date();
    const r2_key = uploadKey(spec, slot, id, when);
    const stored = await env.RIG.put(r2_key, buf, {
      httpMetadata: { contentType: 'application/zip' },
      customMetadata: { form: formId, slot, sha256 },
    });
    if (!stored || stored.size !== buf.byteLength) return json({ error: 'storage did not keep the whole file' }, 502);

    await insertFormFile(env.DB, {
      id,
      form: formId,
      slot,
      r2_key,
      filename: (file!.name || '').slice(0, 200),
      bytes: buf.byteLength,
      sha256,
      detail: verdict.summary ? JSON.stringify(verdict.summary) : '',
      created_at: when.toISOString(),
    });
    // Read it back: "saved" is only said once the row is really there.
    const row = await getFormFile(env.DB, id);
    if (!row) return json({ error: 'the file was stored but its list entry was not written' }, 500);
    return json({ ok: true, file: row, files: await listFormFiles(env.DB, formId), warnings: verdict.warnings });
  } catch (e: any) {
    return json({ error: `could not save the file: ${String(e?.message || e).slice(0, 200)}` }, 500);
  }
};
