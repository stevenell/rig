// Pure melody parsing, scale-pad layout, tap-recording timing, and presets for /lab.
// Zero DOM dependencies so Node tests can import this module directly.

import { mod, noteName, parseNote, preferFlats, spellScale, type ScaleDef } from "./theory.ts";

export interface MelodyNote {
  midi: number;
  name: string;
  /** Beat offset from start of loop (0-based, where 1.0 = one quarter note). */
  offsetBeats: number;
  /** Note length in quarter-note beats. */
  durationBeats: number;
  /** Optional phrase / lyric line index (0-based). */
  phrase?: number;
}

export interface MelodyClip {
  id: string;
  title: string;
  rootName?: string;
  scaleId?: string;
  bpm?: number;
  phrases?: string[];
  notes: MelodyNote[];
  /** Total loop length in quarter-note beats. */
  loopBeats: number;
  /** Optional matching diatonic chord degrees (1 bar of 4/4 per degree). */
  chordDegrees?: number[];
}

export interface ScalePad {
  midi: number;
  name: string;
  interval: string;
  isRoot: boolean;
  /** Keyboard shortcut label ('1'..'9', '0'). */
  keyHint: string;
}

export interface RawTap {
  midi: number;
  name: string;
  /** Seconds since the first tap (first tap = 0). */
  atSec: number;
  phrase?: number;
}

const KEY_HINTS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

/**
 * Build up to 10 playable melody pads around mid-guitar register (B3..D5):
 * starts one scale step BELOW the root (so leading-tone pickups like A#3 -> B3
 * are right on Pad 1!), then walks up through the scale past the upper octave.
 */
export function buildScalePads(
  rootName: string,
  scale: ScaleDef,
  intervalLabelFn: (semi: number) => string,
): ScalePad[] {
  const rootPc = parseNote(rootName);
  const isMinor = scale.intervals[2] === 3;
  const names = spellScale(rootName, scale, isMinor);
  // Anchor root in octave 3/4 so roots G..B sit around G3..B3 (55..59) and C..F# sit around C4..F#4 (60..66).
  const baseRootMidi = rootPc >= 7 ? 48 + rootPc : 60 + rootPc;
  const n = scale.intervals.length;

  // Degree indices: -1 (one step below root), then 0 .. 8 (up to 10 pads total).
  const count = Math.min(10, n + 3);
  const pads: ScalePad[] = [];
  for (let k = 0; k < count; k++) {
    const degOffset = k - 1; // starts at -1
    const oct = Math.floor(degOffset / n);
    const idx = mod(degOffset, n);
    const semi = scale.intervals[idx] + oct * 12;
    const midi = baseRootMidi + semi;
    pads.push({
      midi,
      name: names[idx],
      interval: intervalLabelFn(mod(semi, 12)),
      isRoot: mod(semi, 12) === 0,
      keyHint: KEY_HINTS[k] ?? "",
    });
  }
  return pads;
}

/** Normalize Unicode accidentals (♯, ♭) to ASCII (#, b). */
export function normalizeNoteToken(raw: string): string {
  return raw.trim().replace(/♯/g, "#").replace(/♭/g, "b");
}

interface ParsedToken {
  name: string;
  pc: number;
  explicitOctave: number | null;
}

