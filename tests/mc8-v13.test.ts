import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LF_BANK, LF_CHANNEL } from '../src/data/lost-found.ts';
import { TRIAL_PAGE } from '../src/data/lost-found-trial.ts';
import { BANKS, PLAN_VERSION } from '../src/data/mc8.ts';
import { V12_PLAN_ID } from '../src/data/mc8-v12.ts';
import { V13, V13_FIELDS, V13_FORM, V13_INTRO, V13_LIST, V13_PAGE, V13_PLAN_ID, V13_ROLLBACK, V13_SECTIONS, V13_STEPS, V13_TICK_IDS, V13_WARNINGS, v13NeedItems, v13Strings } from '../src/data/mc8-v13.ts';
import { blockText } from '../src/data/rc505-calibration.ts';
import { CHECK_LISTS } from '../src/lib/checks.ts';
import { FORMS } from '../src/lib/form-specs.ts';
import { EXPORT_BANKS, bankFile } from '../src/lib/mc8-export.ts';
import { v13Problems, v13Report, v13Unanswered } from '../src/lib/mc8-v13-report.ts';
import { leftLine, progress } from '../src/lib/step-need.ts';
import { checkButtons, checkLink, pathsIn, readPage } from './learn-links.ts';

const manifest = (JSON.parse(readFileSync(new URL('../docs/backups/manifest.json', import.meta.url), 'utf8')) as { entries: { id: string; name: string; file: string; key: string; bytes: number; sha256?: string; restore: string; what: string }[] }).entries;
const entry = (id: string) => manifest.find((e) => e.id === id)!;
const ids = (l: { id: string }[]) => l.map((x) => x.id);
const step = (id: string) => V13_STEPS.find((s) => s.id === id)!;

test('/mc8/v13: stable ids for the ticks, the answers and the read script', () => {
  assert.equal(PLAN_VERSION, 'v13');
  assert.equal(V13, 'v13');
  assert.equal(V13_PAGE, '/mc8/v13');
  assert.equal(V13_LIST, 'mc8-v13');
  assert.equal(V13_FORM, 'mc8-v13');
  assert.deepEqual(V13_TICK_IDS, ['v13-01', 'v13-02', 'v13-03', 'v13-04', 'v13-05', 'v13-06', 'v13-07', 'v13-08', 'v13-09', 'v13-10']);
  assert.deepEqual(V13_SECTIONS.map((s) => [s.id, s.label, s.steps.length]), [['sec-mc8', 'A', 3], ['sec-pedal', 'B', 3], ['sec-checks', 'C', 4]]);
  assert.ok(CHECK_LISTS.includes('mc8-v13'));
  assert.ok(FORMS['mc8-v13']);
  const fieldIds = V13_FIELDS.map((f) => f.id);
  assert.equal(new Set(fieldIds).size, fieldIds.length);
  for (const f of ['v13-path', 'v13-settings', 'v13-port', 'v13-position', 'v13-midi', 'v13-foot', 'v13-recipe', 'v13-holds', 'note-06', 'notes-general']) assert.ok(fieldIds.includes(f), f);
  assert.deepEqual(Object.keys(FORMS['mc8-v13'].fields).sort(), [...fieldIds].sort());
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.scripts['mc8:v13'], 'node --experimental-strip-types scripts/mc8-v13.ts');
});

test('the manifest serves v13 as the current plan and keeps v12, superseded', () => {
  const v13 = entry(V13_PLAN_ID);
  assert.equal(v13.name, 'MC8 plan v13 (current)');
  assert.equal(v13.file, 'MC8_All_Banks_Plan_v13.json');
  assert.equal(v13.key, 'backups/mc8/MC8_All_Banks_Plan_v13.json');
  assert.equal(v13.restore, 'mc8-plan');
  assert.deepEqual([v13.bytes, v13.sha256], [11696016, '22b04581c3f4ae9f9121ba9717baf131102c17f406790380994a4121d2459524']);
  assert.match(v13.what, /v12 unchanged, plus the Chase Bliss Lost \+ Found trial on ch 14/);
  assert.match(v13.what, /Omniport 4 = MIDI Out - Ring Active by hand/);
  const v12 = entry(V12_PLAN_ID);
  assert.equal(v12.name, 'MC8 plan v12');
  assert.equal(v12.key, 'backups/mc8/MC8_All_Banks_Plan_v12.json', 'the v12 object stays in R2');
  assert.equal(manifest.filter((e) => / \(current\)$/.test(e.name) && e.id.startsWith('mc8-plan')).length, 1);
  assert.equal(step('v13-02').download![0], V13_PLAN_ID);
});

