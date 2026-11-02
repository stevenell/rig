import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { dayField, deletePractice, savePractice } from '../../../lib/learn-db';
import { back, field, intField } from '../../../lib/http';

export const prerender = false;

/** form: _action = save | delete; id?, practiced_on, minutes, what, notes, ref, return */
export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const id = field(form, 'id', 64);
  if (field(form, '_action') === 'delete') {
    if (id) await deletePractice(env.DB, id);
    return back(form, '/learn/log');
  }
  const what = field(form, 'what', 300);
  if (!what) return back(form, '/learn/log');
  await savePractice(env.DB, {
    id: id || undefined,
    practiced_on: dayField(field(form, 'practiced_on', 10)),
    minutes: Math.max(0, Math.min(600, intField(form, 'minutes') ?? 0)),
    what,
    notes: field(form, 'notes'),
    ref: field(form, 'ref', 200),
  });
  return back(form, '/learn/log');
};
