import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CIRCLE,
  KEY_PROGRESSIONS,
  canonicalKey,
  chordNotes,
  chordSymbol,
  diatonicChords,
  keySignature,
  labUrl,
  neighbours,
  parseKey,
  relativeMajor,
  relativeMinor,
  resolveNumeral,
  resolveProgression,
  romanNumeral,
  scaleNotes,
} from '../src/lib/learn-theory.ts';
import { placeShape, voicingPcs, voicingsFor } from '../src/lib/learn-voicings.ts';
import { PROGRESSIONS } from '../src/data/learn.ts';
import { GENRES } from '../src/data/genres.ts';
import { PROGRESSIONS as LAB_PRESETS } from '../src/lab/lib/data.ts';
import { parseNote } from '../src/lab/lib/theory.ts';
import { buildSession, lessonToContinue } from '../src/lib/learn-session.ts';

const syms = (tonic: string, mode: 'major' | 'minor', sev = false) => diatonicChords(tonic, mode, sev).map((c) => c.symbol);
const romans = (tonic: string, mode: 'major' | 'minor', sev = false) => diatonicChords(tonic, mode, sev).map((c) => c.roman);

test('key signatures for every major key on the circle', () => {
  const expected: Record<string, string> = {
    C: '', G: 'F#', D: 'F# C#', A: 'F# C# G#', E: 'F# C# G# D#', B: 'F# C# G# D# A#', 'F#': 'F# C# G# D# A# E#',
    Db: 'Bb Eb Ab Db Gb', Ab: 'Bb Eb Ab Db', Eb: 'Bb Eb Ab', Bb: 'Bb Eb', F: 'Bb', Gb: 'Bb Eb Ab Db Gb Cb',
  };
  for (const [k, accs] of Object.entries(expected)) {
    const sig = keySignature(k, 'major');
    assert.equal(sig.accidentals.join(' '), accs, k);
    assert.equal(sig.count, accs ? accs.split(' ').length : 0, k);
  }
  assert.equal(keySignature('F#', 'major').type, 'sharps');
  assert.equal(keySignature('Eb', 'major').type, 'flats');
  assert.equal(keySignature('C', 'major').type, 'none');
});

test('minor keys share the signature of their relative major', () => {
  for (const k of CIRCLE) {
    assert.deepEqual(keySignature(k.minor, 'minor'), keySignature(k.major, 'major'), `${k.minor}m vs ${k.major}`);
  }
  assert.equal(keySignature('D', 'minor').accidentals.join(' '), 'Bb');
  assert.equal(keySignature('F#', 'minor').accidentals.join(' '), 'F# C# G#');
});

test('circle positions count sharps clockwise and flats anticlockwise', () => {
  for (const k of CIRCLE) {
    const sig = keySignature(k.major, 'major');
    if (k.pos === 0) assert.equal(sig.count, 0);
    else if (k.pos <= 6) assert.deepEqual([sig.type, sig.count], ['sharps', k.pos], k.major);
    else assert.deepEqual([sig.type, sig.count], ['flats', 12 - k.pos], k.major);
  }
});

test('relative minor and major', () => {
  const pairs: [string, string][] = [['C', 'A'], ['G', 'E'], ['D', 'B'], ['A', 'F#'], ['E', 'C#'], ['B', 'G#'], ['F#', 'D#'], ['Db', 'Bb'], ['Ab', 'F'], ['Eb', 'C'], ['Bb', 'G'], ['F', 'D'], ['Gb', 'Eb']];
  for (const [maj, min] of pairs) {
    assert.equal(relativeMinor(maj), min, maj);
    assert.equal(relativeMajor(min), maj, min);
  }
  for (const k of CIRCLE) assert.equal(relativeMinor(k.major), k.minor);
});

test('scales spell one letter per degree', () => {
  assert.deepEqual(scaleNotes('F#', 'major'), ['F#', 'G#', 'A#', 'B', 'C#', 'D#', 'E#']);
  assert.deepEqual(scaleNotes('Eb', 'minor'), ['Eb', 'F', 'Gb', 'Ab', 'Bb', 'Cb', 'Db']);
  for (const k of CIRCLE) {
    const letters = scaleNotes(k.major, 'major').map((n) => n[0]);
    assert.equal(new Set(letters).size, 7, k.major);
  }
});