test('v13 is v12 plus the trial: the same sixteen banks in the file, with 45 new and one key added on banks 1 and 30', () => {
  assert.deepEqual(EXPORT_BANKS.map((b) => b.index + 1), [1, 2, 3, 4, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, LF_BANK]);
  // Bank 2 is exactly what v12 shipped (the track-pick fix waits for its test): names and CC 8 values.
  const b2 = BANKS.find((b) => b.n === 2)!;
  assert.deepEqual(b2.presets.filter((p) => 'QRSTU'.includes(p.key)).map((p) => [p.name, p.msgs.find((m) => m.device === 'rc505' && m.n === 8)?.v]), [['SEL TRK1', 127], ['SEL TRK2', 90], ['SEL TRK3', 64], ['SEL TRK4', 37], ['SEL TRK5', 0]]);
  assert.equal(b2.presets.find((p) => p.key === 'I')!.name, 'CLEAR');
  // The two added keys sit on page 3, switch G, which was empty on both banks in v12.
  for (const [n, name] of [[1, 'LOST+FOUND'], [30, 'LF CH14']] as const) assert.equal(BANKS.find((b) => b.n === n)!.presets.find((p) => p.key === 'W')!.name, name);
  // No LAB AMBIENT yet: nothing on 40–44.
  assert.ok(!BANKS.some((b) => typeof b.n === 'number' && b.n >= 40 && b.n <= 44));
  // The file encodes: every bank, with the Pro's 24 keys.
  for (const b of EXPORT_BANKS) assert.doesNotThrow(() => bankFile(b, new Date('2026-11-16T00:00:00.000Z')), b.name);
});

test('what is left: settings only after the ready-made file; an answered check counts as done', () => {
  const items = v13NeedItems();
  const fresh = progress(items, () => false, () => undefined);
  assert.deepEqual(ids(fresh.left), ['v13-01', 'v13-02', 'v13-04', 'v13-05', 'v13-06', 'v13-07', 'v13-08', 'v13-09', 'v13-10']);
  assert.deepEqual(ids(fresh.optional), []);
  const ready = progress(items, () => false, (f) => ({ 'v13-path': 'ready-made' })[f]);
  assert.deepEqual(ids(ready.left).slice(0, 4), ['v13-01', 'v13-02', 'v13-03', 'v13-04']);
  const built = progress(items, () => false, (f) => ({ 'v13-path': 'built' })[f]);
  assert.deepEqual(ids(built.notNeeded), ['v13-03']);
  // Ticks for the three steps without a question, then the answers alone finish the page.
  const answers: Record<string, string> = { 'v13-path': 'built', 'v13-port': 'ring', 'v13-position': 'before-tensor', 'v13-midi': 'yes', 'v13-foot': 'left', 'v13-recipe': 'recipe', 'v13-holds': 'latched' };
  const done = progress(items, (id) => ['v13-01', 'v13-02', 'v13-06'].includes(id), (f) => answers[f]);
  assert.equal(leftLine(done), 'Nothing needed is left.');
  assert.deepEqual(v13Unanswered({ 'v13-path': 'ready-made' }), ['v13-settings', 'v13-port', 'v13-position', 'v13-midi', 'v13-foot', 'v13-recipe', 'v13-holds']);
  // Swapped footswitch CCs, the panel winning, "no" and "something else" are all flagged for the assistant.
  assert.deepEqual(v13Problems({ 'v13-midi': 'no', 'v13-foot': 'right', 'v13-recipe': 'panel', 'v13-holds': 'other', 'v13-port': 'breakout' }), ['v13-midi', 'v13-foot', 'v13-recipe', 'v13-holds']);
  assert.deepEqual(v13Problems(answers), []);
});

