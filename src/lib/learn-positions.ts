/**
 * Whole progressions voiced position by position up the neck (/learn/voicings).
 * Nothing is hand-typed per key: CAGED / barre shapes are interval templates
 * moved to the chord root, triads / drop-2 / shells are searched string by
 * string from the chord's pitch classes, and a small shortest-path pass picks,
 * inside each neck region, the shapes that move the hand the least.
 * Standard tuning; pure functions so tests can import them.
 */
import { intervalLabel, mod, parseNote } from '../lab/lib/theory.ts';
import type { KeyChord, Quality } from './learn-theory.ts';
import { STANDARD, openShape } from './learn-voicings.ts';

export const MAX_FRET = 17;
/** Highest minus lowest fretted note. */
export const MAX_STRETCH = 4;
/** Low E first, as in the diagrams. */
export const STRING_NAMES = ['E', 'A', 'D', 'G', 'B', 'e'];
/** Guitarist's string number: 1 = high e, 6 = low E. */
export const stringNo = (s: number) => 6 - s;

export type SystemId = 'open' | 'caged' | 'barre' | 'triad' | 'drop2' | 'shell';
export type ViewId = 'neck' | 'barre' | 'triads' | 'drop2' | 'shells';

export const VIEWS: { id: ViewId; label: string; blurb: string }[] = [
  { id: 'neck', label: 'Up the neck', blurb: 'Open position, then one region per CAGED shape of the first chord. The other chords use whichever CAGED shape sits closest.' },
  { id: 'barre', label: 'E / A barre', blurb: 'Only the two barre shapes: root on the 6th string (E shape) or the 5th (A shape), swapping between them so the hand stays put.' },
  { id: 'triads', label: 'Triads', blurb: 'Three-note chords on three adjacent strings, in every inversion. 7th chords are cut down to their triad.' },
  { id: 'drop2', label: 'Drop-2', blurb: 'Four-note 7th chords on four adjacent strings: the top four (D-G-B-E) and the middle four (A-D-G-B).' },
  { id: 'shells', label: 'Shells', blurb: 'Root, 3rd and 7th only, the jazz comping shapes. The 3rd and 7th carry the harmony; the root can go to the bass player.' },
];

// ───────────────────────────── chord tones ─────────────────────────────

export interface Tones {
  root: number;
  third: number | null;
  fifth: number | null;
  seventh: number | null;
  /** Pitch classes, root first. */
  all: number[];
}

/** Root / 3rd (or sus note) / 5th / 7th of a chord, as pitch classes. */
export function tonesOf(c: Pick<KeyChord, 'root' | 'notes'>): Tones {
  const root = parseNote(c.root);
  const ivs = c.notes.map((n) => mod(parseNote(n) - root, 12));
  const find = (opts: number[]) => {
    const i = ivs.find((x) => opts.includes(x));
    return i === undefined ? null : mod(root + i, 12);
  };
  return {
    root,
    third: find([3, 4]) ?? find([2, 5]),
    fifth: find([7, 6, 8]),
    seventh: find([10, 11, 9]),
    all: [...new Set(ivs.map((i) => mod(root + i, 12)))],
  };
}

export const triadPcs = (t: Tones) => [t.root, t.third, t.fifth].filter((x): x is number => x !== null);
export const seventhPcs = (t: Tones) => [t.root, t.third, t.fifth, t.seventh].filter((x): x is number => x !== null);

// ───────────────────────────── playability ─────────────────────────────

const fretted = (frets: number[]) => frets.filter((f) => f > 0);

export function stretch(frets: number[]): number {
  const f = fretted(frets);
  return f.length ? Math.max(...f) - Math.min(...f) : 0;
}

/** Fingers needed: notes on the lowest fret count once when they can be barred (no open string in between). */
export function fingers(frets: number[]): number {
  const f = fretted(frets);
  if (!f.length) return 0;
  const lo = Math.min(...f);
  const at = frets.flatMap((x, s) => (x === lo ? [s] : []));
  const openBetween = frets.slice(at[0], at[at.length - 1] + 1).some((x) => x === 0);
  return at.length > 1 && !openBetween ? f.length - at.length + 1 : f.length;
}

