import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveProgression, type KeyChord } from '../src/lib/learn-theory.ts';
import {
  DROP2_SETS,
  MAX_FRET,
  MAX_STRETCH,
  TRIAD_SETS,
  VIEWS,
  candidates,
  drawnChords,
  fingers,
  isDrop2,
  pcsOf,
  seventhPcs,
  stretch,
  tonesOf,
  transition,
  triadPcs,
  viewPositions,
  type Position,
  type ViewId,
} from '../src/lib/learn-positions.ts';
import { CLASSICS, bookRefNote } from '../src/data/learn.ts';
import { PROGRESSIONS as LAB_PRESETS } from '../src/lab/lib/data.ts';
import { SCALE_BY_ID, parseNote } from '../src/lab/lib/theory.ts';
import { learnRefHref } from '../src/lib/learn-session.ts';

const KEYS = { major: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], minor: ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'] };
const sounded = (f: number[]) => f.flatMap((x, s) => (x >= 0 ? [s] : []));

/** Checks every voicing in a position: right notes, playable, right strings for its system. */
function checkPosition(p: Position, where: string) {
  for (const pc of p.chords) {
    const w = `${where} ${p.label} ${pc.chord.symbol} [${pc.frets}]`;
    const t = tonesOf(pc.chord);
    const pcs = pcsOf(pc.frets);
    assert.equal(pc.frets.length, 6, w);
    assert.ok(pc.frets.every((f) => f >= -1 && f <= MAX_FRET), w);
    assert.ok(stretch(pc.frets) <= MAX_STRETCH, `stretch ${w}`);
    assert.ok(fingers(pc.frets) <= 4, `fingers ${w}`);
    for (const x of pcs) assert.ok(t.all.includes(x), `wrong note ${x} in ${w}`);
    assert.ok(pcs.includes(t.root) || p.system === 'triad' || p.system === 'drop2', `no root ${w}`);
    if (t.third !== null) assert.ok(pcs.includes(t.third), `no 3rd ${w}`);
    const strings = sounded(pc.frets);
    if (p.system === 'triad') {
      assert.deepEqual(new Set(pcs), new Set(triadPcs(t)), w);
      assert.ok(TRIAD_SETS.some((s) => s.strings.join() === strings.join()), w);
    }
    if (p.system === 'drop2') {
      assert.deepEqual(new Set(pcs), new Set(seventhPcs(t)), w);
      const set = DROP2_SETS.find((s) => s.strings.join() === strings.join());
      assert.ok(set && isDrop2(pc.frets, set.strings), w);
    }
    if (p.system === 'shell') {
      assert.equal(pcs[0], t.root, w);
      if (t.seventh !== null) assert.ok(pcs.includes(t.seventh), w);
      assert.ok(pcs.length <= 4, w);
    }
  }
  assert.equal(p.transitions.length, p.chords.length > 1 ? p.chords.length : 0, where);
  assert.ok(p.hi - Math.max(p.lo, 1) <= 7, `region too wide ${where} ${p.label} ${p.lo}-${p.hi}`);
}

test('every classic progression, every key, every view: correct and playable', () => {
  for (const prog of CLASSICS) {
    for (const key of KEYS[prog.mode]) {
      for (const sev of [false, true]) {
        const chords = drawnChords(resolveProgression(sev ? prog.sevenths : prog.numerals, key, prog.mode));
        const sevenths = drawnChords(resolveProgression(prog.sevenths, key, prog.mode));
        for (const v of VIEWS) {
          const where = `${prog.id} ${key} ${sev ? '7ths' : 'triads'} ${v.id}`;
          const ps = viewPositions(v.id, chords, sevenths);
          for (const p of ps) {
            assert.equal(p.chords.length, (v.id === 'drop2' || v.id === 'shells' ? sevenths : chords).length, where);
            checkPosition(p, where);
          }
          const min: Record<ViewId, number> = { neck: 5, barre: 2, triads: 6, drop2: 4, shells: 2 };
          assert.ok(ps.length >= min[v.id], `${where}: only ${ps.length} positions`);
          assert.ok(ps.length <= 10, `${where}: ${ps.length} positions`);
          assert.equal(new Set(ps.map((p) => p.id)).size, ps.length, `${where}: duplicate ids`);
        }
      }
    }
  }
});

