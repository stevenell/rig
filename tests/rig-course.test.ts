import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GEAR, gearById } from '../src/data/gear.ts';
import { BUILD_TARGETS } from '../src/data/mc8-build.ts';
import { PF_RECIPES } from '../src/data/pitchfork.ts';
import {
  CHAIN_LESSONS,
  EXTRA_LESSONS,
  LEARNING_ORDER,
  LESSONS,
  MC8_OVERVIEW,
  SOUND,
  btn,
  lessonForGear,
  presetRows,
  switchesFor,
} from '../src/data/rig-course.ts';
import { bankButtonText } from '../src/lib/mc8-keys.ts';
import { checkButtons, checkLink, pathsIn, readPage, strings } from './learn-links.ts';

test('lesson and overview ids are unique slugs; every lesson is on the page once', () => {
  const ids = [...LESSONS.map((l) => l.id), ...MC8_OVERVIEW.map((o) => o.id), 'overview'];
  assert.equal(new Set(ids).size, ids.length, 'duplicate id');
  for (const id of ids) assert.match(id, /^[a-z0-9][a-z0-9-]*$/, id);
  assert.deepEqual([...CHAIN_LESSONS, ...EXTRA_LESSONS].sort(), LESSONS.map((l) => l.id).sort());
});

test('device lessons follow the signal chain, tuner to RC-505', () => {
  const chain = GEAR.filter((g) => g.category === 'pedals' && g.chainOrder != null && g.chainOrder <= 12).sort((a, b) => a.chainOrder! - b.chainOrder!);
  assert.deepEqual(CHAIN_LESSONS, chain.map((g) => g.id));
  assert.deepEqual(CHAIN_LESSONS, ['tuner', 'pitch-fork-plus', 'hm300', 'ridge', 'moho', 'elipse', 'pog3', 'tensor', 'acs1', 'lvx', 'nightsky', 'rc505']);
});

test('every lesson has the full shape: role, controls, a 10–15 min practice, save + backup, pitfalls, mastery', () => {
  for (const l of LESSONS) {
    assert.ok(l.role.length && l.controls.length && l.pitfalls.length && l.mastery.length && l.links.length, l.id);
    assert.ok(l.practice.minutes >= 10 && l.practice.minutes <= 15, `${l.id}: ${l.practice.minutes} min`);
    assert.ok(l.practice.steps.length >= 3, `${l.id}: practice steps`);
    assert.ok(l.save.master && l.save.steps.length && l.save.backup, `${l.id}: save`);
    for (const g of l.gear) assert.ok(gearById(g), `${l.id}: unknown gear ${g}`);
  }
});

test('the recommended order covers every lesson exactly once, in numbered sessions', () => {
  const order = LEARNING_ORDER.flatMap((o) => o.lessons);
  assert.deepEqual([...order].sort(), LESSONS.map((l) => l.id).sort());
  LEARNING_ORDER.forEach((o, i) => assert.equal(o.session, i + 1));
  assert.deepEqual(order.slice(0, 3), ['mc8', 'tuner', 'acs1'], 'controller, tuning, then the amp');
  assert.ok(order.indexOf('pog3') + 1 === order.indexOf('pitch-fork-plus'), 'the two pitch pedals back to back');
});

test('every link, and every site path in the text, resolves to a page and anchor', () => {
  for (const l of LESSONS) {
    for (const k of l.links) checkLink(k.href, l.id);
    for (const s of strings(l)) for (const p of pathsIn(s)) checkLink(p, l.id);
    for (const r of presetRows(l.id)) if (r.href) checkLink(r.href, `${l.id} ${r.name}`);
  }
  for (const s of strings(MC8_OVERVIEW)) for (const p of pathsIn(s)) checkLink(p, 'overview');
});

test('every MC8 button the course names exists, with that name', () => {
  let n = 0;
  for (const l of LESSONS) {
    for (const s of strings(l)) n += checkButtons(s, l.id);
    for (const r of presetRows(l.id)) for (const s of [...r.mc8, r.build ?? '']) n += checkButtons(s, `${l.id} ${r.name}`);
    for (const s of switchesFor(l.id)) n += checkButtons(s.button + ' ', l.id);
  }
  for (const s of strings(MC8_OVERVIEW)) n += checkButtons(s, 'overview');
  assert.ok(n > 150, `${n} references checked`);
  assert.throws(() => btn(2, 'Z'), /no button 2 Z/);
  assert.throws(() => btn(99, 'A'), /no button 99 A/);
});

test('preset tables come from the plan: one row per BUILD slot, each with a sound', () => {
  for (const d of ['acs1', 'ridge', 'moho', 'elipse', 'pog3', 'tensor', 'lvx', 'nightsky']) {
    const rows = presetRows(d);
    const ts = BUILD_TARGETS.filter((t) => t.device === d);
    assert.equal(rows.length, ts.length, d);
    rows.forEach((r, i) => {
      assert.equal(r.build, bankButtonText(ts[i].bank, ts[i].key, ts[i].button));
      assert.ok(r.sound, `${d} ${r.name}: no sound`);
    });
  }
  for (const id of Object.keys(SOUND)) assert.ok(BUILD_TARGETS.some((t) => t.id === id), `SOUND has stale ${id}`);
  assert.equal(presetRows('pitch-fork-plus').length, PF_RECIPES.filter((r) => !r.shares).length);
  assert.equal(presetRows('rc505').length, 16);
  assert.ok(presetRows('rc505')[0].mc8.includes('bank 2, page 1, switch A (TRK1)'));
  // ASSIGN 9 is the plan's key I: page 2, switch A at the pedal.
  assert.ok(presetRows('rc505')[8].mc8.includes('bank 2, page 2, switch A (CLEAR)'));
  assert.ok(presetRows('rc505')[13].mc8.includes('bank 2, page 3, switch F (FX LATCH)'));
  assert.ok(presetRows('ridge').find((r) => r.name === 'CRUNCH')!.settings.includes('Starting point in Preset Studio'));
});

test('the page persists mastery like /setup and links to the looping guide', () => {
  const page = readPage('learn/rig.astro');
  // Ticks are saved on the server like /setup (rig_checks list "learn-rig"); see tests/checks.test.ts.
  assert.match(page, /loadChecks\(env\.DB, 'learn-rig'\)/);
  assert.match(page, /connectChecks\('learn-rig'/);
  assert.match(page, /data-id="overview"/);
  assert.match(page, /id=\{`l-\$\{l\.id\}`\}/);
  assert.ok(page.includes('href="/learn/looper"'));
});

test('every lesson gear id maps back to a lesson; chain pedals to their own', () => {
  for (const l of LESSONS) for (const g of l.gear) assert.ok(lessonForGear(g), `${g} has no lesson`);
  for (const id of CHAIN_LESSONS) assert.equal(lessonForGear(id)!.id, id, `${id} maps to its own lesson`);
});
