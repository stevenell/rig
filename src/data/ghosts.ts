/**
 * Kinotone Ghosts (firmware v1.0): official specs, MIDI CC chart, boot-up
 * setup menus, knob layers, and the five table + visitor setups.
 *
 * Official sources:
 * - User guide: https://kinotoneaudio.com/ghosts-manual/
 * - Product & tech specs: https://kinotoneaudio.com/products/ghosts/
 */
import type { CC, Source } from './gear.ts';

export const GHOSTS_ID = 'ghosts';
/** Isolated KeyStep → CME Thru5 WC channel (separate from MC8's DIN/Omniport buses because KeyStep MIDI Thru = Off). */
export const GHOSTS_SYNTH_CHANNEL = 14;

export const GHOSTS_SOURCES: Source[] = [
  { label: 'Kinotone Ghosts User Guide (Firmware v1.0)', url: 'https://kinotoneaudio.com/ghosts-manual/' },
  { label: 'Kinotone Ghosts Product & Tech Specs', url: 'https://kinotoneaudio.com/products/ghosts/' },
];

export const GHOSTS_CC_CHART: CC[] = [
  { cc: 'Note', param: '6-voice MIDI notes + velocity', values: 'Retunes resonators (MIDI Takeover) and excites via Pluck/Strike, Air, Vocoder, or Vocoder Hold' },
  { cc: 'PC 1–32', param: 'Load preset 1–32', values: 'PC 0 and > 32 ignored · slots 1–6 also on front panel (slot 1 INIT is read-only)' },
  { cc: 14, param: 'Mix', values: '0 dry · 127 100% wet' },
  { cc: 15, param: 'Volume (white layer)', values: '0 mute · ~64 unity · 127 +12 dB boost' },
  { cc: 16, param: 'Root', values: '0–127 (±1 octave in semitones; 61–66 = middle C)' },
  {
    cc: 17,
    param: 'Chord',
    values: '0 oct · 2–8 5th · 10–18 sus4 · 20–28 m · 30–39 m7 · 42–58 m9 · 61–82 m11 · 84–93 6/9 · 95–104 M9 · 105–114 M7 · 115–124 M · 126–127 user',
  },
  { cc: 18, param: 'Tone', values: '0–63 low-pass damping · 64–127 high-pass damping' },
  { cc: 19, param: 'Decay', values: '0 bypasses resonators (Touch + Reverb only!) · 127 infinite drone' },
  { cc: 20, param: 'Touch 1', values: 'Endless Loop speed/dir · Rhythm Gen tempo · Shepard pitch · Terrazzo rate' },
  { cc: 21, param: 'Touch 2', values: 'Endless Loop level · Rhythm Gen beat pattern · Shepard feedback · Terrazzo feedback' },
  { cc: 22, param: 'Position (white layer)', values: '0–127 stereo comb / excitation point along string, tube, or bar' },
  { cc: 23, param: 'Voicing (white layer)', values: '0–127 octave spread across the 6 voices' },
  { cc: 24, param: 'Reverb Mix & Placement (white)', values: '0–63 pre-resonator reverb · ~64 off · 65–127 post-resonator reverb' },
  { cc: 25, param: 'Time — Reverb Decay (white)', values: '0 short room · 127 infinite freeze' },
  { cc: 26, param: 'Touch Placement (white)', values: '0–63 pre-resonator (excites strings) · ~64 off · 65–127 post-resonator (processes output)' },
  { cc: 27, param: 'Touch 3 (white)', values: 'Endless Loop filter · Rhythm Gen swing/decay · Shepard mod · Terrazzo pitch/size' },
  { cc: 28, param: 'Limiter Threshold (hidden pink)', values: '0 heavy squash/sustain · 127 transparent safety ceiling' },
  { cc: 29, param: 'Contact Mic Level (hidden pink)', values: '0–127 gain for tapping/strumming the enclosure' },
  { cc: 30, param: 'Input Filter (hidden pink)', values: '0–63 high-pass (cuts mud) · 64 flat · 65–127 low-pass (tames transients)' },
  {
    cc: 31,
    param: 'MIDI Exciter Type (hidden pink)',
    values: '0–31 Pluck/Strike · 32–63 Air (bow/organ) · 64–95 Vocoder (gated audio) · 96–127 Vocoder Hold (latched)',
  },
  {
    cc: 32,
    param: 'Touch Mode',
    values: '0–31 Endless Loop · 32–63 Rhythm Generator · 64–95 Shepard Shifter · 96–127 Terrazzo',
  },
  { cc: 33, param: 'Physical Model', values: '0–42 Strings (green) · 43–85 Tubes (blue) · 86–127 Bars (pink)' },
  { cc: 34, param: 'Contact Mic On / Off', values: '0–64 Off · 65–127 On' },
  { cc: 51, param: 'MIDI Clock Listen', values: '0 Ignore clock · 1–127 Listen to clock' },
  { cc: 52, param: 'MIDI Transport Listen', values: '0 Ignore Start/Stop · 1–127 Listen (starts/stops Rhythm Generator)' },
  { cc: 60, param: 'Clear Endless Loop', values: '65–127 clears both loop tracks' },
  { cc: 80, param: 'Touch Footswitch', values: '127 advances Endless Loop state · 0–64 Off / 65–127 On in other Touch modes' },
  { cc: 81, param: 'Bypass Footswitch', values: '0–64 Bypassed · 65–127 Engaged' },
];

