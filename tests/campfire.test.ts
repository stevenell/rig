import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  capoOptions, chordsIn, keyName, missingChords, parseChord, playable, shapesForCapo, soundingKey, transposeChord,
  transposeLine, transposeProgression, usesOnly,
} from '../src/lib/campfire.ts';
import { CAMPFIRE_SONGS, CHORD_NAMES, CHORD_SETS, SHAPES, STRUMS, strumById } from '../src/data/campfire.ts';

// ───────── transposer ─────────

test('parseChord splits root, quality and slash bass', () => {
  assert.deepEqual(parseChord('F#m7'), { root: 'F#', quality: 'm7', bass: null });
  assert.deepEqual(parseChord('G/B'), { root: 'G', quality: '', bass: 'B' });
  assert.deepEqual(parseChord('Cadd9'), { root: 'C', quality: 'add9', bass: null });
  assert.equal(parseChord('|'), null);
  assert.equal(parseChord('hello'), null);
});

test('transposeChord moves root and bass, keeps the quality', () => {
  assert.equal(transposeChord('G', 2), 'A');
  assert.equal(transposeChord('Em7', 3), 'Gm7');
  assert.equal(transposeChord('D/F#', -2), 'C/E');
  assert.equal(transposeChord('B7', 1), 'C7');
  assert.equal(transposeChord('A', 1, true), 'Bb');
  assert.equal(transposeChord('A', 1, false), 'A#');
  assert.equal(transposeChord('Dsus4', 12), 'Dsus4');
});

test('transposeLine keeps bar lines and spacing', () => {
  assert.equal(transposeLine('G D | Em C', 2), 'A E | F#m D');
});

test('transposeProgression spells for the new key', () => {
  assert.equal(transposeProgression('G D Em C', 3), 'Bb F Gm Eb');
  assert.equal(transposeProgression('G D Em C', 2), 'A E F#m D');
  assert.equal(transposeProgression('Am F C G', 2), 'Bm G D A');
  assert.equal(transposeProgression('Am F C G', 1), 'Bbm Gb Db Ab');
  assert.equal(transposeProgression('C Am F G', -2), 'Bb Gm Eb F');
});

// ───────── capo ─────────

test('key of Bb: capo 1 A shapes, capo 3 G shapes, capo 6 E shapes', () => {
  const o = capoOptions('Bb');
  assert.deepEqual(o.map((x) => [x.capo, x.shapeKey]), [[1, 'A'], [3, 'G'], [6, 'E']]);
  const g = o.find((x) => x.shapeKey === 'G')!;
  assert.deepEqual(g.sounding.slice(0, 4), ['Bb', 'Eb', 'F', 'Gm']);
});

test('capo options include capo 0 when the key is an open key, and respect maxCapo', () => {
  assert.deepEqual(capoOptions('G').map((x) => [x.capo, x.shapeKey]), [[0, 'G'], [3, 'E'], [5, 'D'], [7, 'C']]);
  assert.ok(capoOptions('G', 4).every((x) => x.capo <= 4));
  for (const root of ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']) {
    assert.ok(capoOptions(root).length > 0, `major ${root}`);
    assert.ok(capoOptions(root + 'm').length > 0, `minor ${root}`);
  }
});

test('minor keys use the minor families', () => {
  const o = capoOptions('F#m');
  assert.ok(o.some((x) => x.capo === 2 && x.shapeKey === 'Em'));
  assert.ok(o.every((x) => x.shapeKey.endsWith('m')));
});

test('soundingKey and shapesForCapo invert each other', () => {
  assert.equal(soundingKey('G', 3), 'Bb');
  assert.equal(soundingKey('Am', 4), 'C#m');
  assert.equal(soundingKey('C', 4), 'E');
  assert.equal(soundingKey('Bb', -3), 'G');
  assert.deepEqual(shapesForCapo(['Bb', 'Eb', 'F'], 3), ['G', 'C', 'D']);
  assert.equal(keyName('A#'), 'Bb');
  assert.equal(keyName('Dbm'), 'C#m');
});

// ───────── chord-set filter ─────────

