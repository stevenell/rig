/**
 * Volca Bass and Volca Drum panels for /learn/synth/bass and /learn/synth/drum:
 * knob lists with their MIDI CCs (Korg MIDI implementation / charts in the
 * manuals library), recipe shapes, INIT sounds, and the beat-grid format.
 * Knob positions use the clock face from ./synth.ts. Pure functions only.
 */
import { DRUM_ROLES, GENRE_TAGS, ROLES, clockLabel, clockToCc, isClock, type Clock, type DrumRole, type GenreTag, type Role } from './synth.ts';

// ───────────────────────────── Volca Bass ─────────────────────────────

export const BASS_OCTAVES = [1, 2, 3, 4, 5, 6] as const;
export type BassOctave = (typeof BASS_OCTAVES)[number];
/** CC 40 ranges (MIDI implementation Rev 0.01). */
const BASS_OCTAVE_CC: Record<BassOctave, [number, number]> = { 1: [0, 21], 2: [22, 43], 3: [44, 65], 4: [66, 87], 5: [88, 109], 6: [110, 127] };
export const bassOctaveCc = (o: BassOctave) => Math.round((BASS_OCTAVE_CC[o][0] + BASS_OCTAVE_CC[o][1]) / 2);
export const bassOctaveForCc = (v: number): BassOctave => BASS_OCTAVES.find((o) => v >= BASS_OCTAVE_CC[o][0] && v <= BASS_OCTAVE_CC[o][1]) ?? 1;

/** Continuous knobs in panel order. CUTOFF, PEAK and VOLUME have no CC. */
export const BASS_KNOBS = [
  { id: 'cutoff', label: 'CUTOFF', section: 'VCF', cc: null },
  { id: 'peak', label: 'PEAK', section: 'VCF', cc: null },
  { id: 'egInt', label: 'EG INT', section: 'VCF', cc: 48 },
  { id: 'lfoRate', label: 'RATE', section: 'LFO', cc: 41 },
  { id: 'lfoInt', label: 'INT', section: 'LFO', cc: 42 },
  { id: 'attack', label: 'ATTACK', section: 'EG', cc: 46 },
  { id: 'decay', label: 'DECAY/RELEASE', section: 'EG', cc: 47 },
  { id: 'volume', label: 'VOLUME', section: 'OUT', cc: null },
] as const;
export type BassKnobId = (typeof BASS_KNOBS)[number]['id'];

/** MIDI-only controls (no knob), for the KeyStep CC knobs. */
export const BASS_MIDI_ONLY = [
  { cc: 5, label: 'SLIDE TIME', note: 'How long a slide takes' },
  { cc: 11, label: 'EXPRESSION', note: 'Level' },
  { cc: 49, label: 'GATE TIME', note: 'Note length per step: short = staccato, max = legato' },
] as const;

export const VCO_PITCH_CC = [43, 44, 45] as const;

export type Wave = 'saw' | 'square';
export type LfoTarget = 'amp' | 'pitch' | 'cutoff';
export const LFO_TARGETS: LfoTarget[] = ['amp', 'pitch', 'cutoff'];
/** FUNC + 1 / 2 / 3: each VCO separate · VCO 1+2 together and 3 separate · all three together. */
export type VcoGroup = 1 | 2 | 3;

/**
 * VCO PITCH as the display shows it: '0' (centre), whole semitones '+1'…'+12' / '-1'…'-12',
 * or a few cents near the centre ('+8c'). Korg: ±1 octave; the first part of the turn is in cents.
 */
export type PitchSetting = string;
const PITCH_RE = /^(0|[+-]([1-9]|1[0-2])|[+-]([1-9]|[1-4]\d|50)c)$/;
export const isPitchSetting = (s: unknown): s is PitchSetting => typeof s === 'string' && PITCH_RE.test(s);

