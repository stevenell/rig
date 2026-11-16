/**
 * npm run mc8:v13 [-- --json] [-- --local]
 *
 * Prints loading MC8 plan v13 as Steven left it on /mc8/v13: tick progress
 * (rig_checks) and every answer and note grouped by section and step
 * (rig_form_values). Read-only: SELECTs only.
 *   --json   the raw state, for scripts
 *   --local  the local dev database instead of production
 */
import { V13_FORM, V13_LIST } from '../src/data/mc8-v13.ts';
import { rowsToValues } from '../src/lib/form-values.ts';
import { v13Problems, v13Report, v13Unanswered } from '../src/lib/mc8-v13-report.ts';
import { d1 } from './d1.ts';

const args = process.argv.slice(2);
const has = (f: string) => args.includes(f);

// V13_LIST and V13_FORM are fixed slugs from the data file, not input.
const db = d1(has('--local'));
const ticks = await db.query(`SELECT item, checked, updated_at FROM rig_checks WHERE list = '${V13_LIST}'`);
const answers = await db.query(`SELECT field, value, updated_at FROM rig_form_values WHERE form = '${V13_FORM}'`);

const state = {
  checks: Object.fromEntries(ticks.filter((r) => Number(r.checked) === 1).map((r) => [String(r.item), true])),
  values: rowsToValues(answers as { field: unknown; value: unknown }[]),
};

if (has('--json')) {
  console.log(JSON.stringify({ ...state, updated: Object.fromEntries(answers.map((r) => [String(r.field), r.updated_at])) }, null, 2));
} else {
  process.stdout.write(v13Report(state));
  const bad = v13Problems(state.values);
  if (bad.length) console.log(`\nNot as expected: ${bad.join(', ')} (see the notes above)`);
  const open = v13Unanswered(state.values, state.checks);
  if (open.length) console.log(`\nStill unanswered: ${open.join(', ')}`);
  const last = [...ticks, ...answers].map((r) => String(r.updated_at)).sort().pop();
  if (last) console.log(`Last change: ${last}`);
}
