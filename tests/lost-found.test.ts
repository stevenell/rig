/**
 * The Chase Bliss Lost + Found trial: bank 45 LAB LOST+FOUND, the channel-learn
 * key on bank 30, the jump on bank 1, and the pages that explain them.
 *
 * The rules that keep the trial safe are here: the pedal's channel (14) is used
 * by bank 45 and one learn key only, the only PC it ever gets is PC 0 (Live),
 * and CC 56 (factory reset) and CC 111 (save) are in no plan message and no file.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gearById } from '../src/data/gear.ts';
import {
  LF_BANK,
  LF_BASE_SENDS,
  LF_CC,
  LF_CC_CHART,
  LF_CHANNEL,
  LF_DEFAULT_CHANNEL,
  LF_DIPS,
  LF_HIDDEN,
  LF_ID,
  LF_MODES,
  LF_NEVER_CC,
  LF_ROUTING_CC,
  LF_SCENES,
  LF_TRIAL,
  LF_UNIQUE,
  LF_UNVERIFIED,
  LF_VALUE,
  lfClock,
  lfEngineLine,
  lfMixLine,
  lfMode,
  lfModify,
  lfPos,
  lfSceneSends,
  lfSwaps,
} from '../src/data/lost-found.ts';
import * as trial from '../src/data/lost-found-trial.ts';
import { TRIAL_FLAGS, TRIAL_LAB, TRIAL_LOAD, TRIAL_PAGE, TRIAL_POSITIONS, TRIAL_POWER, lfBtn, lfKey, trialChecks, trialDecision, trialLearnSteps, trialScenes } from '../src/data/lost-found-trial.ts';
import { BANKS, BANK_LAYOUT, CHANNEL_NOTES, CHANNEL_PLAN, PORTS, chOf, type PlanBank, type PlanMsg } from '../src/data/mc8.ts';
import { BUILD_BANKS } from '../src/data/mc8-build.ts';
import { LAB_PEDALS, isLabBank, labBank } from '../src/data/mc8-lab.ts';
import { GATE } from '../src/data/pedal-presets.ts';
import { LOADS, outputById, outputUse } from '../src/data/power.ts';
import { GEAR_IDEAS } from '../src/data/synth.ts';
import { EXPORT_BANKS, LIMITS, MANUAL_SETTINGS, PRO_LAYOUT, bankFile } from '../src/lib/mc8-export.ts';
import { parseBackup } from '../src/lib/mc8.ts';
import { MC8_KEYS, keyPage, keySwitch } from '../src/lib/mc8-keys.ts';
import { checkButtons, checkLink, pathsIn, readPage, strings } from './learn-links.ts';

const ALL: PlanBank[] = [...BANKS, ...BUILD_BANKS];
const bank = BANKS.find((b) => b.n === LF_BANK)!;
const preset = (key: string, b: PlanBank = bank) => b.presets.find((p) => p.key === key)!;
const toPedal = (m: PlanMsg) => m.device === LF_ID;
const sig = (m: PlanMsg) => `${m.action} ${m.type} ${m.n ?? ''}${m.type === 'CC' ? `=${m.v}` : ''}`.trim();
const SCENE_KEYS = 'BCDEFGQRST';
const DATE = new Date('2026-11-16T00:00:00.000Z');

// ───────────────────────────── the pedal as data ─────────────────────────────

test('twelve modes, two per effect type; the four unique ones are the four the trial is about', () => {
  assert.equal(LF_MODES.length, 12);
  for (let t = 1; t <= 6; t++) assert.deepEqual(LF_MODES.filter((m) => m.type === t).map((m) => m.half), ['A', 'B'], `type ${t}`);
  assert.deepEqual(LF_UNIQUE.map((id) => lfMode(id).name), ['Pinging Phaser', 'Spectral Modulator', 'Impulse Synthesizer', 'Sympathetic Resonator']);
  assert.deepEqual(LF_DIPS.map((d) => d.cc), [61, 62, 63, 64, 65, 66, 67, 68, 71, 72, 73, 74, 75, 76, 77, 78]);
  assert.equal(LF_HIDDEN.length, 6);
  // MODIFY picks the half: A below noon, B above, and 64 is never sent.
  assert.deepEqual([lfModify('A', 0), lfModify('A', 100), lfModify('B', 0), lfModify('B', 100)], [64, 0, 64, 127]);
  assert.deepEqual([lfClock(0), lfClock(64), lfClock(127)], ['7:00', '12:00', '5:00']);
  // Toggle positions 1–3 are CC values 0, 2, 3 for all three toggles (MIDI manual).
  assert.deepEqual([lfPos('1A'), lfPos('2B'), lfPos('3A'), lfPos('4A'), lfPos('5B'), lfPos('6A')], [1, 2, 3, 1, 2, 3]);
  assert.deepEqual(LF_ROUTING_CC, { series: 0, parallel: 2, reverse: 3 });
});

test('the gear entry: channel 14 for the trial, factory 2, still marked selling, off the signal chain', () => {
  const g = gearById(LF_ID)!;
  assert.equal(g.name, 'Lost + Found');
  assert.equal(g.status, 'selling');
  assert.equal(g.chainOrder, undefined, 'a trial pedal is not a chain pedal: no lesson, no board slot');
  assert.equal(g.midi!.plannedChannel, LF_CHANNEL);
  assert.equal(LF_CHANNEL, 14);
  assert.equal(g.midi!.defaultChannel, String(LF_DEFAULT_CHANNEL));
  assert.equal(chOf('moho'), LF_DEFAULT_CHANNEL, 'it ships on the Moho’s channel: why the learn comes first');
  assert.deepEqual(g.midi!.ccs, LF_CC_CHART);
  assert.equal(g.unverified, LF_UNVERIFIED);
  assert.ok(LF_UNVERIFIED.length >= 12);
  // The chart lists the two dangerous CCs so they can be recognised; the plan never sends them (below).
  assert.deepEqual(LF_NEVER_CC, [56, 111]);
  for (const n of LF_NEVER_CC) assert.ok(LF_CC_CHART.some((c) => c.cc === n), `CC ${n} is in the chart`);
  assert.ok(LAB_PEDALS.some((p) => p.id === LF_ID), 'lab notes can name it');
});

// ───────────────────────────── channel 14 ─────────────────────────────

test('channel 14 is the Lost + Found’s alone, and only bank 45 and the bank 30 learn key send on it', () => {
  assert.deepEqual(CHANNEL_PLAN.filter((c) => c.ch === LF_CHANNEL).map((c) => c.device), [LF_ID]);
  assert.match(CHANNEL_PLAN.find((c) => c.ch === LF_CHANNEL)!.how, /Trial only/);
  assert.match(CHANNEL_NOTES.join('\n'), /Ch 14 is lent to the Chase Bliss Lost \+ Found/);
  const where = new Set<string>();
  for (const b of ALL) {
    for (const m of b.onEnter ?? []) assert.ok(!toPedal(m), `bank ${b.n} on enter`);
    for (const p of b.presets) if (p.msgs.some(toPedal)) where.add(`${b.n}${p.key}`);
    for (const e of b.exp ?? []) if (e.targets.some((t) => t.device === LF_ID)) where.add(`${b.n}EXP${e.slot}`);
  }
  const expected = ['30W', ...[...'ABCDEFGHIJKLMNOPQRST'].map((k) => `${LF_BANK}${k}`), `${LF_BANK}EXP3`];
  assert.deepEqual([...where].sort(), expected.sort());
  // No other device is planned on 14 (the TD-3 is only an idea, and would not share a cable with the pedal).
  for (const b of ALL) for (const p of b.presets) for (const m of p.msgs) if (m.device && m.device !== LF_ID) assert.notEqual(chOf(m.device), LF_CHANNEL, `${b.n}${p.key} ${m.device}`);
  assert.match(GEAR_IDEAS.find((i) => i.id === 'td-3')!.connects, /channel 14\. That channel is lent to the Lost \+ Found trial/);
});

test('the only PC the pedal ever gets is PC 0 (Live): no key can recall or overwrite a preset slot', () => {
  const pcs = ALL.flatMap((b) => b.presets.flatMap((p) => p.msgs.filter((m) => toPedal(m) && m.type === 'PC').map((m) => [`${b.n}${p.key}`, m.n, m.action] as const)));
  assert.equal(pcs.length, 12, 'the learn key, BASE and the ten scenes');
  for (const [where, n, action] of pcs) assert.deepEqual([n, action], [0, 'Press'], where);
  // The learn key is that one message and nothing else.
  const learn = preset('W', BANKS.find((b) => b.n === 30)!);
  assert.equal(learn.name, 'LF CH14');
  assert.deepEqual(learn.msgs.map(sig), ['Press PC 0']);
  assert.equal(learn.msgs[0].device, LF_ID);
  // Bank 30 sends nothing on enter, but the song banks do (PCs), so the steps park the MC8 on the learn key before the pedal is powered up.
  assert.equal(BANKS.find((b) => b.n === 30)!.onEnter, undefined);
  assert.ok(ALL.some((b) => (b.onEnter ?? []).some((m) => m.type === 'PC')), 'some bank does send a PC on enter');
  assert.match(trialLearnSteps()[0], /^MC8 first: go to bank 30/);
  assert.match(trialLearnSteps()[0], /before the pedal is listening/);
});

test('CC 56 (factory reset) and CC 111 (save) are in no message, no expression target and no exported file', () => {
  for (const b of ALL) {
    for (const p of b.presets) for (const m of p.msgs) if (toPedal(m) && m.type === 'CC') assert.ok(!LF_NEVER_CC.includes(m.n!), `${b.n}${p.key} sends CC ${m.n}`);
    for (const e of b.exp ?? []) for (const t of e.targets) if (t.device === LF_ID) assert.ok(!LF_NEVER_CC.includes(t.cc), `${b.n} EXP${e.slot}`);
  }
  for (const s of LF_SCENES) for (const m of lfSceneSends(s)) assert.ok(!LF_NEVER_CC.includes(m.cc), s.id);
  for (const m of LF_BASE_SENDS) assert.ok(!LF_NEVER_CC.includes(m.cc));
  // The files that go to the MC8: every channel-14 message, decoded back.
  let seen = 0;
  for (const b of EXPORT_BANKS) {
    const back = parseBackup(JSON.stringify(bankFile(b, DATE))).banks[0];
    for (const p of [...back.presets, ...back.expPresets]) {
      for (const m of p.messages.filter((x) => x.channel === LF_CHANNEL && (x.type === 1 || x.type === 2))) {
        assert.ok([LF_BANK, 30].includes(b.plan.n as number), `bank ${b.plan.n} ${p.letter} sends on ch ${LF_CHANNEL}`);
        if (b.plan.n === 30) assert.equal(p.letter, 'W');
        if (p.letter.startsWith('EXP')) {
          assert.equal(m.d[0], LF_CC.mix, 'the EX-P sends MIX');
        } else if (m.type === 1) {
          assert.equal(m.d[0], 0, `bank ${b.plan.n} ${p.letter}: PC ${m.d[0]}`);
        } else {
          assert.ok(!LF_NEVER_CC.includes(m.d[0]), `bank ${b.plan.n} ${p.letter}: CC ${m.d[0]}`);
        }
        seen++;
      }
    }
  }
  assert.ok(seen > 250, `${seen} channel-14 messages decoded from the files`);
});

// ───────────────────────────── bank 45 ─────────────────────────────

test('bank 45 LAB LOST+FOUND: 24 keys in 3 pages, names that fit the screen, 32 messages at most', () => {
  assert.equal(LF_BANK, 45);
  assert.equal(bank.name, 'LAB LOST+FOUND');
  assert.ok(bank.name.length <= LIMITS.bankName);
  assert.deepEqual(bank.presets.map((p) => p.key).join(''), MC8_KEYS);
  const names = bank.presets.map((p) => p.name);
  assert.deepEqual(names, [
    'BASE', 'RESON', 'SYNTH', 'PHASER', 'SPECTRAL', 'SYN TOWER', 'MYSTERY', 'HOME<',
    'LEFT ON', 'RIGHT ON', 'LEFT HOLD', 'RIGHT HOLD', 'GLUE', 'SERIES', 'PARALLEL', 'RANDOM',
    'END CREDIT', 'GRAIN>RES', 'SHOEGAZE', 'TAPE ECHO', 'AMP DRV', 'GATE 0', `GATE ${GATE.display}`, `GATE ${GATE.heavyDisplay}`,
  ]);
  assert.equal(new Set(names).size, 24);
  for (const p of bank.presets) {
    assert.match(p.name, /^[\x20-\x7e]{1,10}$/, `${p.key} "${p.name}" fits the MC8 screen`);
    assert.ok(p.msgs.length <= PRO_LAYOUT.msgs, `${p.key} ${p.name}: ${p.msgs.length} messages`);
    for (const m of p.msgs) assert.match(m.note ?? '', /^[\x20-\x7e]{0,48}$/, `${p.key}: note "${m.note}"`);
    assert.ok(p.purpose.length > 30, `${p.key} says what it does`);
  }
  assert.equal(Math.max(...bank.presets.map((p) => p.msgs.length)), 29, 'BASE is the longest');
  // The numbers below it are spoken for; 45 and up were free.
  assert.ok(!ALL.some((b) => typeof b.n === 'number' && b.n >= 40 && b.n !== LF_BANK), '40–44 stay free (4th BUILD bank, four lab banks)');
  assert.deepEqual(BANK_LAYOUT.filter((r) => /4[0-6]/.test(r.banks)).map((r) => r.banks), ['40–44', '45', '46–128']);
  assert.ok(EXPORT_BANKS.some((b) => b.index === LF_BANK - 1 && b.plan === bank), 'it is in the files');
  assert.ok(isLabBank(LF_BANK) && labBank(LF_BANK).kind === 'plan', 'lab notes page /mc8/lab/45 shows its keys');
});

test('bank 1 jumps in without touching anything; HOME< bypasses the pedal on the way out', () => {
  const home = BANKS.find((b) => b.n === 1)!;
  const jump = preset('W', home);
  assert.equal(jump.name, 'LOST+FOUND');
  assert.deepEqual(jump.msgs.map((m) => [m.type, m.v]), [['Bank Jump', `Bank ${LF_BANK}`]]);
  assert.ok(!home.presets.some((p) => p.msgs.some(toPedal)), 'no bank 1 key sends to the pedal');
  const out = preset('H');
  assert.equal(out.name, 'HOME<');
  assert.deepEqual(out.msgs.filter(toPedal).map(sig), [`Press CC ${LF_CC.lHold}=0`, `Press CC ${LF_CC.rHold}=0`, `Press CC ${LF_CC.lFoot}=0`, `Press CC ${LF_CC.rFoot}=0`]);
  // The stomp sync has to go out before the jump leaves the bank.
  assert.deepEqual(out.msgs.slice(-2).map((m) => m.type), ['Set Toggle', 'Bank Jump']);
  assert.equal(out.msgs.at(-1)!.v, 'Bank 1');
});

test('every scene is a whole recipe on channel 14: PC 0 first, 23 CCs, the two footswitch states last, nothing for any other pedal', () => {
  assert.deepEqual(LF_SCENES.map((s) => s.key).join(''), SCENE_KEYS);
  assert.equal(new Set(LF_SCENES.map((s) => s.id)).size, 10);
  for (const s of LF_SCENES) {
    const p = preset(s.key);
    assert.equal(p.name, s.name, s.id);
    assert.ok(!p.toggle, s.id);
    const own = p.msgs.filter((m) => m.type !== 'Set Toggle');
    assert.ok(own.every((m) => toPedal(m) && m.action === 'Press'), `${s.id}: only the pedal, only on press`);
    assert.deepEqual([own[0].type, own[0].n], ['PC', 0], `${s.id} starts in Live`);
    const ccs = own.slice(1);
    assert.equal(ccs.length, 23, s.id);
    const v = (n: number) => ccs.find((m) => m.n === n)!.v as number;
    // Order: holds off, swaps and UNSYNC, modes and routing, the knobs, the hidden layer, footswitches last.
    assert.deepEqual(ccs.map((m) => m.n), [105, 106, 74, 75, 76, 21, 23, 22, 17, 14, 24, 19, 16, 26, 15, 18, 25, 28, 27, 29, 30, 103, 102], s.id);
    assert.deepEqual([v(105), v(106), v(76)], [0, 0, 0], `${s.id}: holds released, UNSYNC off`);
    for (const [side, e, modify, mode, swap] of [['left', s.left, 17, 21, 74], ['right', s.right, 19, 23, 75]] as const) {
      const m = lfMode(e.mode);
      // MODIFY sits in the mode's half, clear of noon (64 would be no effect at all).
      if (m.half === 'A') assert.ok(v(modify) <= 58, `${s.id} ${side}: ${m.id} MODIFY ${v(modify)} is counter-clockwise of noon`);
      else assert.ok(v(modify) >= 70, `${s.id} ${side}: ${m.id} MODIFY ${v(modify)} is clockwise of noon`);
      assert.equal(v(mode), [0, 2, 3][lfPos(e.mode) - 1], `${s.id} ${side} toggle`);
      // Types 1–3 live on the left, 4–6 on the right: a mode from the other side needs that channel's SWAP.
      const needsSwap = side === 'left' ? m.type >= 4 : m.type <= 3;
      assert.equal(v(swap), needsSwap ? 127 : 0, `${s.id} ${side} SWAP`);
      assert.equal(lfSwaps(s)[side], needsSwap);
      assert.equal(v(side === 'left' ? LF_CC.lFoot : LF_CC.rFoot), e.on ? 127 : 0, `${s.id} ${side} on/off`);
      for (const x of [e.time, e.modify, e.alt]) assert.ok(Number.isInteger(x) && x >= 0 && x <= 127);
    }
    assert.equal(v(22), LF_ROUTING_CC[s.routing], s.id);
    assert.deepEqual([v(15), v(18)], [s.mix, s.blend], s.id);
    assert.deepEqual([v(25), v(28), v(27), v(29), v(30)], [s.spill ?? 0, s.glue ?? 0, 64, 64, 64], `${s.id}: hidden layer at its defaults`);
    assert.ok(s.left.on || s.right.on, `${s.id}: something is on`);
    assert.ok(s.why.length > 40 && s.listen.length >= 2 && s.vary.length >= 2, `${s.id} says why, what to listen for and what to try`);
    assert.match(lfEngineLine('left', s.left), /^Left, (on|off, ready): /);
    assert.match(lfMixLine(s), /^Routing /);
  }
});

test('the scenes: the four unique modes first, then combinations, then two that are different before an amp', () => {
  assert.deepEqual(trialScenes('unique').map((s) => [s.key, s.name]), [['B', 'RESON'], ['C', 'SYNTH'], ['D', 'PHASER'], ['E', 'SPECTRAL']]);
  // Each unique scene has its mode switched on, in its home channel.
  const on = (s: (typeof LF_SCENES)[number]) => [s.left, s.right].filter((e) => e.on).map((e) => e.mode);
  assert.deepEqual(trialScenes('unique').map(on), [['5B'], ['5A'], ['3A'], ['3B']]);
  assert.deepEqual(trialScenes('combo').map((s) => s.name), ['SYN TOWER', 'MYSTERY', 'END CREDIT', 'GRAIN>RES']);
  // Every combination runs two engines, at least one of them unique.
  for (const s of trialScenes('combo')) {
    assert.equal(on(s).length, 2, s.id);
    assert.ok(on(s).some((m) => LF_UNIQUE.includes(m)), s.id);
  }
  assert.deepEqual(trialScenes('pre-amp').map((s) => s.name), ['SHOEGAZE', 'TAPE ECHO']);
  for (const s of trialScenes('pre-amp')) assert.ok(!on(s).some((m) => LF_UNIQUE.includes(m)), `${s.id} is built from modes the rig has, for what the amp does to them`);
  assert.deepEqual(LF_SCENES.filter((s) => s.factory).map((s) => s.factory), ['SYNTH TOWER', 'MYSTERY MOVEMENT', 'END CREDITS', 'SHOEGAZE SPECIAL']);
});

test('page 2 is the same in every scene: on/off, holds, GLUE, routing, random', () => {
  const pos = (key: string) => preset(key).msgs.map(sig);
  for (const [key, name, n, onV] of [['I', 'LEFT ON', LF_CC.lFoot, 127], ['J', 'RIGHT ON', LF_CC.rFoot, 127], ['K', 'LEFT HOLD', LF_CC.lHold, 127], ['L', 'RIGHT HOLD', LF_CC.rHold, 127], ['M', 'GLUE', LF_CC.glue, 64]] as const) {
    const p = preset(key);
    assert.equal(p.name, name);
    assert.equal(p.toggle, true, name);
    assert.deepEqual(pos(key), [`Pos 1 CC ${n}=${onV}`, `Pos 2 CC ${n}=0`], name);
  }
  // As the MIDI manual prints them: 103 is the left footswitch, 102 the right (unverified; first check on /mc8/v13).
  assert.deepEqual([LF_CC.lFoot, LF_CC.rFoot, LF_CC.lHold, LF_CC.rHold], [103, 102, 105, 106]);
  assert.deepEqual(pos('N'), ['Press CC 22=0', 'Long Press CC 22=3']);
  assert.deepEqual(pos('O'), ['Press CC 22=2']);
  assert.deepEqual(pos('P'), [`Press CC ${LF_CC.randomBoth}=127`]);
  // Every scene and BASE put the page 2 toggles back to "next press = on".
  for (const key of ['A', ...SCENE_KEYS]) assert.ok(preset(key).msgs.some((m) => m.type === 'Set Toggle'), key);
});

test('BASE is a clean, known start; the amp and gate keys touch only the ACS1', () => {
  const base = preset('A');
  const devices = [...new Set(base.msgs.filter((m) => m.device).map((m) => m.device))];
  assert.deepEqual(devices, ['ridge', 'moho', 'elipse', 'pog3', 'tensor', 'lvx', 'acs1', 'nightsky', LF_ID]);
  const acs1 = base.msgs.filter((m) => m.device === 'acs1').map(sig);
  assert.ok(acs1.includes(`Press CC ${GATE.cc}=${GATE.off}`), 'gate off');
  assert.ok(acs1.includes('Press CC 22=105') && acs1.includes('Press CC 23=105'), 'amp volume full: the EX-P is MIX in this bank');
  const lf = base.msgs.filter(toPedal).map(sig);
  assert.equal(lf[0], 'Press PC 0');
  for (const s of [`Press CC ${LF_CC.lFoot}=0`, `Press CC ${LF_CC.rFoot}=0`, `Press CC ${LF_CC.lHold}=0`, `Press CC ${LF_CC.rHold}=0`, `Press CC ${LF_CC.clock}=0`, `Press CC ${LF_CC.latch}=0`, `Press CC ${LF_CC.trails}=0`]) assert.ok(lf.includes(s), s);
  // MISO and SPREAD follow the hookup, so no key sets them.
  for (const b of ALL) for (const p of b.presets) for (const m of p.msgs) if (toPedal(m)) assert.ok(![LF_CC.miso, LF_CC.spreadDip].includes(m.n!), `${b.n}${p.key}`);
  // Three gate keys: 0, 7.3, 10.0.
  assert.deepEqual(['V', 'W', 'X'].map((k) => preset(k).msgs.map((m) => [m.device, m.n, m.v])), [[['acs1', GATE.cc, GATE.off]], [['acs1', GATE.cc, GATE.on]], [['acs1', GATE.cc, GATE.heavy]]]);
  assert.deepEqual([GATE.off, GATE.on, GATE.heavy], [0, 93, 127]);
  const drv = preset('U');
  assert.ok(drv.msgs.every((m) => m.device === 'acs1'));
  assert.deepEqual([...new Set(drv.msgs.map((m) => m.action))], ['Press', 'Long Press']);
  // EX-P #1 = the pedal's MIX, full range; the Hotone slot is the same as in every bank.
  assert.deepEqual(bank.exp!.map((e) => [e.slot, e.targets.map((t) => [t.device, t.cc, t.min, t.max])]), [[3, [[LF_ID, LF_CC.mix, 0, 127]]], [4, [['nightsky', 100, 0, 127]]]]);
});

// ───────────────────────────── hookup, port, power ─────────────────────────────

test('the trial borrows Omniport 4 and CS11 output 2 without changing the standing plan', () => {
  const o4 = PORTS.find((p) => p.port === 'Omniport 4')!;
  assert.match(o4.mode, /^Expression/);
  assert.match(o4.mode, /Ring Active/);
  assert.ok(MANUAL_SETTINGS.some((s) => /Lost \+ Found trial only.*Omniport 4 = MIDI Out – Ring Active.*set it again after loading/.test(s)));
  assert.match(trial.TRIAL_PORT_STEPS.join(' '), /Omniport 4 → \*\*MIDI Out – Ring Active\*\*.*Restart the MC8/);
  assert.match(trial.TRIAL_PORT_NOTES.join(' '), /The Hotone does nothing during the trial/);
  assert.match(trial.TRIAL_PORT_NOTES.join(' '), /Every MC8 message leaves every MIDI output/);
  assert.match(trial.TRIAL_AFTER.sell.join(' '), /Omniport 4 → \*\*Expression\*\*.*restart the MC8.*\*\*Calibrate\*\* heel and toe/);
  // Power: a free, fixed 9 V output with room for "at least 200 mA", and the table still shows it free.
  const o = outputById(TRIAL_POWER.output)!;
  assert.deepEqual([o.unit, o.n, o.volts], ['CS11', 2, '9 V']);
  assert.ok(o.mA >= 200);
  assert.equal(outputUse(TRIAL_POWER.output).loads.length, 0);
  assert.ok(!LOADS.some((l) => l.device === LF_ID), 'trial only: not in the power table');
  // Two positions; the start is mono, before the Tensor, and needs nothing bought if a TS cable is spare.
  assert.deepEqual(TRIAL_POSITIONS.map((p) => [p.id, p.start, p.signal]), [['before-tensor', true, 'mono'], ['after-tensor', false, 'stereo']]);
  assert.ok(!TRIAL_POSITIONS[0].cables.some((c) => c.have === 'buy'));
  assert.deepEqual(TRIAL_POSITIONS[1].cables.filter((c) => c.have === 'buy').map((c) => /TRS–TRS/.test(c.item)), [true]);
  assert.match(TRIAL_POSITIONS[1].dips, /SPREAD on/);
});

test('the channel learn: MC8 parked on the learn key first, feet off before the press, one PC 0', () => {
  const steps = trialLearnSteps();
  assert.equal(steps.length, 4);
  assert.match(steps[0], /bank 30, page 3, switch G \(LF CH14\)/);
  assert.match(steps[1], /Hold down \*\*both\*\* of its footswitches, plug the power back in, then \*\*let go\*\*/);
  assert.match(steps[2], /PC 0 on channel 14/);
  assert.match(trial.TRIAL_LEARN_NOTES.join(' '), /while both footswitches are held \*\*saves\*\* a preset/);
  assert.match(trial.TRIAL_LEARN_NOTES.join(' '), /not tested/);
  assert.equal(lfBtn(30, 'W'), 'bank 30, page 3, switch G (LF CH14)');
  assert.equal(lfBtn(1, 'W'), 'bank 1, page 3, switch G (LOST+FOUND)');
  assert.equal(lfKey('B'), 'page 1, switch B (RESON)');
});