export interface BootMenu {
  id: string;
  title: string;
  holdAtPower: string;
  recommended: string;
  why: string;
  options: { leds: string; label: string; pick?: boolean }[];
}

export const GHOSTS_BOOT_MENUS: BootMenu[] = [
  {
    id: 'io-level',
    title: '1. Audio Mixing & Input Level',
    holdAtPower: 'Hold TOUCH footswitch while plugging in 9 V power → tap LAYER button to cycle 1–6 → tap TOUCH to save (BYPASS cancels).',
    recommended: 'Option 2: Mono In / Stereo Out — Instrument Level (middle MIC LED lit, green group)',
    why: 'Turns the mono Volca Mix SEND (or a mono guitar / drum cable — or nothing plugged in at all!) into full 6-voice stereo out on the 1/4" TRS output jack, while keeping the −10 dB safety ceiling on the contact mic, drum machine, and limiter for visitors and kids. Switch to Option 4 (Stereo In / Stereo Out — Line Level) only when patching stereo Alesis MAIN L/R through Ghosts with a TRS insert splitter.',
    options: [
      { leds: '1 · left MODEL green', label: 'Stereo In / Stereo Out — Instrument Level (−10 dB safety trim)' },
      { leds: '2 · middle MIC green', label: 'Mono In / Stereo Out — Instrument Level (Table default!)', pick: true },
      { leds: '3 · right LAYER green', label: 'Mono In / Mono Out — Instrument Level (factory default)' },
      { leds: '4 · left MODEL blue', label: 'Stereo In / Stereo Out — Line Level (+12 dBu full headroom)' },
      { leds: '5 · middle MIC blue', label: 'Mono In / Stereo Out — Line Level' },
      { leds: '6 · right LAYER blue', label: 'Mono In / Mono Out — Line Level' },
    ],
  },
  {
    id: 'bypass',
    title: '2. Bypass & Trails Mode',
    holdAtPower: 'Hold BYPASS footswitch while plugging in 9 V power → tap LAYER button to cycle 1–3 → tap TOUCH to save.',
    recommended: 'Option 3: Buffered Bypass with Trails (right LAYER LED lit)',
    why: 'Analog bypass is automatically disabled whenever Mono In / Stereo Out is active anyway, and Trails lets plucked resonator chords, Endless Loops, and Rhythm Generator beats ring out naturally when bypassed.',
    options: [
      { leds: '1 · left MODEL', label: 'True / Analog Bypass (disabled automatically in Mono → Stereo)' },
      { leds: '2 · middle MIC', label: 'Buffered Bypass (mutes tails immediately)' },
      { leds: '3 · right LAYER', label: 'Buffered Bypass with Trails (Recommended)', pick: true },
    ],
  },
  {
    id: 'midi-ch',
    title: `3. MIDI Channel (${GHOSTS_SYNTH_CHANNEL} on the Synth Desk)`,
    holdAtPower:
      'Unplug anything from CV / EXP first! Hold BOTH footswitches (BYPASS + TOUCH) while plugging in 9 V power → tap LAYER to step through channels 1–15 → tap TOUCH to save.',
    recommended: `Channel ${GHOSTS_SYNTH_CHANNEL}: white LED group, middle MIC LED lit`,
    why: `Puts Ghosts right after Volca Keys (11), Volca Bass (12), and Volca Drum (13) when changing the KeyStep 37 Output Channel (Shift + Stop, turn encoder to ${GHOSTS_SYNTH_CHANNEL}). Because the KeyStep has MIDI Thru = Off, CME Thru5 THRU 4 never sees MC8 pedal traffic.`,
    options: [
      { leds: 'Green (MODEL · MIC · LAYER)', label: 'Channels 1 · 2 · 3 (ships on channel 1)' },
      { leds: 'Blue (MODEL · MIC · LAYER)', label: 'Channels 4 · 5 · 6' },
      { leds: 'Pink (MODEL · MIC · LAYER)', label: 'Channels 7 · 8 · 9' },
      { leds: 'Red (MODEL · MIC · LAYER)', label: 'Channels 10 · 11 · 12 (ch 10 matches Alesis drum pads if moved to the kit)' },
      { leds: 'White (MODEL · MIC · LAYER)', label: 'Channels 13 · 14 (middle MIC white = Table default!) · 15', pick: true },
    ],
  },
];

