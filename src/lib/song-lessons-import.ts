/**
 * `npm run lessons:import` planning: validate researched lesson JSON and turn
 * it into SQL against rig_song_lessons. Pure functions so the tests can run
 * them with a fake D1; scripts/lessons-import.ts does the file and wrangler IO.
 */
import { parseSpotifyTrack } from './spotify.ts';
import { matchKey, validateLesson, type SongLesson } from './song-lessons.ts';

export interface ExistingRow {
  id: string;
  title: string;
  artist: string;
  spotify_id: string | null;
  match_key: string;
  status: string;
}

export interface ImportOp {
  kind: 'update' | 'insert';
  id: string;
  title: string;
  artist: string;
  /** Status after the import (queued becomes researched; learning/can_play are kept). */
  status: string;
  matchedBy: 'id' | 'spotify' | 'title' | 'new';
}

/** SQL string literal. */
export const sqlq = (v: string | number | null | undefined): string =>
  v == null ? 'NULL' : typeof v === 'number' ? String(v) : `'${v.replace(/'/g, "''")}'`;

/** A file holds one lesson, an array, or { "lessons": [...] }. */
export function lessonsFromJson(text: string): unknown[] {
  const data = JSON.parse(text);
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object' && Array.isArray((data as { lessons?: unknown[] }).lessons)) return (data as { lessons: unknown[] }).lessons;
  return [data];
}

export function validateAll(items: unknown[], label = 'file'): { lessons: SongLesson[]; errors: string[] } {
  const lessons: SongLesson[] = [];
  const errors: string[] = [];
  items.forEach((item, i) => {
    const r = validateLesson(item);
    if (r.lesson) lessons.push(r.lesson);
    else errors.push(...r.errors.map((e) => `${label} #${i + 1}: ${e}`));
  });
  return { lessons, errors };
}

export interface PlanOptions {
  /** Attach a single lesson to this queue row (when the researched title differs from what was typed). */
  id?: string;
  now?: string;
  newId?: () => string;
}

export function planImport(existing: ExistingRow[], lessons: SongLesson[], opts: PlanOptions = {}): { ops: ImportOp[]; sql: string[]; errors: string[] } {
  const ts = opts.now ?? new Date().toISOString();
  const mkId = opts.newId ?? (() => crypto.randomUUID().replace(/-/g, '').slice(0, 16));
  const ops: ImportOp[] = [];
  const sql: string[] = [];
  const errors: string[] = [];
  if (opts.id && lessons.length !== 1) errors.push('--id needs exactly one lesson');
  const claimed = new Set<string>();

  for (const l of lessons) {
    const spotifyId = l.spotify ? parseSpotifyTrack(l.spotify) : null;
    const key = matchKey(l.artist, l.title);
    let row: ExistingRow | undefined;
    let matchedBy: ImportOp['matchedBy'] = 'new';
    if (opts.id) {
      row = existing.find((r) => r.id === opts.id);
      if (!row) errors.push(`no queue row with id ${opts.id}`);
      matchedBy = 'id';
    } else if (spotifyId && (row = existing.find((r) => r.spotify_id === spotifyId))) matchedBy = 'spotify';
    else if ((row = existing.find((r) => r.match_key === key))) matchedBy = 'title';

    if (row && claimed.has(row.id)) {
      errors.push(`"${l.title}" matches row ${row.id}, which another lesson in this import already uses`);
      continue;
    }
    if (spotifyId) {
      const clash = existing.find((r) => r.spotify_id === spotifyId && r.id !== row?.id);
      if (clash) {
        errors.push(`"${l.title}": Spotify id ${spotifyId} already belongs to row ${clash.id} ("${clash.title}"); pass --id ${clash.id}`);
        continue;
      }
    }
    const json = JSON.stringify(l);
    if (row) {
      claimed.add(row.id);
      const status = row.status === 'queued' ? 'researched' : row.status;
      ops.push({ kind: 'update', id: row.id, title: l.title, artist: l.artist, status, matchedBy });
      sql.push(
        `UPDATE rig_song_lessons SET title = ${sqlq(l.title)}, artist = ${sqlq(l.artist)}, album = ${sqlq(l.album ?? '')}, ` +
          `spotify_id = COALESCE(spotify_id, ${sqlq(spotifyId)}), match_key = ${sqlq(key)}, lesson = ${sqlq(json)}, researched_at = ${sqlq(ts)}, ` +
          `status = CASE WHEN status = 'queued' THEN 'researched' ELSE status END, pick = 0, updated_at = ${sqlq(ts)} WHERE id = ${sqlq(row.id)};`,
      );
    } else {
      const id = mkId();
      ops.push({ kind: 'insert', id, title: l.title, artist: l.artist, status: 'researched', matchedBy });
      sql.push(
        'INSERT INTO rig_song_lessons (id, title, artist, album, release_date, spotify_id, match_key, status, pick, source, lesson, researched_at, created_at, updated_at) VALUES (' +
          [id, l.title, l.artist, l.album ?? '', l.year ? String(l.year) : '', spotifyId, key, 'researched', 0, 'seed', json, ts, ts, ts].map(sqlq).join(', ') +
          ');',
      );
    }
  }
  return { ops, sql, errors };
}

export interface D1Io {
  query(sql: string): Promise<Record<string, unknown>[]>;
  exec(sql: string): Promise<void>;
}

export const EXISTING_SQL = 'SELECT id, title, artist, spotify_id, match_key, status FROM rig_song_lessons';

/** Validate → read existing rows → plan → execute (unless dryRun). */
export async function runImport(
  files: { name: string; text: string }[],
  d1: D1Io,
  opts: PlanOptions & { dryRun?: boolean } = {},
): Promise<{ ok: boolean; ops: ImportOp[]; errors: string[]; sql: string[] }> {
  const all: SongLesson[] = [];
  const errors: string[] = [];
  for (const f of files) {
    let items: unknown[];
    try {
      items = lessonsFromJson(f.text);
    } catch (e) {
      errors.push(`${f.name}: not valid JSON (${(e as Error).message})`);
      continue;
    }
    const v = validateAll(items, f.name);
    all.push(...v.lessons);
    errors.push(...v.errors);
  }
  if (errors.length) return { ok: false, ops: [], errors, sql: [] };
  const existing = (await d1.query(EXISTING_SQL)) as unknown as ExistingRow[];
  const plan = planImport(existing, all, opts);
  if (plan.errors.length) return { ok: false, ops: [], errors: plan.errors, sql: [] };
  if (!opts.dryRun && plan.sql.length) await d1.exec(plan.sql.join('\n'));
  return { ok: true, ops: plan.ops, errors: [], sql: plan.sql };
}
