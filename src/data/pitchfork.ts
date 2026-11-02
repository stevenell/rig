/**
 * EHX Pitch Fork+ "settings to try": best-guess recipes and the slot plan.
 *
 * The pedal has no MIDI, so every slot here is saved and recalled by hand.
 * Controls are only those in the EHX manual (2022/11 PDF in the manuals
 * library): DRY / SHIFT 1 / SHIFT 2 level knobs, SHIFT 1 and SHIFT 2 intervals
 * (±3 octaves or D. ±1–99 cents), EXP (FREQ / GLIS / VOL sub-menus), USER,
 * X-MOD (1->2, 1<-2, S2D2), LATCH (LATC or MOME with RISE/FALL/LINK/DEST) and AUX.
 *
 * pedal-presets.ts re-exports PITCH_FORK and builds its slot 11–16 rows from
 * these recipes, so the MC8 plan, /genres and this page cannot drift apart.
 */

/** Slots the MC8 plan (mc8.ts, /genres, /mc8/build) already names. */
export const PITCH_FORK = { halfDown: 11, wholeDown: 12, harmony: 13, double: 14, bend: 15, dive: 16 } as const;

/** Optional slots added by the settings-to-try list. Not used by any MC8 scene text unless noted. */
export const PF_EXTRA = {
  bari: 17,
  shimmer: 18,
  twelve: 19,
  organ: 20,
  wash: 21,
  squeal: 22,
  thirds: 23,
  doom: 24,
  swedeath: 25,
  grungeEb: 26,
  acoustic: 27,
  bass8: 28,
  rise: 29,
} as const;

/** Factory presets 1–10 are restorable but stay untouched; the plan starts at 11. */
export const PF_FIRST_USER_SLOT = 11;
export const PF_LAST_SLOT = 100;

export type PfUse = 'tuning' | 'octave' | 'harmony' | 'ambient' | 'heavy' | 'whammy';
export const PF_USES: PfUse[] = ['tuning', 'octave', 'harmony', 'ambient', 'heavy', 'whammy'];
export const PF_USE_LABEL: Record<PfUse, string> = {
  tuning: 'Tuning',
  octave: 'Octave',
  harmony: 'Harmony',
  ambient: 'Ambient',
  heavy: 'Heavy',
  whammy: 'Whammy',
};
export const isPfUse = (v: string | null | undefined): v is PfUse => !!v && (PF_USES as string[]).includes(v);

export interface PfSetup {
  /** Level knobs as clock positions: 7:00 = 0 (fully left), noon = half, 5:00 = full. */
  dry: string;
  s1Level: string;
  s2Level: string;
  /** SHIFT mode values as the 4-character display shows them. */
  shift1: string;
  shift2: string;
  exp: { freq: string; glis: string; vol: string };
  user: string;
  xmod: string;
  latch: string;
}

export interface PfMc8Ref {
  /** MC8 bank number as in mc8.ts BANKS (song banks are '4–28'). */
  bank: number | string;
  key?: string;
  note: string;
}

export interface PfRecipe {
  id: string;
  slot: number;
  /** Recipe id whose saved slot this one reuses (no separate save). */
  shares?: string;
  /** Short name, also the MC8-style label on the build checklist. */
  name: string;
  title: string;
  uses: PfUse[];
  /** /genres ids this recipe belongs to. */
  genres: string[];
  /** Gear ids of the instruments it suits. */
  guitars: string[];
  setup?: PfSetup;
  pedal: string;
  play: string;
  why: string;
  tweak: string;
  chain: string;
  mc8: PfMc8Ref[];
  unverified?: string[];
}

const UNITY = '2:00 (about bypass level: match by ear)';
const ZERO = '0 (fully left)';
const FULL = 'full (fully right)';
const EXP_OFF = { freq: 'OFF', glis: 'OFF', vol: 'OFF' };
const XMOD_OFF = '1->2 0 · 1<-2 0 · S2D2 OFF';

