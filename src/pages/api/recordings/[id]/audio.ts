import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { getRecording } from '../../../../lib/db';

export const prerender = false;

/** Stream a recording. Supports Range requests — iOS Safari will not play audio without them. */
export const GET: APIRoute = async ({ params, request }) => {
  const rec = await getRecording(env.DB, params.id!);
  if (!rec) return new Response('Not found', { status: 404 });

  const head = await env.RIG.head(rec.r2_key);
  if (!head) return new Response('Not found', { status: 404 });
  const size = head.size;

  const headers = new Headers({
    'content-type': rec.mime,
    'accept-ranges': 'bytes',
    'cache-control': 'private, max-age=3600',
  });

  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  if (m && (m[1] || m[2])) {
    let start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    let end = m[1] && m[2] ? Number(m[2]) : size - 1;
    end = Math.min(end, size - 1);
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
    }
    const obj = await env.RIG.get(rec.r2_key, { range: { offset: start, length: end - start + 1 } });
    if (!obj) return new Response('Not found', { status: 404 });
    headers.set('content-range', `bytes ${start}-${end}/${size}`);
    headers.set('content-length', String(end - start + 1));
    return new Response(obj.body, { status: 206, headers });
  }

  const obj = await env.RIG.get(rec.r2_key);
  if (!obj) return new Response('Not found', { status: 404 });
  headers.set('content-length', String(size));
  return new Response(obj.body, { headers });
};
