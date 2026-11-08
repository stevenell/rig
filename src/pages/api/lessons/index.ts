import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { saveSong } from '../../../lib/db';
import { parseExportify } from '../../../lib/exportify';
import { field } from '../../../lib/http';
import { parseSpotifyTrack, resolveSpotifyTrack } from '../../../lib/spotify';
import { isLessonStatus, matchKey, readLesson, searchLinks } from '../../../lib/song-lessons';
import {
  addLesson,
  deleteLesson,
  findDuplicate,
  getLesson,
  importTracks,
  linkLesson,
  setLessonStatus,
  setPick,
  updateLessonInfo,
} from '../../../lib/song-lessons-db';
import { TUNINGS, extractUrl, type TabSource } from '../../../lib/tabs';
import { saveTab } from '../../../lib/tabs-db';

export const prerender = false;

const redirect = (location: string) => new Response(null, { status: 303, headers: { location } });

function target(form: FormData, fallback: string) {
  const r = field(form, 'return');
  return r.startsWith('/') && !r.startsWith('//') ? r : fallback;
}

const CSV_MAX = 15 * 1024 * 1024;

/**
 * form _action:
 *   add        · link (Spotify link or share text), title, artist, album, why
 *   import_csv · csv (Exportify file)
 *   status     · id, status, return
 *   pick       · ids[] (or id), return       — research these next
 *   unpick     · ids[] (or id), return
 *   edit       · id, title, artist, album, why
 *   delete     · id
 *   make_tab   · id   (creates a /tabs entry from the lesson, or opens the linked one)
 *   make_song  · id   (creates a /songs entry from the lesson, or opens the linked one)
 */
