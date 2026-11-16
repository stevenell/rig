import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ccLabel, describeFull, diffSnapshots, msgCount, parseBackup } from '../src/lib/mc8.ts';
import { backupV1, backupV2Bank, backupV3 } from './fixtures.ts';
import { readFileSync } from 'node:fs';
import { EXPORT_BANKS, bankFile, mergeIntoBackup, setToggleBytes } from '../src/lib/mc8-export.ts';
import { BANKS, sceneState, togglePosAfter, type PlanMsg } from '../src/data/mc8.ts';
import { setToggleOf } from '../src/lib/mc8.ts';

test('parses a v1 All Banks backup and skips empty messages', () => {
  const s = parseBackup(JSON.stringify(backupV1('a')));
  assert.equal(s.format, 'v1');
  assert.equal(s.dumpType, 'allBanks');
  assert.equal(s.deviceModel, 4);
  assert.equal(s.banks.length, 2);
  assert.equal(s.banks[0].presets.length, 22);
  assert.equal(s.banks[0].presets[0].messages.length, 2);
  assert.equal(s.banks[0].expPresets[0].letter, 'EXP1');
  assert.equal(msgCount(s), 3);
});

test('decodes channel → device and CC names from the gear catalog', () => {
  const s = parseBackup(backupV1('a'));
  const [ridgeOff, acsPc] = s.banks[0].presets[0].messages;
  assert.equal(describeFull(ridgeOff), 'CC 28 = 0 (FS on/off (engage / bypass)) → Ridge (ch 1)');
  assert.equal(describeFull(acsPc), 'PC 0 → ACS1 MkII (Mako) (ch 7)');
});

test('resolves paired L/R and ranged CC keys (ACS1 MkII, NightSky)', () => {
  assert.equal(ccLabel('22 / 23', 'Volume L / R', 22), 'Volume L');
  assert.equal(ccLabel('22 / 23', 'Volume L / R', 23), 'Volume R');
  assert.equal(ccLabel('22 / 23', 'Volume L / R', 24), null);
  assert.equal(ccLabel('50–57', 'Sequencer step 1–8 size', 53), 'Sequencer step 1–8 size');
  assert.equal(ccLabel(31, 'Boost', 31), 'Boost');
  assert.equal(describeFull({ channel: 7, type: 2, d: [24, 90] } as any), 'CC 24 = 90 (Gain L) → ACS1 MkII (Mako) (ch 7)');
});

test('parses v2 single-bank and v3 data-array messages', () => {
  const b = parseBackup(backupV2Bank);
  assert.equal(b.format, 'v2');
  assert.equal(b.banks.length, 1);
  assert.equal(b.banks[0].index, 2);
  assert.match(describeFull(b.banks[0].presets[0].messages[0]), /CC 80 = 127 .*Tensor \(ch 5\)/);

  const c = parseBackup(backupV3);
  assert.equal(c.format, 'v3');
  assert.match(describeFull(c.banks[0].presets[0].messages[0]), /CC 35 = 1 \(Freeze\) → NightSky/);
});

test('parses an editor singleBank file (data.bank) and uses the bank type table', () => {
  const s = parseBackup({
    schemaVersion: 1,
    dumpType: 'singleBank',
    deviceModel: 4,
    hash: 0,
    data: {
      bank: {
        bankNumber: 3,
        bankName: 'SONG',
        bankMsgArray: [{ d1: 1, d2: 20, d3: 0, d4: 0, m: 0, c: 1, t: 18, a: 1, tg: 2, mi: '' }],
        presetArray: [{ presetNum: 0, shortName: 'GO', msgArray: [{ d1: 0, d2: 0, d3: 6, d4: 0, m: 0, c: 1, t: 13, a: 1, tg: 2, mi: '' }] }],
        expPresetArray: [{ presetNum: 2, shortName: 'EXP', msgArray: [{ d1: 22, d2: 0, d3: 105, d4: 26, m: 0, c: 7, t: 13, a: 0, tg: 2, mi: '' }] }],
      },
    },
  });
  assert.equal(s.dumpType, 'singleBank');
  const [b] = s.banks;
  assert.equal(b.index, 3);
  assert.equal(describeFull(b.bankMsgs[0]), 'MIDI Clock 120 BPM');
  assert.equal(describeFull(b.presets[0].messages[0]), 'Bank Jump → bank 1');
  assert.match(describeFull(b.expPresets[0].messages[0]), /^Exp CC 22 0–105 curve \+6 \(Volume L\) → ACS1/);
});

