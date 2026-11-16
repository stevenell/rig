/**
 * Chase Bliss Lost + Found: what the manual and the MIDI manual say, and the
 * recipes MC8 bank 45 sends during the one-week trial (from 2026-11-16).
 *
 * Pure data with no imports, so gear.ts, mc8.ts, the pages and the tests can
 * all read it. Sources: the official manual, MIDI manual and quick start guide
 * (LF_SOURCES). Nothing here has been checked on Steven's unit yet:
 * LF_UNVERIFIED is the list, and the trial page turns it into first checks.
 *
 * Text rule (tests/mc8-display.test.ts): never a bare L or R straight after
 * "press", "hold", "switch", "footswitch", "preset" or "key". Write left / right.
 */

export const LF_ID = 'lost-found';
export const LF_NAME = 'Lost + Found';
/** Trial channel, lent by the TD-3 gear idea. The pedal ships on 2 (the Moho's). */
export const LF_CHANNEL = 14;
export const LF_DEFAULT_CHANNEL = 2;
/** MC8 lab bank. 1–39 are the plan, 40 is kept for a 4th BUILD bank, 41–44 for the planned lab banks. */
export const LF_BANK = 45;
export const LF_TRIAL = { start: '2026-11-16', end: '2026-11-23', plan: 'v13' } as const;

// ───────────────────────────── MIDI chart ─────────────────────────────

/** Every CC in the MIDI manual (pages 03–08). */
export const LF_CC = {
  lTime: 14,
  mix: 15,
  rTime: 16,
  lModify: 17,
  blend: 18,
  rModify: 19,
  rampSpeed: 20,
  lMode: 21,
  routing: 22,
  rMode: 23,
  lAlt: 24,
  spill: 25,
  rAlt: 26,
  lEq: 27,
  glue: 28,
  rEq: 29,
  wetVolume: 30,
  spread: 32,
  clock: 51,
  stopRamping: 52,
  lTapDiv: 53,
  rTapDiv: 54,
  factoryReset: 56,
  dryKill: 57,
  rampLTime: 61,
  rampLModify: 62,
  rampBlend: 63,
  rampRModify: 64,
  rampRTime: 65,
  bounce: 66,
  sweep: 67,
  polarity: 68,
  miso: 71,
  spreadDip: 72,
  latch: 73,
  lSwap: 74,
  rSwap: 75,
  unsync: 76,
  trails: 77,
  bankDip: 78,
  tap: 93,
  eom: 100,
  rFoot: 102,
  lFoot: 103,
  altMenu: 104,
  lHold: 105,
  rHold: 106,
  save: 111,
  randomL: 112,
  randomR: 113,
  randomBoth: 114,
} as const;

/** CC56 is the factory reset, CC111 saves a preset (value = slot). No MC8 key may send either. */
export const LF_NEVER_CC: readonly number[] = [LF_CC.factoryReset, LF_CC.save];

export interface LfCcRow {
  cc: number | string;
  param: string;
  values: string;
}

