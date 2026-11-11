import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gearById } from '../src/data/gear.ts';
import { LOADS, NIGHTSKY_POWER, ORAIMO_SPARE, STRIP, STRIPS, STRIP_NOTES, allStripPorts, loadFor, stripById, stripOf, stripAcWatts, stripUsbLoad } from '../src/data/power.ts';
import { DESK, DESK_CABLES, DESK_KALIS, DESK_LAYOUT, DESK_RACK, DESK_STRIP, DESK_STRIP_B } from '../src/data/desk.ts';
import { SHOPPING } from '../src/data/chain.ts';

const ports = allStripPorts();
const stripsOf = (d: string) => [...new Set(stripOf(d).map((p) => p.strip))];

test('two One Beat strips, each 6 AC + 2 USB-C + 2 USB-A ports listed once', () => {
  assert.deepEqual(STRIPS.map((s) => [s.id, s.status]), [['a', 'owned'], ['b', 'planned']]);
  const ids = ports.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length, 'port ids are unique');
  for (const s of STRIPS) {
    const labels = s.ports.map((p) => p.port);
    assert.equal(new Set(labels).size, labels.length, `${s.id}: port labels are unique`);
    const count = (k: string) => s.ports.filter((p) => p.kind === k).length;
    assert.deepEqual([count('AC'), count('USB-C'), count('USB-A')], [6, 2, 2], `strip ${s.id}`);
    assert.ok(s.ports.every((p) => p.id.startsWith(`${s.id}-`)), `${s.id}: port ids carry the strip`);
    assert.ok(gearById(s.device), `gear for strip ${s.id}`);
  }
  assert.equal(gearById('one-beat-strip-b')!.status, 'planned');
});

test('split: board-side gear on A, desk gear on B, one Kali on each, nothing double-booked', () => {
  const devices = ports.filter((p) => p.device).map((p) => p.device!);
  const single = devices.filter((d) => d !== 'kali-lp8');
  assert.equal(new Set(single).size, single.length, `double-booked: ${devices.join(', ')}`);
  assert.deepEqual(stripOf('kali-lp8').map((p) => p.strip), ['a', 'b'], 'one Kali per strip');
  for (const d of devices) assert.ok(gearById(d), `unknown gear ${d}`);
  for (const d of ['truetone-cs11', 'rc505', 'nightsky', 'spark-link']) assert.deepEqual(stripsOf(d), ['a'], `${d} on strip A`);
  for (const d of ['volca-mix', 'rolls-mx28', 'keystep37', 'midi-thru5']) assert.deepEqual(stripsOf(d), ['b'], `${d} on strip B`);
  assert.ok(!devices.includes(ORAIMO_SPARE.device), 'the oraimo is never plugged into a strip');
  for (const s of STRIPS) assert.ok(!devices.includes(s.device), 'no strip into a strip');
  assert.ok(!devices.includes('frfr-go'), 'the FRFR-GO is being sold');
});

test('strip loads fit: USB under the shared 3.1 A and each port maximum, AC well under the cord rating', () => {
  for (const p of ports.filter((x) => x.kind !== 'AC')) {
    const max = p.kind === 'USB-C' ? STRIP.usbCMaxMA : STRIP.usbAMaxMA;
    assert.ok((p.mA ?? 0) <= max, `${p.id}: ${p.mA} mA of ${max}`);
    assert.equal(p.watts, undefined, `${p.id} is USB`);
  }
  for (const p of ports.filter((x) => x.kind === 'AC')) assert.equal(p.mA, undefined, `${p.id} is AC`);
  for (const s of STRIPS) {
    assert.ok(stripUsbLoad(s) <= STRIP.usbSharedMA, `${s.id}: ${stripUsbLoad(s)} mA with charging`);
    assert.ok(stripUsbLoad(s, { withCharging: false }) <= stripUsbLoad(s));
    assert.ok(stripAcWatts(s) > 0 && stripAcWatts(s) < STRIP.acLimitW * 0.5);
    assert.ok(s.capacity[0].includes(`about ${stripAcWatts(s)} W`), `${s.id}: capacity text matches the AC total`);
  }
  const b = stripById('b');
  assert.ok(stripUsbLoad(b, { withCharging: false }) >= loadFor('keystep37')!.mA!, 'the KeyStep is live on B');
  const joyo = loadFor('joyo-jw06')!.mA!;
  assert.ok(stripUsbLoad(stripById('a')) + joyo > STRIP.usbSharedMA * 0.95, 'the JOYO case would leave no USB margin on A: it stays on the oraimo');
});

test('grounding: both strips on one outlet, never strip-to-strip', () => {
  const g = STRIP_NOTES.grounding.join(' ');
  assert.match(g, /same wall outlet/);
  assert.match(g, /Never plug strip B into strip A/);
  assert.match(g, /myonebeat|One Beat/);
  assert.ok(STRIP_NOTES.buy.some((x) => /Strip B/.test(x)));
});