export interface BassRecipe {
  id: string;
  name: string;
  roles: Role[];
  genres: GenreTag[];
  octave: BassOctave;
  /** Only what differs from BASS_INIT. */
  knobs: Partial<Record<BassKnobId, Clock>>;
  pitch: [PitchSetting, PitchSetting, PitchSetting];
  wave: [Wave, Wave, Wave];
  /** VCOs to mute (FUNC + VCO button). */
  mute?: (1 | 2 | 3)[];
  group?: VcoGroup;
  lfo?: { targets: LfoTarget[]; wave: 'triangle' | 'square' };
  sustain?: boolean;
  ampEg?: boolean;
  /** Sequencer notes: slides, active steps, what to record. */
  seq?: string[];
  play: string[];
  why: string;
  tips?: string[];
  route?: string[];
  search: string[];
}

/** Plain, bright, no-modulation start: all three VCOs saw at the same pitch, filter open. */
export const BASS_INIT = {
  octave: 2 as BassOctave,
  knobs: { cutoff: 5, peak: 7, egInt: 7, lfoRate: 12, lfoInt: 7, attack: 7, decay: 12, volume: 12 } satisfies Record<BassKnobId, Clock>,
  pitch: ['0', '0', '0'] as [PitchSetting, PitchSetting, PitchSetting],
  wave: ['saw', 'saw', 'saw'] as [Wave, Wave, Wave],
  group: 3 as VcoGroup,
  sustain: false,
  ampEg: false,
};

export interface BassRow {
  id: string;
  label: string;
  section: string;
  value: string;
  cc: string | null;
  changed: boolean;
}

/** Every panel setting for a recipe, INIT filled in. */
export function fullBassPatch(r: Pick<BassRecipe, 'octave' | 'knobs' | 'pitch' | 'wave' | 'mute'>): BassRow[] {
  const rows: BassRow[] = [
    { id: 'octave', label: 'OCTAVE', section: 'KEYS', value: String(r.octave), cc: `CC 40 = ${bassOctaveCc(r.octave)}`, changed: r.octave !== BASS_INIT.octave },
  ];
  for (let i = 0; i < 3; i++) {
    const muted = r.mute?.includes((i + 1) as 1 | 2 | 3);
    rows.push({
      id: `vco${i + 1}`,
      label: `PITCH ${i + 1}`,
      section: 'VCO',
      value: muted ? 'muted' : `${r.pitch[i]} · ${r.wave[i]}`,
      cc: `CC ${VCO_PITCH_CC[i]} (set by the display)`,
      changed: muted || r.pitch[i] !== BASS_INIT.pitch[i] || r.wave[i] !== BASS_INIT.wave[i],
    });
  }
  for (const k of BASS_KNOBS) {
    const h = r.knobs[k.id] ?? BASS_INIT.knobs[k.id];
    rows.push({
      id: k.id,
      label: k.label,
      section: k.section,
      value: clockLabel(h),
      cc: k.cc == null ? null : `CC ${k.cc} = ${clockToCc(h)}`,
      changed: r.knobs[k.id] != null && r.knobs[k.id] !== BASS_INIT.knobs[k.id],
    });
  }
  return rows;
}

/** FUNC presses from INIT (all LEDs off except grouping 3). */
export function bassFuncSteps(r: BassRecipe): string[] {
  const out: string[] = [];
  const g = r.group ?? BASS_INIT.group;
  if (g !== 3) out.push(`FUNC + ${g}: ${g === 1 ? 'each VCO plays its own sequence' : 'VCO 1+2 together, VCO 3 its own sequence'}`);
  r.wave.forEach((w, i) => w === 'square' && out.push(`FUNC + ${8 + i}: VCO ${i + 1} square (LED lit)`));
  for (const m of r.mute ?? []) out.push(`FUNC + VCO${m}: mute VCO ${m}`);
  if (r.lfo) {
    for (const t of r.lfo.targets) out.push(`FUNC + ${4 + LFO_TARGETS.indexOf(t)}: LFO → ${t} (LED lit)`);
    if (r.lfo.wave === 'square') out.push('FUNC + 7: LFO square (LED lit)');
  }
  if (r.sustain) out.push('FUNC + 11: EG sustain on (LED lit)');
  if (r.ampEg) out.push('FUNC + 12: EG to amp on (LED lit): notes fade with DECAY');
  return out;
}