function parseSingleToken(tok: string): ParsedToken | null {
  const clean = normalizeNoteToken(tok).replace(/^[([{]+|[)\]}.,;!?]+$/g, "");
  const m = clean.match(/^([A-Ga-g])([#b]{0,2})(-?\d)?$/);
  if (!m) return null;
  const letter = m[1].toUpperCase();
  const acc = m[2] ?? "";
  const name = letter + acc;
  const pc = parseNote(name);
  const explicitOctave = m[3] !== undefined ? Number(m[3]) : null;
  return { name, pc, explicitOctave };
}

/**
 * Check if a line looks like a sequence of note tokens (e.g. "D – E – D – C♯ – D – E – F♯ – F♯")
 * rather than English lyric prose (which could contain words like "A" or "Be").
 */
function extractNoteLine(line: string): ParsedToken[] | null {
  const parts = line
    .split(/\s*(?:[–—\-|,→/]+|\s+)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) return null;
  const parsed = parts.map(parseSingleToken);
  const valid = parsed.filter((p): p is ParsedToken => p !== null);
  // Treat as a note line if every token is a valid note (and either >= 2 notes or has an accidental/octave).
  if (valid.length === parts.length && (valid.length >= 2 || /[♯♭#b\d]/.test(line))) {
    return valid;
  }
  return null;
}

/**
 * Choose smooth voice-led MIDI pitches when octave numbers aren't written:
 * keeps each step within the nearest <= 6 semitones of the previous note, clamped to G3..E5 (55..76).
 */
export function voiceLeadTokens(tokens: ParsedToken[], startOctave = 4): { midi: number; name: string }[] {
  let prevMidi: number | null = null;
  return tokens.map((t) => {
    if (t.explicitOctave !== null) {
      const midi = (t.explicitOctave + 1) * 12 + t.pc;
      prevMidi = midi;
      return { midi, name: t.name };
    }
    if (prevMidi === null) {
      const first = (startOctave + 1) * 12 + t.pc;
      prevMidi = first;
      return { midi: first, name: t.name };
    }
    // Pick the octave of t.pc closest to prevMidi.
    let best = (startOctave + 1) * 12 + t.pc;
    let bestDist = Infinity;
    for (let oct = 3; oct <= 5; oct++) {
      const cand = (oct + 1) * 12 + t.pc;
      const dist = Math.abs(cand - prevMidi);
      if (dist < bestDist) {
        bestDist = dist;
        best = cand;
      }
    }
    while (best < 55) best += 12;
    while (best > 76) best -= 12;
    prevMidi = best;
    return { midi: best, name: t.name };
  });
}

/**
 * Parse pasted text containing note names (and optional interleaved lyric lines!)
 * into a ready-to-play or ready-to-tap MelodyClip.
 */
export function parseMelodyText(text: string, title = "Custom melody", stepBeats = 1): MelodyClip {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const phrases: string[] = [];
  const rawGroups: { phraseIdx?: number; tokens: ParsedToken[] }[] = [];
  let pendingLyric: string | null = null;

  for (const line of lines) {
    const notes = extractNoteLine(line);
    if (notes) {
      let phraseIdx: number | undefined;
      if (pendingLyric !== null) {
        phraseIdx = phrases.length;
        phrases.push(pendingLyric);
        pendingLyric = null;
      } else if (phrases.length > 0) {
        phraseIdx = phrases.length;
        phrases.push(`Line ${phrases.length + 1}`);
      }
      rawGroups.push({ phraseIdx, tokens: notes });
    } else {
      pendingLyric = line;
    }
  }

  if (rawGroups.length > 1 && phrases.length === 0) {
    rawGroups.forEach((g, idx) => {
      g.phraseIdx = idx;
      phrases.push(`Line ${idx + 1}`);
    });
  }

  const flatTokens = rawGroups.flatMap((g) => g.tokens.map((t) => ({ token: t, phrase: g.phraseIdx })));
  const voiced = voiceLeadTokens(flatTokens.map((f) => f.token));

  let cursor = 0;
  const notes: MelodyNote[] = voiced.map((v, i) => {
    const phrase = flatTokens[i].phrase;
    const prevPhrase = i > 0 ? flatTokens[i - 1].phrase : phrase;
    // Leave a 1-beat breath between separate lines when building an even-pulse draft.
    if (i > 0 && phrase !== prevPhrase) cursor += stepBeats;
    const note: MelodyNote = {
      midi: v.midi,
      name: v.name,
      offsetBeats: cursor,
      durationBeats: stepBeats,
      ...(phrase !== undefined ? { phrase } : {}),
    };
    cursor += stepBeats;
    return note;
  });

  // Pad loopBeats up to a clean multiple of 4 beats (4/4 bar).
  const loopBeats = notes.length ? Math.max(4, Math.ceil(cursor / 4) * 4) : 4;
  return {
    id: "custom",
    title,
    ...(phrases.length ? { phrases } : {}),
    notes,
    loopBeats,
  };
}

/**
 * Convert real-time user taps (with `atSec` relative to first tap) + loop stop timestamp (`endSec`)
 * into a looping `MelodyClip` in quarter-note beats.
 *
 * @param quantizeGridBeats e.g. 0.5 for eighth-note snap, 0.25 for sixteenth, or 0 for unquantized human feel.
 */
export function finalizeTapRecording(
  taps: RawTap[],
  endSec: number,
  bpm: number,
  options: { quantizeGridBeats?: number; title?: string; phrases?: string[]; rootName?: string; scaleId?: string } = {},
): MelodyClip {
  const secPerBeat = 60 / Math.max(30, bpm);
  const grid = options.quantizeGridBeats ?? 0;
  const snap = (beats: number) => (grid > 0 ? Math.round(beats / grid) * grid : Number(beats.toFixed(3)));

  if (taps.length === 0) {
    return { id: "recorded", title: options.title ?? "Tapped melody", notes: [], loopBeats: 4 };
  }

  const rawOffsets = taps.map((t, i) => (i === 0 ? 0 : snap(Math.max(0, t.atSec) / secPerBeat)));
  const rawTotalBeats = Math.max(rawOffsets[rawOffsets.length - 1] + 1, endSec / secPerBeat);

  // If quantized, snap loop length to whole beats (minimum 2 beats); if free-time, snap if within 0.22 beats of an integer beat.
  let loopBeats: number;
  if (grid > 0) {
    loopBeats = Math.max(2, Math.round(rawTotalBeats));
  } else {
    const nearestBeat = Math.max(2, Math.round(rawTotalBeats));
    loopBeats = Math.abs(rawTotalBeats - nearestBeat) <= 0.22 ? nearestBeat : Number(rawTotalBeats.toFixed(3));
  }
  if (loopBeats <= rawOffsets[rawOffsets.length - 1]) {
    loopBeats = Math.ceil(rawOffsets[rawOffsets.length - 1] + 1);
  }

  const notes: MelodyNote[] = taps.map((t, i) => {
    const start = rawOffsets[i];
    const nextStart = i + 1 < taps.length ? rawOffsets[i + 1] : loopBeats;
    const dur = Math.max(0.2, Number((nextStart - start).toFixed(3)));
    return {
      midi: t.midi,
      name: t.name,
      offsetBeats: start,
      durationBeats: dur,
      ...(t.phrase !== undefined ? { phrase: t.phrase } : {}),
    };
  });

  return {
    id: "recorded",
    title: options.title ?? "Tapped melody",
    rootName: options.rootName,
    scaleId: options.scaleId,
    bpm,
    ...(options.phrases?.length ? { phrases: options.phrases } : {}),
    notes,
    loopBeats,
  };
}

/**
 * Slice a MelodyClip down to a single lyric phrase (`phraseIdx`), re-zeroing its start to beat 0
 * and rounding its loop length to whole 4/4 bars so you can loop one line over and over.
 */
export function sliceClipPhrase(clip: MelodyClip, phraseIdx: number | null): { clip: MelodyClip; indexMap: number[] } {
  if (phraseIdx === null || !clip.phrases || !clip.phrases[phraseIdx]) {
    return { clip, indexMap: clip.notes.map((_, i) => i) };
  }
  const indexMap: number[] = [];
  const picked: MelodyNote[] = [];
  clip.notes.forEach((n, idx) => {
    if (n.phrase === phraseIdx) {
      indexMap.push(idx);
      picked.push(n);
    }
  });
  if (picked.length === 0) return { clip, indexMap: clip.notes.map((_, i) => i) };

  const baseBeat = Math.floor(picked[0].offsetBeats / 4) * 4;
  const rebased = picked.map((n) => ({
    ...n,
    offsetBeats: Number((n.offsetBeats - baseBeat).toFixed(3)),
  }));
  const endBeat = Math.max(...rebased.map((n) => n.offsetBeats + n.durationBeats));
  const loopBeats = Math.max(4, Math.ceil(endBeat / 4) * 4);
  const barsOffset = baseBeat / 4;
  const barCount = loopBeats / 4;
  const chordDegrees =
    clip.chordDegrees && Number.isInteger(barsOffset)
      ? clip.chordDegrees.slice(barsOffset, barsOffset + barCount)
      : undefined;

  return {
    clip: {
      ...clip,
      title: `${clip.title} — ${clip.phrases[phraseIdx]}`,
      notes: rebased,
      loopBeats,
      ...(chordDegrees?.length ? { chordDegrees } : {}),
    },
    indexMap,
  };
}

/** Helper to spell a MIDI pitch cleanly in the active key. */
export function midiNoteLabel(midi: number, rootName: string, isMinor: boolean): string {
  return noteName(mod(midi, 12), preferFlats(rootName, isMinor));
}

// ───────────────────── Built-in Preset: Creepy White Christmas (B Harmonic Minor) ─────────────────────

export const CREEPY_WHITE_CHRISTMAS_TEXT = `I'm dreaming of a white Christmas
D – E – D – C♯ – D – E – F♯ – F♯
Just like the ones I used to know
G – A♯ – B – C♯ – B – A♯ – G – F♯
Where the tree-tops glisten and children listen
B – C♯ – D – D – D – G – F♯ – B – B – B – F♯
To hear sleigh-bells in the snow
A♯ – F♯ – G – F♯ – E – D – E
I'm dreaming of a white Christmas
D – E – D – C♯ – D – E – F♯ – F♯
With every Christmas card I write
G – A♯ – B – C♯ – B – A♯ – G – F♯
May your days be merry and bright
B – C♯ – D – D – D – G – F♯ – B
And may all your Christmases be white
B – C♯ – D – D – G – C♯ – B – C♯ – B`;

const n = (midi: number, name: string, offsetBeats: number, durationBeats: number, phrase: number): MelodyNote => ({
  midi,
  name,
  offsetBeats,
  durationBeats,
  phrase,
});

/**
 * Steven's 67-note B Harmonic Minor "Creepy White Christmas" arranged across 32 bars of 4/4 (128 beats),
 * with exact melodic octaves (A#3..C#5) and a matching 32-bar B Harmonic Minor progression.
 */
export const CREEPY_WHITE_CHRISTMAS: MelodyClip = {
  id: "creepy-white-christmas",
  title: "Creepy White Christmas (B Harmonic Minor)",
  rootName: "B",
  scaleId: "harmonicMinor",
  bpm: 88,
  phrases: [
    "I'm dreaming of a white Christmas",
    "Just like the ones I used to know",
    "Where the tree-tops glisten and children listen",
    "To hear sleigh-bells in the snow",
    "I'm dreaming of a white Christmas",
    "With every Christmas card I write",
    "May your days be merry and bright",
    "And may all your Christmases be white",
  ],
  loopBeats: 128,
  // 32 bars (4 bars per lyric line) in B Harmonic Minor:
  // 1=Bm, 2=C#dim, 3=Daug, 4=Em, 5=F#, 6=G, 7=A#dim
  chordDegrees: [
    1, 1, 4, 5, // I'm dreaming of a white Christmas
    6, 7, 5, 5, // Just like the ones I used to know
    1, 4, 1, 5, // Where the tree-tops glisten and children listen
    5, 4, 6, 5, // To hear sleigh-bells in the snow
    1, 1, 4, 5, // I'm dreaming of a white Christmas
    6, 7, 5, 5, // With every Christmas card I write
    1, 4, 6, 1, // May your days be merry and bright
    1, 4, 5, 1, // And may all your Christmases be white
  ],
  notes: [
    // Phrase 0 (beats 0..16): D – E – D – C# – D – E – F# – F#
    n(62, "D", 0, 4, 0),
    n(64, "E", 4, 1, 0),
    n(62, "D", 5, 1, 0),
    n(61, "C#", 6, 1, 0),
    n(62, "D", 7, 1, 0),
    n(64, "E", 8, 2, 0),
    n(66, "F#", 10, 1.5, 0),
    n(66, "F#", 11.5, 3.5, 0),

    // Phrase 1 (beats 16..32): G – A# – B – C# – B – A# – G – F#
    n(67, "G", 16, 1, 1),
    n(70, "A#", 17, 1, 1),
    n(71, "B", 18, 1, 1),
    n(73, "C#", 19, 1, 1),
    n(71, "B", 20, 1, 1),
    n(70, "A#", 21, 1, 1),
    n(67, "G", 22, 2, 1),
    n(66, "F#", 24, 6, 1),

    // Phrase 2 (beats 32..48): B – C# – D – D – D – G – F# – B – B – B – F#
    n(59, "B", 32, 1, 2),
    n(61, "C#", 33, 1, 2),
    n(62, "D", 34, 2, 2),
    n(62, "D", 36, 1, 2),
    n(62, "D", 37, 1, 2),
    n(67, "G", 38, 1, 2),
    n(66, "F#", 39, 1, 2),
    n(59, "B", 40, 2, 2),
    n(59, "B", 42, 1, 2),
    n(59, "B", 43, 1, 2),
    n(66, "F#", 44, 3, 2),

    // Phrase 3 (beats 48..64): A# – F# – G – F# – E – D – E
    n(58, "A#", 48, 1, 3),
    n(66, "F#", 49, 2, 3),
    n(67, "G", 51, 1, 3),
    n(66, "F#", 52, 1.5, 3),
    n(64, "E", 53.5, 0.5, 3),
    n(62, "D", 54, 2, 3),
    n(64, "E", 56, 6, 3),

    // Phrase 4 (beats 64..80): D – E – D – C# – D – E – F# – F#
    n(62, "D", 64, 4, 4),
    n(64, "E", 68, 1, 4),
    n(62, "D", 69, 1, 4),
    n(61, "C#", 70, 1, 4),
    n(62, "D", 71, 1, 4),
    n(64, "E", 72, 2, 4),
    n(66, "F#", 74, 1.5, 4),
    n(66, "F#", 75.5, 3.5, 4),

    // Phrase 5 (beats 80..96): G – A# – B – C# – B – A# – G – F#
    n(67, "G", 80, 1, 5),
    n(70, "A#", 81, 1, 5),
    n(71, "B", 82, 1, 5),
    n(73, "C#", 83, 1, 5),
    n(71, "B", 84, 1, 5),
    n(70, "A#", 85, 1, 5),
    n(67, "G", 86, 2, 5),
    n(66, "F#", 88, 6, 5),

    // Phrase 6 (beats 96..112): B – C# – D – D – D – G – F# – B
    n(59, "B", 96, 1, 6),
    n(61, "C#", 97, 1, 6),
    n(62, "D", 98, 2, 6),
    n(62, "D", 100, 1, 6),
    n(62, "D", 101, 1, 6),
    n(67, "G", 102, 1, 6),
    n(66, "F#", 103, 1, 6),
    n(71, "B", 104, 6, 6),

    // Phrase 7 (beats 112..128): B – C# – D – D – G – C# – B – C# – B
    n(59, "B", 112, 1, 7),
    n(61, "C#", 113, 1, 7),
    n(62, "D", 114, 2, 7),
    n(62, "D", 116, 1.5, 7),
    n(67, "G", 117.5, 1.5, 7),
    n(61, "C#", 119, 1, 7),
    n(59, "B", 120, 1, 7),
    n(61, "C#", 121, 1, 7),
    n(59, "B", 122, 4, 7),
  ],
};

export const MELODY_PRESETS: MelodyClip[] = [CREEPY_WHITE_CHRISTMAS];
