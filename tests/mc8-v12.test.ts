import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BANKS } from '../src/data/mc8.ts';
import { V12, V12_FIELDS, V12_FORM, V12_LIST, V12_MEM01_ID, V12_MEM01_OLD_IDS, V12_MEM01_ZIP, V12_PAGE, V12_PLAN_ID, V12_ROLLBACK, V12_STEPS, V12_TICK_IDS, v12NeedItems, v12Strings } from '../src/data/mc8-v12.ts';
import { blockText } from '../src/data/rc505-calibration.ts';
import { v12Problems, v12Report, v12Unanswered } from '../src/lib/mc8-v12-report.ts';
import { leftLine, progress } from '../src/lib/step-need.ts';
import { CHECK_LISTS } from '../src/lib/checks.ts';
import { FORMS } from '../src/lib/form-specs.ts';
import { readPage } from './learn-links.ts';

const manifest = (JSON.parse(readFileSync(new URL('../docs/backups/manifest.json', import.meta.url), 'utf8')) as { entries: { id: string; name: string; file: string; bytes: number; sha256?: string; restore: string }[] }).entries;
const entry = (id: string) => manifest.find((e) => e.id === id)!;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/rc505-memory01-zip-2026-11-15.json', import.meta.url), 'utf8'));
const ids = (l: { id: string }[]) => l.map((x) => x.id);

test('/mc8/v12: stable ids for the ticks, the answers and the read script', () => {
  // The page keeps its own version: PLAN_VERSION has moved on to v13 (tests/mc8-v13.test.ts).
  assert.equal(V12, 'v12');
  assert.match(v12Strings().join('\n'), /Plan \*\*v12\*\* renames/);
  assert.ok(V12_STEPS.some((s) => s.title === 'Load plan v12'));
  assert.equal(V12_PAGE, '/mc8/v12');
  assert.equal(V12_LIST, 'mc8-v12');
  assert.equal(V12_FORM, 'mc8-v12');
  assert.deepEqual(V12_TICK_IDS, ['v12-01', 'v12-02', 'v12-03', 'v12-04', 'v12-05', 'v12-06', 'v12-07', 'v12-08', 'v12-09']);
  assert.ok(CHECK_LISTS.includes('mc8-v12'));
  assert.ok(FORMS['mc8-v12']);
  const fieldIds = V12_FIELDS.map((f) => f.id);
  assert.equal(new Set(fieldIds).size, fieldIds.length);
  for (const f of ['v12-path', 'v12-settings', 'v12-mem01', 'v12-sel', 'v12-hold', 'v12-latch', 'v12-current', 'v12-lvx-gate', 'notes-general']) assert.ok(fieldIds.includes(f), f);
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.scripts['mc8:v12'], 'node --experimental-strip-types scripts/mc8-v12.ts');
});

test('the memory 01 package matches its verify output and the backups manifest', () => {
  assert.equal(V12_MEM01_ZIP.file, fixture.zip);
  assert.equal(V12_MEM01_ZIP.bytes, fixture.bytes);
  assert.equal(V12_MEM01_ZIP.sha256, fixture.sha256);
  assert.deepEqual(V12_MEM01_ZIP.files.map((f) => [f.file, f.bytes, f.sha256, f.count]), fixture.files.map((f: { file: string; bytes: number; sha256: string; count: string }) => [f.file, f.bytes, f.sha256, f.count]));
  for (const f of fixture.files) assert.deepEqual([f.memory, f.name, f.path.startsWith(V12_MEM01_ZIP.folder)], [1, V12_MEM01_ZIP.name, true]);
  const m = entry(V12_MEM01_ID);
  assert.deepEqual([m.file, m.bytes, m.sha256, m.restore], [V12_MEM01_ZIP.file, V12_MEM01_ZIP.bytes, V12_MEM01_ZIP.sha256, 'rc505-memory01-template']);
  // The rollback for memory 01 is the old pair, still listed.
  for (const id of V12_MEM01_OLD_IDS) assert.ok(entry(id), id);
});

test('the manifest keeps the v12 file, byte for byte, now superseded by v13, and keeps v11', () => {
  const v12 = entry(V12_PLAN_ID);
  assert.equal(v12.name, 'MC8 plan v12');
  assert.match((v12 as { what?: string }).what ?? '', /Superseded by v13/);
  assert.equal(v12.file, 'MC8_All_Banks_Plan_v12.json');
  assert.deepEqual([v12.bytes, v12.sha256], [11689120, '16ee677bdd79041639ba67fd985b0754664cfeb6a0b3a9218764b10dfb70dc93']);
  assert.equal(entry('mc8-plan-v11').name, 'MC8 plan v11');
  assert.equal(manifest.filter((e) => / \(current\)$/.test(e.name) && e.id.startsWith('mc8-plan')).length, 1);
});