/** The chart as the gear page prints it. "Left"/"Right" spelled out (the manual prints L and R). */
export const LF_CC_CHART: LfCcRow[] = [
  { cc: 14, param: 'Left TIME', values: '0–127' },
  { cc: 15, param: 'MIX (dry to wet, both channels)', values: '0–127' },
  { cc: 16, param: 'Right TIME', values: '0–127' },
  { cc: 17, param: 'Left MODIFY', values: '0–127 · below 64 = mode A, 64 = noon (no effect), above 64 = mode B' },
  { cc: 18, param: 'BLEND', values: '0–127' },
  { cc: 19, param: 'Right MODIFY', values: '0–127 · below 64 = mode A, 64 = noon (no effect), above 64 = mode B' },
  { cc: 20, param: 'Ramp speed', values: '0–127' },
  { cc: 21, param: 'Left effects mode toggle', values: '0–1 = position 1 · 2 = position 2 · 3 or more = position 3' },
  { cc: 22, param: 'Routing toggle', values: '0–1 = left into right · 2 = parallel · 3 or more = right into left' },
  { cc: 23, param: 'Right effects mode toggle', values: '0–1 = position 4 · 2 = position 5 · 3 or more = position 6' },
  { cc: 24, param: 'Left ALT (hidden)', values: '0–127' },
  { cc: 25, param: 'SPILL (hidden)', values: '0–127 · 0 = none' },
  { cc: 26, param: 'Right ALT (hidden)', values: '0–127' },
  { cc: 27, param: 'Left EQ (hidden)', values: '0–127 · 64 = flat' },
  { cc: 28, param: 'GLUE (hidden)', values: '0–127 · 0 = none' },
  { cc: 29, param: 'Right EQ (hidden)', values: '0–127 · 64 = flat' },
  { cc: 30, param: 'Master wet volume', values: '0–127 · 64 = about unity' },
  { cc: 32, param: 'SPREAD toggle (hidden)', values: '0–1 = left only · 2 = both · 3 or more = right only' },
  { cc: 51, param: 'MIDI clock', values: '0 = ignore · 1 or more = follow' },
  { cc: 52, param: 'Stop ramping', values: '0 = on · 1 or more = off' },
  { cc: 53, param: 'Left tap subdivision', values: '0 = 1/32 … 6 = quarter … 11 = whole · above 11 = double whole' },
  { cc: 54, param: 'Right tap subdivision', values: 'as CC 53' },
  { cc: 56, param: 'FACTORY RESET: never sent by the MC8', values: 'any value' },
  { cc: 57, param: 'Dry kill', values: '0 = off · 1 or more = on' },
  { cc: 61, param: 'Ramp DIP switch: left TIME', values: '0 = off · 1 or more = on' },
  { cc: 62, param: 'Ramp DIP switch: left MODIFY', values: '0 = off · 1 or more = on' },
  { cc: 63, param: 'Ramp DIP switch: BLEND', values: '0 = off · 1 or more = on' },
  { cc: 64, param: 'Ramp DIP switch: right MODIFY', values: '0 = off · 1 or more = on' },
  { cc: 65, param: 'Ramp DIP switch: right TIME', values: '0 = off · 1 or more = on' },
  { cc: 66, param: 'BOUNCE DIP switch', values: '0 = off · 1 or more = on' },
  { cc: 67, param: 'SWEEP DIP switch', values: '0 = bottom · 1 or more = top' },
  { cc: 68, param: 'POLARITY DIP switch', values: '0 = forward · 1 or more = reverse' },
  { cc: 71, param: 'MISO DIP switch (mono in, stereo out)', values: '0 = off · 1 or more = on' },
  { cc: 72, param: 'SPREAD DIP switch (stereo processing)', values: '0 = off · 1 or more = on' },
  { cc: 73, param: 'LATCH DIP switch (hold functions latch)', values: '0 = off · 1 or more = on' },
  { cc: 74, param: 'Left SWAP DIP switch (right-side effects in the left channel)', values: '0 = off · 1 or more = on' },
  { cc: 75, param: 'Right SWAP DIP switch (left-side effects in the right channel)', values: '0 = off · 1 or more = on' },
  { cc: 76, param: 'UNSYNC DIP switch', values: '0 = off · 1 or more = on' },
  { cc: 77, param: 'TRAILS DIP switch', values: '0 = off · 1 or more = on' },
  { cc: 78, param: 'BANK DIP switch (panel presets 3 and 4)', values: '0 = off · 1 or more = on' },
  { cc: 93, param: 'Tap tempo', values: 'any value' },
  { cc: 100, param: 'Expression over MIDI', values: '0–127' },
  { cc: 102, param: 'Right footswitch (right channel on/off), as printed', values: '0 = off · 1 or more = on' },
  { cc: 103, param: 'Left footswitch (left channel on/off), as printed', values: '0 = off · 1 or more = on' },
  { cc: 104, param: 'ALT menu (both footswitches held)', values: '0 = exit · 1 or more = enter' },
  { cc: 105, param: 'Left hold function', values: '0 = off · 1 or more = on' },
  { cc: 106, param: 'Right hold function', values: '0 = off · 1 or more = on' },
  { cc: 111, param: 'SAVE PRESET: never sent by the MC8', values: 'value = slot number' },
  { cc: 112, param: 'Random left mode', values: 'any value' },
  { cc: 113, param: 'Random right mode', values: 'any value' },
  { cc: 114, param: 'Random both modes', values: 'any value' },
];

// ───────────────────────────── Modes ─────────────────────────────

export type LfModeId = '1A' | '1B' | '2A' | '2B' | '3A' | '3B' | '4A' | '4B' | '5A' | '5B' | '6A' | '6B';
export type LfSide = 'left' | 'right';

export interface LfMode {
  id: LfModeId;
  name: string;
  /** Effect type 1–6: 1–3 live in the left channel, 4–6 in the right. */
  type: 1 | 2 | 3 | 4 | 5 | 6;
  typeName: string;
  /** A = MODIFY counter-clockwise of noon, B = clockwise. */
  half: 'A' | 'B';
  what: string;
  /** Knob travel as the manual's diagrams draw it. */
  time: { param: string; range: string };
  modify: { param: string; range: string };
  alt: { param: string; range: string };
  hold: string;
  /** One of the four the rig has no answer to. */
  unique: boolean;
  /** Closest thing already in the rig. */
  rig: string;
}

const A_DIR = 'near noon → fully counter-clockwise';
const B_DIR = 'near noon → fully clockwise';