export interface KnobRow {
  pos: string;
  green: string;
  white: string;
  pink: string;
}

export const GHOSTS_KNOBS: KnobRow[] = [
  {
    pos: 'Top-left',
    green: 'MIX (dry → 100% wet)',
    white: 'VOLUME (mute → +12 dB; noon ≈ unity)',
    pink: 'INPUT FILTER (CCW high-pass cuts mud · CW low-pass tames clicks)',
  },
  {
    pos: 'Top-mid',
    green: 'ROOT (semitones ±1 oct; noon = C)',
    white: 'POSITION (comb / pluck point + stereo spread)',
    pink: 'LIMITER THRESHOLD (CCW squash/sustain · CW clean ceiling)',
  },
  {
    pos: 'Top-right',
    green: 'CHORD (oct, 5th, sus4, m, m7, m9, m11, 6/9, M9, M7, M, user)',
    white: 'VOICING (6-voice octave inversions)',
    pink: 'CONTACT MIC LEVEL (sensitivity of oval strum ridges)',
  },
  {
    pos: 'Bottom-left',
    green: 'TONE (CCW warm LP · CW airy HP)',
    white: 'REVERB (CCW pre-resonator · noon off · CW post-resonator)',
    pink: 'MIDI EXCITER (7–10 Pluck/Strike · 10–12 Air · 12–2 Vocoder · 2–5 Vocoder Hold)',
  },
  {
    pos: 'Bottom-mid',
    green: 'DECAY (full CCW bypasses resonators! · full CW infinite)',
    white: 'TIME (reverb tail length; full CW freeze)',
    pink: '—',
  },
  {
    pos: 'Bottom-right (×2)',
    green: 'TOUCH 1 & TOUCH 2 (active Touch Mode params)',
    white: 'TOUCH PRE/POST (left) & TOUCH 3 (right)',
    pink: '—',
  },
];

export interface VisitorRole {
  id: string;
  who: string;
  title: string;
  where: string;
  wiring: string[];
  knobs: string[];
  tip: string;
}

