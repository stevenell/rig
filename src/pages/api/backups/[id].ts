import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { backupById } from '../../../data/backups';

export const prerender = false;

const TYPES: Record<string, string> = {
  json: 'application/json',
  zip: 'application/zip',
  txt: 'text/plain; charset=utf-8',
};

/** Download a backup from R2. Only manifest entries are reachable. Streams, range-aware (the RC-505 zip is ~180 MB). */
export const GET: APIRoute = async ({ params, request }) => {
  const entry = backupById(params.id ?? '');
  if (!entry) return new Response('Not found', { status: 404 });

  const head = await env.RIG.head(entry.key);
  if (!head) return new Response('Not in storage yet', { status: 404 });
  const size = head.size;
  const ext = entry.file.split('.').pop()?.toLowerCase() ?? '';

  const headers = new Headers({
    'content-type': TYPES[ext] ?? 'application/octet-stream',
    'accept-ranges': 'bytes',
    'cache-control': 'private, no-store',
    'content-disposition': `attachment; filename="${entry.file.replace(/"/g, '')}"`,
    'x-content-type-options': 'nosniff',
    etag: head.httpEtag,
  });

  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  if (m && (m[1] || m[2])) {
    const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    const end = Math.min(m[1] && m[2] ? Number(m[2]) : size - 1, size - 1);
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
    }
    const obj = await env.RIG.get(entry.key, { range: { offset: start, length: end - start + 1 } });
    if (!obj) return new Response('Not found', { status: 404 });
    headers.set('content-range', `bytes ${start}-${end}/${size}`);
    headers.set('content-length', String(end - start + 1));
    return new Response(obj.body, { status: 206, headers });
  }

  const obj = await env.RIG.get(entry.key);
  if (!obj) return new Response('Not found', { status: 404 });
  headers.set('content-length', String(size));
  return new Response(obj.body, { headers });
};
