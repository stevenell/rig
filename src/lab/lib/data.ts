// Preset content: chord-progression presets and strum/rhythm patterns.

export interface ProgressionPreset {
  id: string;
  name: string;
  /** Scale degrees (1-7) mapped onto the current key's diatonic chords. */
  degrees: number[];
  genre: string;
  note: string;
  /** Which key flavor it best fits. */
  mode: "major" | "minor" | "any";
}

export const PROGRESSIONS: ProgressionPreset[] = [
  { id: "pop", name: "I–V–vi–IV", degrees: [1, 5, 6, 4], genre: "Pop", note: "The 'four chords of pop' — thousands of hits.", mode: "major" },
  { id: "50s", name: "I–vi–IV–V", degrees: [1, 6, 4, 5], genre: "50s / Doo-wop", note: "Stand By Me, classic ballads.", mode: "major" },
  { id: "canon", name: "I–V–vi–iii–IV–I–IV–V", degrees: [1, 5, 6, 3, 4, 1, 4, 5], genre: "Pachelbel", note: "The Canon progression — endlessly reused.", mode: "major" },
  { id: "blues", name: "I–IV–I–V–IV–I (12-bar feel)", degrees: [1, 1, 4, 4, 1, 1, 5, 4], genre: "Blues", note: "Play the chords as dominant 7ths.", mode: "major" },
  { id: "axis", name: "vi–IV–I–V", degrees: [6, 4, 1, 5], genre: "Pop (Axis)", note: "Same four chords, moodier start.", mode: "major" },
  { id: "jazz251", name: "ii–V–I", degrees: [2, 5, 1], genre: "Jazz", note: "The most important cadence in jazz.", mode: "major" },
  { id: "andalusian", name: "i–VII–VI–V", degrees: [1, 7, 6, 5], genre: "Flamenco / Rock", note: "Andalusian cadence — dramatic descent.", mode: "minor" },
  { id: "minorpop", name: "i–VI–III–VII", degrees: [1, 6, 3, 7], genre: "Minor Pop", note: "Epic, anthemic minor loop.", mode: "minor" },
  { id: "minor64", name: "i–iv–v", degrees: [1, 4, 5], genre: "Minor", note: "Classic minor blues/folk feel.", mode: "minor" },
  { id: "pop2", name: "I–IV–V", degrees: [1, 4, 5], genre: "Rock / Folk", note: "The three-chord workhorse.", mode: "major" },
];

export interface StrumPattern {
  id: string;
  name: string;
  /** One bar of 4/4 as eight eighth-notes: 'D' down, 'U' up, '-' rest. */
  pattern: string[];
  feel: string;
}

export const STRUM_PATTERNS: StrumPattern[] = [
  { id: "quarters", name: "Down on the beat", pattern: ["D", "-", "D", "-", "D", "-", "D", "-"], feel: "Simple, steady — good for learning." },
  { id: "eighths", name: "Straight eighths", pattern: ["D", "U", "D", "U", "D", "U", "D", "U"], feel: "Driving, energetic." },
  { id: "folk", name: "Classic folk", pattern: ["D", "-", "D", "U", "-", "U", "D", "U"], feel: "The 'D–DU–UDU' campfire strum." },
  { id: "pop", name: "Pop / island", pattern: ["D", "-", "-", "U", "-", "U", "D", "-"], feel: "Relaxed, syncopated groove." },
  { id: "rock", name: "Rock 8ths", pattern: ["D", "D", "U", "-", "D", "U", "D", "U"], feel: "Punchy rock rhythm." },
  { id: "ballad", name: "Slow ballad", pattern: ["D", "-", "-", "-", "D", "-", "D", "U"], feel: "Sparse and gentle." },
];

export interface BassPattern {
  id: string;
  name: string;
  note: string;
}

export const BASS_PATTERNS: BassPattern[] = [
  { id: "roots", name: "Root notes", note: "Play the chord root on each beat — rock solid." },
  { id: "rootFifth", name: "Root–fifth", note: "Alternate root and fifth (country/folk staple)." },
  { id: "walking", name: "Walking (approach)", note: "Step from each root toward the next chord." },
  { id: "octaves", name: "Root octaves", note: "Root note bouncing between octaves — disco/funk." },
];
