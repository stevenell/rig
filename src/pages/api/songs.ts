import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { deleteSong, saveSong } from '../../lib/db';
import { back, field, intField } from '../../lib/http';

export const prerender = false;

/** form: _action = save | delete; id?, title, song_key, bpm, mc8_bank, rc505_memory, notes */
export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const id = field(form, 'id', 64);
  if (field(form, '_action') === 'delete') {
    if (id) await deleteSong(env.DB, id);
    return new Response(null, { status: 303, headers: { location: '/songs' } });
  }
  const title = field(form, 'title', 200);
  if (!title) return back(form, '/songs');
  const saved = await saveSong(env.DB, {
    id: id || undefined,
    title,
    song_key: field(form, 'song_key', 40),
    bpm: intField(form, 'bpm'),
    mc8_bank: intField(form, 'mc8_bank'),
    rc505_memory: intField(form, 'rc505_memory'),
    notes: field(form, 'notes'),
  });
  return new Response(null, { status: 303, headers: { location: `/songs/${saved}` } });
};
