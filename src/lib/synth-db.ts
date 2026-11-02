import { listNotesByPrefix, type NoteRow } from './db';
import { PATCH_REF_PREFIX, instrumentFromRef, parsePatchBody, roleFromRef, type Instrument, type PatchBody, type PatchRole } from './synth';

export type Patch = NoteRow & PatchBody & { role: PatchRole; instrument: Instrument };

const toPatch = (n: NoteRow): Patch => ({
  ...n,
  ...parsePatchBody(n.body),
  role: roleFromRef(n.ref) ?? 'other',
  instrument: instrumentFromRef(n.ref) ?? 'volca-keys',
});

export async function listPatches(db: D1Database): Promise<Patch[]> {
  return (await listNotesByPrefix(db, PATCH_REF_PREFIX)).map(toPatch);
}

/** Only notes in the notebook: the patch API never touches other notes. */
export async function getPatch(db: D1Database, id: string): Promise<Patch | null> {
  const n = await db.prepare('SELECT * FROM rig_notes WHERE id = ?').bind(id).first<NoteRow>();
  return n && n.ref.startsWith(PATCH_REF_PREFIX) ? toPatch(n) : null;
}
