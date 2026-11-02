/**
 * Campfire chord logic: chord parsing, transposing, capo options and the
 * "which songs can I play with these chords" filter. Pure functions only, so
 * the page script and the node tests share them.
 */

const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const LETTER: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** How each key is usually named, by pitch class. */
const MAJOR_KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const MINOR_KEYS = ['Cm', 'C#m', 'Dm', 'Ebm', 'Em', 'Fm', 'F#m', 'Gm', 'G#m', 'Am', 'Bbm', 'Bm'];

/** Keys whose chords are spelled with flats. */
const FLAT_KEYS = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm']);

export const ROOTS = MAJOR_KEYS;

const mod = (n: number, m: number) => ((n % m) + m) % m;

export function notePc(name: string): number {
  const m = /^([A-G])([#b]?)$/.exec(name.trim());
  if (!m) throw new Error(`not a note: ${name}`);
  return mod(LETTER[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), 12);
}

export function pcName(pc: number, flats = false): string {
  return (flats ? FLATS : SHARPS)[mod(pc, 12)];
}

export interface ParsedChord {
  root: string;
  /** Everything after the root: m, 7, sus4, add9, maj7, m7 … */
  quality: string;
  bass: string | null;
}

const CHORD_RE = /^([A-G][#b]?)([^/\s]*)(?:\/([A-G][#b]?))?$/;

export function parseChord(sym: string): ParsedChord | null {
  const m = CHORD_RE.exec(sym.trim());
  if (!m) return null;
  return { root: m[1], quality: m[2], bass: m[3] ?? null };
}

export const isChord = (sym: string) => parseChord(sym) !== null;

export function transposeChord(sym: string, semitones: number, flats = false): string {
  const c = parseChord(sym);
  if (!c) return sym;
  const root = pcName(notePc(c.root) + semitones, flats);
  const bass = c.bass ? '/' + pcName(notePc(c.bass) + semitones, flats) : '';
  return root + c.quality + bass;
}

/** Transpose every chord token in a progression line, keeping bar lines and repeat marks. */
export function transposeLine(line: string, semitones: number, flats = false): string {
  return line
    .split(/(\s+)/)
    .map((tok) => (isChord(tok) ? transposeChord(tok, semitones, flats) : tok))
    .join('');
}

/**
 * Transpose a progression and spell it for the new key: the first chord is taken
 * as home, so G D Em C +3 gives Bb F Gm Eb rather than A# F Gm D#.
 */
export function transposeProgression(line: string, semitones: number): string {
  const first = line.split(/\s+/).map(parseChord).find(Boolean);
  let flats = false;
  if (first) {
    const minor = /^m(?!aj)/.test(first.quality);
    flats = FLAT_KEYS.has(soundingKey(first.root + (minor ? 'm' : ''), semitones));
  }
  return transposeLine(line, semitones, flats);
}

/** Split a key like "Bb", "F#m", "Am" into root and minor flag. */
export function parseKey(key: string): { root: string; minor: boolean } {
  const m = /^([A-G][#b]?)(m?)$/.exec(key.trim());
  if (!m) throw new Error(`not a key: ${key}`);
  return { root: m[1], minor: m[2] === 'm' };
}

/** Canonical name for a key, e.g. "A#" → "Bb", "Dbm" → "C#m". */
export function keyName(key: string): string {
  const { root, minor } = parseKey(key);
  return (minor ? MINOR_KEYS : MAJOR_KEYS)[notePc(root)];
}

export const keyPrefersFlats = (key: string) => FLAT_KEYS.has(keyName(key));

/** The key that sounds when shape-key `shapeKey` is played with a capo at `capo`. */
export function soundingKey(shapeKey: string, capo: number): string {
  const { root, minor } = parseKey(shapeKey);
  return (minor ? MINOR_KEYS : MAJOR_KEYS)[mod(notePc(root) + capo, 12)];
}

/** Transpose a key name by `semitones`. */
export const transposeKey = soundingKey;

/** Open-position key families and the chords a campfire player uses in each. */
export const SHAPE_FAMILIES: { key: string; chords: string[]; note?: string }[] = [
  { key: 'G', chords: ['G', 'C', 'D', 'Em', 'Am', 'D7'] },
  { key: 'C', chords: ['C', 'F', 'G', 'Am', 'Dm', 'Em', 'G7'], note: 'F: use Fmaj7 or the mini F' },
  { key: 'D', chords: ['D', 'G', 'A', 'Em', 'Bm', 'A7'], note: 'Bm is a small barre' },
  { key: 'A', chords: ['A', 'D', 'E', 'E7', 'Bm', 'F#m'], note: 'F#m / Bm are barres' },
  { key: 'E', chords: ['E', 'A', 'B7', 'E7', 'C#m', 'F#m'], note: 'C#m / F#m are barres' },
  { key: 'Am', chords: ['Am', 'Dm', 'Em', 'E7', 'C', 'G', 'F'] },
  { key: 'Em', chords: ['Em', 'Am', 'B7', 'C', 'D', 'G'] },
  { key: 'Dm', chords: ['Dm', 'Gm', 'A7', 'C', 'F', 'Bb'], note: 'Gm / Bb are barres, so this one is the hardest' },
];

export interface CapoOption {
  capo: number;
  shapeKey: string;
  /** Chord shapes you finger … */
  shapes: string[];
  /** … and the chords that actually sound. */
  sounding: string[];
  note?: string;
}

/**
 * Ways to play in `key` using open shapes: every family of the same mode whose
 * capo position is between 0 and `maxCapo`, lowest capo first.
 */
export function capoOptions(key: string, maxCapo = 7): CapoOption[] {
  const { root, minor } = parseKey(key);
  const target = notePc(root);
  const flats = keyPrefersFlats(key);
  return SHAPE_FAMILIES.filter((f) => parseKey(f.key).minor === minor)
    .map((f) => {
      const capo = mod(target - notePc(parseKey(f.key).root), 12);
      return {
        capo,
        shapeKey: f.key,
        shapes: f.chords,
        sounding: f.chords.map((c) => transposeChord(c, capo, flats)),
        note: f.note,
      };
    })
    .filter((o) => o.capo <= maxCapo)
    .sort((a, b) => a.capo - b.capo);
}

/** Chord shapes to finger for chords that should sound as written, with a capo at `capo`. */
export function shapesForCapo(sounding: string[], capo: number): string[] {
  return sounding.map((c) => transposeChord(c, -capo));
}

/** All chord tokens of a progression text, in first-seen order. */
export function chordsIn(text: string): string[] {
  const out: string[] = [];
  for (const tok of text.split(/\s+/)) if (isChord(tok) && !out.includes(tok)) out.push(tok);
  return out;
}

/** A slash chord needs the same grip as its upper chord for campfire purposes (G/B → G). */
export function gripOf(sym: string): string {
  const c = parseChord(sym);
  return c ? c.root + c.quality : sym;
}

/** True when every chord of the song is in `known` (slash chords count as their upper chord). */
export function usesOnly(songChords: string[], known: Iterable<string>): boolean {
  const k = new Set([...known].map(gripOf));
  return songChords.every((c) => k.has(gripOf(c)));
}

/** Chords of the song that are not in `known`. */
export function missingChords(songChords: string[], known: Iterable<string>): string[] {
  const k = new Set([...known].map(gripOf));
  return [...new Set(songChords.map(gripOf))].filter((c) => !k.has(c));
}

/** Songs playable with `known`, plus the near misses (one chord short) for the "learn next" hint. */
export function playable<T extends { chords: string[] }>(songs: T[], known: Iterable<string>) {
  const k = [...known];
  return {
    yes: songs.filter((s) => usesOnly(s.chords, k)),
    oneAway: songs
      .map((s) => ({ song: s, missing: missingChords(s.chords, k) }))
      .filter((x) => x.missing.length === 1),
  };
}
