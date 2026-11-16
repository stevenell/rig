import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BACKUPS } from '../src/data/backups.ts';
import { gearById } from '../src/data/gear.ts';
import { BANKS, PLAN_VERSION } from '../src/data/mc8.ts';
import { BUILD_BANKS } from '../src/data/mc8-build.ts';
import { LAB_NAMES, LAB_PEDALS, LAB_PLAN_BANKS, isGearId, isLabBank, labBank } from '../src/data/mc8-lab.ts';
import {
  LAB_CLOCK,
  LAB_KEYS,
  LAB_LIMITS,
  decodeLabNote,
  endedOnText,
  groupLabNotes,
  labNotesMarkdown,
  labRef,
  localDay,
  mentionsGear,
  nextVersion,
  normalizeCombo,
  openCounts,
  pageOfKey,
  pageRows,
  parseEndedOnText,
  parseLabEdit,
  parseLabNote,
  parseLabRef,
  parseLabStatus,
  readEndedOn,
  type LabNote,
  type LabNoteFields,
} from '../src/lib/lab-notes.ts';
import { LIMITS, PRO_LIMITS } from '../src/lib/mc8-export.ts';
import { readPage } from './learn-links.ts';

const OPTS = { planVersion: PLAN_VERSION, isGear: isGearId };
const parse = (raw: Record<string, unknown>) => parseLabNote(raw, OPTS);
const ok = (raw: Record<string, unknown>): LabNoteFields => {
  const r = parse(raw);
  assert.ok(r.ok, r.ok ? '' : r.error);
  return r.value;
};
const err = (raw: Record<string, unknown>): string => {
  const r = parse(raw);
  assert.ok(!r.ok, `expected an error for ${JSON.stringify(raw)}`);
  return r.error;
};

let seq = 0;
const note = (o: Partial<LabNote>): LabNote => ({
  id: `n${++seq}`,
  ref: o.bank != null ? labRef(o.bank, o.key) : 'exp:ambient/1',
  bank: null,
  key: null,
  gear: '',
  combo: o.key ?? '',
  verdict: '',
  rating: null,
  body: '',
  ended_on: {},
  status: 'open',
  plan_seen: 'v11',
  applied_in: '',
  recording_id: null,
  created_at: `2026-11-11T10:00:${String(seq).padStart(2, '0')}.000Z`,
  updated_at: '2026-11-11T10:00:00.000Z',
  ...o,
});

// ───────────────────────────── plan version ─────────────────────────────

test('PLAN_VERSION is the plan file the backups manifest marks current', () => {
  assert.match(PLAN_VERSION, /^v\d+$/);
  const current = BACKUPS.filter((b) => /\(current\)/.test(b.name) && b.restore === 'mc8-plan');
  assert.deepEqual(current.map((b) => b.id), [`mc8-plan-${PLAN_VERSION}`]);
  assert.equal(current[0].file, `MC8_All_Banks_Plan_${PLAN_VERSION}.json`);
  const versions = BACKUPS.flatMap((b) => /^mc8-plan-v(\d+)$/.exec(b.id)?.[1] ?? []).map(Number);
  assert.equal(Math.max(...versions), Number(PLAN_VERSION.slice(1)), 'no newer plan file in the manifest');
  assert.equal(nextVersion(PLAN_VERSION), `v${Number(PLAN_VERSION.slice(1)) + 1}`);
});

test('/mc8 names the current plan from PLAN_VERSION, not a typed version', () => {
  const page = readPage('mc8/index.astro');
  assert.match(page, /Current plan: <strong>\{PLAN_VERSION\}<\/strong>/);
  assert.doesNotMatch(page, /Current plan: <strong>v\d+/);
});

