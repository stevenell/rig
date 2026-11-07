import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readPage } from './learn-links.ts';

const nav = readFileSync(new URL('../src/components/LearnNav.astro', import.meta.url), 'utf8');

test('/learn/rig is linked from the Learn nav, /learn, /mc8 and every gear page with a lesson', () => {
  assert.ok(nav.includes("href: '/learn/rig'"));
  for (const f of ['learn/index.astro', 'mc8/index.astro']) assert.ok(readPage(f).includes('href="/learn/rig"'), `${f} links to /learn/rig`);
  const gear = readPage('gear/[id].astro');
  assert.match(gear, /const lesson = lessonForGear\(g\.id\)/);
  assert.match(gear, /href=\{`\/learn\/rig#l-\$\{lesson\.id\}`\}/);
});

test('/learn/looper is linked from the Learn nav, /learn, the RC-505 gear page and the bank 2 / 36 cards', () => {
  assert.ok(nav.includes("href: '/learn/looper'"));
  assert.ok(readPage('learn/index.astro').includes('href="/learn/looper"'));
  assert.match(readPage('gear/[id].astro'), /g\.id === 'rc505' && <a [^>]*href="\/learn\/looper"/);
  assert.match(readPage('mc8/index.astro'), /\(b\.n === 2 \|\| b\.n === 36\) && <p><a href="\/learn\/looper">/);
});
