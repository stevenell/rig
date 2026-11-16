import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BANKS, BANK_LAYOUT, BUILD_BANK_NUMBERS, chOf, type PlanMsg } from '../src/data/mc8.ts';
import { BUILD_BANKS, BUILD_TARGETS, MANUAL_BUILDS, TARGETS_PER_BANK } from '../src/data/mc8-build.ts';
import { ACS1_PRESETS, GATE, PITCH_FORK, pog3Load } from '../src/data/pedal-presets.ts';
import { EXPORT_BANKS, LIMITS, PRO_LIMITS, bankFile, mergeIntoBackup } from '../src/lib/mc8-export.ts';
import { describe, parseBackup, type Msg } from '../src/lib/mc8.ts';

const DATE = new Date('2026-11-01T00:00:00.000Z');
const fixture = () => JSON.parse(readFileSync(new URL('./fixtures/mc8pro-all-banks-factory-3.13.6.json', import.meta.url), 'utf8'));
const line = (m: Msg) => `${describe(m).replace(/ \(.*\)$/, '')} | ch ${m.channel}`;
const planMsgs = (b: (typeof BANKS)[number]) => [...(b.onEnter ?? []), ...b.presets.flatMap((p) => p.msgs)];

/** Written independently of mc8-build: every preset slot a plan message recalls on a pedal. */
function recalledSlots(): Map<string, PlanMsg> {
  const out = new Map<string, PlanMsg>();
  for (const b of BANKS) {
    for (const m of planMsgs(b)) {
      // Lost + Found (trial): the plan only sends PC 0 = Live, which is not a preset slot.
      if (m.type === 'PC' && m.device === 'lost-found') {
        assert.equal(m.n, 0, `bank ${b.n}: the Lost + Found only ever gets PC 0 (Live)`);
        continue;
      }
      if (m.type === 'PC' && m.device && m.device !== 'rc505') out.set(`${m.device}-${m.device === 'pog3' ? m.n! + 1 : m.n}`, m);
      if (m.type === 'CC' && m.device === 'pog3' && (m.n === 81 || m.n === 82)) out.set(`pog3-${Number(m.v) + 1}`, m);
    }
  }
  return out;
}

const merged = () => parseBackup(mergeIntoBackup(fixture(), DATE));

test('every preset slot the plan recalls has a BUILD button', () => {
  const ids = new Set(BUILD_TARGETS.map((t) => t.id));
  const recalled = recalledSlots();
  assert.ok(recalled.size >= 30, `found ${recalled.size} recalled slots`);
  for (const id of recalled.keys()) assert.ok(ids.has(id), `no build button for ${id}`);
  for (const id of ['acs1-0', 'acs1-1', 'acs1-3', 'acs1-5', 'acs1-18', 'pog3-90', 'pog3-91', 'pog3-93', 'ridge-3', 'moho-2', 'elipse-4', 'tensor-1', 'nightsky-4']) {
    assert.ok(ids.has(id), id);
  }
  assert.equal(new Set(BUILD_TARGETS.map((t) => t.id)).size, BUILD_TARGETS.length, 'one button per slot');
});

test('the only PCs without a build button go to the RC-505 (song memories, not pedal presets) or are the Lost + Found\u2019s PC 0 (Live)', () => {
  const ids = new Set(BUILD_TARGETS.map((t) => t.id));
  for (const b of BANKS) {
    for (const m of planMsgs(b)) {
      if (m.type !== 'PC' || ids.has(`${m.device}-${m.device === 'pog3' ? m.n! + 1 : m.n}`)) continue;
      if (m.device === 'lost-found') assert.equal(m.n, 0, `bank ${b.n}`);
      else assert.equal(m.device, 'rc505');
    }
  }
});