test('MC8 gear text states the limits the plan really uses', () => {
  const role = gearById('mc8')!.role;
  const all = [...BANKS, ...BUILD_BANKS];
  const maxMsgs = Math.max(...all.flatMap((b) => b.presets.map((p) => p.msgs.length)));
  const maxBank = Math.max(...all.flatMap((b) => (typeof b.n === 'number' ? [b.n] : [])));
  const lastKey = all.flatMap((b) => b.presets.map((p) => p.key)).sort().at(-1);
  assert.ok(role.includes(`${PRO_LIMITS.presets} presets and ${PRO_LIMITS.msgs} messages per preset`), role);
  assert.ok(role.includes(`up to ${maxMsgs} messages in a preset`), `${maxMsgs} messages`);
  assert.ok(role.includes(`banks up to ${maxBank}`), `bank ${maxBank}`);
  assert.equal(lastKey, 'X');
  assert.ok(role.includes('all three pages of eight switches (24 presets per bank)'));
  assert.ok(maxMsgs > LIMITS.msgs && maxMsgs <= PRO_LIMITS.msgs, 'over the plain MC8 limit, within the Pro limit');
  assert.ok(role.includes(`${LIMITS.presets} presets and ${LIMITS.msgs} messages`), 'plain MC8 limits');
  assert.doesNotMatch(role, /≤ 16 messages|also reads on a plain MC8/);
});

// ───────────────────────────── validation ─────────────────────────────

test('a quick entry from the bank page: key, combo, verdict, defaults', () => {
  const n = ok({ bank: '1', key: 'F', combo: 'F R A C', verdict: 'change', rating: '4', body: '  hold too loud  ', ended_on: '{}', gear: '' });
  assert.deepEqual(n, {
    ref: 'mc8:1F',
    bank: 1,
    key: 'F',
    gear: '',
    combo: 'A C F R',
    verdict: 'change',
    rating: 4,
    body: 'hold too loud',
    ended_on: {},
    status: 'open',
    applied_in: '',
    plan_seen: PLAN_VERSION,
    recording_id: null,
  });
  // The main key is always in the combo; a single key is its own combo.
  assert.equal(ok({ bank: 1, key: 'f', combo: 'a c', verdict: 'keep' }).combo, 'A C F');
  assert.equal(ok({ bank: 1, key: 'F', verdict: 'keep' }).combo, 'F');
});

test('a bank-level note has no key and ref mc8:<bank>; works for any bank 1–128', () => {
  const n = ok({ bank: '41', body: 'page 2 is too crowded' });
  assert.deepEqual([n.ref, n.bank, n.key, n.combo], ['mc8:41', 41, null, '']);
  assert.equal(ok({ bank: 128, verdict: 'keep' }).ref, 'mc8:128');
  for (const bank of ['0', '129', '1.5', '-1', 'x', '1000']) assert.match(err({ bank, verdict: 'keep' }), /Bank must be 1–128/);
});

test('refs: mc8 refs fill bank and key, gear and exp refs need no bank', () => {
  assert.deepEqual(((n) => [n.bank, n.key, n.ref])(ok({ ref: 'mc8:41F', verdict: 'drop' })), [41, 'F', 'mc8:41F']);
  assert.deepEqual(((n) => [n.bank, n.key])(ok({ ref: 'mc8:41', verdict: 'drop' })), [41, null]);
  assert.equal(ok({ gear: 'moho', body: 'fuzz zone starts at 9' }).ref, 'gear:moho');
  assert.equal(ok({ ref: 'gear:tensor', verdict: 'keep' }).ref, 'gear:tensor');
  assert.equal(ok({ ref: 'exp:ambient/3', rating: 5 }).ref, 'exp:ambient/3');
  assert.match(err({ ref: 'mc8:1F', bank: 2, verdict: 'keep' }), /does not match/);
  assert.match(err({ ref: 'mc8:999', verdict: 'keep' }), /mc8:41/);
  assert.match(err({ ref: 'gear:not-a-pedal', verdict: 'keep' }), /No gear/);
  assert.match(err({ ref: 'general', verdict: 'keep' }), /needs a bank/);
  assert.match(err({ verdict: 'keep' }), /needs a bank/);
  assert.match(err({ key: 'A', ref: 'exp:a/1', verdict: 'keep' }), /key needs a bank/);
  assert.match(err({ combo: 'A B', ref: 'exp:a/1', verdict: 'keep' }), /combo needs a bank/);
});