test('first checks in order, and the decision rule', () => {
  assert.deepEqual(trialChecks().map((c) => c.id), ['midi', 'foot', 'recipe', 'holds']);
  const [midi, foot, recipe, holds] = trialChecks();
  assert.match(midi.title, /Ring Active/);
  assert.match(foot.expect, /CC 103 = left and CC 102 = right/);
  assert.match(foot.do.join(' '), /page 2, switch A \(LEFT ON\)/);
  assert.match(recipe.do.join(' '), /page 1, switch B \(RESON\)/);
  assert.match(holds.do.join(' '), /page 2, switch D \(RIGHT HOLD\)/);
  const rule = trialDecision();
  assert.deepEqual(rule.map((r) => r.then), ['Keep it. Nothing else in the rig, or near its price, does that.', 'Sell it and buy a used Boss SY-1 or Meris Enzo for the pad alone.', 'Sell it.']);
  assert.match(rule[0].when, /resonator clicks.*page 1, switch B \(RESON\)/);
  assert.match(rule[1].when, /Only the synth pad.*page 1, switch C \(SYNTH\)/);
  assert.deepEqual([LF_VALUE.date, LF_VALUE.used], ['2026-11-15', '$380–400']);
  assert.deepEqual([LF_TRIAL.start, LF_TRIAL.end, LF_TRIAL.plan], ['2026-11-16', '2026-11-23', 'v13']);
});

