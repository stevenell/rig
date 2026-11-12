import { newId, now } from './db';
import { decodeLabNote, mentionsGear, type LabNote, type LabNoteFields, type LabStatus } from './lab-notes';

const FIELDS = [
  'ref', 'bank', 'key', 'gear', 'combo', 'verdict', 'rating', 'body', 'ended_on', 'status', 'plan_seen', 'applied_in', 'recording_id',
] as const;

const values = (n: LabNoteFields) => FIELDS.map((f) => (f === 'ended_on' ? JSON.stringify(n.ended_on) : n[f]));

/** Newest first. `status` and `bank` narrow the list; both use the rig_lab_notes_open index. */
export async function listLabNotes(db: D1Database, f: { status?: LabStatus; bank?: number } = {}): Promise<LabNote[]> {
  const where: string[] = [];
  const binds: (string | number)[] = [];
  if (f.status) {
    where.push('status = ?');
    binds.push(f.status);
  }
  if (f.bank != null) {
    where.push('bank = ?');
    binds.push(f.bank);
  }
  const sql = `SELECT * FROM rig_lab_notes${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at DESC`;
  return (await db.prepare(sql).bind(...binds).all()).results.map(decodeLabNote);
}

/** Notes about one pedal: its gear field, a gear:<id> ref, or an ended-on value for it. Newest first. */
export async function listLabNotesForGear(db: D1Database, gearId: string): Promise<LabNote[]> {
  const like = `%"${gearId.replace(/[\\%_]/g, (c) => '\\' + c)}.%`;
  const r = await db
    .prepare("SELECT * FROM rig_lab_notes WHERE gear = ? OR ref = ? OR ended_on LIKE ? ESCAPE '\\' ORDER BY created_at DESC")
    .bind(gearId, `gear:${gearId}`, like)
    .all();
  return r.results.map(decodeLabNote).filter((n) => mentionsGear(n, gearId));
}

export async function getLabNote(db: D1Database, id: string): Promise<LabNote | null> {
  const r = await db.prepare('SELECT * FROM rig_lab_notes WHERE id = ?').bind(id).first();
  return r ? decodeLabNote(r) : null;
}

export async function insertLabNote(db: D1Database, n: LabNoteFields): Promise<LabNote> {
  const id = newId();
  const t = now();
  await db
    .prepare(`INSERT INTO rig_lab_notes (id, ${FIELDS.join(', ')}, created_at, updated_at) VALUES (?, ${FIELDS.map(() => '?').join(', ')}, ?, ?)`)
    .bind(id, ...values(n), t, t)
    .run();
  return { ...n, id, created_at: t, updated_at: t };
}

export async function updateLabNote(db: D1Database, id: string, n: LabNoteFields): Promise<void> {
  await db
    .prepare(`UPDATE rig_lab_notes SET ${FIELDS.map((f) => `${f} = ?`).join(', ')}, updated_at = ? WHERE id = ?`)
    .bind(...values(n), now(), id)
    .run();
}

export async function setLabNoteStatus(db: D1Database, id: string, status: LabStatus, appliedIn: string): Promise<void> {
  await db.prepare('UPDATE rig_lab_notes SET status = ?, applied_in = ?, updated_at = ? WHERE id = ?').bind(status, appliedIn, now(), id).run();
}

export async function deleteLabNote(db: D1Database, id: string): Promise<void> {
  await db.prepare('DELETE FROM rig_lab_notes WHERE id = ?').bind(id).run();
}
