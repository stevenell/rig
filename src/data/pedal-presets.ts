/**
 * Presets stored on the pedals themselves, which the MC8 plan recalls by
 * number. mc8.ts sends these numbers and /genres documents the settings, so
 * both read from here and cannot drift apart.
 *
 * Knob positions are starting points. ACS1 encoders (Bass/Mid/Treble) and
 * menu values are given as % of the on-screen bar; physical knobs as clock
 * positions.
 */

/**
 * ACS1 MkII noise gate over MIDI. The manual lists CC89 = Gate Threshold
 * (0.0–1.0 → 0–127) and CC90 = Gate Release; there is no gate on/off CC.
 */
export const GATE = {
  cc: 89,
  /** The general threshold, Steven's tested 7.3, assuming the screen shows 0.0–10.0: 7.3 / 10 × 127 ≈ 93. */
  on: 93,
  /** Threshold 0: the gate opens for any signal, i.e. effectively off. */
  off: 0,
  display: '7.3',
  /** Heavy scenes (METAL, HARDCORE, SWEDEATH): threshold 10.0, the same 0.0–10.0 assumption (10 / 10 × 127 = 127, the top of the CC range). */
  heavy: 127,
  heavyDisplay: '10.0',
};

export const acs1Slot = (pc: number) => `Bank ${String.fromCharCode(65 + Math.floor(pc / 3))} ${['Red', 'Green', 'Blue'][pc % 3]}`;

/** ACS1 PC numbers the plan sends (Bank A Red = PC 0, A Green = 1, A Blue = 2, B Red = 3 …). */
export const ACS1 = {
  clean: 0,
  driven: 1,
  metal: 3,
  metalTight: 4,
  /** Bank B Blue: the third METAL slot, so all three metal amps cycle on the pedal's Bank B. */
  swedeath: 5,
  hardcore: 6,
  breakdown: 7,
  grunge: 9,
  doom: 12,
  punk: 15,
  bass: 18,
} as const;

export interface Acs1Preset {
  pc: number;
  name: string;
  status: 'existing' | 'new';
  use: string;
  amp: string;
  gain: string;
  eq: string;
  cab: string;
  ampEq: string;
  outEq: string;
  room: string;
  /** Gate threshold as shown on the ACS1 (GATE.display or GATE.heavyDisplay), null = off; swell and Tensor-hold scenes send 0 over it. */
  gate: string | null;
  boost?: string;
}