test('what is left: v12-03 only after the ready-made file, the LVX check never counts', () => {
  const items = v12NeedItems();
  const fresh = progress(items, () => false, () => undefined);
  // Like the calibration fallback: the conditional step counts once the answer it depends on is given.
  assert.deepEqual(ids(fresh.left), ['v12-01', 'v12-02', 'v12-04', 'v12-05', 'v12-06', 'v12-07', 'v12-08']);
  assert.deepEqual(ids(fresh.optional), ['v12-09']);
  const ready = progress(items, () => false, (f) => ({ 'v12-path': 'ready-made' })[f]);
  assert.deepEqual(ids(ready.left).slice(0, 4), ['v12-01', 'v12-02', 'v12-03', 'v12-04']);
  const built = progress(items, () => false, (f) => ({ 'v12-path': 'built' })[f]);
  assert.ok(!ids(built.left).includes('v12-03'));
  assert.deepEqual(ids(built.notNeeded), ['v12-03']);
  // Ticks 01–02, then the answers alone finish the page.
  const answers: Record<string, string> = { 'v12-path': 'built', 'v12-mem01': 'yes', 'v12-sel': '1-2-3-4-5', 'v12-hold': 'held', 'v12-latch': 'latched', 'v12-current': 'current' };
  const done = progress(items, (id) => id === 'v12-01' || id === 'v12-02', (f) => answers[f]);
  assert.equal(leftLine(done), 'Nothing needed is left.');
  assert.deepEqual(v12Unanswered({ 'v12-path': 'ready-made' }), ['v12-settings', 'v12-mem01', 'v12-sel', 'v12-hold', 'v12-latch', 'v12-current']);
  assert.deepEqual(v12Problems({ 'v12-sel': 'other', 'v12-mem01': 'no', 'v12-hold': 'held' }), ['v12-mem01', 'v12-sel']);
});

test('the read script report: counts, answers and notes by step', () => {
  const r = v12Report({ checks: { 'v12-01': true }, values: { 'v12-path': 'built', 'v12-sel': 'other', 'note-05': 'track 2 on 90 was track 3', 'notes-general': 'ok' } });
  assert.match(r, /^MC8 plan v12 loading: 1 \/ 9 steps ticked\n/);
  assert.match(r, /\[x\]  1 /);
  assert.match(r, /note: track 2 on 90 was track 3/);
  assert.match(r, /General notes\n  ok\n$/);
});

test('the checks name the buttons by page and switch, with the gate values from the plan', () => {
  const all = v12Strings().join('\n');
  assert.doesNotMatch(all, /\b(button|switch|key) [I-X]\b/);
  assert.match(all, /page 3, switch A \(SEL TRK1\)/);
  assert.match(all, /page 3, switch E \(SEL TRK5\)/);
  assert.match(all, /CC 8 = 127, 90, 64, 37, 0/);
  assert.match(all, /page 2, switch F \(FX HOLD\)/);
  assert.match(all, /page 3, switch F \(FX LATCH\)/);
  const gate = (bank: number) => BANKS.find((b) => b.n === bank)!.presets.find((p) => p.key === 'A')!.msgs.find((m) => m.device === 'acs1' && m.n === 89)!.v as number;
  const shown = (v: number) => ((v / 127) * 10).toFixed(1);
  assert.deepEqual([shown(gate(1)), shown(gate(31))], ['7.3', '10.0']);
  const lvx = V12_STEPS.find((s) => s.id === 'v12-09')!;
  assert.match(lvx.title, /when the LVX is installed/);
  assert.match(blockText(lvx.body), /7\.3/);
  assert.match(blockText(lvx.body), /10\.0/);
  assert.ok(blockText(V12_ROLLBACK.mc8).length > 0 && blockText(V12_ROLLBACK.rc505).length > 0);
});

test('the page is wired like the RC-505 pages and linked from home, /mc8, /backups and the RC-505 pages', () => {
  const page = readPage('mc8/v12.astro');
  assert.match(page, /list="mc8-v12"/);
  assert.match(page, /connectChecks\('mc8-v12'/);
  assert.match(page, /connectFormValues\('mc8-v12'/);
  assert.match(page, /<WhatLeft /);
  for (const f of ['index.astro', 'mc8/index.astro', 'backups.astro', 'gear/rc505/calibration.astro', 'gear/rc505/memories.astro', 'gear/[id].astro']) assert.match(readPage(f), /V12_PAGE|\/mc8\/v12/, f);
});