test('enums and ranges: verdict, status, rating, key, combo', () => {
  for (const verdict of ['keep', 'change', 'drop', 'KEEP']) assert.equal(ok({ bank: 1, verdict }).verdict, verdict.toLowerCase());
  assert.match(err({ bank: 1, verdict: 'maybe' }), /Verdict must be one of keep, change, drop/);
  for (const rating of ['1', '5', 3]) assert.equal(ok({ bank: 1, rating }).rating, Number(rating));
  for (const rating of ['0', '6', '2.5', 'x', '-1', '11']) assert.match(err({ bank: 1, rating }), /Rating must be 1–5/);
  assert.match(err({ bank: 1, key: 'Y', verdict: 'keep' }), /A–X/);
  assert.match(err({ bank: 1, key: 'AB', verdict: 'keep' }), /A–X/);
  assert.match(err({ bank: 1, combo: 'A Z', verdict: 'keep' }), /Keys on must be written by page and switch/);
  assert.match(err({ bank: 1, combo: 'AB', verdict: 'keep' }), /Keys on/);
  assert.match(err({ bank: 1, combo: 'p4 A', verdict: 'keep' }), /Keys on/);
  // Typed by page and switch, stored as plan keys (nothing in the stored rows changes).
  assert.equal(ok({ bank: 1, combo: 'p1 A, p1 C, p3 B, p2 A', verdict: 'keep' }).combo, 'A C I R');
  assert.equal(ok({ bank: 1, combo: 'A C R', verdict: 'keep' }).combo, 'A C R');
  assert.match(err({ bank: 1, verdict: 'keep', status: 'done' }), /Status must be one of open, applied, wontfix/);
  assert.match(err({ bank: 1, verdict: 'keep', gear: 'nope' }), /No gear/);
  assert.match(err({ bank: 1, verdict: 'keep', plan_seen: 'eleven' }), /Plan version/);
  assert.equal(ok({ bank: 1, verdict: 'keep', plan_seen: 'V12' }).plan_seen, 'v12');
  assert.equal(ok({ bank: 1, verdict: 'keep', plan_seen: '' }).plan_seen, '');
  assert.match(err({ bank: 1, verdict: 'keep', recording_id: 'a b' }), /Recording id/);
});

test('an empty note is refused; any one of verdict, rating, text or a knob value is enough', () => {
  assert.match(err({ bank: 1, key: 'A', combo: 'A B' }), /Nothing to save/);
  assert.match(err({ bank: 1, body: '   ', ended_on: '{}' }), /Nothing to save/);
  for (const one of [{ verdict: 'keep' }, { rating: '2' }, { body: 'x' }, { ended_on: { 'moho.fuzz': 'noon' } }]) ok({ bank: 1, ...one });
});

test('ended_on: a JSON object of pedal.knob → value, with size limits', () => {
  const n = ok({ bank: 1, ended_on: '{"moho.fuzz":"10 o\'clock"," acs1.gate ":7.3}' });
  assert.deepEqual(n.ended_on, { 'moho.fuzz': "10 o'clock", 'acs1.gate': '7.3' });
  assert.deepEqual(ok({ bank: 1, verdict: 'keep', ended_on: '' }).ended_on, {});
  assert.deepEqual(ok({ bank: 1, verdict: 'keep' }).ended_on, {});
  assert.match(err({ bank: 1, ended_on: '{nope' }), /not valid JSON/);
  for (const bad of ['[]', '"x"', '3', '[{"moho.fuzz":"1"}]']) assert.match(err({ bank: 1, ended_on: bad }), /must be a JSON object/);
  assert.match(err({ bank: 1, ended_on: { fuzz: 'noon' } }), /pedal\.knob/);
  assert.match(err({ bank: 1, ended_on: { 'moho.': 'noon' } }), /pedal\.knob/);
  assert.match(err({ bank: 1, ended_on: { 'bigmuff.sustain': 'noon' } }), /no gear with id "bigmuff"/);
  assert.match(err({ bank: 1, ended_on: { 'moho.fuzz': '' } }), /needs a value/);
  assert.match(err({ bank: 1, ended_on: { 'moho.fuzz': { hour: 10 } } }), /text value/);
  assert.match(err({ bank: 1, ended_on: { 'moho.fuzz': 'x'.repeat(LAB_LIMITS.endedValue + 1) } }), /needs a value/);
  assert.match(err({ bank: 1, ended_on: { [`moho.${'k'.repeat(LAB_LIMITS.endedKnob + 1)}`]: 'noon' } }), /pedal\.knob/);
  const many = Object.fromEntries(Array.from({ length: LAB_LIMITS.endedOn + 1 }, (_, i) => [`moho.k${i}`, 'noon']));
  assert.match(err({ bank: 1, ended_on: many }), /at most/);
  ok({ bank: 1, ended_on: Object.fromEntries(Object.entries(many).slice(1)) });
});