test('BUILD banks are 37+, collide with nothing planned or reserved, and SETUP O/P/U jump to them', () => {
  const banks = BUILD_BANKS.map((b) => b.n);
  assert.deepEqual(banks, [...BUILD_BANK_NUMBERS].slice(0, banks.length));
  const taken = new Set([1, 2, 3, ...Array.from({ length: 25 }, (_, i) => 4 + i), 29, 30, 31, 32, 33, 34, 35, 36]);
  for (const n of banks) assert.ok(typeof n === 'number' && n >= 37 && !taken.has(n), `bank ${n}`);
  assert.ok(BANK_LAYOUT.some((l) => l.banks === '37–39' && /BUILD/.test(l.use)));
  const setup = merged().banks[29];
  assert.deepEqual(
    [setup.presets[14], setup.presets[15], setup.presets[20]].map((p) => [p.shortName, line(p.messages[0])]),
    [['BUILD 1', 'Bank Jump → bank 37 | ch 1'], ['BUILD 2', 'Bank Jump → bank 38 | ch 1'], ['BUILD 3', 'Bank Jump → bank 39 | ch 1']],
  );
});

test('each BUILD bank fits the Pro: at most 22 targets, W = other BUILD bank, X = HOME<', () => {
  for (const b of BUILD_BANKS) {
    const targets = b.presets.filter((p) => !'WX'.includes(p.key));
    assert.ok(targets.length <= TARGETS_PER_BANK);
    assert.equal(b.presets.find((p) => p.key === 'X')!.name, 'HOME<');
    assert.match(b.presets.find((p) => p.key === 'W')!.name, /^BUILD \d>$/);
    assert.equal(new Set(b.presets.map((p) => p.key)).size, b.presets.length);
  }
  assert.equal(PRO_LIMITS.presets, 24);
});

test('the exported BUILD banks decode to the recall on the right channel, ACS1 on, other pedals off', () => {
  const snap = merged();
  for (const t of BUILD_TARGETS) {
    const p = snap.banks[t.bank - 1].presets[t.key.charCodeAt(0) - 65];
    const lines = p.messages.map(line);
    const where = `${t.bank} ${t.key} ${t.button}`;
    assert.equal(p.shortName, t.button);
    assert.ok(t.button.length <= LIMITS.shortName, where);
    assert.equal(p.longName, t.longName);
    assert.ok(t.longName.length <= LIMITS.longName && /^[\x20-\x7e]+$/.test(t.longName), where);
    const ch = chOf(t.device);
    const recall = t.device === 'pog3' ? `CC 81 = ${pog3Load(t.slot)} | ch ${ch}` : `PC ${t.slot} | ch ${ch}`;
    assert.ok(lines.includes(recall), `${where}: ${recall}`);
    assert.ok(lines.includes('CC 30 = 127 | ch 7'), `${where}: ACS1 stays on`);
    assert.ok(lines.some((l) => /^PC \d+ \| ch 7$/.test(l)), `${where}: an ACS1 preset`);
    assert.ok(lines.includes(`CC ${GATE.cc} = ${t.gate} | ch 7`), `${where}: gate`);
    const off: [string, string][] = [['ridge', 'CC 28 = 0 | ch 1'], ['moho', 'CC 28 = 0 | ch 2'], ['elipse', 'CC 28 = 0 | ch 3'], ['pog3', 'CC 79 = 0 | ch 4'], ['tensor', 'CC 88 = 0 | ch 5'], ['lvx', 'CC 14 = 0 | ch 9'], ['nightsky', 'CC 102 = 0 | ch 6']];
    for (const [d, l] of off) assert.equal(lines.includes(l), d !== t.device, `${where}: ${d} ${d === t.device ? 'not bypassed' : 'bypassed'}`);
    if (t.device === 'ridge' || t.device === 'moho') assert.equal(lines.at(-1), recall, `${where}: Kernom PC last (it is the save trigger)`);
    if (t.device === 'tensor') assert.ok(lines.includes('CC 88 = 127 | ch 5'));
    if (t.device === 'lvx') assert.ok(lines.includes('CC 14 = 127 | ch 9') && t.slot > 0, `${where}: LVX on, never PC 0`);
    if (t.device === 'nightsky') for (const l of ['CC 102 = 127 | ch 6', 'CC 60 = 127 | ch 6', 'CC 63 = 127 | ch 6']) assert.ok(lines.includes(l), `${where}: ${l}`);
    assert.ok(p.messages.length <= PRO_LIMITS.msgs);
  }
});

