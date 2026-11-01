import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chOf, type PlanMsg } from '../src/data/mc8.ts';
import { readFileSync } from 'node:fs';
import {
  EXPORT_BANKS,
  LIMITS,
  MC8_MODEL,
  MC8_PRO_MODEL,
  PRO_LIMITS,
  bankFile,
  bankJson,
  encodeMsg,
  hashMatches,
  mc8Hash,
  mergeIntoBackup,
  proFactoryBank,
  scalingValue,
  type BankFile,
  type ProBank,
  type RawBank,
} from '../src/lib/mc8-export.ts';
import { TOGGLE_NAMES, actionName, describe, parseBackup, type Msg } from '../src/lib/mc8.ts';

const DATE = new Date('2026-11-01T00:00:00.000Z');

/** What the plan says a message should decode to, written independently of the encoder. */
function expected(m: PlanMsg, bank: boolean): string {
  const act = bank ? 'On Enter Bank' : m.action === 'Pos 1' || m.action === 'Pos 2' ? `Press · ${m.action}` : m.action;
  let body: string;
  switch (m.type) {
    case 'CC':
      body = `CC ${m.n} = ${m.v}`;
      break;
    case 'PC':
      body = `PC ${m.n}`;
      break;
    case 'Real Time':
      body = `Real Time ${m.v}`;
      break;
    case 'MIDI Clock':
      body = `MIDI Clock ${Number.parseInt(String(m.v), 10) || 120} BPM`;
      break;
    case 'Bank Jump':
      body = `Bank Jump → bank ${String(m.v).replace(/\D/g, '')}`;
      break;
    default:
      body = m.type;
  }
  return `${act} | ${body} | ch ${m.device ? chOf(m.device) : 1}`;
}

function decoded(m: Msg): string {
  const tog = m.toggle !== 2 ? ` · ${TOGGLE_NAMES[m.toggle]}` : '';
  const body = m.type === 2 && m.ctx !== 'exp' ? describe(m).replace(/ \(.*\)$/, '') : describe(m);
  return `${actionName(m)}${tog} | ${body} | ch ${m.channel}`;
}

test('every bank file is a valid MC8 singleBank file with a matching hash', () => {
  for (const b of EXPORT_BANKS) {
    const f = bankFile(b, DATE, MC8_MODEL) as BankFile & { data: { bank: RawBank } };
    assert.equal(f.schemaVersion, 1);
    assert.equal(f.dumpType, 'singleBank');
    assert.equal(f.deviceModel, 4);
    assert.ok(hashMatches(JSON.parse(JSON.stringify(f))), `${b.name} hash`);
    const bank = f.data.bank;
    assert.equal(bank.bankNumber, b.index);
    assert.equal(bank.presetArray.length, LIMITS.presets);
    assert.equal(bank.expPresetArray.length, LIMITS.expPresets);
    assert.equal(bank.bankMsgArray.length, LIMITS.msgs);
    for (const p of [...bank.presetArray, ...bank.expPresetArray]) {
      assert.equal(p.bankNum, b.index);
      assert.equal(p.msgArray.length, LIMITS.msgs);
      assert.deepEqual(p.msgArray.map((m) => m.m), [...Array(LIMITS.msgs).keys()]);
      assert.ok(p.shortName.length <= LIMITS.shortName && p.toggleName.length <= LIMITS.toggleName, p.shortName);
      assert.match(p.shortName + p.toggleName + p.longName, /^[\x20-\x7e]*$/);
    }
  }
});

test('the hash is the editor string hash of JSON.stringify(data)', () => {
  assert.equal(mc8Hash(''), 0);
  assert.equal(mc8Hash('a'), 97);
  assert.equal(mc8Hash('hello'), 99162322);
});

test('generated files decode back to exactly the plan messages', () => {
  for (const b of EXPORT_BANKS) {
    const snap = parseBackup(JSON.stringify(bankFile(b, DATE)));
    assert.equal(snap.dumpType, 'singleBank');
    const [bank] = snap.banks;
    assert.equal(bank.index, b.index);
    assert.equal(bank.name, b.name);

    const enter = (b.plan.onEnter ?? []).filter((m) => m.type !== '…');
    assert.deepEqual(bank.bankMsgs.map(decoded), enter.map((m) => expected(m, true)), `bank ${b.index + 1} enter`);

    for (const p of b.plan.presets) {
      const got = bank.presets[p.key.charCodeAt(0) - 65];
      assert.equal(got.shortName, p.name);
      assert.equal(got.toToggle, !!p.toggle);
      const want = p.msgs.filter((m) => m.type !== '…').map((m) => expected(m, false));
      assert.deepEqual(got.messages.map(decoded), want, `bank ${b.index + 1} preset ${p.key}`);
    }
    const planned = new Set(b.plan.presets.map((p) => p.key));
    for (const p of bank.presets) if (!planned.has(p.letter)) assert.equal(p.messages.length, 0, `${p.letter} should be empty`);
  }
});

