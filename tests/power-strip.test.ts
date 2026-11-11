import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gearById } from '../src/data/gear.ts';
import { LOADS, ORAIMO_SPARE, STRIP, STRIP_PLAN, loadFor, stripAcWatts, stripUsbLoad } from '../src/data/power.ts';
import { DESK, DESK_CABLES, DESK_KALIS, DESK_LAYOUT, DESK_RACK } from '../src/data/desk.ts';

const ports = STRIP_PLAN.ports;

test('One Beat strip: 6 AC + 2 USB-C + 2 USB-A ports, each listed once', () => {
  const ids = ports.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length, 'port ids are unique');
  const labels = ports.map((p) => p.port);
  assert.equal(new Set(labels).size, labels.length, 'port labels are unique');
  const count = (k: string) => ports.filter((p) => p.kind === k).length;
  assert.deepEqual([count('AC'), count('USB-C'), count('USB-A')], [6, 2, 2]);
});

test('no device is double-booked on the strip, and every device is real gear', () => {
  const devices = ports.filter((p) => p.device).map((p) => p.device!);
  const single = devices.filter((d) => d !== 'kali-lp8');
  assert.equal(new Set(single).size, single.length, `double-booked: ${devices.join(', ')}`);
  assert.equal(devices.filter((d) => d === 'kali-lp8').length, 2, 'one outlet per Kali speaker');
  for (const d of devices) assert.ok(gearById(d), `unknown gear ${d}`);
  assert.ok(!devices.includes(ORAIMO_SPARE.device), 'the oraimo is never plugged into the strip');
  assert.ok(!devices.includes(STRIP.device));
  assert.ok(!devices.includes('frfr-go'), 'the FRFR-GO is being sold');
  for (const d of ['truetone-cs11', 'rc505', 'kali-lp8', 'volca-mix', 'rolls-mx28', 'keystep37', 'midi-thru5']) {
    assert.ok(devices.includes(d), `${d} has a strip port`);
  }
});

test('strip loads fit: USB under the shared 3.1 A and each port maximum, AC well under the cord rating', () => {
  for (const p of ports.filter((x) => x.kind !== 'AC')) {
    const max = p.kind === 'USB-C' ? STRIP.usbCMaxMA : STRIP.usbAMaxMA;
    assert.ok((p.mA ?? 0) <= max, `${p.port}: ${p.mA} mA of ${max}`);
    assert.equal(p.watts, undefined, `${p.port} is USB`);
  }
  for (const p of ports.filter((x) => x.kind === 'AC')) assert.equal(p.mA, undefined, `${p.port} is AC`);
  assert.ok(stripUsbLoad() <= STRIP.usbSharedMA, `${stripUsbLoad()} mA with charging`);
  assert.ok(stripUsbLoad({ withCharging: false }) <= stripUsbLoad());
  assert.ok(stripUsbLoad({ withCharging: false }) >= loadFor('keystep37')!.mA!, 'the KeyStep is live');
  const joyo = loadFor('joyo-jw06')!.mA!;
  assert.ok(stripUsbLoad() + joyo > STRIP.usbSharedMA, 'the JOYO case would overload the shared USB: it stays on the oraimo');
  assert.ok(stripAcWatts() > 0 && stripAcWatts() < STRIP.acLimitW * 0.5);
});

test('loads point at the strip, the oraimo is spare and grounded', () => {
  assert.match(loadFor('rc505')!.supply, /One Beat/);
  assert.match(loadFor('kali-lp8')!.supply, /One Beat/);
  assert.match(loadFor('keystep37')!.supply, /One Beat/);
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
  for (const re of [/MOD 2 TRS B/, /MOD 2 MIDI 1/, /MOD 2 DC thru/]) assert.match(DESK_CABLES.find((c) => re.test(c.from))!.to, /^NightSky/, `${re} ends at the NightSky`);
  for (const re of [/^RC-505 INST 1/, /^RC-505 MIDI IN/]) assert.match(DESK_CABLES.find((c) => re.test(c.to))!.from, /^NightSky/, `${re} comes from the NightSky`);
  assert.equal(DESK_CABLES.find((c) => /MX28 OUT/.test(c.from))?.length, '0.5–1 m');
});
