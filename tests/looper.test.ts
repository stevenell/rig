import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BANKS, RC505_ASSIGNS, onPress } from '../src/data/mc8.ts';
import { LOOPER_EXERCISES, LOOPER_SECTIONS, LOOPER_TROUBLE, LOOPER_VERIFY, mc8Map } from '../src/data/looper.ts';
import { keyShort } from '../src/lib/mc8-keys.ts';
import { checkButtons, checkLink, pathsIn, readPage, strings } from './learn-links.ts';

test('section, exercise and troubleshooting ids are unique slugs; 6–10 exercises', () => {
  const ids = [...LOOPER_SECTIONS.map((s) => s.id), ...LOOPER_EXERCISES.map((e) => e.id), ...LOOPER_TROUBLE.map((t) => t.id), 'exercises', 'trouble', 'verify'];
  assert.equal(new Set(ids).size, ids.length, 'duplicate id');
  for (const id of ids) assert.match(id, /^[a-z0-9][a-z0-9-]*$/, id);
  assert.deepEqual(LOOPER_SECTIONS.map((s) => s.id), ['orientation', 'first-loop', 'layering', 'adjust', 'rhythm', 'saving']);
  assert.ok(LOOPER_EXERCISES.length >= 6 && LOOPER_EXERCISES.length <= 10);
  for (const e of LOOPER_EXERCISES) assert.ok(e.steps.length && e.done && e.minutes > 0, e.id);
});

test('every link and site path resolves', () => {
  for (const s of LOOPER_SECTIONS) for (const l of s.links ?? []) checkLink(l.href, s.id);
  for (const t of strings([LOOPER_SECTIONS, LOOPER_EXERCISES, LOOPER_TROUBLE])) for (const p of pathsIn(t)) checkLink(p, 'looper');
});

test('every MC8 button the guide names exists, with that name', () => {
  let n = 0;
  for (const t of strings([LOOPER_SECTIONS, LOOPER_EXERCISES, LOOPER_TROUBLE])) n += checkButtons(t, 'looper');
  assert.ok(n > 40, `${n} references checked`);
});

test('bank 2 and bank 36 maps: every RC-505 button lands on its ASSIGN, plus the EX-P', () => {
  for (const bank of [2, 36]) {
    const rows = mc8Map(bank);
    const b = BANKS.find((x) => x.n === bank)!;
    for (const p of b.presets.filter((x) => x.msgs.some((m) => m.device === 'rc505'))) {
      const cc = p.msgs.find((m) => m.device === 'rc505' && onPress(m))!.n!;
      const row = rows.find((r) => r[0] === `bank ${bank} ${keyShort(p.key)}`)!;
      assert.equal(row[3], `ASSIGN ${cc} → ${RC505_ASSIGNS.find((a) => a.n === cc)!.target}`, `${bank} ${p.key}`);
    }
  }
  assert.ok(mc8Map(2).some((r) => r[0] === 'bank 2 EX-P' && r[3] === 'ASSIGN 16 → CUR.TRK LEVEL'));
  assert.ok(mc8Map(36).some((r) => r[0] === 'bank 36 p1 C' && r[3] === 'MC8 only'));
  // The key column is page and switch: the plan keys I–P of bank 2 are page 2 at the pedal.
  assert.deepEqual(
    mc8Map(2).map((r) => r[0]).filter((k) => / p2 /.test(k)),
    ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((s) => `bank 2 p2 ${s}`),
  );
  assert.deepEqual(
    mc8Map(2).map((r) => r[0]).filter((k) => / p3 /.test(k)),
    ['A', 'B', 'C', 'D', 'E', 'F'].map((s) => `bank 2 p3 ${s}`),
  );
});

test('factory values match the Parameter Guide; open questions are flagged', () => {
  const table = LOOPER_SECTIONS.find((s) => s.id === 'adjust')!.blocks[0].table!.rows;
  const factory = Object.fromEntries(table.map((r) => [r[1], r[2]]));
  const expected: Record<string, string> = {
    'PLAY LEVEL': '100',
    PAN: 'CENTER',
    REVERSE: 'OFF',
    '1SHOT': 'OFF',
    'START MODE': 'IMMEDIATE',
    'STOP MODE': 'IMMEDIATE',
    'DUB MODE': 'OVERDUB',
    MEASURE: 'FREE',
    'LOOP SYNC': 'ON',
    'REC ACTION': 'REC→PLAY',
    QUANTIZE: 'MEASURE',
    'AUTO REC': 'OFF',
    'LOOP LENGTH': 'AUTO',
  };
  for (const [k, v] of Object.entries(expected)) assert.equal(factory[k], v, k);
  assert.ok(!('LOOP SYNC MODE' in factory), 'no factory value is printed for LOOP SYNC MODE');
  for (const q of [/LOOP SYNC MODE/, /current track/, /SYNC START is OFF/, /NOT EMPTY/, /REPLACE1 and REPLACE2/, /no clock is running/]) assert.ok(LOOPER_VERIFY.some((v) => q.test(v)), String(q));
});

test('the page persists exercise ticks and links back to the rig course', () => {
  const page = readPage('learn/looper.astro');
  // Ticks are saved on the server (rig_checks list "looper"); see tests/checks.test.ts.
  assert.match(page, /loadChecks\(env\.DB, 'looper'\)/);
  assert.match(page, /connectChecks\('looper'/);
  assert.ok(page.includes('href="/learn/rig#l-rc505"'));
});