export function playable(frets: number[]): boolean {
  if (frets.some((f) => f > MAX_FRET || f < -1)) return false;
  if (stretch(frets) > MAX_STRETCH || fingers(frets) > 4) return false;
  // Open strings only ring alongside low-position shapes.
  if (frets.includes(0) && Math.max(...frets) > 5) return false;
  return frets.some((f) => f >= 0);
}

export const midiOf = (frets: number[]) => frets.flatMap((f, s) => (f < 0 ? [] : [STANDARD[s] + f]));
export const pcsOf = (frets: number[]) => frets.flatMap((f, s) => (f < 0 ? [] : [mod(STANDARD[s] + f, 12)]));

/** Where the index finger sits: lowest fretted note, 0 when open strings ring. */
export function handPos(frets: number[]): number {
  const f = fretted(frets);
  return frets.includes(0) || !f.length ? 0 : Math.min(...f);
}

// ───────────────────────────── shape templates ─────────────────────────────

type Iv = (number | null)[];
type CagedShape = 'C' | 'A' | 'G' | 'E' | 'D';

/** Semitones above the root per string, low E first; null = muted. The string holding 0 carries the root. */
const TEMPLATES: Record<CagedShape, Partial<Record<Quality, Iv>>> = {
  E: {
    maj: [0, 7, 12, 16, 19, 24], min: [0, 7, 12, 15, 19, 24], dom7: [0, 7, 10, 16, 19, 24], m7: [0, 7, 10, 15, 19, 24],
    maj7: [0, null, 11, 16, 19, null], m7b5: [0, null, 10, 15, 18, null], dim7: [0, null, 9, 15, 18, null], dim: [0, null, 12, 15, 18, null],
    sus4: [0, 7, 12, 17, 19, 24], dom9: [0, null, 10, 16, 19, 26],
  },
  A: {
    maj: [null, 0, 7, 12, 16, 19], min: [null, 0, 7, 12, 15, 19], dom7: [null, 0, 7, 10, 16, 19], m7: [null, 0, 7, 10, 15, 19],
    maj7: [null, 0, 7, 11, 16, 19], m7b5: [null, 0, 6, 10, 15, null], dim7: [null, 0, 6, 9, 15, null], dim: [null, 0, 6, 12, 15, null],
    sus2: [null, 0, 7, 12, 14, 19], sus4: [null, 0, 7, 12, 17, 19], add9: [null, 0, 7, 14, 16, null], madd9: [null, 0, 7, 14, 15, null],
    dom9: [null, 0, 4, 10, 14, 19],
  },
  C: {
    maj: [null, 0, 4, 7, 12, 16], min: [null, 0, 3, 7, 12, null], dom7: [null, 0, 4, 10, 12, null], m7: [null, 0, 3, 10, 12, null],
    maj7: [null, 0, 4, 7, 11, 16], add9: [null, 0, 4, 7, 14, 16],
  },
  G: {
    maj: [0, 4, 7, 12, 16, null], min: [0, 3, 7, 12, null, null], dom7: [0, 4, 7, 12, 16, 22], maj7: [0, 4, 7, 12, 16, 23],
    m7: [0, 3, 10, 12, null, null],
  },
  D: {
    maj: [null, null, 0, 7, 12, 16], min: [null, null, 0, 7, 12, 15], dom7: [null, null, 0, 7, 10, 16], m7: [null, null, 0, 7, 10, 15],
    maj7: [null, null, 0, 7, 11, 16], m7b5: [null, null, 0, 6, 10, 15], dim7: [null, null, 0, 6, 9, 15], dim: [null, null, 0, 6, 12, 15],
    sus2: [null, null, 0, 7, 12, 14], sus4: [null, null, 0, 7, 12, 17],
  },
};

