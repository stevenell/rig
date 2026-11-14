import { defineMiddleware } from 'astro:middleware';
import { forbiddenPage, whoami } from './lib/auth';
import { FETCH_HEADER, fetchAnswer } from './lib/save';

const UNSAFE = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const onRequest = defineMiddleware(async (ctx, next) => {
  const who = whoami(ctx.request);
  if (!who) return forbiddenPage(ctx.request);

  const unsafe = UNSAFE.has(ctx.request.method);
  if (unsafe) {
    const origin = ctx.request.headers.get('origin');
    if (origin && origin !== ctx.url.origin) {
      return new Response('cross-origin request blocked', { status: 403 });
    }
  }

  ctx.locals.who = who;
  // A save sent by a page script (src/lib/save.ts): it must get a JSON answer
  // it can tell apart from the Access sign-in redirect, also when the endpoint
  // answers "303 → page" or throws.
  const viaFetch = unsafe && ctx.request.headers.get(FETCH_HEADER) === '1';
  let res: Response;
  try {
    res = await next();
  } catch (e) {
    if (!viaFetch) throw e;
    console.error(e);
    res = new Response(JSON.stringify({ error: 'The rig hit an error and did not save this.' }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    });
  }
  if (viaFetch) res = fetchAnswer(res);
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (!res.headers.has('Cache-Control')) res.headers.set('Cache-Control', 'private, no-store');
  return res;
});