export const LF_MODES: LfMode[] = [
  {
    id: '1A', name: 'Slow-verb', type: 1, typeName: 'REVERB', half: 'A',
    what: 'Swelling, out-of-focus reverb.',
    time: { param: 'size', range: 'small → large (also the swell time)' },
    modify: { param: 'decay', range: `short → infinite (${A_DIR})` },
    alt: { param: 'diffusion', range: 'clear → cloudy' },
    hold: 'Freeze: holds the trails as a pad',
    unique: false, rig: 'NightSky (goes much further, but sits after the amp)',
  },
  {
    id: '1B', name: 'Useful Ambience', type: 1, typeName: 'REVERB', half: 'B',
    what: 'Plain big reverb, made to sit behind the other modes.',
    time: { param: 'size', range: 'small → large' },
    modify: { param: 'decay', range: `short → infinite (${B_DIR})` },
    alt: { param: 'diffusion', range: 'clear → cloudy' },
    hold: 'Freeze: holds the trails as a pad',
    unique: false, rig: 'NightSky',
  },
  {
    id: '2A', name: 'Orchestral Swell', type: 2, typeName: 'PITCH', half: 'A',
    what: 'Pitch-shifted swells that fade in.',
    time: { param: 'swell time', range: 'fast → slow' },
    modify: { param: 'pitch', range: 'steps from noon outwards: −oct, unison (about 10:00), +4th, +5th, +oct' },
    alt: { param: 'feedback', range: 'short → long trails' },
    hold: 'Freeze: holds the current swell as a shifted pad',
    unique: false, rig: 'POG3 slow attack + octaves into NightSky shimmer (no +4th)',
  },
  {
    id: '2B', name: 'Pitch Repeater', type: 2, typeName: 'PITCH', half: 'B',
    what: 'Repeats each note a set number of times at a chosen pitch.',
    time: { param: 'delay', range: 'short → long (shorter with more repeats)' },
    modify: { param: 'pitch', range: 'steps from noon outwards: −oct, unison, +4th, +5th, +oct' },
    alt: { param: 'repeats', range: 'few → many' },
    hold: 'Freeze: loops the current string of repeats',
    unique: false, rig: 'An LVX preset with pitch in the feedback path (not built)',
  },
  {
    id: '3A', name: 'Pinging Phaser', type: 3, typeName: 'WARP', half: 'A',
    what: 'Phaser with up to 64 poles: rubbery sweeps, plinking melodies.',
    time: { param: 'rate', range: 'slow → fast' },
    modify: { param: 'poles', range: `2 → 64 (${A_DIR})` },
    alt: { param: 'resonance', range: 'none → lots' },
    hold: 'Pause: stops the sweep, a plinky filter you tune with MODIFY',
    unique: true, rig: 'Elipse phaser does ordinary phasing only',
  },
  {
    id: '3B', name: 'Spectral Modulator', type: 3, typeName: 'WARP', half: 'B',
    what: 'Rebuilds the dry signal as a synthesized copy and modulates it.',
    time: { param: 'rate', range: 'slow → fast' },
    modify: { param: 'depth', range: `less → more (${B_DIR})` },
    alt: { param: 'resonance', range: 'none → lots' },
    hold: 'Pause: stops the motion, leaving its digital distortion',
    unique: true, rig: 'Nothing',
  },
  {
    id: '4A', name: 'Tape Echo', type: 4, typeName: 'DELAY', half: 'A',
    what: 'Tape delay, up to 4 seconds, adjustable age.',
    time: { param: 'delay time', range: 'short → 4 s' },
    modify: { param: 'feedback', range: `less → infinite (${A_DIR})` },
    alt: { param: 'stability', range: 'new tape → old tape' },
    hold: 'Infinite: loops the current echo',
    unique: false, rig: 'LVX tape presets (after the amp)',
  },
  {
    id: '4B', name: 'Grain Tumbler', type: 4, typeName: 'DELAY', half: 'B',
    what: 'Granular delay: samples the input and rearranges it.',
    time: { param: 'grain size', range: 'small → large' },
    modify: { param: 'feedback', range: `less → infinite (${B_DIR})` },
    alt: { param: 'grain shape', range: 'plucky → smooth' },
    hold: 'Infinite: repeats the current grains as a pattern',
    unique: false, rig: 'LVX GLITCH preset, Tensor random',
  },
  {
    id: '5A', name: 'Impulse Synthesizer', type: 5, typeName: 'SYNTH', half: 'A',
    what: 'Polyphonic sub-octave synth pad; best with chords and slow playing.',
    time: { param: 'portamento', range: 'fast → slow glide' },
    modify: { param: 'texture', range: `mellow → rich (${A_DIR})` },
    alt: { param: 'attack/release', range: 'fast → slow' },
    hold: 'Infinite: holds the current sound as a pad',
    unique: true, rig: 'POG3 sub-octaves are clean octaves, not a gliding pad',
  },
  {
    id: '5B', name: 'Sympathetic Resonator', type: 5, typeName: 'SYNTH', half: 'B',
    what: 'Chromatically tuned pipes that ring in sympathy with what you play.',
    time: { param: 'onset', range: 'fast → slow (how tightly it follows)' },
    modify: { param: 'feedback', range: `less → more (${B_DIR})` },
    alt: { param: 'octave', range: '−1 · 0 at noon · +1' },
    hold: 'Pitch freeze: locks the pipes on the current pitch',
    unique: true, rig: 'Nothing',
  },
  {
    id: '6A', name: 'Ensemble Expander', type: 6, typeName: 'BEND', half: 'A',
    what: 'Rack-style chorus, 2 to 6 voices.',
    time: { param: 'rate', range: 'slow → fast' },
    modify: { param: 'depth', range: `less → more (${A_DIR})` },
    alt: { param: 'voices', range: '2 → 6' },
    hold: 'Random: smooth random motion instead of a cycle',
    unique: false, rig: 'Elipse chorus',
  },
  {
    id: '6B', name: 'Gen Lite', type: 6, typeName: 'BEND', half: 'B',
    what: 'A small Generation Loss: worn-tape wobble and noise.',
    time: { param: 'rate', range: 'slow → fast' },
    modify: { param: 'depth', range: `less → more (${B_DIR})` },
    alt: { param: 'crinkles and snags', range: 'none → lots' },
    hold: 'Tape stop: slows the wet signal to a halt (speed from TIME)',
    unique: false, rig: 'Tensor tape stop; Elipse vibrato',
  },
];

export const lfMode = (id: LfModeId): LfMode => LF_MODES.find((m) => m.id === id)!;
export const LF_UNIQUE: LfModeId[] = LF_MODES.filter((m) => m.unique).map((m) => m.id);

