import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHANNEL_MAP, gearById } from '../src/data/gear.ts';
import {
  GHOSTS_BOOT_MENUS,
  GHOSTS_CC_CHART,
  GHOSTS_ID,
  GHOSTS_KNOBS,
  GHOSTS_ROLES,
  GHOSTS_SHORTCUTS,
  GHOSTS_SYNTH_CHANNEL,
} from '../src/data/ghosts.ts';
import { DESK_CABLES, DESK_LAYOUT } from '../src/data/desk.ts';
import { HOOKUP_EDGES, HOOKUP_NODE_LINKS, nodeById } from '../src/data/hookup.ts';
import { LF_ID } from '../src/data/lost-found.ts';
import { LOADS, STRIPS, SYNTH_POWER } from '../src/data/power.ts';
import { SETUP_STEPS } from '../src/data/setup.ts';
import { checkLink, pathsIn, readPage, strings } from './learn-links.ts';

const manifest = JSON.parse(readFileSync(new URL('../docs/manuals/manifest.json', import.meta.url), 'utf8'));

test('Kinotone Ghosts gear entry, CC chart, and manuals library entries are complete', () => {
  const g = gearById(GHOSTS_ID)!;
  assert.ok(g, 'ghosts is in GEAR');
  assert.equal(g.maker, 'Kinotone');
  assert.equal(g.name, 'Ghosts');
  assert.equal(g.category, 'synth');
  assert.equal(g.status, 'owned');
  assert.equal(g.midi?.plannedChannel, undefined, 'KeyStep → Thru5 ch 14 stays separate from MC8 CHANNEL_MAP');
  assert.equal(CHANNEL_MAP[GHOSTS_SYNTH_CHANNEL], LF_ID, 'MC8 channel 14 decoding continues to resolve Lost + Found');

  const numericCcs = GHOSTS_CC_CHART.filter((c) => typeof c.cc === 'number').map((c) => c.cc as number);
  assert.deepEqual(
    numericCcs,
    [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 51, 52, 60, 80, 81],
    'official firmware v1.0 CC map',
  );

  const docs = manifest.entries.filter((e: { device: string }) => e.device === GHOSTS_ID);
  assert.ok(docs.some((d: { sourceUrl?: string }) => d.sourceUrl === 'https://kinotoneaudio.com/ghosts-manual/'));
  assert.ok(docs.some((d: { sourceUrl?: string }) => d.sourceUrl === 'https://kinotoneaudio.com/products/ghosts/'));
});

test('Ghosts lives on the synth desk by default (Strip B AC 6, Volca rack front-left, Volca Mix loop, Thru5 THRU 4)', () => {
  const load = LOADS.find((l) => l.device === GHOSTS_ID)!;
  assert.ok(load);
  assert.equal(load.output, undefined, 'off the CS11/XP5 pedalboard supply');
  assert.equal(load.polarity, 'center-negative');
  assert.equal(load.mA, 220);
  assert.ok(SYNTH_POWER.devices.includes(GHOSTS_ID));
  assert.ok(!SYNTH_POWER.volcas.includes(GHOSTS_ID), 'not powered from center-positive Volca Mix DC OUT');

  const stripB = STRIPS.find((s) => s.id === 'b')!;
  const ac6 = stripB.ports.find((p) => p.id === 'b-ac6')!;
  assert.equal(ac6.device, GHOSTS_ID);

  assert.ok(DESK_LAYOUT.some((d) => d.gear === GHOSTS_ID));
  assert.ok(DESK_CABLES.some((c) => c.to.includes('Kinotone Ghosts MIDI IN')));
  assert.ok(DESK_CABLES.some((c) => c.from.includes('Kinotone Ghosts OUT')));

  const node = nodeById(GHOSTS_ID)!;
  assert.equal(node.zone, 'desk');
  assert.ok(HOOKUP_EDGES.some((e) => e.id === 'a-mix-ghosts' && e.to.node === GHOSTS_ID));
  assert.ok(HOOKUP_EDGES.some((e) => e.id === 'a-ghosts-mix' && e.from.node === GHOSTS_ID));
  assert.ok(HOOKUP_EDGES.some((e) => e.id === 'm-thru5-ghosts' && e.to.node === GHOSTS_ID));
  assert.ok(HOOKUP_EDGES.some((e) => e.id === 'p-stripb-ghosts' && e.to.node === GHOSTS_ID));
  assert.ok(HOOKUP_NODE_LINKS[GHOSTS_ID]?.some((l) => l.href === '/gear/ghosts/play'));
  assert.ok(SETUP_STEPS.some((s) => s.id === 'ghosts-desk'));
});

test('/gear/ghosts/play playbook covers boot setup, 3 knob layers, and all 5 table + visitor setups with valid links', () => {
  assert.equal(GHOSTS_BOOT_MENUS.length, 3);
  assert.equal(GHOSTS_KNOBS.length, 6);
  assert.deepEqual(
    GHOSTS_ROLES.map((r) => r.id),
    ['table-home', 'kid-kalimba', 'keystep-visitor', 'alesis-drums', 'guitar-tanpura'],
  );
  assert.ok(GHOSTS_SHORTCUTS.length >= 6);

  const page = readPage('gear/ghosts/play.astro');
  assert.match(page, /GHOSTS_BOOT_MENUS/);
  assert.match(page, /GHOSTS_ROLES/);
  for (const p of strings([GHOSTS_BOOT_MENUS, GHOSTS_ROLES, GHOSTS_SHORTCUTS]).flatMap(pathsIn)) checkLink(p);
  assert.ok(strings(GHOSTS_ROLES).length > 20);
});
