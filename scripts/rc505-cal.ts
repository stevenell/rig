/**
 * npm run rc505:cal [-- --json] [-- --download <dir>] [-- --local]
 *
 * Prints the RC-505 calibration pass as Steven left it on
 * /gear/rc505/calibration: tick progress (rig_checks), every recorded value
 * and note grouped by section and step (rig_form_values), and the uploaded
 * backup ZIPs (rig_form_files). Read-only: SELECTs and R2 downloads only.
 *   --json            the raw state, for scripts
 *   --download <dir>  also fetch the uploaded ZIPs from R2 into <dir>
 *                     (size and SHA-256 are checked against the list)
 *   --local           the local dev database (and local R2) instead of production
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { CAL_FORM, CAL_LIST } from '../src/data/rc505-calibration.ts';
import { downloadName, type FormFile } from '../src/lib/form-files.ts';
import { rowsToValues } from '../src/lib/form-values.ts';
import { calReport, unanswered } from '../src/lib/rc505-cal-report.ts';
import { d1, wrangler } from './d1.ts';

const BUCKET = 'dustandstars-rig';
const args = process.argv.slice(2);
const has = (f: string) => args.includes(f);
const opt = (f: string) => {
  const i = args.indexOf(f);
  return i >= 0 ? args[i + 1] : undefined;
};
const local = has('--local');
const dir = opt('--download');
if (has('--download') && (!dir || dir.startsWith('--'))) {
  console.error('--download needs a folder, e.g. --download recovery\\rc505-calibration');
  process.exit(1);
}

// CAL_LIST and CAL_FORM are fixed slugs from the data file, not input.
const db = d1(local);
const ticks = await db.query(`SELECT item, checked, updated_at FROM rig_checks WHERE list = '${CAL_LIST}'`);
const answers = await db.query(`SELECT field, value, updated_at FROM rig_form_values WHERE form = '${CAL_FORM}'`);
const files = (await db.query(
  `SELECT id, form, slot, r2_key, filename, bytes, sha256, detail, created_at FROM rig_form_files WHERE form = '${CAL_FORM}' ORDER BY created_at DESC`,
)) as unknown as FormFile[];

const state = {
  checks: Object.fromEntries(ticks.filter((r) => Number(r.checked) === 1).map((r) => [String(r.item), true])),
  values: rowsToValues(answers as { field: unknown; value: unknown }[]),
  files,
};

if (has('--json')) {
  console.log(JSON.stringify({ ...state, updated: Object.fromEntries(answers.map((r) => [String(r.field), r.updated_at])) }, null, 2));
} else {
  process.stdout.write(calReport(state));
  const open = unanswered(state.values);
  if (state.values['s12-mc8'] === 'ignored') console.log('\nSection 12: reported as "the RC-505 ignores the MC8". Sections 0–11 are enough to build the memories.');
  else if (open.length) console.log(`\nSection 12 answers still open: ${open.join(', ')}`);
  const last = [...ticks, ...answers].map((r) => String(r.updated_at)).sort().pop();
  if (last) console.log(`Last change: ${last}`);
  if (!dir && files.length) console.log('\nFetch the ZIPs with: npm run rc505:cal -- --download <dir>');
}

if (dir) {
  const target = resolve(dir);
  mkdirSync(target, { recursive: true });
  if (!files.length) console.error('\nNothing uploaded yet: no files to download.');
  for (const f of files) {
    const path = join(target, downloadName(f));
    if (existsSync(path) && statSync(path).size === f.bytes && sha256(path) === f.sha256) {
      console.error(`have ${path}`);
      continue;
    }
    wrangler(['r2', 'object', 'get', `${BUCKET}/${f.r2_key}`, '--file', path, local ? '--local' : '--remote']);
    const size = statSync(path).size;
    const ok = size === f.bytes && sha256(path) === f.sha256;
    console.error(`${ok ? 'got ' : 'MISMATCH '}${path} (${size} bytes, ${f.slot})`);
    if (!ok) process.exitCode = 1;
  }
}

function sha256(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}
