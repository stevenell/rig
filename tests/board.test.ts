import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GEAR } from '../src/data/gear.ts';
import { BOARD, CABLES, CIOKS_PLAN, CIOKS_RATING, LAYOUT, OUTLETS, RECOMMENDATION, SUPPLIES, XPND_VERDICT, boardLoad, cableTotals, powerBudget } from '../src/data/board.ts';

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

test('CIOKS alternative: one device per outlet, inside the DC7 v2 48 W budget', () => {
  const keys = CIOKS_PLAN.map((o) => `${o.unit}/${o.n}`);
  assert.equal(new Set(keys).size, keys.length);
  for (const o of CIOKS_PLAN) assert.ok(o.mA <= CIOKS_RATING, o.device);
  const all = powerBudget();
  assert.ok(all.total <= all.limit, `${all.total.toFixed(1)} W`);
  assert.ok(powerBudget({ includeOptional: false }).total < all.total);
});
test('board gear ids exist', () => {
  for (const g of [...LAYOUT.map((i) => i.gear), ...OUTLETS.map((o) => o.gear), ...CIOKS_PLAN.map((o) => o.gear)]) {
    if (g) assert.ok(ids.has(g), `unknown gear id ${g}`);
  }
});

test('board recommendation and cable totals are consistent', () => {
  assert.ok(SUPPLIES.some((s) => s.id === RECOMMENDATION.overall && s.pick === 'overall'));
  assert.ok(SUPPLIES.some((s) => s.id === RECOMMENDATION.alternative && s.pick === 'alternative'));
  const t = cableTotals();
  assert.ok(t.lo > 0 && t.lo <= t.hi && t.maybeLo <= t.lo && t.maybeHi <= t.hi);
  assert.ok(CABLES.every((c) => c.each[0] <= c.each[1]));
});

test('Pitch Fork+ on CS11 output 6 and in the layout; no bass-corner or vocal device on board outlets', () => {
  const pf = OUTLETS.find((o) => o.gear === 'pitch-fork-plus')!;
  assert.deepEqual([pf.unit, pf.n, pf.mA], ['CS11', 6, 120]);
  assert.equal(RECOMMENDATION.overall, 'cs11-xp5');
  for (const g of ['ex-p', 'ex-p-2', 'ampero-press-25k']) assert.equal(LAYOUT.find((i) => i.gear === g)?.row, 'floor', g);
  assert.ok(LAYOUT.some((i) => i.gear === 'pitch-fork-plus'));
  for (const g of ['echomaster', 'fig-fumb', 'tuner-bass', 'fender-rumble-25']) assert.ok(!OUTLETS.some((o) => o.gear === g), g);
  assert.equal(XPND_VERDICT.have, 'xpnd2');
});