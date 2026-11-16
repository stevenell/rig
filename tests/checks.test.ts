import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EX_STORE } from '../src/data/exercises.ts';
import { PLAN_VERSION } from '../src/data/mc8.ts';
import { SETUP_STEPS } from '../src/data/setup.ts';
import {
  CHECK_ALIASES,
  CHECK_LIMITS,
  CHECK_LISTS,
  CHECK_RETIRED,
  LEGACY_KEYS,
  applyPending,
  canonicalItem,
  isCheckItem,
  isCheckList,
  migratedKey,
  migrationUpload,
  parseCheckChange,
  pendingKey,
  readLegacy,
  readPending,
  rowsToState,
  settlePending,
  writeLegacy,
  type CheckList,
} from '../src/lib/checks.ts';
import { listAllChecks, listChecks, loadChecks, setChecks } from '../src/lib/checks-db.ts';
import { currentIds } from './check-ids.ts';
import { readPage } from './learn-links.ts';

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const value = <T>(r: { ok: true; value: T } | { ok: false; error: string }): T => {
  assert.ok(r.ok, r.ok ? '' : r.error);
  return r.value;
};
const error = (r: { ok: true; value: unknown } | { ok: false; error: string }): string => {
  assert.ok(!r.ok, 'expected a refusal');
  return r.error;
};

// ───────────── validation (POST /api/checks) ─────────────

test('lists and item ids: only the nine lists, slugs with "/" for exercise steps', () => {
  assert.deepEqual([...CHECK_LISTS], ['setup', 'build', 'learn-rig', 'looper', 'exercises', 'rc505-cal', 'rc505-mem', 'mc8-v12', 'mc8-v13']);
  for (const l of CHECK_LISTS) assert.ok(isCheckList(l));
  for (const bad of ['', 'Setup', 'notes', 'rig_notes', null, 3, undefined]) assert.ok(!isCheckList(bad), String(bad));

  for (const ok of ['rc505-assign', 'acs1-0', 'slow-bass/tap', 'overview', 'mc8-plan-v8', 'a.b_c'.replace('_', '-')]) assert.ok(isCheckItem(ok), ok);
  for (const bad of ['', ' x', 'X', 'a b', '-a', '/a', 'a"b', "a'b", 'a;b', 'a<b', 'é', 'build:acs1-0', 'x'.repeat(CHECK_LIMITS.item + 1), null, 5, {}]) {
    assert.ok(!isCheckItem(bad), String(bad));
  }
  assert.ok(isCheckItem('x'.repeat(CHECK_LIMITS.item)));
});

test('parseCheckChange: one item', () => {
  assert.deepEqual(value(parseCheckChange({ list: 'setup', item: 'rc505-assign', checked: true })), { list: 'setup', items: { 'rc505-assign': true } });
  assert.deepEqual(value(parseCheckChange({ list: 'setup', item: ' rc505-assign ', checked: false })), { list: 'setup', items: { 'rc505-assign': false } });
  // Form-ish spellings of true and false are accepted; anything else is refused rather than guessed.
  for (const [v, want] of [[1, true], ['1', true], ['true', true], [0, false], ['0', false], ['false', false]] as const) {
    assert.equal(value(parseCheckChange({ list: 'looper', item: 'x', checked: v })).items.x, want);
  }
  for (const v of [undefined, null, 'yes', 2, '', {}, []]) assert.match(error(parseCheckChange({ list: 'looper', item: 'x', checked: v })), /true or false/);
});

test('parseCheckChange: several items, and what it refuses', () => {
  assert.deepEqual(value(parseCheckChange({ list: 'exercises', items: { 'slow-bass/tap': true, 'slow-bass/loop': false } })), {
    list: 'exercises',
    items: { 'slow-bass/tap': true, 'slow-bass/loop': false },
  });

  for (const raw of [null, undefined, 'x', 3, [], [{ list: 'setup', item: 'a', checked: true }]]) assert.match(error(parseCheckChange(raw)), /JSON object/);
  assert.match(error(parseCheckChange({ item: 'a', checked: true })), /list must be one of/);
  assert.match(error(parseCheckChange({ list: 'rig_notes', item: 'a', checked: true })), /list must be one of/);
  assert.match(error(parseCheckChange({ list: 'setup' })), /missing/);
  assert.match(error(parseCheckChange({ list: 'setup', items: {} })), /empty/);
  assert.match(error(parseCheckChange({ list: 'setup', items: ['a'] })), /items must be an object/);
  assert.match(error(parseCheckChange({ list: 'setup', items: 'a' })), /items must be an object/);
  assert.match(error(parseCheckChange({ list: 'setup', item: 'a', checked: true, items: { b: true } })), /not both/);
  assert.match(error(parseCheckChange({ list: 'setup', item: 'a', checked: true, mode: 'replace' })), /mode/);
  assert.match(error(parseCheckChange({ list: 'setup', item: "a'; DROP TABLE rig_notes; --", checked: true })), /Not an item id/);
  assert.match(error(parseCheckChange({ list: 'setup', item: 7, checked: true })), /text/);
  assert.match(error(parseCheckChange({ list: 'setup', items: { ok: true, 'Not OK': true } })), /Not an item id/);

  const many = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`i${i}`, true]));
  assert.equal(Object.keys(value(parseCheckChange({ list: 'setup', items: many(CHECK_LIMITS.bulk) })).items).length, CHECK_LIMITS.bulk);
  assert.match(error(parseCheckChange({ list: 'setup', items: many(CHECK_LIMITS.bulk + 1) })), /at most/);
});