// ───────────────────────────── the pages ─────────────────────────────

test('trial page: every section, the bank table by page and switch, reachable from the gear card and /mc8/v13', () => {
  assert.equal(TRIAL_PAGE, '/gear/lost-found/trial');
  assert.equal(TRIAL_LAB, `/mc8/lab/${LF_BANK}`);
  assert.equal(TRIAL_LOAD, '/mc8/v13');
  const page = readPage('gear/lost-found/trial.astro');
  for (const id of ['order', 'hookup', 'power', 'midi', 'learn', 'checks', 'keys', 'scenes', 'decide', 'after', 'unverified']) assert.ok(page.includes(`id="${id}"`), `#${id}`);
  assert.match(page, /\{MC8_PAGES_LINE\}/);
  assert.match(page, /p\{pg\.n\} \{keySwitch\(p\.key\)\}/, 'keys are shown as page and switch');
  assert.doesNotMatch(page, /(?<![$=])\{\s*(?:[\w.!?]+\.)?(?:key|letter)\s*\}/, 'no plan key printed as it is');
  assert.match(page, /LF_UNVERIFIED\.map/);
  assert.match(page, /lfEngineLine\('left', s\.left\)/);
  const gearPage = readPage('gear/[id].astro');
  assert.match(gearPage, /g\.id === 'lost-found' && <a class="btn" style="flex:none" href="\/gear\/lost-found\/trial">One-week trial<\/a>/);
  assert.match(gearPage, /g\.id === 'lost-found' && <LostFound \/>/);
  const card = readPage('../components/LostFound.astro');
  for (const s of ['LF_MODES.map', 'LF_HIDDEN.map', 'LF_DIPS.map', 'LF_VALUE.used', 'TRIAL_PAGE']) assert.ok(card.includes(s), s);
  assert.match(readPage('mc8/v13.astro'), /href=\{TRIAL_PAGE\}/);
  // The pages whose plan the trial bends say so, once each.
  for (const [f, key] of [['chain.astro', 'chain'], ['expression.astro', 'expression'], ['power.astro', 'power'], ['board.astro', 'board'], ['mc8/index.astro', 'mc8']] as const) {
    assert.match(readPage(f), new RegExp(`<LfTrialNote page="${key}" />`), f);
    assert.ok(TRIAL_FLAGS[key].length > 40);
  }
});

