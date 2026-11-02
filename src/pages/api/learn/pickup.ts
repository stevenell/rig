import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { dayField, deleteLesson, markLessonPracticed, saveLesson, urlField } from '../../../lib/learn-db';
import { back, field } from '../../../lib/http';

export const prerender = false;

const STATUSES = new Set(['todo', 'doing', 'done']);

/** form: _action = save | delete | practiced; id?, title, course, url, status, notes, last_practiced, day, return */
export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const id = field(form, 'id', 64);
  const action = field(form, '_action');
  if (action === 'delete') {
    if (id) await deleteLesson(env.DB, id);
    return back(form, '/learn/pickup');
  }
  if (action === 'practiced') {
    if (id) await markLessonPracticed(env.DB, id, dayField(field(form, 'day', 10)));
    return back(form, '/learn/pickup');
  }
  const title = field(form, 'title', 200);
  if (!title) return back(form, '/learn/pickup');
  const status = field(form, 'status', 10);
  const last = field(form, 'last_practiced', 10);
  await saveLesson(env.DB, {
    id: id || undefined,
    title,
    course: field(form, 'course', 200),
    url: urlField(field(form, 'url', 1000)),
    status: (STATUSES.has(status) ? status : 'todo') as 'todo' | 'doing' | 'done',
    notes: field(form, 'notes'),
    last_practiced: /^\d{4}-\d{2}-\d{2}$/.test(last) ? last : null,
  });
  return back(form, '/learn/pickup');
};