test('parseCheckChange: merge mode only ticks ("checked wins"), old build ids lose their prefix', () => {
  assert.deepEqual(value(parseCheckChange({ list: 'setup', mode: 'merge', items: { a: true, b: false, c: true } })).items, { a: true, c: true });
  assert.deepEqual(value(parseCheckChange({ list: 'setup', mode: 'set', items: { a: true, b: false } })).items, { a: true, b: false });
  // The old /mc8/build page stored "build:<id>"; both spellings mean the same item, and ticked wins inside one request.
  assert.deepEqual(value(parseCheckChange({ list: 'build', items: { 'build:acs1-0': true, 'acs1-0': false } })).items, { 'acs1-0': true });
  assert.deepEqual(value(parseCheckChange({ list: 'build', items: { 'acs1-0': false, 'build:acs1-0': true } })).items, { 'acs1-0': true });
  // The prefix means nothing on other lists (and ":" is not allowed in an id).
  assert.match(error(parseCheckChange({ list: 'setup', item: 'build:acs1-0', checked: true })), /Not an item id/);
});

// ───────────── the old localStorage copies and the one-time upload ─────────────

test('the old localStorage keys are unchanged, so each browser finds its ticks', () => {
  assert.deepEqual(LEGACY_KEYS, {
    setup: 'rig:setup-done',
    build: 'rig:build-done',
    'learn-rig': 'rig:learn-rig-done',
    looper: 'rig:looper-done',
    exercises: 'rig:exercises',
    // Added Nov 15 2026 with the calibration page: no older copy exists, the key only holds the fallback cache.
    'rc505-cal': 'rig:rc505-cal-done',
    // Added Nov 15 2026 with /gear/rc505/memories, likewise only the fallback cache.
    'rc505-mem': 'rig:rc505-mem-done',
    // Added Nov 15 2026 with /mc8/v12, likewise only the fallback cache.
    'mc8-v12': 'rig:mc8-v12-done',
    // Added Nov 16 2026 with /mc8/v13, likewise only the fallback cache.
    'mc8-v13': 'rig:mc8-v13-done',
  });
  assert.equal(LEGACY_KEYS.exercises, EX_STORE);
  assert.equal(pendingKey('setup'), 'rig:checks:pending:setup');
  assert.equal(migratedKey('learn-rig'), 'rig:checks:migrated:learn-rig');
  // The new keys never collide with an old one (or with the per-device "hide done" switches).
  const old = [...Object.values(LEGACY_KEYS), 'rig:setup-done:hide', 'rig:build-done:hide'];
  for (const l of CHECK_LISTS) for (const k of [pendingKey(l), migratedKey(l)]) assert.ok(!old.includes(k), k);
});

test('readLegacy reads what the old pages wrote and never throws', () => {
  assert.deepEqual(readLegacy('setup', '{"rc505-assign":true,"mc8-plan-v8":true}'), { 'rc505-assign': true, 'mc8-plan-v8': true });
  // The old pages deleted un-ticked ids, but a false or 0 left behind is not a tick.
  assert.deepEqual(readLegacy('setup', '{"a":true,"b":false,"c":0,"d":1,"e":"yes"}'), { a: true, d: true, e: true });
  assert.deepEqual(readLegacy('build', '{"build:acs1-0":true,"build:lvx-12":true}'), { 'acs1-0': true, 'lvx-12': true });
  assert.deepEqual(readLegacy('exercises', '{"slow-bass/tap":true}'), { 'slow-bass/tap': true });
  for (const junk of [null, undefined, '', 'not json', '[]', '"x"', '3', 'null', '{"Bad Id!":true}']) assert.deepEqual(readLegacy('setup', junk), {}, String(junk));
});

