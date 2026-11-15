import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { downloadName, isFileId } from '../../../lib/form-files';
import { getFormFile } from '../../../lib/forms-db';

export const prerender = false;

/** Download one uploaded file from R2 (behind Access like everything else). Only files with a rig_form_files row are reachable. */
export const GET: APIRoute = async ({ params }) => {
  const id = params.id ?? '';
  if (!isFileId(id)) return new Response('Not found', { status: 404 });
  const row = await getFormFile(env.DB, id);
  if (!row) return new Response('Not found', { status: 404 });
  const obj = await env.RIG.get(row.r2_key);
  if (!obj) return new Response('Not in storage', { status: 404 });
  return new Response(obj.body, {
    headers: {
      'content-type': 'application/zip',
      'content-length': String(obj.size),
      'cache-control': 'private, no-store',
      'content-disposition': `attachment; filename="${downloadName(row).replace(/[^\w.-]/g, '_')}"`,
      'x-content-type-options': 'nosniff',
    },
  });
};