test('the neck view starts in open position and climbs', () => {
  const chords = resolveProgression(['I', 'V', 'vi', 'IV'], 'G', 'major');
  const ps = viewPositions('neck', chords, chords);
  assert.equal(ps[0].id, 'open');
  assert.deepEqual(ps[0].chords.map((c) => c.frets), [[3, 2, 0, 0, 0, 3], [-1, -1, 0, 2, 3, 2], [0, 2, 2, 0, 0, 0], [-1, 3, 2, 0, 1, 0]]);
  for (let i = 2; i < ps.length; i++) assert.ok(ps[i].lo >= ps[i - 1].lo, 'sorted up the neck');
  assert.ok(ps[ps.length - 1].lo >= 7, 'reaches the upper neck');
});

test('triads: C major on G-B-E in all three inversions', () => {
  const c = resolveProgression(['I'], 'C', 'major')[0];
  const gbe = candidates('triad', c).filter((v) => v.tag.startsWith('gbe:') && Math.max(...v.frets) <= 12);
  const shapes = new Map(gbe.map((v) => [v.tag, v.frets]));
  assert.deepEqual(shapes.get('gbe:root position'), [-1, -1, -1, 5, 5, 3]);
  assert.deepEqual(shapes.get('gbe:1st inversion'), [-1, -1, -1, 9, 8, 8]);
  assert.deepEqual(shapes.get('gbe:2nd inversion'), [-1, -1, -1, 0, 1, 0]);
});

test('drop-2 and shells for a ii–V–I in C', () => {
  const [dm7, g7, cmaj7] = resolveProgression(['ii7', 'V7', 'Imaj7'], 'C', 'major');
  const top = candidates('drop2', cmaj7).map((v) => v.frets.join());
  assert.ok(top.includes('-1,-1,10,12,12,12'), 'Cmaj7 root-position drop-2 on D-G-B-E');
  const shells = candidates('shell', g7).map((v) => v.frets.join());
  assert.ok(shells.includes('3,-1,3,4,-1,-1'), 'G7 shell R-7-3');
  assert.ok(candidates('shell', dm7).map((v) => v.frets.join()).includes('-1,5,3,5,-1,-1'), 'Dm7 shell R-3-7');
  const ps = viewPositions('shells', [dm7, g7, cmaj7], [dm7, g7, cmaj7]);
  for (const p of ps) assert.ok(p.travel <= 8, `${p.label} travels ${p.travel}`);
});

test('voice-leading notes name held tones by string', () => {
  const [c, am] = resolveProgression(['I', 'vi'], 'C', 'major');
  const t = transition(
    { chord: c, frets: [-1, -1, -1, 5, 5, 3], shape: '', held: [] },
    { chord: am, frets: [-1, -1, -1, 5, 5, 5], shape: '', held: [] },
  );
  assert.deepEqual(t.held, [{ string: 3, note: 'C' }, { string: 2, note: 'E' }]);
  assert.deepEqual(t.common.sort(), ['C', 'E']);
  assert.equal(t.travel, 2);
  assert.match(t.tip, /^Keep the C on string 3 and the E on string 2; string 1 G→A \(\+2\)$/);
});

test('every progression in a ii-V-i uses a half-diminished ii and all flat keys spell with flats', () => {
  const ch = resolveProgression(['iiø7', 'V7', 'i7'], 'Eb', 'minor');
  assert.deepEqual(ch.map((c) => c.symbol), ['Fm7b5', 'Bb7', 'Ebm7']);
  const blues = resolveProgression(['I7', 'IV7', 'V7'], 'Bb', 'major').map((c) => c.symbol);
  assert.deepEqual(blues, ['Bb7', 'Eb7', 'F7']);
});

test('classic progression metadata', () => {
  const labIds = new Set(LAB_PRESETS.map((p) => p.id));
  assert.equal(new Set(CLASSICS.map((p) => p.id)).size, CLASSICS.length);
  for (const p of CLASSICS) {
    assert.equal(p.numerals.length, p.sevenths.length, p.id);
    assert.ok(SCALE_BY_ID[p.labScale], p.labScale);
    if (p.labPreset) assert.ok(labIds.has(p.labPreset), p.labPreset);
    assert.ok(KEYS[p.mode].some((k) => parseNote(k) === parseNote(p.key)), p.id);
  }
  assert.equal(bookRefNote('canon'), 'book:progressions-classics:canon');
  assert.equal(learnRefHref(bookRefNote('canon')), '/learn/voicings?p=canon#bookref');
  assert.equal(learnRefHref('book:progressions-classics'), '/learn/books#progressions-classics');
});

test('drawn chords collapse repeats', () => {
  const ch: KeyChord[] = resolveProgression(['I7', 'I7', 'IV7', 'I7'], 'A', 'major');
  assert.deepEqual(drawnChords(ch).map((c) => c.symbol), ['A7', 'D7', 'A7']);
});