export function bassRecipeToNotes(r: BassRecipe): string {
  const rows = fullBassPatch(r).filter((x) => x.changed || x.id === 'octave');
  const lines = [...rows.map((x) => `${x.label}: ${x.value}`), ...bassFuncSteps(r)];
  return `Volca Bass, from recipe "${r.name}". Everything else as INIT.\n${lines.join('\n')}`;
}

export function bassRecipeProblems(r: BassRecipe): string[] {
  const p: string[] = [];
  if (!r.roles.length || r.roles.some((x) => !(ROLES as readonly string[]).includes(x))) p.push('roles');
  if (!r.genres.length || r.genres.some((g) => !(GENRE_TAGS as readonly string[]).includes(g))) p.push('genres');
  if (!(BASS_OCTAVES as readonly number[]).includes(r.octave)) p.push('octave');
  for (const [k, v] of Object.entries(r.knobs)) if (!BASS_KNOBS.some((b) => b.id === k) || !isClock(v as number)) p.push(`knob ${k}`);
  if (r.pitch.length !== 3 || !r.pitch.every(isPitchSetting)) p.push('pitch');
  if (r.wave.length !== 3) p.push('wave');
  if ((r.mute?.length ?? 0) >= 3) p.push('all VCOs muted');
  if (!r.play.length || !r.why || !r.search.length) p.push('text');
  return p;
}

// ───────────────────────────── Volca Drum ─────────────────────────────

export const DRUM_SOURCES = ['sine', 'saw', 'HP noise', 'LP noise', 'BP noise'] as const;
export const DRUM_MODS = ['rise-fall', 'oscillate', 'random'] as const;
export const DRUM_EGS = ['linear', 'exponential', 'multi-peak'] as const;
export type DrumSource = (typeof DRUM_SOURCES)[number];
export type DrumMod = (typeof DRUM_MODS)[number];
export type DrumEg = (typeof DRUM_EGS)[number];

/** Per-layer knobs. MOD AMOUNT is bipolar: noon = no pitch modulation. */
export const LAYER_KNOBS = [
  { id: 'level', label: 'LEVEL' },
  { id: 'pitch', label: 'PITCH' },
  { id: 'modAmt', label: 'MOD AMOUNT' },
  { id: 'modRate', label: 'MOD RATE' },
  { id: 'attack', label: 'EG ATTACK' },
  { id: 'release', label: 'EG RELEASE' },
] as const;
export type LayerKnobId = (typeof LAYER_KNOBS)[number]['id'];

/** EDIT/STEP + SELECT [PARAM], value on LEVEL [VALUE]. */
export const PART_PARAMS = [
  { id: 'bit', label: 'BIT (bit reduction)' },
  { id: 'fold', label: 'FLD (wavefolder)' },
  { id: 'drive', label: 'DRV (overdrive)' },
  { id: 'pan', label: 'PAN' },
  { id: 'gain', label: 'GAN (pre-mix gain)' },
] as const;
export type PartParamId = (typeof PART_PARAMS)[number]['id'];

export type DrumPart = 1 | 2 | 3 | 4 | 5 | 6;
export const DRUM_PARTS: DrumPart[] = [1, 2, 3, 4, 5, 6];

/** Single-channel mode CCs per part (Korg chart v1.00). Waveguide: 116–119 on the same channel. */
export const SINGLE_CHANNEL_CC: Record<DrumPart, Record<'select' | 'level' | 'modAmt' | 'modRate' | 'pitch' | 'attack' | 'release' | 'send' | 'pan', number>> = {
  1: { select: 14, level: 15, modAmt: 16, modRate: 17, pitch: 18, attack: 19, release: 20, send: 103, pan: 109 },
  2: { select: 23, level: 24, modAmt: 25, modRate: 26, pitch: 27, attack: 28, release: 29, send: 104, pan: 110 },
  3: { select: 46, level: 47, modAmt: 48, modRate: 49, pitch: 50, attack: 51, release: 52, send: 105, pan: 111 },
  4: { select: 55, level: 56, modAmt: 57, modRate: 58, pitch: 59, attack: 60, release: 61, send: 106, pan: 112 },
  5: { select: 80, level: 81, modAmt: 82, modRate: 83, pitch: 84, attack: 85, release: 86, send: 107, pan: 113 },
  6: { select: 89, level: 90, modAmt: 96, modRate: 97, pitch: 98, attack: 99, release: 100, send: 108, pan: 114 },
};
export const WAVEGUIDE_CC = { model: 116, decay: 117, body: 118, tune: 119 } as const;
/** Single-channel note per part (from users; not in Korg's chart). */
export const PART_NOTE: Record<DrumPart, number> = { 1: 60, 2: 62, 3: 64, 4: 65, 5: 67, 6: 69 };

