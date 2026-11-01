// Fretboard model: tunings, note lookup, scale mapping, chord-voicing generation.
import { mod, intervalLabel, noteName } from "./theory";

export interface Tuning {
  id: string;
  name: string;
  /** Open-string MIDI notes, low (6th) string first. */
  midi: number[];
  note: string; // human label, low->high
}

// MIDI: C4 = 60, so E2 = 40, A2 = 45, D3 = 50, G3 = 55, B3 = 59, E4 = 64.
export const TUNINGS: Tuning[] = [
  { id: "standard", name: "Standard (E A D G B E)", midi: [40, 45, 50, 55, 59, 64], note: "E A D G B E" },
  { id: "dropD", name: "Drop D (D A D G B E)", midi: [38, 45, 50, 55, 59, 64], note: "D A D G B E" },
  { id: "halfStep", name: "Half-step down (Eb Ab Db Gb Bb Eb)", midi: [39, 44, 49, 54, 58, 63], note: "Eb Ab Db Gb Bb Eb" },
  { id: "dropC", name: "Drop C (C G C F A D)", midi: [36, 43, 48, 53, 57, 62], note: "C G C F A D" },
  { id: "dadgad", name: "DADGAD (D A D G A D)", midi: [38, 45, 50, 55, 57, 62], note: "D A D G A D" },
  { id: "openG", name: "Open G (D G D G B D)", midi: [38, 43, 50, 55, 59, 62], note: "D G D G B D" },
  { id: "openD", name: "Open D (D A D F# A D)", midi: [38, 45, 50, 54, 57, 62], note: "D A D F# A D" },
  { id: "openE", name: "Open E (E B E G# B E)", midi: [40, 47, 52, 56, 59, 64], note: "E B E G# B E" },
  { id: "openC", name: "Open C (C G C G C E)", midi: [36, 43, 48, 55, 60, 64], note: "C G C G C E" },
];

export const TUNING_BY_ID: Record<string, Tuning> = Object.fromEntries(
  TUNINGS.map((t) => [t.id, t]),
);

export const STRING_COUNT = 6;

/** MIDI note produced by a string/fret. */
export function midiAt(tuning: Tuning, stringIndex: number, fret: number): number {
  return tuning.midi[stringIndex] + fret;
}

export interface FretNote {
  stringIndex: number; // 0 = low 6th string
  fret: number;
  pc: number;
  midi: number;
  label: string; // interval label relative to root
  name: string;
  isRoot: boolean;
}

/**
 * Map a set of pitch classes across the neck for the scale visualizer.
 */
export function scaleOnFretboard(
  tuning: Tuning,
  rootPc: number,
  pcs: number[],
  maxFret = 15,
  flats = false,
): FretNote[] {
  const set = new Set(pcs);
  const notes: FretNote[] = [];
  for (let s = 0; s < STRING_COUNT; s++) {
    for (let fret = 0; fret <= maxFret; fret++) {
      const midi = midiAt(tuning, s, fret);
      const pc = mod(midi, 12);
      if (set.has(pc)) {
        notes.push({
          stringIndex: s,
          fret,
          pc,
          midi,
          label: intervalLabel(mod(pc - rootPc, 12)),
          name: noteName(pc, flats),
          isRoot: pc === rootPc,
        });
      }
    }
  }
  return notes;
}

export interface Voicing {
  /** Fret per string, low->high. -1 = muted, 0 = open. */
  frets: number[];
  /** Interval label per string (empty for muted). */
  labels: string[];
  /** Lowest fret shown in the diagram window (1-based for open-area chords). */
  baseFret: number;
  /** Barre fret if a barre is detected (0 = none). */
  barreFret: number;
  barreFrom: number; // string index barre starts (low side)
  barreTo: number; // string index barre ends (high side)
  score: number;
}

/**
 * Generate playable chord voicings for any tuning by searching fret windows.
 * Heuristic: at each base fret, take the lowest chord tone within a 4-fret
 * window on each string, then validate/score for playability.
 */
