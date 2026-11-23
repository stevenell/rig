import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gearById } from '../src/data/gear.ts';
import {
  DAILY_CONTROLS,
  GUITAR_VS_RC505,
  ROOM_CALIBRATION_STEPS,
  SET_ONCE_KNOBS,
} from '../src/data/levels.ts';

test('volume & gain-staging guide references valid gear IDs and covers shelf set-once + guitar vs RC-505', () => {
  for (const k of SET_ONCE_KNOBS) {
    if (k.gear) assert.ok(gearById(k.gear), `unknown gear ${k.gear}`);
  }
  for (const c of DAILY_CONTROLS) {
    if (c.gear) assert.ok(gearById(c.gear), `unknown gear ${c.gear}`);
  }

  assert.ok(SET_ONCE_KNOBS.some((k) => k.gear === 'mackie-mix5'), 'Mackie Mix5 set-once entry present');
  assert.ok(SET_ONCE_KNOBS.some((k) => k.gear === 'cleanbox'), 'ART CleanBox set-once entry present');
  assert.ok(DAILY_CONTROLS.some((c) => c.gear === 'rc505' && /OUTPUT LEVEL/.test(c.reachFor)), 'RC-505 OUTPUT LEVEL is daily master control');
  assert.ok(GUITAR_VS_RC505.some((r) => /gate/i.test(r.aspect) && /GATE OFF/.test(r.guitarKnob)), 'ACS1 gate interaction documented');
  assert.equal(ROOM_CALIBRATION_STEPS.length, 4);

  const page = readFileSync(new URL('../src/pages/levels.astro', import.meta.url), 'utf8');
  const home = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
  const nav = readFileSync(new URL('../src/layouts/RigLayout.astro', import.meta.url), 'utf8');
  assert.ok(page.includes('id="guitar-vs-rc505"'));
  assert.ok(home.includes('href="/levels"'), 'Home links to /levels');
  assert.ok(nav.includes("href: '/levels'"), 'Nav links to /levels');
});