export const GHOSTS_ROLES: VisitorRole[] = [
  {
    id: 'table-home',
    who: 'Solo / Synth Desk Default',
    title: 'Home Base: Volca FX Loop + 4th Polyphonic Acoustic Synth',
    where: 'Front-left slot of the Volca rack on the FlexiSpot EN1 desk, right beside the Volca Mix and behind the RC-505.',
    wiring: [
      'Power: dedicated 9 V DC center-negative adapter (≥ 220 mA) on Strip B AC 6.',
      'MIDI: CME Thru5 WC THRU 4 → 5-pin DIN to 1/4" TRS (Type A) cable → Ghosts MIDI jack (channel 14).',
      'Audio send: Volca Mix SEND OUT (3.5 mm mono) → 3.5 mm TS to 1/4" TS cable → Ghosts IN.',
      'Audio return: Ghosts OUT (1/4" TRS stereo, Boot Option 2 Mono→Stereo) → 1/4" TRS to 3.5 mm TRS stereo cable → Volca Mix AUX IN (feeds RC-505 INST 2 L/R in stereo).',
    ],
    knobs: [
      'As a 4th synth from KeyStep: turn all three Volca Mix SEND knobs down, set KeyStep Output Channel = 14 (Shift + Stop → encoder), Ghosts MIX = 100% (full CW), hidden pink EXCITER = Pluck/Strike (harp/marimba) or Air (cello/flute/organ).',
      'As a resonator/reverb send for Volcas: raise SEND on Keys, Bass, or Drum; set MIX = 100% wet (since Volca Mix faders already carry the dry synths!).',
      'Vocoder Hold trick: turn up Volca Drum SEND, set hidden pink EXCITER = Vocoder Hold (full CW), and hold chords on KeyStep ch 14 — every Drum hit rings your exact keyboard chord!',
    ],
    tip: 'Volca Mix AUX IN has no level knob of its own — use Ghosts’ white-layer VOLUME knob (tap LAYER, top-left knob around 11:00–12:00) to balance it against the Volcas.',
  },
  {
    id: 'kid-kalimba',
    who: 'Kids or Curious Guests',
    title: 'Tactile Contact-Mic Harp / Kalimba (Zero Wrong Notes)',
    where: 'Right on the front edge of the desk, or lift Ghosts + its 9 V adapter to the couch / floor with headphones or the Tribit speaker.',
    wiring: [
      'Leave Ghosts OUT feeding Volca Mix AUX IN (so the room speakers play it), or unplug MIDI + audio In and run Ghosts OUT → Tribit AUX IN.',
      'Nothing needed in Ghosts IN or MIDI.',
    ],
    knobs: [
      'Tap MODEL: green (Strings = harp/dulcimer) or pink (Bars = kalimba/marimba).',
      'Tap MIC button ON (lit). Adjust sensitivity on hidden pink top-right knob if needed.',
      'Green layer: MIX = full CW (100% wet), ROOT = any cozy key, CHORD = M9 or 6/9, DECAY = 1:30–2:30, TONE = 11:00.',
      'Optional rhythm accompaniment: hold LAYER + tap TOUCH to pick blue (Rhythm Generator), tap TOUCH footswitch ON, white TOUCH PRE/POST left of noon (pre-resonator) so an internal 808 beat plucks the chord alongside their strumming!',
    ],
    tip: 'Keep Boot Option 2 (Instrument Level) active: it engages a −10 dB pad + brick-wall output limiter so enthusiastic finger drumming on the aluminum case never clips the Kali monitors.',
  },
  {
    id: 'keystep-visitor',
    who: 'Friend Who Doesn’t Play Keys',
    title: 'Scale-Locked KeyStep Acoustic Jam (While You Play Guitar)',
    where: 'Stays in its home slot on the synth desk; your visitor stands or sits at the KeyStep 37 mk2.',
    wiring: [
      'Standard desk wiring — no cables moved! Turn all three Volca Mix SEND knobs fully down so Ghosts acts purely as a standalone 6-voice instrument.',
    ],
    knobs: [
      'KeyStep 37 mk2: hold Shift + press Chord/Scale → pick Global Scale (Harmonic Minor, Natural Minor, or Pentatonic) and Global Root matching your guitar key (e.g., B Harmonic Minor).',
      'KeyStep Output Channel: Shift + Stop → turn encoder to 14.',
      'Ghosts hidden pink layer (hold LAYER + tap MIC): bottom-left EXCITER = 8:00 (Pluck/Strike for harp/glockenspiel) or 11:00 (Air for bowed cello/pipe organ).',
      'Ghosts green layer: MIX = full CW, MODEL = Strings (green), Tubes (blue), or Bars (pink), DECAY = 1:00, white REVERB = 2:00 (post-resonator hall).',
    ],
    tip: 'Once Ghosts receives a MIDI note it enters MIDI Takeover Mode (ROOT, CHORD, and VOICING knobs go to sleep so the keyboard controls all 6 pitches). Twist ROOT slightly whenever you want front-panel chord mode back!',
  },
  {
    id: 'alesis-drums',
    who: 'Visitor on the Alesis Mesh Kit',
    title: 'In-Key Tuned Handpan / 8-Pad Marimba Duet',
    where: 'Unplug Ghosts + its 9 V adapter from Strip B AC 6 and set it by the Alesis Command X Mesh module + Mackie Mix5 shelf.',
    wiring: [
      'Route A (Audio Resonator — fastest): Alesis MAIN L/MONO (1/4" TS) → Ghosts IN; Ghosts OUT (1/4" TRS stereo → 2× 1/4" TS splitter) → Mackie Mix5 LINE IN 4/5 L & R.',
      'Route B (True 8-Pad Xylophone via MIDI): Alesis 5-pin MIDI OUT → DIN-to-1/4" TRS cable → Ghosts MIDI IN (set Ghosts to red MODEL LED = channel 10); Ghosts stereo OUT → Mix5 LINE IN 4/5.',
    ],
    knobs: [
      'For Route A (Audio): MODEL = Bars (pink) or Tubes (blue), ROOT + CHORD = your guitar song key (e.g., B minor or m9), MIX = 2:00–4:00, DECAY = 11:30.',
      'For Route B (MIDI pads): hidden pink EXCITER = Pluck/Strike (8:00), MODEL = Bars (pink), MIX = full CW — each mesh pad physically strikes its own pitched marimba bar with real stick velocity!',
    ],
    tip: 'Remember: the Alesis power brick is center-POSITIVE, while Ghosts is 9 V center-NEGATIVE. Always carry Ghosts’ own labeled 9 V pedal adapter with it (Ghosts has reverse-polarity protection, so it won’t fry, it just won’t power on).',
  },
  {
    id: 'guitar-tanpura',
    who: 'Solo Guitar Scale Practice (e.g., B Harmonic Minor)',
    title: 'Sympathetic String Bed That Blooms Only When You Play In-Key',
    where: 'Patch temporarily after guitar wireless / tuner (mono in) or between NightSky / LVX and RC-505 INST 1.',
    wiring: [
      'Quickest patch: unplug MOD 2 B (left) at NightSky L IN → plug into Ghosts IN, and run Ghosts OUT into NightSky L/R IN (or straight into RC-505 INST 1).',
    ],
    knobs: [
      'MODEL = Strings (green).',
      'ROOT = your target key (for B: turn ROOT to 4:30, one semitone below max C, or tap a single B note on MIDI then switch EXCITER to Vocoder).',
      'CHORD = 5th (root + fifth + octaves — works cleanly for Harmonic Minor, Natural Minor, Dorian, and Phrygian without third clashes!) or m (root + minor 3rd + 5th).',
      'Hidden pink INPUT FILTER (top-left) = 10:30 (gentle high-pass so low palm-mutes stay tight while upper melody notes make the strings sing).',
      'MIX = 10:30–11:30, DECAY = 1:30, white REVERB = 1:30.',
    ],
    tip: 'With CHORD on 5th in B (B + F#), the raised 7th (A#) and flat 6th (G) of B Harmonic Minor create exotic tension over the sympathetic fifth drone without fighting a chord third.',
  },
];

