import test from 'node:test';
import assert from 'node:assert/strict';
import { BANKS, allOff } from '../src/data/mc8.ts';
import { LVX, LVX_SLOTS, lvxBySlot } from '../src/data/lvx.ts';
import { BUILD_TARGETS } from '../src/data/mc8-build.ts';
import { gearById } from '../src/data/gear.ts';

const planMsgs = () => BANKS.flatMap((b) => [...(b.onEnter ?? []), ...b.presets.flatMap((p) => p.msgs)]);

test('LVX: on ch 9, incoming, between the ACS1 and the NightSky in the chain', () => {
  const g = gearById('lvx')!;
  assert.equal(g.midi?.plannedChannel, 9);
  assert.equal(g.status, 'incoming');
  assert.deepEqual(['acs1', 'lvx', 'nightsky'].map((id) => gearById(id)!.chainOrder), [9, 10, 11]);
});

test('LVX slots are unique, past the factory presets, and every one has a BUILD button', () => {
  const slots = LVX_SLOTS.map((s) => s.slot);
  assert.equal(new Set(slots).size, slots.length);
  assert.deepEqual(Object.values(LVX).sort((a, b) => a - b), [...slots].sort((a, b) => a - b));
  for (const n of slots) {
    assert.ok(n >= 82 && n <= 99, `slot ${n}`);
    assert.ok(BUILD_TARGETS.some((t) => t.device === 'lvx' && t.slot === n), `build button for ${n}`);
  }
});

test('the plan never sends PC 0 to the LVX, and every LVX PC is a mapped slot', () => {
  const pcs = planMsgs().filter((m) => m.device === 'lvx' && m.type === 'PC');
  assert.ok(pcs.length > 15);
  for (const m of pcs) assert.ok(m.n !== 0 && lvxBySlot(m.n!), `PC ${m.n}`);
  assert.ok(allOff().some((m) => m.device === 'lvx' && m.n === 14 && m.v === 0), 'all off bypasses the LVX');
});

test('each slot\u2019s MC8 buttons exist and load that slot', () => {
  for (const s of LVX_SLOTS) {
    for (const { bank, key } of s.mc8) {
      const p = BANKS.find((b) => b.n === bank)?.presets.find((x) => x.key === key);
      assert.ok(p, `${s.name}: ${bank}${key}`);
      assert.ok(p.msgs.some((m) => m.device === 'lvx' && m.type === 'PC' && m.n === s.slot), `${bank}${key} loads ${s.slot}`);
    }
  }
});