test('usesOnly: every chord must be known, slash chords count as the main chord', () => {
  assert.ok(usesOnly(['G', 'C', 'D', 'Em'], ['G', 'C', 'D', 'Em']));
  assert.ok(usesOnly(['G', 'D'], ['G', 'C', 'D', 'Em']));
  assert.ok(!usesOnly(['G', 'C', 'D', 'Am'], ['G', 'C', 'D', 'Em']));
  assert.ok(usesOnly(['G', 'G/B', 'C'], ['G', 'C']));
  assert.ok(!usesOnly(['G7'], ['G']), 'G7 is its own shape');
  assert.ok(usesOnly([], ['G']));
});

test('missingChords and playable', () => {
  assert.deepEqual(missingChords(['G', 'C', 'D', 'Am', 'D/F#'], ['G', 'C']), ['D', 'Am']);
  const songs = [
    { id: 'a', chords: ['G', 'C', 'D'] },
    { id: 'b', chords: ['G', 'C', 'D', 'Em'] },
    { id: 'c', chords: ['Am', 'F', 'C', 'G'] },
  ];
  const p = playable(songs, ['G', 'C', 'D']);
  assert.deepEqual(p.yes.map((s) => s.id), ['a']);
  assert.deepEqual(p.oneAway.map((x) => [x.song.id, x.missing]), [['b', ['Em']]]);
});

test('"songs using only G C D Em" finds the classic four-chord songs', () => {
  const set = CHORD_SETS.find((c) => c.label === 'G C D Em')!;
  const ids = CAMPFIRE_SONGS.filter((s) => usesOnly(s.chords, set.chords)).map((s) => s.id);
  for (const id of ['wagon-wheel', 'im-yours', 'stand-by-me', 'ring-of-fire', 'leaving-jet-plane', 'zombie']) {
    assert.ok(ids.includes(id), id);
  }
  assert.ok(!ids.includes('let-it-be'));
});

// ───────── seed data ─────────

test('seeded songs: 40-60, unique ids, sane fields', () => {
  assert.ok(CAMPFIRE_SONGS.length >= 40 && CAMPFIRE_SONGS.length <= 60, String(CAMPFIRE_SONGS.length));
  assert.equal(new Set(CAMPFIRE_SONGS.map((s) => s.id)).size, CAMPFIRE_SONGS.length);
  for (const s of CAMPFIRE_SONGS) {
    assert.ok(s.capo >= 0 && s.capo <= 7, s.id);
    assert.ok(strumById(s.strum), `${s.id} strum`);
    assert.ok(s.sections.length > 0, s.id);
    assert.ok(s.ugSearch.startsWith('https://www.ultimate-guitar.com/search.php?'), s.id);
    assert.equal(soundingKey(s.shapeKey, s.capo), keyName(s.key), `${s.id} key/capo`);
  }
});

test('progressions are chords only (no lyrics, no tab)', () => {
  for (const s of CAMPFIRE_SONGS) {
    for (const sec of s.sections) {
      for (const tok of sec.prog.split(/\s+/)) {
        assert.ok(tok === '|' || parseChord(tok), `${s.id} ${sec.name}: "${tok}"`);
      }
    }
  }
});

test('every chord a song uses has a diagram', () => {
  const names = new Set(CHORD_NAMES);
  for (const s of CAMPFIRE_SONGS) for (const c of s.chords) assert.ok(names.has(c), `${s.id}: ${c}`);
  assert.deepEqual(CAMPFIRE_SONGS.find((s) => s.id === 'knockin-heavens-door')!.chords, chordsIn('G D Am C'));
});

test('requested shapes are all present and well-formed', () => {
  const want = ['C', 'A', 'G', 'E', 'D', 'Am', 'Em', 'Dm', 'A7', 'D7', 'E7', 'G7', 'B7', 'C7', 'Cadd9', 'Dsus2', 'Dsus4', 'Asus2', 'Asus4', 'Fmaj7', 'F'];
  for (const n of want) assert.ok(SHAPES.some((s) => s.name === n), n);
  for (const s of SHAPES) {
    assert.match(s.frets, /^[x0-9]{6}$/, s.name);
    assert.match(s.fingers, /^[-1-4]{6}$/, s.name);
  }
  assert.ok(STRUMS.every((s) => s.counts.length === s.strokes.length));
});

test('the seed covers every era and style', () => {
  for (const era of ['Trad', '60s', '70s', '80s', '90s', '2000s', '2010s']) assert.ok(CAMPFIRE_SONGS.some((s) => s.era === era), era);
  for (const st of ['classic rock', 'folk', 'country', 'pop', 'christmas']) assert.ok(CAMPFIRE_SONGS.some((s) => s.style === st), st);
});
