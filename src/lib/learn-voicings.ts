/**
 * Chord voicings for /learn/progressions, in standard tuning.
 * Movable shapes are stored as intervals above the root per string and turned
 * into frets for any root, so every chord gets open / barre / triad / shell /
 * drop-2 / power options without hand-typing hundreds of diagrams.
 */
import { mod, parseNote } from '../lab/lib/theory.ts';
import type { Quality } from './learn-theory.ts';

/** Open-string MIDI, low E first. */
export const STANDARD = [40, 45, 50, 55, 59, 64];

export type Family = 'open' | 'barre' | 'triad' | 'shell' | 'power';

export const FAMILIES: { id: Family; label: string; blurb: string }[] = [
  { id: 'open', label: 'Open', blurb: 'First-position chords with ringing open strings. Falls back to a barre shape when there is no common open form.' },
  { id: 'barre', label: 'Barre (E / A shape)', blurb: 'Movable full chords: root on the 6th string (E shape) or 5th string (A shape).' },
  { id: 'triad', label: 'Triads (top 3)', blurb: 'Three-note shapes on G-B-E. Small, bright, sit above a bass or a second guitar. Seventh chords drop to their triad.' },
  { id: 'shell', label: 'Shell / drop-2', blurb: 'Jazz comping: root-3rd-7th shells on the low strings, or drop-2 on D-G-B-E. Triads become 7ths here.' },
  { id: 'power', label: 'Power chords', blurb: 'Root + 5th (+ octave). Quality-neutral, so they work under distortion for heavy styles.' },
];

export interface Voicing {
  family: Family;
  name: string;
  /** Fret per string, low E first; -1 = muted. */
  frets: number[];
}

type Shape = { name: string; family: Family; q: Quality[]; iv: (number | null)[] };

