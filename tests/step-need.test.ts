import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BANKS } from '../src/data/mc8.ts';
import { CAL_MEM02_ROWS, CAL_SECTION_NOW, CAL_STATUS, CAL_STEPS, CAL_TABLES, CAL_TICK_IDS, blockText, calNeedItems, calQuestions, calStatus, calStrings } from '../src/data/rc505-calibration.ts';
import { MEM_MC8_ROWS, MEM_STATUS, MEM_STEPS, MEM_TICK_IDS, memNeedItems } from '../src/data/rc505-memories.ts';
import { calReport } from '../src/lib/rc505-cal-report.ts';
import { memReport, memUnanswered } from '../src/lib/rc505-mem-report.ts';
import { itemDone, itemName, leftLine, needItemsData, progress, resolveNeed, type NeedItem } from '../src/lib/step-need.ts';
import { readPage } from './learn-links.ts';

// The state on 2026-11-15 (npm run rc505:cal / rc505:mem): sections 0–10 done, memories loaded and checked on screen.
const CAL_TICKED = new Set([...Array.from({ length: 31 }, (_, i) => `cal-${String(i + 1).padStart(2, '0')}`), ...CAL_TICK_IDS.filter((id) => /^cal-(trk|asg)-/.test(id))]);
const CAL_VALUES: Record<string, string> = { 's12-mc8': 'works', 's20-bank-sw': 'on' };
const MEM_TICKED = new Set(['mem-01', 'mem-02', 'mem-03', 'mem-04', 'mem-05', 'mem-06', 'mem-07', 'mem-08', 'mem-09', 'mem-10', 'mem-11', 'mem-12', 'mem-13', 'mem-19', 'mem-20']);
const MEM_VALUES: Record<string, string> = {
  'm01-written': 'no',
  'm08-prefs': 'changed',
  'm09-names': 'yes',
  'm10-assign8': 'yes',
  'm11-trk3': 'yes',
  'm12-tfx': 'yes',
  'm13-ifx': 'yes',
  'm19-elevel': '16',
  'm20-voice': 'yes',
  'm21-phones-monitor': 'off',
  'm22-trk2': 'not-sure',
};
const ids = (l: NeedItem[]) => l.map((it) => it.id);

test('the decisions of 2026-11-15, step by step (every step and id kept)', () => {
  const need = (id: string) => calStatus(id).need;
  assert.deepEqual(['cal-32', 'cal-33'].map(need), ['not-needed', 'not-needed']);
  assert.deepEqual(['cal-34', 'cal-35', 'cal-36', 'cal-37', 'cal-40', 'cal-41'].map(need), Array(6).fill('needed'));
  assert.deepEqual(['cal-38', 'cal-39'].map(need), ['optional', 'optional']);
  // After the MC8 test: 42 is covered by the power-off on /mc8/v12, and the fallback is not needed (127 and 0 gave tracks 1 and 5).
  assert.deepEqual(['cal-42', 'cal-43', 'cal-44', 'cal-45'].map(need), Array(4).fill('not-needed'));
  for (const id of ['cal-43', 'cal-44', 'cal-45']) {
    assert.equal(CAL_STATUS[id].when, undefined, id);
    assert.match(CAL_STATUS[id].why!, /track 1 for 127 and track 5 for 0.*\/mc8\/v12/, id);
  }
  assert.match(CAL_STATUS['cal-42'].why!, /\/mc8\/v12/);
  assert.equal(MEM_STATUS['mem-14'].need, 'not-needed');
  assert.match(MEM_STATUS['mem-14'].why!, /calibration section 12/);
  for (const id of ['mem-15', 'mem-16', 'mem-17', 'mem-18']) assert.equal(MEM_STATUS[id].need, 'optional', id);
  for (const id of ['mem-21', 'mem-22']) assert.equal(MEM_STATUS[id].need, 'needed', id);
  // Every status names a real step; every non-needed or revised one says why and when.
  for (const [id, s] of Object.entries(CAL_STATUS)) {
    assert.ok(CAL_STEPS.some((st) => st.id === id), id);
    if (s.need !== 'needed' || s.now) assert.ok(s.why && s.date === '2026-11-15', id);
  }
  for (const [id, s] of Object.entries(MEM_STATUS)) {
    assert.ok(MEM_STEPS.some((st) => st.id === id), id);
    if (s.need !== 'needed') assert.ok(s.why && s.date === '2026-11-15', id);
  }
  assert.equal(calNeedItems().length, CAL_TICK_IDS.length);
  assert.deepEqual(ids(calNeedItems()), CAL_TICK_IDS);
  assert.deepEqual(ids(memNeedItems()), MEM_TICK_IDS);
});

