import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ccLabel, describeFull, diffSnapshots, msgCount, parseBackup } from '../src/lib/mc8.ts';
import { backupV1, backupV2Bank, backupV3 } from './fixtures.ts';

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

test('diff reports bank rename, preset rename and added message', () => {
  const changes = diffSnapshots(parseBackup(backupV1('a')), parseBackup(backupV1('b')));
  const fields = changes.map((c) => `${c.kind}:${c.field}`);
  assert.deepEqual(fields.sort(), ['added:msg 3', 'changed:bank name', 'changed:short name'].sort());
  const added = changes.find((c) => c.kind === 'added')!;
  assert.equal(added.ref, 'mc8:1A');
  assert.match(added.after!, /CC 102 = 127/);
});

test('identical snapshots have no changes; garbage is rejected', () => {
  assert.equal(diffSnapshots(parseBackup(backupV1('a')), parseBackup(backupV1('a'))).length, 0);
  assert.throws(() => parseBackup('{"hello":1}'), /No banks found/);
  assert.throws(() => parseBackup('not json'), /not valid JSON/);
});
