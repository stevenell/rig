import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import {
  FACT_FIELDS,
  LAB_TUNINGS,
  LESSON_JSON_SCHEMA,
  baseTitle,
  chordNames,
  chordsOnly,
  freeSongBank,
  guitarForward,
  lessonCircleUrl,
  lessonLabUrl,
  matchKey,
  rigScore,
  sectionChords,
  suggestNext,
  validateLesson,
} from '../src/lib/song-lessons.ts';
import { parseKey } from '../src/lib/learn-theory.ts';

const SEEDS = readdirSync('lessons').filter((f) => f.endsWith('.json'));
const seed = (f: string) => JSON.parse(readFileSync(`lessons/${f}`, 'utf8'));
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));

test('the seed lessons validate', () => {
  assert.equal(SEEDS.length, 5);
  for (const f of SEEDS) {
    const r = validateLesson(seed(f));
    assert.deepEqual(r.errors, [], f);
    assert.ok(r.lesson);
  }
});

test('seed lessons propose different song banks in 5–28', () => {
  const banks = SEEDS.map((f) => seed(f).mc8.bank);
  assert.equal(new Set(banks).size, banks.length);
  for (const b of banks) assert.ok(b >= 5 && b <= 28);
});

test('seed lessons carry every song fact, and chordsUsed matches the sections exactly', () => {
  for (const f of SEEDS) {
    const l = seed(f);
    for (const k of FACT_FIELDS) assert.ok(l[k] != null, `${f}: ${k}`);
    assert.deepEqual([...l.chordsUsed].sort(), sectionChords(l.sections).sort(), f);
    assert.ok(parseKey(`${l.keyCenter.tonic} ${l.keyCenter.mode}`), f);
  }
});