/** Intervals in semitones above the root (negative = below), null = muted. Root string has 0. */
const SHAPES: Shape[] = [
  // E shape (root on 6th string)
  { family: 'barre', name: 'E shape', q: ['maj'], iv: [0, 7, 12, 16, 19, 24] },
  { family: 'barre', name: 'E shape', q: ['min'], iv: [0, 7, 12, 15, 19, 24] },
  { family: 'barre', name: 'E shape', q: ['dom7'], iv: [0, 7, 10, 16, 19, 24] },
  { family: 'barre', name: 'E shape', q: ['m7'], iv: [0, 7, 10, 15, 19, 24] },
  { family: 'barre', name: 'E shape', q: ['maj7'], iv: [0, null, 11, 16, 19, null] },
  { family: 'barre', name: 'E shape', q: ['sus4'], iv: [0, 7, 12, 17, 19, 24] },
  { family: 'barre', name: 'E shape', q: ['m7b5'], iv: [0, null, 10, 15, 18, null] },
  { family: 'barre', name: 'E shape', q: ['dim7'], iv: [0, null, 9, 15, 18, null] },
  // A shape (root on 5th string)
  { family: 'barre', name: 'A shape', q: ['maj'], iv: [null, 0, 7, 12, 16, 19] },
  { family: 'barre', name: 'A shape', q: ['min'], iv: [null, 0, 7, 12, 15, 19] },
  { family: 'barre', name: 'A shape', q: ['dom7'], iv: [null, 0, 7, 10, 16, 19] },
  { family: 'barre', name: 'A shape', q: ['m7'], iv: [null, 0, 7, 10, 15, 19] },
  { family: 'barre', name: 'A shape', q: ['maj7'], iv: [null, 0, 7, 11, 16, 19] },
  { family: 'barre', name: 'A shape', q: ['sus2'], iv: [null, 0, 7, 12, 14, 19] },
  { family: 'barre', name: 'A shape', q: ['sus4'], iv: [null, 0, 7, 12, 17, 19] },
  { family: 'barre', name: 'A shape', q: ['add9'], iv: [null, 0, 7, 14, 16, null] },
  { family: 'barre', name: 'A shape', q: ['madd9'], iv: [null, 0, 7, 14, 15, null] },
  { family: 'barre', name: 'A shape', q: ['dom9'], iv: [null, 0, 4, 10, 14, 19] },
  { family: 'barre', name: 'A shape', q: ['m7b5'], iv: [null, 0, 6, 10, 15, null] },
  { family: 'barre', name: 'A shape', q: ['dim7', 'dim'], iv: [null, 0, 6, 9, 15, null] },
  // Triads on G-B-E
  { family: 'triad', name: 'root position', q: ['maj', 'dom7', 'maj7', 'add9', 'dom9'], iv: [null, null, null, 0, 4, 7] },
  { family: 'triad', name: '1st inversion', q: ['maj', 'dom7', 'maj7', 'add9', 'dom9'], iv: [null, null, null, -8, -5, 0] },
  { family: 'triad', name: '2nd inversion', q: ['maj', 'dom7', 'maj7', 'add9', 'dom9'], iv: [null, null, null, -5, 0, 4] },
  { family: 'triad', name: 'root position', q: ['min', 'm7', 'madd9'], iv: [null, null, null, 0, 3, 7] },
  { family: 'triad', name: '1st inversion', q: ['min', 'm7', 'madd9'], iv: [null, null, null, -9, -5, 0] },
  { family: 'triad', name: '2nd inversion', q: ['min', 'm7', 'madd9'], iv: [null, null, null, -5, 0, 3] },
  { family: 'triad', name: 'root position', q: ['dim', 'm7b5', 'dim7'], iv: [null, null, null, 0, 3, 6] },
  { family: 'triad', name: 'sus2 on top', q: ['sus2'], iv: [null, null, null, 0, 2, 7] },
  { family: 'triad', name: 'sus4 on top', q: ['sus4'], iv: [null, null, null, 0, 5, 7] },
  // Shells (R-7-3 / R-3-7) and drop-2 on D-G-B-E
  { family: 'shell', name: 'shell, 6th-string root', q: ['dom7', 'dom9'], iv: [0, null, 10, 16, null, null] },
  { family: 'shell', name: 'shell, 6th-string root', q: ['maj7', 'maj', 'add9'], iv: [0, null, 11, 16, null, null] },
  { family: 'shell', name: 'shell, 6th-string root', q: ['m7', 'min', 'madd9'], iv: [0, null, 10, 15, null, null] },
  { family: 'shell', name: 'shell, 6th-string root', q: ['m7b5', 'dim'], iv: [0, null, 10, 15, 18, null] },
  { family: 'shell', name: 'shell, 5th-string root', q: ['dom7', 'dom9'], iv: [null, 0, 4, 10, null, null] },
  { family: 'shell', name: 'shell, 5th-string root', q: ['maj7', 'maj', 'add9'], iv: [null, 0, 4, 11, null, null] },
  { family: 'shell', name: 'shell, 5th-string root', q: ['m7', 'min', 'madd9'], iv: [null, 0, 3, 10, null, null] },
  { family: 'shell', name: 'drop-2, D-string root', q: ['maj7', 'maj', 'add9'], iv: [null, null, 0, 7, 11, 16] },
  { family: 'shell', name: 'drop-2, D-string root', q: ['dom7', 'dom9'], iv: [null, null, 0, 7, 10, 16] },
  { family: 'shell', name: 'drop-2, D-string root', q: ['m7', 'min', 'madd9'], iv: [null, null, 0, 7, 10, 15] },
  { family: 'shell', name: 'drop-2, D-string root', q: ['m7b5', 'dim'], iv: [null, null, 0, 6, 10, 15] },
  { family: 'shell', name: 'drop-2, D-string root', q: ['dim7'], iv: [null, null, 0, 6, 9, 15] },
  // Power chords (any quality)
  { family: 'power', name: '6th-string root', q: [], iv: [0, 7, 12, null, null, null] },
  { family: 'power', name: '5th-string root', q: [], iv: [null, 0, 7, 12, null, null] },
];