export const ACS1_PRESETS: Acs1Preset[] = [
  {
    pc: ACS1.clean,
    name: 'CLEAN',
    status: 'existing',
    use: 'HOME clean amp; also the CLEAN scene (page 1, switch D) in every genre bank and the GUITAR scene in BASS.',
    amp: 'as saved (clean)',
    gain: 'as saved',
    eq: 'as saved',
    cab: 'as saved',
    ampEq: 'as saved',
    outEq: 'as saved',
    room: 'as saved',
    gate: GATE.display,
  },
  {
    pc: ACS1.driven,
    name: 'DRIVEN',
    status: 'existing',
    use: 'HOME crunch / lead / fuzz scenes.',
    amp: 'as saved (driven)',
    gain: 'as saved',
    eq: 'as saved',
    cab: 'as saved',
    ampEq: 'as saved',
    outEq: 'as saved',
    room: 'as saved',
    gate: GATE.display,
  },
  {
    pc: ACS1.metal,
    name: 'METAL RHY',
    status: 'new',
    use: 'METAL rhythm + lead (lead adds the ACS1 boost).',
    amp: 'Red (5150)',
    gain: 'Gain 1 o\u2019clock (~55–60%); Volume to taste',
    eq: 'Bass 40% · Mid 55% · Treble 60%',
    cab: '7 (Mesa 4x12 V30, SM57 + R121)',
    ampEq: 'Presence 40% · Resonance 15%',
    outEq: 'HPF 45 Hz (keeps the 55 Hz low A) · LPF 9 kHz',
    room: 'off (knob at 0)',
    gate: GATE.heavyDisplay,
    boost: 'Set the boost a little hotter (Gain +1 notch, Volume just past noon) for leads.',
  },
  {
    pc: ACS1.metalTight,
    name: 'METAL TGT',
    status: 'new',
    use: 'METAL tight / alt rhythm (chugs, palm mutes).',
    amp: 'Tread (Dual Rectifier)',
    gain: 'Gain noon (~50%)',
    eq: 'Bass 35% · Mid 60% · Treble 55%',
    cab: '8 (Mesa 4x12, SM58 + M160)',
    ampEq: 'Presence 45% · Resonance 10%',
    outEq: 'HPF 60 Hz (tighter, trims some low-A weight) · LPF 8.5 kHz',
    room: 'off',
    gate: GATE.heavyDisplay,
  },
  {
    pc: ACS1.swedeath,
    name: 'SWEDEATH',
    status: 'new',
    use: 'Bank 31 METAL, page 2, switch E (SWEDEATH): a clean platform for the Behringer HM300 (step on it by hand). The HM300 is the distortion, so the amp stays clean or barely crunchy.',
    amp: 'London (Bluesbreaker) at low gain; Fullerton (Deluxe) if London breaks up too much',
    gain: 'Gain 9–10 o\u2019clock (~20–30%): just on the edge of breakup; Volume to match the other METAL presets',
    eq: 'Bass 30% (down: the HM300 LOW is already huge) · Mid 50% · Treble 50%',
    cab: '11 (Marshall 1960bv 4x12) or 9 (Kerry Wright 4x12 Greenback)',
    ampEq: 'Presence 30% · Resonance 0–10%',
    outEq: 'HPF 75 Hz (70 on a 6-string in B/C; 80 if the C-7 low A still booms) · LPF 8 kHz to tame the fizz',
    room: 'off',
    gate: GATE.heavyDisplay,
  },
  {
    pc: ACS1.hardcore,
    name: 'HC RHY',
    status: 'new',
    use: 'HARDCORE rhythm + lead: less gain, more mids than METAL.',
    amp: 'Red (5150)',
    gain: 'Gain 11 o\u2019clock (~40–45%)',
    eq: 'Bass 45% · Mid 65–70% · Treble 55%',
    cab: '9 (Kerry Wright 4x12 Greenback, SM57 + R121)',
    ampEq: 'Presence 45% · Resonance 20%',
    outEq: 'HPF 45 Hz · LPF 9 kHz',
    room: 'off',
    gate: GATE.heavyDisplay,
  },
  {
    pc: ACS1.breakdown,
    name: 'HC BRKDWN',
    status: 'new',
    use: 'HARDCORE breakdown: heavier low end.',
    amp: 'Tread (Dual Rectifier)',
    gain: 'Gain noon (~45–50%)',
    eq: 'Bass 55% · Mid 55% · Treble 50%',
    cab: '7 (Mesa 4x12 V30)',
    ampEq: 'Presence 40% · Resonance 30%',
    outEq: 'HPF 40 Hz · LPF 8 kHz',
    room: 'off',
    gate: GATE.heavyDisplay,
  },
  {
    pc: ACS1.grunge,
    name: 'GRUNGE',
    status: 'new',
    use: 'GRUNGE crunch for Ridge, Moho and leads.',
    amp: 'London (Bluesbreaker)',
    gain: 'Gain noon (~45–50%)',
    eq: 'Bass 50% · Mid 60% · Treble 55%',
    cab: '3 (JTM50 Greenback, SM57)',
    ampEq: 'Presence 50% · Resonance 20%',
    outEq: 'HPF 70 Hz · LPF 10 kHz',
    room: 'Room type 1, ~15%',
    gate: GATE.display,
  },
  {
    pc: ACS1.doom,
    name: 'DOOM',
    status: 'new',
    use: 'DOOM dark crunch under the Moho.',
    amp: 'Citrus (Rockerverb)',
    gain: 'Gain 1 o\u2019clock (~55–60%)',
    eq: 'Bass 65% · Mid 50% · Treble 35%',
    cab: '11 (Marshall 1960bv 4x12, SM58 + M160)',
    ampEq: 'Presence 25% · Resonance 35%',
    outEq: 'HPF 35 Hz · LPF 6.5 kHz',
    room: 'off (the NightSky does the space)',
    gate: GATE.display,
  },
  {
    pc: ACS1.punk,
    name: 'PUNK',
    status: 'new',
    use: 'PUNK rhythm + lead.',
    amp: 'Tread (Dual Rectifier; Walrus lists it for punk)',
    gain: 'Gain 11 o\u2019clock (~40%)',
    eq: 'Bass 45% · Mid 65% · Treble 60%',
    cab: '9 (Kerry Wright 4x12 Greenback)',
    ampEq: 'Presence 50% · Resonance 15%',
    outEq: 'HPF 80 Hz · LPF 9 kHz',
    room: 'off',
    gate: GATE.display,
  },
  {
    pc: ACS1.bass,
    name: 'BASS',
    status: 'new',
    use: 'BASS bank FAKE BASS and REAL BASS scenes: clean and dark. For a real bass with a pick, an LPF nearer 5 kHz keeps the attack; save that in this slot only if the fake bass still sounds right.',
    amp: 'Fullerton (Deluxe)',
    gain: 'Gain 8–9 o\u2019clock (~15–20%, clean)',
    eq: 'Bass 60% · Mid 55% · Treble 25%',
    cab: '2 (Deluxe, Royer 121: the darkest stock cab)',
    ampEq: 'Presence 0–10% · Resonance 40% (90 Hz bump)',
    outEq: 'HPF 30 Hz · LPF 3.5 kHz',
    room: 'off',
    gate: null,
  },
];

