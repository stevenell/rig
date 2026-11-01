// Music theory core: notes, scales, chords, diatonic harmony.
// Pitch classes are 0-11 with C = 0.

export const LETTERS = ["C", "D", "E", "F", "G", "A", "B"] as const;
export const LETTER_PC: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const SHARP_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

export const ALL_ROOTS = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];

export interface ScaleDef {
  id: string;
  name: string;
  intervals: number[];
  /** Short description of the scale's character/feel. */
  character: string;
  /** Well-known songs / uses to anchor the sound. */
  examples: string;
  /** The one move that defines this sound. */
  signature: string;
  category: "Major family" | "Minor family" | "Pentatonic / Blues" | "Modes" | "Exotic";
}

export const SCALES: ScaleDef[] = [
  {
    id: "major",
    name: "Major (Ionian)",
    intervals: [0, 2, 4, 5, 7, 9, 11],
    character: "Bright, happy, resolved. The default 'do-re-mi' sound.",
    examples: "Let It Be, Twinkle Twinkle, most pop.",
    signature: "The pull of the 7th (leading tone) up to the root.",
    category: "Major family",
  },
  {
    id: "minor",
    name: "Natural Minor (Aeolian)",
    intervals: [0, 2, 3, 5, 7, 8, 10],
    character: "Sad, serious, moody. The default minor sound.",
    examples: "Losing My Religion, Stairway (intro feel).",
    signature: "Flat 3, flat 6, flat 7 — all the 'dark' notes.",
    category: "Minor family",
  },
  {
    id: "dorian",
    name: "Dorian",
    intervals: [0, 2, 3, 5, 7, 9, 10],
    character: "Minor but hopeful — jazzy, funky, Celtic.",
    examples: "So What (Miles), Scarborough Fair, Oye Como Va.",
    signature: "The natural 6th brightening an otherwise minor scale.",
    category: "Modes",
  },
  {
    id: "phrygian",
    name: "Phrygian",
    intervals: [0, 1, 3, 5, 7, 8, 10],
    character: "Dark, tense, Spanish/metal flavor.",
    examples: "Flamenco, lots of metal riffs.",
    signature: "The flat 2 right above the root.",
    category: "Modes",
  },
  {
    id: "lydian",
    name: "Lydian",
    intervals: [0, 2, 4, 6, 7, 9, 11],
    character: "Bright, dreamy, floating, cinematic.",
    examples: "The Simpsons theme, Flying (E.T.).",
    signature: "The sharp 4 (#11) that sounds like magic.",
    category: "Modes",
  },
  {
    id: "mixolydian",
    name: "Mixolydian",
    intervals: [0, 2, 4, 5, 7, 9, 10],
    character: "Major but bluesy/rock — dominant feel.",
    examples: "Sweet Home Alabama, Sweet Child O' Mine.",
    signature: "Major scale with a flat 7 for a bluesy edge.",
    category: "Modes",
  },
  {
    id: "locrian",
    name: "Locrian",
    intervals: [0, 1, 3, 5, 6, 8, 10],
    character: "Unstable, dissonant — rarely a home base.",
    examples: "Metal passages, tension sections.",
    signature: "Flat 5 — the root chord itself is diminished.",
    category: "Modes",
  },
  {
    id: "harmonicMinor",
    name: "Harmonic Minor",
    intervals: [0, 2, 3, 5, 7, 8, 11],
    character: "Exotic, dramatic, classical/Middle-Eastern.",
    examples: "Neoclassical shred, tango, Malagueña.",
    signature: "The big jump from flat-6 to the natural 7th.",
    category: "Minor family",
  },
  {
    id: "melodicMinor",
    name: "Melodic Minor",
    intervals: [0, 2, 3, 5, 7, 9, 11],
    character: "Smooth minor with a jazzy, sophisticated lift.",
    examples: "Jazz standards, film scores.",
    signature: "Natural 6 and 7 over a minor 3rd.",
    category: "Minor family",
  },
  {
    id: "majorPent",
    name: "Major Pentatonic",
    intervals: [0, 2, 4, 7, 9],
    character: "Open, sweet, safe. Country/rock lead staple.",
    examples: "My Girl, Amazing Grace.",
    signature: "No half steps — every note sounds 'right'.",
    category: "Pentatonic / Blues",
  },
  {
    id: "minorPent",
    name: "Minor Pentatonic",
    intervals: [0, 3, 5, 7, 10],
    character: "The go-to rock/blues soloing scale.",
    examples: "Nearly every blues & classic-rock solo.",
    signature: "Five notes you can't play a wrong one in.",
    category: "Pentatonic / Blues",
  },
  {
    id: "bluesMinor",
    name: "Minor Blues",
    intervals: [0, 3, 5, 6, 7, 10],
    character: "Minor pentatonic with grit and attitude.",
    examples: "Pride and Joy, most blues leads.",
    signature: "The 'blue note' flat-5 passing tone.",
    category: "Pentatonic / Blues",
  },
  {
    id: "bluesMajor",
    name: "Major Blues",
    intervals: [0, 2, 3, 4, 7, 9],
    character: "Sweet major sound with a bluesy slide.",
    examples: "Country blues, Chuck Berry licks.",
    signature: "The flat-3 to natural-3 slide.",
    category: "Pentatonic / Blues",
  },
];

