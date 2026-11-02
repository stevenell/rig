import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { deleteNote, saveNote } from '../../lib/db';
import { back, field } from '../../lib/http';

export const prerender = false;

/** form: _action = save | delete; id?, ref, title, body, return */
export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const id = field(form, 'id', 64);
  if (field(form, '_action') === 'delete') {
    if (id) await deleteNote(env.DB, id);
    return back(form, '/notes');
  }
  const body = field(form, 'body');
  const title = field(form, 'title', 200);
  // A title alone is enough when the form says so (book page refs like "Vol 2 p.18").
  if (!body && !(title && field(form, 'title_only') === '1')) return back(form, '/notes');
  await saveNote(env.DB, {
    id: id || undefined,
    ref: field(form, 'ref', 200) || 'general',
    title,
    body,
  });
  return back(form, '/notes');
};