test('revised steps keep their field ids; labels and order are an overlay', () => {
  for (const [id, s] of Object.entries(CAL_STATUS)) {
    const own = (CAL_STEPS.find((st) => st.id === id)!.fields ?? []).map((f) => f.id);
    for (const f of [...(s.fields ?? []), ...Object.keys(s.labels ?? {}), ...(s.doneWhen ?? [])]) assert.ok(own.includes(f), `${id}: ${f}`);
  }
  // Step 37 on track 2, both questions kept.
  assert.deepEqual(Object.keys(CAL_STATUS['cal-37'].labels!), ['s37-rec-current', 's37-cleared']);
  assert.match(CAL_STATUS['cal-37'].labels!['s37-cleared'], /track 2/);
  assert.match(blockText(CAL_STATUS['cal-37'].now), /make \*\*track 2\*\* current/);
  // Step 41: N only, TOGGLE first (memory 02 loads track FX A with SW MODE TOGGLE); O stays under the original.
  assert.deepEqual(CAL_STATUS['cal-41'].fields, ['s41-n-toggle', 's41-n-moment']);
  assert.match(blockText(CAL_STATUS['cal-41'].now), /SW MODE \*\*TOGGLE\*\*/);
  assert.match(blockText(CAL_STATUS['cal-41'].now), /Skip \*\*page 2, switch G \(RHYTHM\)\*\*/);
  // Step 34: load 02, no WRITE; 35 skips C; 42 leaves 02 unwritten; 44 runs in 02.
  assert.match(blockText(CAL_STATUS['cal-34'].now), /memory \*\*02\*\*.*do \*\*not\*\* WRITE/);
  assert.match(blockText(CAL_STATUS['cal-35'].now), /Skip \*\*page 1, switch C \(TRK3\)\*\*/);
  assert.match(blockText(CAL_STATUS['cal-42'].now), /Never WRITE in memory 02/);
  assert.match(blockText(CAL_STATUS['cal-44'].now), /In memory \*\*02\*\*/);
  for (const s of Object.values(CAL_STATUS)) assert.doesNotMatch(blockText(s.now ?? []), /\b97\b/);
  assert.match(CAL_SECTION_NOW['sec-12'].where!, /memory 02/);
  // The overlay text is searchable with the rest, and still never points at the desktop PC.
  const all = calStrings().join('\n');
  assert.ok(all.includes(CAL_STATUS['cal-41'].why!));
  assert.doesNotMatch(all, /C:\\/);
});

test('the memory 02 bank 2 table agrees with the MC8 plan and with the memories page', () => {
  // By plan key (CAL_MEM02_ROWS): the same buttons and CCs as the source table, and what the plan sends.
  const t = CAL_MEM02_ROWS;
  const old = CAL_TABLES['mc8-bank2'];
  assert.deepEqual(t.map((r) => r.slice(0, 2)), old.rows.map((r) => r.slice(0, 2)), 'same buttons and CCs as the source table');
  const bank = BANKS.find((b) => b.n === 2)!;
  for (const [button, cc] of t) {
    // H sent CC 8 on plan v11; since v12 it is the MC8 tap (the track picks are page 3).
    if (button === 'A-E' || button === 'EX-P' || button === 'H') continue;
    assert.equal(bank.presets.find((p) => p.key === button)?.msgs.find((m) => m.device === 'rc505' && m.action === 'Press')?.n, Number(cc), button);
  }
  // As shown: page and switch, then the name on the MC8 screen; never the plan key of page 2.
  const shown = CAL_TABLES['mc8-bank2-mem02'];
  assert.deepEqual(shown.head, ['Page, switch', 'Name on the MC8', 'CC', 'What it does in memory 02']);
  assert.deepEqual(shown.rows.map((r) => r[0]), ['p1 A–E', 'p1 F', 'p1 G', 'p1 H', 'p2 A', 'p2 B', 'p2 C', 'p2 D', 'p2 E', 'p2 F', 'p2 G', 'EX-P pedal']);
  assert.deepEqual(shown.rows.slice(3, 11).map((r) => r[1]), ['TAP', 'CLEAR', 'PLAY/STOP', 'MARK', 'BACK', 'REVERSE', 'FX HOLD', 'RHYTHM']);
  for (const [i, [button]] of t.entries()) {
    if (button.length === 1) assert.equal(shown.rows[i][1], bank.presets.find((p) => p.key === button)!.name, button);
    assert.deepEqual(shown.rows[i].slice(2), t[i].slice(1));
  }
  // H–N name the same targets as the memories page's table; O is the rhythm, not IN FX A.
  for (const r of MEM_MC8_ROWS.filter((x) => x.key !== 'O' && t.some((y) => y[0] === x.key))) {
    const target = r.now.match(/\*\*(?:CUR\.TRK )?([A-Z. /]+?)\*\*/)![1];
    assert.ok(t.find((x) => x[0] === r.key)![2].includes(target), `${r.key}: ${target}`);
  }
  assert.match(t.find((x) => x[0] === 'O')![2], /^RHYTHM ST\/STP/);
  assert.match(t.find((x) => x[0] === 'N')![2], /BEAT REPEAT, off at load, SW MODE TOGGLE/);
  assert.match(t.find((x) => x[0] === 'I')![2], /clears the current track/);
});