const SIMPLER: Partial<Record<Quality, Quality>> = { dom9: 'dom7', add9: 'maj', madd9: 'min' };

/** Every playable placement of an interval template for a root, in both octaves. */
export function placeTemplate(iv: Iv, rootPc: number): number[][] {
  const rs = iv.indexOf(0);
  const base = mod(rootPc - STANDARD[rs], 12);
  const out: number[][] = [];
  for (const k of [0, 12]) {
    const frets = iv.map((x, s) => (x === null ? -1 : base + k + STANDARD[rs] + x - STANDARD[s]));
    if (iv.every((x, s) => x === null || frets[s] >= 0) && playable(frets)) out.push(frets);
  }
  return out;
}

// ───────────────────────────── string-by-string search ─────────────────────────────

/** Fret combos on `strings` where each string plays a different tone and every tone is used. */
function searchExact(strings: number[], tones: number[], bass?: number): number[][] {
  const out: number[][] = [];
  const pick = (i: number, cur: number[], used: Set<number>) => {
    if (i === strings.length) {
      const frets = Array(6).fill(-1);
      strings.forEach((s, j) => (frets[s] = cur[j]));
      if (playable(frets)) out.push(frets);
      return;
    }
    const s = strings[i];
    for (let f = 0; f <= MAX_FRET; f++) {
      const pc = mod(STANDARD[s] + f, 12);
      if (!tones.includes(pc) || used.has(pc)) continue;
      if (i === 0 && bass !== undefined && pc !== bass) continue;
      const next = [...cur, f];
      if (stretch(next) > MAX_STRETCH) continue;
      used.add(pc);
      pick(i + 1, next, used);
      used.delete(pc);
    }
  };
  pick(0, [], new Set());
  return out;
}

const ascending = (p: number[]) => p.every((x, i) => i === 0 || x > p[i - 1]);
const pitches = (frets: number[], strings: number[]) => strings.map((s) => STANDARD[s] + frets[s]);

/** Close-position triad: ascending, inside an octave. */
export function isCloseTriad(frets: number[], strings: number[]): boolean {
  const p = pitches(frets, strings);
  return ascending(p) && p[p.length - 1] - p[0] < 12;
}

/** Drop-2: raising the lowest note an octave gives a close voicing with it as the second-highest voice. */
export function isDrop2(frets: number[], strings: number[]): boolean {
  const p = pitches(frets, strings);
  if (p.length !== 4 || !ascending(p)) return false;
  const close = [p[1], p[2], p[0] + 12, p[3]];
  return ascending(close) && close[3] - close[0] < 12;
}

/** Open-position search for chords with no stock open shape: root in the bass, strings ringing through to the top. */
function searchOpen(t: Tones): number[][] {
  const want = seventhPcs(t).length ? seventhPcs(t) : t.all;
  const out: { frets: number[]; score: number }[] = [];
  const opts = (s: number) => [-1, ...[0, 1, 2, 3].filter((f) => t.all.includes(mod(STANDARD[s] + f, 12)))];
  const walk = (s: number, cur: number[]) => {
    if (s === 6) {
      const first = cur.findIndex((f) => f >= 0);
      if (first < 0 || first > 2) return;
      if (cur.slice(first).some((f) => f < 0)) return;
      if (mod(STANDARD[first] + cur[first], 12) !== t.root) return;
      const pcs = new Set(pcsOf(cur));
      const missing = want.filter((pc) => !pcs.has(pc));
      if (missing.some((pc) => !(pc === t.fifth && want.length > 3 && pcs.size >= 3))) return;
      if (!playable(cur) || stretch(cur) > 3) return;
      const opens = cur.filter((f) => f === 0).length;
      out.push({ frets: cur, score: (6 - first) * 2 + opens - fingers(cur) - missing.length * 2 });
      return;
    }
    for (const f of opts(s)) walk(s + 1, [...cur, f]);
  };
  walk(0, []);
  return out.sort((a, b) => b.score - a.score).slice(0, 4).map((o) => o.frets);
}