/** The hidden layer: hold both footswitches (both LEDs go green). Defaults from the manual's diagram. */
export const LF_HIDDEN: { control: string; becomes: string; does: string; default: string }[] = [
  { control: 'Left and right TIME', becomes: 'ALT', does: 'The third, mode-specific parameter of each channel (see the modes table).', default: 'noon' },
  { control: 'Left and right MODIFY', becomes: 'EQ', does: 'Clockwise removes lows and thins the signal; counter-clockwise removes highs and darkens it.', default: 'noon (flat)' },
  { control: 'MIX', becomes: 'SPILL', does: 'In series: also feeds the dry signal into the second effect.', default: 'none (fully counter-clockwise)' },
  { control: 'BLEND', becomes: 'GLUE', does: 'End-of-chain compressor that turns into a saturator as it goes up.', default: 'none (fully counter-clockwise)' },
  { control: 'Routing toggle', becomes: 'SPREAD', does: 'Which channel gets the stereo SPREAD: left only, both, right only.', default: 'both' },
  { control: 'Right footswitch held + MIX', becomes: 'Wet volume', does: 'Level of the wet signal; saved per preset.', default: 'noon (about unity)' },
];

export const LF_DIPS: { bank: 'left' | 'right'; name: string; cc: number; does: string; trial: string }[] = [
  { bank: 'left', name: 'Left TIME', cc: 61, does: 'Ramps (or hands to expression/CV) the left TIME knob.', trial: 'off' },
  { bank: 'left', name: 'Left MODIFY', cc: 62, does: 'Same for the left MODIFY knob.', trial: 'off' },
  { bank: 'left', name: 'BLEND', cc: 63, does: 'Same for BLEND.', trial: 'off' },
  { bank: 'left', name: 'Right MODIFY', cc: 64, does: 'Same for the right MODIFY knob.', trial: 'off' },
  { bank: 'left', name: 'Right TIME', cc: 65, does: 'Same for the right TIME knob.', trial: 'off' },
  { bank: 'left', name: 'BOUNCE', cc: 66, does: 'Ramp goes back and forth instead of once.', trial: 'off' },
  { bank: 'left', name: 'SWEEP', cc: 67, does: 'Whether the knob sets the bottom or the top of the ramp.', trial: 'off' },
  { bank: 'left', name: 'POLARITY', cc: 68, does: 'Reverses expression/CV.', trial: 'off' },
  { bank: 'right', name: 'MISO', cc: 71, does: 'Mono in, stereo out.', trial: 'off for the mono start; on only with a mono input and a stereo output cable' },
  { bank: 'right', name: 'SPREAD', cc: 72, does: 'Stereo processing, each mode in its own way.', trial: 'off for the mono start; on in the stereo position' },
  { bank: 'right', name: 'LATCH', cc: 73, does: 'Hold functions latch instead of acting only while the footswitch is down.', trial: 'off (the MC8 hold toggles latch by themselves)' },
  { bank: 'right', name: 'Left SWAP', cc: 74, does: 'The left channel gets the right channel’s effects (4, 5, 6).', trial: 'off: every scene sets it by CC' },
  { bank: 'right', name: 'Right SWAP', cc: 75, does: 'The right channel gets the left channel’s effects (1, 2, 3).', trial: 'off: every scene sets it by CC' },
  { bank: 'right', name: 'UNSYNC', cc: 76, does: 'Frees the two channels’ tempos; TIME turns smoothly instead of stepping through subdivisions.', trial: 'off: every scene sets it by CC' },
  { bank: 'right', name: 'TRAILS', cc: 77, does: 'Effects fade out after bypass instead of stopping.', trial: 'off, so switching an engine off is a clean comparison' },
  { bank: 'right', name: 'BANK', cc: 78, does: 'Panel preset toggle reaches presets 3 and 4.', trial: 'off' },
];

// ───────────────────────────── Recipes ─────────────────────────────

export type LfRouting = 'series' | 'parallel' | 'reverse';
/** CC 22 values, from the MIDI manual's toggle table. */
export const LF_ROUTING_CC: Record<LfRouting, number> = { series: 0, parallel: 2, reverse: 3 };
export const LF_ROUTING_TEXT: Record<LfRouting, string> = {
  series: 'series, left into right',
  parallel: 'parallel',
  reverse: 'series, right into left',
};
/** CC 21 / 23 values for toggle positions 1, 2, 3. */
export const LF_MODE_POS_CC = [0, 2, 3] as const;

/** MODIFY as a CC value: `pct` of the way from noon to the end of that half. 64 is noon. */
export const lfModify = (half: 'A' | 'B', pct: number) => (half === 'A' ? Math.round(64 - (pct * 64) / 100) : Math.round(64 + (pct * 63) / 100));
/** A knob at `pct` of its travel as a CC value. */
export const lfKnob = (pct: number) => Math.round((pct * 127) / 100);
/** A CC value as a clock position, to the nearest half hour: 0 = 7:00, 64 = 12:00, 127 = 5:00. */
export function lfClock(v: number): string {
  const halves = Math.round((7 * 60 + (v / 127) * 600) / 30);
  const h = Math.floor(halves / 2);
  return `${h > 12 ? h - 12 : h}:${halves % 2 ? '30' : '00'}`;
}

export interface LfEngine {
  mode: LfModeId;
  on: boolean;
  /** CC values 0–127. */
  time: number;
  /** CC value; must sit in the mode's half (A below 64, B above). */
  modify: number;
  alt: number;
  /** Hidden EQ, 64 = flat. */
  eq?: number;
}

