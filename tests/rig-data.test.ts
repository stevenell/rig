import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GEAR, gearById } from '../src/data/gear.ts';
import { CS11, CS11_OUTPUTS, LOADS, outputUse, powerSummary } from '../src/data/power.ts';
import { EXP_RANGES, SCENE_OVERRIDES } from '../src/data/overrides.ts';

const manifest = JSON.parse(readFileSync(new URL('../docs/manuals/manifest.json', import.meta.url), 'utf8'));

test('gear ids are unique', () => {
  const ids = GEAR.map((g) => g.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('every power load and manual points at a real gear entry', () => {
  for (const l of LOADS) assert.ok(gearById(l.device), `power: ${l.device}`);
  for (const e of manifest.entries) assert.ok(gearById(e.device), `manual: ${e.device}`);
});

test('CS11 output labels add up to 3450 mA', () => {
  assert.equal(
    CS11_OUTPUTS.reduce((s, o) => s + o.mA, 0),
    CS11.labelTotal,
  );
});

test('CS11 plan: one device per output, high-current loads on 500 mA outputs, total under capacity', () => {
  const used = LOADS.filter((l) => l.output).map((l) => l.output);
  assert.equal(new Set(used).size, used.length);
  for (const id of used) assert.ok(CS11_OUTPUTS.some((o) => o.id === id), id);
  for (const l of LOADS.filter((x) => x.output && (x.mA ?? 0) > 400)) {
    assert.equal(outputUse(l.output!).output.mA, 500, `${l.device} needs a high-current output`);
  }
  assert.ok(powerSummary().used < CS11.labelTotal);
  for (const d of ['rc505', 'frfr-go', 'vt12', 'volca-keys', 'keystep37', 'alesis-kit']) {
    assert.equal(LOADS.find((l) => l.device === d)?.output, undefined, `${d} must not be on the CS11`);
  }
});

test('MC8 scene overrides include the gate, boost, NightSky globals and fake-bass voice levels', () => {
  const find = (device: string, what: string) => SCENE_OVERRIDES.find((o) => o.device === device && o.what === what);
  const gate = find('acs1', 'CC 89');
  assert.ok(gate);
  for (const v of ['93', '97', '0']) assert.ok(gate.values.includes(v), `gate value ${v}`);
  assert.ok(find('acs1', 'CC 31'));
  assert.ok(find('nightsky', 'CC 60'));
  assert.ok(find('nightsky', 'CC 63'));
  for (const n of [111, 112, 113, 114, 115, 116]) assert.ok(find('pog3', `CC ${n}`), `POG3 CC${n}`);
  assert.equal(find('pog3', 'CC 113')!.values.join(), '127');
});

test('expression ranges come from the plan', () => {
  assert.ok(EXP_RANGES.some((e) => e.device === 'acs1' && e.cc === 22 && e.range === '0–105'));
  assert.ok(EXP_RANGES.some((e) => e.device === 'tensor' && e.cc === 23 && e.range === '0–90'));
});
