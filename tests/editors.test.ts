import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { EDITORS, KERNOM_DEVICES, PASS_THROUGH, STUDIO_SENDS, STUDIO_TEST, editorFor } from '../src/data/editors.ts';
import { gearById } from '../src/data/gear.ts';
import { CHANNEL_PLAN } from '../src/data/mc8.ts';
import { BUILD_DEVICES, BUILD_TARGETS } from '../src/data/mc8-build.ts';
import { usbPassThrough } from '../src/lib/mc8.ts';

const MANUALS: { device: string; kind: string; sourceUrl?: string }[] = JSON.parse(
  readFileSync(new URL('../docs/manuals/manifest.json', import.meta.url), 'utf8'),
).entries;

const fixture = () => JSON.parse(readFileSync(new URL('./fixtures/mc8pro-all-banks-factory-3.13.6.json', import.meta.url), 'utf8'));
const settings = (j: any) => j.data.controller_settings.data.controller_settings.data;

test('every MIDI device in the channel plan, and every BUILD pedal, has an editor entry', () => {
  const ids = new Set([...CHANNEL_PLAN.map((c) => c.device), ...BUILD_DEVICES, 'volca-keys']);
  for (const id of ids) assert.ok(editorFor(id), `no editor entry for ${id}`);
  for (const e of EDITORS) assert.ok(gearById(e.device), `editor for unknown gear id ${e.device}`);
  assert.equal(new Set(EDITORS.map((e) => e.device)).size, EDITORS.length, 'duplicate editor entries');
});

test('editor links are https and every official app page is in the manuals library', () => {
  const libraryUrls = new Set(MANUALS.filter((m) => m.kind !== 'missing').map((m) => `${m.device} ${m.sourceUrl}`));
  for (const e of EDITORS) {
    for (const u of [e.url, ...e.sources.map((s) => s.url)].filter(Boolean)) assert.match(u!, /^https:\/\//, `${e.device}: ${u}`);
    if (!e.url) continue;
    const listed = libraryUrls.has(`${e.device} ${e.url}`) || MANUALS.some((m) => m.device === e.device && m.kind === 'url' && e.sources.some((s) => s.url === m.sourceUrl));
    assert.ok(listed, `${e.device}: ${e.app} has no link entry in docs/manuals/manifest.json`);
  }
});

test('MC8-linked devices sit on an Omniport chain; the rest need their own USB', () => {
  for (const e of EDITORS.filter((x) => x.link === 'mc8')) assert.ok((KERNOM_DEVICES as readonly string[]).includes(e.device), `${e.device} is not on Omniport 1`);
  for (const e of EDITORS.filter((x) => x.link === 'usb' && x.device !== 'mc8')) assert.match(e.connection, /USB/);
});

test('exports folders named by the editors exist (with .gitkeep so git tracks them)', () => {
  for (const e of EDITORS.filter((x) => x.exportsDir)) {
    assert.ok(existsSync(new URL(`../exports/${e.exportsDir}/.gitkeep`, import.meta.url)), `missing exports/${e.exportsDir}/.gitkeep`);
  }
});

test('Preset Studio list covers every Kernom slot the build plan has, on the planned channels', () => {
  const kernomTargets = BUILD_TARGETS.filter((t) => (KERNOM_DEVICES as readonly string[]).includes(t.device));
  assert.deepEqual(
    STUDIO_SENDS.map((s) => `${s.device}-${s.pc}`),
    kernomTargets.map((t) => t.id),
  );
  const planned = Object.fromEntries(CHANNEL_PLAN.map((c) => [c.device, c.ch]));
  for (const s of STUDIO_SENDS) {
    assert.equal(s.channel, planned[s.device]);
    assert.ok(s.pc >= 1 && s.pc <= 127, `${s.device} PC ${s.pc}: raw PC 0 is the favorite slot`);
  }
  assert.deepEqual(STUDIO_SENDS.filter((s) => s.device === 'ridge' && s.status === 'new').map((s) => s.pc), [3, 4, 5]);
  for (const s of STUDIO_SENDS.filter((x) => x.status === 'factory')) assert.match(s.action, /Nothing to send/);
  for (const s of STUDIO_SENDS.filter((x) => x.status === 'existing')) assert.match(s.action, /overwrites/);
});

test('every Ridge/Moho send names its generated Preset Studio file; Elipse factory slots have none', () => {
  for (const s of STUDIO_SENDS) {
    if (s.status === 'factory') assert.equal(s.file, undefined, `${s.device} ${s.pc}`);
    else {
      assert.ok(s.file?.startsWith(`RIG ${s.pc} `), `${s.device} ${s.pc}: ${s.file}`);
      assert.ok(s.action.includes(s.file!), s.action);
    }
  }
});

test('the numbering test slot is not one the plan uses', () => {
  assert.ok(!STUDIO_SENDS.some((s) => s.device === STUDIO_TEST.device && (s.pc === STUDIO_TEST.pc || s.pc === STUDIO_TEST.pc - 1)));
});

test('the thru cells to tick exist in a real MC8 Pro backup and ship off', () => {
  const cs = settings(fixture());
  const row = cs.midiThruMatrix.data[PASS_THROUGH.from];
  for (const to of PASS_THROUGH.to) assert.equal(row[to], false, `${PASS_THROUGH.from} → ${to} should exist and be off in the factory file`);
  assert.equal(cs.numMidiCable, 1);
});

test('usbPassThrough reads the factory backup as off, one port', () => {
  const r = usbPassThrough(fixture());
  assert.equal(r.found, true);
  assert.equal(r.virtualPorts, 1);
  assert.deepEqual(r.to, { usbHost: false, din5: false, mm35: false, omniport: false, bluetooth: false });
});

test('usbPassThrough sees the /editors setting once it is on', () => {
  const j = fixture();
  const cs = settings(j);
  for (const to of PASS_THROUGH.to) cs.midiThruMatrix.data[PASS_THROUGH.from][to] = true;
  cs.numMidiCable = PASS_THROUGH.virtualPorts;
  const r = usbPassThrough(j);
  assert.equal(r.to.omniport, true);
  assert.equal(r.to.din5, false);
  assert.equal(r.virtualPorts, 2);
});

test('usbPassThrough reports files without a thru matrix', () => {
  assert.equal(usbPassThrough({ data: { bankArray: [] } }).found, false);
  assert.equal(usbPassThrough({}).virtualPorts, null);
});