export interface LfScene {
  /** Stable id, also the lab-notes anchor on the trial page. */
  id: string;
  /** MC8 key in bank 45 (plan letter A–X). */
  key: string;
  /** Name on the MC8 screen: 10 ASCII characters at most. */
  name: string;
  title: string;
  group: 'unique' | 'combo' | 'pre-amp';
  left: LfEngine;
  right: LfEngine;
  routing: LfRouting;
  mix: number;
  blend: number;
  spill?: number;
  glue?: number;
  /** The manual's name for this combination, when it is one of its combos. */
  factory?: string;
  /** Why the scene is in the bank. */
  why: string;
  /** What to play and listen for. */
  listen: string[];
  /** What the fixed variation keys add here. */
  vary: string[];
}

const eng = (mode: LfModeId, on: boolean, timePct: number, modifyPct: number, altPct: number): LfEngine => ({
  mode,
  on,
  time: lfKnob(timePct),
  modify: lfModify(lfMode(mode).half, modifyPct),
  alt: lfKnob(altPct),
});

/** 2A/2B pitch steps as CC 17 values, read off the manual's diagram (zone edges not published). */
export const LF_SWELL_PITCH = { octDown: 57, unison: 44, fourth: 32, fifth: 19, octUp: 6 } as const;

export const LF_SCENES: LfScene[] = [
  {
    id: 'reson',
    key: 'B',
    name: 'RESON',
    title: 'Sympathetic Resonator',
    group: 'unique',
    left: eng('3A', false, 30, 50, 40),
    right: eng('5B', true, 25, 60, 50),
    routing: 'series',
    mix: lfKnob(50),
    blend: 100,
    why: 'The mode nothing in the rig does: tuned pipes that follow the harmony. This scene decides the trial.',
    listen: [
      'Let chords ring, then mute the strings: the pipes should keep the chord.',
      'Play single notes slowly, then fast: how tightly does it follow? (TIME = onset.)',
      'Clean amp first, then the driven amp: a resonator before a distorted amp is the part no post-amp pedal can copy.',
    ],
    vary: [
      'Right hold = pitch freeze: the pipes stay on the chord while you play something else over it.',
      'Left on adds the Pinging Phaser in front of the resonator (the manual’s “phasing resonator”).',
      'GLUE evens out the ring.',
    ],
  },
  {
    id: 'synth',
    key: 'C',
    name: 'SYNTH',
    title: 'Impulse Synthesizer',
    group: 'unique',
    left: { ...eng('2A', false, 50, 0, 40), modify: LF_SWELL_PITCH.octUp },
    right: eng('5A', true, 30, 60, 40),
    routing: 'parallel',
    mix: 100,
    blend: 64,
    why: 'The sub-octave synth pad. If this is the only scene you like, a used SY-1 or Enzo does it without the rest of the pedal.',
    listen: [
      'Slow chords, strong pick attack: the pad glides between chords (TIME = portamento).',
      'Stop playing: the filter closes only when the input is silent.',
      'Does it track on the low strings, or does it wander?',
    ],
    vary: [
      'Right hold = infinite: the pad stays while you play over it.',
      'Left on adds Orchestral Swell an octave up beside it (swell + synth pad, in parallel).',
      'EX-P #1 is the pedal’s MIX in this bank: heel = dry guitar only, toe = all synth.',
    ],
  },
  {
    id: 'phaser',
    key: 'D',
    name: 'PHASER',
    title: 'Pinging Phaser',
    group: 'unique',
    left: eng('3A', true, 35, 60, 50),
    right: eng('6A', false, 30, 50, 50),
    routing: 'parallel',
    mix: 90,
    blend: 64,
    why: 'Many more poles than the Elipse’s phaser: rubbery sweeps and, paused, a filter that plinks.',
    listen: [
      'Arpeggios and muted single notes: each note should ping.',
      'Then the driven amp: phaser before gain is the classic order.',
    ],
    vary: [
      'Left hold = pause: the sweep stops; now turn MODIFY on the pedal for plinking melodies (the manual says ALT all the way up for this).',
      'Right on adds the Ensemble Expander in parallel: the manual’s chorus + phaser hybrid.',
    ],
  },
  {
    id: 'spectral',
    key: 'E',
    name: 'SPECTRAL',
    title: 'Spectral Modulator',
    group: 'unique',
    left: eng('3B', true, 35, 60, 40),
    right: eng('1B', false, 60, 50, 60),
    routing: 'reverse',
    mix: 90,
    blend: 100,
    why: 'A synthesized copy of the guitar, modulated: glassy filter sweeps and a digital distortion of its own.',
    listen: [
      'Chords: “crystal waterfalls” as the sweep moves.',
      'Clean amp only at first: this one is bright.',
    ],
    vary: [
      'Left hold = pause: the motion stops and the digital distortion is left on its own.',
      'Right on puts Useful Ambience in front of it (reverb into the modulator: the manual’s exciter tip).',
    ],
  },
  {
    id: 'syn-tower',
    key: 'F',
    name: 'SYN TOWER',
    title: 'Impulse Synthesizer + Sympathetic Resonator',
    group: 'combo',
    factory: 'SYNTH TOWER',
    left: eng('5A', true, 30, 60, 40),
    right: eng('5B', true, 25, 60, 50),
    routing: 'parallel',
    mix: 127,
    blend: 64,
    why: 'Both pitch-tracking modes at once, side by side: only possible because the left channel can borrow the right side’s effects.',
    listen: ['Big slow chords. The manual says this is best with MIX all the way up, so there is no dry guitar: it is a synth.', 'Which voice do you hear more? PARALLEL keeps them apart; SERIES runs the synth into the pipes.'],
    vary: ['GLUE is made for this: two voices become one.', 'Both holds: a frozen pad with locked pipes.'],
  },
  {
    id: 'mystery',
    key: 'G',
    name: 'MYSTERY',
    title: 'Spectral Modulator + Pinging Phaser',
    group: 'combo',
    factory: 'MYSTERY MOVEMENT',
    left: eng('3B', true, 35, 50, 40),
    right: eng('3A', true, 30, 60, 50),
    routing: 'parallel',
    mix: 100,
    blend: 64,
    why: 'The two unique modulation modes at once: movement neither makes alone.',
    listen: ['Sustained chords, clean amp.', 'Switch one engine off at a time to hear what each adds.'],
    vary: ['SERIES puts the phaser after the modulator; hold SERIES for the other order.', 'Either hold pauses that engine.'],
  },
  {
    id: 'end-credit',
    key: 'Q',
    name: 'END CREDIT',
    title: 'Impulse Synthesizer into Useful Ambience',
    group: 'combo',
    factory: 'END CREDITS',
    left: eng('1B', true, 80, 65, 70),
    right: eng('5A', true, 40, 60, 60),
    routing: 'reverse',
    mix: 127,
    blend: 80,
    why: 'The synth pad with the reverb the manual says completes it: the fairest hearing of the synth mode.',
    listen: ['Big chords, let them ring. MIX is full, so the guitar itself is gone.', 'Compare with SYNTH: is the pad better dry or drenched?'],
    vary: ['Right hold freezes the pad; left hold freezes the reverb.', 'Left on/off takes the reverb away.'],
  },
  {
    id: 'grain-res',
    key: 'R',
    name: 'GRAIN>RES',
    title: 'Grain Tumbler into Sympathetic Resonator',
    group: 'combo',
    left: eng('4B', true, 35, 40, 60),
    right: eng('5B', true, 25, 50, 50),
    routing: 'series',
    mix: 80,
    blend: 64,
    why: 'Grains are a mode the rig has (LVX, Tensor), but only here can they play the pipes: each grain plucks the resonator.',
    listen: ['Sparse notes with gaps: the grains keep the resonator busy.', 'The manual’s tip for the resonator: feed other modes through it with BLEND near the middle.'],
    vary: ['Left hold = infinite: a grain pattern that keeps ringing the pipes while you play.', 'PARALLEL separates them again.'],
  },
  {
    id: 'shoegaze',
    key: 'S',
    name: 'SHOEGAZE',
    title: 'Slow-verb into Ensemble Expander',
    group: 'pre-amp',
    factory: 'SHOEGAZE SPECIAL',
    left: eng('1A', true, 75, 70, 75),
    right: eng('6A', true, 25, 55, 70),
    routing: 'series',
    mix: 85,
    blend: 64,
    why: 'Redundant on paper (NightSky, Elipse), but those sit after or apart from the amp. Reverb and chorus before a driven amp is the shoegaze wash: the amp compresses the whole blur.',
    listen: ['Press AMP DRV, then strum and hold chords.', 'Compare with bank 1, page 3, switch D (WASH), which puts the pad after the amp.'],
    vary: ['GLUE on: the manual’s tip is GLUE up for blown-out ambience.', 'Left hold freezes the wash.', 'Right on/off takes the chorus away: Slow-verb alone into the amp.'],
  },
  {
    id: 'tape-echo',
    key: 'T',
    name: 'TAPE ECHO',
    title: 'Tape Echo before the amp',
    group: 'pre-amp',
    left: eng('1A', false, 60, 60, 60),
    right: eng('4A', true, 35, 45, 45),
    routing: 'parallel',
    mix: 55,
    blend: 64,
    why: 'The LVX does tape echo better, but after the amp. Echo before the amp gets dirtier and more compressed with every repeat, the way an echo unit into an amp does.',
    listen: ['Clean amp, then AMP DRV: the repeats should smear into the drive.', 'TIME steps through subdivisions (UNSYNC is off), so the knob jumps between delay times.'],
    vary: ['Right hold = infinite: loops the current echo.', 'Left on adds Slow-verb beside the echo.', 'Hidden EQ on the pedal: back for warm repeats, up for thin ones.'],
  },
];

