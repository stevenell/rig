import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gearById } from '../src/data/gear.ts';
import {
  HOOKUP_CANVAS,
  HOOKUP_ZONES,
  HOOKUP_NODES,
  HOOKUP_EDGES,
  HOOKUP_CABLES,
  HOOKUP_NODE_LINKS,
  nodeById,
  hookupNodeForGear,
  edgeSvgPath,
  edgeZones,
} from '../src/data/hookup.ts';
import { checkLink } from './learn-links.ts';

test('zones fit inside canvas without overlapping, and all IDs are unique', () => {
  const zIds = HOOKUP_ZONES.map((z) => z.id);
  assert.equal(new Set(zIds).size, zIds.length);
  for (const z of HOOKUP_ZONES) {
    assert.ok(z.x >= 0 && z.y >= 0 && z.x + z.w <= HOOKUP_CANVAS.w && z.y + z.h <= HOOKUP_CANVAS.h, `zone ${z.id} fits canvas`);
  }
  for (let i = 0; i < HOOKUP_ZONES.length; i++) {
    for (let j = i + 1; j < HOOKUP_ZONES.length; j++) {
      const a = HOOKUP_ZONES[i];
      const b = HOOKUP_ZONES[j];
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
      assert.ok(apart, `zones ${a.id} and ${b.id} do not overlap`);
    }
  }
});

test('every node sits inside its zone below the title bar, resolves its gear ID, and never overlaps another node', () => {
  const nIds = HOOKUP_NODES.map((n) => n.id);
  assert.equal(new Set(nIds).size, nIds.length, 'unique node IDs');
  const zoneById = Object.fromEntries(HOOKUP_ZONES.map((z) => [z.id, z]));

  for (const n of HOOKUP_NODES) {
    const z = zoneById[n.zone];
    assert.ok(z, `zone for ${n.id}`);
    assert.ok(
      n.x >= z.x + 6 && n.y >= z.y + 28 && n.x + n.w <= z.x + z.w - 6 && n.y + n.h <= z.y + z.h - 6,
      `node ${n.id} stays inside zone ${z.id}`,
    );
    if (n.gear) {
      assert.ok(gearById(n.gear), `node ${n.id} references real gear ${n.gear}`);
    }
  }

  for (let i = 0; i < HOOKUP_NODES.length; i++) {
    for (let j = i + 1; j < HOOKUP_NODES.length; j++) {
      const a = HOOKUP_NODES[i];
      const b = HOOKUP_NODES[j];
      const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
      assert.ok(apart, `nodes ${a.id} and ${b.id} overlap`);
    }
  }
});

test('every edge connects real nodes, generates valid SVG geometry, and covers audio, MIDI/exp, and power', () => {
  const eIds = HOOKUP_EDGES.map((e) => e.id);
  assert.equal(new Set(eIds).size, eIds.length, 'unique edge IDs');

  for (const e of HOOKUP_EDGES) {
    assert.ok(nodeById(e.from.node), `${e.id} from node ${e.from.node}`);
    assert.ok(nodeById(e.to.node), `${e.id} to node ${e.to.node}`);
    assert.ok(e.from.jack.length > 0 && e.to.jack.length > 0, `${e.id} names both jacks`);
    assert.ok(e.cable.length > 0 && e.length.length > 0, `${e.id} names cable & length`);
    for (const a of [e.from, e.to]) {
      if (a.at !== undefined) assert.ok(a.at >= 0.05 && a.at <= 0.95, `${e.id} anchor at=${a.at}`);
    }
    const d = edgeSvgPath(e);
    assert.match(d, /^M \d/, `${e.id} path starts with M`);
    assert.doesNotMatch(d, /NaN|undefined|Infinity/, `${e.id} path has finite coordinates`);
    assert.ok(edgeZones(e).length >= 1 && edgeZones(e).length <= 2);
  }

  for (const layer of ['audio', 'midi', 'power'] as const) {
    assert.ok(HOOKUP_EDGES.filter((e) => e.layer === layer).length >= 10, `layer ${layer} has >= 10 edges`);
  }

  // Lost + Found trial swap edges exist cleanly
  assert.ok(HOOKUP_EDGES.some((e) => e.trial === 'paused' && e.from.node === 'pog3' && e.to.node === 'tensor'));
  assert.ok(HOOKUP_EDGES.some((e) => e.trial === 'add' && e.to.node === 'lost-found'));
  assert.ok(HOOKUP_EDGES.some((e) => e.trial === 'add' && e.from.node === 'lost-found'));
});