test('what is left on 2026-11-15: before the MC8 test calibration 34–37, 40–41; after it nothing; nothing on the memories page', () => {
  const cal = progress(calNeedItems(), (id) => CAL_TICKED.has(id), (f) => CAL_VALUES[f]);
  assert.deepEqual(ids(cal.left), ['cal-34', 'cal-35', 'cal-36', 'cal-37', 'cal-40', 'cal-41']);
  assert.equal(leftLine(cal), '6 steps left, about 13 minutes.');
  assert.deepEqual(ids(cal.optional), ['cal-38', 'cal-39']);
  assert.deepEqual(ids(cal.notNeeded), ['cal-32', 'cal-33', 'cal-42', 'cal-43', 'cal-44', 'cal-45']);
  assert.equal(cal.ticked, 44);
  assert.deepEqual(cal.sections['sec-11'], { needed: 0, left: 0 });
  assert.deepEqual(cal.sections['sec-12'], { needed: 6, left: 6 });
  assert.equal(itemName(cal.left[0]), '34 Load memory 02 (no WRITE)');

  // As the MC8 test left it (npm run rc505:cal): 34–40 ticked, 41 answered but not ticked. Nothing is left, whatever step 36 said.
  const after = new Set([...CAL_TICKED, 'cal-34', 'cal-35', 'cal-36', 'cal-37', 'cal-38', 'cal-39', 'cal-40']);
  const answers: Record<string, string> = { ...CAL_VALUES, 's36-num': 'other', 's37-rec-current': 'yes', 's37-cleared': 'yes', 's40-reverse': 'edge', 's41-n-toggle': 'held', 's41-n-moment': 'held' };
  const done = progress(calNeedItems(), (id) => after.has(id), (f) => answers[f]);
  assert.equal(leftLine(done), 'Nothing needed is left.');
  assert.ok(itemDone(calNeedItems().find((x) => x.id === 'cal-41')!, (id) => after.has(id), (f) => answers[f]));
  assert.deepEqual(calQuestions((f) => ({ 's36-num': '5-then-1' })[f]), ['s36-num', 's37-rec-current', 's37-cleared', 's40-reverse', 's41-n-moment', 's41-n-toggle']);

  const mem = progress(memNeedItems(), (id) => MEM_TICKED.has(id), (f) => MEM_VALUES[f]);
  assert.deepEqual(ids(mem.left), []);
  assert.equal(leftLine(mem), 'Nothing needed is left.');
  assert.deepEqual(ids(mem.optional), ['mem-15', 'mem-16', 'mem-17', 'mem-18']);
  assert.deepEqual(ids(mem.notNeeded), ['mem-14']);
  // 21 and 22 were answered, not ticked: they count as done.
  const it = (id: string) => memNeedItems().find((x) => x.id === id)!;
  assert.ok(itemDone(it('mem-21'), (id) => MEM_TICKED.has(id), (f) => MEM_VALUES[f]));
  assert.ok(!itemDone(it('mem-21'), () => false, () => undefined));
  assert.deepEqual(memUnanswered(MEM_VALUES, Object.fromEntries([...MEM_TICKED].map((id) => [id, true]))), []);
});

