import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { PHOTO_PREFIX, isPhotoFile, photoMime } from '../../../../lib/synth';

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
  const file = params.file ?? '';
  if (!isPhotoFile(file)) return new Response('Not found', { status: 404 });
  const obj = await env.RIG.get(PHOTO_PREFIX + file);
  if (!obj) return new Response('Not found', { status: 404 });
  return new Response(obj.body, {
    headers: {
      'content-type': obj.httpMetadata?.contentType || photoMime(file),
      'cache-control': 'private, max-age=86400',
    },
  });
};