test('text over the limit is an error, not a silent cut', () => {
  ok({ bank: 1, body: 'x'.repeat(LAB_LIMITS.body) });
  assert.match(err({ bank: 1, body: 'x'.repeat(LAB_LIMITS.body + 1) }), /over 4000/);
});

test('status: applied needs a version, other statuses clear it', () => {
  assert.deepEqual(parseLabStatus('applied', 'V13'), { ok: true, value: { status: 'applied', applied_in: 'v13' } });
  assert.deepEqual(parseLabStatus('wontfix', 'v13'), { ok: true, value: { status: 'wontfix', applied_in: '' } });
  assert.deepEqual(parseLabStatus('open', 'v13'), { ok: true, value: { status: 'open', applied_in: '' } });
  for (const v of ['', '13', 'soon', 'v']) assert.equal(parseLabStatus('applied', v).ok, false, v);
  assert.equal(parseLabStatus('closed', '').ok, false);
  assert.match(err({ bank: 1, verdict: 'keep', status: 'applied' }), /plan version/);
  assert.equal(ok({ bank: 1, verdict: 'keep', status: 'applied', applied_in: 'v12' }).applied_in, 'v12');
});

test('an edit lays the posted fields over the stored note; bank, key, ref and plan_seen stay', () => {
  const stored = ok({ bank: 1, key: 'F', combo: 'A F', verdict: 'change', rating: 4, body: 'too loud', ended_on: { 'moho.fuzz': 'noon' }, plan_seen: 'v10' });
  const r = parseLabEdit(stored, { verdict: 'keep', rating: '', body: 'fine now', bank: '9', key: 'A', ref: 'mc8:9A', plan_seen: 'v99' }, OPTS);
  assert.ok(r.ok);
  assert.deepEqual(
    [r.value.ref, r.value.bank, r.value.key, r.value.plan_seen, r.value.verdict, r.value.rating, r.value.body, r.value.combo],
    ['mc8:1F', 1, 'F', 'v10', 'keep', null, 'fine now', 'A F'],
  );
  assert.deepEqual(r.value.ended_on, { 'moho.fuzz': 'noon' });
  const applied = parseLabEdit(stored, { status: 'applied', applied_in: 'v12' }, OPTS);
  assert.ok(applied.ok && applied.value.status === 'applied' && applied.value.applied_in === 'v12');
  assert.equal(parseLabEdit(stored, { status: 'applied' }, OPTS).ok, false);
  assert.equal(parseLabEdit(stored, { verdict: '', rating: '', body: '', ended_on: {} }, OPTS).ok, false, 'cannot empty a note');
  assert.equal(parseLabEdit(stored, { rating: '9' }, OPTS).ok, false);
});

test('ended-on text for the edit form round-trips', () => {
  const e = { 'moho.fuzz': "10 o'clock", 'acs1.gate': '7.3', 'pog3.+1 oct': 'max' };
  assert.equal(endedOnText(e), "moho.fuzz = 10 o'clock; acs1.gate = 7.3; pog3.+1 oct = max");
  assert.deepEqual(parseEndedOnText(endedOnText(e)), { ok: true, value: e });
  assert.deepEqual(parseEndedOnText(endedOnText(e, '\n')), { ok: true, value: e });
  assert.deepEqual(parseEndedOnText('  \n'), { ok: true, value: {} });
  for (const bad of ['moho fuzz at noon', 'fuzz = noon', '= noon', '__proto__ = x']) assert.equal(parseEndedOnText(bad).ok, false, bad);
  assert.deepEqual(readEndedOn('{"a.b":1}'), { 'a.b': '1' });
  for (const bad of ['', 'x', '[]', 'null', '3']) assert.deepEqual(readEndedOn(bad), {});
  assert.deepEqual(decodeLabNote({ id: 'a', ended_on: '{"moho.fuzz":"noon"}' }).ended_on, { 'moho.fuzz': 'noon' });
});

// ───────────────────────────── helpers ─────────────────────────────