/** Kernom MIDI slots (PC n; scenes follow it with CC28 = 127, since a PC for the slot already loaded does not engage the pedal). Elipse numbers are its factory presets. */
export const RIDGE = { crunch: 1, lead: 2, tight: 3, grunge: 4, punk: 5 } as const;
export const MOHO = { fuzz: 1, doom: 2 } as const;
export const ELIPSE = { chorus: 4, vibe: 8 } as const;
/** NightSky onboard presets (PC 0–4 = onboard 1–5). */
export const NIGHTSKY = { room: 0, plate: 1, shimmer: 2, pad: 3, dark: 4 } as const;
/** Tensor presets (PC 0–1 = presets 1–2, assuming 0-based PCs). */
export const TENSOR = { stretch: 0, random: 1 } as const;

/** LVX presets (PC n = preset n; PC 0 is bypass). Defined with their recipes in lvx.ts. */
import { LVX, LVX_SLOTS, lvxSummary } from './lvx.ts';
export { LVX };

/** POG3 presets in the manual's 1-based numbering (defined in pog3.ts). CC81 value = preset − 1. */
import { POG3, POG3_NEW, POG3_RECIPES, pog3Load, pog3Summary } from './pog3.ts';
export { POG3, pog3Load };

/**
 * Pitch Fork+ user slots (1–10 are the factory presets). The pedal has no MIDI:
 * these are selected by hand (PRESET + VALUE) or stepped with the USER footswitch.
 * The slot numbers and settings live in pitchfork.ts with the other recipes.
 */
import { PITCH_FORK, pfRecipeAt, pfSummary } from './pitchfork.ts';
import { buttonShort } from '../lib/mc8-keys.ts';
export { PITCH_FORK };

/** What each MC8-plan slot is used for (the settings come from the recipe). */
const PF_USED: Record<number, string> = {
  [PITCH_FORK.halfDown]: 'Half-step-down songs (SONG banks), grunge',
  [PITCH_FORK.wholeDown]: 'D standard on the Avenger; drop C = Avenger in drop D + this',
  [PITCH_FORK.double]: 'Bank 33 GRUNGE, page 2, switch E (DOUBLE); shoegaze walls',
  [PITCH_FORK.bend]: 'METAL whammy bends with EX-P #2 (standard setup, always in the Pitch Fork+ EXP jack)',
  [PITCH_FORK.dive]: 'Metal dive bombs without an expression pedal',
};

export interface PedalPreset {
  gear: string;
  /** Kernom: PC number. POG3 and Pitch Fork+: the pedal's preset number. */
  n: number;
  slot: string;
  name: string;
  status: 'existing' | 'new';
  used: string;
  settings: string;
}

