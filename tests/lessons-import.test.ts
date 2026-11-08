import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lessonsFromJson, planImport, runImport, sqlq, type D1Io, type ExistingRow } from '../src/lib/song-lessons-import.ts';
import { matchKey, type SongLesson } from '../src/lib/song-lessons.ts';

const text = (f: string) => readFileSync(`lessons/${f}`, 'utf8');
const TOE = 'thee-oh-sees-toe-cutter-thumb-buster.json';
const MAMA = 'cat-clyde-mama-said.json';
const lesson = (f: string) => JSON.parse(text(f)) as SongLesson;

const existing = (o: Partial<ExistingRow> & { id: string }): ExistingRow => ({ title: '', artist: '', spotify_id: null, match_key: '', status: 'queued', ...o });

function fakeD1(rows: ExistingRow[]) {
  const execs: string[] = [];
  const io: D1Io = {
    async query() {
      return rows as unknown as Record<string, unknown>[];
    },
    async exec(sql) {
      execs.push(sql);
    },
  };
  return { io, execs };
}

test('sqlq escapes quotes and NULLs', () => {
  assert.equal(sqlq("it's"), "'it''s'");
  assert.equal(sqlq(null), 'NULL');
  assert.equal(sqlq(3), '3');
});

test('lessonsFromJson: object, array, {lessons}', () => {
  assert.equal(lessonsFromJson('{"a":1}').length, 1);
  assert.equal(lessonsFromJson('[{},{}]').length, 2);
  assert.equal(lessonsFromJson('{"lessons":[{},{},{}]}').length, 3);
});

test('planImport matches by Spotify id, then artist|title, else inserts', () => {
  const toe = lesson(TOE);
  const mama = lesson(MAMA);
  const rows = [
    existing({ id: 'r1', title: 'Thumb Buster', artist: 'thee oh sees', spotify_id: '4lZjHEJXzKCCTVPtgYcypv', match_key: 'oh sees|thumb buster' }),
    existing({ id: 'r2', title: 'Mama Said', artist: 'Cat Clyde', match_key: matchKey('Cat Clyde', 'Mama Said'), status: 'learning' }),
  ];
  const p = planImport(rows, [toe, mama, lesson('japandroids-i-quit-girls.json')], { now: '2026-11-07T00:00:00Z', newId: () => 'new1' });
  assert.deepEqual(p.errors, []);
  assert.deepEqual(
    p.ops.map((o) => [o.kind, o.id, o.matchedBy, o.status]),
    [
      ['update', 'r1', 'spotify', 'researched'],
      ['update', 'r2', 'title', 'learning'],
      ['insert', 'new1', 'new', 'researched'],
    ],
  );
  assert.match(p.sql[0], /^UPDATE rig_song_lessons SET title = 'Toe Cutter - Thumb Buster'/);
  assert.match(p.sql[0], /WHERE id = 'r1';$/);
  assert.match(p.sql[2], /^INSERT INTO rig_song_lessons/);
  for (const s of p.sql) assert.match(s, /"chordsUsed":\[.*"keyCenter":|"keyCenter":.*"chordsUsed":\[/, 'song facts travel in the lesson JSON');
  for (const s of p.sql) assert.ok(!/\b(DROP|DELETE)\b/i.test(s.replace(/'(?:[^']|'')*'/g, "''")), 'no destructive SQL');
  for (const s of p.sql) assert.ok(/rig_song_lessons/.test(s));
});

test('planImport --id attaches to a typed queue row and rejects clashes', () => {
  const toe = lesson(TOE);
  const typed = [existing({ id: 'q1', title: 'thumb buster', artist: 'oh sees', match_key: 'oh sees|thumb buster' })];
  const p = planImport(typed, [toe], { id: 'q1' });
  assert.deepEqual(p.errors, []);
  assert.equal(p.ops[0].matchedBy, 'id');

  assert.ok(planImport(typed, [toe], { id: 'missing' }).errors.some((e) => e.includes('no queue row')));
  assert.ok(planImport(typed, [toe, lesson(MAMA)], { id: 'q1' }).errors.some((e) => e.includes('exactly one')));

  const clash = [...typed, existing({ id: 'other', title: 'x', spotify_id: '4lZjHEJXzKCCTVPtgYcypv' })];
  assert.ok(planImport(clash, [toe], { id: 'q1' }).errors.some((e) => e.includes('already belongs to row other')));

  const twice = planImport([existing({ id: 'z', spotify_id: '4lZjHEJXzKCCTVPtgYcypv' })], [toe, toe]);
  assert.ok(twice.errors.some((e) => e.includes('already uses')));
});

test('runImport validates first and only writes when not a dry run', async () => {
  const { io, execs } = fakeD1([]);
  const dry = await runImport([{ name: TOE, text: text(TOE) }], io, { dryRun: true });
  assert.ok(dry.ok);
  assert.equal(dry.ops.length, 1);
  assert.equal(execs.length, 0);

  const real = await runImport([{ name: TOE, text: text(TOE) }, { name: MAMA, text: text(MAMA) }], io);
  assert.ok(real.ok);
  assert.equal(execs.length, 1);
  assert.equal(execs[0].split('\n').length, 2);

  const bad = JSON.parse(text(MAMA));
  bad.sections[0].chords = 'some lyric words';
  const r = await runImport([{ name: 'bad.json', text: JSON.stringify(bad) }, { name: 'broken.json', text: '{nope' }], io);
  assert.ok(!r.ok);
  assert.ok(r.errors.some((e) => e.startsWith('bad.json #1')));
  assert.ok(r.errors.some((e) => e.startsWith('broken.json: not valid JSON')));
  assert.equal(execs.length, 1);
});