test('refs, combos, pages: the MC8 layout is E–H over A–D, three pages of 8', () => {
  assert.equal(labRef(41, 'F'), 'mc8:41F');
  assert.equal(labRef(41), 'mc8:41');
  assert.deepEqual(parseLabRef('mc8:41F'), { bank: 41, key: 'F' });
  assert.deepEqual(parseLabRef('mc8:1'), { bank: 1, key: null });
  for (const bad of ['mc8:0', 'mc8:129', 'mc8:1Y', 'mc8:', 'gear:moho', 'mc8:1f']) assert.equal(parseLabRef(bad), null, bad);
  assert.equal(normalizeCombo('f, a  C a'), 'A C F');
  assert.equal(normalizeCombo(''), '');
  assert.equal(normalizeCombo('A 1'), null);
  assert.deepEqual(pageRows(0), [['E', 'F', 'G', 'H'], ['A', 'B', 'C', 'D']]);
  assert.deepEqual(pageRows(1), [['M', 'N', 'O', 'P'], ['I', 'J', 'K', 'L']]);
  assert.deepEqual(pageRows(2), [['U', 'V', 'W', 'X'], ['Q', 'R', 'S', 'T']]);
  assert.equal([0, 1, 2].flatMap((p) => pageRows(p).flat()).sort().join(''), LAB_KEYS);
  assert.deepEqual(['A', 'H', 'I', 'P', 'Q', 'X'].map(pageOfKey), [0, 0, 1, 1, 2, 2]);
  assert.equal(LAB_KEYS.length, PRO_LIMITS.presets);
  assert.deepEqual([LAB_CLOCK[0], LAB_CLOCK[5], LAB_CLOCK.at(-1), LAB_CLOCK.length], ["7 o'clock", 'noon', "5 o'clock", 11]);
});

test('grouping: bank, then key (whole bank first), oldest first; no-bank notes last', () => {
  const notes = [
    note({ bank: 31, key: 'B', body: 'b1' }),
    note({ bank: 1, key: 'F', body: 'f1' }),
    note({ ref: 'gear:moho', gear: 'moho', body: 'g1' }),
    note({ bank: 1, body: 'bank1' }),
    note({ bank: 1, key: 'A', body: 'a1' }),
    note({ bank: 1, key: 'F', body: 'f2' }),
    note({ ref: 'exp:ambient/2', body: 'e1' }),
  ];
  const g = groupLabNotes([...notes].reverse());
  assert.deepEqual(g.map((x) => [x.bank, x.count]), [[1, 4], [31, 1], [null, 2]]);
  assert.deepEqual(g[0].keys.map((k) => [k.key, k.notes.map((n) => n.body)]), [['', ['bank1']], ['A', ['a1']], ['F', ['f1', 'f2']]]);
  assert.deepEqual(g[2].keys.map((k) => k.key), ['exp:ambient/2', 'gear:moho']);
  assert.deepEqual(groupLabNotes([]), []);
});

test('open counts per bank and per preset ignore closed and bank-less notes', () => {
  const m = openCounts([
    note({ bank: 1, key: 'F' }),
    note({ bank: 1, key: 'F' }),
    note({ bank: 1 }),
    note({ bank: 1, key: 'A', status: 'applied', applied_in: 'v12' }),
    note({ bank: 31, key: 'B', status: 'wontfix' }),
    note({ ref: 'gear:moho' }),
  ]);
  assert.deepEqual([...m.entries()].sort(), [['1', 3], ['1F', 2]]);
});

test('gear match: the gear field, a gear ref, or an ended-on value for that pedal', () => {
  assert.ok(mentionsGear(note({ bank: 1, gear: 'moho' }), 'moho'));
  assert.ok(mentionsGear(note({ ref: 'gear:moho' }), 'moho'));
  assert.ok(mentionsGear(note({ bank: 1, ended_on: { 'moho.fuzz': 'noon', 'acs1.gate': '7.3' } }), 'acs1'));
  assert.ok(!mentionsGear(note({ bank: 1, ended_on: { 'moho.fuzz': 'noon' } }), 'mo'));
  assert.ok(!mentionsGear(note({ bank: 1, gear: 'ridge', body: 'moho' }), 'moho'));
});

