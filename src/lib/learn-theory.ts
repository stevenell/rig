/**
 * Theory helpers for /learn: circle of fifths, key signatures, correctly
 * spelled diatonic chords and roman-numeral progressions in any key.
 * Pure functions (no DOM, no env) so tests can import them directly.
 */
import { ALL_ROOTS, LETTERS, LETTER_PC, mod, parseNote } from '../lab/lib/theory.ts';

export type Mode = 'major' | 'minor';
export type Quality =
  | 'maj' | 'min' | 'dim' | 'aug' | 'dom7' | 'maj7' | 'm7' | 'm7b5' | 'dim7'
  | 'sus2' | 'sus4' | 'add9' | 'madd9' | 'dom9' | '5';

const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11];
const MINOR_STEPS = [0, 2, 3, 5, 7, 8, 10];
const SHARP_ORDER = ['F#', 'C#', 'G#', 'D#', 'A#', 'E#', 'B#'];
const FLAT_ORDER = ['Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb', 'Fb'];

/** Chord tones as [semitones, letter steps] above the root, so they spell correctly. */
const TONES: Record<Quality, [number, number][]> = {
  maj: [[0, 0], [4, 2], [7, 4]],
  min: [[0, 0], [3, 2], [7, 4]],
  dim: [[0, 0], [3, 2], [6, 4]],
  aug: [[0, 0], [4, 2], [8, 4]],
  dom7: [[0, 0], [4, 2], [7, 4], [10, 6]],
  maj7: [[0, 0], [4, 2], [7, 4], [11, 6]],
  m7: [[0, 0], [3, 2], [7, 4], [10, 6]],
  m7b5: [[0, 0], [3, 2], [6, 4], [10, 6]],
  dim7: [[0, 0], [3, 2], [6, 4], [9, 6]],
  sus2: [[0, 0], [2, 1], [7, 4]],
  sus4: [[0, 0], [5, 3], [7, 4]],
  add9: [[0, 0], [4, 2], [7, 4], [2, 1]],
  madd9: [[0, 0], [3, 2], [7, 4], [2, 1]],
  dom9: [[0, 0], [4, 2], [7, 4], [10, 6], [2, 1]],
  '5': [[0, 0], [7, 4]],
};

export const SUFFIX: Record<Quality, string> = {
  maj: '', min: 'm', dim: 'dim', aug: 'aug', dom7: '7', maj7: 'maj7', m7: 'm7', m7b5: 'm7b5', dim7: 'dim7',
  sus2: 'sus2', sus4: 'sus4', add9: 'add9', madd9: 'm(add9)', dom9: '9', '5': '5',
};

const accidental = (diff: number) => (diff === 0 ? '' : diff <= 2 ? '#'.repeat(diff) : 'b'.repeat(12 - diff));

/** Spell the note `semis` semitones and `steps` letters above `root` (e.g. ('Eb', 4, 2) -> 'G'). */
export function spellAbove(root: string, semis: number, steps: number): string {
  const letter = LETTERS[mod(LETTERS.indexOf(root[0].toUpperCase() as (typeof LETTERS)[number]) + steps, 7)];
  const pc = mod(parseNote(root) + semis, 12);
  return letter + accidental(mod(pc - LETTER_PC[letter], 12));
}

export function scaleNotes(tonic: string, mode: Mode): string[] {
  const steps = mode === 'major' ? MAJOR_STEPS : MINOR_STEPS;
  return steps.map((s, i) => spellAbove(tonic, s, i));
}

export function chordNotes(root: string, q: Quality): string[] {
  return TONES[q].map(([s, l]) => spellAbove(root, s, l));
}

export const chordSymbol = (root: string, q: Quality) => root + SUFFIX[q];

export function relativeMinor(majorTonic: string): string {
  return scaleNotes(majorTonic, 'major')[5];
}

export function relativeMajor(minorTonic: string): string {
  return scaleNotes(minorTonic, 'minor')[2];
}

export interface KeySignature {
  count: number;
  type: 'sharps' | 'flats' | 'none';
  accidentals: string[];
}

export function keySignature(tonic: string, mode: Mode): KeySignature {
  const accs = scaleNotes(tonic, mode).filter((n) => n.length > 1);
  if (!accs.length) return { count: 0, type: 'none', accidentals: [] };
  const sharp = accs[0].includes('#');
  const order = sharp ? SHARP_ORDER : FLAT_ORDER;
  accs.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return { count: accs.length, type: sharp ? 'sharps' : 'flats', accidentals: accs };
}

