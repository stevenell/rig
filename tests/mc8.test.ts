import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ccLabel, describeFull, diffSnapshots, msgCount, parseBackup } from '../src/lib/mc8.ts';
import { backupV1, backupV2Bank, backupV3 } from './fixtures.ts';
import { readFileSync } from 'node:fs';
import { EXPORT_BANKS, bankFile, mergeIntoBackup } from '../src/lib/mc8-export.ts';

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
  assert.equal(describeFull(ridgeOff), 'CC 28 = 0 (Engage / bypass (undocumented)) → Ridge (ch 1)');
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
  assert.deepEqual(bank.presets.slice(0, 8).map((p) => p.shortName), ['RHYTHM', 'TIGHT', 'LEAD', 'CLEAN', 'RIDGE', 'WHAMMY', 'BOOST', 'HOME<']);
  const rhythm = bank.presets[0].messages.map(describeFull);
  assert.ok(rhythm.includes('PC 3 → ACS1 MkII (Mako) (ch 7)'), rhythm.join('\n'));
  assert.ok(rhythm.includes('CC 89 = 93 (Gate threshold) → ACS1 MkII (Mako) (ch 7)'));
  assert.match(describeFull(bank.expPresets[2].messages[0]), /^Exp CC 4 0–127 .*POG3/);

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

test('identical snapshots have no changes; garbage is rejected', () => {
  assert.equal(diffSnapshots(parseBackup(backupV1('a')), parseBackup(backupV1('a'))).length, 0);
  assert.throws(() => parseBackup('{"hello":1}'), /No banks found/);
  assert.throws(() => parseBackup('not json'), /not valid JSON/);
});
