import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { campfireSong } from '../../../data/campfire';
import { field, intField } from '../../../lib/http';
import { STATUSES, TAB_FILE_MAX, TAB_FILE_TYPES, cleanSources, siteName, type TabSource } from '../../../lib/tabs';
import { deleteTab, getTab, saveTab, setTabFile, setTabStatus, tabForCampfire, type TabInput } from '../../../lib/tabs-db';

export const prerender = false;

const redirect = (location: string) => new Response(null, { status: 303, headers: { location } });

/** Same-site relative paths only, with an optional {id} placeholder. */
function target(form: FormData, id: string, fallback: string) {
  const r = field(form, 'return');
  return (r.startsWith('/') && !r.startsWith('//') ? r : fallback).replace('{id}', id);
}

const clampInt = (v: number | null, lo: number, hi: number) => (v === null ? null : Math.min(hi, Math.max(lo, v)));

function sourcesFrom(form: FormData): TabSource[] {
  const urls = form.getAll('src_url').map(String);
  const labels = form.getAll('src_label').map(String);
  const preferred = Number.parseInt(field(form, 'preferred') || '0', 10);
  return cleanSources(urls.map((url, i) => ({ url, label: labels[i] ?? '', preferred: i === preferred }))).slice(0, 12);
}

async function storeFile(form: FormData, id: string, oldKey: string | null): Promise<string | null> {
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > TAB_FILE_MAX) return 'file is larger than 20 MB';
  const mime = (file.type || '').split(';')[0].toLowerCase();
  const ext = TAB_FILE_TYPES[mime];
  if (!ext) return 'only PDF or image files';
  const key = `tabs/${id}.${ext}`;
  await env.RIG.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: mime } });
  if (oldKey && oldKey !== key) await env.RIG.delete(oldKey);
  await setTabFile(env.DB, id, { key, name: file.name.slice(0, 200) || `tab.${ext}`, mime, bytes: file.size });
  return null;
}

/**
 * form _action:
 *   save (default) · id?, title, artist, src_url[], src_label[], preferred, tuning, capo, song_key, guitar,
 *                    difficulty, status, campfire, campfire_id, genre, moods, notes, mc8_bank, rc505_memory, song_id, file
 *   status        · id, status
 *   remove_file   · id
 *   delete        · id
 *   campfire      · campfire_id  (creates a campfire-flagged entry from the seeded song, or opens the existing one)
 * return: where to go after, `{id}` is replaced by the entry id.
 */
export const POST: APIRoute = async ({ request }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return new Response('expected a form', { status: 400 });
  }
  const action = field(form, '_action') || 'save';
  const id = field(form, 'id', 64);

  if (action === 'campfire') {
    const song = campfireSong(field(form, 'campfire_id', 80));
    if (!song) return new Response('unknown campfire song', { status: 404 });
    const existing = await tabForCampfire(env.DB, song.id);
    if (existing) return redirect(`/tabs/${existing}`);
    const newId = await saveTab(env.DB, {
      title: song.title,
      artist: song.artist,
      sources: [{ url: song.ugSearch, label: 'UG search', preferred: true }],
      tuning: 'Standard',
      capo: song.capo,
      song_key: song.key,
      guitar: 'taylor-gs-mini',
      difficulty: song.difficulty,
      status: 'want',
      campfire: 1,
      campfire_id: song.id,
      genre: song.style,
      moods: song.moods.join(', '),
      notes: song.sections.map((s) => `${s.name}: ${s.prog}`).join('\n'),
      mc8_bank: null,
      rc505_memory: null,
      song_id: null,
    });
    return redirect(`/tabs/${newId}?added=1`);
  }

  const row = id ? await getTab(env.DB, id) : null;
  if (id && !row) return new Response('Not found', { status: 404 });

  if (action === 'delete') {
    if (row) {
      if (row.file_key) await env.RIG.delete(row.file_key);
      await deleteTab(env.DB, row.id);
    }
    return redirect('/tabs');
  }
  if (action === 'status') {
    const status = field(form, 'status', 20);
    if (row && STATUSES.some((s) => s.id === status)) await setTabStatus(env.DB, row.id, status);
    return redirect(target(form, id, '/tabs'));
  }
  if (action === 'remove_file') {
    if (row?.file_key) {
      await env.RIG.delete(row.file_key);
      await setTabFile(env.DB, row.id, null);
    }
    return redirect(`/tabs/${id}`);
  }

  const sources = sourcesFrom(form);
  const title = field(form, 'title', 200) || (sources[0] ? `Untitled (${siteName(sources[0].url)})` : '');
  if (!title) return redirect(target(form, id, '/tabs'));
  const status = field(form, 'status', 20);
  const input: TabInput = {
    title,
    artist: field(form, 'artist', 200),
    sources,
    tuning: field(form, 'tuning', 60) || 'Standard',
    capo: clampInt(intField(form, 'capo'), 0, 12) ?? 0,
    song_key: field(form, 'song_key', 20),
    guitar: field(form, 'guitar', 60),
    difficulty: clampInt(intField(form, 'difficulty'), 1, 5),
    status: STATUSES.some((s) => s.id === status) ? status : 'want',
    campfire: form.get('campfire') ? 1 : 0,
    campfire_id: field(form, 'campfire_id', 80) || row?.campfire_id || null,
    genre: field(form, 'genre', 60),
    moods: field(form, 'moods', 200),
    notes: field(form, 'notes'),
    mc8_bank: clampInt(intField(form, 'mc8_bank'), 1, 128),
    rc505_memory: clampInt(intField(form, 'rc505_memory'), 1, 99),
    song_id: field(form, 'song_id', 64) || null,
  };
  const saved = await saveTab(env.DB, { ...input, id: row?.id });
  const err = await storeFile(form, saved, row?.file_key ?? null);
  if (err) return redirect(`/tabs/${saved}?error=${encodeURIComponent(err)}`);
  return redirect(target(form, saved, `/tabs/${saved}`));
};
