import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GEAR } from '../src/data/gear.ts';
import { BOARD, BOARD_SOURCES, CABLES, LAYOUT, MOUNTING, OUTLETS, SUPPLY, XPND, XPND_FACTS, XPND_JOINT, XPND_VERDICT, UNCERTAIN, boardLoad, cableTotals } from '../src/data/board.ts';
import { LOADS } from '../src/data/power.ts';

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

test('supplies sit under the fixed (right) section, clear of the telescoping joint, and do not overlap', () => {
  assert.equal(XPND_JOINT.telescopes, 'left');
  assert.ok(XPND_JOINT.fromX < XPND_JOINT.toX && XPND_JOINT.toX < BOARD.w);
  const under = LAYOUT.filter((i) => i.row === 'under');
  for (const id of ['cs11', 'xp5']) {
    const i = under.find((u) => u.id === id)!;
    assert.ok(i.x >= XPND_JOINT.toX, `${id} starts at ${i.x}, right of the joint band (${XPND_JOINT.toX})`);
    assert.ok(i.x + i.w <= BOARD.w && i.y >= 0 && i.y + i.d <= BOARD.d, `${id} is under the board`);
  }
  for (const a of under) {
    for (const b of under) {
      if (a === b) continue;
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.d <= b.y || b.y + b.d <= a.y;
      assert.ok(apart, `${a.id} overlaps ${b.id} under the board`);
    }
  }
});

test('CS11 DC cables come from the box: 2× DC26, 2× DC22, 4× DC18, 3× DC12, none used twice', () => {
  const box: Record<string, number> = { DC26: 2, DC22: 2, DC18: 4, DC12: 3 };
  const used: Record<string, number> = {};
  for (const l of LOADS.filter((x) => x.output?.startsWith('o'))) {
    const kind = l.cable!.match(/DC\d+/)![0];
    used[kind] = (used[kind] ?? 0) + 1;
  }
  for (const [k, n] of Object.entries(used)) assert.ok(n <= (box[k] ?? 0), `${n}× ${k} of ${box[k] ?? 0} in the box`);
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

test('Pitch Fork+ on CS11 output 6 and in the layout; no bass-corner or vocal device on board outlets', () => {
  const pf = OUTLETS.find((o) => o.gear === 'pitch-fork-plus')!;
  assert.deepEqual([pf.unit, pf.n, pf.mA], ['CS11', 6, 120]);
  for (const g of ['ex-p', 'ex-p-2', 'ampero-press-25k']) assert.equal(LAYOUT.find((i) => i.gear === g)?.row, 'floor', g);
  assert.ok(LAYOUT.some((i) => i.gear === 'pitch-fork-plus'));
  for (const g of ['echomaster', 'fig-fumb', 'tuner-bass', 'fender-rumble-25']) assert.ok(!OUTLETS.some((o) => o.gear === g), g);
  assert.equal(XPND_VERDICT.have, 'xpnd2');
});