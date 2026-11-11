import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GEAR } from '../src/data/gear.ts';
import { BOARD, BOARD_SOURCES, BUILD_ORDER, CABLES, DC_CABLE_MM, DC_CABLE_POOL, LAYOUT, MOUNTING, OUTLETS, SUPPLY, XPND, XPND_FACTS, XPND_JOINT, XPND_VERDICT, UNCERTAIN, boardLoad, cableTotals, dclinkReach, powerRuns, signalRuns } from '../src/data/board.ts';
import { LOADS, loadFor, outputUse } from '../src/data/power.ts';

const ids = new Set(GEAR.map((g) => g.id));

test('board layout items sit on the board and do not overlap', () => {
  const onBoard = LAYOUT.filter((i) => i.row === 'back' || i.row === 'front');
  for (const i of onBoard) {
    assert.ok(i.x >= 0 && i.y >= 0, `${i.id} starts on the board`);
    assert.ok(i.x + i.w <= BOARD.w, `${i.id} fits the board width`);
    assert.ok(i.y + i.d <= BOARD.d, `${i.id} fits the board depth`);
  }
  for (const a of onBoard) {
    for (const b of onBoard) {
      if (a === b) continue;
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.d <= b.y || b.y + b.d <= a.y;
      assert.ok(apart, `${a.id} overlaps ${b.id}`);
    }
  }
  for (const i of LAYOUT.filter((i) => i.row === 'floor')) assert.ok(i.y >= BOARD.d, `${i.id} is in front of the board`);
});

test('board fits at 31" with the POG3 at its measured 181 × 146 mm', () => {
  assert.equal(BOARD.w, 787, '31" full extension');
  const pog3 = LAYOUT.find((i) => i.id === 'pog3')!;
  assert.deepEqual([pog3.w, pog3.d], [181, 146]);
  assert.equal(pog3.uncertain, undefined, 'POG3 width is measured, not uncertain');
  for (const row of ['back', 'front'] as const) {
    const items = LAYOUT.filter((i) => i.row === row);
    const used = items.reduce((s, i) => s + i.w, 0);
    assert.ok(used <= BOARD.w, `${row} row: ${used} mm of pedals on ${BOARD.w}`);
  }
  const back = LAYOUT.filter((i) => i.row === 'back');
  const front = LAYOUT.filter((i) => i.row === 'front');
  const backEnd = Math.max(...back.map((i) => i.y + i.d));
  const frontStart = Math.min(...front.map((i) => i.y));
  assert.ok(frontStart - backEnd >= 40, `cable channel ${frontStart - backEnd} mm`);
});

test('as built: MOD 2 and CS11 on the fixed (right) section, XP5 on the telescoping section, none on the joint or overlapping', () => {
  assert.equal(XPND_JOINT.telescopes, 'left');
  assert.ok(XPND_JOINT.fromX < XPND_JOINT.toX && XPND_JOINT.toX < BOARD.w);
  const under = LAYOUT.filter((i) => i.row === 'under');
  for (const i of under) {
    assert.ok(i.x >= 0 && i.x + i.w <= BOARD.w && i.y >= 0 && i.y + i.d <= BOARD.d, `${i.id} is under the board`);
    assert.match(i.uncertain ?? '', /as built, estimated/i, `${i.id} position is marked as an estimate`);
  }
  const at = (id: string) => under.find((u) => u.id === id)!;
  for (const id of ['cs11', 'mod2']) assert.ok(at(id).x >= XPND_JOINT.toX, `${id} starts at ${at(id).x}, on the fixed section (from ${XPND_JOINT.toX})`);
  const xp5 = at('xp5');
  assert.ok(xp5.x + xp5.w <= XPND_JOINT.fromX, `XP5 ends at ${xp5.x + xp5.w}, on the telescoping section (before ${XPND_JOINT.fromX})`);
  assert.match(xp5.note!, /before collapsing/);
  const cs11 = at('cs11');
  assert.ok(cs11.w > cs11.d, 'CS11 runs lengthwise along the rear');
  assert.ok(cs11.y < 10 && at('mod2').y === 0, 'CS11 and MOD 2 sit at the rear edge');
  assert.ok(cs11.x + cs11.w <= at('mod2').x, 'CS11 is left of the MOD 2');
  assert.match(cs11.note!, /floor/);
  assert.match(cs11.uncertain!, /rock/);
  for (const a of under) {
    for (const b of under) {
      if (a === b) continue;
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.d <= b.y || b.y + b.d <= a.y;
      assert.ok(apart, `${a.id} overlaps ${b.id} under the board`);
    }
  }
});

test('DC cables come from the two boxes (2× DC26, 2× DC22, 7× DC18, 5× DC12), none used twice', () => {
  assert.deepEqual(DC_CABLE_POOL, { DC26: 2, DC22: 2, DC18: 4 + 3, DC12: 3 + 2 });
  const used: Record<string, number> = {};
  for (const l of LOADS.filter((x) => x.output)) {
    const kind = l.cable!.match(/DC\d+/)![0];
    used[kind] = (used[kind] ?? 0) + 1;
  }
  for (const [k, n] of Object.entries(used)) assert.ok(n <= (DC_CABLE_POOL as Record<string, number>)[k], `${n}× ${k} of ${(DC_CABLE_POOL as Record<string, number>)[k]} in the boxes`);
});