test('ACS1 gate on each build button is the preset\u2019s own threshold; scenes send it or 0 (hold / swell exceptions)', () => {
  const ccOf = (display: string | null) => (display === GATE.heavyDisplay ? GATE.heavy : display === GATE.display ? GATE.on : GATE.off);
  for (const t of BUILD_TARGETS.filter((x) => x.device === 'acs1')) {
    const own = ccOf(ACS1_PRESETS.find((p) => p.pc === t.slot)!.gate);
    assert.equal(t.gate, own, `ACS1 PC ${t.slot} build button`);
    const gates = new Set<number>();
    for (const b of BANKS) {
      for (const msgs of [b.onEnter ?? [], ...b.presets.map((p) => p.msgs)]) {
        msgs.forEach((m, i) => {
          if (m.device === 'acs1' && m.type === 'PC' && m.n === t.slot) gates.add(Number(msgs[i + 2].v));
        });
      }
    }
    for (const v of gates) assert.ok(v === own || v === GATE.off, `ACS1 PC ${t.slot}: scene gate ${v}`);
  }
  const g = (slot: number) => BUILD_TARGETS.find((t) => t.id === `acs1-${slot}`)!.gate;
  assert.deepEqual([g(0), g(1), g(3), g(5), g(9), g(12), g(15), g(18)], [GATE.on, GATE.on, GATE.heavy, GATE.heavy, GATE.on, GATE.on, GATE.on, GATE.off]);
  for (const t of BUILD_TARGETS.filter((x) => x.device === 'acs1')) assert.ok(t.msgs.some((m) => m.device === 'acs1' && m.n === 31 && m.v === 0), 'ACS1 builds save without boost');
});

test('non-ACS1 buttons replay the amp of the scene that uses the slot', () => {
  const ridgeTight = BUILD_TARGETS.find((t) => t.id === 'ridge-3')!;
  assert.equal(ridgeTight.context, 'bank 31, page 1, switch A (RHYTHM)');
  assert.ok(ridgeTight.msgs.some((m) => m.device === 'acs1' && m.type === 'PC' && m.n === 3));
  assert.equal(ridgeTight.gate, GATE.heavy);
  const fake = BUILD_TARGETS.find((t) => t.id === 'pog3-93')!;
  assert.ok(fake.msgs.some((m) => m.device === 'pog3' && m.n === 111 && m.v === 0), 'FAKE BASS voice levels as the scene sends them');
});

test('Pitch Fork+ (no MIDI) has no button but its five manual presets 11–15 are on the checklist', () => {
  assert.ok(!BUILD_TARGETS.some((t) => (t.device as string) === 'pitch-fork-plus'));
  assert.deepEqual(MANUAL_BUILDS.map((p) => p.n), Object.values(PITCH_FORK));
  assert.deepEqual(MANUAL_BUILDS.map((p) => p.n), [11, 12, 13, 14, 15]);
});

test('BUILD bank files are exported and are valid Pro single-bank files', () => {
  for (const n of BUILD_BANKS.map((b) => Number(b.n))) {
    const b = EXPORT_BANKS.find((x) => x.index === n - 1)!;
    assert.ok(b, `bank ${n} exported`);
    const f = bankFile(b, DATE);
    const bank = parseBackup(f).banks[0];
    assert.equal(bank.presets.length, PRO_LIMITS.presets);
    assert.equal(bank.presets.filter((p) => p.messages.length).length, b.plan.presets.length);
  }
});