export interface DrumLayer {
  src: DrumSource;
  mod: DrumMod;
  eg: DrumEg;
  knobs: Partial<Record<LayerKnobId, Clock>>;
}

export interface DrumSound {
  id: string;
  name: string;
  roles: DrumRole[];
  genres: GenreTag[];
  /** Suggested part in the rig kit layout (1 kick, 2 snare, 3 closed hat, 4 open hat, 5 tom/perc, 6 metal/clap). */
  part: DrumPart;
  /** Layer 2 null = turn its LEVEL to min. */
  layers: [DrumLayer, DrumLayer | null];
  params?: Partial<Record<PartParamId, Clock>>;
  /** Waveguide send for this part (noon-ish = some, min = dry). */
  send?: Clock;
  waveguide?: { model: 'TUBE' | 'STRING'; decay: Clock; body: Clock; tune: Clock };
  play: string[];
  why: string;
  tips?: string[];
  search: string[];
}

/** Each layer starts here: LEVEL noon, PITCH noon, no pitch mod, fastest attack, medium release. */
export const LAYER_INIT: Record<LayerKnobId, Clock> = { level: 12, pitch: 12, modAmt: 12, modRate: 12, attack: 7, release: 12 };

export interface DrumRow {
  layer: 1 | 2;
  label: string;
  value: string;
  cc: string | null;
  changed: boolean;
}

/** Layer rows for a sound, with single-channel CC values for its part (one CC per part; which layer it moves is unverified). */
export function fullDrumLayers(s: Pick<DrumSound, 'layers' | 'part'>): DrumRow[] {
  const rows: DrumRow[] = [];
  const ccs = SINGLE_CHANNEL_CC[s.part];
  s.layers.forEach((l, i) => {
    const layer = (i + 1) as 1 | 2;
    if (!l) {
      rows.push({ layer, label: 'LEVEL', value: 'min (layer off)', cc: null, changed: true });
      return;
    }
    rows.push({ layer, label: 'SELECT', value: `${l.src} · ${l.mod} · ${l.eg}`, cc: null, changed: true });
    for (const k of LAYER_KNOBS) {
      const h = l.knobs[k.id] ?? LAYER_INIT[k.id];
      rows.push({ layer, label: k.label, value: clockLabel(h), cc: `CC ${ccs[k.id]} = ${clockToCc(h)}`, changed: l.knobs[k.id] != null && l.knobs[k.id] !== LAYER_INIT[k.id] });
    }
  });
  return rows;
}

export function drumSoundToNotes(s: DrumSound): string {
  const lines = fullDrumLayers(s)
    .filter((r) => r.changed)
    .map((r) => `L${r.layer} ${r.label}: ${r.value}`);
  for (const p of PART_PARAMS) if (s.params?.[p.id] != null) lines.push(`${p.label}: ${clockLabel(s.params[p.id]!)}`);
  if (s.send != null) lines.push(`SEND: ${clockLabel(s.send)}`);
  if (s.waveguide) lines.push(`WAVEGUIDE ${s.waveguide.model}: DECAY ${clockLabel(s.waveguide.decay)}, BODY ${clockLabel(s.waveguide.body)}, TUNE ${clockLabel(s.waveguide.tune)}`);
  return `Volca Drum part ${s.part}, from recipe "${s.name}". Unlisted layer knobs as INIT.\n${lines.join('\n')}`;
}

