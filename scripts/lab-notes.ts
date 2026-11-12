/**
 * npm run lab:notes [-- --all] [-- --bank 41] [-- --json] [-- --local]
 *
 * Prints the open lab notes from production D1 (rig_lab_notes, written on
 * /mc8/lab/<bank>), grouped by bank then key, oldest first: the list to work
 * through for the next MC8 plan version. Read-only.
 *   --all   also applied and won't-fix notes
 *   --bank  one bank only
 *   --json  the raw rows (ended_on decoded), for scripts
 *   --local the local dev database instead of production
 */
import { LAB_NAMES } from '../src/data/mc8-lab.ts';
import { PLAN_VERSION } from '../src/data/mc8.ts';
import { decodeLabNote, labNotesMarkdown, localDay, nextVersion } from '../src/lib/lab-notes.ts';
import { d1 } from './d1.ts';

const args = process.argv.slice(2);
const has = (f: string) => args.includes(f);
const opt = (f: string) => {
  const i = args.indexOf(f);
  return i >= 0 ? args[i + 1] : undefined;
};

const bank = opt('--bank');
if (bank != null && !/^\d{1,3}$/.test(bank)) {
  console.error('--bank needs a bank number, e.g. --bank 41');
  process.exit(1);
}
const where = [has('--all') ? '' : "status = 'open'", bank ? `bank = ${Number(bank)}` : ''].filter(Boolean);

const rows = await d1(has('--local')).query(
  `SELECT * FROM rig_lab_notes${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY bank, key, created_at`,
);
const notes = rows.map(decodeLabNote);

if (has('--json')) {
  console.log(JSON.stringify(notes, null, 2));
} else {
  const open = notes.filter((n) => n.status === 'open').length;
  const title = [
    `MC8 lab notes: ${open} open`,
    has('--all') ? `, ${notes.length - open} closed` : '',
    bank ? ` on bank ${Number(bank)}` : '',
    ` (plan ${PLAN_VERSION})`,
  ].join('');
  process.stdout.write(labNotesMarkdown(notes, { names: LAB_NAMES, ids: true, title, day: localDay }));
  console.log(`\nEdit or close them on /mc8/lab/inbox (applied needs the plan version, e.g. ${nextVersion(PLAN_VERSION)}).`);
}