export const POST: APIRoute = async ({ request }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return new Response('expected a form', { status: 400 });
  }
  const action = field(form, '_action') || 'add';
  const id = field(form, 'id', 64);

  if (action === 'add') {
    const pasted = field(form, 'link', 2000);
    const link = extractUrl(pasted) ?? pasted;
    let title = field(form, 'title', 300);
    let artist = field(form, 'artist', 300);
    let album = field(form, 'album', 300);
    let releaseDate = '';
    let spotifyId = parseSpotifyTrack(link);
    if (link && (!title || !artist || !spotifyId)) {
      const t = await resolveSpotifyTrack(link).catch(() => null);
      if (t) {
        spotifyId = t.id;
        title ||= t.title;
        artist ||= t.artist;
        album ||= t.album;
        releaseDate = t.year;
      }
    }
    if (!title && pasted && !link.startsWith('http')) {
      // Typed "Artist - Title" into the link box.
      const m = /^(.+?)\s+[-–—]\s+(.+)$/.exec(pasted);
      if (m) [artist, title] = [artist || m[1].trim(), m[2].trim()];
      else title = pasted;
    }
    if (!title) return redirect('/learn/songs?error=' + encodeURIComponent('Could not read that link. Type the artist and title.') + '#add');
    const dup = await findDuplicate(env.DB, spotifyId, matchKey(artist, title));
    if (dup) {
      await setPick(env.DB, [dup.id], 1);
      return redirect(`/learn/songs/${dup.id}?dup=1`);
    }
    const newId = await addLesson(env.DB, {
      title,
      artist,
      album,
      release_date: releaseDate,
      spotify_id: spotifyId,
      why: field(form, 'why', 2000),
      source: spotifyId ? 'spotify' : 'manual',
    });
    return redirect(`/learn/songs?added=${newId}#queue`);
  }

  if (action === 'import_csv') {
    const file = form.get('csv');
    if (!(file instanceof File) || file.size === 0) return redirect('/learn/songs?error=' + encodeURIComponent('Choose the Exportify CSV first.') + '#import');
    if (file.size > CSV_MAX) return redirect('/learn/songs?error=' + encodeURIComponent('That CSV is over 15 MB.') + '#import');
    const parsed = parseExportify(await file.text());
    if (parsed.error) return redirect('/learn/songs?error=' + encodeURIComponent(parsed.error) + '#import');
    const r = await importTracks(env.DB, parsed.tracks);
    const q = new URLSearchParams({
      imported: String(r.added),
      dups: String(r.duplicates),
      bad: String(parsed.skipped),
      af: parsed.hasAudioFeatures ? '1' : '0',
      genres: parsed.hasGenres ? '1' : '0',
    });
    return redirect(`/learn/songs?${q}#import`);
  }

  if (action === 'pick' || action === 'unpick') {
    const ids = [...form.getAll('ids').map(String), id].filter(Boolean).slice(0, 50);
    await setPick(env.DB, ids, action === 'pick' ? 1 : 0);
    return redirect(target(form, '/learn/songs#queue'));
  }

  const row = id ? await getLesson(env.DB, id) : null;
  if (!row) return new Response('Not found', { status: 404 });

  if (action === 'status') {
    const status = field(form, 'status', 20);
    if (isLessonStatus(status)) await setLessonStatus(env.DB, row.id, status);
    return redirect(target(form, `/learn/songs/${row.id}`));
  }
  if (action === 'edit') {
    const title = field(form, 'title', 300) || row.title;
    await updateLessonInfo(env.DB, row.id, { title, artist: field(form, 'artist', 300), album: field(form, 'album', 300), why: field(form, 'why', 2000) });
    return redirect(`/learn/songs/${row.id}`);
  }
  if (action === 'delete') {
    await deleteLesson(env.DB, row.id);
    return redirect('/learn/songs#queue');
  }

  const lesson = readLesson(row.lesson);

  if (action === 'make_tab') {
    if (row.tab_id) return redirect(`/tabs/${row.tab_id}`);
    const fromLesson: TabSource[] = (lesson?.links ?? [])
      .filter((l) => l.kind === 'tab' || l.kind === 'chords')
      .map((l, i) => ({ url: l.url, label: l.label.slice(0, 80), preferred: i === 0 }));
    const sources = fromLesson.length ? fromLesson.slice(0, 12) : [{ url: searchLinks(row.artist, row.title)[0].url, label: 'UG search', preferred: true }];
    const tuning = lesson && (TUNINGS as string[]).includes(lesson.tuning) ? lesson.tuning : 'Standard';
    const tabId = await saveTab(env.DB, {
      title: row.title,
      artist: row.artist,
      sources,
      tuning,
      capo: lesson?.capo ?? 0,
      song_key: (lesson?.key ?? '').slice(0, 20),
      guitar: lesson?.guitar ?? '',
      difficulty: lesson?.difficulty ?? null,
      status: row.status === 'can_play' ? 'can_play' : row.status === 'learning' ? 'learning' : 'want',
      campfire: 0,
      campfire_id: null,
      genre: '',
      moods: '',
      notes: [
        `Song lesson: /learn/songs/${row.id}`,
        lesson && tuning !== lesson.tuning ? `Tuning: ${lesson.tuning}` : '',
        ...(lesson?.sections ?? []).map((s) => `${s.name}: ${s.chords}`),
      ]
        .filter(Boolean)
        .join('\n'),
      mc8_bank: null,
      rc505_memory: null,
      song_id: row.song_id,
    });
    await linkLesson(env.DB, row.id, { tab_id: tabId });
    return redirect(`/tabs/${tabId}`);
  }

  if (action === 'make_song') {
    if (row.song_id) return redirect(`/songs/${row.song_id}`);
    const songId = await saveSong(env.DB, {
      title: row.title,
      song_key: (lesson?.key ?? '').slice(0, 40),
      bpm: lesson?.tempo ? Math.round(lesson.tempo) : null,
      mc8_bank: null,
      rc505_memory: null,
      notes: [
        `${row.artist} · song lesson: /learn/songs/${row.id}`,
        lesson?.mc8.bank ? `Proposed MC8 song bank ${lesson.mc8.bank} (${lesson.mc8.name}); set the bank here once it is on the MC8.` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    });
    await linkLesson(env.DB, row.id, { song_id: songId });
    return redirect(`/songs/${songId}`);
  }

  return new Response('unknown action', { status: 400 });
};