export const GHOSTS_SHORTCUTS: { action: string; how: string }[] = [
  { action: 'Switch physical model (Strings / Tubes / Bars)', how: 'Tap MODEL button (green = Strings · blue = Tubes · pink = Bars).' },
  { action: 'Toggle built-in contact mic', how: 'Tap MIC button (lit = active).' },
  { action: 'Toggle Black vs White knob layer', how: 'Tap LAYER button (green LEDs = Black primary · white LEDs = White secondary).' },
  { action: 'Open Hidden Pink layer (Filter, Limiter, Mic Gain, Exciter)', how: 'Hold LAYER + tap MIC (LEDs turn pink; tap LAYER to exit).' },
  { action: 'Change Touch Mode (Loop / Drums / Shepard / Terrazzo)', how: 'Hold LAYER + tap TOUCH footswitch (green = Endless Loop · blue = Rhythm Gen · pink = Shepard · white = Terrazzo).' },
  { action: 'Load / save onboard presets 1–6', how: 'Hold LAYER for 3 s → tap LAYER to pick 1–3 (red) or 4–6 (blue) → tap TOUCH to load, or double-tap BYPASS to save (slot 1 INIT is read-only).' },
  { action: 'Save a custom 6-note User Chord', how: 'Turn CHORD full CW (user), hold up to 6 notes on KeyStep ch 14, then hold LAYER + press MODEL until LEDs blink green.' },
  { action: 'Exit MIDI Takeover back to ROOT / CHORD knobs', how: 'Twist the ROOT knob (wakes front-panel tuning back up after MIDI notes took over).' },
];
