import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chOf, type PlanMsg } from '../src/data/mc8.ts';
import { readFileSync } from 'node:fs';
import {
  EXPORT_BANKS,
  LIMITS,
  MC8_MODEL,
  MC8_PRO_MODEL,
  PRO_LAYOUT,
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
import { BANKS, BANK_LAYOUT } from '../src/data/mc8.ts';
import { keysShort } from '../src/lib/mc8-keys.ts';
import { ACS1, ACS1_PRESETS, GATE, PITCH_FORK, POG3, pog3Load } from '../src/data/pedal-presets.ts';
import { gearById } from '../src/data/gear.ts';

const DATE = new Date('2026-11-01T00:00:00.000Z');
/** Steven's MC8 is a Pro (32 messages a preset); some HOME/STEREO scenes are longer than a plain MC8's 16. */
const plainFits = (b: (typeof EXPORT_BANKS)[number]) =>
  b.plan.presets.every((p) => p.msgs.filter((m) => m.group !== 'stomp sync' && m.type !== '…').length <= LIMITS.msgs);
/** Page 3, switches G and H (plan keys W, X) exist only on the Pro: a plain MC8 has 22 presets, A–V. */
const usesProKeys = (b: (typeof EXPORT_BANKS)[number]) => b.plan.presets.some((p) => p.key > 'V');
const MC8_FITS = EXPORT_BANKS.filter((b) => b.index < 30 && plainFits(b) && !usesProKeys(b));
const MC8_TOO_LONG = EXPORT_BANKS.filter((b) => b.index < 30 && !plainFits(b));
const MC8_PRO_KEYS = EXPORT_BANKS.filter((b) => b.index < 30 && usesProKeys(b));
const GENRES = EXPORT_BANKS.filter((b) => b.index >= 30 && b.index <= 35);

/** The plan bank decoded through the plain MC8 layout: the reference the Pro output must match. */
const mc8Ref = (b: (typeof EXPORT_BANKS)[number]) =>
  parseBackup({ schemaVersion: 1, dumpType: 'singleBank', deviceModel: MC8_MODEL, hash: 0, data: { bank: bankJson(b, PRO_LAYOUT) } }).banks[0];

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
    case 'Set Toggle':
      // Shown by page and switch (I → p2 A); the bytes in the file are checked in tests/mc8.test.ts.
      body = `Set Toggle ${keysShort(m.keys!)} → ${m.v === 'Pos 2' ? 'Pos 2 (Engage Toggle)' : 'Pos 1 (Dis-engage Toggle)'}`;
      return `${act} | ${body} | ch ${m.v === 'Pos 2' ? 2 : 1}`;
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

test('every bank that fits a 30-bank MC8 is a valid MC8 singleBank file with a matching hash', () => {
  for (const b of GENRES) assert.throws(() => bankFile(b, DATE, MC8_MODEL), /needs an MC8 Pro/);
  assert.ok(MC8_TOO_LONG.some((b) => b.name === 'HOME'), 'HOME scenes with the LVX are Pro-length');
  // Since v13 HOME and SETUP also use page 3, switch G (key W): the Lost + Found jump and its channel learn.
  assert.deepEqual(MC8_PRO_KEYS.map((b) => b.name), ['HOME', 'SETUP']);
  for (const b of MC8_TOO_LONG) assert.throws(() => bankFile(b, DATE, MC8_MODEL), /messages \(max 16\)|is not A–V/);
  for (const b of MC8_PRO_KEYS) assert.throws(() => bankFile(b, DATE, MC8_MODEL), /messages \(max 16\)|is not A–V/);
  assert.ok(MC8_FITS.length >= 3, 'LOOPER, TEXTURE and the song template still fit a plain MC8');
  for (const b of MC8_FITS) {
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
  assert.equal(texture.expPresets[3].messages.length, 4);
  assert.deepEqual(home.expPresets[3].messages.map(decoded), ['Expression | Exp CC 100 0–127 (Expression pedal) | ch 6']);
  assert.equal(scalingValue(6), 26);
  assert.equal(scalingValue(-1), 20);
  assert.equal(scalingValue(-20), 1);
});

test('bank-enter MIDI Clock uses the bank type table (18), presets use 7', () => {
  const song = bankJson(EXPORT_BANKS[3]);
  assert.deepEqual([song.bankMsgArray[0].t, song.bankMsgArray[0].a, song.bankMsgArray[0].d1, song.bankMsgArray[0].d2], [18, 1, 1, 20]);
  // SETUP uses key W since v13, so it is read through the Pro layout (same message bytes).
  const setup = bankJson(EXPORT_BANKS.find((b) => b.index === 29)!, PRO_LAYOUT);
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

test('a 30-bank MC8 backup is refused: the genre and BUILD banks 31–39 and lab bank 45 need an MC8 Pro', () => {
  const t = template();
  const before = JSON.stringify(t);
  assert.throws(() => mergeIntoBackup(t, DATE), /31, 32, 33, 34, 35, 36, 37, 38, 39, 45 need an MC8 Pro/);
  assert.equal(JSON.stringify(t), before, 'template must not be mutated');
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

/** The v2-shaped reference has no Pro flag; the Set Toggle bytes are already Pro-packed in both. */
const unflag = (ms: Msg[]) => ms.map(({ pro, ...m }) => m);

test('Pro full backup replaces banks 1-4, 30 and 31-36 and keeps everything else byte-identical', () => {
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
    const mc8 = mc8Ref(b);
    const pro = snap.banks[b.index];
    assert.deepEqual(pro.bankMsgs, mc8.bankMsgs, `bank ${b.index + 1} enter`);
    assert.deepEqual(pro.presets.map((p) => unflag(p.messages)), mc8.presets.map((p) => p.messages), `bank ${b.index + 1} presets`);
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
    const mc8 = mc8Ref(b);
    assert.deepEqual(pro.presets.map((p) => unflag(p.messages)), mc8.presets.map((p) => p.messages));
  }
});

// ───────────── Genre banks ─────────────

const planOf = (n: number) => BANKS.find((b) => b.n === n)!;
const acsMsgs = (msgs: PlanMsg[]) => msgs.filter((m) => m.device === 'acs1');

test('genre banks are 31–36 and collide with nothing already planned or reserved', () => {
  assert.deepEqual(
    GENRES.map((b) => [b.index + 1, b.name]),
    [[31, 'METAL'], [32, 'HARDCORE'], [33, 'GRUNGE'], [34, 'DOOM'], [35, 'PUNK'], [36, 'BASS']],
  );
  const reserved = new Set([1, 2, 3, 30, ...Array.from({ length: 25 }, (_, i) => 4 + i)]);
  for (const b of GENRES) assert.ok(!reserved.has(b.index + 1), `bank ${b.index + 1}`);
  assert.equal(new Set(EXPORT_BANKS.map((b) => b.index)).size, EXPORT_BANKS.length, 'bank numbers unique');
  assert.ok(BANK_LAYOUT.some((l) => l.banks === '31–35') && BANK_LAYOUT.some((l) => l.banks === '36'));
});

test('genre banks follow the HOME pattern: A–D scenes, H = HOME<, an expression preset, names ≤ 10', () => {
  for (const b of GENRES) {
    const keys = b.plan.presets.map((p) => p.key);
    for (const k of 'ABCDH') assert.ok(keys.includes(k), `bank ${b.index + 1} ${k}`);
    for (const p of b.plan.presets.filter((p) => 'ABCD'.includes(p.key))) assert.ok(!p.toggle, `${b.name} ${p.key} is a scene`);
    assert.equal(b.plan.presets.find((p) => p.key === 'H')!.name, 'HOME<');
    assert.equal(b.plan.exp?.length, 2, `${b.name} expression`);
    assert.deepEqual(b.plan.exp![1].targets.map((t) => [t.device, t.cc]), [['nightsky', 100]], `${b.name} Hotone`);
    for (const p of b.plan.presets) assert.ok(p.name.length <= 10, `${b.name} ${p.name}`);
  }
  for (const n of [31, 32, 33, 34, 35, 36]) assert.deepEqual(planOf(n).exp![0].targets.map((t) => [t.device, t.cc]), [['acs1', 22], ['acs1', 23]]);
});

test('every ACS1 preset change is followed by explicit boost and gate: 7.3 by default, 10.0 in heavy scenes, off only in hold/swell/bass scenes', () => {
  const heavy = new Set(['31A', '31B', '31C', '31M', '31N', '32A', '32B', '32C', '32M']);
  // 45A BASE and 45U AMP DRV (both its press and its long press): the Lost + Found's tails and swells sit before the gate.
  const off = new Set(['1F', '1G', '1Q', '1S', '29L', '36A', '36M', '45A', '45U']);
  const seen = new Set<string>();
  for (const bank of BANKS) {
    for (const p of bank.presets) {
      const msgs = p.msgs;
      msgs.forEach((m, i) => {
        if (m.device !== 'acs1' || m.type !== 'PC') return;
        assert.deepEqual([msgs[i + 1]?.n, msgs[i + 2]?.n], [31, GATE.cc], `bank ${bank.n} ${p.key}`);
        const id = `${bank.n}${p.key}`;
        seen.add(id);
        assert.equal(msgs[i + 2].v, heavy.has(id) ? GATE.heavy : off.has(id) ? GATE.off : GATE.on, `bank ${bank.n} ${p.key} gate`);
      });
    }
  }
  for (const id of [...heavy, ...off]) assert.ok(seen.has(id), `${id} is an amp scene`);
  assert.equal(GATE.on, Math.round((7.3 / 10) * 127));
  assert.equal(GATE.heavy, Math.round((10 / 10) * 127));
  assert.equal(GATE.heavyDisplay, ((GATE.heavy / 127) * 10).toFixed(1));
});

test('GATE OFF: a toggle in every bank with amp scenes (and TEXTURE), threshold 0 then back to the bank\u2019s threshold', () => {
  const where: Record<string, { key: string; back: number }> = {
    '1': { key: 'V', back: GATE.on },
    '3': { key: 'S', back: GATE.on },
    '4–28': { key: 'I', back: GATE.on },
    '29': { key: 'T', back: GATE.on },
    '31': { key: 'I', back: GATE.heavy },
    '32': { key: 'J', back: GATE.heavy },
    '33': { key: 'N', back: GATE.on },
    '34': { key: 'K', back: GATE.on },
    '35': { key: 'I', back: GATE.on },
    '36': { key: 'O', back: GATE.on },
  };
  const LAB_GATES: Record<string, [string, string, number][]> = {
    '45': [['V', 'GATE 0', GATE.off], ['W', `GATE ${GATE.display}`, GATE.on], ['X', `GATE ${GATE.heavyDisplay}`, GATE.heavy]],
  };
  for (const bank of BANKS) {
    const gates = bank.presets.filter((p) => p.name === 'GATE OFF');
    const w = where[String(bank.n)];
    const hasAmp = bank.presets.some((p) => !p.toggle && p.msgs.some((m) => m.device === 'acs1' && m.type === 'PC'));
    const lab = LAB_GATES[String(bank.n)];
    if (lab) {
      // A lab bank has the three gate settings as plain keys instead of one toggle.
      assert.ok(hasAmp && !w, `bank ${bank.n}`);
      assert.equal(gates.length, 0, `bank ${bank.n}`);
      for (const [key, name, v] of lab) {
        const p = bank.presets.find((x) => x.key === key)!;
        assert.deepEqual([p.name, !!p.toggle], [name, false], `bank ${bank.n} ${key}`);
        assert.deepEqual(p.msgs.map((m) => [m.action, m.type, m.device, m.n, m.v]), [['Press', 'CC', 'acs1', GATE.cc, v]], `bank ${bank.n} ${key}`);
      }
      continue;
    }
    if (!w) {
      assert.ok(!hasAmp, `bank ${bank.n} has amp scenes but no GATE OFF`);
      assert.equal(gates.length, 0, `bank ${bank.n}`);
      continue;
    }
    assert.deepEqual(gates.map((p) => p.key), [w.key], `bank ${bank.n} GATE OFF key`);
    const t = gates[0];
    assert.ok(t.toggle);
    assert.deepEqual(t.msgs.map((m) => [m.action, m.device, m.n, m.v]), [['Pos 1', 'acs1', GATE.cc, GATE.off], ['Pos 2', 'acs1', GATE.cc, w.back]], `bank ${bank.n}`);
    assert.equal(new Set(bank.presets.map((p) => p.key)).size, bank.presets.length, `bank ${bank.n} keys unique`);
  }
  const gateSync = (n: number, key: string) => planOf(n).presets.find((p) => p.key === key)!.msgs.filter((m) => m.type === 'Set Toggle' && m.keys?.includes(where[String(n)].key)).map((m) => m.v);
  assert.deepEqual(gateSync(1, 'A'), ['Pos 1'], 'gated scene: next press opens the gate');
  assert.deepEqual(gateSync(1, 'F'), ['Pos 2'], 'gate-off scene: next press restores 7.3');
  assert.deepEqual(gateSync(31, 'A'), ['Pos 1']);
});

test('ACS1 slots: the plan only sends documented PCs, and new slots avoid HOME\u2019s PC 0/1', () => {
  const documented = new Set(ACS1_PRESETS.map((p) => p.pc));
  const sent = new Set(BANKS.flatMap((b) => [...acsMsgs(b.presets.flatMap((p) => p.msgs)), ...acsMsgs(b.onEnter ?? [])]).filter((m) => m.type === 'PC').map((m) => m.n));
  for (const n of sent) assert.ok(documented.has(n!), `ACS1 PC ${n} is documented`);
  const fresh = ACS1_PRESETS.filter((p) => p.status === 'new');
  for (const p of fresh) assert.ok(p.pc > 2, `${p.name} PC ${p.pc}`);
  assert.equal(new Set(ACS1_PRESETS.map((p) => p.pc)).size, ACS1_PRESETS.length);
  const heavy = [ACS1.metal, ACS1.metalTight, ACS1.swedeath, ACS1.hardcore, ACS1.breakdown];
  for (const p of ACS1_PRESETS) assert.equal(p.gate, p.pc === ACS1.bass ? null : heavy.includes(p.pc as never) ? GATE.heavyDisplay : GATE.display, p.name);
});

test('METAL M SWEDEATH: HM300 is manual, everything else off, ACS1 PC 5 with the heavy gate (10.0)', () => {
  const metal = planOf(31);
  for (const k of 'ABCDEFGHIJKL') assert.ok(metal.presets.some((p) => p.key === k), `METAL ${k} kept`);
  const plan = metal.presets.find((p) => p.key === 'M')!;
  assert.equal(plan.name, 'SWEDEATH');
  assert.ok(!plan.toggle, 'a scene, not a toggle');
  assert.match(plan.purpose, /step on the HM300 \(manual/i);

  assert.equal(ACS1.swedeath, 5);
  const used = [0, 1, 3, 4, 6, 7, 9, 12, 15, 18];
  assert.ok(!used.includes(ACS1.swedeath));
  assert.equal(new Set(Object.values(ACS1)).size, Object.values(ACS1).length, 'ACS1 PCs unique');
  assert.equal(ACS1_PRESETS.find((p) => p.pc === ACS1.swedeath)?.name, 'SWEDEATH');
  assert.ok(GATE.heavy > GATE.on, 'above the general gate');

  const bank = parseBackup(mergeIntoBackup(fixture(), DATE)).banks[30];
  const m = bank.presets[12];
  assert.equal(m.shortName, 'SWEDEATH');
  assert.deepEqual(m.messages.map(decoded), [
    'Press | CC 28 = 0 | ch 1',
    'Press | CC 28 = 0 | ch 2',
    'Press | CC 28 = 0 | ch 3',
    'Press | CC 79 = 0 | ch 4',
    'Press | CC 88 = 0 | ch 5',
    'Press | CC 14 = 0 | ch 9',
    'Press | PC 5 | ch 7',
    'Press | CC 31 = 0 | ch 7',
    `Press | CC ${GATE.cc} = 127 | ch 7`,
    'Press | CC 30 = 127 | ch 7',
    'Press | CC 102 = 0 | ch 6',
    'Press | Set Toggle p1 E, p1 F, p1 G, p2 A, p2 B, p2 G → Pos 1 (Dis-engage Toggle) | ch 1',
  ]);
  assert.ok(!m.messages.some((x) => x.channel === 1 && x.type === 1), 'no Ridge PC: the Ridge stays off');
});

test('BASS: FAKE BASS loads the POG3 sub preset with dry off and bypasses the rest; GUITAR returns', () => {
  const bass = mc8Ref(EXPORT_BANKS.find((b) => b.name === 'BASS')!);
  const fake = bass.presets[0];
  assert.equal(fake.shortName, 'FAKE BASS');
  const lines = fake.messages.map(decoded);
  assert.deepEqual(lines.slice(0, 5), ['Press | CC 28 = 0 | ch 1', 'Press | CC 28 = 0 | ch 2', 'Press | CC 28 = 0 | ch 3', 'Press | CC 79 = 0 | ch 4', 'Press | CC 88 = 0 | ch 5']);
  assert.ok(lines.includes(`Press | CC 81 = ${pog3Load(POG3.fakeBass)} | ch 4`));
  assert.ok(lines.includes('Press | CC 111 = 0 | ch 4'), 'dry off');
  assert.ok(lines.includes('Press | CC 113 = 127 | ch 4'), '-1 oct on');
  assert.ok(lines.includes(`Press | PC ${ACS1.bass} | ch 7`));
  assert.ok(lines.includes(`Press | CC ${GATE.cc} = 0 | ch 7`));
  const guitar = bass.presets[1];
  assert.equal(guitar.shortName, 'GUITAR');
  assert.ok(guitar.messages.map(decoded).includes('Press | CC 79 = 0 | ch 4'), 'POG3 bypassed');
  assert.ok(guitar.messages.map(decoded).includes('Press | PC 0 | ch 7'));
});

test('SETUP page 2 jumps to the genre banks (Bank Jump past 30 is allowed on the Pro)', () => {
  const setup = bankJson(EXPORT_BANKS.find((b) => b.index === 29)!, PRO_LAYOUT);
  const jumps = setup.presetArray.slice(8, 14).map((p) => [p.shortName, p.msgArray[0].t, p.msgArray[0].d1]);
  assert.deepEqual(jumps, [['METAL', 13, 30], ['HARDCORE', 13, 31], ['GRUNGE', 13, 32], ['DOOM', 13, 33], ['PUNK', 13, 34], ['BASS', 13, 35]]);
  assert.throws(() => encodeMsg({ action: 'Press', type: 'Bank Jump', v: 'Bank 129' }, 'preset', 'x'), /Bank Jump target/);
});

test('Pitch Fork+: no MIDI, so no plan message or expression targets it; ch 9 is only the LVX', () => {
  const pf = gearById('pitch-fork-plus')!;
  assert.equal(pf.midi, null);
  assert.equal(chOf('pitch-fork-plus'), undefined);
  for (const b of BANKS) {
    const msgs = [...(b.onEnter ?? []), ...b.presets.flatMap((p) => p.msgs)];
    assert.ok(!msgs.some((m) => m.device === 'pitch-fork-plus'), `bank ${b.n}`);
    for (const e of b.exp ?? []) assert.ok(!e.targets.some((t) => t.device === 'pitch-fork-plus'), `bank ${b.n} exp`);
  }
  assert.ok(!BANKS.flatMap((b) => [...(b.onEnter ?? []), ...b.presets.flatMap((p) => p.msgs)]).some((m) => m.device && m.device !== 'lvx' && chOf(m.device) === 9));
  assert.equal(chOf('lvx'), 9);
  assert.ok(!planOf(30).presets.some((p) => /TUNE/.test(p.name)), 'no TUNE buttons that could not do anything');
  assert.match(planOf(30).purpose, /no MIDI/);
});

test('Pitch-pedal scenes: HARMONY loads POG3 HARM 5 over MIDI; GRUNGE M DOUBLE names the Pitch Fork+ preset to pick by hand', () => {
  for (const [n, key] of [[31, 'N'], [32, 'M']] as const) {
    const p = planOf(n).presets.find((x) => x.key === key)!;
    assert.equal(p.name, 'HARMONY');
    assert.ok(!p.toggle, 'a scene');
    const i = p.msgs.findIndex((m) => m.device === 'pog3' && m.type === 'CC' && m.n === 81);
    assert.ok(i >= 0 && p.msgs[i].v === pog3Load(POG3.harm5), `${n} ${key} loads POG3 ${POG3.harm5}`);
    assert.ok(p.msgs.slice(0, i).some((m) => m.device === 'pog3' && m.n === 79), 'after the all-off, so the bypass does not cancel it');
    assert.doesNotMatch(p.purpose, /by hand[^.]*fifth|fifth[^.]*by hand/);
  }
  const d = planOf(33).presets.find((x) => x.key === 'M')!;
  assert.equal(d.name, 'DOUBLE');
  assert.ok(!d.toggle, 'a scene');
  assert.match(d.purpose, new RegExp(`preset ${PITCH_FORK.double}\\b.*by hand`));
  assert.deepEqual(planOf(31).exp![0].targets.map((t) => t.device), ['acs1', 'acs1'], 'METAL EX-P #1 is the ACS1 swell; bends are on EX-P #2 in the Pitch Fork+');
  assert.match(planOf(31).purpose, new RegExp(`EX-P #2.*Pitch Fork\\+ EXP jack \\(preset ${PITCH_FORK.bend}`));
});

test('SONG template: tuning rule is a note on enter (default standard) and is not exported as a message', () => {
  const song = EXPORT_BANKS.find((b) => b.index === 3)!;
  const tuning = song.plan.onEnter!.find((m) => m.type.length === 1 && m.type.charCodeAt(0) === 0x2026)!;
  assert.match(tuning.note!, /STD = Pitch Fork\+ off \(default\)/);
  assert.equal(mc8Ref(song).bankMsgs.length, song.plan.onEnter!.length - 1, 'placeholder skipped');
  assert.match(song.plan.purpose, /default is STANDARD/);
});

test('BASS M REAL BASS: an actual bass through the board, ACS1 on with BASS (PC 18), no POG3 voice, gate and reverb off', () => {
  const bass = mc8Ref(EXPORT_BANKS.find((b) => b.name === 'BASS')!);
  const real = bass.presets[12];
  assert.equal(real.shortName, 'REAL BASS');
  const lines = real.messages.map(decoded);
  assert.deepEqual(lines.slice(0, 5), ['Press | CC 28 = 0 | ch 1', 'Press | CC 28 = 0 | ch 2', 'Press | CC 28 = 0 | ch 3', 'Press | CC 79 = 0 | ch 4', 'Press | CC 88 = 0 | ch 5']);
  assert.ok(lines.includes('Press | CC 30 = 127 | ch 7'), 'ACS1 on');
  assert.equal(ACS1.bass, 18);
  assert.ok(lines.includes('Press | PC 18 | ch 7'));
  assert.ok(lines.includes(`Press | CC ${GATE.cc} = 0 | ch 7`), 'gate off');
  assert.ok(lines.includes('Press | CC 102 = 0 | ch 6'), 'NightSky off');
  assert.ok(!lines.some((l) => l.includes('CC 81 =')), 'no POG3 preset load');
  assert.equal(bass.presets[0].shortName, 'FAKE BASS', 'fake bass kept');
});