// ───────────────────────────── candidates per system ─────────────────────────────

export interface Cand {
  frets: number[];
  /** Shape / inversion name shown under the diagram. */
  shape: string;
  /** Which "slot" this is in its system (shape, string set + inversion…), used to pick one region per slot. */
  tag: string;
}

export const TRIAD_SETS = [
  { id: 'gbe', name: 'G-B-E', strings: [3, 4, 5] },
  { id: 'dgb', name: 'D-G-B', strings: [2, 3, 4] },
  { id: 'adg', name: 'A-D-G', strings: [1, 2, 3] },
];
export const DROP2_SETS = [
  { id: 'top', name: 'top four (D-G-B-E)', strings: [2, 3, 4, 5] },
  { id: 'mid', name: 'middle four (A-D-G-B)', strings: [1, 2, 3, 4] },
];

const INVERSION = ['root position', '1st inversion', '2nd inversion', '3rd inversion'];
const bassRole = (frets: number[], t: Tones) => {
  const pc = pcsOf(frets)[0];
  return intervalLabel(pc - t.root);
};
const inversionOf = (frets: number[], t: Tones) => {
  const order = seventhPcs(t);
  return INVERSION[Math.max(0, order.indexOf(pcsOf(frets)[0]))];
};

function templateCands(c: KeyChord, shapes: CagedShape[]): Cand[] {
  const t = tonesOf(c);
  return shapes.flatMap((sh) => {
    const iv = TEMPLATES[sh][c.quality] ?? (SIMPLER[c.quality] ? TEMPLATES[sh][SIMPLER[c.quality]!] : undefined);
    return iv ? placeTemplate(iv, t.root).map((frets) => ({ frets, shape: `${sh} shape`, tag: sh })) : [];
  });
}

export function candidates(sys: SystemId, c: KeyChord): Cand[] {
  const t = tonesOf(c);
  switch (sys) {
    case 'open': {
      const stock = openShape(c.symbol);
      if (stock) return [{ frets: stock, shape: 'open', tag: 'open' }];
      const found = searchOpen(t).map((frets) => ({ frets, shape: frets.includes(0) ? 'open' : 'first position', tag: 'open' }));
      if (found.length) return found;
      return templateCands(c, ['E', 'A', 'D', 'C', 'G'])
        .filter((v) => Math.max(...v.frets) <= 7)
        .map((v) => ({ ...v, shape: `${v.shape} (no open form)` }));
    }
    case 'caged':
      return templateCands(c, ['C', 'A', 'G', 'E', 'D']);
    case 'barre':
      return templateCands(c, ['E', 'A']);
    case 'triad':
      return TRIAD_SETS.flatMap((set) =>
        searchExact(set.strings, triadPcs(t))
          .filter((f) => isCloseTriad(f, set.strings))
          .map((frets) => {
            const inv = inversionOf(frets, t);
            return { frets, shape: `${inv} (${set.name})`, tag: `${set.id}:${inv}` };
          }),
      );
    case 'drop2': {
      const tones = seventhPcs(t);
      if (tones.length !== 4) return [];
      return DROP2_SETS.flatMap((set) =>
        searchExact(set.strings, tones)
          .filter((f) => isDrop2(f, set.strings))
          .map((frets) => ({ frets, shape: `${bassRole(frets, t)} in bass`, tag: `${set.id}:${bassRole(frets, t)}` })),
      );
    }
    case 'shell': {
      const top = t.seventh ?? t.fifth;
      if (t.third === null || top === null) return [];
      const altered = t.fifth !== null && mod(t.fifth - t.root, 12) !== 7 && t.seventh !== null;
      const tones = altered ? [t.root, t.third, t.seventh!, t.fifth!] : [t.root, t.third, top];
      const sets = [
        { tag: 'r6', name: '6th-string root', strings: altered ? [0, 2, 3, 4] : [0, 2, 3] },
        { tag: 'r5', name: '5th-string root', strings: altered ? [1, 2, 3, 4] : [1, 2, 3] },
      ];
      return sets.flatMap((set) => searchExact(set.strings, tones, t.root).map((frets) => ({ frets, shape: set.name, tag: set.tag })));
    }
  }
}