test('diff reports bank rename, preset rename and added message', () => {
  const changes = diffSnapshots(parseBackup(backupV1('a')), parseBackup(backupV1('b')));
  const fields = changes.map((c) => `${c.kind}:${c.field}`);
  assert.deepEqual(fields.sort(), ['added:msg 3', 'changed:bank name', 'changed:short name'].sort());
  const added = changes.find((c) => c.kind === 'added')!;
  assert.equal(added.ref, 'mc8:1A');
  assert.match(added.after!, /CC 102 = 127/);
});

test('genre bank messages decode with names from the gear catalog (ACS1 gate, POG3 levels)', () => {
  const metal = EXPORT_BANKS.find((b) => b.name === 'METAL')!;
  const bank = parseBackup(bankFile(metal, new Date('2026-11-01T00:00:00Z'))).banks[0];
  assert.equal(bank.index, 30);
  assert.equal(bank.name, 'METAL');
  assert.deepEqual(bank.presets.slice(0, 8).map((p) => p.shortName), ['RHYTHM', 'TIGHT', 'LEAD', 'CLEAN', 'RIDGE', 'OCT UP', 'BOOST', 'HOME<']);
  const rhythm = bank.presets[0].messages.map(describeFull);
  assert.ok(rhythm.includes('PC 3 → ACS1 MkII (Mako) (ch 7)'), rhythm.join('\n'));
  assert.ok(rhythm.includes('CC 89 = 127 (Gate threshold) → ACS1 MkII (Mako) (ch 7)'));
  assert.match(describeFull(bank.expPresets[2].messages[0]), /^Exp CC 22 0–105 .*ACS1/);

  const bass = parseBackup(bankFile(EXPORT_BANKS.find((b) => b.name === 'BASS')!)).banks[0];
  const fake = bass.presets[0].messages.map(describeFull);
  assert.ok(fake.includes('CC 111 = 0 (DRY level) → POG3 (ch 4)'), fake.join('\n'));
  assert.ok(fake.includes('CC 113 = 127 (−1 oct level) → POG3 (ch 4)'));
});

test('diff from the real factory backup to the plan reports the genre banks as renamed', () => {
  const factory = readFileSync(new URL('./fixtures/mc8pro-all-banks-factory-3.13.6.json', import.meta.url), 'utf8');
  const before = parseBackup(factory);
  const after = parseBackup(mergeIntoBackup(JSON.parse(factory), new Date('2026-11-01T00:00:00Z')));
  const renamed = diffSnapshots(before, after)
    .filter((c) => c.field === 'bank name')
    .map((c) => c.after);
  for (const name of ['HOME', 'METAL', 'HARDCORE', 'GRUNGE', 'DOOM', 'PUNK', 'BASS']) assert.ok(renamed.includes(name), name);
});

/** Engage CC each pedal needs after its PC: a PC for the slot already loaded does not un-bypass it. */
const ENGAGE: Record<string, { cc: number; min: number }> = {
  ridge: { cc: 28, min: 127 },
  moho: { cc: 28, min: 127 },
  elipse: { cc: 28, min: 127 },
  tensor: { cc: 88, min: 64 },
  lvx: { cc: 14, min: 64 },
  nightsky: { cc: 102, min: 1 },
  acs1: { cc: 30, min: 127 },
};
/** Bank 30: G is the NightSky channel learn, Q–T the Kernom slot-save helpers, W the Lost + Found channel learn (trial); each must send the PC alone. */
const PC_ONLY = new Set(['30G', '30Q', '30R', '30S', '30T', '30W']);

test('every preset that loads a Kernom (or Tensor/NightSky) preset by PC also sends its engage CC after it', () => {
  let checked = 0;
  for (const b of BANKS) {
    const sets: [string, PlanMsg[]][] = [[`${b.n} enter`, b.onEnter ?? []], ...b.presets.map((p): [string, PlanMsg[]] => [`${b.n}${p.key}`, p.msgs])];
    for (const [where, msgs] of sets) {
      if (PC_ONLY.has(where)) continue;
      msgs.forEach((m, i) => {
        const e = m.device && ENGAGE[m.device];
        if (m.type !== 'PC' || !e) return;
        checked++;
        const later = msgs.slice(i + 1).filter((x) => x.device === m.device && x.action === m.action && x.type === 'CC' && x.n === e.cc);
        assert.ok(later.length && Number(later[0].v) >= e.min, `${where}: PC ${m.n} → ${m.device} needs CC${e.cc} ≥ ${e.min} after it (${m.action})`);
      });
    }
  }
  assert.ok(checked > 40, `checked ${checked} PCs`);
  for (const k of PC_ONLY) {
    const p = BANKS.find((b) => b.n === 30)!.presets.find((x) => `30${x.key}` === k)!;
    assert.deepEqual(p.msgs.map((m) => m.type), ['PC'], `${k} sends only its PC`);
  }
});