test('Markdown export: compact, grouped, with preset names', () => {
  const notes = [
    note({ id: 'aaa', bank: 1, key: 'F', combo: 'A C F R', verdict: 'change', rating: 4, body: 'Hold too loud.\n\n  Try the gate lower.  ', ended_on: { 'moho.fuzz': "10 o'clock", 'acs1.gate': '7.3' } }),
    note({ id: 'bbb', bank: 1, verdict: 'keep', body: 'Page 1 order works.' }),
    note({ id: 'ccc', bank: 41, key: 'B', verdict: 'drop', gear: 'tensor', status: 'applied', applied_in: 'v12' }),
    note({ id: 'ddd', ref: 'gear:moho', gear: 'moho', rating: 5, plan_seen: '' }),
  ];
  const md = labNotesMarkdown(notes, { names: LAB_NAMES });
  assert.equal(
    md,
    [
      '# MC8 lab notes: 3 open, 1 closed',
      '',
      '## Bank 1 HOME',
      '- **bank 1 (whole bank)** · keep · 2026-11-11 · plan v11',
      '  Page 1 order works.',
      '- **bank 1, page 1, switch F (AMBIENT)** · change · 4/5 · with p1 A, p1 C, p1 F, p3 B · 2026-11-11 · plan v11',
      '  Hold too loud.',
      '  Try the gate lower.',
      "  ended on: moho.fuzz = 10 o'clock; acs1.gate = 7.3",
      '',
      '## Bank 41',
      '- **bank 41, page 1, switch B** · drop · about tensor · 2026-11-11 · plan v11 · applied in v12',
      '',
      '## No bank',
      '- **gear:moho** · 5/5 · about moho · 2026-11-11',
      '',
    ].join('\n'),
  );
  assert.match(labNotesMarkdown(notes, { ids: true }), /- \*\*bank 1, page 1, switch F\*\* · change .* · id aaa\n/);
  assert.equal(labNotesMarkdown([], { title: 'T' }), '# T\n\nNo notes.\n');
  // The day comes from the caller when given (the phone's or the laptop's own day).
  assert.match(labNotesMarkdown(notes.slice(1, 2), { day: (iso) => `day of ${iso.slice(11, 13)}h` }), / · keep · day of 10h · plan v11\n/);
  assert.match(localDay('2026-11-11T12:00:00.000Z'), /^2026-11-1[012]$/);
});

// ───────────────────────────── banks and pedals ─────────────────────────────

test('lab banks: plan banks carry their names, song banks the template, any other bank 24 blank keys', () => {
  const home = labBank(1);
  assert.deepEqual([home.kind, home.name, home.keys.length], ['plan', 'HOME', 24]);
  const b1 = BANKS.find((b) => b.n === 1)!;
  for (const p of b1.presets) assert.equal(home.keys.find((k) => k.key === p.key)!.name, p.name);
  assert.equal(LAB_NAMES.preset!(1, 'F'), b1.presets.find((p) => p.key === 'F')!.name);
  assert.deepEqual(home.pages, [0, 1, 2]);
  assert.deepEqual(labBank(2).pages, [0, 1, 2], 'LOOPER uses all three pages since v12');
  assert.deepEqual([labBank(10).kind, labBank(10).name, labBank(10).keys[0].name], ['song', 'SONG', 'INTRO']);
  // Banks 41–49 are for the lab banks to come: the page works before they are in the plan.
  for (const n of [40, 41, 49, 128]) {
    const b = labBank(n);
    assert.deepEqual([b.kind, b.name, b.pages, b.keys.every((k) => !k.name)], ['free', '', [0, 1, 2], true], `bank ${n}`);
    assert.equal(LAB_NAMES.bank!(n), undefined);
  }
  assert.deepEqual(LAB_PLAN_BANKS.map((b) => b.n), [...LAB_PLAN_BANKS.map((b) => b.n as number)].sort((a, b) => a - b));
  for (const b of BUILD_BANKS) assert.equal(labBank(b.n as number).name, b.name);
  assert.ok(isLabBank(1) && isLabBank(128) && !isLabBank(0) && !isLabBank(129) && !isLabBank(1.5) && !isLabBank(NaN));
});