test('everything the trial writes: real buttons, real pages and anchors, no bare plan keys', () => {
  const text = [
    ...strings(Object.values(trial).filter((v) => typeof v !== 'function')),
    ...strings([trialChecks(), trialLearnSteps(), trialDecision()]),
    ...strings([LF_SCENES, LF_MODES, LF_DIPS, LF_HIDDEN, LF_UNVERIFIED, LF_CC_CHART]),
    ...bank.presets.map((p) => p.purpose),
    bank.purpose,
  ];
  let buttons = 0;
  let links = 0;
  for (const t of text) {
    buttons += checkButtons(t, 'lost-found');
    for (const href of pathsIn(t)) {
      checkLink(href, `lost-found: "${t.slice(0, 50)}"`);
      links++;
    }
    assert.doesNotMatch(t, /\b(?:[Pp]ress|[Hh]old|[Kk]ey|[Ss]witch|[Bb]utton) \*{0,2}[I-X]\b(?![’'/-])/, t.slice(0, 80));
    assert.doesNotMatch(t, new RegExp(`\\bbank ${LF_BANK} [A-X]\\b`), t.slice(0, 80));
  }
  assert.ok(buttons >= 15, `${buttons} buttons named`);
  assert.ok(links >= 8, `${links} site paths`);
  // Page and switch for every key of the bank, as the page table prints them.
  for (const p of bank.presets) assert.equal(lfKey(p.key), `page ${keyPage(p.key)}, switch ${keySwitch(p.key)} (${p.name})`);
});
