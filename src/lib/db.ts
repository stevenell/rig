import type { Snapshot } from './mc8';

export const newId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16);
export const now = () => new Date().toISOString();

// ───────────────────────────── MC8 backups ─────────────────────────────

export interface BackupRow {
  id: string;
  created_at: string;
  label: string;
  note: string;
  filename: string | null;
  dump_type: string | null;
  device_model: number | null;
  download_date: string | null;
  hash: string | null;
  bank_count: number;
  msg_count: number;
  r2_key: string | null;
}

const BACKUP_COLS =
  'id, created_at, label, note, filename, dump_type, device_model, download_date, hash, bank_count, msg_count, r2_key';

export async function listBackups(db: D1Database): Promise<BackupRow[]> {
  const r = await db.prepare(`SELECT ${BACKUP_COLS} FROM rig_mc8_backups ORDER BY created_at DESC`).all<BackupRow>();
  return r.results;
}

export async function getBackup(db: D1Database, id: string): Promise<(BackupRow & { snapshot: Snapshot }) | null> {
  const row = await db
    .prepare(`SELECT ${BACKUP_COLS}, snapshot FROM rig_mc8_backups WHERE id = ?`)
    .bind(id)
    .first<BackupRow & { snapshot: string }>();
  if (!row) return null;
  return { ...row, snapshot: JSON.parse(row.snapshot) };
}

export async function insertBackup(
  db: D1Database,
  b: Omit<BackupRow, 'created_at'> & { snapshot: Snapshot },
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO rig_mc8_backups (${BACKUP_COLS}, snapshot) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      b.id,
      now(),
      b.label,
      b.note,
      b.filename,
      b.dump_type,
      b.device_model,
      b.download_date,
      b.hash,
      b.bank_count,
      b.msg_count,
      b.r2_key,
      JSON.stringify(b.snapshot),
    )
    .run();
}

export async function updateBackup(db: D1Database, id: string, label: string, note: string) {
  await db.prepare('UPDATE rig_mc8_backups SET label = ?, note = ? WHERE id = ?').bind(label, note, id).run();
}

export async function deleteBackup(db: D1Database, id: string) {
  await db.prepare('DELETE FROM rig_mc8_backups WHERE id = ?').bind(id).run();
}

// ───────────────────────────── Notes ─────────────────────────────

export interface NoteRow {
  id: string;
  ref: string;
  title: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export async function listNotes(db: D1Database, ref?: string): Promise<NoteRow[]> {
  const q = ref
    ? db.prepare('SELECT * FROM rig_notes WHERE ref = ? ORDER BY created_at DESC').bind(ref)
    : db.prepare('SELECT * FROM rig_notes ORDER BY updated_at DESC');
  return (await q.all<NoteRow>()).results;
}

export async function listNotesByPrefix(db: D1Database, prefix: string): Promise<NoteRow[]> {
  return (
    await db
      .prepare("SELECT * FROM rig_notes WHERE ref LIKE ? ESCAPE '\\' ORDER BY created_at DESC")
      .bind(prefix.replace(/[\\%_]/g, (c) => '\\' + c) + '%')
      .all<NoteRow>()
  ).results;
}

export async function saveNote(db: D1Database, n: { id?: string; ref: string; title: string; body: string }) {
  if (n.id) {
    await db
      .prepare('UPDATE rig_notes SET ref = ?, title = ?, body = ?, updated_at = ? WHERE id = ?')
      .bind(n.ref, n.title, n.body, now(), n.id)
      .run();
    return n.id;
  }
  const id = newId();
  const t = now();
  await db
    .prepare('INSERT INTO rig_notes (id, ref, title, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(id, n.ref, n.title, n.body, t, t)
    .run();
  return id;
}

export async function deleteNote(db: D1Database, id: string) {
  await db.prepare('DELETE FROM rig_notes WHERE id = ?').bind(id).run();
}

// ───────────────────────────── Songs ─────────────────────────────

export interface SongRow {
  id: string;
  title: string;
  song_key: string;
  bpm: number | null;
  mc8_bank: number | null;
  rc505_memory: number | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export async function listSongs(db: D1Database): Promise<SongRow[]> {
  return (await db.prepare('SELECT * FROM rig_songs ORDER BY title COLLATE NOCASE').all<SongRow>()).results;
}

export async function getSong(db: D1Database, id: string) {
  return db.prepare('SELECT * FROM rig_songs WHERE id = ?').bind(id).first<SongRow>();
}

export async function saveSong(
  db: D1Database,
  s: Omit<SongRow, 'id' | 'created_at' | 'updated_at'> & { id?: string },
): Promise<string> {
  const t = now();
  if (s.id) {
    await db
      .prepare(
        'UPDATE rig_songs SET title = ?, song_key = ?, bpm = ?, mc8_bank = ?, rc505_memory = ?, notes = ?, updated_at = ? WHERE id = ?',
      )
      .bind(s.title, s.song_key, s.bpm, s.mc8_bank, s.rc505_memory, s.notes, t, s.id)
      .run();
    return s.id;
  }
  const id = newId();
  await db
    .prepare(
      'INSERT INTO rig_songs (id, title, song_key, bpm, mc8_bank, rc505_memory, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .bind(id, s.title, s.song_key, s.bpm, s.mc8_bank, s.rc505_memory, s.notes, t, t)
    .run();
  return id;
}

export async function deleteSong(db: D1Database, id: string) {
  await db.batch([
    db.prepare('DELETE FROM rig_songs WHERE id = ?').bind(id),
    db.prepare('UPDATE rig_recordings SET song_id = NULL WHERE song_id = ?').bind(id),
  ]);
}

// ───────────────────────────── Recordings ─────────────────────────────

export interface RecordingRow {
  id: string;
  title: string;
  notes: string;
  song_id: string | null;
  ref: string;
  r2_key: string;
  mime: string;
  bytes: number;
  duration_ms: number | null;
  created_at: string;
  song_title?: string | null;
}

export async function listRecordings(db: D1Database, songId?: string): Promise<RecordingRow[]> {
  const base =
    'SELECT r.*, s.title AS song_title FROM rig_recordings r LEFT JOIN rig_songs s ON s.id = r.song_id';
  const q = songId
    ? db.prepare(`${base} WHERE r.song_id = ? ORDER BY r.created_at DESC`).bind(songId)
    : db.prepare(`${base} ORDER BY r.created_at DESC`);
  return (await q.all<RecordingRow>()).results;
}

export async function getRecording(db: D1Database, id: string) {
  return db.prepare('SELECT * FROM rig_recordings WHERE id = ?').bind(id).first<RecordingRow>();
}

export async function insertRecording(db: D1Database, r: Omit<RecordingRow, 'created_at' | 'song_title'>) {
  await db
    .prepare(
      'INSERT INTO rig_recordings (id, title, notes, song_id, ref, r2_key, mime, bytes, duration_ms, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .bind(r.id, r.title, r.notes, r.song_id, r.ref, r.r2_key, r.mime, r.bytes, r.duration_ms, now())
    .run();
}

export async function updateRecording(
  db: D1Database,
  id: string,
  f: { title: string; notes: string; song_id: string | null; ref: string },
) {
  await db
    .prepare('UPDATE rig_recordings SET title = ?, notes = ?, song_id = ?, ref = ? WHERE id = ?')
    .bind(f.title, f.notes, f.song_id, f.ref, id)
    .run();
}

export async function deleteRecording(db: D1Database, id: string) {
  await db.prepare('DELETE FROM rig_recordings WHERE id = ?').bind(id).run();
}
