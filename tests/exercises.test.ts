import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BANKS } from '../src/data/mc8.ts';
import { EXERCISES, EX_STORE, TRACKS, exerciseById, exercisesFor, neighbours, splitButtons } from '../src/data/exercises.ts';
import { checkButtons, checkLink, pageFile, pathsIn, readPage, strings } from './learn-links.ts';

const slug = /^[a-z0-9][a-z0-9-]*$/;

test('tracks: guitar is ready, synth and vocals are placeholders with somewhere to go meanwhile', () => {
  assert.deepEqual(TRACKS.map((t) => t.id), ['guitar', 'synth', 'vocals']);
  assert.deepEqual(TRACKS.filter((t) => t.ready).map((t) => t.id), ['guitar']);
  for (const t of TRACKS.filter((x) => !x.ready)) {
    assert.ok(t.meanwhile?.length, t.id);
    assert.equal(exercisesFor(t.id).length, 0, `${t.id} has no exercises yet`);
  }
});

test('6–10 guitar exercises of 10–20 minutes; ids are unique slugs; every step has a device and an action', () => {
  const guitar = exercisesFor('guitar');
  assert.ok(guitar.length >= 6 && guitar.length <= 10, `${guitar.length} exercises`);
  const ids = EXERCISES.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length, 'duplicate exercise id');
  for (const e of EXERCISES) {
    assert.match(e.id, slug, e.id);
    assert.ok(e.minutes >= 10 && e.minutes <= 20, `${e.id}: ${e.minutes} min`);
    assert.ok(e.goal && e.startFrom && e.done, e.id);
    assert.ok(e.steps.length >= 4 && e.steps.length <= 9, `${e.id}: ${e.steps.length} steps (one screen at a time, not a wall)`);
    const sids = e.steps.map((s) => s.id);
    assert.equal(new Set(sids).size, sids.length, `${e.id}: duplicate step id`);
    for (const s of e.steps) {
      assert.match(s.id, slug, `${e.id}/${s.id}`);
      assert.ok(s.on.trim() && s.do.trim(), `${e.id}/${s.id}`);
      assert.ok(s.do.length <= 260, `${e.id}/${s.id}: keep the action short (${s.do.length} chars)`);
      for (const b of s.branches ?? []) assert.ok(b.when && b.then, `${e.id}/${s.id} branch`);
    }
  }
  assert.ok(exerciseById('slow-bass') && !exerciseById('nope'));
  assert.equal(neighbours('slow-bass').next?.id, 'too-slow');
  assert.equal(neighbours('slow-bass').prev, undefined);
});

test('the arc: fake bass first at a slow tempo, then the tempo fix, and saving last', () => {
  const g = exercisesFor('guitar');
  assert.equal(g[0].id, 'slow-bass');
  assert.equal(g[1].id, 'too-slow');
  assert.equal(g.at(-1)!.id, 'save');
  const first = strings(g[0]).join(' ');
  assert.match(first, /bank 36, page 1, switch A \(FAKE BASS\)/);
  assert.match(first, /page 1, switch G \(TAP\)/);
  assert.match(strings(g[1]).join(' '), /TEMPO SYNC/);
});

test('every MC8 button an exercise names exists, with that name', () => {
  let n = 0;
  for (const e of EXERCISES) n += checkButtons(strings(e).join('\n'), e.id);
  assert.ok(n > 60, `${n} references checked`);
});

test('every link and site path resolves', () => {
  for (const e of EXERCISES) {
    for (const l of e.links ?? []) checkLink(l.href, e.id);
    for (const t of strings(e)) for (const p of pathsIn(t)) checkLink(p, e.id);
  }
  for (const t of TRACKS) for (const l of t.meanwhile ?? []) checkLink(l.href, t.id);
  for (const e of EXERCISES) assert.equal(pageFile(`/learn/exercises/${e.id}`), 'learn/exercises/[id].astro');
  assert.equal(pageFile('/learn/exercises/nope'), null);
});

test('splitButtons marks exact plan labels as keys and leaves the rest as text', () => {
  const text = 'Press bank 36, page 1, switch A (FAKE BASS), then page 2, switch H (HOME<) and track 1 REC/PLAY at 60 BPM (page 2, switch A is not a label without its name).';
  const parts = splitButtons(text);
  assert.deepEqual(parts.filter((p) => p.key).map((p) => p.text), ['bank 36, page 1, switch A (FAKE BASS)', 'page 2, switch H (HOME<)']);
  assert.equal(parts.map((p) => p.text).join(''), text);
  for (const e of EXERCISES)
    for (const s of e.steps) {
      const refs = [...s.do.matchAll(/\bpage [123], switch [A-H] \(/g)].length;
      assert.equal(splitButtons(s.do).filter((p) => p.key).length, refs, `${e.id}/${s.id}: every button reference becomes a key`);
    }
});

test('octave-down and fifth jobs go to the POG3, never the Pitch Fork+', () => {
  for (const e of EXERCISES) assert.doesNotMatch(strings(e).join(' '), /Pitch Fork/i, e.id);
});

test('EX-P jobs quoted in the exercises match the plan', () => {
  const exp = (n: number) => BANKS.find((b) => b.n === n)!.exp!.map((x) => x.name).join(' ');
  assert.match(exp(1), /Swell/);
  assert.match(exp(2), /Trk level/);
  assert.match(exp(3), /T morph/);
});

test('pages save ticks per step on the server (rig_checks list "exercises") and link back', () => {
  const page = readPage('learn/exercises/[id].astro');
  // The key the old pages used in localStorage; still the fallback copy (tests/checks.test.ts).
  assert.equal(EX_STORE, 'rig:exercises');
  assert.match(page, /loadChecks\(env\.DB, 'exercises'\)/);
  assert.match(page, /connectChecks\('exercises'/);
  assert.match(page, /data-ex=\{ex\.id\}/);
  // Same item id as before the move, so old ticks carry over: "<exercise>/<step>".
  assert.match(page, /`\$\{EX\}\/\$\{el\.dataset\.step\}`/);
  assert.ok(page.includes('href="/learn/exercises"'));
  const index = readPage('learn/exercises/index.astro');
  assert.match(index, /connectChecks\('exercises'/);
  assert.match(index, /coming later/);
});

test('/learn/exercises is linked from the Learn nav, /learn (first), /learn/rig and /learn/looper', () => {
  const nav = readFileSync(new URL('../src/components/LearnNav.astro', import.meta.url), 'utf8');
  assert.ok(nav.includes("href: '/learn/exercises'"));
  const learn = readPage('learn/index.astro');
  assert.ok(learn.indexOf('href="/learn/exercises"') < learn.indexOf('id="start"'), 'exercises card comes before the practice planner');
  for (const f of ['learn/rig.astro', 'learn/looper.astro']) assert.match(readPage(f), /href="\/learn\/exercises"><strong>Rather do than read\?/, f);
});