test('bank 1 D FUZZ: Moho PC 1 then CC28 = 127 on ch 2, after the all-off CC28 = 0', () => {
  const bank = parseBackup(JSON.stringify(bankFile(EXPORT_BANKS[0]))).banks[0];
  const fuzz = bank.presets.find((p) => p.letter === 'D')!;
  const moho = fuzz.messages.filter((m) => m.channel === 2 && m.type !== 15).map((m) => [m.type, m.d[0], m.d[1], m.action]);
  assert.deepEqual(moho, [
    [2, 28, 0, 1],
    [1, 1, 0, 1],
    [2, 28, 127, 1],
  ]);
  assert.equal(fuzz.toToggle, false);
});

test('Set Toggle packs presets and position like the editor (Pro and MC8) and decodes back', () => {
  assert.deepEqual(setToggleBytes('J', 1, true), { d: [0, 4, 0, 0], c: 2 });
  assert.deepEqual(setToggleBytes('AX', 0, true), { d: [1, 0, 0, 4], c: 1 });
  assert.deepEqual(setToggleBytes('A', 1, false), { d: [3, 0, 0, 0], c: 1 });
  assert.deepEqual(setToggleBytes('NQV', 0, false), { d: [0, 0, 0b10001, 0], c: 5 });
  for (const pro of [true, false])
    for (const [keys, pos] of [['IJKLMO', 0], ['N', 1], ['EG', 1]] as const) {
      const { d, c } = setToggleBytes(keys, pos, pro);
      const back = setToggleOf({ d, channel: c, pro });
      assert.deepEqual([back.keys.join(''), back.pos], [keys, pos], `${pro ? 'Pro' : 'MC8'} ${keys}`);
    }
});

const toggleSets = (msgs: PlanMsg[]) => {
  const at = new Map<string, string>();
  for (const m of msgs) if (m.type === 'Set Toggle') for (const k of m.keys!) at.set(k, String(m.v));
  return at;
};

test('scenes sync the stomp toggles: bank 1 D FUZZ leaves J MOHO on Pos 2, HOME puts it back on Pos 1', () => {
  const home = BANKS[0];
  const fuzz = toggleSets(home.presets.find((p) => p.key === 'D')!.msgs);
  assert.equal(fuzz.get('J'), 'Pos 2', 'next J press bypasses the Moho');
  assert.equal(fuzz.get('N'), 'Pos 2', 'NightSky is on');
  for (const k of 'IKLMO') assert.equal(fuzz.get(k), 'Pos 1', `${k} off`);
  assert.equal(fuzz.has('P'), false, 'FREEZE: the scene does not touch CC35');
  const a = toggleSets(home.presets.find((p) => p.key === 'A')!.msgs);
  for (const k of 'IJKLMO') assert.equal(a.get(k), 'Pos 1', `HOME: ${k}`);
  const doom = toggleSets(BANKS.find((b) => b.n === 34)!.presets.find((p) => p.key === 'D')!.msgs);
  assert.equal(doom.get('I'), 'Pos 2', 'DOOM D CLEAN loads the 60s Vibe, so I VIBE turns it off next');
});

test('after any scene, the first press of every stomp toggle it syncs changes something', () => {
  let checked = 0;
  for (const b of BANKS) {
    const toggles = b.presets.filter((p) => p.toggle);
    for (const s of b.presets.filter((p) => !p.toggle)) {
      const state = sceneState(s.msgs);
      for (const [key, pos] of toggleSets(s.msgs)) {
        const t = toggles.find((p) => p.key === key);
        assert.ok(t, `${b.n}${s.key}: Set Toggle ${key} is a toggle preset`);
        assert.equal(pos, togglePosAfter(state, t));
        const press = t.msgs.filter((m) => m.action === pos && m.device);
        const after = sceneState([...s.msgs, ...press.map((m) => ({ ...m, action: 'Press' as const }))]);
        assert.ok([...after].some(([k, v]) => state.get(k) !== v), `${b.n}${s.key} then ${key} (${pos}) must change a pedal`);
        checked++;
      }
    }
  }
  assert.ok(checked > 100, `checked ${checked}`);
});

test('identical snapshots have no changes; garbage is rejected', () => {
  assert.equal(diffSnapshots(parseBackup(backupV1('a')), parseBackup(backupV1('a'))).length, 0);
  assert.throws(() => parseBackup('{"hello":1}'), /No banks found/);
  assert.throws(() => parseBackup('not json'), /not valid JSON/);
});
