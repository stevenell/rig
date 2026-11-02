import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { manualByFile } from '../../../data/manuals';

export const prerender = false;

const TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  html: 'text/html; charset=utf-8',
  txt: 'text/plain; charset=utf-8',
  png: 'image/png',
  jpg: 'image/jpeg',
};

/** Serve a manual from R2. Only files listed in the manifest are reachable. Range-aware for PDF viewers. */
export const GET: APIRoute = async ({ params, request }) => {
  const file = params.file ?? '';
  const entry = manualByFile(file);
  if (!entry || !entry.file) return new Response('Not found', { status: 404 });

  const key = `manuals/${entry.file}`;
  const head = await env.RIG.head(key);
  if (!head) return new Response('Not in storage yet', { status: 404 });
  const size = head.size;
  const ext = file.split('.').pop()?.toLowerCase() ?? '';
  const name = file.split('/').pop() ?? 'manual';

  const headers = new Headers({
    'content-type': TYPES[ext] ?? 'application/octet-stream',
    'accept-ranges': 'bytes',
    'cache-control': 'private, max-age=86400',
    'content-disposition': `inline; filename="${entry.device}-${name}"`,
    'x-content-type-options': 'nosniff',
  });
  // Saved vendor HTML pages: no scripts, no outbound loads.
  if (ext === 'html') headers.set('content-security-policy', "default-src 'none'; img-src * data:; style-src 'unsafe-inline' *; sandbox");

  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  if (m && (m[1] || m[2])) {
    const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    const end = Math.min(m[1] && m[2] ? Number(m[2]) : size - 1, size - 1);
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
    }
    const obj = await env.RIG.get(key, { range: { offset: start, length: end - start + 1 } });
    if (!obj) return new Response('Not found', { status: 404 });
    headers.set('content-range', `bytes ${start}-${end}/${size}`);
    headers.set('content-length', String(end - start + 1));
    return new Response(obj.body, { status: 206, headers });
  }

  const obj = await env.RIG.get(key);
  if (!obj) return new Response('Not found', { status: 404 });
  headers.set('content-length', String(size));
  return new Response(obj.body, { headers });
};
