import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { getTab } from '../../../../lib/tabs-db';

export const prerender = false;

/** Serve an uploaded tab PDF/image from R2 (tabs/<id>.<ext>), inline. */
export const GET: APIRoute = async ({ params }) => {
  const tab = await getTab(env.DB, params.id!);
  if (!tab?.file_key) return new Response('Not found', { status: 404 });
  const obj = await env.RIG.get(tab.file_key);
  if (!obj) return new Response('Not found', { status: 404 });
  const name = (tab.file_name || 'tab').replace(/[^\w. -]+/g, '_');
  return new Response(obj.body, {
    headers: {
      'content-type': tab.file_mime || 'application/octet-stream',
      'content-length': String(obj.size),
      'content-disposition': `inline; filename="${name}"`,
      'x-content-type-options': 'nosniff',
      'cache-control': 'private, max-age=3600',
    },
  });
};