test('every DC run reaches with modest slack, and the DCLINK reaches the XP5', () => {
  const runs = powerRuns();
  assert.equal(runs.length, LOADS.filter((l) => l.output).length);
  for (const r of runs) {
    assert.ok(r.slackMm >= 30, `${r.device} on ${r.output}: ${r.cable} is ${DC_CABLE_MM[r.cable]} mm for a ${r.runMm} mm run`);
    assert.ok(r.slackMm <= 220, `${r.device} on ${r.output}: ${r.slackMm} mm spare, use a shorter cable`);
  }
  for (const d of ['tensor', 'lvx', 'pog3', 'acs1', 'elipse']) assert.equal(loadFor(d)!.output![0], 'x', `${d} is on the XP5, nearest it`);
  const link = dclinkReach();
  assert.ok(link.best < link.worst && link.slack >= 50, `DCLINK worst case ${link.worst} mm of ${link.cable}`);
});

test('as built: ACS1 front-left, LVX beside it in the NightSky\u2019s old spot, NightSky off the board', () => {
  const front = LAYOUT.filter((i) => i.row === 'front').sort((a, b) => a.x - b.x).map((i) => i.id);
  assert.deepEqual(front.slice(0, 3), ['acs1', 'lvx', 'mc8']);
  const at = (id: string) => LAYOUT.find((i) => i.id === id)!;
  assert.ok(at('acs1').chain! < at('lvx').chain!, 'ACS1 feeds the LVX');
  assert.ok(!LAYOUT.some((i) => i.gear === 'nightsky'), 'NightSky is on the synth desk');
  assert.deepEqual([at('acs1').w, at('acs1').d, at('lvx').w, at('lvx').d], [74, 124, 184, 114], 'own sizes kept');
  for (const [a, b, gap] of [['acs1', 'lvx', 10], ['lvx', 'mc8', 4]] as const) assert.ok(at(a).x + at(a).w + gap <= at(b).x, `${a} leaves a ${gap} mm gap to ${b}`);
  assert.match(at('lvx').uncertain!, /jack order/i);
  assert.equal(loadFor('acs1')!.output, 'x4');
  assert.equal(loadFor('lvx')!.output, 'x2');
  assert.match(loadFor('acs1')!.cable!, /^DC26/, 'ACS1 takes the spare DC26 in the corner');
  assert.match(loadFor('lvx')!.cable!, /^DC22/, 'LVX takes the NightSky\u2019s old DC22');
  const ns = loadFor('nightsky')!;
  assert.equal(ns.output, undefined, 'NightSky is off the board supply');
  assert.equal(ns.cable, undefined);
  assert.match(ns.supply, /Strymon 9 V/);
  assert.ok(!powerRuns().some((r) => r.device === 'nightsky'));
  assert.equal(outputUse('o2').loads.length, 0, 'CS11 output 2 is free again');
});

test('signal runs to the ACS1, LVX and MC8 reach with modest slack, and the cable list uses them', () => {
  const runs = signalRuns();
  for (const r of runs) assert.ok(r.slackMm >= 50, `${r.id}: ${r.cableMm} mm cable for a ${r.runMm} mm run`);
  for (const c of CABLES.filter((c) => c.run)) {
    const r = runs.find((x) => x.id === c.run);
    assert.ok(r, `${c.route}: unknown run ${c.run}`);
    const m = c.length.match(/^([\d.]+) (cm|m)/)!;
    assert.equal(Number(m[1]) * (m[2] === 'm' ? 1000 : 10), r!.cableMm, `${c.run}: list says ${c.length}`);
  }
  assert.deepEqual(new Set(CABLES.filter((c) => c.run).map((c) => c.run)), new Set(runs.map((r) => r.id)));
  const lvxMod = runs.find((r) => r.id === 'lvx-mod')!;
  assert.equal(lvxMod.runMm, Math.max(...runs.map((r) => r.runMm)), 'LVX → MOD is the longest run');
  assert.equal(lvxMod.cableMm, 1200, `LVX → MOD ${lvxMod.runMm} mm on the existing 1.2 m leads`);
});

test('board chain numbers are unique', () => {
  const chain = LAYOUT.filter((i) => i.chain != null).map((i) => i.chain);
  assert.equal(new Set(chain).size, chain.length);
});