export const SCALE_BY_ID: Record<string, ScaleDef> = Object.fromEntries(
  SCALES.map((s) => [s.id, s]),
);

export interface ChordFormula {
  suffix: string;
  name: string;
  intervals: number[];
}

export const CHORD_FORMULAS: Record<string, ChordFormula> = {
  maj: { suffix: "", name: "Major", intervals: [0, 4, 7] },
  min: { suffix: "m", name: "Minor", intervals: [0, 3, 7] },
  dim: { suffix: "dim", name: "Diminished", intervals: [0, 3, 6] },
  aug: { suffix: "aug", name: "Augmented", intervals: [0, 4, 8] },
  sus2: { suffix: "sus2", name: "Suspended 2nd", intervals: [0, 2, 7] },
  sus4: { suffix: "sus4", name: "Suspended 4th", intervals: [0, 5, 7] },
  maj7: { suffix: "maj7", name: "Major 7th", intervals: [0, 4, 7, 11] },
  min7: { suffix: "m7", name: "Minor 7th", intervals: [0, 3, 7, 10] },
  dom7: { suffix: "7", name: "Dominant 7th", intervals: [0, 4, 7, 10] },
  m7b5: { suffix: "m7b5", name: "Half-Diminished", intervals: [0, 3, 6, 10] },
  dim7: { suffix: "dim7", name: "Diminished 7th", intervals: [0, 3, 6, 9] },
  mMaj7: { suffix: "mMaj7", name: "Minor-Major 7th", intervals: [0, 3, 7, 11] },
  maj6: { suffix: "6", name: "Major 6th", intervals: [0, 4, 7, 9] },
  min6: { suffix: "m6", name: "Minor 6th", intervals: [0, 3, 7, 9] },
  add9: { suffix: "add9", name: "Add 9", intervals: [0, 4, 7, 14] },
  dom9: { suffix: "9", name: "Dominant 9th", intervals: [0, 4, 7, 10, 14] },
};

