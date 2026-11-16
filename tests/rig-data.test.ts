import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GEAR, gearById } from '../src/data/gear.ts';
import { ALL_OUTPUTS, BASS_RIG_POWER, CS11, CS11_OUTPUTS, LOADS, SYNTH_POWER, VOCAL_POWER, XP5, loadFor, outputUse, powerSummary, synthDcLoad } from '../src/data/power.ts';
import { AUDIO_LANES, BASS_LANES, CONTROL_LANES, MIDI_LANES, VOCAL_LANES } from '../src/data/chain.ts';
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

test('CS11 + XP5 plan: one device per output, high-current loads on 500 mA outputs, totals under capacity', () => {
  const used = LOADS.filter((l) => l.output).map((l) => l.output);
  assert.equal(new Set(used).size, used.length);
  for (const id of used) assert.ok(ALL_OUTPUTS.some((o) => o.id === id), id);
  for (const l of LOADS.filter((x) => x.output)) {
    assert.ok(!outputUse(l.output!).over, `${l.device} fits its output`);
  }
  for (const d of ['mc8', 'lvx', 'acs1', 'pog3', 'ridge', 'moho']) {
    assert.equal(outputUse(loadFor(d)!.output!).output.mA, 500, `${d} needs a 500 mA output`);
  }
  const s = powerSummary();
  assert.ok(s.cs11 <= CS11.labelTotal);
  assert.ok(s.xp5 <= XP5.labelTotal);
  assert.ok(s.used < CS11.labelTotal, 'combined load fits even if the XP5 counts against the CS11');
  assert.equal(loadFor('pitch-fork-plus')?.output, 'o9');
  assert.equal(loadFor('hm300')?.mA, 30);
  for (const d of ['nightsky', 'rc505', 'cleanbox', 'kali-lp8', 'frfr-go', 'vt12', 'keystep37', 'alesis-kit', 'oraimo-s120', ...SYNTH_POWER.devices]) {
    assert.equal(LOADS.find((l) => l.device === d)?.output, undefined, `${d} must not be on the board supply`);
  }
});

test('bass rig: tuner + Fig Fumb are off the CS11 with an unknown supply, and the chain matches', () => {
  for (const d of BASS_RIG_POWER.devices) {
    const l = loadFor(d);
    assert.ok(l, d);
    assert.equal(l.output, undefined, `${d} must not be on the CS11`);
    assert.equal(l.supply, 'UNKNOWN');
    assert.equal(l.volts, '9 V');
    assert.ok(l.mA && l.mA > 0);
  }
  assert.equal(loadFor('tuner')?.output, 'o4');
  assert.equal(loadFor('tuner')?.mA, 20);
  assert.deepEqual(
    BASS_LANES[0].nodes.map((n) => n.gear),
    ['schecter-stiletto-extreme-4', 'tuner-bass', 'fig-fumb', 'fender-rumble-25'],
  );
});

test('every chain diagram box links to a real gear entry', () => {
  for (const lane of [...AUDIO_LANES, ...BASS_LANES, ...MIDI_LANES, ...CONTROL_LANES]) {
    for (const n of lane.nodes) if (n.gear) assert.ok(gearById(n.gear), `${lane.title}: ${n.gear}`);
  }
});

test('MC8 scene overrides include the gate, boost, NightSky globals and fake-bass voice levels', () => {
  const find = (device: string, what: string) => SCENE_OVERRIDES.find((o) => o.device === device && o.what === what);
  const gate = find('acs1', 'CC 89');
  assert.ok(gate);
  for (const v of ['93', '127', '0']) assert.ok(gate.values.includes(v), `gate value ${v}`);
  assert.ok(find('acs1', 'CC 31'));
  assert.ok(find('nightsky', 'CC 60'));
  assert.ok(find('nightsky', 'CC 63'));
  for (const n of [111, 112, 113, 114, 115, 116]) assert.ok(find('pog3', `CC ${n}`), `POG3 CC${n}`);
  assert.deepEqual([...find('pog3', 'CC 113')!.values].sort(), ['0', '127', '40'], 'fake bass full, SWE SUB ~30%, BASS OCT+ off');
});