test('NightSky: own 9 V center-negative adapter on strip A, off the board supply', () => {
  const ns = loadFor('nightsky')!;
  assert.equal(ns.output, undefined);
  assert.match(ns.supply, /Strymon 9 V/);
  assert.match(NIGHTSKY_POWER.spec, /9 V/);
  assert.match(NIGHTSKY_POWER.spec, /center-negative/);
  assert.match(NIGHTSKY_POWER.spec, /300 mA/);
  assert.equal(NIGHTSKY_POWER.options.length, 2);
  for (const o of NIGHTSKY_POWER.options) assert.ok(o.price > 0 && /^https:/.test(o.url));
  assert.ok(!SHOPPING.some((s) => /DC extension/.test(s.item)), 'no DC extension to buy');
  assert.ok(SHOPPING.some((s) => /Strymon 9V/.test(s.item)));
  assert.ok(SHOPPING.some((s) => /strip B/.test(s.item)));
  assert.ok(!LOADS.some((l) => /DC thru/.test(`${l.supply} ${l.cable ?? ''}`)), 'nothing runs over the MOD 2 DC thru');
});

test('loads point at the strips, the oraimo is spare and grounded', () => {
  assert.match(loadFor('rc505')!.supply, /strip A/);
  assert.match(loadFor('kali-lp8')!.supply, /One Beat/);
  assert.match(loadFor('keystep37')!.supply, /strip B/);
  assert.match(loadFor('oraimo-s120')!.supply, /Spare/i);
  assert.ok(gearById('one-beat-strip'));
  const oraimo = gearById('oraimo-s120')!;
  assert.ok(oraimo.settings!.some((s) => /grounded/i.test(s) && /confirmed/i.test(s)));
  assert.ok(!(oraimo.unverified ?? []).some((s) => /grounded/i.test(s)), 'grounding is no longer an open check');
  assert.ok(!LOADS.some((l) => /oraimo (AC|USB)/.test(l.supply)), 'nothing is still assigned to an oraimo port');
});

test('Tensor serial 075309 is recorded and the serial caveat is gone', () => {
  const t = gearById('tensor')!;
  assert.match(`${t.io} ${(t.settings ?? []).join(' ')}`, /075309/);
  assert.ok(!(t.unverified ?? []).some((s) => /serial/i.test(s)));
});

test('synth desk layout: everything on the desk, nothing overlapping', () => {
  assert.ok(DESK.w >= DESK.minW && DESK.d >= DESK.minD);
  for (const i of DESK_LAYOUT) {
    assert.ok(i.x >= 0 && i.y >= 0 && i.x + i.w <= DESK.w && i.y + i.d <= DESK.d, `${i.id} fits the desk`);
    if (i.gear) assert.ok(gearById(i.gear), `unknown gear ${i.gear}`);
  }
  for (const a of DESK_LAYOUT) {
    for (const b of DESK_LAYOUT) {
      if (a === b) continue;
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.d <= b.y || b.y + b.d <= a.y;
      assert.ok(apart, `${a.id} overlaps ${b.id}`);
    }
  }
  for (const g of ['rc505', 'nightsky', 'keystep37', 'volca-keys', 'volca-bass', 'volca-drum', 'volca-mix', 'midi-thru5']) {
    assert.ok(DESK_LAYOUT.some((i) => i.gear === g), `${g} is on the desk`);
  }
});

test('synth desk is the owned FlexiSpot EN1: rack on the top, Kalis off it, 3 m patch bay leads to the RC-505', () => {
  assert.equal(gearById(DESK.gear)?.status, 'owned');
  assert.ok(DESK_RACK.x >= 0 && DESK_RACK.x + DESK_RACK.w <= DESK.w && DESK_RACK.y + DESK_RACK.d <= DESK.d);
  for (const k of DESK_KALIS) assert.ok(k.x + k.w <= 0 || k.x >= DESK.w, `${k.label} stands off the desk`);
  assert.equal(DESK_CABLES.find((c) => /MOD 2 TRS B/.test(c.from))?.length, '3 m (10 ft)');
  assert.equal(DESK_CABLES.find((c) => /MOD 2 MIDI 1/.test(c.from))?.length, '3 m');
  for (const re of [/MOD 2 TRS B/, /MOD 2 MIDI 1/]) assert.match(DESK_CABLES.find((c) => re.test(c.from))!.to, /^NightSky/, `${re} ends at the NightSky`);
  for (const re of [/^RC-505 INST 1/, /^RC-505 MIDI IN/]) assert.match(DESK_CABLES.find((c) => re.test(c.to))!.from, /^NightSky/, `${re} comes from the NightSky`);
  assert.equal(DESK_CABLES.find((c) => /MX28 OUT/.test(c.from))?.length, '0.5–1 m');
  assert.ok(!DESK_CABLES.some((c) => /DC thru|DC extension/.test(`${c.from} ${c.cable}`)));
  assert.match(DESK_CABLES.find((c) => /^NightSky 9 V/.test(c.to))!.from, /strip A AC 3/);
  for (const s of [DESK_STRIP, DESK_STRIP_B]) assert.ok(s.x >= 0 && s.y >= 0 && s.x + s.w <= DESK.w && s.y + s.d <= DESK.d, 'strips are under the top');
});