export const PF_RECIPES: PfRecipe[] = [
  // ───────────── Tuning ─────────────
  {
    id: 'eb',
    slot: PITCH_FORK.halfDown,
    name: '−1/2 Eb',
    title: 'Virtual Eb standard (−1 semitone, 100% wet)',
    uses: ['tuning'],
    genres: ['grunge', 'punk', 'shoegaze', 'doom'],
    guitars: ['schecter-avenger', 'gretsch-g5191', 'taylor-gs-mini'],
    setup: {
      dry: ZERO,
      s1Level: UNITY,
      s2Level: ZERO,
      shift1: '-m2',
      shift2: '-m2 (silent: knob at 0)',
      exp: EXP_OFF,
      user: 'SHF2 (harmless: SHIFT 2 is at 0)',
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'Not used: EXP FREQ, GLIS and VOL all OFF, so a nudge on EX-P #2 cannot bend the tuning. LIVE starts with FREQ = BOTH, so this step matters.',
    play: 'Eb-tuned songs on the Avenger without touching the Floyd. Riffs and chords as normal; the tuner before it still reads E.',
    why: 'DRY at 0 means you only hear the shifted voice, so the whole guitar sounds a semitone lower. A semitone is the smallest shift, so it sounds the most natural of any setting.',
    tweak: 'SHIFT 1 level first: flip BYPASS on and off on a chord and match the loudness. If low notes warble, pick a little softer, use less wide vibrato and keep the guitar volume up (a clean, strong signal in).',
    chain: 'Tuner → Pitch Fork+ (on for the whole song) → HM300 / drives. Everything after it hears the lower guitar, so fuzz and amp react as if the guitar were tuned down.',
    mc8: [
      { bank: '4–28', note: 'Song banks with "-1/2" in the name: step on it at the start, off at the end.' },
      { bank: 33, key: 'M', note: 'GRUNGE M DOUBLE for an Eb song: use this slot instead of 14.' },
    ],
  },
  {
    id: 'dstd',
    slot: PITCH_FORK.wholeDown,
    name: '−1 D std',
    title: 'Virtual D standard (−2 semitones, 100% wet)',
    uses: ['tuning'],
    genres: ['doom', 'grunge', 'metal'],
    guitars: ['schecter-avenger', 'gretsch-g5191'],
    setup: {
      dry: ZERO,
      s1Level: UNITY,
      s2Level: ZERO,
      shift1: '-M2',
      shift2: '-M2 (silent: knob at 0)',
      exp: EXP_OFF,
      user: 'SHF2 (harmless) or JUMP 11 (one footswitch flips between Eb and D)',
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'Not used (EXP all OFF).',
    play: 'D-standard songs; with the Avenger\u2019s low E dropped to D you get drop C. Stoner and doom riffs.',
    why: 'Same as Eb, one more semitone. Two semitones still sounds natural on chords; a little more warble on fast single low notes.',
    tweak: 'Level first. Build it as a copy: load slot 11, change SHIFT 1 to -M2, save into 12. If you set USER = JUMP 11 here, also set JUMP 12 in slot 11 and save both, or the jump reverts.',
    chain: 'As Eb: on for the whole song, before every drive.',
    mc8: [
      { bank: '4–28', note: 'Song banks in D standard: put "-1" in the bank name as a reminder.' },
      { bank: 34, key: 'A', note: 'DOOM RIFF for a lower tuning on the Avenger (genres: D standard or drop C).' },
    ],
  },
  {
    id: 'c7-down',
    slot: PITCH_FORK.wholeDown,
    shares: 'dstd',
    name: 'C-7 lower',
    title: 'C-7 below drop A: slot 11 = drop Ab, slot 12 = drop G',
    uses: ['tuning', 'heavy'],
    genres: ['metal', 'hardcore'],
    guitars: ['schecter-c7-pro'],
    pedal: 'Not used (the tuning slots have EXP all OFF).',
    play: 'Keep the C-7 in drop A. Slot 11 makes it sound in drop Ab (Ab Eb Ab Db Gb Bb Eb), slot 12 in drop G (G D G C F A D). Slow, heavy riffs and open low-string chugs.',
    why: 'No retuning on the 7-string and no re-setup for heavier strings. The same two tuning slots do it, so nothing new to save.',
    tweak: 'Test tight palm-muted chugs first: the low A (55 Hz) is the hardest note for any pitch shifter, and EHX gives no low-range tracking figure. If it smears, keep this for slower parts and play fast ones in real drop A.',
    chain: 'Tuner → Pitch Fork+ → Ridge tight boost → ACS1 METAL / HC presets (gate on).',
    mc8: [
      { bank: 31, key: 'A', note: 'METAL RHYTHM / B TIGHT: pick 11 or 12 by hand first.' },
      { bank: 32, key: 'B', note: 'HARDCORE BREAKDOWN in drop G for extra weight.' },
    ],
    unverified: ['Tracking on the C-7\u2019s low A string is not documented. Chord-and-riff tracking is good on the 6-string; check the 7-string by ear.'],
  },

  // ───────────── Octave ─────────────
  {
    id: 'bari',
    slot: PF_EXTRA.bari,
    name: 'BARI',
    title: 'Octave down: baritone thickness to fake bass on EX-P #2',
    uses: ['octave', 'heavy'],
    genres: ['doom', 'experimental', 'shoegaze'],
    guitars: ['schecter-avenger', 'gretsch-g5191'],
    setup: {
      dry: FULL,
      s1Level: UNITY,
      s2Level: ZERO,
      shift1: '-1OC',
      shift2: '-1OC (silent: knob at 0)',
      exp: { freq: 'OFF', glis: 'OFF', vol: 'BLND' },
      user: 'SHF1 (stomp the octave in and out)',
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'VOL = BLND: heel = DRY only (plain guitar), toe = the shift voices only (a fake bass, no guitar). Halfway = baritone. EHX documents this heel/toe direction.',
    play: 'Heel halfway for riffs that need more body; rock to the toe for a bass-line on the low strings (neck pickup, tone down). On the Avenger, not the C-7 (an octave below low A is 27.5 Hz).',
    why: 'A fixed octave is consonant under any note, so it is never out of key. BLND turns one pedal into a dry-to-octave mixer, which a knob cannot do mid-song.',
    tweak: 'SHIFT 1 level first (how loud the bass is at the toe). For a permanent baritone without the pedal, set VOL = OFF and the SHIFT 1 knob to 11:00.',
    chain: 'Before the HM300 and drives, so the octave gets distorted with the guitar. The POG3 FAKE BASS (93) stays the plan\u2019s fake bass; this is the hands-on alternative when the POG3 is busy.',
    mc8: [
      { bank: 36, key: 'M', note: 'BASS M REAL BASS gives the dark ACS1 BASS amp with everything else off: toe down for a fake bass part.' },
      { bank: 1, key: 'D', note: 'HOME D FUZZ with the pedal halfway: baritone fuzz.' },
    ],
  },
  {
    id: 'shimmer',
    slot: PF_EXTRA.shimmer,
    name: 'SHIMR',
    title: 'Octave-up shimmer source into the Elipse and NightSky',
    uses: ['octave', 'ambient'],
    genres: ['ambient', 'shoegaze', 'experimental'],
    guitars: ['schecter-avenger', 'gretsch-g5191'],
    setup: {
      dry: FULL,
      s1Level: '11:00',
      s2Level: '9:00',
      shift1: '1OCT',
      shift2: '2OCT',
      exp: { freq: 'OFF', glis: 'OFF', vol: 'BOTH' },
      user: 'SHF2 (drop the top octave out)',
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'VOL = BOTH: EX-P #2 swells the two octaves in and out under the dry guitar. Direction (heel = quiet) is assumed; the manual only states heel/toe for BLND and 1XS2.',
    play: 'Slow open chords and single notes above the 5th fret, let them ring. Sustainiac on the Avenger for endless notes; swell the octaves in on the held note.',
    why: 'Octaves before a big reverb give the reverb a bright, pitched layer to smear: a shimmer you can control from the floor instead of a fixed shimmer verb.',
    tweak: 'SHIFT 2 (2OCT) level first: too high gets glassy and fizzy. If the pedal works backwards, swap to VOL = OFF and leave the knobs where they sound right.',
    chain: 'Pitch Fork+ → (Ridge/Moho off) → Elipse vibe → Tensor → NightSky huge pad. Gate off.',
    mc8: [
      { bank: 1, key: 'F', note: 'HOME F AMBIENT (Elipse vibe, NightSky huge pad): step on 18 by hand.' },
      { bank: 34, key: 'D', note: 'DOOM D CLEAN (vibe + huge pad) works the same way.' },
    ],
  },
  {
    id: 'twelve',
    slot: PF_EXTRA.twelve,
    name: '12STR',
    title: '12-string-ish: octave up at low blend plus a slight unison detune',
    uses: ['octave'],
    genres: ['shoegaze', 'experimental', 'punk'],
    guitars: ['schecter-avenger', 'gretsch-g5191'],
    setup: {
      dry: FULL,
      s1Level: '9:30',
      s2Level: '9:00',
      shift1: '1OCT',
      shift2: 'D. +7c',
      exp: EXP_OFF,
      user: 'SHF1 (octave course in / out)',
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'Not used.',
    play: 'Open chords, arpeggios and jangly strumming on the neck or middle pickup. The Gretsch (both pickups) is the most 12-string-like.',
    why: 'A 12-string pairs each low string with a thinner octave string and the top strings with unison doubles, never quite in tune. A quiet octave plus a few cents of detune imitates both.',
    tweak: 'SHIFT 1 level: stop just before you hear the octave as a separate note. More detune (10–12c) is more chorus-like.',
    chain: 'Pitch Fork+ → Elipse Classic Chorus (optional) → NightSky room.',
    mc8: [
      { bank: 33, key: 'D', note: 'GRUNGE D CLEAN (Elipse chorus, room verb): step on 19.' },
      { bank: 1, key: 'A', note: 'HOME A for a plain clean 12-string.' },
    ],
  },

  // ───────────── Pad / harmony ─────────────
  {
    id: 'organ',
    slot: PF_EXTRA.organ,
    name: 'ORGAN',
    title: 'Fifth-plus-octave pad / organ (octave + 12th over the dry)',
    uses: ['harmony', 'ambient', 'octave'],
    genres: ['ambient', 'experimental', 'doom'],
    guitars: ['schecter-avenger', 'gretsch-g5191'],
    setup: {
      dry: FULL,
      s1Level: '10:00',
      s2Level: 'noon',
      shift1: 'P12 (an octave and a fifth up)',
      shift2: '1OCT',
      exp: { freq: 'OFF', glis: 'OFF', vol: 'BLND' },
      user: 'SHF1 (drop the fifth out)',
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'VOL = BLND: heel = dry guitar, toe = the organ voices only (no pick attack). Documented direction.',
    play: 'Single notes and two-note shapes, slow. Volume-swell with EX-P #1 (the MC8 ACS1 swell) to hide the pick, then rock EX-P #2 toward the toe for a pure organ.',
    why: 'Octave and twelfth are the 4\u2019 and 2\u2154\u2019 drawbars of an organ: both consonant over any root, so no key problems. Into a vibe it gets close to a rotary speaker.',
    tweak: 'SHIFT 1 (P12) level first: it is the one that turns whistly. Full chords get dense; thin them to roots and fifths.',
    chain: 'Pitch Fork+ → Elipse 60s Vibe → NightSky pad. Gate off.',
    mc8: [
      { bank: 34, key: 'D', note: 'DOOM D CLEAN (vibe + huge pad): the rotary-organ setting.' },
      { bank: 1, key: 'F', note: 'HOME F AMBIENT.' },
    ],
  },
  {
    id: 'double',
    slot: PITCH_FORK.double,
    name: 'DOUBLE',
    title: 'Subtle detune double for shoegaze and grunge (±8 cents)',
    uses: ['ambient', 'heavy'],
    genres: ['shoegaze', 'grunge', 'ambient'],
    guitars: ['schecter-avenger', 'gretsch-g5191'],
    setup: {
      dry: FULL,
      s1Level: '1:00',
      s2Level: '1:00',
      shift1: 'D. -8c',
      shift2: 'D. +8c',
      exp: EXP_OFF,
      user: 'SHF2',
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'Not used.',
    play: 'Rhythm walls and big chords, especially into fuzz. Sounds like two takes of the same part panned on top of each other.',
    why: 'Two voices a few cents either side of the dry beat slowly against it, like a double-tracked guitar, without the pitch wobble of a chorus LFO.',
    tweak: 'Cents first: 8 is tight, 12–15 is wider and seasick (factory preset 3, −23c / +12c, is a ready-made wide one). Then the two levels.',
    chain: 'Before the fuzz, so the Moho thickens all three voices. Elipse and NightSky after.',
    mc8: [
      { bank: 33, key: 'M', note: 'GRUNGE M DOUBLE names this slot.' },
      { bank: 1, key: 'D', note: 'HOME D FUZZ for a shoegaze wall.' },
    ],
  },
  {
    id: 'wash',
    slot: PF_EXTRA.wash,
    name: 'WASH',
    title: 'Shoegaze wash: wide detune plus a detuned octave, blended on EX-P #2',
    uses: ['ambient', 'octave'],
    genres: ['shoegaze', 'ambient'],
    guitars: ['schecter-avenger'],
    setup: {
      dry: FULL,
      s1Level: 'noon',
      s2Level: '10:00',
      shift1: 'D. -14c',
      shift2: '1OCT with S2D2 ON (SHIFT 2 detune set to +9c first)',
      exp: { freq: 'OFF', glis: 'OFF', vol: 'BLND' },
      user: 'SHF2 (octave in / out)',
      xmod: '1->2 0 · 1<-2 0 · S2D2 ON',
      latch: 'LATC',
    },
    pedal: 'VOL = BLND: heel = dry, toe = only the detuned voices (a blurred, pick-less wash). Documented direction.',
    play: 'Fuzzed open chords, then bend the whole chord with the Floyd for the "glide" sound; rock the pedal forward as the chord rings.',
    why: 'S2D2 adds SHIFT 2\u2019s detune to its octave, so the octave beats against the dry as well. With a wide detune on SHIFT 1 the chord loses its edges.',
    tweak: 'SHIFT 1 cents first (−10 to −20). To set S2D2: SHIFT 2 → D. → press VALUE → +9c → SHIFT 2 back to 1OCT → X-MOD → S2D2 ON.',
    chain: 'Pitch Fork+ → Moho fuzz → Elipse → NightSky pad. Gate off.',
    mc8: [
      { bank: 1, key: 'D', note: 'HOME D FUZZ, then N NSKY on for the reverb.' },
      { bank: 1, key: 'F', note: 'HOME F AMBIENT for a clean wash.' },
    ],
    unverified: ['The manual\u2019s S2D2 example uses a positive interval; how detune combines with a negative interval is not stated (not needed here: SHIFT 2 is +1OCT).'],
  },

  // ───────────── Whammy ─────────────
  {
    id: 'bend',
    slot: PITCH_FORK.bend,
    name: 'BEND',
    title: 'Whammy bend on EX-P #2: heel = unison, toe = +1 octave',
    uses: ['whammy', 'heavy'],
    genres: ['metal', 'hardcore', 'experimental'],
    guitars: ['schecter-avenger', 'schecter-c7-pro'],
    setup: {
      dry: ZERO,
      s1Level: UNITY,
      s2Level: UNITY,
      shift1: 'D. +1c (as close to unison as it goes)',
      shift2: '1OCT',
      exp: { freq: '1XS2', glis: 'OFF', vol: 'OFF' },
      user: `JUMP ${PITCH_FORK.dive} (USER flips to the dive preset)`,
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'FREQ = 1XS2 bends from SHIFT 1 to SHIFT 2 and crossfades their levels. EHX documents the direction: heel = SHIFT 1 (unison), toe = SHIFT 2 (+1 octave). Keep the two level knobs equal.',
    play: 'Hold a note or a two-note shape and rock heel to toe: octave rises, squeals, fast toe stabs on a trilled note. Generic Morello-style moves; on the C-7, use the higher strings.',
    why: '1XS2 is the only FREQ mode with a stated heel/toe direction, so the bend cannot come out backwards. DRY 0 means the pitch really moves rather than harmonising.',
    tweak: 'If you already saved 15 with FREQ = SHF1 and SHIFT 1 = 1OCT and it bends the right way, keep it. Otherwise level match first (the two knobs equal), then SHIFT 2 for other targets (P5, −1OC for a pedal dive).',
    chain: 'Before every drive: the amp distorts the bent note, which tracks far better than shifting a distorted signal.',
    mc8: [
      { bank: 31, key: 'C', note: 'METAL C LEAD (and A RHYTHM): METAL\u2019s purpose names this slot for bends.' },
      { bank: 32, key: 'C', note: 'HARDCORE C LEAD.' },
    ],
  },
  {
    id: 'squeal',
    slot: PF_EXTRA.squeal,
    name: 'SQUEAL',
    title: 'Two-octave whammy rise (heel = unison, toe = +2 octaves)',
    uses: ['whammy', 'heavy'],
    genres: ['metal', 'hardcore', 'experimental'],
    guitars: ['schecter-avenger'],
    setup: {
      dry: ZERO,
      s1Level: UNITY,
      s2Level: UNITY,
      shift1: 'D. +1c',
      shift2: '2OCT',
      exp: { freq: '1XS2', glis: 'OFF', vol: 'OFF' },
      user: `JUMP ${PITCH_FORK.bend}`,
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'FREQ = 1XS2 as in slot 15, just a wider target. For a pedal dive instead, set SHIFT 2 to -1OC or -2OC (toe = down).',
    play: 'Single notes high on the neck, toe all the way for the screaming top; quick heel-toe flutters on one note. The classic noise-solo trick.',
    why: 'Two octaves is the range a Whammy-style solo uses; with no dry there is nothing to clash, so it is key-proof.',
    tweak: 'Only the target: 2OCT (squeal), P12, or -2OC for a pedal dive bomb. Then the knob levels.',
    chain: 'As slot 15: before the drives, into the Ridge tight boost and the METAL/HC amps.',
    mc8: [{ bank: 31, key: 'C', note: 'METAL C LEAD: swap from 15 by hand for the solo.' }],
  },
  {
    id: 'dive',
    slot: PITCH_FORK.dive,
    name: 'DIVE',
    title: 'Momentary dive bomb on the BYPASS footswitch (no pedal)',
    uses: ['whammy', 'heavy'],
    genres: ['metal', 'hardcore'],
    guitars: ['schecter-c7-pro', 'schecter-avenger'],
    setup: {
      dry: ZERO,
      s1Level: UNITY,
      s2Level: ZERO,
      shift1: '-1OC',
      shift2: '-1OC (silent: knob at 0)',
      exp: { freq: 'OFF', glis: 'OFF', vol: 'OFF' },
      user: `JUMP ${PITCH_FORK.bend} (USER flips back to the bend)`,
      xmod: XMOD_OFF,
      latch: 'MOME: RISE 25 · FALL 15 · LINK OFF · DEST SHF1',
    },
    pedal: 'Not needed. Optional: EXP GLIS = RISE lets EX-P #2 set the dive speed (direction not stated in the manual).',
    play: 'Hold BYPASS on the last chord or note: it glides down an octave; release and it glides back and bypasses. Breakdown endings, dive-bomb stabs.',
    why: 'Momentary mode is the original Pitch Fork\u2019s glide: hold = glissando to the shift at the RISE rate, release = back at the FALL rate. 0 = 4 ms, 100 = 8 s.',
    tweak: 'RISE first (slower = longer dive). -2OC for a deeper dive. The BYPASS LED stays lit until the fall has finished.',
    chain: 'Before the drives, so the dive is distorted after it.',
    mc8: [
      { bank: 31, note: 'METAL\u2019s purpose: hold BYPASS on this slot for a momentary dive.' },
      { bank: 32, key: 'B', note: 'HARDCORE B BREAKDOWN endings.' },
    ],
  },
  {
    id: 'rise',
    slot: PF_EXTRA.rise,
    name: 'RISE',
    title: 'Slow momentary octave rise for ambient swells',
    uses: ['ambient', 'whammy', 'octave'],
    genres: ['ambient', 'experimental', 'shoegaze'],
    guitars: ['schecter-avenger'],
    setup: {
      dry: FULL,
      s1Level: 'noon',
      s2Level: ZERO,
      shift1: '1OCT',
      shift2: '1OCT (silent: knob at 0)',
      exp: { freq: 'OFF', glis: 'RISE', vol: 'OFF' },
      user: 'HOLD (stop the glide where it is)',
      xmod: XMOD_OFF,
      latch: 'MOME: RISE 70 · FALL 85 · LINK OFF · DEST SHF1',
    },
    pedal: 'GLIS = RISE: EX-P #2 sets how slowly the octave climbs. Which end is slow is not stated in the manual; try both.',
    play: 'Let a chord ring (Sustainiac on), hold BYPASS: an octave ghost slowly climbs out of the note into the reverb. Tap USER mid-climb to hold it on an in-between pitch.',
    why: 'USER = HOLD freezes the glissando while USER is held, which is a feature only the momentary mode has. Into a long reverb the moving pitch becomes a swell.',
    tweak: 'RISE and FALL first. Release BYPASS to bypass: the dry stays, the octave sinks back slowly.',
    chain: 'Pitch Fork+ → Elipse vibe → Tensor → NightSky huge pad (or FREEZE the result).',
    mc8: [
      { bank: 1, key: 'F', note: 'HOME F AMBIENT.' },
      { bank: 3, key: 'E', note: 'TEXTURE E FREEZE to hold the risen chord.' },
    ],
    unverified: ['RISE/FALL values are on a 0–100 scale from 4 ms to 8 s; the curve in between is not published, so 70/85 is a guess at "a few seconds".'],
  },

  // ───────────── Harmony leads ─────────────
  {
    id: 'harm5',
    slot: PITCH_FORK.harmony,
    name: 'HARM 5',
    title: 'Fifth-up harmony lead (fixed interval)',
    uses: ['harmony', 'heavy'],
    genres: ['metal', 'hardcore', 'swedeath'],
    guitars: ['schecter-c7-pro', 'schecter-avenger'],
    setup: {
      dry: FULL,
      s1Level: '1:00',
      s2Level: ZERO,
      shift1: 'P5',
      shift2: '-1OC (raise its knob for an octave-down double)',
      exp: EXP_OFF,
      user: 'SHF2 (octave-down double in / out)',
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'Not used.',
    play: 'Melodic leads and twin-guitar lines. Avoid sitting on the 7th of a major key (the 2nd of a minor key): its fifth is a semitone off.',
    why: 'The Pitch Fork+ is not key-aware: every note gets the same interval. A perfect fifth lands in the scale on six of seven degrees, so it is the safest harmony.',
    tweak: 'SHIFT 1 level (the harmony should sit just under the dry). P4 instead of P5 for a "below" sound that also fits six of seven degrees.',
    chain: 'Before the drives: tight boost → METAL/HC amp with the ACS1 boost and lead plate.',
    mc8: [
      { bank: 31, key: 'N', note: 'METAL N HARMONY names this slot.' },
      { bank: 32, key: 'M', note: 'HARDCORE M HARMONY names this slot.' },
    ],
  },
  {
    id: 'thirds',
    slot: PF_EXTRA.thirds,
    name: 'HARM 3',
    title: 'Third harmony with a footswitch flip between major and minor 3rd',
    uses: ['harmony'],
    genres: ['metal', 'hardcore', 'grunge'],
    guitars: ['schecter-avenger', 'schecter-c7-pro'],
    setup: {
      dry: FULL,
      s1Level: '1:00',
      s2Level: '1:00',
      shift1: 'M3',
      shift2: 'm3',
      exp: EXP_OFF,
      user: '1XF2 with TOGL = latch (USER off = major 3rd, on = minor 3rd)',
      xmod: XMOD_OFF,
      latch: 'MOME: RISE 0 · FALL 0 (sets the USER crossfade speed; BYPASS still latches)',
    },
    pedal: 'Not used: the USER crossfade takes over the volume function, so EXP VOL is disabled in this preset anyway.',
    play: 'Natural minor (A minor): minor 3rd on A, B, D, E; major 3rd on C, F, G. Major key (C): major 3rd on C, F, G; minor 3rd on D, E, A, B. Stomp USER on the minor-third notes.',
    why: 'A fixed third is wrong on half the scale, which is why the plan\u2019s harmony slot is a fifth. 1XF2 crossfades SHIFT 1 to SHIFT 2 on the USER switch, so one stomp swaps the third without leaving the preset.',
    tweak: 'Keep both knobs equal so the swap does not jump in level. If the swap is too abrupt or too slow, change RISE/FALL under LATCH → MOME.',
    chain: 'Same place as slot 13.',
    mc8: [
      { bank: 31, key: 'N', note: 'METAL N HARMONY: use 23 instead of 13 for a third.' },
      { bank: 33, key: 'C', note: 'GRUNGE C LEAD.' },
    ],
    unverified: ['How USER 1XF2 behaves with TOGL set to latch (one press = flip and stay) is inferred from the TOGL description; the manual says holding acts like a pseudo expression pedal.'],
  },

  // ───────────── Heavy ─────────────
  {
    id: 'doom',
    slot: PF_EXTRA.doom,
    name: 'DOOM',
    title: 'Doom drone: octave down plus a low fifth, for the heavy guitar',
    uses: ['heavy', 'octave', 'ambient'],
    genres: ['doom', 'experimental'],
    guitars: ['schecter-c7-pro', 'schecter-avenger'],
    setup: {
      dry: FULL,
      s1Level: 'noon',
      s2Level: '9:00',
      shift1: '-1OC',
      shift2: '-P4 (a fourth below = the fifth of the chord, an octave down)',
      exp: { freq: 'OFF', glis: 'OFF', vol: 'BLND' },
      user: 'SHF2 (the low fifth in / out)',
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'VOL = BLND: heel = guitar only, toe = the low voices only (a sub drone). Documented direction.',
    play: 'Let the open low A drone and play slow riffs on the A, D and G strings above it. Single notes and fifths, not full chords.',
    why: 'Root, octave below and a low fifth is a power chord spread downward: huge, and consonant over anything. The octave of the C-7\u2019s low A is 27.5 Hz, which the ACS1 HPF trims to rumble, so the weight comes from the higher strings.',
    tweak: 'SHIFT 1 level first. Do not stack with the POG3 SUB (DOOM B): two octave-downs just turn to mud.',
    chain: 'Pitch Fork+ → Moho doom fuzz → ACS1 DOOM (HPF 35 Hz) → NightSky huge pad. Gate off.',
    mc8: [
      { bank: 34, key: 'A', note: 'DOOM A RIFF (not B SUB RIFF: that adds the POG3 sub too).' },
      { bank: 34, key: 'C', note: 'DOOM C LEAD.' },
    ],
  },
  {
    id: 'swedeath',
    slot: PF_EXTRA.swedeath,
    name: 'SWEDE',
    title: 'Octave-down layer in front of the HM300 for Swedish death heft',
    uses: ['heavy', 'octave'],
    genres: ['swedeath', 'metal'],
    guitars: ['schecter-c7-pro', 'schecter-avenger'],
    setup: {
      dry: FULL,
      s1Level: '10:00',
      s2Level: ZERO,
      shift1: '-1OC',
      shift2: '-M9 (silent: see tweak)',
      exp: EXP_OFF,
      user: 'SHF1 (octave layer in / out)',
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'Not used.',
    play: 'Tremolo-picked riffs, d-beat chords, open-string chugs. Then step on the HM300.',
    why: 'The HM-2 sound is all upper-mid chainsaw; a quiet octave under the dry, distorted along with it by the HM300, adds grind and weight under the buzz without changing the character.',
    tweak: 'SHIFT 1 level first: keep it under the dry or it turns into mush. Tuned-down variant on the Avenger: DRY 0, SHIFT 1 = -M2 at 2:00 (D standard), SHIFT 2 = -M9 (an octave and a whole step down) at 10:00.',
    chain: 'Tuner → Pitch Fork+ (this slot) → HM300 → (Ridge off) → ACS1 SWEDEATH (London, low gain, HPF 75 Hz, gate 7.6).',
    mc8: [{ bank: 31, key: 'M', note: 'METAL M SWEDEATH: step on 25 and the HM300 by hand.' }],
  },
  {
    id: 'grunge-eb',
    slot: PF_EXTRA.grungeEb,
    name: 'EB GRNG',
    title: 'Gretsch grunge: Eb plus a detuned Eb double',
    uses: ['tuning', 'heavy'],
    genres: ['grunge', 'punk'],
    guitars: ['gretsch-g5191'],
    setup: {
      dry: ZERO,
      s1Level: UNITY,
      s2Level: '11:00',
      shift1: '-m2',
      shift2: '-m2 with S2D2 ON (SHIFT 2 detune set to -12c first)',
      exp: EXP_OFF,
      user: 'SHF2 (double in / out)',
      xmod: '1->2 0 · 1<-2 0 · S2D2 ON',
      latch: 'LATC',
    },
    pedal: 'Not used.',
    play: 'Eb grunge riffs and big open chords on the Gretsch, Ridge grunge or Moho fuzz. Mind the hollow body: lower gain and stand off the monitor.',
    why: 'The Gretsch has a floating bridge, so retuning it moves the bridge; this keeps it in standard. The second Eb voice, a few cents off, fattens it like a doubled take.',
    tweak: 'SHIFT 2 level first. For standard pitch on the Gretsch use slot 14 instead.',
    chain: 'Pitch Fork+ → Ridge grunge / Moho fuzz → ACS1 GRUNGE (London). Gate off.',
    mc8: [
      { bank: 33, key: 'A', note: 'GRUNGE A CRUNCH / B FUZZ in an Eb song.' },
      { bank: 33, key: 'M', note: 'GRUNGE M DOUBLE in Eb: this slot replaces 11 + 14.' },
    ],
    unverified: ['Whether S2D2 detune adds above or below a negative interval is not stated; either way it is a slight detune.'],
  },

  // ───────────── Acoustic and bass ─────────────
  {
    id: 'acoustic',
    slot: PF_EXTRA.acoustic,
    name: 'GS 12',
    title: 'GS Mini through the board: octave-up 12-string shimmer',
    uses: ['octave', 'ambient'],
    genres: ['ambient', 'experimental'],
    guitars: ['taylor-gs-mini'],
    setup: {
      dry: FULL,
      s1Level: '9:00',
      s2Level: '9:00',
      shift1: '1OCT',
      shift2: 'D. +5c',
      exp: EXP_OFF,
      user: 'SHF1',
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'Not used.',
    play: 'Fingerpicked open chords and arpeggios. Also: slot 11 to play along with Eb records without detuning the acoustic.',
    why: 'The piezo signal is clean and strong, the easiest kind for a pitch shifter. Lower levels than the electric version because a piezo makes the octave sound brittle.',
    tweak: 'SHIFT 1 level, and roll the GS Mini\u2019s TONE back a little if the octave is harsh.',
    chain: 'Only if the GS Mini goes into the board\u2019s patch bay (its usual route, RC-505 INST 2, skips the board). ACS1 clean or bypassed: the guitar cab can make a piezo boxy.',
    mc8: [
      { bank: 1, key: 'A', note: 'HOME A clean + room.' },
      { bank: 36, key: 'L', note: 'BASS L ACS BYPASS if the cab sounds boxy.' },
    ],
    unverified: ['Pitch Fork+ tracking on a piezo is not covered by EHX: a clean signal should track well, but check by ear.'],
  },
  {
    id: 'bass8',
    slot: PF_EXTRA.bass8,
    name: 'BASS 8',
    title: 'Bass with an octave course (8-string bass sheen)',
    uses: ['octave'],
    genres: ['grunge', 'punk', 'experimental'],
    guitars: ['ibanez-gsrm20', 'schecter-stiletto-extreme-4'],
    setup: {
      dry: FULL,
      s1Level: '10:00',
      s2Level: ZERO,
      shift1: '1OCT',
      shift2: '1OCT (silent: knob at 0)',
      exp: EXP_OFF,
      user: 'SHF1',
      xmod: XMOD_OFF,
      latch: 'LATC',
    },
    pedal: 'Not used.',
    play: 'Root-note lines and simple riffs in the upper half of the neck, into the RC-505 as a bass track. The miKro (passive) is the natural bass for the board.',
    why: 'An octave up of a bass note is in the guitar range, which shifters track much more easily than an octave down; it adds definition the FRFR can reproduce. Octave-down on a bass is not worth it (E1 down an octave is 20 Hz).',
    tweak: 'SHIFT 1 level. For an Eb song on bass, slot 11 works the same as on guitar.',
    chain: 'Bass into the patch bay → tuner → Pitch Fork+ → ACS1 BASS → RC-505 INST 1 (see /bass#main).',
    mc8: [{ bank: 36, key: 'M', note: 'BASS M REAL BASS: the bank says Pitch Fork+ off by default; step on 28 for this.' }],
    unverified: ['EHX gives no low-note tracking range: test the low E/A strings before relying on it.'],
  },
];

/** The saved slots, one per non-shared recipe, in slot order. */
export const PF_SLOTS = PF_RECIPES.filter((r) => !r.shares)
  .map((r) => ({ slot: r.slot, recipe: r.id, name: r.name, core: (Object.values(PITCH_FORK) as number[]).includes(r.slot) }))
  .sort((a, b) => a.slot - b.slot);

export const pfRecipe = (id: string) => PF_RECIPES.find((r) => r.id === id);
export const pfRecipeAt = (slot: number) => PF_RECIPES.find((r) => r.slot === slot && !r.shares);

/** One-line settings for tables (the /genres preset table and the /mc8/build checklist). */
export function pfSummary(r: PfRecipe): string {
  const s = r.setup;
  if (!s) return `Uses slot ${r.slot} as saved.`;
  const exp = Object.entries(s.exp).filter(([, v]) => v !== 'OFF').map(([k, v]) => `${k.toUpperCase()} ${v}`);
  return [
    `DRY ${s.dry}`,
    `SHIFT 1 = ${s.shift1}, knob ${s.s1Level}`,
    `SHIFT 2 = ${s.shift2}, knob ${s.s2Level}`,
    `EXP ${exp.length ? exp.join(', ') + ' (others OFF)' : 'all OFF'}`,
    `USER ${s.user}`,
    s.xmod === XMOD_OFF ? 'X-MOD off' : `X-MOD ${s.xmod}`,
    `LATCH ${s.latch}`,
    'AUX ALL',
  ].join(' · ') + '.';
}

export const pfSettingsHref = (use?: PfUse | null, hash?: string) =>
  `/gear/pitch-fork-plus/settings${use ? `?use=${use}` : ''}${hash ? `#${hash}` : ''}`;

export const filterPf = (use: PfUse | null) => (use ? PF_RECIPES.filter((r) => r.uses.includes(use)) : PF_RECIPES);

/** Notes ref for "my tweaks" on one slot (rig_notes.ref). */
export const pfNoteRef = (slot: number) => `pf:${slot}`;

/** Build a new slot from LIVE and save it (manual: Quick Start, PRESET, SHIFT, X-MOD, LATCH pages). */
export const PF_SAVE_STEPS = [
  'PRESET → turn VALUE counter-clockwise past slot 1 to LIVE → press VALUE to load it. LIVE starts as AUX ALL, SHIFT 1 -1OC, SHIFT 2 +1OC, EXP FREQ BOTH, USER SHF1, X-MOD off, LATC, and the level knobs as they physically sit.',
  'SHIFT 1 → turn VALUE to the interval. For cents: scroll to D., press VALUE, turn to the cents, then press any mode button to leave.',
  'SHIFT 2 → the same.',
  'EXP → turn VALUE to FREQ, GLIS or VOL → press VALUE → pick the setting. Set the two you do not use to OFF.',
  'USER → pick the footswitch job (JUMP, HOLD and AUXO have a sub-menu: press VALUE).',
  'X-MOD → press VALUE for 1->2, 1<-2 and S2D2 (only the recipes that say so turn these on).',
  'LATCH → LATC, or MOME → press VALUE for RISE, FALL, LINK and DEST.',
  'AUX → leave on ALL: any other choice moves voices off MAIN, and only MAIN is wired.',
  'Set DRY, SHIFT 1 and SHIFT 2 knobs.',
  'PRESET → turn VALUE to the slot (no dot in the lower right = empty) → hold VALUE about 2 s. The PRESET button blinks, then stays lit: saved.',
];

export const PF_TWEAK_STEPS = [
  'Load the slot (PRESET → VALUE → press). Change what you want; the PRESET button blinks while the preset differs from what is stored.',
  'PRESET (do not turn VALUE: it already shows this slot) → hold VALUE about 2 s until the PRESET button stays lit.',
  'Copy a slot: load it, change it, then PRESET → turn VALUE to another empty slot → hold VALUE. The original stays as it was.',
  'Write what you ended up with in "My tweaks" under the recipe, so the page stays the record.',
];

/** Manual facts the page shows in "How the pedal works" (paraphrased, not quoted). */
export const PF_FACTS: { title: string; items: string[] }[] = [
  {
    title: 'Presets',
    items: [
      '100 slots. 1–10 hold the factory presets (restore them by powering up with PRESET held; 11–100 are not touched). 11–100 start empty.',
      'Recall: PRESET, turn VALUE (the number blinks until loaded), press VALUE. A dot in the lower right = a stored slot.',
      'LIVE sits before slot 1: a scratch template that resets at power-up. Its level knobs are wherever the knobs physically are.',
      'Other ways to recall: USER = JUMP (chains or loops of presets, one footswitch press per step) or an EXT 3-button foot controller (scroll and load; it cannot save). No MIDI.',
    ],
  },
  {
    title: 'Intervals and voices',
    items: [
      'Two independent shift voices plus the dry, each with its own level knob (DRY, SHIFT 1, SHIFT 2). There is no separate blend or mix knob.',
      'Each voice: semitone steps up or down to 3 octaves (m2 … 3OCT, negative values below the root), or D. = detune by 1–99 cents up or down.',
      'X-MOD: 1->2 and 1<-2 cross-modulation (0–100, ring-mod / FM sounds) and S2D2, which adds SHIFT 2\u2019s detune to its interval.',
      'Intervals are fixed, not key-aware: every note gets the same shift.',
    ],
  },
  {
    title: 'Footswitches',
    items: [
      'BYPASS: LATC toggles effect / buffered bypass. MOME = momentary: hold to glide to the shift at the RISE rate, release to glide back at the FALL rate and bypass (4 ms–8 s each, LINK = one rate for both, DEST = which voice glides).',
      'USER (its own LED): AUXO (AUX on/off), SHF1 or SHF2 (voice on/off), JUMP (load a preset), HOLD (freeze a momentary glide), or BLND / 1XF2 / 1X2D / D1X2 / 1XS2 as a footswitch crossfade (TOGL picks momentary or latch; speed from the MOME RISE/FALL; BYPASS is forced to latch).',
      'A USER job that controls pitch or volume disables that EXP function, and USER 1XS2 beats EXP 1XS2.',
    ],
  },
  {
    title: 'Expression (EX-P #2)',
    items: [
      'TRS, 10k linear ideal, wiper on TIP, toe on RING (EX-P #2 on "M-Audio"), or 0–5 V CV on tip–sleeve.',
      'Three sub-menus: FREQ (bend SHF1, SHF2, BOTH, or 1XS2 cross-shift), GLIS (momentary RISE, FALL or BOTH times), VOL (SHF1, SHF2, BOTH, DRY, D+S1, D+S2, ALL, BLND, 1XF2, 1X2D, D1X2).',
      'There is no heel/toe programming: the pedal sweeps between fixed ends. Stated directions: BLND heel = dry, toe = both shifts; 1XS2 heel = SHIFT 1, toe = SHIFT 2. The rest is not stated.',
      'The EXP routing is part of each preset (the factory presets each store their own), so every slot can use the pedal differently.',
    ],
  },
  {
    title: 'Bypass, outputs, tracking',
    items: [
      'Buffered bypass. The manual says nothing about tails (and a pitch shifter has none to speak of); in MOME the LED stays lit until the fall glide ends.',
      'MAIN and AUX outputs; AUX routing (IN, DRY, D+S2, D||S2, SHF2, ALL) moves voices off MAIN except ALL. The rig uses MAIN only, so AUX stays ALL.',
      'The manual calls it polyphonic but gives no tracking advice, low-note range or latency figure. Usual practice: clean signal in (it sits before every drive), guitar volume up, and test low or fast parts.',
    ],
  },
];

/** What the manual does not say: shown on the page and in the report. */
export const PF_UNCERTAIN = [
  'Whether the DRY / SHIFT 1 / SHIFT 2 knob levels are stored per preset. The PRESET LED "altered" rule suggests yes; check once after saving slot 11 (turn a knob, reload, see if it snaps back to the stored sound).',
  'Unity level on the knobs: 2:00 is a guess. Match by ear against bypass.',
  'FREQ SHF1 / SHF2 / BOTH, GLIS and most VOL heel/toe directions (only BLND and 1XS2 are stated). That is why the bend slots use 1XS2 and the blends use BLND.',
  'Whether FREQ, GLIS and VOL can all be active at once in one preset. The menus are separate; the recipes keep the unused ones OFF to be safe.',
  'Power-up state (which preset, bypassed or engaged), latency and low-note tracking range.',
  'USER = TOGL latch behaviour with 1XF2 (slot 23) is inferred from one line in the manual.',
];