test('expression presets land on their Omniport slot with range and curve', () => {
  const home = parseBackup(bankFile(EXPORT_BANKS[0], DATE)).banks[0];
  const exp3 = home.expPresets[2];
  assert.equal(exp3.shortName, 'Swell');
  assert.deepEqual(exp3.messages.map(decoded), [
    'Expression | Exp CC 22 0–105 curve +6 (Volume L) | ch 7',
    'Expression | Exp CC 23 0–105 curve +6 (Volume R) | ch 7',
  ]);
  assert.equal(home.expPresets[0].messages.length, 0);

  const texture = parseBackup(bankFile(EXPORT_BANKS[2], DATE)).banks[0];
  assert.match(texture.expPresets[2].messages.map(decoded).join(), /^Expression \| Exp CC 4 0–127( \(.*\))? \| ch 5$/);
  assert.equal(texture.expPresets[3].messages.length, 3);
  assert.equal(scalingValue(6), 26);
  assert.equal(scalingValue(-1), 20);
  assert.equal(scalingValue(-20), 1);
});

test('bank-enter MIDI Clock uses the bank type table (18), presets use 7', () => {
  const song = bankJson(EXPORT_BANKS[3]);
  assert.deepEqual([song.bankMsgArray[0].t, song.bankMsgArray[0].a, song.bankMsgArray[0].d1, song.bankMsgArray[0].d2], [18, 1, 1, 20]);
  const setup = bankJson(EXPORT_BANKS[4]);
  const clk = setup.presetArray[2].msgArray[0];
  assert.deepEqual([clk.t, clk.a, clk.d1, clk.d2], [7, 1, 0, 90]);
  const jump = setup.presetArray[7].msgArray[0];
  assert.deepEqual([jump.t, jump.d1, jump.d3], [13, 0, 6]);
});

test('names that the MC8 cannot show are rejected, not truncated', () => {
  const bad = { ...EXPORT_BANKS[0], plan: { ...EXPORT_BANKS[0].plan, presets: [{ key: 'A', name: 'HOME◂', purpose: '', msgs: [] }] } };
  assert.throws(() => bankJson(bad), /non-ASCII/);
  const long = { ...EXPORT_BANKS[0], plan: { ...EXPORT_BANKS[0].plan, presets: [{ key: 'A', name: 'ELEVENCHARS', purpose: '', msgs: [] }] } };
  assert.throws(() => bankJson(long), /longer than 10/);
  assert.throws(() => encodeMsg({ action: 'On Bank Enter', type: 'CC', device: 'ridge', n: 1, v: 1 }, 'preset', 'x'), /not valid on a preset/);
});

function template() {
  const msg = (i: number) => ({ msgNum: i, data1: 0, data2: 0, data3: 0, data4: 0, channel: 1, type: 0, action: 0, toggle: 0, msgInfo: '' });
  const bankArray = Array.from({ length: 30 }, (_, i) => ({
    bankNumber: i,
    bankName: `OLD ${i + 1}`,
    bankClearToggle: false,
    bankMsgArray: Array.from({ length: 16 }, (_, j) => msg(j)),
    presetArray: Array.from({ length: 22 }, (_, j) => ({ presetNum: j, bankNum: i, isExp: false, shortName: `P${j}`, toggleName: '', longName: '', toToggle: false, toBlink: false, toMsgScroll: false, toggleGroup: 0, msgArray: [{ ...msg(0), type: 1, data1: j, action: 1 }] })),
    expPresetArray: [],
  }));
  const data = { bankArray, controller_settings: { type: 'controller_settings_all', data: { omniports: [1, 2, 3, 4] } } };
  return { schemaVersion: 1, dumpType: 'allBanks', deviceModel: 4, downloadDate: '2026-10-01T00:00:00.000Z', hash: mc8Hash(JSON.stringify(data)), data };
}

test('full backup from a real template replaces only the planned banks', () => {
  const t = template();
  const before = JSON.stringify(t);
  const m = mergeIntoBackup(t, DATE);
  assert.equal(JSON.stringify(t), before, 'template must not be mutated');
  assert.ok(hashMatches(m));
  assert.deepEqual(m.data.controller_settings, t.data.controller_settings);
  const replaced = new Set(EXPORT_BANKS.map((b) => b.index));
  m.data.bankArray.forEach((b: any, i: number) => {
    if (replaced.has(i)) assert.equal(b.bankName, EXPORT_BANKS.find((x) => x.index === i)!.name);
    else assert.deepEqual(b, t.data.bankArray[i], `bank ${i + 1} must be untouched`);
  });
  assert.equal(parseBackup(m).banks.length, 30);
});

test('full backup refuses anything but a 30-bank MC8 All Banks backup', () => {
  assert.throws(() => mergeIntoBackup({ ...template(), dumpType: 'singleBank' }), /allBanks/);
  assert.throws(() => mergeIntoBackup({ ...template(), deviceModel: 3 }), /MC8/);
  const short = template();
  short.data.bankArray.pop();
  assert.throws(() => mergeIntoBackup(short), /30/);
});

// ───────────── Real MC8 Pro factory All Banks backup (editor 2026-11, firmware 3.13.6) ─────────────