test('writeLegacy keeps the old format, so the fallback copy round-trips', () => {
  assert.equal(writeLegacy('setup', { a: true, b: false }), '{"a":true}');
  assert.equal(writeLegacy('build', { 'acs1-0': true }), '{"build:acs1-0":true}');
  for (const list of CHECK_LISTS) {
    const state = Object.fromEntries(currentIds()[list].map((id) => [id, true]));
    assert.deepEqual(readLegacy(list, writeLegacy(list, state)), state, list);
  }
});

test('migrationUpload: ticked wins, nothing is un-ticked, nothing is sent twice', () => {
  // This browser has a and b; the server (another device) has b and c.
  assert.deepEqual(migrationUpload({ b: true, c: true }, { a: true, b: true }), ['a']);
  assert.deepEqual(migrationUpload({}, { a: true, b: true }), ['a', 'b']);
  assert.deepEqual(migrationUpload({ a: true }, {}), []);
  assert.deepEqual(migrationUpload({ a: true }, { a: true }), []);
  assert.deepEqual(migrationUpload({}, { a: false } as any), []);

  // Phone then PC: the union of both, whichever goes first.
  const phone = { a: true, b: true };
  const pc = { b: true, c: true };
  const up = (server: Record<string, boolean>, local: Record<string, boolean>) => ({ ...server, ...Object.fromEntries(migrationUpload(server, local).map((id) => [id, true])) });
  assert.deepEqual(up(up({}, phone), pc), { a: true, b: true, c: true });
  assert.deepEqual(Object.keys(up(up({}, pc), phone)).sort(), ['a', 'b', 'c']);
});

test('pending toggles: shown on top of the server list, dropped only once confirmed', () => {
  assert.deepEqual(readPending('{"a":{"c":true,"t":5},"b":{"c":false,"t":6}}'), { a: { c: true, t: 5 }, b: { c: false, t: 6 } });
  for (const junk of [null, '', 'x', '[]', '{"a":true}', '{"a":{"c":"yes"}}', '{"Bad Id":{"c":true,"t":1}}']) assert.deepEqual(readPending(junk), {}, String(junk));

  const server = { a: true, b: true };
  assert.deepEqual(applyPending(server, {}), { a: true, b: true });
  assert.deepEqual(applyPending(server, { b: { c: false, t: 1 }, c: { c: true, t: 2 } }), { a: true, c: true });
  assert.deepEqual(server, { a: true, b: true }, 'the server list is not changed in place');

  // b was toggled again while the first request was out: it stays queued.
  const sent = { a: { c: true, t: 1 }, b: { c: true, t: 2 } };
  const now = { a: { c: true, t: 1 }, b: { c: false, t: 9 }, c: { c: true, t: 10 } };
  assert.deepEqual(settlePending(now, sent), { b: { c: false, t: 9 }, c: { c: true, t: 10 } });
  assert.deepEqual(settlePending(sent, sent), {});
  assert.deepEqual(settlePending(sent, {}), sent, 'a failed save keeps everything queued');
});

test('rowsToState: only checked = 1 rows are ticks', () => {
  assert.deepEqual(rowsToState([{ item: 'a', checked: 1 }, { item: 'b', checked: 0 }, { item: 'c', checked: '1' }, { item: 4, checked: 1 }]), { a: true, c: true });
});

// ───────────── ids stay put, so a saved tick never loses its item ─────────────

test('every checklist item id on the site is a valid, unique rig_checks id', () => {
  const ids = currentIds();
  assert.deepEqual(Object.keys(ids).sort(), [...CHECK_LISTS].sort());
  for (const list of CHECK_LISTS) {
    assert.ok(ids[list].length > 0, list);
    assert.equal(new Set(ids[list]).size, ids[list].length, `${list} has a duplicate id`);
    for (const id of ids[list]) {
      assert.ok(isCheckItem(id), `${list}: ${id}`);
      assert.equal(canonicalItem(list, id), id, `${list}: ${id} is a current id and an alias at once`);
    }
  }
});