// ───────────────────────────── regions + voice leading ─────────────────────────────

/** Fret distance the hand travels between two voicings; a string starting or stopping counts 1.5. */
export function movement(a: number[], b: number[]): number {
  let m = 0;
  for (let s = 0; s < 6; s++) {
    if (a[s] >= 0 && b[s] >= 0) m += Math.abs(a[s] - b[s]);
    else if ((a[s] >= 0) !== (b[s] >= 0)) m += 1.5;
  }
  return m;
}

/**
 * Cheapest path through the chords with the first one fixed: each chord must sit
 * within `win` frets of the first, cost = distance from it + 0.6 × hand movement
 * (including the move back to the top, since these loop).
 */
function bestPath(first: Cand, cands: Cand[][], win: number): Cand[] | null {
  const a = handPos(first.frets);
  const layers = cands.map((list, i) => (i === 0 ? [first] : list.filter((v) => Math.abs(handPos(v.frets) - a) <= win)));
  if (layers.some((l) => !l.length)) return null;
  const dist = (v: Cand) => Math.abs(handPos(v.frets) - a);
  let cost = layers[0].map(() => 0);
  const back: number[][] = [];
  for (let i = 1; i < layers.length; i++) {
    const prev = layers[i - 1];
    const step = layers[i].map((v) => {
      let best = Infinity;
      let arg = 0;
      prev.forEach((p, j) => {
        const c = cost[j] + 0.6 * movement(p.frets, v.frets);
        if (c < best) [best, arg] = [c, j];
      });
      return { c: best + dist(v), arg };
    });
    cost = step.map((s) => s.c);
    back.push(step.map((s) => s.arg));
  }
  const last = layers[layers.length - 1];
  let end = 0;
  let endCost = Infinity;
  last.forEach((v, j) => {
    const c = cost[j] + (layers.length > 1 ? 0.6 * movement(v.frets, first.frets) : 0);
    if (c < endCost) [endCost, end] = [c, j];
  });
  const path: Cand[] = [last[end]];
  for (let i = back.length - 1; i >= 0; i--) {
    end = back[i][end];
    path.unshift(layers[i][end]);
  }
  return path;
}

export interface PlacedChord {
  chord: KeyChord;
  frets: number[];
  shape: string;
  /** Strings (0 = low E) that keep the same fret from the previous chord. */
  held: number[];
}

export interface Transition {
  from: string;
  to: string;
  held: { string: number; note: string }[];
  common: string[];
  moves: { string: number; from: string; to: string; frets: number }[];
  /** Total frets travelled. */
  travel: number;
  tip: string;
}

export interface Position {
  id: string;
  system: SystemId;
  label: string;
  detail: string;
  lo: number;
  hi: number;
  chords: PlacedChord[];
  transitions: Transition[];
  travel: number;
}

/** Name a pitch class the way the chord spells it. */
export const noteIn = (c: KeyChord, pc: number) => c.notes.find((n) => parseNote(n) === pc) ?? ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'][pc];

