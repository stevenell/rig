import { newId, now } from './db';

// ───────────────────────────── practice log ─────────────────────────────

export interface PracticeRow {
  id: string;
  practiced_on: string;
  minutes: number;
  what: string;
  notes: string;
  ref: string;
  created_at: string;
}

export async function listPractice(db: D1Database, limit = 200): Promise<PracticeRow[]> {
  return (
    await db
      .prepare('SELECT * FROM rig_practice_log ORDER BY practiced_on DESC, created_at DESC LIMIT ?')
      .bind(limit)
      .all<PracticeRow>()
  ).results;
}

export async function savePractice(db: D1Database, p: Omit<PracticeRow, 'id' | 'created_at'> & { id?: string }) {
  if (p.id) {
    await db
      .prepare('UPDATE rig_practice_log SET practiced_on = ?, minutes = ?, what = ?, notes = ?, ref = ? WHERE id = ?')
      .bind(p.practiced_on, p.minutes, p.what, p.notes, p.ref, p.id)
      .run();
    return p.id;
  }
  const id = newId();
  await db
    .prepare('INSERT INTO rig_practice_log (id, practiced_on, minutes, what, notes, ref, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(id, p.practiced_on, p.minutes, p.what, p.notes, p.ref, now())
    .run();
  return id;
}

export async function deletePractice(db: D1Database, id: string) {
  await db.prepare('DELETE FROM rig_practice_log WHERE id = ?').bind(id).run();
}

// ───────────────────────────── Pickup lessons ─────────────────────────────

export interface LessonRow {
  id: string;
  title: string;
  course: string;
  url: string;
  status: 'todo' | 'doing' | 'done';
  notes: string;
  last_practiced: string | null;
  created_at: string;
  updated_at: string;
}

export async function listLessons(db: D1Database): Promise<LessonRow[]> {
  return (
    await db
      .prepare(
        "SELECT * FROM rig_pickup_lessons ORDER BY CASE status WHEN 'doing' THEN 0 WHEN 'todo' THEN 1 ELSE 2 END, COALESCE(last_practiced, '') DESC, updated_at DESC",
      )
      .all<LessonRow>()
  ).results;
}

export async function getLesson(db: D1Database, id: string) {
  return db.prepare('SELECT * FROM rig_pickup_lessons WHERE id = ?').bind(id).first<LessonRow>();
}

export async function saveLesson(
  db: D1Database,
  l: Omit<LessonRow, 'id' | 'created_at' | 'updated_at'> & { id?: string },
): Promise<string> {
  const t = now();
  if (l.id) {
    await db
      .prepare('UPDATE rig_pickup_lessons SET title = ?, course = ?, url = ?, status = ?, notes = ?, last_practiced = ?, updated_at = ? WHERE id = ?')
      .bind(l.title, l.course, l.url, l.status, l.notes, l.last_practiced, t, l.id)
      .run();
    return l.id;
  }
  const id = newId();
  await db
    .prepare(
      'INSERT INTO rig_pickup_lessons (id, title, course, url, status, notes, last_practiced, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .bind(id, l.title, l.course, l.url, l.status, l.notes, l.last_practiced, t, t)
    .run();
  return id;
}

/** "Practised today": stamps the date and moves a to-do lesson to in progress. */
export async function markLessonPracticed(db: D1Database, id: string, day: string) {
  await db
    .prepare("UPDATE rig_pickup_lessons SET last_practiced = ?, status = CASE status WHEN 'todo' THEN 'doing' ELSE status END, updated_at = ? WHERE id = ?")
    .bind(day, now(), id)
    .run();
}

export async function deleteLesson(db: D1Database, id: string) {
  await db.prepare('DELETE FROM rig_pickup_lessons WHERE id = ?').bind(id).run();
}

// ───────────────────────────── form helpers ─────────────────────────────

/** YYYY-MM-DD from the form (the page fills in the phone's local date), else today in UTC. */
export function dayField(v: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : new Date().toISOString().slice(0, 10);
}

/** Only http(s) links are stored, so nothing else ever lands in an href. */
export function urlField(v: string): string {
  try {
    const u = new URL(v);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : '';
  } catch {
    return '';
  }
}