test('diatonic triads and sevenths', () => {
  assert.deepEqual(syms('C', 'major'), ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim']);
  assert.deepEqual(syms('G', 'major'), ['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F#dim']);
  assert.deepEqual(syms('Bb', 'major'), ['Bb', 'Cm', 'Dm', 'Eb', 'F', 'Gm', 'Adim']);
  assert.deepEqual(syms('F#', 'major'), ['F#', 'G#m', 'A#m', 'B', 'C#', 'D#m', 'E#dim']);
  assert.deepEqual(syms('A', 'minor'), ['Am', 'Bdim', 'C', 'Dm', 'Em', 'F', 'G']);
  assert.deepEqual(syms('E', 'minor'), ['Em', 'F#dim', 'G', 'Am', 'Bm', 'C', 'D']);
  assert.deepEqual(syms('C', 'major', true), ['Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'G7', 'Am7', 'Bm7b5']);
  assert.deepEqual(syms('A', 'minor', true), ['Am7', 'Bm7b5', 'Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'G7']);
  assert.deepEqual(diatonicChords('Eb', 'major')[4].notes, ['Bb', 'D', 'F']);
  assert.deepEqual(chordNotes('E', 'dom7'), ['E', 'G#', 'B', 'D']);
});

test('roman numerals', () => {
  assert.deepEqual(romans('D', 'major'), ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
  assert.deepEqual(romans('D', 'minor'), ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII']);
  assert.deepEqual(romans('G', 'major', true), ['Imaj7', 'ii7', 'iii7', 'IVmaj7', 'V7', 'vi7', 'viiø7']);
  assert.deepEqual(romans('G', 'minor', true), ['i7', 'iiø7', 'IIImaj7', 'iv7', 'v7', 'VImaj7', 'VII7']);
  assert.equal(romanNumeral(7, 'maj', 'b'), 'bVII');
  assert.equal(romanNumeral(4, 'min'), 'iv');
});

test('numerals resolve against a key, including borrowed and secondary chords', () => {
  assert.equal(resolveNumeral('bVII', 'C', 'major').symbol, 'Bb');
  assert.equal(resolveNumeral('bVII', 'G', 'major').symbol, 'F');
  assert.equal(resolveNumeral('iv', 'G', 'major').symbol, 'Cm');
  assert.equal(resolveNumeral('VI7', 'C', 'major').symbol, 'A7');
  assert.equal(resolveNumeral('V', 'A', 'minor').symbol, 'E');
  assert.equal(resolveNumeral('bII5', 'E', 'minor').symbol, 'F5');
  assert.equal(resolveNumeral('bV5', 'E', 'minor').symbol, 'Bb5');
  assert.equal(resolveNumeral('viadd9', 'E', 'major').symbol, 'C#m(add9)');
  assert.equal(resolveNumeral('iiø7', 'A', 'minor').symbol, 'Bm7b5');
  assert.deepEqual(resolveProgression(['ii7', 'V7', 'Imaj7'], 'Bb', 'major').map((c) => c.symbol), ['Cm7', 'F7', 'Bbmaj7']);
  assert.throws(() => resolveNumeral('VIII', 'C', 'major'));
});

test('every progression in the library and the circle resolves', () => {
  for (const p of PROGRESSIONS) assert.ok(resolveProgression(p.numerals, p.key, p.mode).length, p.id);
  for (const p of KEY_PROGRESSIONS) for (const k of CIRCLE) resolveProgression(p.numerals, p.mode === 'major' ? k.major : k.minor, p.mode);
  const genreIds = new Set(GENRES.map((g) => g.id));
  for (const p of PROGRESSIONS) if (p.genre) assert.ok(genreIds.has(p.genre), `${p.id} -> /genres#${p.genre}`);
  const labIds = new Set(LAB_PRESETS.map((p) => p.id));
  for (const p of [...PROGRESSIONS, ...KEY_PROGRESSIONS]) if (p.labPreset) assert.ok(labIds.has(p.labPreset), p.labPreset);
});

test('neighbours on the circle', () => {
  const n = neighbours('C', 'major');
  assert.deepEqual([n.subdominant.tonic, n.dominant.tonic, n.relative.tonic, n.parallel.tonic], ['F', 'G', 'A', 'C']);
  assert.equal(n.relative.mode, 'minor');
  const m = neighbours('A', 'minor');
  assert.deepEqual([m.subdominant.tonic, m.dominant.tonic, m.relative.tonic], ['D', 'E', 'C']);
  assert.equal(neighbours('F', 'major').subdominant.tonic, 'Bb');
  assert.equal(neighbours('F#', 'major').dominant.tonic, 'Db');
});

test('parseKey and canonical spellings', () => {
  assert.deepEqual(parseKey('Em'), { tonic: 'E', mode: 'minor' });
  assert.deepEqual(parseKey('F# minor'), { tonic: 'F#', mode: 'minor' });
  assert.deepEqual(parseKey('Bb'), { tonic: 'Bb', mode: 'major' });
  assert.deepEqual(parseKey('G-major'), { tonic: 'G', mode: 'major' });
  assert.deepEqual(parseKey('Eb-minor'), { tonic: 'Eb', mode: 'minor' });
  assert.equal(parseKey('Drop D'), null);
  assert.equal(parseKey(''), null);
  assert.deepEqual(canonicalKey('A#', 'major'), { tonic: 'Bb', mode: 'major' });
  assert.deepEqual(canonicalKey('Gb', 'major'), { tonic: 'Gb', mode: 'major' });
});

test('lab links use /lab root names', () => {
  assert.equal(labUrl('Db', 'major'), '/lab?key=C%23&scale=major');
  assert.equal(labUrl('F#', 'minor', { prog: 'minorpop', hash: 'shapes' }), '/lab?key=F%23&scale=minor&prog=minorpop#shapes');
});

test('voicings sound the right notes', () => {
  assert.deepEqual(placeShape([0, 7, 12, 16, 19, 24], 5), [1, 3, 3, 2, 1, 1]); // F, E shape
  assert.deepEqual(placeShape([null, 0, 7, 12, 15, 19], 0), [-1, 3, 5, 5, 4, 3]); // Cm, A shape
  const qs = ['maj', 'min', 'dom7', 'maj7', 'm7', 'm7b5', 'dim7', 'sus2', 'sus4', 'add9', 'madd9', 'dom9'] as const;
  for (const root of ['C', 'F#', 'Bb', 'E', 'G']) {
    for (const q of qs) {
      const want = new Set(chordNotes(root, q).map(parseNote));
      // Shells turn triads into 7th chords (maj -> maj7, min -> m7, dim -> m7b5).
      const seventh = { maj: 11, add9: 11, min: 10, madd9: 10, dim: 10 }[q as string];
      for (const fam of ['open', 'barre', 'triad', 'shell'] as const) {
        const allowed = new Set(want);
        if (fam === 'shell' && seventh) allowed.add((parseNote(root) + seventh) % 12);
        for (const v of voicingsFor(root, q, chordSymbol(root, q), fam)) {
          const where = `${root}${q} ${fam} ${v.name} ${v.frets}`;
          assert.ok(v.frets.every((f) => f >= -1 && f <= 17), where);
          const pcs = voicingPcs(v.frets);
          for (const pc of pcs) assert.ok(allowed.has(pc), where);
          assert.ok(pcs.includes(parseNote(root)) || fam === 'triad', where);
        }
      }
      for (const v of voicingsFor(root, q, chordSymbol(root, q), 'power')) {
        assert.deepEqual(new Set(voicingPcs(v.frets)), new Set([parseNote(root), (parseNote(root) + 7) % 12]));
      }
    }
  }
  assert.ok(voicingsFor('C', 'maj', 'C', 'triad').length === 3);
  assert.deepEqual(voicingsFor('G', 'maj', 'G', 'open')[0].frets, [3, 2, 0, 0, 0, 3]);
});

test('session builder', () => {
  const lessons = [
    { id: 'a', title: 'Old', course: 'CAGED', url: '', status: 'doing', last_practiced: '2026-10-01', updated_at: '2026-10-01' },
    { id: 'b', title: 'Recent', course: 'CAGED', url: '', status: 'doing', last_practiced: '2026-10-30', updated_at: '2026-10-02' },
    { id: 'c', title: 'Done', course: '', url: '', status: 'done', last_practiced: '2026-10-31', updated_at: '2026-10-31' },
  ];
  assert.equal(lessonToContinue(lessons)?.id, 'b');
  for (const m of [5, 15, 30]) {
    const s = buildSession(m, lessons, 42);
    assert.equal(s.reduce((t, b) => t + b.minutes, 0), m);
    assert.equal(s[0].kind, 'warmup');
    assert.ok(s.some((b) => b.kind === 'pickup' && b.title.includes('Recent')));
    assert.deepEqual(buildSession(m, lessons, 42), s, 'same seed, same session');
    const none = buildSession(m, [], 7);
    assert.equal(none.reduce((t, b) => t + b.minutes, 0), m);
    assert.ok(!none.some((b) => b.kind === 'pickup'));
  }
});
