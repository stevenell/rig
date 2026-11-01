import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { deleteBackup, getBackup, updateBackup } from '../../../lib/db';
import { back, field, json } from '../../../lib/http';

export const prerender = false;

/** form: _action = save (label, note) | delete */
export const POST: APIRoute = async ({ params, request }) => {
  const id = params.id!;
  const row = await getBackup(env.DB, id);
  if (!row) return json({ error: 'not found' }, 404);
  const form = await request.formData();
  if (field(form, '_action') === 'delete') {
    if (row.r2_key) await env.RIG.delete(row.r2_key);
    await deleteBackup(env.DB, id);
    return new Response(null, { status: 303, headers: { location: '/mc8/history' } });
  }
  await updateBackup(env.DB, id, field(form, 'label', 200) || row.label, field(form, 'note'));
  return back(form, `/mc8/backups/${id}`);
};