const FIXTURE_TEXT = readFileSync(new URL('./fixtures/mc8pro-all-banks-factory-3.13.6.json', import.meta.url), 'utf8');
const fixture = () => JSON.parse(FIXTURE_TEXT);

test('real Pro backup: header, hash and layout match what the encoder assumes', () => {
  const f = fixture();
  assert.deepEqual(Object.keys(f), ['schemaVersion', 'dumpType', 'deviceModel', 'downloadDate', 'hash', 'data', 'description']);
  assert.equal(f.schemaVersion, 1);
  assert.equal(f.dumpType, 'allBanks');
  assert.equal(f.deviceModel, MC8_PRO_MODEL);
  assert.ok(hashMatches(f), 'editor hash');
  assert.equal(JSON.stringify(f), FIXTURE_TEXT, 'editor writes compact JSON.stringify output');
  assert.deepEqual(Object.keys(f.data), ['bankArray', 'controller_settings']);
  assert.equal(f.data.controller_settings.type, 'controller_settings_all');
  assert.equal(f.data.bankArray.length, PRO_LIMITS.banks);
});

test('real Pro backup: every bank equals the factory bank the encoder builds on', () => {
  const banks: ProBank[] = fixture().data.bankArray;
  banks.forEach((bk, i) => {
    // Bank 1 presets I and L ship with toggle groups 1 and 6; the plan overwrites bank 1.
    const want = proFactoryBank(i);
    if (i === 0) (want.presetArray[8].toggleGroup = 1), (want.presetArray[11].toggleGroup = 6);
    assert.equal(JSON.stringify(bk), JSON.stringify(want), `bank ${i + 1}`);
  });
});

test('Pro full backup replaces banks 1-4 and 30 and keeps everything else byte-identical', () => {
  const t = fixture();
  const m = mergeIntoBackup(t, DATE);
  assert.equal(JSON.stringify(t), FIXTURE_TEXT, 'template must not be mutated');
  assert.equal(m.deviceModel, MC8_PRO_MODEL);
  assert.ok(hashMatches(JSON.parse(JSON.stringify(m))));
  assert.equal(JSON.stringify(m.data.controller_settings), JSON.stringify(t.data.controller_settings));
  const replaced = new Set(EXPORT_BANKS.map((b) => b.index));
  m.data.bankArray.forEach((b: ProBank, i: number) => {
    if (!replaced.has(i)) return assert.equal(JSON.stringify(b), JSON.stringify(t.data.bankArray[i]), `bank ${i + 1}`);
    const orig = t.data.bankArray[i];
    assert.equal(b.bankName, EXPORT_BANKS.find((x) => x.index === i)!.name);
    assert.deepEqual(Object.keys(b), Object.keys(orig));
    for (const [arr, o] of [[b.presetArray, orig.presetArray], [b.expPresetArray, orig.expPresetArray], [[{ msgArray: b.bankMsgArray }], [{ msgArray: orig.bankMsgArray }]]] as any) {
      assert.equal(arr.length, o.length);
      arr.forEach((p: any, j: number) => {
        assert.deepEqual(Object.keys(p), Object.keys(o[j]));
        assert.equal(p.msgArray.length, PRO_LIMITS.msgs);
        p.msgArray.forEach((x: any, k: number) => {
          assert.deepEqual(Object.keys(x), Object.keys(o[j].msgArray[k]));
          assert.equal(x.data.length, PRO_LIMITS.dataBytes);
          assert.equal(x.m, k);
        });
      });
    }
  });
  const snap = parseBackup(JSON.stringify(m));
  assert.equal(snap.format, 'v3');
  assert.equal(snap.banks.length, PRO_LIMITS.banks);
  for (const b of EXPORT_BANKS) {
    const mc8 = parseBackup(bankFile(b, DATE, MC8_MODEL)).banks[0];
    const pro = snap.banks[b.index];
    assert.deepEqual(pro.bankMsgs, mc8.bankMsgs, `bank ${b.index + 1} enter`);
    assert.deepEqual(pro.presets.slice(0, LIMITS.presets).map((p) => p.messages), mc8.presets.map((p) => p.messages), `bank ${b.index + 1} presets`);
    assert.deepEqual(pro.expPresets.map((p) => p.messages), mc8.expPresets.map((p) => p.messages), `bank ${b.index + 1} exp`);
  }
});

test('Pro single-bank files use the Pro layout and decode to the same messages', () => {
  for (const b of EXPORT_BANKS) {
    const f = bankFile(b, DATE);
    assert.equal(f.deviceModel, MC8_PRO_MODEL);
    assert.ok(hashMatches(JSON.parse(JSON.stringify(f))));
    const bank = f.data.bank as ProBank;
    assert.deepEqual(Object.keys(bank), Object.keys(proFactoryBank(0)));
    assert.equal(bank.presetArray.length, PRO_LIMITS.presets);
    const pro = parseBackup(f).banks[0];
    const mc8 = parseBackup(bankFile(b, DATE, MC8_MODEL)).banks[0];
    assert.deepEqual(pro.presets.slice(0, LIMITS.presets).map((p) => p.messages), mc8.presets.map((p) => p.messages));
  }
});
