import { defineMiddleware } from 'astro:middleware';
import { forbiddenPage, whoami } from './lib/auth';

const UNSAFE = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const onRequest = defineMiddleware(async (ctx, next) => {
  const who = whoami(ctx.request);
  if (!who) return forbiddenPage(ctx.request);

  if (UNSAFE.has(ctx.request.method)) {
    const origin = ctx.request.headers.get('origin');
    if (origin && origin !== ctx.url.origin) {
      return new Response('cross-origin request blocked', { status: 403 });
    }
  }

  ctx.locals.who = who;
  const res = await next();
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (!res.headers.has('Cache-Control')) res.headers.set('Cache-Control', 'private, no-store');
  return res;
});