export const lfScene = (id: string) => LF_SCENES.find((s) => s.id === id);

/** Type 1–3 natively sit left, 4–6 right: a SWAP is needed when the mode is from the other side. */
export const lfSwaps = (s: Pick<LfScene, 'left' | 'right'>) => ({
  left: lfMode(s.left.mode).type >= 4,
  right: lfMode(s.right.mode).type <= 3,
});
/** Toggle position 1–3 of a mode inside its channel. */
export const lfPos = (mode: LfModeId) => (((lfMode(mode).type - 1) % 3) + 1) as 1 | 2 | 3;

export interface LfSend {
  cc: number;
  v: number;
  /** MC8 message note: ASCII, 48 characters at most. */
  note: string;
}

const short = (id: LfModeId) => `${id} ${lfMode(id).name}`;

/**
 * The CCs a scene sends after PC 0, in order. Holds off first (a frozen pad must not
 * survive a scene change), then swaps and modes, the six knobs and the hidden layer,
 * and the two footswitch states last.
 */
export function lfSceneSends(s: LfScene): LfSend[] {
  const sw = lfSwaps(s);
  const l = lfMode(s.left.mode);
  const r = lfMode(s.right.mode);
  return [
    { cc: LF_CC.lHold, v: 0, note: 'left hold off' },
    { cc: LF_CC.rHold, v: 0, note: 'right hold off' },
    { cc: LF_CC.lSwap, v: sw.left ? 127 : 0, note: `left SWAP ${sw.left ? 'on' : 'off'}` },
    { cc: LF_CC.rSwap, v: sw.right ? 127 : 0, note: `right SWAP ${sw.right ? 'on' : 'off'}` },
    { cc: LF_CC.unsync, v: 0, note: 'UNSYNC off' },
    { cc: LF_CC.lMode, v: LF_MODE_POS_CC[lfPos(s.left.mode) - 1], note: `left type ${l.type} ${l.typeName}` },
    { cc: LF_CC.rMode, v: LF_MODE_POS_CC[lfPos(s.right.mode) - 1], note: `right type ${r.type} ${r.typeName}` },
    { cc: LF_CC.routing, v: LF_ROUTING_CC[s.routing], note: `routing: ${LF_ROUTING_TEXT[s.routing]}` },
    { cc: LF_CC.lModify, v: s.left.modify, note: `left modify: ${short(s.left.mode)}` },
    { cc: LF_CC.lTime, v: s.left.time, note: `left time: ${l.time.param}` },
    { cc: LF_CC.lAlt, v: s.left.alt, note: `left alt: ${l.alt.param}` },
    { cc: LF_CC.rModify, v: s.right.modify, note: `right modify: ${short(s.right.mode)}` },
    { cc: LF_CC.rTime, v: s.right.time, note: `right time: ${r.time.param}` },
    { cc: LF_CC.rAlt, v: s.right.alt, note: `right alt: ${r.alt.param}` },
    { cc: LF_CC.mix, v: s.mix, note: 'mix' },
    { cc: LF_CC.blend, v: s.blend, note: 'blend' },
    { cc: LF_CC.spill, v: s.spill ?? 0, note: 'spill' },
    { cc: LF_CC.glue, v: s.glue ?? 0, note: 'glue' },
    { cc: LF_CC.lEq, v: s.left.eq ?? 64, note: 'left EQ' },
    { cc: LF_CC.rEq, v: s.right.eq ?? 64, note: 'right EQ' },
    { cc: LF_CC.wetVolume, v: 64, note: 'wet volume: unity' },
    { cc: LF_CC.lFoot, v: s.left.on ? 127 : 0, note: `left channel ${s.left.on ? 'on' : 'off'}` },
    { cc: LF_CC.rFoot, v: s.right.on ? 127 : 0, note: `right channel ${s.right.on ? 'on' : 'off'}` },
  ];
}