export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/** Parse a note name like "C#", "Bb", "F" into a pitch class 0-11. */
export function parseNote(name: string): number {
  const m = name.match(/^([A-Ga-g])([#b]*)$/);
  if (!m) return 0;
  const letter = m[1].toUpperCase();
  let pc = LETTER_PC[letter];
  for (const acc of m[2]) pc += acc === "#" ? 1 : -1;
  return mod(pc, 12);
}

/** Decide whether a key prefers flat spelling. */
export function preferFlats(rootName: string, isMinor = false): boolean {
  if (rootName.includes("b")) return true;
  if (rootName.includes("#")) return false;
  const flatMajors = new Set(["F"]);
  const flatMinors = new Set(["D", "G", "C", "F"]);
  return isMinor ? flatMinors.has(rootName) : flatMajors.has(rootName);
}

/** Name a pitch class using sharp or flat spelling. */
export function noteName(pc: number, flats = false): string {
  return (flats ? FLAT_NAMES : SHARP_NAMES)[mod(pc, 12)];
}

function accidentalString(diff: number): string {
  // diff in 0..2 => sharps, 10..11 => flats
  if (diff <= 2) return "#".repeat(diff);
  if (diff >= 10) return "b".repeat(12 - diff);
  return "";
}

/**
 * Spell the notes of a scale. Seven-note scales use proper letter-name
 * stepping so each degree gets a distinct letter (correct sharps/flats);
 * others fall back to sharp/flat preference.
 */
export function spellScale(rootName: string, scale: ScaleDef, isMinor?: boolean): string[] {
  const rootPc = parseNote(rootName);
  if (scale.intervals.length === 7) {
    const rootLetter = rootName[0].toUpperCase();
    const startIdx = LETTERS.indexOf(rootLetter as (typeof LETTERS)[number]);
    return scale.intervals.map((semi, i) => {
      const letter = LETTERS[mod(startIdx + i, 7)];
      const targetPc = mod(rootPc + semi, 12);
      const diff = mod(targetPc - LETTER_PC[letter], 12);
      return letter + accidentalString(diff);
    });
  }
  const flats = preferFlats(rootName, isMinor ?? scale.category === "Minor family");
  return scale.intervals.map((semi) => noteName(rootPc + semi, flats));
}

/** Pitch classes of a scale from a root. */
export function scalePitchClasses(rootName: string, scale: ScaleDef): number[] {
  const rootPc = parseNote(rootName);
  return scale.intervals.map((semi) => mod(rootPc + semi, 12));
}

export interface ChordInfo {
  degree: number; // 1-7
  roman: string;
  rootPc: number;
  rootName: string;
  quality: keyof typeof CHORD_FORMULAS;
  symbol: string; // e.g. "Am", "G7"
  intervals: number[];
  notePcs: number[];
  noteNames: string[];
  func: "T" | "S" | "D"; // tonic / subdominant / dominant grouping
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
// Functional grouping by scale degree (classic tonic/subdominant/dominant families).
const FUNCTION_BY_DEGREE: Array<"T" | "S" | "D"> = ["T", "S", "T", "S", "D", "T", "D"];

function detectTriadQuality(intervals: number[]): keyof typeof CHORD_FORMULAS {
  const [, third, fifth] = intervals;
  if (third === 4 && fifth === 7) return "maj";
  if (third === 3 && fifth === 7) return "min";
  if (third === 3 && fifth === 6) return "dim";
  if (third === 4 && fifth === 8) return "aug";
  return "maj";
}

function detectSeventhQuality(intervals: number[]): keyof typeof CHORD_FORMULAS {
  const [, third, fifth, seventh] = intervals;
  if (third === 4 && fifth === 7 && seventh === 11) return "maj7";
  if (third === 3 && fifth === 7 && seventh === 10) return "min7";
  if (third === 4 && fifth === 7 && seventh === 10) return "dom7";
  if (third === 3 && fifth === 6 && seventh === 10) return "m7b5";
  if (third === 3 && fifth === 6 && seventh === 9) return "dim7";
  if (third === 3 && fifth === 7 && seventh === 11) return "mMaj7";
  if (third === 4 && fifth === 8 && seventh === 11) return "maj7";
  return "maj7";
}

function romanFor(degree: number, quality: keyof typeof CHORD_FORMULAS): string {
  const base = ROMAN[degree - 1];
  const isMinorish = quality.startsWith("min") || quality === "m7b5" || quality === "dim" || quality === "dim7" || quality === "mMaj7";
  let r = isMinorish ? base.toLowerCase() : base;
  if (quality === "dim" || quality === "dim7" || quality === "m7b5") r += "°";
  if (quality === "aug") r += "+";
  if (quality === "maj7") r += "maj7";
  else if (quality === "min7") r += "7";
  else if (quality === "dom7") r += "7";
  else if (quality === "m7b5") r += "7";
  else if (quality === "dim7") r += "7";
  return r;
}

/**
 * Build diatonic chords (triads or sevenths) for a scale. Only defined for
 * seven-note scales; returns [] otherwise.
 */
export function diatonicChords(
  rootName: string,
  scale: ScaleDef,
  sevenths = false,
): ChordInfo[] {
  if (scale.intervals.length !== 7) return [];
  const rootPc = parseNote(rootName);
  const isMinorKey = scale.intervals[2] === 3;
  const flats = preferFlats(rootName, isMinorKey);
  const scalePcs = scale.intervals.map((s) => mod(rootPc + s, 12));
  const absSemis = scale.intervals; // semitones above root for each degree

  const chords: ChordInfo[] = [];
  for (let i = 0; i < 7; i++) {
    const tones = sevenths ? [0, 2, 4, 6] : [0, 2, 4];
    // absolute semitone value of each chord tone above the key root
    const chordAbs = tones.map((t) => {
      const idx = (i + t) % 7;
      const octaveBump = Math.floor((i + t) / 7) * 12;
      return absSemis[idx] + octaveBump;
    });
    const chordRootAbs = chordAbs[0];
    const intervals = chordAbs.map((a) => a - chordRootAbs);
    const quality = sevenths ? detectSeventhQuality(intervals) : detectTriadQuality(intervals);
    const formula = CHORD_FORMULAS[quality];
    const chordRootPc = scalePcs[i];
    const chordRootName = noteName(chordRootPc, flats);
    chords.push({
      degree: i + 1,
      roman: romanFor(i + 1, quality),
      rootPc: chordRootPc,
      rootName: chordRootName,
      quality,
      symbol: chordRootName + formula.suffix,
      intervals: formula.intervals,
      notePcs: formula.intervals.map((iv) => mod(chordRootPc + iv, 12)),
      noteNames: formula.intervals.map((iv) => noteName(chordRootPc + iv, flats)),
      func: FUNCTION_BY_DEGREE[i],
    });
  }
  return chords;
}

/** Build a single chord's pitch classes from a root name + quality id. */
export function chordPitchClasses(rootName: string, quality: keyof typeof CHORD_FORMULAS): number[] {
  const rootPc = parseNote(rootName);
  return CHORD_FORMULAS[quality].intervals.map((iv) => mod(rootPc + iv, 12));
}

/** Interval label (1, b3, 5, etc.) for a semitone distance from a root. */
export function intervalLabel(semi: number): string {
  const labels: Record<number, string> = {
    0: "R",
    1: "b2",
    2: "2",
    3: "b3",
    4: "3",
    5: "4",
    6: "b5",
    7: "5",
    8: "b6",
    9: "6",
    10: "b7",
    11: "7",
  };
  return labels[mod(semi, 12)] ?? String(semi);
}

/** Suggest scales that work for noodling over a given key/scale context. */
export interface ScaleSuggestion {
  rootName: string;
  scale: ScaleDef;
  reason: string;
}

export function suggestScales(rootName: string, scale: ScaleDef): ScaleSuggestion[] {
  const rootPc = parseNote(rootName);
  const isMinor = scale.intervals[2] === 3;
  const flats = preferFlats(rootName, isMinor);
  const out: ScaleSuggestion[] = [];

  if (isMinor) {
    out.push({ rootName, scale: SCALE_BY_ID.minorPent, reason: "Safe home base — can't miss." });
    out.push({ rootName, scale: SCALE_BY_ID.bluesMinor, reason: "Add the blue note for grit." });
    out.push({ rootName, scale: SCALE_BY_ID.minor, reason: "Full 7-note minor for melody." });
    out.push({ rootName, scale: SCALE_BY_ID.dorian, reason: "Brighter minor — lift the 6th." });
    out.push({ rootName, scale: SCALE_BY_ID.harmonicMinor, reason: "Exotic tension over the V chord." });
  } else {
    out.push({ rootName, scale: SCALE_BY_ID.majorPent, reason: "Safe home base — sweet and open." });
    // relative minor pentatonic (down a minor 3rd) shares the same notes
    const relMinor = noteName(rootPc + 9, flats);
    out.push({ rootName: relMinor, scale: SCALE_BY_ID.minorPent, reason: "Relative minor pent — same notes, bluesier feel." });
    out.push({ rootName, scale: SCALE_BY_ID.major, reason: "Full major scale for melodies." });
    out.push({ rootName, scale: SCALE_BY_ID.mixolydian, reason: "Flat the 7th for a rock/blues edge." });
    out.push({ rootName, scale: SCALE_BY_ID.bluesMajor, reason: "Major blues for a country/blues slide." });
  }
  return out;
}