test('ids that existed when the ticks moved to the server (Nov 13 2026) still exist, or are aliased or retired', () => {
  const then = JSON.parse(read('./fixtures/check-ids-2026-11-13.json')) as Record<CheckList, string[]>;
  assert.deepEqual(Object.fromEntries(Object.entries(then).map(([k, v]) => [k, v.length])), { setup: 46, build: 57, 'learn-rig': 16, looper: 10, exercises: 61 });
  const now = currentIds();
  // Lists added after that day (rc505-cal, rc505-mem, mc8-v12) have no earlier ids to keep: tests/rc505-calibration.test.ts and
  // tests/rc505-memories.test.ts pin theirs.
  for (const list of Object.keys(then) as CheckList[]) {
    const have = new Set(now[list]);
    for (const id of then[list]) {
      const to = canonicalItem(list, id);
      assert.ok(
        have.has(to) || CHECK_RETIRED[list].includes(id),
        `${list}: "${id}" is gone. A saved tick would be orphaned: add it to CHECK_ALIASES (renamed) or CHECK_RETIRED (removed) in src/lib/checks.ts`,
      );
    }
    for (const [from, to] of Object.entries(CHECK_ALIASES[list])) {
      assert.ok(have.has(to), `${list}: alias ${from} → ${to} points at nothing`);
      assert.ok(!have.has(from), `${list}: ${from} is both an alias and a current id`);
    }
    for (const id of CHECK_RETIRED[list]) assert.ok(!have.has(id), `${list}: ${id} is retired but still on the page`);
  }
});

test('the "MC8 on plan" setup step keeps its id and shows the current plan version', () => {
  const step = SETUP_STEPS.find((s) => s.id === 'mc8-plan-v8');
  assert.ok(step, 'the id is what ticks are saved under: it must not follow the version');
  assert.equal(step.title, `MC8 on plan ${PLAN_VERSION}`);
  assert.match(read('../src/data/setup.ts'), /title: `MC8 on plan \$\{PLAN_VERSION\}`/);
});

// ───────────── database helper (fake D1) ─────────────

function fakeDb(rows: { list: string; item: string; checked: number }[] = []) {
  const calls: { sql: string; args: unknown[] }[] = [];
  const db = {
    prepare(sql: string) {
      const st = {
        sql,
        args: [] as unknown[],
        bind(...args: unknown[]) {
          st.args = args;
          return st;
        },
        async all() {
          calls.push({ sql, args: st.args });
          const list = st.args[0];
          return { results: rows.filter((r) => r.checked === 1 && (list == null || r.list === list)) };
        },
      };
      return st;
    },
    async batch(statements: { sql: string; args: unknown[] }[]) {
      for (const s of statements) calls.push({ sql: s.sql, args: s.args });
      return [];
    },
  };
  return { db: db as unknown as D1Database, calls };
}

test('setChecks: upserts in statements of at most 100 bound values and never deletes', async () => {
  const { db, calls } = fakeDb();
  await setChecks(db, 'setup', {});
  assert.equal(calls.length, 0, 'nothing to do, nothing sent');

  const items = Object.fromEntries(Array.from({ length: 45 }, (_, i) => [`i${i}`, i % 2 === 0]));
  await setChecks(db, 'setup', items);
  assert.equal(calls.length, 3, '45 items → 20 + 20 + 5');
  assert.deepEqual(calls.map((c) => c.args.length), [80, 80, 20]);
  for (const c of calls) {
    assert.ok(c.args.length <= 100, 'D1 allows 100 bound values per statement');
    assert.match(c.sql, /^INSERT INTO rig_checks \(list, item, checked, updated_at\) VALUES/);
    assert.match(c.sql, /ON CONFLICT \(list, item\) DO UPDATE/);
    assert.doesNotMatch(c.sql, /DELETE|DROP|REPLACE/i);
    assert.equal((c.sql.match(/\(\?, \?, \?, \?\)/g) ?? []).length, c.args.length / 4);
  }
  // list, item, 1 | 0, timestamp: values are bound, never pasted into the SQL.
  assert.deepEqual(calls[0].args.slice(0, 3), ['setup', 'i0', 1]);
  assert.deepEqual(calls[0].args.slice(4, 7), ['setup', 'i1', 0]);
  assert.match(String(calls[0].args[3]), /^\d{4}-\d{2}-\d{2}T/);
});

test('listChecks / listAllChecks / loadChecks', async () => {
  const { db } = fakeDb([
    { list: 'setup', item: 'a', checked: 1 },
    { list: 'setup', item: 'b', checked: 0 },
    { list: 'looper', item: 'x', checked: 1 },
    { list: 'somewhere-else', item: 'y', checked: 1 },
  ]);
  assert.deepEqual(await listChecks(db, 'setup'), { a: true });
  assert.deepEqual(await listAllChecks(db), { setup: { a: true }, build: {}, 'learn-rig': {}, looper: { x: true }, exercises: {}, 'rc505-cal': {}, 'rc505-mem': {}, 'mc8-v12': {}, 'mc8-v13': {} });
  assert.deepEqual(await loadChecks(db, 'looper'), { x: true });
  const broken = { prepare: () => { throw new Error('no such table: rig_checks'); } } as unknown as D1Database;
  assert.equal(await loadChecks(broken, 'setup'), null, 'the page then falls back to the browser copy instead of failing');
});