export function describeSignature(sig: KeySignature): string {
  if (sig.type === 'none') return 'No sharps or flats';
  return `${sig.count} ${sig.count === 1 ? sig.type.slice(0, -1) : sig.type}: ${sig.accidentals.join(' ')}`;
}

// ───────────────────────────── roman numerals ─────────────────────────────

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

const MINORISH = new Set<Quality>(['min', 'm7', 'dim', 'm7b5', 'dim7', 'madd9']);

/** Roman numeral for a chord on scale degree 1-7 (upper = major, lower = minor, ° dim, ø half-dim). */
export function romanNumeral(degree: number, q: Quality, accidentalPrefix = ''): string {
  const base = ROMAN[degree - 1];
  let r = MINORISH.has(q) ? base.toLowerCase() : base;
  if (q === 'dim') r += '°';
  else if (q === 'dim7') r += '°7';
  else if (q === 'm7b5') r += 'ø7';
  else if (q === 'aug') r += '+';
  else if (q === 'maj7') r += 'maj7';
  else if (q === 'dom7' || q === 'm7') r += '7';
  else if (q === 'dom9') r += '9';
  else if (q !== 'maj' && q !== 'min') r += SUFFIX[q].replace(/^m(?=\()/, '');
  return accidentalPrefix + r;
}

export interface KeyChord {
  degree: number;
  roman: string;
  root: string;
  quality: Quality;
  symbol: string;
  notes: string[];
}

const TRIADS: Record<Mode, Quality[]> = {
  major: ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'],
  minor: ['min', 'dim', 'maj', 'min', 'min', 'maj', 'maj'],
};
const SEVENTHS: Record<Mode, Quality[]> = {
  major: ['maj7', 'm7', 'm7', 'maj7', 'dom7', 'm7', 'm7b5'],
  minor: ['m7', 'm7b5', 'maj7', 'm7', 'm7', 'maj7', 'dom7'],
};

export function diatonicChords(tonic: string, mode: Mode, sevenths = false): KeyChord[] {
  const notes = scaleNotes(tonic, mode);
  const qs = (sevenths ? SEVENTHS : TRIADS)[mode];
  return notes.map((root, i) => ({
    degree: i + 1,
    roman: romanNumeral(i + 1, qs[i]),
    root,
    quality: qs[i],
    symbol: chordSymbol(root, qs[i]),
    notes: chordNotes(root, qs[i]),
  }));
}

const NUMERAL_RE = /^(b|#)?(VII|VI|V|IV|III|II|I|vii|vi|v|iv|iii|ii|i)(°7|ø7|°|ø|\+|maj7|7|9|sus2|sus4|add9|5)?$/;

/**
 * Resolve a roman numeral against a key. Degrees count from the key's own scale
 * (major scale in major keys, natural minor in minor keys); a leading b/# shifts
 * the root, so bVII in C is Bb and V in A minor is the harmonic-minor E major.
 */
export function resolveNumeral(numeral: string, tonic: string, mode: Mode): KeyChord {
  const m = numeral.match(NUMERAL_RE);
  if (!m) throw new Error(`bad numeral ${numeral}`);
  const [, acc = '', deg, suf = ''] = m;
  const degree = ROMAN.indexOf(deg.toUpperCase()) + 1;
  const upper = deg === deg.toUpperCase();
  let root = scaleNotes(tonic, mode)[degree - 1];
  if (acc === 'b') root = root.endsWith('#') ? root.slice(0, -1) : root + 'b';
  if (acc === '#') root = root.endsWith('b') ? root.slice(0, -1) : root + '#';
  const q: Quality =
    suf === '5' ? '5'
    : suf === '°7' ? 'dim7'
    : suf === 'ø7' || suf === 'ø' ? 'm7b5'
    : suf === '°' ? 'dim'
    : suf === '+' ? 'aug'
    : suf === 'maj7' ? 'maj7'
    : suf === '7' ? (upper ? 'dom7' : 'm7')
    : suf === '9' ? 'dom9'
    : suf === 'sus2' ? 'sus2'
    : suf === 'sus4' ? 'sus4'
    : suf === 'add9' ? (upper ? 'add9' : 'madd9')
    : upper ? 'maj' : 'min';
  return { degree, roman: numeral, root, quality: q, symbol: chordSymbol(root, q), notes: chordNotes(root, q) };
}

export const resolveProgression = (numerals: string[], tonic: string, mode: Mode) =>
  numerals.map((n) => resolveNumeral(n, tonic, mode));

// ───────────────────────────── circle of fifths ─────────────────────────────

export interface CircleKey {
  /** 0 = top (C / Am), clockwise. */
  pos: number;
  major: string;
  minor: string;
  /** Enharmonic spellings at the bottom of the circle. */
  majorAlt?: string;
  minorAlt?: string;
}

export const CIRCLE: CircleKey[] = [
  { pos: 0, major: 'C', minor: 'A' },
  { pos: 1, major: 'G', minor: 'E' },
  { pos: 2, major: 'D', minor: 'B' },
  { pos: 3, major: 'A', minor: 'F#' },
  { pos: 4, major: 'E', minor: 'C#' },
  { pos: 5, major: 'B', minor: 'G#', majorAlt: 'Cb', minorAlt: 'Ab' },
  { pos: 6, major: 'F#', minor: 'D#', majorAlt: 'Gb', minorAlt: 'Eb' },
  { pos: 7, major: 'Db', minor: 'Bb', majorAlt: 'C#', minorAlt: 'A#' },
  { pos: 8, major: 'Ab', minor: 'F' },
  { pos: 9, major: 'Eb', minor: 'C' },
  { pos: 10, major: 'Bb', minor: 'G' },
  { pos: 11, major: 'F', minor: 'D' },
];

/** Find a key on the circle by any spelling ('Gb' and 'F#' land on the same slot). */
export function circleSlot(tonic: string, mode: Mode): CircleKey {
  const pc = parseNote(tonic);
  return CIRCLE.find((k) => parseNote(mode === 'major' ? k.major : k.minor) === pc)!;
}

export const keyLabel = (tonic: string, mode: Mode) => `${tonic} ${mode}`;
export const keyId = (tonic: string, mode: Mode) => `${tonic}-${mode}`;

/** Accepts 'G', 'G-major', 'Em', 'E-minor', 'F#m', 'Bb minor', 'Ebm'. Returns null when it isn't a key. */
export function parseKey(raw: string | null | undefined): { tonic: string; mode: Mode } | null {
  if (!raw) return null;
  const m = raw.trim().match(/^([A-Ga-g])([#b♯♭]?)\s*[- ]?\s*(major|maj|minor|min|m)?$/i);
  if (!m) return null;
  const tonic = m[1].toUpperCase() + m[2].replace('♯', '#').replace('♭', 'b');
  const word = (m[3] || '').toLowerCase();
  const mode: Mode = word === 'm' || word.startsWith('min') ? 'minor' : 'major';
  if (m[3] === 'M') return { tonic, mode: 'major' };
  return { tonic, mode };
}

/** Normalise any key to the circle's spelling so URLs stay canonical. */
export function canonicalKey(tonic: string, mode: Mode): { tonic: string; mode: Mode } {
  const slot = circleSlot(tonic, mode);
  const alt = mode === 'major' ? slot.majorAlt : slot.minorAlt;
  const main = mode === 'major' ? slot.major : slot.minor;
  return { tonic: alt && alt === tonic ? alt : main, mode };
}

export interface Neighbours {
  subdominant: { tonic: string; mode: Mode };
  dominant: { tonic: string; mode: Mode };
  relative: { tonic: string; mode: Mode };
  parallel: { tonic: string; mode: Mode };
}

export function neighbours(tonic: string, mode: Mode): Neighbours {
  const slot = circleSlot(tonic, mode);
  const at = (p: number) => CIRCLE[mod(p, 12)];
  const pick = (k: CircleKey) => (mode === 'major' ? k.major : k.minor);
  const relative = mode === 'major' ? relativeMinor(tonic) : relativeMajor(tonic);
  return {
    subdominant: { tonic: pick(at(slot.pos - 1)), mode },
    dominant: { tonic: pick(at(slot.pos + 1)), mode },
    relative: canonicalKey(relative, mode === 'major' ? 'minor' : 'major'),
    parallel: canonicalKey(tonic, mode === 'major' ? 'minor' : 'major'),
  };
}

// ───────────────────────────── common progressions ─────────────────────────────

export interface KeyProgression {
  id: string;
  name: string;
  numerals: string[];
  mode: Mode;
  note: string;
  /** Matching starter preset id in /lab (src/lab/lib/data.ts), if any. */
  labPreset?: string;
}

export const KEY_PROGRESSIONS: KeyProgression[] = [
  { id: 'I-IV-V', name: 'I–IV–V', numerals: ['I', 'IV', 'V'], mode: 'major', note: 'Three-chord rock, folk and punk.', labPreset: 'pop2' },
  { id: 'I-V-vi-IV', name: 'I–V–vi–IV', numerals: ['I', 'V', 'vi', 'IV'], mode: 'major', note: 'The pop loop.', labPreset: 'pop' },
  { id: 'vi-IV-I-V', name: 'vi–IV–I–V', numerals: ['vi', 'IV', 'I', 'V'], mode: 'major', note: 'Same chords, sadder start.', labPreset: 'axis' },
  { id: 'I-vi-IV-V', name: 'I–vi–IV–V', numerals: ['I', 'vi', 'IV', 'V'], mode: 'major', note: '50s ballad changes.', labPreset: '50s' },
  { id: 'ii-V-I', name: 'ii–V–I', numerals: ['ii7', 'V7', 'Imaj7'], mode: 'major', note: 'The jazz cadence; play it with shell or drop-2 voicings.', labPreset: 'jazz251' },
  { id: 'I-bVII-IV', name: 'I–bVII–IV', numerals: ['I', 'bVII', 'IV'], mode: 'major', note: 'Borrowed bVII: classic rock and grunge.' },
  { id: 'blues', name: '12-bar blues', numerals: ['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'], mode: 'major', note: 'One chord per bar, all dominant 7ths.', labPreset: 'blues' },
  { id: 'i-VI-III-VII', name: 'i–VI–III–VII', numerals: ['i', 'VI', 'III', 'VII'], mode: 'minor', note: 'Epic minor loop.', labPreset: 'minorpop' },
  { id: 'i-iv-v', name: 'i–iv–v', numerals: ['i', 'iv', 'v'], mode: 'minor', note: 'Plain natural-minor sound.', labPreset: 'minor64' },
  { id: 'i-iv-V', name: 'i–iv–V', numerals: ['i', 'iv', 'V'], mode: 'minor', note: 'Major V (harmonic minor) for a stronger pull home.' },
  { id: 'i-VII-VI-V', name: 'i–VII–VI–V', numerals: ['i', 'VII', 'VI', 'V'], mode: 'minor', note: 'Andalusian descent.', labPreset: 'andalusian' },
  { id: 'i-VI-VII', name: 'i–VI–VII', numerals: ['i', 'VI', 'VII'], mode: 'minor', note: 'Metal and film-score staple; climbs back to i.' },
  { id: 'ii-V-i', name: 'iiø–V–i', numerals: ['iiø7', 'V7', 'i7'], mode: 'minor', note: 'Minor-key jazz cadence.' },
];

export const progressionsFor = (mode: Mode) => KEY_PROGRESSIONS.filter((p) => p.mode === mode);

// ───────────────────────────── /lab link ─────────────────────────────

/** /lab uses sharp/flat roots from ALL_ROOTS; map any spelling onto the same pitch. */
export function labRoot(tonic: string): string {
  const pc = parseNote(tonic);
  return ALL_ROOTS.find((r) => parseNote(r) === pc)!;
}

export function labUrl(
  tonic: string,
  mode: Mode,
  opts: { prog?: string; sevenths?: boolean; hash?: 'shapes' | 'fretboard' } = {},
): string {
  const p = new URLSearchParams({ key: labRoot(tonic), scale: mode });
  if (opts.prog) p.set('prog', opts.prog);
  if (opts.sevenths) p.set('sevenths', '1');
  const hash = opts.hash === 'fretboard' ? '#fretboard-card' : opts.hash ? `#${opts.hash}` : '';
  return `/lab?${p}${hash}`;
}

export const circleUrl = (tonic: string, mode: Mode) => `/learn/circle?key=${encodeURIComponent(keyId(tonic, mode))}`;