test('the read script report: counts, answers and notes by step', () => {
  const r = v13Report({ checks: { 'v13-01': true }, values: { 'v13-path': 'built', 'v13-foot': 'right', 'note-08': 'right LED lit', 'notes-general': 'ok' } });
  assert.match(r, /^MC8 plan v13 loading: 1 \/ 10 steps ticked\n/);
  assert.match(r, /\[x\]  1 /);
  assert.match(r, /B\. Lost \+ Found: port, cables, channel \(0\/3\)/);
  assert.match(r, /= The right one \(swapped\) \[right\]/);
  assert.match(r, /note: right LED lit/);
  assert.match(r, /General notes\n  ok\n$/);
});

test('the steps: port before cables before the learn before the checks, each naming its buttons by page and switch', () => {
  const all = v13Strings().join('\n');
  assert.doesNotMatch(all, /\b(button|switch|key) [I-X]\b/);
  for (const t of v13Strings()) {
    checkButtons(t, 'mc8-v13');
    for (const href of pathsIn(t)) checkLink(href, `mc8-v13: "${t.slice(0, 50)}"`);
  }
  assert.match(V13_WARNINGS.join(' '), /Bank 2 is exactly as on v12; the track-pick fix is not in this version/);
  assert.match(V13_WARNINGS.join(' '), new RegExp(`Teach the pedal channel ${LF_CHANNEL} \\(step 6\\) before you press any scene`));
  assert.match(V13_INTRO.join(' '), /bank 1, page 3, switch G \(LOST\+FOUND\).*bank 30, page 3, switch G \(LF CH14\)/);
  assert.match(blockText(step('v13-02').body), /Do not press that one yet/);
  assert.match(step('v13-04').title, /Omniport 4 = MIDI Out – Ring Active/);
  assert.match(blockText(step('v13-04').body), /Restart the MC8/);
  assert.match(blockText(step('v13-04').body), /The Hotone does nothing during the trial/);
  assert.match(blockText(step('v13-05').body), /POG3 LEFT out → Lost \+ Found IN · Lost \+ Found OUT → Tensor in/);
  assert.match(blockText(step('v13-05').body), /CS11 output 2/);
  assert.match(blockText(step('v13-06').body), /bank 30, page 3, switch G \(LF CH14\)/);
  assert.match(blockText(step('v13-06').body), /\*\*let go\*\* of both/);
  assert.deepEqual(V13_SECTIONS[2].steps.map((s) => s.title), ['Does Ring Active work?', 'Which CC is which footswitch?', 'Does a recipe override the panel?', 'Do the holds stay on?']);
  assert.match(blockText(step('v13-08').body), /page 2, switch A \(LEFT ON\)/);
  assert.match(blockText(V13_ROLLBACK.after), /Omniport 4 → \*\*Expression\*\*/);
  assert.ok(blockText(V13_ROLLBACK.mc8).length > 0);
});

test('the page is wired like /mc8/v12 and linked from home, /mc8, /backups, the gear pages and the trial page', () => {
  const page = readPage('mc8/v13.astro');
  assert.match(page, /list="mc8-v13"/);
  assert.match(page, /connectChecks\('mc8-v13'/);
  assert.match(page, /connectFormValues\('mc8-v13'/);
  assert.match(page, /<WhatLeft /);
  assert.match(page, /\{MC8_PAGES_LINE\}/);
  assert.match(page, /npm run mc8:v13/);
  assert.match(page, /id="after"/);
  for (const f of ['index.astro', 'mc8/index.astro', 'backups.astro', 'gear/[id].astro', 'mc8/v12.astro']) assert.match(readPage(f), /V13_PAGE|\/mc8\/v13/, f);
  assert.match(readPage('gear/lost-found/trial.astro'), /href=\{TRIAL_LOAD\}/);
  assert.match(readPage('../components/LostFound.astro'), /href=\{TRIAL_LOAD\}/);
  assert.equal(TRIAL_PAGE, '/gear/lost-found/trial');
  // The v12 page now says it is superseded, and speaks of its own version.
  const v12 = readPage('mc8/v12.astro');
  assert.match(v12, /id="superseded"/);
  assert.match(v12, /<h1>Load MC8 plan \{V12\} and RC-505 memory 01<\/h1>/);
  assert.doesNotMatch(v12, /PLAN_VERSION/);
});