test('LAB_TUNINGS matches the /lab tunings', () => {
  const src = readFileSync('src/lab/lib/fretboard.ts', 'utf8');
  const ids = [...src.matchAll(/\{ id: "([A-Za-z]+)", name:/g)].map((m) => m[1]);
  assert.deepEqual(ids, [...LAB_TUNINGS]);
});

test('chordNames keeps chord names, drops separators and unmatched parens', () => {
  assert.deepEqual(chordNames('Eb5 G5 Bb5 x3 → C5'), ['Eb5', 'G5', 'Bb5', 'C5']);
  assert.deepEqual(chordNames('(G5 A5) x2 | Gm(add9), N.C.'), ['G5', 'A5', 'Gm(add9)']);
  assert.deepEqual(sectionChords([{ chords: 'A5 Bb5' }, { chords: 'Bb5 G5' }]), ['A5', 'Bb5', 'G5']);
});

test('facts validation: chordsUsed, keyCenter, scales, length, labTuning', () => {
  const base = seed('elder-illusory-motion.json');

  const missing = clone(base);
  missing.chordsUsed = missing.chordsUsed.filter((c: string) => c !== 'Bb7');
  assert.ok(validateLesson(missing).errors.some((e) => e.includes('missing chords used in sections: Bb7')));

  const bad = clone(base);
  bad.chordsUsed.push('verse', 'Bb5');
  bad.keyCenter = { tonic: 'H', mode: 'dorian' };
  bad.scales[0].scale = 'superlocrian';
  bad.length = '9m53';
  bad.labTuning = 'dropA';
  const be = validateLesson(bad).errors.join('\n');
  for (const s of ['not a chord name ("verse")', 'chords must be unique', 'keyCenter.tonic', 'keyCenter.mode', 'scales[0].scale', 'lesson.length', 'lesson.labTuning']) {
    assert.ok(be.includes(s), `${s} in\n${be}`);
  }

  const old = clone(base);
  for (const k of FACT_FIELDS) delete old[k];
  delete old.tempoNote;
  assert.deepEqual(validateLesson(old).errors, [], 'facts are optional for older lessons');
});

test('facts links: circle of fifths and /lab', () => {
  assert.equal(lessonCircleUrl({ keyCenter: { tonic: 'Eb', mode: 'major' } }), '/learn/circle?key=Eb-major');
  assert.equal(lessonCircleUrl({}), null);
  assert.equal(lessonLabUrl({ root: 'Bb', scale: 'mixolydian' }, 'standard'), '/lab?key=Bb&scale=mixolydian&tuning=standard');
  assert.equal(lessonLabUrl({ root: 'F#', scale: 'minorPent' }), '/lab?key=F%23&scale=minorPent');
  assert.equal(lessonLabUrl({ root: 'Db', scale: 'minorPent' }), '/lab?key=C%23&scale=minorPent');
});

test('docs/song-lesson.schema.json matches the code', () => {
  const docs = JSON.parse(readFileSync('docs/song-lesson.schema.json', 'utf8'));
  assert.deepEqual(docs, JSON.parse(JSON.stringify(LESSON_JSON_SCHEMA)));
});

test('chordsOnly accepts chord names and separators, rejects words', () => {
  for (const ok of ['E C#m G#m A', 'Eb5 G5 Bb5 x3 → C5', 'A5 Ab5 G5 → Eb5', 'Asus2 | F#m7 | D/F# | N.C.', 'Cmaj7(#11) - Bb6 (x2)', 'Bm7b5 E7#9', '(G5 A5) x2']) {
    assert.ok(chordsOnly(ok), ok);
  }
  for (const bad of ['Mama said you gotta go', 'E C#m and then the words', 'e|--0--3--|', '']) assert.ok(!chordsOnly(bad), bad);
});

test('validator rejects lyrics-like text, tab staff, unknown scenes and bad fields', () => {
  const base = seed('cat-clyde-mama-said.json');

  const lyric = clone(base);
  lyric.sections[0].chords = 'Oh mama said E';
  assert.ok(validateLesson(lyric).errors.some((e) => e.includes('chord names only')));

  const tab = clone(base);
  tab.sections[0].technique = 'Play e|--0--2--4--| then';
  assert.ok(validateLesson(tab).errors.some((e) => e.includes('tab staff')));

  const lines = clone(base);
  lines.summary = 'a\nb\nc\nd\ne';
  assert.ok(validateLesson(lines).errors.some((e) => e.includes('too many lines')));

  const scene = clone(base);
  scene.sections[3].scene = { bank: 1, key: 'Z' };
  scene.mc8.scenes[0].base = { bank: 99, key: 'A' };
  const se = validateLesson(scene).errors;
  assert.ok(se.some((e) => e.includes('sections[3].scene')), se.join());
  assert.ok(se.some((e) => e.includes('MC8 bank 99')), se.join());

  const fields = clone(base);
  fields.guitar = 'fender-strat';
  fields.mc8.bank = 40;
  fields.mc8.scenes[1].name = 'WAY TOO LONG NAME';
  fields.mc8.scenes[2].key = 'A';
  fields.extra = 1;
  delete fields.links;
  const fe = validateLesson(fields).errors.join('\n');
  for (const s of ['lesson.guitar', 'lesson.mc8.bank', 'scenes[1].name', 'scene keys must be unique', 'unknown field "extra"', 'missing "links"']) {
    assert.ok(fe.includes(s), `${s} in\n${fe}`);
  }
  assert.ok(!validateLesson(null).ok);
});

test('matchKey ignores case, "the/thee", remaster and feat suffixes', () => {
  assert.equal(matchKey('Thee Oh Sees', 'Toe Cutter - Thumb Buster'), matchKey('oh sees', 'Toe Cutter - Thumb Buster'));
  assert.equal(matchKey('Japandroids', 'I Quit Girls - 2019 Remaster'), matchKey('japandroids', 'I quit girls'));
  assert.equal(matchKey('Cat Clyde, Someone', 'Mama Said (feat. X)'), matchKey('Cat Clyde', 'Mama Said'));
  assert.equal(baseTitle('Toe Cutter - Thumb Buster'), 'Toe Cutter - Thumb Buster');
  assert.notEqual(matchKey('Cat Clyde', 'Mama Said'), matchKey('Cat Clyde', 'Papa Said'));
});

const row = (o: Partial<Parameters<typeof rigScore>[0]> & { title: string; artist: string }) => ({
  genres: '',
  energy: null,
  speechiness: null,
  danceability: null,
  acousticness: null,
  instrumentalness: null,
  tempo: null,
  status: 'queued',
  pick: 0,
  has_lesson: 0,
  liked_at: '2026-01-01',
  ...o,
});

test('rigScore favours rig genres and guitar-forward songs', () => {
  const shoegaze = rigScore(row({ title: 'x', artist: 'Someone', genres: 'shoegaze,dream pop', energy: 0.8, speechiness: 0.04, danceability: 0.3 }));
  const rap = rigScore(row({ title: 'y', artist: 'Rapper', genres: 'hip hop', energy: 0.8, speechiness: 0.4, danceability: 0.9 }));
  assert.ok(shoegaze.score > rap.score);
  assert.ok(shoegaze.why.length > 0);
  assert.equal(guitarForward(row({ title: 'z', artist: 'a', energy: 0.9, speechiness: 0.05, danceability: 0.4 })), true);
  assert.equal(guitarForward(row({ title: 'z', artist: 'a' })), null);
});

test('suggestNext: queued, unpicked, scored, max two per artist', () => {
  const rows = [
    ...[1, 2, 3, 4].map((i) => row({ title: `MBV ${i}`, artist: 'My Bloody Valentine', genres: 'shoegaze' })),
    row({ title: 'Picked', artist: 'Slowdive', genres: 'shoegaze', pick: 1 }),
    row({ title: 'Done', artist: 'Ride', genres: 'shoegaze', has_lesson: 1 }),
    row({ title: 'Learning', artist: 'Lush', genres: 'shoegaze', status: 'learning' }),
    row({ title: 'Pop', artist: 'Pop Star', genres: 'dance pop' }),
    row({ title: 'Grunge', artist: 'Mudhoney', genres: 'grunge' }),
  ];
  const s = suggestNext(rows, 10);
  const titles = s.map((r) => r.title);
  assert.equal(titles.filter((t) => t.startsWith('MBV')).length, 2);
  assert.ok(titles.includes('Grunge'));
  for (const t of ['Picked', 'Done', 'Learning', 'Pop']) assert.ok(!titles.includes(t), t);
  assert.equal(suggestNext(rows, 1).length, 1);
});

test('freeSongBank skips the template bank and taken banks', () => {
  assert.equal(freeSongBank([]), 5);
  assert.equal(freeSongBank([5, 6, null, 7]), 8);
  assert.equal(freeSongBank(Array.from({ length: 30 }, (_, i) => i)), null);
});