// ───────────── wiring ─────────────

test('db/checks.sql is additive, touches only rig_checks, and is in the main schema too', () => {
  const sql = read('../db/checks.sql').replace(/--.*$/gm, '');
  assert.match(sql, /CREATE TABLE IF NOT EXISTS rig_checks/);
  assert.match(sql, /PRIMARY KEY \(list, item\)/);
  assert.doesNotMatch(sql, /\b(DROP|DELETE|ALTER|UPDATE|INSERT|REPLACE|TRUNCATE)\b/i);
  const tables = [...sql.matchAll(/\b(?:TABLE|INDEX)\s+(?:IF NOT EXISTS\s+)?(\w+)/gi)].map((m) => m[1]);
  assert.deepEqual(tables, ['rig_checks']);
  assert.match(read('../db/schema.sql'), /CREATE TABLE IF NOT EXISTS rig_checks/);
});

test('/api/checks: validated JSON only; auth and the origin check stay in the middleware', () => {
  const api = read('../src/pages/api/checks.ts');
  assert.match(api, /parseCheckChange\(raw\)/);
  assert.match(api, /startsWith\('application\/json'\)/);
  assert.match(api, /415/);
  assert.match(api, /isCheckList\(list\)/);
  assert.doesNotMatch(api, /Access-Control|whoami|DELETE/);
  const dbFile = read('../src/lib/checks-db.ts');
  assert.doesNotMatch(dbFile.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''), /\b(DELETE|DROP)\b/);
  const tables = dbFile.match(/\b(?:FROM|INTO)\s+\w+/g) ?? [];
  assert.equal(tables.length, 3);
  for (const t of tables) assert.match(t, /rig_checks$/, 'no other table is read or written');

  const middleware = read('../src/middleware.ts');
  assert.match(middleware, /if \(!who\) return forbiddenPage/);
  assert.match(middleware, /origin !== ctx\.url\.origin/);
});

test('the five checklist pages render the saved ticks and save through the shared client', () => {
  const pages: [string, CheckList][] = [
    ['setup.astro', 'setup'],
    ['mc8/build.astro', 'build'],
    ['learn/rig.astro', 'learn-rig'],
    ['learn/looper.astro', 'looper'],
    ['learn/exercises/[id].astro', 'exercises'],
    ['learn/exercises/index.astro', 'exercises'],
  ];
  for (const [file, list] of pages) {
    const page = readPage(file);
    assert.ok(page.includes(`loadChecks(env.DB, '${list}')`), `${file} reads the saved ticks on the server`);
    assert.ok(page.includes(`<ChecksData list="${list}" checks={checks} />`), `${file} hands them to the script`);
    assert.ok(page.includes(`connectChecks('${list}'`), `${file} saves through checks-client`);
    assert.doesNotMatch(page, /localStorage\.setItem\(KEY/, `${file} no longer keeps ticks only in this browser`);
    assert.doesNotMatch(page, /define:vars/, `${file}: the script is a module, so it can import the client`);
  }
  for (const file of ['setup.astro', 'mc8/build.astro', 'learn/rig.astro', 'learn/looper.astro', 'learn/exercises/[id].astro']) {
    assert.ok(readPage(file).includes('id="sync-status"'), `${file} has a place to say a tick was not saved`);
  }
  // "Hide done" made a ticked step vanish with nothing said: the pages now say how many are hidden.
  for (const file of ['setup.astro', 'mc8/build.astro']) assert.ok(readPage(file).includes('id="hidden-note"'), file);

  const client = read('../src/lib/checks-client.ts');
  assert.match(client, /postSave</);
  assert.match(client, /migrationUpload\(server \?\? \{\}, cache\)/);
  assert.match(client, /store\.set\(LEGACY_KEYS\[list\], writeLegacy\(list, state\)\)/, 'the browser copy is kept as a fallback');
  assert.doesNotMatch(client, /removeItem/, 'nothing is removed from localStorage');
  const data = read('../src/components/ChecksData.astro');
  assert.match(data, /id="checks-data"/);
  assert.match(data, /\\\\u003c/, '"<" is escaped inside the script tag');
});