export function generateVoicings(
  chordPcs: number[],
  rootPc: number,
  tuning: Tuning,
  maxResults = 4,
): Voicing[] {
  const chordSet = new Set(chordPcs);
  const candidates: Voicing[] = [];
  const seen = new Set<string>();

  for (let base = 0; base <= 11; base++) {
    const frets: number[] = [];
    for (let s = 0; s < STRING_COUNT; s++) {
      let chosen = -1;
      const options: number[] = [];
      if (base === 0) options.push(0);
      for (let f = Math.max(base, 1); f <= base + 3; f++) options.push(f);
      for (const f of options) {
        const pc = mod(tuning.midi[s] + f, 12);
        if (chordSet.has(pc)) {
          chosen = f;
          break;
        }
      }
      frets.push(chosen);
    }

    const sounding = frets.filter((f) => f >= 0);
    if (sounding.length < 4) continue;

    // pitch classes actually present
    const presentPcs = new Set<number>();
    let lowestSoundingPc = -1;
    for (let s = 0; s < STRING_COUNT; s++) {
      if (frets[s] >= 0) {
        const pc = mod(tuning.midi[s] + frets[s], 12);
        presentPcs.add(pc);
        if (lowestSoundingPc === -1) lowestSoundingPc = pc;
      }
    }
    // require all chord tones present
    let allPresent = true;
    for (const pc of chordPcs) if (!presentPcs.has(pc)) allPresent = false;
    if (!allPresent) continue;

    // span check
    const fretted = frets.filter((f) => f > 0);
    const minFret = fretted.length ? Math.min(...fretted) : 0;
    const maxFretUsed = fretted.length ? Math.max(...fretted) : 0;
    if (maxFretUsed - minFret > 3) continue;

    // interior mute penalty
    let interiorMutes = 0;
    const firstSounding = frets.findIndex((f) => f >= 0);
    const lastSounding = frets.length - 1 - [...frets].reverse().findIndex((f) => f >= 0);
    for (let s = firstSounding; s <= lastSounding; s++) if (frets[s] === -1) interiorMutes++;

    let score = 0;
    score += sounding.length * 2; // more strings ringing
    if (lowestSoundingPc === rootPc) score += 6; // root in bass
    score -= interiorMutes * 4;
    score -= minFret * 0.3; // prefer lower on neck
    if (base === 0 && frets.some((f) => f === 0)) score += 2; // open chords are friendly

    // barre detection: lowest fretted value repeated across strings
    let barreFret = 0;
    let barreFrom = -1;
    let barreTo = -1;
    if (minFret > 0) {
      const stringsAtMin = frets
        .map((f, i) => (f === minFret ? i : -1))
        .filter((i) => i >= 0);
      if (stringsAtMin.length >= 2) {
        barreFret = minFret;
        barreFrom = stringsAtMin[0];
        barreTo = stringsAtMin[stringsAtMin.length - 1];
      }
    }

    const key = frets.join(",");
    if (seen.has(key)) continue;
    seen.add(key);

    const baseFret = maxFretUsed <= 4 ? 1 : minFret;
    const labels: string[] = [];
    for (let s = 0; s < STRING_COUNT; s++) {
      if (frets[s] < 0) {
        labels.push("");
      } else {
        const pc = mod(tuning.midi[s] + frets[s], 12);
        labels.push(intervalLabel(mod(pc - rootPc, 12)));
      }
    }

    candidates.push({ frets, labels, baseFret, barreFret, barreFrom, barreTo, score });
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates.slice(0, maxResults);
}

/** MIDI notes that will sound for a voicing (for audio playback). */
export function voicingMidi(voicing: Voicing, tuning: Tuning): number[] {
  const out: number[] = [];
  for (let s = 0; s < STRING_COUNT; s++) {
    if (voicing.frets[s] >= 0) out.push(tuning.midi[s] + voicing.frets[s]);
  }
  return out;
}
