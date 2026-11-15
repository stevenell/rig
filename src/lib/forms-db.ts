// ".ts" in the paths so the tests can load this file in plain Node (tests/rc505-calibration.test.ts).
import { now } from './db.ts';
import type { FormFile } from './form-files.ts';
import { rowsToValues, type FormValues } from './form-values.ts';

// ───────────── rig_form_values ─────────────

/** The answers of one form (cleared fields left out). */
export async function listFormValues(db: D1Database, form: string): Promise<FormValues> {
  const r = await db.prepare('SELECT field, value FROM rig_form_values WHERE form = ?').bind(form).all();
  return rowsToValues(r.results as { field: unknown; value: unknown }[]);
}

/** For a page's first paint: null when the table cannot be read (the page then shows what this browser kept). */
export const loadFormValues = (db: D1Database, form: string): Promise<FormValues | null> => listFormValues(db, form).catch(() => null);

/** D1 allows 100 bound values per statement: 25 rows of 4. */
const ROWS_PER_STATEMENT = 25;

/**
 * Save answers. A cleared field keeps its row (value = ''), so nothing is ever
 * removed and updated_at says when it changed. Rows that already hold the
 * value are left as they are.
 */
export async function setFormValues(db: D1Database, form: string, values: FormValues): Promise<void> {
  const entries = Object.entries(values);
  if (!entries.length) return;
  const t = now();
  const statements: D1PreparedStatement[] = [];
  for (let i = 0; i < entries.length; i += ROWS_PER_STATEMENT) {
    const chunk = entries.slice(i, i + ROWS_PER_STATEMENT);
    statements.push(
      db
        .prepare(
          `INSERT INTO rig_form_values (form, field, value, updated_at) VALUES ${chunk.map(() => '(?, ?, ?, ?)').join(', ')}
           ON CONFLICT (form, field) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
           WHERE rig_form_values.value <> excluded.value`,
        )
        .bind(...chunk.flatMap(([field, value]) => [form, field, value, t])),
    );
  }
  await db.batch(statements);
}

// ───────────── rig_form_files ─────────────

const FILE_COLS = 'id, form, slot, r2_key, filename, bytes, sha256, detail, created_at';

/** The uploads of one form, newest first. */
export async function listFormFiles(db: D1Database, form: string): Promise<FormFile[]> {
  return (await db.prepare(`SELECT ${FILE_COLS} FROM rig_form_files WHERE form = ? ORDER BY created_at DESC`).bind(form).all<FormFile>()).results;
}

export const loadFormFiles = (db: D1Database, form: string): Promise<FormFile[] | null> => listFormFiles(db, form).catch(() => null);

export function getFormFile(db: D1Database, id: string): Promise<FormFile | null> {
  return db.prepare(`SELECT ${FILE_COLS} FROM rig_form_files WHERE id = ?`).bind(id).first<FormFile>();
}

/** The same file sent again for the same slot (a retry whose first answer got lost). */
export function findFormFile(db: D1Database, form: string, slot: string, sha256: string, bytes: number): Promise<FormFile | null> {
  return db
    .prepare(`SELECT ${FILE_COLS} FROM rig_form_files WHERE form = ? AND slot = ? AND sha256 = ? AND bytes = ? ORDER BY created_at DESC LIMIT 1`)
    .bind(form, slot, sha256, bytes)
    .first<FormFile>();
}

export async function insertFormFile(db: D1Database, f: Omit<FormFile, 'created_at'> & { created_at?: string }): Promise<void> {
  await db
    .prepare(`INSERT INTO rig_form_files (${FILE_COLS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(f.id, f.form, f.slot, f.r2_key, f.filename, f.bytes, f.sha256, f.detail, f.created_at ?? now())
    .run();
}