test('speaker shelf diagram encodes the Mackie Mix5 balanced path and safety checks', () => {
  const mix5 = nodeById('mackie-mix5')!;
  assert.equal(mix5.zone, 'shelf');
  assert.equal(mix5.gear, 'mackie-mix5');
  const checks = mix5.checks!.join('\n');
  assert.match(checks, /CH 1 XLR: leave empty \(\+15 V phantom is always on\)/);
  assert.match(checks, /Press TO MAIN button DOWN; leave TO CR\/PHONES UP/);
  assert.match(checks, /leave TAPE OUT empty/);

  const rigRun = HOOKUP_EDGES.find((e) => e.from.node === 'cleanbox' && e.to.node === 'mackie-mix5')!;
  assert.equal(rigRun.layer, 'audio');
  assert.match(rigRun.to.jack, /LINE IN 2\/3/);
  assert.doesNotMatch(rigRun.to.jack, /CH 1/);

  const leftOut = HOOKUP_EDGES.find((e) => e.from.node === 'mackie-mix5' && e.to.node === 'kali-l')!;
  const rightOut = HOOKUP_EDGES.find((e) => e.from.node === 'mackie-mix5' && e.to.node === 'kali-r')!;
  assert.match(leftOut.to.jack, /1\/4" TRS/);
  assert.match(rightOut.to.jack, /1\/4" TRS/);
  assert.equal(leftOut.status, 'owned');
  assert.equal(rightOut.status, 'owned');

  const tape = HOOKUP_EDGES.find((e) => e.from.node === 'sonos-port' && e.to.node === 'mackie-mix5')!;
  assert.match(tape.to.jack, /TAPE IN/);
  assert.equal(tape.status, 'owned');

  assert.equal(gearById('rolls-mx28'), undefined, 'Rolls MX28 was returned and removed from catalog');
  const volcaDirect = HOOKUP_EDGES.find((e) => e.from.node === 'volca-mix' && e.to.node === 'rc505')!;
  assert.match(volcaDirect.to.jack, /INST 2/);
  const drumsShelf = HOOKUP_EDGES.find((e) => e.from.node === 'alesis-kit' && e.to.node === 'mackie-mix5')!;
  assert.match(drumsShelf.to.jack, /LINE IN 4\/5/);
});

test('cable reference has no "need to buy" clutter and /hookup is wired into navigation', () => {
  const cIds = HOOKUP_CABLES.map((c) => c.id);
  assert.equal(new Set(cIds).size, cIds.length, 'unique cable row IDs');
  assert.ok(HOOKUP_CABLES.every((c) => c.status === 'owned'), 'all hookup cables marked owned');
  assert.ok(HOOKUP_EDGES.every((e) => e.status === 'owned'), 'all hookup edges marked owned');

  const page = readFileSync(new URL('../src/pages/hookup.astro', import.meta.url), 'utf8');
  const comp = readFileSync(new URL('../src/components/HookupDiagram.astro', import.meta.url), 'utf8');
  for (const s of ['data-layer-btn="audio"', 'data-layer-btn="midi"', 'data-layer-btn="power"', 'data-layer-btn="all"', 'id="hookup-inspector"']) {
    assert.ok(comp.includes(s), `HookupDiagram.astro contains ${s}`);
  }
  assert.ok(!comp.includes('Need to buy'), 'HookupDiagram.astro has no Need to buy button');
  assert.ok(!page.includes('Need to buy'), 'hookup.astro has no Need to buy badge');
  for (const s of ['<HookupDiagram mode="full" />', 'id="cables"', 'id="connections"']) {
    assert.ok(page.includes(s), `hookup.astro contains ${s}`);
  }

  const home = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  assert.ok(home.includes('<HookupDiagram mode="home" />'), 'Home embeds interactive HookupDiagram');

  const gearPage = readFileSync(new URL('../src/pages/gear/[id].astro', import.meta.url), 'utf8');
  assert.ok(gearPage.includes('hookupNodeForGear'), 'Gear pages link back to Hookup Map');
  assert.equal(hookupNodeForGear('kali-lp8')?.id, 'kali-l');
  assert.equal(hookupNodeForGear('mackie-mix5')?.id, 'mackie-mix5');

  for (const [nodeId, links] of Object.entries(HOOKUP_NODE_LINKS)) {
    assert.ok(nodeById(nodeId), `HOOKUP_NODE_LINKS key ${nodeId} is a real node`);
    for (const l of links) checkLink(l.href, `HOOKUP_NODE_LINKS.${nodeId}`);
  }

  for (const rel of ['../src/layouts/RigLayout.astro', '../src/pages/index.astro', '../src/pages/chain.astro', '../src/pages/board.astro', '../src/pages/power.astro', '../src/pages/expression.astro']) {
    const txt = readFileSync(new URL(rel, import.meta.url), 'utf8');
    assert.ok(txt.includes('/hookup'), `${rel} links to /hookup`);
  }

  assert.equal(gearById('gretsch-g5191')!.status, 'selling');
  assert.equal(gearById('lvx')!.status, 'owned');
});