/** What BASE sends to the pedal after PC 0: a known, bypassed state. MISO and SPREAD are left to the DIP switches (hookup). */
export const LF_BASE_SENDS: LfSend[] = [
  { cc: LF_CC.lHold, v: 0, note: 'left hold off' },
  { cc: LF_CC.rHold, v: 0, note: 'right hold off' },
  { cc: LF_CC.lFoot, v: 0, note: 'left channel off' },
  { cc: LF_CC.rFoot, v: 0, note: 'right channel off' },
  { cc: LF_CC.rampLTime, v: 0, note: 'ramp left TIME off' },
  { cc: LF_CC.rampLModify, v: 0, note: 'ramp left MODIFY off' },
  { cc: LF_CC.rampBlend, v: 0, note: 'ramp BLEND off' },
  { cc: LF_CC.rampRModify, v: 0, note: 'ramp right MODIFY off' },
  { cc: LF_CC.rampRTime, v: 0, note: 'ramp right TIME off' },
  { cc: LF_CC.clock, v: 0, note: 'ignore MIDI clock' },
  { cc: LF_CC.dryKill, v: 0, note: 'dry kill off' },
  { cc: LF_CC.latch, v: 0, note: 'LATCH off' },
  { cc: LF_CC.trails, v: 0, note: 'TRAILS off' },
  { cc: LF_CC.glue, v: 0, note: 'glue none' },
];

/** GLUE toggle value: about halfway, where the compressor is working but not yet saturating (the manual's COMPRESS → SATURATE arc). */
export const LF_GLUE_ON = 64;

/** One line per engine, for the pages: "Right, on: 5B Sympathetic Resonator · TIME 32 (9:30, onset) · …". */
export function lfEngineLine(side: LfSide, e: LfEngine): string {
  const m = lfMode(e.mode);
  const half = m.half === 'A' ? 'A half, counter-clockwise of noon' : 'B half, clockwise of noon';
  return `${side === 'left' ? 'Left' : 'Right'}, ${e.on ? 'on' : 'off, ready'}: ${m.id} ${m.name} · TIME ${e.time} (${lfClock(e.time)}, ${m.time.param}) · MODIFY ${e.modify} (${lfClock(e.modify)}, ${half}: ${m.modify.param}) · ALT ${e.alt} (${lfClock(e.alt)}, ${m.alt.param})`;
}

/** Routing, MIX, BLEND and what BLEND means there. */
export function lfMixLine(s: LfScene): string {
  const blend = s.routing === 'parallel' ? 'balance of the two channels' : `how much of the ${s.routing === 'series' ? 'right' : 'left'} channel, the second in line`;
  const sw = lfSwaps(s);
  const swaps = sw.left ? 'left SWAP on' : sw.right ? 'right SWAP on' : 'no SWAP';
  return `Routing ${LF_ROUTING_TEXT[s.routing]} · MIX ${s.mix} (${lfClock(s.mix)}) · BLEND ${s.blend} (${lfClock(s.blend)}, ${blend}) · ${swaps} · SPILL ${s.spill ?? 0}, GLUE ${s.glue ?? 0}, EQ flat, wet volume unity`;
}