test('expression ranges come from the plan', () => {
  assert.ok(EXP_RANGES.some((e) => e.device === 'acs1' && e.cc === 22 && e.range === '0–105'));
  assert.ok(EXP_RANGES.some((e) => e.device === 'tensor' && e.cc === 23 && e.range === '0–90'));
});

test('Pitch Fork+ is second in the guitar chain (tuner, PF+, HM300, Ridge, ...) and on CS11 output 9', () => {
  const guitar = AUDIO_LANES.find((l) => l.title.startsWith('Guitar'))!;
  const order = guitar.nodes.map((n) => n.gear).filter(Boolean);
  const start = order.indexOf('tuner');
  assert.deepEqual(order.slice(start, start + 11), ['tuner', 'pitch-fork-plus', 'hm300', 'ridge', 'moho', 'elipse', 'pog3', 'tensor', 'acs1', 'lvx', 'nightsky']);
  const orders = order.slice(start, start + 11).map((id) => gearById(id!)!.chainOrder!);
  assert.deepEqual(orders, [...orders].sort((a, b) => a - b), 'gear chainOrder follows the lane');
  assert.equal(new Set(orders).size, orders.length);
  const pf = loadFor('pitch-fork-plus')!;
  assert.equal(pf.output, 'o9');
  assert.ok(pf.mA >= 120);
  assert.equal(gearById('pitch-fork-plus')!.midi, null);
});

test('Echo Master and the bass corner are off the board supply, each with its own power', () => {
  const echo = loadFor('echomaster')!;
  assert.equal(echo.output, undefined);
  assert.match(echo.supply, /own/i);
  assert.deepEqual(VOCAL_POWER.devices, ['echomaster']);
  for (const d of ['fig-fumb', 'tuner-bass']) {
    const l = loadFor(d);
    if (l) assert.equal(l.output, undefined, d);
  }
  assert.ok(!AUDIO_LANES.some((l) => l.nodes.some((n) => n.gear === 'echomaster')), 'vocal is its own section');
  const vocal = VOCAL_LANES[0].nodes.map((n) => n.gear);
  assert.deepEqual(vocal.slice(0, 3), ['pyle-mics', 'echomaster', 'rc505']);
});

test('KeyStep is the 37 mk2: USB-C only, menu clock, mk2 manual', () => {
  const ks = gearById('keystep37')!;
  assert.equal(ks.name, 'KeyStep 37 mk2');
  assert.match(ks.io!, /USB-C/);
  assert.match(ks.io!, /Mod 1, Mod 2/);
  assert.doesNotMatch(`${ks.power} ${ks.midi!.clock}`, /USB-B|12 V|DIP/);
  const load = loadFor('keystep37')!;
  assert.equal(load.output, undefined);
  assert.equal(load.mA, 500);
  assert.match(load.plug, /USB-C/);
  const manuals = manifest.entries.filter((e: { device: string; file: string | null }) => e.device === 'keystep37' && e.file);
  assert.deepEqual(manuals.map((e: { file: string }) => e.file), ['keystep37/mk2-manual.pdf']);
  const lane = MIDI_LANES[0].nodes.find((n) => n.gear === 'keystep37')!;
  assert.match(lane.label, /mk2/);
  assert.doesNotMatch(lane.sub ?? '', /DIP/);
});
test('synth desk power: three Volcas inside the Volca Mix DC OUT budget, Thru5 on USB', () => {
  for (const d of SYNTH_POWER.devices) assert.ok(loadFor(d), d);
  assert.equal(loadFor('volca-drum')?.mA, 344);
  assert.equal(loadFor('midi-thru5')?.mA, 4);
  assert.match(loadFor('midi-thru5')!.plug, /USB/);
  const dc = synthDcLoad();
  assert.ok(dc > 0 && dc <= SYNTH_POWER.dcOutLimit, `${dc} mA of ${SYNTH_POWER.dcOutLimit}`);
  for (const p of SYNTH_POWER.parts) assert.ok(p.qty > 0 && p.price[0] <= p.price[1], p.item);
});