test('ended-on pedals are the rig\u2019s MIDI pedals, each a gear id with knob names that validate', () => {
  // lost-found: on trial on ch 14 since plan v13, with its own lab bank (45).
  assert.deepEqual(LAB_PEDALS.map((p) => p.id), ['ridge', 'moho', 'elipse', 'pog3', 'tensor', 'nightsky', 'acs1', 'rc505', 'lvx', 'lost-found']);
  assert.ok(LAB_PEDALS.find((p) => p.id === 'lost-found')!.knobs.includes('right modify'));
  for (const p of LAB_PEDALS) {
    assert.ok(gearById(p.id)?.midi?.plannedChannel, p.id);
    assert.equal(new Set(p.knobs).size, p.knobs.length, `${p.id}: duplicate knob`);
    for (const k of p.knobs) for (const v of LAB_CLOCK) ok({ bank: 1, ended_on: { [`${p.id}.${k}`]: v } });
  }
  assert.ok(LAB_PEDALS.find((p) => p.id === 'moho')!.knobs.includes('fuzz'));
  assert.ok(LAB_PEDALS.find((p) => p.id === 'acs1')!.knobs.includes('gate'));
});

// ───────────────────────────── pages ─────────────────────────────

test('lab pages exist, are linked, and post to the lab notes API', () => {
  const bank = readPage('mc8/lab/[bank].astro');
  const inbox = readPage('mc8/lab/inbox.astro');
  const index = readPage('mc8/lab/index.astro');
  const mc8 = readPage('mc8/index.astro');
  const api = readFileSync(new URL('../src/pages/api/lab-notes.ts', import.meta.url), 'utf8');
  const item = readFileSync(new URL('../src/components/LabNote.astro', import.meta.url), 'utf8');
  const layout = readFileSync(new URL('../src/layouts/RigLayout.astro', import.meta.url), 'utf8');

  assert.ok(bank.includes("fetch('/api/lab-notes'") && bank.includes('plan_seen: data.plan') && bank.includes('PLAN_VERSION'));
  assert.ok(bank.includes('pageRows(p)'), 'keys are laid out as on the MC8');
  assert.ok(index.includes('href="/mc8/lab/inbox"') && index.includes('href={`/mc8/lab/${b.n}`}'));
  assert.ok(inbox.includes('Copy as Markdown') && inbox.includes('labNotesMarkdown('));
  for (const s of ['value="applied"', 'value="wontfix"', 'value="open"', 'name="applied_in"', 'value="delete"', 'action="/api/lab-notes"']) assert.ok(item.includes(s), s);
  assert.ok(mc8.includes('href="/mc8/lab"') && mc8.includes('href={`/mc8/lab/${b.n}`}') && mc8.includes('labCount='));
  assert.ok(layout.includes('href="/mc8/lab"'));
  assert.ok(readPage('index.astro').includes('href="/mc8/lab"'));
  assert.ok(readPage('gear/[id].astro').includes('listLabNotesForGear('));

  // Same protection as /api/notes: no CORS headers of its own, auth and the origin check stay in the middleware.
  assert.doesNotMatch(api, /access-control-allow/i);
  assert.match(api, /export const GET/);
  assert.match(api, /export const POST/);
  const middleware = readFileSync(new URL('../src/middleware.ts', import.meta.url), 'utf8');
  assert.match(middleware, /if \(!who\) return forbiddenPage/);
  assert.match(middleware, /origin !== ctx\.url\.origin/);
  assert.doesNotMatch(middleware, /pathname/, 'no path is exempt from auth');

  // Only the lab table is written; rig_notes is left alone.
  const db = readFileSync(new URL('../src/lib/lab-notes-db.ts', import.meta.url), 'utf8');
  const tables = new Set([...db.matchAll(/\b(?:FROM|INTO|UPDATE)\s+(\w+)/g)].map((m) => m[1]));
  assert.deepEqual([...tables], ['rig_lab_notes']);
  // Additive schema: with the comments removed, nothing but CREATE … IF NOT EXISTS on the lab table.
  const sql = readFileSync(new URL('../db/lab.sql', import.meta.url), 'utf8').replace(/--.*$/gm, '');
  assert.match(sql, /CREATE TABLE IF NOT EXISTS rig_lab_notes/);
  assert.doesNotMatch(sql, /\b(DROP|ALTER|DELETE|UPDATE|INSERT|REPLACE)\b/i);
  assert.deepEqual([...sql.matchAll(/\b(?:TABLE IF NOT EXISTS|ON)\s+(\w+)/g)].map((m) => m[1]), ['rig_lab_notes', 'rig_lab_notes']);
});
