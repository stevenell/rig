// ".ts" in the paths so the tests can load this file in plain Node (tests/checks.test.ts).
import { now } from './db.ts';
import { CHECK_LISTS, rowsToState, type CheckList, type CheckState } from './checks.ts';

/** The ticked items of one list. */
export async function listChecks(db: D1Database, list: CheckList): Promise<CheckState> {
  const r = await db.prepare('SELECT item, checked FROM rig_checks WHERE list = ? AND checked = 1').bind(list).all();
  return rowsToState(r.results as { item: unknown; checked: unknown }[]);
}

/** Every list's ticked items. */
export async function listAllChecks(db: D1Database): Promise<Record<CheckList, CheckState>> {
  const r = await db.prepare('SELECT list, item, checked FROM rig_checks WHERE checked = 1').all();
  const out = Object.fromEntries(CHECK_LISTS.map((l) => [l, {}])) as Record<CheckList, CheckState>;
  for (const row of r.results as { list: string; item: string }[]) if (row.list in out) out[row.list as CheckList][row.item] = true;
  return out;
}

/** For a page's first paint: null when the table cannot be read (the page then falls back to the browser's copy). */
export const loadChecks = (db: D1Database, list: CheckList): Promise<CheckState | null> => listChecks(db, list).catch(() => null);

/** D1 allows 100 bound values per statement: 20 rows of 4. */
const ROWS_PER_STATEMENT = 20;

/**
 * Tick or un-tick items. Un-ticking keeps the row (checked = 0), so nothing is
 * ever deleted and updated_at says when it changed. Rows already in the wanted
 * state are left as they are.
 */
export async function setChecks(db: D1Database, list: CheckList, items: CheckState): Promise<void> {
  const entries = Object.entries(items);
  if (!entries.length) return;
  const t = now();
  const statements: D1PreparedStatement[] = [];
  for (let i = 0; i < entries.length; i += ROWS_PER_STATEMENT) {
    const chunk = entries.slice(i, i + ROWS_PER_STATEMENT);
    statements.push(
      db
        .prepare(
          `INSERT INTO rig_checks (list, item, checked, updated_at) VALUES ${chunk.map(() => '(?, ?, ?, ?)').join(', ')}
           ON CONFLICT (list, item) DO UPDATE SET checked = excluded.checked, updated_at = excluded.updated_at
           WHERE rig_checks.checked <> excluded.checked`,
        )
        .bind(...chunk.flatMap(([item, checked]) => [list, item, checked ? 1 : 0, t])),
    );
  }
  await db.batch(statements);
}