/** Common first-position chords, keyed by symbol. Frets low E first, -1 muted. */
export const OPEN: Record<string, number[]> = {
  C: [-1, 3, 2, 0, 1, 0], Cmaj7: [-1, 3, 2, 0, 0, 0], C7: [-1, 3, 2, 3, 1, 0], Cadd9: [-1, 3, 2, 0, 3, 0], Csus2: [-1, 3, 0, 0, 3, 3],
  D: [-1, -1, 0, 2, 3, 2], Dm: [-1, -1, 0, 2, 3, 1], D7: [-1, -1, 0, 2, 1, 2], Dmaj7: [-1, -1, 0, 2, 2, 2], Dm7: [-1, -1, 0, 2, 1, 1],
  Dsus2: [-1, -1, 0, 2, 3, 0], Dsus4: [-1, -1, 0, 2, 3, 3], D5: [-1, -1, 0, 2, 3, -1],
  E: [0, 2, 2, 1, 0, 0], Em: [0, 2, 2, 0, 0, 0], E7: [0, 2, 0, 1, 0, 0], Em7: [0, 2, 2, 0, 3, 0], Emaj7: [0, 2, 1, 1, 0, 0],
  Esus4: [0, 2, 2, 2, 0, 0], E5: [0, 2, 2, -1, -1, -1], 'Em(add9)': [0, 2, 4, 0, 0, 0],
  Fmaj7: [-1, -1, 3, 2, 1, 0],
  G: [3, 2, 0, 0, 0, 3], G7: [3, 2, 0, 0, 0, 1], Gmaj7: [3, 2, 0, 0, 0, 2], Gadd9: [3, -1, 0, 2, 0, 3],
  A: [-1, 0, 2, 2, 2, 0], Am: [-1, 0, 2, 2, 1, 0], A7: [-1, 0, 2, 0, 2, 0], Am7: [-1, 0, 2, 0, 1, 0], Amaj7: [-1, 0, 2, 1, 2, 0],
  Asus2: [-1, 0, 2, 2, 0, 0], Asus4: [-1, 0, 2, 2, 3, 0], Aadd9: [-1, 0, 2, 4, 2, 0], 'Am(add9)': [-1, 0, 2, 4, 1, 0], A5: [-1, 0, 2, 2, -1, -1],
  B7: [-1, 2, 1, 2, 0, 2],
};

/** Turn a shape into frets for a root (lowest position); moves up an octave if a fret would go below the nut. */
export function placeShape(iv: (number | null)[], rootPc: number, tuning = STANDARD): number[] {
  const rs = iv.indexOf(0);
  const base = mod(rootPc - tuning[rs], 12);
  const at = (shift: number) => iv.map((x, s) => (x === null ? -1 : base + shift + tuning[rs] + x - tuning[s]));
  const sounded = (frets: number[]) => frets.filter((_, s) => iv[s] !== null);
  return sounded(at(0)).some((f) => f < 0) ? at(12) : at(0);
}

/** Pitch classes sounded by a voicing. */
export const voicingPcs = (frets: number[], tuning = STANDARD) =>
  frets.flatMap((f, s) => (f < 0 ? [] : [mod(tuning[s] + f, 12)]));

export function voicingsFor(root: string, q: Quality, symbol: string, family: Family): Voicing[] {
  const pc = parseNote(root);
  const out: Voicing[] = [];
  if (family === 'open') {
    const o = OPEN[symbol] ?? OPEN[enharmonic(symbol)];
    if (o) return [{ family, name: 'open', frets: o }];
    return voicingsFor(root, q, symbol, 'barre').slice(0, 1).map((v) => ({ ...v, name: `${v.name} (no common open form)` }));
  }
  for (const sh of SHAPES) {
    if (sh.family !== family) continue;
    if (family !== 'power' && !sh.q.includes(q)) continue;
    out.push({ family, name: sh.name, frets: placeShape(sh.iv, pc) });
  }
  return out;
}

/** First-position shape for a chord symbol in either enharmonic spelling, if there is a common one. */
export const openShape = (symbol: string): number[] | undefined => OPEN[symbol] ?? OPEN[enharmonic(symbol)];

const ENH: Record<string, string> = { 'C#': 'Db', Db: 'C#', 'D#': 'Eb', Eb: 'D#', 'F#': 'Gb', Gb: 'F#', 'G#': 'Ab', Ab: 'G#', 'A#': 'Bb', Bb: 'A#' };
function enharmonic(symbol: string): string {
  const m = symbol.match(/^([A-G][#b]?)(.*)$/);
  return m && ENH[m[1]] ? ENH[m[1]] + m[2] : symbol;
}

export const fretString = (frets: number[]) =>
  frets.map((f) => (f < 0 ? 'x' : f > 9 ? `(${f})` : String(f))).join('');