export function transition(a: PlacedChord, b: PlacedChord): Transition {
  const held: Transition['held'] = [];
  const moves: Transition['moves'] = [];
  for (let s = 0; s < 6; s++) {
    const [fa, fb] = [a.frets[s], b.frets[s]];
    if (fa < 0 || fb < 0) continue;
    const pcB = mod(STANDARD[s] + fb, 12);
    if (fa === fb) held.push({ string: stringNo(s), note: noteIn(b.chord, pcB) });
    else moves.push({ string: stringNo(s), from: noteIn(a.chord, mod(STANDARD[s] + fa, 12)), to: noteIn(b.chord, pcB), frets: fb - fa });
  }
  const pa = new Set(pcsOf(a.frets));
  const common = [...new Set(pcsOf(b.frets).filter((pc) => pa.has(pc)))].map((pc) => noteIn(b.chord, pc));
  const travel = moves.reduce((t, m) => t + Math.abs(m.frets), 0);
  const parts: string[] = [];
  if (held.length) parts.push(`keep the ${held.map((h) => `${h.note} on string ${h.string}`).join(' and the ')}`);
  else if (common.length) parts.push(`common tone${common.length > 1 ? 's' : ''} ${common.join(', ')} change${common.length > 1 ? '' : 's'} string`);
  const small = moves.filter((m) => Math.abs(m.frets) <= 2).sort((x, y) => Math.abs(x.frets) - Math.abs(y.frets));
  if (small.length) parts.push(small.slice(0, 3).map((m) => `string ${m.string} ${m.from}→${m.to} (${m.frets > 0 ? '+' : ''}${m.frets})`).join(', '));
  if (!parts.length) parts.push(travel ? `shift the whole shape ${travel} frets` : 'same shape');
  const tip = parts.join('; ');
  return { from: a.chord.symbol, to: b.chord.symbol, held, common, moves, travel, tip: tip[0].toUpperCase() + tip.slice(1) };
}

function finish(sys: SystemId, chords: KeyChord[], path: Cand[], label: string, detail: string): Position {
  const placed: PlacedChord[] = path.map((v, i) => ({ chord: chords[i], frets: v.frets, shape: v.shape, held: [] }));
  const n = placed.length;
  for (let i = 0; i < n; i++) {
    const prev = placed[(i - 1 + n) % n];
    if (n > 1) placed[i].held = placed[i].frets.flatMap((f, s) => (f >= 0 && f === prev.frets[s] ? [s] : []));
  }
  const transitions = n > 1 ? placed.map((p, i) => transition(p, placed[(i + 1) % n])) : [];
  const all = placed.flatMap((p) => p.frets.filter((f) => f >= 0));
  const fr = all.filter((f) => f > 0);
  return {
    id: '',
    system: sys,
    label,
    detail,
    lo: all.includes(0) ? 0 : fr.length ? Math.min(...fr) : 0,
    hi: fr.length ? Math.max(...fr) : 0,
    chords: placed,
    transitions,
    travel: transitions.reduce((t, x) => t + x.travel, 0),
  };
}

const posKey = (p: Position) => p.chords.map((c) => c.frets.join(',')).join('|');

const WINDOW: Record<SystemId, number> = { open: 5, caged: 4, barre: 5, triad: 3, drop2: 3, shell: 3 };
/** Widest a region may get (highest fret minus lowest fretted). */
export const MAX_REGION = 7;

function regionLabel(sys: SystemId, first: Cand, sym: string): { label: string; detail: string } {
  switch (sys) {
    case 'caged':
      return { label: `${first.tag} shape`, detail: `Built around the ${first.tag} shape of ${sym}` };
    case 'barre':
      return { label: `${first.tag}-shape barre`, detail: `Built around the ${first.tag}-shape ${sym}` };
    case 'triad': {
      const [set, inv] = first.tag.split(':');
      return { label: `${TRIAD_SETS.find((x) => x.id === set)!.name} triads`, detail: `${sym} in ${inv}` };
    }
    case 'drop2': {
      const [set, role] = first.tag.split(':');
      return { label: `Drop-2, ${DROP2_SETS.find((x) => x.id === set)!.name}`, detail: `${sym} with the ${role === 'R' ? 'root' : role} in the bass` };
    }
    case 'shell':
      return { label: `Shells from the ${first.tag === 'r6' ? '6th' : '5th'} string`, detail: 'Root, 3rd and 7th; alternate root strings' };
    default:
      return { label: 'Open position', detail: 'First position with ringing open strings' };
  }
}