test('board outlets: one row per CS11/XP5 output, each within its rating', () => {
  assert.equal(OUTLETS.length, 16);
  const keys = OUTLETS.map((o) => `${o.unit}/${o.n}`);
  assert.equal(new Set(keys).size, keys.length);
  for (const o of OUTLETS) assert.ok(o.mA <= o.rating, `${o.device} draws ${o.mA} of ${o.rating}`);
  const l = boardLoad();
  assert.ok(l.cs11 <= l.cs11Limit && l.xp5 <= l.xp5Limit && l.total < l.cs11Limit);
  assert.ok(boardLoad({ includeOptional: false }).total <= l.total);
  assert.ok(!OUTLETS.some((o) => o.gear?.startsWith('volca')), 'the Volcas are powered on the synth desk');
});

test('board gear ids exist', () => {
  for (const g of [...LAYOUT.map((i) => i.gear), ...OUTLETS.map((o) => o.gear)]) {
    if (g) assert.ok(ids.has(g), `unknown gear id ${g}`);
  }
});

test('XP5 is owned: no CIOKS options, no supply in the cost total', () => {
  const xp5 = GEAR.find((g) => g.id === 'truetone-xp5')!;
  assert.equal(xp5.status, 'owned');
  assert.match(SUPPLY.whyXp5, /XP5/);
  const text = JSON.stringify([SUPPLY, XPND, XPND_FACTS, UNCERTAIN, CABLES, Object.values(BOARD_SOURCES)]);
  assert.doesNotMatch(text, /cioks/i);
  assert.ok(!CABLES.some((c) => /XP5/.test(c.item) && c.owned !== 'included'), 'XP5 items are in the box, not bought');
});

test('board cable totals are consistent', () => {
  const t = cableTotals();
  assert.ok(t.lo > 0 && t.lo <= t.hi && t.maybeLo <= t.lo && t.maybeHi <= t.hi);
  assert.ok(t.maybeLo + t.optionalLo <= t.lo && t.optionalHi <= t.hi);
  assert.ok(CABLES.every((c) => c.each[0] <= c.each[1]));
});

test('MOD 2 V2 and Velcro are owned: out of the totals; Dual Lock is an optional low-cost line', () => {
  assert.equal(GEAR.find((g) => g.id === 'rockboard-mod2')?.status, 'owned');
  assert.equal(LAYOUT.find((i) => i.id === 'mod2')?.gear, 'rockboard-mod2');
  const mod2 = CABLES.find((c) => /MOD 2/.test(c.item))!;
  assert.equal(mod2.owned, 'owned');
  const dual = CABLES.find((c) => /Dual Lock/.test(c.item))!;
  assert.ok(dual.optional && dual.each[1] <= 15);
  const t = cableTotals();
  assert.deepEqual([t.optionalLo, t.optionalHi], dual.each);
  const withoutOwned = CABLES.filter((c) => c.owned !== 'owned' && c.owned !== 'included' && !c.future);
  assert.equal(t.hi, withoutOwned.reduce((s, c) => s + c.qty * c.each[1], 0));
  assert.ok(MOUNTING.steps.some((s) => /isopropyl/.test(s) && /24 h/.test(s)));
  assert.ok(MOUNTING.steps.some((s) => /CS11 and the XP5/.test(s) && /strap/.test(s)));
});

test('patch bay runs from the MOD 2 inner face: lengths rechecked, CS11 mains direct, mounting marked done', () => {
  const route = (re: RegExp) => CABLES.find((c) => re.test(c.route))!;
  assert.equal(route(/LVX L\/R out → MOD/).length, '1.2 m (4 ft)');
  assert.equal(route(/LVX MIDI Out \(THRU\) → MOD MIDI 1/).length, '1 m');
  assert.equal(route(/MOD MIDI 1 \(outside\) → NightSky/).length, '3 m');
  assert.ok(!CABLES.some((c) => /DC extension/.test(c.item)), 'no DC extension to the NightSky');
  assert.equal(route(/MOD jack A/).length, '45 cm (18")');
  assert.ok(!CABLES.some((c) => /IEC C13 lead/.test(c.item)), 'no MOD → CS11 jumper to buy');
  assert.match(route(/One Beat strip A AC 1/).route, /CS11 IEC inlet directly/);
  assert.deepEqual(BUILD_ORDER.map((s) => !!s.done).slice(0, 3), [true, true, false], 'length and underneath mounting are done');
  assert.ok(MOUNTING.asBuilt.some((s) => /rock/.test(s)));
});

test('Pitch Fork+ on CS11 output 9 and in the layout; no bass-corner or vocal device on board outlets', () => {
  const pf = OUTLETS.find((o) => o.gear === 'pitch-fork-plus')!;
  assert.deepEqual([pf.unit, pf.n, pf.mA], ['CS11', 9, 120]);
  for (const g of ['ex-p', 'ex-p-2', 'ampero-press-25k']) assert.equal(LAYOUT.find((i) => i.gear === g)?.row, 'floor', g);
  assert.ok(LAYOUT.some((i) => i.gear === 'pitch-fork-plus'));
  for (const g of ['echomaster', 'fig-fumb', 'tuner-bass', 'fender-rumble-25']) assert.ok(!OUTLETS.some((o) => o.gear === g), g);
  assert.equal(XPND_VERDICT.have, 'xpnd2');
});