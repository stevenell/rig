/**
 * npm run rc505:mem [-- --json] [-- --download <dir>] [-- --local]
 *
 * Prints loading memories 02–06 as Steven left it on /gear/rc505/memories:
 * tick progress (rig_checks), every answer and note grouped by section and
 * step (rig_form_values), and the optional pre-load backup ZIP
 * (rig_form_files). Read-only: SELECTs and R2 downloads only.
 *   --json            the raw state, for scripts
 *   --download <dir>  also fetch the uploaded ZIP from R2 into <dir>
 *                     (size and SHA-256 are checked against the list)
 *   --local           the local dev database (and local R2) instead of production
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { MEM_FORM, MEM_LIST } from '../src/data/rc505-memories.ts';
import { downloadName, type FormFile } from '../src/lib/form-files.ts';
import { rowsToValues } from '../src/lib/form-values.ts';
import { memProblems, memReport, memUnanswered } from '../src/lib/rc505-mem-report.ts';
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
  console.error('--download needs a folder, e.g. --download recovery\\rc505-memories');
  process.exit(1);
}

// MEM_LIST and MEM_FORM are fixed slugs from the data file, not input.
const db = d1(local);
const ticks = await db.query(`SELECT item, checked, updated_at FROM rig_checks WHERE list = '${MEM_LIST}'`);
const answers = await db.query(`SELECT field, value, updated_at FROM rig_form_values WHERE form = '${MEM_FORM}'`);
const files = (await db.query(
  `SELECT id, form, slot, r2_key, filename, bytes, sha256, detail, created_at FROM rig_form_files WHERE form = '${MEM_FORM}' ORDER BY created_at DESC`,
)) as unknown as FormFile[];

const state = {
  checks: Object.fromEntries(ticks.filter((r) => Number(r.checked) === 1).map((r) => [String(r.item), true])),
  values: rowsToValues(answers as { field: unknown; value: unknown }[]),
  files,
};

if (has('--json')) {
  console.log(JSON.stringify({ ...state, updated: Object.fromEntries(answers.map((r) => [String(r.field), r.updated_at])) }, null, 2));
} else {
  process.stdout.write(memReport(state));
  const bad = memProblems(state.values);
  if (bad.length) console.log(`\nNot as expected: ${bad.join(', ')} (see the notes above)`);
  const open = memUnanswered(state.values, state.checks);
  if (open.length) console.log(`\nStill unanswered: ${open.join(', ')}`);
  const last = [...ticks, ...answers].map((r) => String(r.updated_at)).sort().pop();
  if (last) console.log(`Last change: ${last}`);
  if (!dir && files.length) console.log('\nFetch the ZIP with: npm run rc505:mem -- --download <dir>');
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
