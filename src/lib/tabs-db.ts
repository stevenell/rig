import { newId, now } from './db';
import type { TabSource } from './tabs';

export interface TabRow {
  id: string;
  title: string;
  artist: string;
  sources: TabSource[];
  tuning: string;
  capo: number;
  song_key: string;
  guitar: string;
  difficulty: number | null;
  status: string;
  campfire: number;
  campfire_id: string | null;
  genre: string;
  moods: string;
  notes: string;
  mc8_bank: number | null;
  rc505_memory: number | null;
  song_id: string | null;
  file_key: string | null;
  file_name: string | null;
  file_mime: string | null;
  file_bytes: number | null;
  created_at: string;
  updated_at: string;
  song_title?: string | null;
}

export type TabInput = Omit<TabRow, 'id' | 'created_at' | 'updated_at' | 'song_title' | 'file_key' | 'file_name' | 'file_mime' | 'file_bytes'>;

const FIELDS = [
  'title', 'artist', 'sources', 'tuning', 'capo', 'song_key', 'guitar', 'difficulty', 'status', 'campfire',
  'campfire_id', 'genre', 'moods', 'notes', 'mc8_bank', 'rc505_memory', 'song_id',
] as const;

const decode = (r: Record<string, unknown>): TabRow => {
  let sources: TabSource[] = [];
  try {
    sources = JSON.parse(String(r.sources || '[]'));
  } catch {}
  return { ...(r as unknown as TabRow), sources };
};

const values = (t: TabInput) => FIELDS.map((f) => (f === 'sources' ? JSON.stringify(t.sources) : t[f]));

export async function listTabs(db: D1Database): Promise<TabRow[]> {
  const r = await db
    .prepare(
      'SELECT t.*, s.title AS song_title FROM rig_tabs t LEFT JOIN rig_songs s ON s.id = t.song_id ORDER BY t.updated_at DESC',
    )
    .all();
  return r.results.map(decode);
}

export async function getTab(db: D1Database, id: string): Promise<TabRow | null> {
  const r = await db
    .prepare('SELECT t.*, s.title AS song_title FROM rig_tabs t LEFT JOIN rig_songs s ON s.id = t.song_id WHERE t.id = ?')
    .bind(id)
    .first();
  return r ? decode(r) : null;
}

export async function tabForCampfire(db: D1Database, campfireId: string): Promise<string | null> {
  const r = await db.prepare('SELECT id FROM rig_tabs WHERE campfire_id = ? LIMIT 1').bind(campfireId).first<{ id: string }>();
  return r?.id ?? null;
}

export async function campfireTabIds(db: D1Database): Promise<Record<string, string>> {
  const r = await db
    .prepare('SELECT id, campfire_id FROM rig_tabs WHERE campfire_id IS NOT NULL')
    .all<{ id: string; campfire_id: string }>();
  return Object.fromEntries(r.results.map((x) => [x.campfire_id, x.id]));
}

export async function tabsForSong(db: D1Database, songId: string): Promise<TabRow[]> {
  const r = await db.prepare('SELECT * FROM rig_tabs WHERE song_id = ? ORDER BY title').bind(songId).all();
  return r.results.map(decode);
}

export async function saveTab(db: D1Database, t: TabInput & { id?: string }): Promise<string> {
  const ts = now();
  if (t.id) {
    await db
      .prepare(`UPDATE rig_tabs SET ${FIELDS.map((f) => `${f} = ?`).join(', ')}, updated_at = ? WHERE id = ?`)
      .bind(...values(t), ts, t.id)
      .run();
    return t.id;
  }
  const id = newId();
  await db
    .prepare(
      `INSERT INTO rig_tabs (id, ${FIELDS.join(', ')}, created_at, updated_at) VALUES (?, ${FIELDS.map(() => '?').join(', ')}, ?, ?)`,
    )
    .bind(id, ...values(t), ts, ts)
    .run();
  return id;
}

export async function setTabFile(
  db: D1Database,
  id: string,
  f: { key: string; name: string; mime: string; bytes: number } | null,
) {
  await db
    .prepare('UPDATE rig_tabs SET file_key = ?, file_name = ?, file_mime = ?, file_bytes = ?, updated_at = ? WHERE id = ?')
    .bind(f?.key ?? null, f?.name ?? null, f?.mime ?? null, f?.bytes ?? null, now(), id)
    .run();
}

export async function setTabStatus(db: D1Database, id: string, status: string) {
  await db.prepare('UPDATE rig_tabs SET status = ?, updated_at = ? WHERE id = ?').bind(status, now(), id).run();
}

export async function deleteTab(db: D1Database, id: string) {
  await db.prepare('DELETE FROM rig_tabs WHERE id = ?').bind(id).run();
}
