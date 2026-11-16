/**
 * npm run mc8:check -- <plan file.json> [--template <All Banks backup.json>] [--against <older plan file.json>]
 *
 * Checks a full MC8 plan file before it is published, read-only:
 *   - the hash matches the data, and the site's decoder (parseBackup) reads it;
 *   - every planned bank decodes back to the plan: preset names, toggle mode, and each
 *     CC / PC message with its channel, number, value and action;
 *   - with --template: every planned bank is exactly what the encoder makes from that
 *     template, and everything else (other banks, controller settings, top-level fields
 *     apart from date, hash and description) is byte-identical to the template;
 *   - with --against: what changed, bank by bank (diffSnapshots), and that nothing
 *     outside the planned banks moved.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chOf, type PlanMsg } from '../src/data/mc8.ts';
import { EXPORT_BANKS, hashMatches, proBankJson } from '../src/lib/mc8-export.ts';
import { ACTION_NAMES, diffSnapshots, parseBackup, type Msg } from '../src/lib/mc8.ts';
import { keyShort } from '../src/lib/mc8-keys.ts';

const args = process.argv.slice(2);
const opt = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const file = args.find((a, i) => !a.startsWith('--') && !['--template', '--against'].includes(args[i - 1]));
if (!file) {
  console.error('usage: npm run mc8:check -- <plan file.json> [--template <backup.json>] [--against <older plan.json>]');
  process.exit(1);
}
const load = (p: string) => JSON.parse(readFileSync(resolve(p), 'utf8'));
const plan = load(file);
const problems: string[] = [];
const fail = (s: string) => problems.push(s);

if (!hashMatches(plan)) fail('hash does not match the data');
const snap = parseBackup(plan);
console.log(`${file}: ${snap.dumpType}, model ${snap.deviceModel}, ${snap.banks.length} banks, format ${snap.format}, date ${snap.downloadDate}`);

// ── planned banks decode back to the plan ──
const PC = 1;
const CC = 2;
const ACTION: Record<string, string> = { Press: 'Press', Release: 'Release', 'Long Press': 'Long Press', 'Pos 1': 'Press', 'Pos 2': 'Press' };
let checkedMsgs = 0;
for (const b of EXPORT_BANKS) {
  const bank = snap.banks[b.index];
  if (bank.name !== b.plan.name.slice(0, 24) && !bank.name) fail(`bank ${b.index + 1}: no name`);
  for (const p of b.plan.presets) {
    const where = `bank ${b.index + 1} ${keyShort(p.key)} ${p.name}`;
    const got = bank.presets[p.key.charCodeAt(0) - 65];
    if (got.shortName !== p.name) fail(`${where}: name on file "${got.shortName}"`);
    if (got.toToggle !== !!p.toggle) fail(`${where}: toggle mode ${got.toToggle}`);
    const wanted = p.msgs.filter((m): m is PlanMsg & { device: string } => !!m.device && (m.type === 'CC' || m.type === 'PC'));
    const have = got.messages.filter((m) => m.type === CC || m.type === PC);
    if (have.length !== wanted.length) {
      fail(`${where}: ${have.length} CC/PC messages on file, ${wanted.length} in the plan`);
      continue;
    }
    wanted.forEach((w, i) => {
      const m: Msg = have[i];
      const sig = (type: number, ch: number, d0: number, d1: number | null, action: string) => `${type}/${ch}/${d0}/${d1 ?? '-'}/${action}`;
      const want = sig(w.type === 'CC' ? CC : PC, chOf(w.device)!, w.n!, w.type === 'CC' ? Number(w.v) : null, ACTION[w.action] ?? w.action);
      const is = sig(m.type, m.channel, m.d[0], m.type === CC ? m.d[1] : null, ACTION_NAMES[m.action] ?? String(m.action));
      if (want !== is) fail(`${where} msg ${i + 1}: file ${is}, plan ${want}`);
      if (p.toggle) {
        const pos = w.action === 'Pos 1' ? 0 : w.action === 'Pos 2' ? 1 : 2;
        if (m.toggle !== pos) fail(`${where} msg ${i + 1}: toggle position ${m.toggle}, plan ${pos}`);
      }
      checkedMsgs++;
    });
  }
}
console.log(`planned banks: ${EXPORT_BANKS.length}, CC/PC messages checked against the plan: ${checkedMsgs}`);

// ── against the template it was built from ──
const templatePath = opt('--template');
if (templatePath) {
  const t = load(templatePath);
  const planned = new Set(EXPORT_BANKS.map((b) => b.index));
  for (const k of Object.keys(t)) if (!['downloadDate', 'hash', 'description', 'data'].includes(k) && JSON.stringify(t[k]) !== JSON.stringify(plan[k])) fail(`top-level ${k} differs from the template`);
  for (const k of Object.keys(t.data)) if (k !== 'bankArray' && JSON.stringify(t.data[k]) !== JSON.stringify(plan.data[k])) fail(`data.${k} differs from the template`);
  t.data.bankArray.forEach((bk: unknown, i: number) => {
    const want = planned.has(i) ? proBankJson(EXPORT_BANKS.find((b) => b.index === i)!, bk as never) : bk;
    if (JSON.stringify(want) !== JSON.stringify(plan.data.bankArray[i])) fail(`bank ${i + 1} is not ${planned.has(i) ? 'the plan encoded on the template bank' : 'byte-identical to the template'}`);
  });
  console.log(`template ${templatePath}: controller settings and the ${t.data.bankArray.length - planned.size} other banks compared`);
}

// ── against an older plan file ──
const againstPath = opt('--against');
if (againstPath) {
  const old = load(againstPath);
  const changes = diffSnapshots(parseBackup(old), snap);
  const planned = new Set(EXPORT_BANKS.map((b) => b.index + 1));
  const byBank = new Map<number, typeof changes>();
  for (const c of changes) {
    const n = Number(c.where.match(/^Bank (\d+)/)![1]);
    if (!planned.has(n)) fail(`bank ${n} changed but is not a planned bank: ${c.where} ${c.field}`);
    byBank.set(n, [...(byBank.get(n) ?? []), c]);
  }
  const rawOther = old.data.bankArray.filter((bk: unknown, i: number) => !planned.has(i + 1) && JSON.stringify(bk) !== JSON.stringify(plan.data.bankArray[i])).length;
  if (rawOther) fail(`${rawOther} banks outside the plan differ byte for byte from ${againstPath}`);
  for (const k of Object.keys(old.data)) if (k !== 'bankArray' && JSON.stringify(old.data[k]) !== JSON.stringify(plan.data[k])) fail(`data.${k} differs from ${againstPath}`);
  console.log(`\nagainst ${againstPath}: ${changes.length} changes in ${byBank.size} banks`);
  for (const [n, list] of [...byBank].sort((a, b) => a[0] - b[0])) {
    const presets = new Set(list.map((c) => c.where.replace(/^Bank \d+( "[^"]*")? · /, '')));
    console.log(`  bank ${n}: ${list.length} changes in ${presets.size} places`);
    if (args.includes('--verbose')) for (const c of list) console.log(`      ${c.where} · ${c.field}: ${c.before ?? '—'}  →  ${c.after ?? '—'}`);
  }
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log('\nOK');
