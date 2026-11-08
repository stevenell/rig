import { newId, now } from './db';
import type { ImportTrack } from './exportify';
import { matchKey, type LessonStatus } from './song-lessons';

/** List columns: everything but the lesson JSON. */
export interface LessonRow {
  id: string;
  title: string;
  artist: string;
  album: string;
  release_date: string;
  spotify_id: string | null;
  match_key: string;
  why: string;
  status: string;
  pick: number;
  source: string;
  genres: string;
  spotify_key: string;
  tempo: number | null;
  energy: number | null;
  danceability: number | null;
  acousticness: number | null;
  instrumentalness: number | null;
  speechiness: number | null;
  valence: number | null;
  loudness: number | null;
  popularity: number | null;
  duration_ms: number | null;
  liked_at: string;
  researched_at: string | null;
  tab_id: string | null;
  song_id: string | null;
  created_at: string;
  updated_at: string;
  has_lesson: number;
}

export type LessonFull = LessonRow & { lesson: string | null };

const LIST_COLS =
  'id, title, artist, album, release_date, spotify_id, match_key, why, status, pick, source, genres, spotify_key, tempo, energy, danceability, acousticness, instrumentalness, speechiness, valence, loudness, popularity, duration_ms, liked_at, researched_at, tab_id, song_id, created_at, updated_at, (lesson IS NOT NULL) AS has_lesson';

export async function listLessons(db: D1Database): Promise<LessonRow[]> {
  return (await db.prepare(`SELECT ${LIST_COLS} FROM rig_song_lessons ORDER BY updated_at DESC`).all<LessonRow>()).results;
}

export async function getLesson(db: D1Database, id: string): Promise<LessonFull | null> {
  return db.prepare(`SELECT ${LIST_COLS}, lesson FROM rig_song_lessons WHERE id = ?`).bind(id).first<LessonFull>();
}

export async function lessonForTab(db: D1Database, tabId: string) {
  return db.prepare('SELECT id, title FROM rig_song_lessons WHERE tab_id = ? LIMIT 1').bind(tabId).first<{ id: string; title: string }>();
}

export async function lessonForSong(db: D1Database, songId: string) {
  return db.prepare('SELECT id, title FROM rig_song_lessons WHERE song_id = ? LIMIT 1').bind(songId).first<{ id: string; title: string }>();
}

/** Existing row with the same Spotify id or the same artist|title key. */
export async function findDuplicate(db: D1Database, spotifyId: string | null, key: string) {
  return db
    .prepare('SELECT id, title FROM rig_song_lessons WHERE (spotify_id IS NOT NULL AND spotify_id = ?) OR match_key = ? LIMIT 1')
    .bind(spotifyId, key)
    .first<{ id: string; title: string }>();
}

export async function addLesson(
  db: D1Database,
  s: { title: string; artist: string; album: string; release_date: string; spotify_id: string | null; why: string; source: string },
): Promise<string> {
  const id = newId();
  const t = now();
  await db
    .prepare(
      'INSERT INTO rig_song_lessons (id, title, artist, album, release_date, spotify_id, match_key, why, status, pick, source, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)',
    )
    .bind(id, s.title, s.artist, s.album, s.release_date, s.spotify_id, matchKey(s.artist, s.title), s.why, 'queued', s.source, t, t)
    .run();
  return id;
}

/** Insert Exportify tracks that are not already in the table. Returns counts. */
export async function importTracks(db: D1Database, tracks: ImportTrack[]): Promise<{ added: number; duplicates: number }> {
  const existing = (await db.prepare('SELECT spotify_id, match_key FROM rig_song_lessons').all<{ spotify_id: string | null; match_key: string }>()).results;
  const ids = new Set(existing.map((r) => r.spotify_id).filter(Boolean));
  const keys = new Set(existing.map((r) => r.match_key));
  const t = now();
  const stmts: D1PreparedStatement[] = [];
  let duplicates = 0;
  for (const tr of tracks) {
    const key = matchKey(tr.artist, tr.title);
    if ((tr.spotifyId && ids.has(tr.spotifyId)) || keys.has(key)) {
      duplicates++;
      continue;
    }
    if (tr.spotifyId) ids.add(tr.spotifyId);
    keys.add(key);
    stmts.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO rig_song_lessons (id, title, artist, album, release_date, spotify_id, match_key, status, pick, source, genres, spotify_key,
            tempo, energy, danceability, acousticness, instrumentalness, speechiness, valence, loudness, popularity, duration_ms, liked_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'queued', 0, 'exportify', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          newId(), tr.title.slice(0, 300), tr.artist.slice(0, 300), tr.album.slice(0, 300), tr.releaseDate.slice(0, 20), tr.spotifyId, key,
          tr.genres.slice(0, 500), tr.spotifyKey, tr.tempo, tr.energy, tr.danceability, tr.acousticness, tr.instrumentalness,
          tr.speechiness, tr.valence, tr.loudness, tr.popularity, tr.durationMs, tr.likedAt.slice(0, 40), t, t,
        ),
    );
  }
  for (let i = 0; i < stmts.length; i += 50) await db.batch(stmts.slice(i, i + 50));
  return { added: stmts.length, duplicates };
}

export async function updateLessonInfo(db: D1Database, id: string, f: { title: string; artist: string; album: string; why: string }) {
  await db
    .prepare('UPDATE rig_song_lessons SET title = ?, artist = ?, album = ?, why = ?, match_key = ?, updated_at = ? WHERE id = ?')
    .bind(f.title, f.artist, f.album, f.why, matchKey(f.artist, f.title), now(), id)
    .run();
}

export async function setLessonStatus(db: D1Database, id: string, status: LessonStatus) {
  await db.prepare('UPDATE rig_song_lessons SET status = ?, updated_at = ? WHERE id = ?').bind(status, now(), id).run();
}

export async function setPick(db: D1Database, ids: string[], pick: 0 | 1) {
  if (!ids.length) return;
  const t = now();
  await db.batch(ids.map((id) => db.prepare('UPDATE rig_song_lessons SET pick = ?, updated_at = ? WHERE id = ?').bind(pick, t, id)));
}

export async function linkLesson(db: D1Database, id: string, f: { tab_id?: string; song_id?: string }) {
  if (f.tab_id) await db.prepare('UPDATE rig_song_lessons SET tab_id = ?, updated_at = ? WHERE id = ?').bind(f.tab_id, now(), id).run();
  if (f.song_id) await db.prepare('UPDATE rig_song_lessons SET song_id = ?, updated_at = ? WHERE id = ?').bind(f.song_id, now(), id).run();
}

export async function deleteLesson(db: D1Database, id: string) {
  await db.prepare('DELETE FROM rig_song_lessons WHERE id = ?').bind(id).run();
}

/** Song banks other lessons propose. */
export async function proposedBanks(db: D1Database, exceptId: string): Promise<{ id: string; title: string; bank: number }[]> {
  const r = await db
    .prepare(
      "SELECT id, title, json_extract(lesson, '$.mc8.bank') AS bank FROM rig_song_lessons WHERE lesson IS NOT NULL AND id != ? AND json_extract(lesson, '$.mc8.bank') IS NOT NULL",
    )
    .bind(exceptId)
    .all<{ id: string; title: string; bank: number }>();
  return r.results;
}

/** MC8 banks already claimed by /songs entries. */
export async function songBanksTaken(db: D1Database): Promise<number[]> {
  const r = await db.prepare('SELECT mc8_bank FROM rig_songs WHERE mc8_bank IS NOT NULL').all<{ mc8_bank: number }>();
  return r.results.map((x) => x.mc8_bank);
}