/** Short recipe for an MC8 purpose line. */
export function lfSummary(s: LfScene): string {
  const side = (name: string, e: LfEngine) => `${name} ${e.mode} ${lfMode(e.mode).name} ${e.on ? 'on' : 'off'}`;
  return `${side('left', s.left)}, ${side('right', s.right)}, ${LF_ROUTING_TEXT[s.routing]}, MIX ${s.mix}, BLEND ${s.blend}`;
}

// ───────────────────────────── Facts for the gear page ─────────────────────────────

export const LF_SOURCES: { label: string; url: string }[] = [
  { label: 'Chase Bliss: Lost + Found', url: 'https://www.chasebliss.com/lost-and-found' },
  { label: 'Manual (PDF)', url: 'https://www.chasebliss.com/s/Lost-Found_Manual_Pedal_Chase-Bliss.pdf' },
  { label: 'MIDI manual (PDF)', url: 'https://www.chasebliss.com/s/Lost-Found_MIDI-Manual_Pedal_Chase-Bliss.pdf' },
  { label: 'Quick start guide (PDF)', url: 'https://www.chasebliss.com/s/Lost-Found_Quick-Start-guide_Pedal_Chase-Bliss.pdf' },
  { label: 'Morningstar: Chase Bliss pedals on an Omniport', url: 'https://help.morningstar.io/en/article/connecting-chase-bliss-devices-to-the-morningstar-omniports-8c8wqd/' },
  { label: 'Morningstar forum: Lost + Found on an Omniport', url: 'https://forum.morningstar.io/t/lost-found-connection-to-omniport-on-mc4/12847' },
  { label: 'Firmware 2.0 (FW Radar)', url: 'https://fwradar.com/p/chase-bliss-audio-lost-and-found' },
  { label: 'Bliss Programmer (firmware updates)', url: 'https://firmware.chasebliss.com/' },
  { label: 'PedalBro: used listings and size', url: 'https://pedalbro.com/pedals/chase-bliss-lost-found' },
];

/** Used value as researched on 2026-11-15 (PedalBro's tracker of Reverb listings; Gear Gods for the launch price). */
export const LF_VALUE = {
  date: '2026-11-15',
  used: '$380–400',
  asks: '20 used listings asking $384–462, median $408',
  sold: 'last asking prices of sold listings mostly $369–400',
  launch: '$399 new',
  trend: 'The median ask fell from $499 in late October to $408 while listings went from 7 to 20, after the 2026 run shipped.',
};

/** Not confirmed on Steven's unit. The first four are the trial page's first checks. */
export const LF_UNVERIFIED: string[] = [
  'MIDI from MC8 Omniport 4 set to MIDI Out – Ring Active over a plain TRS cable. Chase Bliss pedals want the tip left floating; Morningstar says Ring Active works “in most cases”. Fallback: a TRS breakout with only the ring leg in the Omniport, set to Tip Active.',
  'Which CC is which footswitch. The MIDI manual prints CC 102 = right and CC 103 = left, the reverse of what you would guess; the plan follows the manual.',
  'Whether CCs sent after PC 0 (Live) stay in force until a knob is moved, and whether PC 0 re-reads the DIP switches. The manual only says PC 0 “puts the pedal in Live mode, matching the pedal’s current settings”. Set every DIP switch off by hand so both readings agree.',
  'Whether CC 102/103 and CC 105/106 set a state (0 off, 1 or more on, as printed) rather than toggling it, and how the holds behave with LATCH off.',
  'Mode toggle values with a SWAP on: the plan assumes CC 21/23 still pick toggle position 1, 2 or 3, which then means types 4–6 (left SWAP) or 1–3 (right SWAP).',
  'MODIFY by CC: that 64 is exactly noon, how wide the dead zone is, and where the Orchestral Swell pitch steps sit (read off the manual’s diagram).',
  'What BLEND does while one engine is off, and which way it leans in parallel.',
  'Which tempo TIME follows. Every scene sends UNSYNC off (the manual’s default), so TIME steps through subdivisions of the pedal’s own tempo: no MIDI clock reaches it (the MC8 sends clock on the 5-pin output only, and BASE tells the pedal to ignore clock) and no MC8 key taps it. The delay and rate values in the recipes are therefore starting points, not times.',
  'CC 114 (random both modes): the MIDI manual lists it, the manual does not describe it. It should only change the live state; any scene key puts things back.',
  'That every MC8 message leaves every MIDI output: the plan file has no per-port field, and the DIN chain and Omniports 1 and 2 already work that way, but Omniport 4 as a MIDI output is new.',
  'Stereo TRS wiring (tip = left, ring = right is the usual way; the manual does not say).',
  'Whether the learned MIDI channel survives a power cycle (expected; not stated).',
  'Which firmware is on this unit, how to read it, and where its USB port is. 2.0 adds an overdriven voicing for the Sympathetic Resonator (hold both footswitches and move the right effects toggle); a 2025 unit may still be on 1.x.',
  'Dry path: one reviewer lists “Analog Dry Thru”; the manual and the product page do not say. Chase Bliss lists “True bypass (mode dependent)”.',
  'Size: about 71 × 123 mm from a secondary source; Steven says it fits next to the Tensor on the back row.',
];