export const PEDAL_PRESETS: PedalPreset[] = [
  {
    gear: 'ridge',
    n: RIDGE.tight,
    slot: `MIDI slot ${RIDGE.tight} (PC ${RIDGE.tight})`,
    name: 'TIGHT BOOST',
    status: 'new',
    used: 'METAL, HARDCORE',
    settings:
      'DRIVE 8–9 o\u2019clock, VOLUME 2–3 o\u2019clock (well above unity), MID 1 o\u2019clock, PRE TONE 1–2 o\u2019clock (thins the lows going into the amp), POST TONE noon, MOOD at its least saturated end.',
  },
  {
    gear: 'ridge',
    n: RIDGE.grunge,
    slot: `MIDI slot ${RIDGE.grunge} (PC ${RIDGE.grunge})`,
    name: 'GRUNGE',
    status: 'new',
    used: 'GRUNGE crunch + lead',
    settings: 'DRIVE 1 o\u2019clock, VOLUME noon–1, MID 1 o\u2019clock, PRE/POST TONE noon, MOOD to taste (rawer).',
  },
  {
    gear: 'ridge',
    n: RIDGE.punk,
    slot: `MIDI slot ${RIDGE.punk} (PC ${RIDGE.punk})`,
    name: 'PUNK',
    status: 'new',
    used: 'PUNK',
    settings: 'DRIVE noon, VOLUME 2 o\u2019clock, MID 2 o\u2019clock, POST TONE 1 o\u2019clock, MOOD toward the more open side.',
  },
  {
    gear: 'moho',
    n: MOHO.doom,
    slot: `MIDI slot ${MOHO.doom} (PC ${MOHO.doom})`,
    name: 'DOOM FUZZ',
    status: 'new',
    used: 'DOOM',
    settings:
      'FUZZ 3 o\u2019clock, VOLUME 1–2 o\u2019clock, POST TONE 10–11 o\u2019clock (dark), PRE TONE 1 o\u2019clock, ELECTRICITY at the no-octave setting, MOOD in the fuzz zone (not ring-mod).',
  },
  {
    gear: 'pog3',
    n: POG3.octUp,
    slot: `Preset ${POG3.octUp} (CC81 = ${pog3Load(POG3.octUp)})`,
    name: 'OCT UP',
    status: 'new',
    used: 'GRUNGE lead',
    settings: 'DRY 80%, +1 OCT 60%, every other voice 0, FOCUS on, ATTACK 0, FILTER max, DETUNE 0.',
  },
  {
    gear: 'pog3',
    n: POG3.sub,
    slot: `Preset ${POG3.sub} (CC81 = ${pog3Load(POG3.sub)})`,
    name: 'SUB',
    status: 'new',
    used: 'DOOM',
    settings: 'DRY 85%, −1 OCT 70%, −2 OCT 0, upper voices 0, FILTER ~70%, ATTACK 0.',
  },
  {
    gear: 'pog3',
    n: POG3.warp,
    slot: `Preset ${POG3.warp} (CC81 = ${pog3Load(POG3.warp)})`,
    name: 'WARP',
    status: 'new',
    used: 'Optional: bank 3 TEXTURE, page 2, switch G (WARP) with the Hotone on Omniport 4 (no longer the METAL whammy: bends moved to EX-P #2 → Pitch Fork+)',
    settings:
      'DRY 0, +1 OCT 100%, other voices 0, FOCUS on. EXP mode Warp, Heel Trans 120 (octave down = unison at heel), Toe Trans 0 (+1 octave at toe). EXP enabled. Calibrate the MC8, not the POG3 (the pedal is on the MC8).',
  },
  {
    gear: 'pog3',
    n: POG3.fakeBass,
    slot: `Preset ${POG3.fakeBass} (CC81 = ${pog3Load(POG3.fakeBass)})`,
    name: 'FAKE BASS',
    status: 'new',
    used: 'BASS → FAKE BASS',
    settings: 'DRY 0, −1 OCT 100%, −2 OCT 0, +5th/+1/+2 0, FOCUS off, ATTACK 0, FILTER ~30% with Q low, DETUNE 0. LEFT out on.',
  },
  ...POG3_NEW.map((n): PedalPreset => {
    const r = POG3_RECIPES.find((x) => x.preset === n && x.setup)!;
    return {
      gear: 'pog3',
      n,
      slot: `Preset ${n} (CC81 = ${pog3Load(n)})`,
      name: r.name,
      status: 'new',
      used: r.mc8.map((m) => buttonShort(m.key, undefined, m.bank)).join(', ') + ` (was Pitch Fork+: ${r.replaces.replace(/^Pitch Fork\+ /, '')})`,
      settings: pog3Summary(r),
    };
  }),
  ...LVX_SLOTS.map((s): PedalPreset => ({
    gear: 'lvx',
    n: s.slot,
    slot: `Preset ${s.slot} (PC ${s.slot})`,
    name: s.name,
    status: 'new',
    used: s.job,
    settings: `${s.source.note} ${lvxSummary(s)}`,
  })),
  ...Object.values(PITCH_FORK).map((n): PedalPreset => {
    const r = pfRecipeAt(n)!;
    return { gear: 'pitch-fork-plus', n, slot: `Preset ${n}`, name: r.name, status: 'new', used: PF_USED[n], settings: pfSummary(r) };
  }),
];