test('resolveNeed and leftLine', () => {
  const c = { need: 'conditional' as const, when: { field: 'x', not: 'ok', label: 'only if' } };
  assert.equal(resolveNeed(c, () => undefined), 'not-needed');
  assert.equal(resolveNeed(c, () => ''), 'not-needed');
  assert.equal(resolveNeed(c, () => 'ok'), 'not-needed');
  assert.equal(resolveNeed(c, () => 'other'), 'needed');
  assert.equal(resolveNeed({ need: 'optional' }, () => 'x'), 'optional');
  const one: NeedItem = { id: 'a', n: 1, title: 'A', sec: 's', status: { need: 'needed', minutes: 1 } };
  assert.equal(leftLine(progress([one], () => false, () => undefined)), '1 step left, about 1 minute.');
  assert.equal(leftLine(progress([one], () => true, () => undefined)), 'Nothing needed is left.');
  // The browser copy carries no long text.
  assert.deepEqual(Object.keys(needItemsData(calNeedItems())[0].status).sort(), ['doneWhen', 'minutes', 'need', 'title', 'when']);
});

test('the read scripts report needed-left apart from the raw tick count', () => {
  const cal = calReport({ checks: Object.fromEntries([...CAL_TICKED].map((id) => [id, true])), values: CAL_VALUES, files: [] });
  assert.match(cal, /^RC-505 calibration pass: 31 \/ 45 steps ticked, 13 \/ 13 table rows ticked\nStill needed: 6 steps left, about 13 minutes\.\n  - 34 Load memory 02 \(no WRITE\)\n/);
  assert.match(cal, /Optional \(not counted\): 38 PLY\/STP: page 2, switch B \(PLAY\/STOP\) · 39 MARK: page 2, switch C \(MARK\) and page 2, switch D \(BACK\)/);
  assert.match(cal, /Not needed now: 32 PREFERENCE back to SYSTEM · 33 Load memory 01 and check the system settings · 42 Leave memory 02 without writing · 43 /);
  assert.match(cal, /\[ \] 32  PREFERENCE back to SYSTEM  \(not needed\)/);
  assert.match(cal, /\[ \] 38  PLY\/STP \(button J\)  \(optional: now “PLY\/STP: page 2, switch B \(PLAY\/STOP\)”\)/);
  assert.match(cal, /\[ \] 43  Make nine test presets on the MC8  \(not needed\)/);
  assert.match(cal, /\[ \] 41  FX behaviour \(buttons N and O\)  \(revised: now “FX behaviour: page 2, switch F \(FX HOLD\)”\)/);

  const mem = memReport({ checks: Object.fromEntries([...MEM_TICKED].map((id) => [id, true])), values: MEM_VALUES, files: [] });
  assert.match(mem, /^RC-505 memories 02–06: 15 \/ 22 steps ticked\nStill needed: Nothing needed is left\.\nOptional \(not counted\): 15 /);
  assert.match(mem, /\[ \] 14  Sound check 02 TEMPLATE  \(not needed\)/);
  assert.match(mem, /\[ \] 21  Output routing: PHONES MONITOR  \(answered, counts as done\)/);
});

test('both pages show "What is left" at the top and recount in the browser', () => {
  for (const f of ['gear/rc505/calibration.astro', 'gear/rc505/memories.astro']) {
    const page = readPage(f);
    assert.match(page, /<WhatLeft items=\{items\} checks=\{checks\} values=\{values\}/, f);
    assert.ok(page.indexOf('<WhatLeft') < page.indexOf('<nav class="filters'), `${f}: the box is above the sections`);
    assert.match(page, /renderNeed\(need\.items, need\.rawLabel/, f);
    assert.match(page, /id="left-count"/, f);
    assert.match(page, /data-need=\{ss\.need\}/, f);
    assert.match(page, /Show the step anyway/, f);
  }
  const cal = readPage('gear/rc505/calibration.astro');
  assert.match(cal, /'Original step'/);
  assert.match(cal, /calQuestions\(\(f\) => answers\.get\(f\)\)/);
  const box = readPage('../components/WhatLeft.astro');
  assert.match(box, /id="what-left"/);
  assert.match(box, /id="need-data"/);
  const home = readPage('index.astro');
  assert.match(home, /progress\(memNeedItems\(\)/);
  assert.match(home, /progress\(calNeedItems\(\)/);
  assert.match(home, /Now: RC-505 MC8 test \(memory 02\)/);
  // Once both RC-505 pages have nothing left, the home page points at loading the current plan (v13, with the Lost + Found trial setup);
  // the v12 page (RC-505 memory 01 and its checks) stays linked beside it with what is left there.
  assert.match(home, /progress\(v12NeedItems\(\)/);
  assert.match(home, /progress\(v13NeedItems\(\)/);
  assert.match(home, /href=\{`\$\{V13_PAGE\}#what-left`\}><strong>Now: load MC8 plan \{PLAN_VERSION\} and set up the Lost \+ Found trial/);
  assert.match(home, /href=\{`\$\{V12_PAGE\}#what-left`\}>v12 page<\/a>/);
});
