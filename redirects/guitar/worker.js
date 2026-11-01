/**
 * guitar.dustandstars.space → rig.dustandstars.space/lab
 *
 * Deployed under the old `guitar-lab` Worker name so its custom domain stays
 * attached. This Worker never serves rig content itself: guitar.* is not
 * covered by the rig Access application, so it only ever redirects.
 */

const TARGET = 'https://rig.dustandstars.space';
const STATUS = 301;

/** Old guitar-lab paths (normalised: lowercase, no extension or trailing slash) → rig paths. */
const MAP = {
  '': '/lab',
  '/reference': '/lab/archive',
  '/reference/pedalboard': '/lab/archive/pedalboard-2026-07',
  '/reference/xero-looper': '/lab/archive/xero-looper',
  '/reference/other-gear': '/lab/archive/other-gear-2026-07',
  '/projects': '/lab/archive',
  '/projects/mc8-and-workflow': '/lab/archive/mc8-workflow-2026-07',
  '/archive': '/lab/archive',
};

export function normalise(pathname) {
  let p;
  try {
    p = decodeURIComponent(pathname);
  } catch {
    p = pathname;
  }
  return p
    .toLowerCase()
    .replace(/\/+$/, '')
    .replace(/\/(index|readme)(\.(md|html?))?$/, '')
    .replace(/\.(md|html?)$/, '');
}

export function destination(pathname) {
  return TARGET + (MAP[normalise(pathname)] ?? '/lab');
}

export default {
  fetch(request) {
    const { pathname } = new URL(request.url);
    return new Response(null, {
      status: STATUS,
      headers: {
        Location: destination(pathname),
        'Cache-Control': STATUS === 301 ? 'public, max-age=3600' : 'no-store',
      },
    });
  },
};