/** One region per slot of the system (lowest on the neck), skipping any that duplicate `exclude`. */
export function systemPositions(sys: SystemId, chords: KeyChord[], exclude: Position[] = [], fill = 0): Position[] {
  if (!chords.length) return [];
  const cands = chords.map((c) => candidates(sys, c));
  if (cands.some((l) => !l.length)) return [];
  const seen = new Set(exclude.map(posKey));
  // Regions are anchored on the chord with the most shapes (the first, unless e.g. a dim chord leads),
  // rotating the loop so it comes first for the path search.
  const slots = cands.map((l) => new Set(l.map((v) => v.tag)).size);
  const at = slots.indexOf(Math.max(...slots));
  const rot = <T,>(xs: T[]) => [...xs.slice(at), ...xs.slice(0, at)];
  const unrot = <T,>(xs: T[]) => [...xs.slice(xs.length - at), ...xs.slice(0, xs.length - at)];
  const built: { tag: string; pos: Position; cost: number }[] = [];
  const oneSet = sys === 'triad' || sys === 'drop2';
  const setOf = (v: Cand) => v.tag.split(':')[0];
  const near = (p: Position) => exclude.some((e) => e.chords.filter((c, i) => c.frets.join() === p.chords[i]?.frets.join()).length * 2 > p.chords.length);
  for (const first of cands[at]) {
    const pool = oneSet ? cands.map((l) => l.filter((v) => setOf(v) === setOf(first))) : cands;
    const rotated = bestPath(first, rot(pool), WINDOW[sys]);
    if (!rotated) continue;
    const path = unrot(rotated);
    const { label, detail } = regionLabel(sys, first, chords[at].symbol);
    const pos = finish(sys, chords, path, label, detail);
    const key = posKey(pos);
    if (seen.has(key) || near(pos) || pos.hi - Math.max(pos.lo, 1) > MAX_REGION) continue;
    seen.add(key);
    built.push({ tag: first.tag, pos, cost: pos.travel });
  }
  if (sys === 'open') {
    const best = built.sort((x, y) => x.cost - y.cost || x.pos.hi - y.pos.hi)[0];
    return best ? [{ ...best.pos, id: 'open' }] : [];
  }
  const slug = (s: string) => s.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const bySlot = new Map<string, Position>();
  for (const b of built) {
    const cur = bySlot.get(b.tag);
    if (!cur || b.pos.lo < cur.lo) bySlot.set(b.tag, b.pos);
  }
  const out = [...bySlot.entries()].map(([tag, p]) => ({ ...p, id: `${sys}-${slug(tag)}` }));
  // Short on regions (e.g. a diminished chord has fewer shapes): add the same slots an octave up.
  for (const b of built.sort((x, y) => x.pos.lo - y.pos.lo)) {
    if (out.length + exclude.length >= fill) break;
    if (out.some((p) => p.chords === b.pos.chords) || out.some((p) => Math.abs(p.lo - b.pos.lo) < 3)) continue;
    out.push({ ...b.pos, id: `${sys}-${slug(b.tag)}-hi`, label: `${b.pos.label} (up the octave)` });
  }
  return out.sort((x, y) => x.lo - y.lo || x.hi - y.hi);
}

/** Positions for one view. `chords` follows the 7ths toggle; drop-2 and shells always use `sevenths`. */
export function viewPositions(view: ViewId, chords: KeyChord[], sevenths: KeyChord[]): Position[] {
  switch (view) {
    case 'neck': {
      const open = systemPositions('open', chords);
      return [...open, ...systemPositions('caged', chords, open, 6)];
    }
    case 'barre':
      return systemPositions('barre', chords);
    case 'triads':
      return systemPositions('triad', chords);
    case 'drop2':
      return systemPositions('drop2', sevenths);
    case 'shells':
      return systemPositions('shell', sevenths);
  }
}

/** Chords drawn per position: consecutive repeats collapse (a 12-bar draws I7 IV7 V7). */
export function drawnChords(chords: KeyChord[]): KeyChord[] {
  return chords.filter((c, i) => i === 0 || c.symbol !== chords[i - 1].symbol);
}
