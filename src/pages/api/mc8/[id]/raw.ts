import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { getBackup } from '../../../../lib/db';

export const prerender = false;

/** Download the original backup file, e.g. to restore it in the MC8 editor. */
export const GET: APIRoute = async ({ params }) => {
  const row = await getBackup(env.DB, params.id!);
  if (!row?.r2_key) return new Response('Not found', { status: 404 });
  const obj = await env.RIG.get(row.r2_key);
  if (!obj) return new Response('Not found', { status: 404 });
  const name = (row.filename || `${row.label}.json`).replace(/["\r\n]/g, '');
  return new Response(obj.body, {
    headers: {
      'content-type': 'application/json',
      'content-disposition': `attachment; filename="${name}"`,
    },
  });
};