export function drumSoundProblems(s: DrumSound): string[] {
  const p: string[] = [];
  if (!s.roles.length || s.roles.some((r) => !(DRUM_ROLES as readonly string[]).includes(r))) p.push('roles');
  if (!s.genres.length || s.genres.some((g) => !(GENRE_TAGS as readonly string[]).includes(g))) p.push('genres');
  if (!DRUM_PARTS.includes(s.part)) p.push('part');
  if (!s.layers[0]) p.push('layer 1 missing');
  for (const l of s.layers) {
    if (!l) continue;
    if (!DRUM_SOURCES.includes(l.src) || !DRUM_MODS.includes(l.mod) || !DRUM_EGS.includes(l.eg)) p.push('select');
    for (const [k, v] of Object.entries(l.knobs)) if (!LAYER_KNOBS.some((x) => x.id === k) || !isClock(v as number)) p.push(`layer knob ${k}`);
  }
  for (const [k, v] of Object.entries(s.params ?? {})) if (!PART_PARAMS.some((x) => x.id === k) || !isClock(v as number)) p.push(`param ${k}`);
  if (s.send != null && !isClock(s.send)) p.push('send');
  if (s.waveguide && ![s.waveguide.decay, s.waveguide.body, s.waveguide.tune].every(isClock)) p.push('waveguide');
  if (!s.play.length || !s.why || !s.search.length) p.push('text');
  return p;
}

// ───────────────────────────── Beat grids ─────────────────────────────

export const BEAT_GENRES = ['ambient', 'shoegaze', 'post-rock', 'grunge', 'hardcore', 'metal', 'synthwave', 'krautrock'] as const;
export type BeatGenre = (typeof BEAT_GENRES)[number];
export const BEAT_GENRE_LABEL: Record<BeatGenre, string> = {
  ambient: 'Ambient',
  shoegaze: 'Shoegaze',
  'post-rock': 'Post-rock',
  grunge: 'Grunge',
  hardcore: 'Hardcore',
  metal: 'Metal / d-beat',
  synthwave: 'Synthwave',
  krautrock: 'Krautrock / motorik',
};

/**
 * One row per part, 16 characters, one per step:
 * 'x' hit · 'X' accented hit · 'o' hit at low probability (EDIT/STEP, hold the step, LEVEL down) ·
 * '2'–'4' a slice (that many hits in the step) · '.' rest.
 */
export interface BeatRow {
  part: DrumPart;
  steps: string;
  /** Active steps for this part, if shorter than 16 (ACT.STEP): polyrhythm. */
  length?: number;
}

export interface Beat {
  id: string;
  name: string;
  genre: BeatGenre;
  bpm: [number, number];
  /** SWING knob, if any (noon = straight). */
  swing?: string;
  rows: BeatRow[];
  notes: string[];
}

export const STEP_RE = /^[xXo234.]{16}$/;
export const PART_LABEL: Record<DrumPart, string> = { 1: 'Kick', 2: 'Snare', 3: 'Closed hat', 4: 'Open hat', 5: 'Tom / perc', 6: 'Metal / clap' };

export function beatProblems(b: Beat): string[] {
  const p: string[] = [];
  if (!(BEAT_GENRES as readonly string[]).includes(b.genre)) p.push('genre');
  if (!(b.bpm[0] >= 40 && b.bpm[1] <= 240 && b.bpm[0] <= b.bpm[1])) p.push('bpm');
  if (!b.rows.length) p.push('no rows');
  const parts = b.rows.map((r) => r.part);
  if (new Set(parts).size !== parts.length) p.push('duplicate part');
  for (const r of b.rows) {
    if (!DRUM_PARTS.includes(r.part)) p.push(`part ${r.part}`);
    if (!STEP_RE.test(r.steps)) p.push(`steps ${r.part}`);
    if (r.length != null && !(r.length >= 1 && r.length <= 16)) p.push(`length ${r.part}`);
    if (!/[xXo234]/.test(r.steps)) p.push(`empty row ${r.part}`);
  }
  if (!b.notes.length) p.push('notes');
  return p;
}

/** Which steps to press in EDIT/STEP for a row (1-based), and which need accent / slice / probability. */
export function rowPresses(r: BeatRow) {
  const at = (re: RegExp) => [...r.steps].flatMap((c, i) => (re.test(c) ? [i + 1] : []));
  return { on: at(/[xXo234]/), accent: at(/X/), slice: at(/[234]/), lowProb: at(/o/) };
}
