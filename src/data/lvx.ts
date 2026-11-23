/**
 * Meris LVX: the rig's starting preset map, the recipes to build each slot,
 * and the prEDITOR workflow. mc8.ts recalls these slots by PC (PC n = preset n;
 * PC 0 is BYPASS, not a preset), and /gear/lvx/presets renders this file.
 *
 * Recipes come from the LVX manual v1.5.1 (parameter names as TEXT VIEW shows
 * them). Values are starting points to tune by ear; anything the manual does not
 * state is in `unverified`.
 */

/** LVX preset numbers the plan recalls (PC = preset number). Slots 82–96: past the 81 factory presets, so no factory sound is overwritten. */
export const LVX = {
  home: 82,
  lead: 83,
  tape: 84,
  pingPong: 85,
  trem: 86,
  pan: 87,
  wideTape: 88,
  glitch: 89,
  reverse: 90,
  looper: 91,
  swell: 92,
  shimmer: 93,
  crush: 94,
  slap: 95,
  doom: 96,
} as const;
export type LvxRole = keyof typeof LVX;

export interface LvxStep {
  /** TEXT VIEW page (category) to turn C3 to. */
  page: string;
  set: string;
}

export interface LvxSlot {
  role: LvxRole;
  slot: number;
  /** Preset name to save (the LVX name field; kept short so it reads on the MC8 too). */
  name: string;
  job: string;
  /** Where to start: a factory preset (copy it to the slot first) or BLANK. */
  source: { factory?: number; factoryName?: string; note: string };
  recipe: LvxStep[];
  clock: string;
  exp: string;
  /** MC8 buttons that recall the slot: bank + key. */
  mc8: { bank: number; key: string }[];
  unverified?: string[];
}

const CLOCK = 'MIDI CLOCK = USE GLOBAL (global LISTEN): follows the MC8 clock; Time is then the quarter note and the divisions set the echoes.';
const EXP_MIX = 'EXP A = MIX, Min 50%, Max 150% (heel = half the saved mix, toe = 1.5×). EX-P #1 sends it as CC4 in bank 29.';

export const LVX_SLOTS: LvxSlot[] = [
  {
    role: 'home',
    slot: LVX.home,
    name: 'HOME DLY',
    job: 'Light stereo echo under clean parts: a dotted eighth on the left, a quarter on the right, so the repeats sit wide without washing out.',
    source: { note: 'BLANK preset (any empty slot shows BLANK) → Save As 82.' },
    recipe: [
      { page: 'DELAY', set: 'STRUCTURE Standard · TYPE BBD · L DIV dotted 1/8 · R DIV 1/4 · FEEDBACK 25% · CROSSFEED 0 · MOD 15% · DAMPING 30%' },
      { page: 'MIX (knob)', set: 'MIX 20–25% (dry stays at unity through the analog mix)' },
      { page: 'FILTER', set: 'TYPE Ladder · LOCATION FDBK · FREQ ~4 kHz (each repeat a little darker)' },
    ],
    clock: CLOCK,
    exp: EXP_MIX,
    mc8: [
      { bank: 29, key: 'D' },
      { bank: 31, key: 'D' },
      { bank: 32, key: 'D' },
      { bank: 33, key: 'D' },
      { bank: 35, key: 'D' },
    ],
  },
  {
    role: 'lead',
    slot: LVX.lead,
    name: 'LEAD DLY',
    job: 'Solo delay: quarter left, dotted eighth right, a little crossfeed so the two lines trade. Darker repeats keep fast runs clear.',
    source: { note: 'BLANK → Save As 83 (or copy 82 HOME DLY and change the lines below).' },
    recipe: [
      { page: 'DELAY', set: 'STRUCTURE Standard · TYPE Digital · L DIV 1/4 · R DIV dotted 1/8 · FEEDBACK 35% · CROSSFEED 20% · MOD 10% · DAMPING 45%' },
      { page: 'MIX (knob)', set: 'MIX 25–30%' },
      { page: 'DYNAMICS', set: 'TYPE Compressor · LOCATION FDBK · gentle (ducks nothing, evens the repeats)' },
    ],
    clock: CLOCK,
    exp: 'EXP A = FEEDBACK 60–140%: rock forward on held notes for longer trails.',
    mc8: [
      { bank: 1, key: 'C' },
      { bank: 31, key: 'C' },
      { bank: 31, key: 'N' },
      { bank: 32, key: 'C' },
      { bank: 32, key: 'F' },
      { bank: 32, key: 'M' },
      { bank: 33, key: 'C' },
    ],
  },
  {
    role: 'tape',
    slot: LVX.tape,
    name: 'TAPE ECHO',
    job: 'Warm, wobbly tape echo for the ambient scene: magnetic delay with cassette wear, both sides on dotted eighths.',
    source: { factory: 28, factoryName: 'TAPE_BOOST', note: 'Factory 28 TAPE_BOOST (stereo tape) → Save As 84, then adjust.' },
    recipe: [
      { page: 'DELAY', set: 'TYPE Magnetic · STRUCTURE Standard · L DIV dotted 1/8 · R DIV dotted 1/8 · FEEDBACK 40% · MOD 35% (wow/flutter) · DAMPING 50%' },
      { page: 'MODULATE', set: 'TYPE Cassette · LOCATION FDBK · SLIP 20% · CRINKLE 15% · STATIC 5% · MIX 50%' },
      { page: 'PREAMP', set: 'TYPE Tube · LOCATION PRE · GAIN to taste (Meris pairs Tube with Magnetic)' },
      { page: 'MIX (knob)', set: 'MIX 30%' },
    ],
    clock: CLOCK,
    exp: 'EXP A = FEEDBACK 70–160%: toe for self-oscillation swells (back off before it runs away).',
    mc8: [{ bank: 1, key: 'F' }],
  },
  {
    role: 'pingPong',
    slot: LVX.pingPong,
    name: 'PING PONG',
    job: 'Echoes that bounce left, right, left. Option A (simplest): Standard with the right line half a step later and crossfeed up. Option B (exact): MultiTap with the taps panned alternately.',
    source: { factory: 18, factoryName: 'CASSETTE_PONG', note: 'Factory 18 CASSETTE_PONG → Save As 85. If it already bounces the way you like, keep it and only set the clock line.' },
    recipe: [
      { page: 'DELAY (option A)', set: 'STRUCTURE Standard · TYPE Digital · L DIV 1/4 · R DIV 1/8 · FEEDBACK 35% · CROSSFEED 60–100% (the lines feed each other, so repeats alternate)' },
      { page: 'DELAY (option B)', set: 'STRUCTURE MultiTap · taps 1–4 = left side, 5–8 = right side · TAP 1 = 1/4, PAN hard L · TAP 5 = 2/4, PAN hard R · TAP 2 = 3/4, PAN hard L · TAP 6 = 4/4, PAN hard R · LEVELS falling 100/80/60/40% · FEEDBACK low (taps do the repeats)' },
      { page: 'MIX (knob)', set: 'MIX 30%' },
    ],
    clock: CLOCK,
    exp: 'EXP A = CROSSFEED 0–100%: heel = two separate lines, toe = full ping-pong.',
    mc8: [{ bank: 29, key: 'A' }],
    unverified: [
      'Tap units in MultiTap (note values vs % of Time) and the Pan scale: the manual only lists "Tap 1-8, Level 1-8, Pan 1-8".',
      'How far CASSETTE_PONG already is from this; it is the factory ping-pong, so start there.',
    ],
  },
  {
    role: 'trem',
    slot: LVX.trem,
    name: 'STEREO TREM',
    job: 'Tremolo on the whole guitar (dry included), with a little delay. The Volume Pedal element in PRE + DRY, moved by LFO A.',
    source: { factory: 61, factoryName: 'TAP_TREM', note: 'Listen to factory 61 TAP_TREM first (ring mod at a low frequency). For a classic trem, build this one from BLANK → Save As 86.' },
    recipe: [
      { page: 'PREAMP', set: 'TYPE Volume Pedal · LOCATION PRE + DRY · LEVEL 100% · BALANCE 0 (centre)' },
      { page: 'MODIFIERS · LFO A', set: 'ASSIGN PREAMP-LEVEL · SHAPE Sine (Square = choppy) · NOTE DIV 1/8 · MIN 20% · MAX 100%' },
      { page: 'DELAY', set: 'STRUCTURE Standard · TYPE BBD · L/R DIV 1/4 · FEEDBACK 15%' },
      { page: 'MIX (knob)', set: 'MIX 10–15% (or 0 for trem only)' },
    ],
    clock: CLOCK + ' LFO A on a note division keeps the trem in time.',
    exp: 'EXP A = LFO A MIN 0–100% (or Speed): heel = deep trem, toe = none. Assign in EXP PEDAL; unverified that a modifier Min is an EXP target.',
    mc8: [{ bank: 29, key: 'B' }],
    unverified: [
      'An element in PRE + DRY turns off the analog mix (manual note 1): the dry then runs through the digital path. Expected and fine, but listen for any change in the dry tone.',
      'LFO A assign name on the screen ("PRMP-LEVEL" style shorthand): the manual shows the pattern Category-Parameter, e.g. FLTR-FREQUENCY, PTCH-PITCH L.',
    ],
  },
  {
    role: 'pan',
    slot: LVX.pan,
    name: 'AUTO PAN',
    job: 'The guitar sweeps left to right and back. Same Volume Pedal element, but LFO A moves BALANCE (Meris suggests exactly this in the manual).',
    source: { factory: 23, factoryName: 'ROTO_PAN', note: 'Audition factory 23 ROTO_PAN (panned MultiTap taps, swirly). For a plain auto-pan, copy 86 STEREO TREM → Save As 87 and change LFO A.' },
    recipe: [
      { page: 'PREAMP', set: 'TYPE Volume Pedal · LOCATION PRE + DRY · LEVEL 100% · BALANCE 100% (fully left: the LFO swings from here)' },
      { page: 'MODIFIERS · LFO A', set: 'ASSIGN PREAMP-BALANCE · SHAPE Sine · NOTE DIV 1/2 (slow) or 1/4 · MIN 0% (= fully right) · MAX 100% (= fully left)' },
      { page: 'DELAY', set: 'STRUCTURE Standard · L DIV 1/4 · R DIV dotted 1/8 · FEEDBACK 20%' },
      { page: 'MIX (knob)', set: 'MIX 15%' },
    ],
    clock: CLOCK,
    exp: 'EXP A = LFO A MAX 50–100%: heel narrows the sweep toward the centre.',
    mc8: [{ bank: 29, key: 'C' }],
    unverified: ['BALANCE: the manual says −100% = fully right, 100% = fully left; Min/Max are % of the saved value, so 0% is taken as −100% (full right). Check by ear on headphones.'],
  },
  {
    role: 'wideTape',
    slot: LVX.wideTape,
    name: 'WIDE TAPE',
    job: 'Big stereo multi-head tape: different divisions left and right, the room-filler for slow chords.',
    source: { factory: 31, factoryName: '4_READ_HEADS', note: 'Factory 31 4_READ_HEADS → Save As 88 (55 TAPE_SPOOLS and 07 RACK_REELS are the alternatives).' },
    recipe: [
      { page: 'DELAY', set: 'TYPE Magnetic · keep the factory structure · L DIV 1/4 · R DIV dotted 1/4 · FEEDBACK 45% · CROSSFEED 30% · MOD 30%' },
      { page: 'DYNAMICS', set: 'TYPE Diffusion · LOCATION FDBK · DENSITY 30% (each repeat softer)' },
      { page: 'MIX (knob)', set: 'MIX 35%' },
    ],
    clock: CLOCK,
    exp: EXP_MIX,
    mc8: [{ bank: 29, key: 'E' }],
  },
  {
    role: 'glitch',
    slot: LVX.glitch,
    name: 'GLITCH',
    job: 'Stuttering grains and buffer jitter: the LVX half of the glitch sound (the Tensor does tape stop and stretch before the amp).',
    source: { factory: 17, factoryName: 'GLITCH_GRAIN', note: 'Factory 17 GLITCH_GRAIN → Save As 89.' },
    recipe: [
      { page: 'MODULATE', set: 'TYPE Granulize · LOCATION PRE or FDBK · SIZE 60–120 ms · REPEATS 3–6 · SPREAD 30% · DIRECTION fwd (rev for backwards grains)' },
      { page: 'MODIFIERS · S&H', set: 'ASSIGN MOD-SIZE (random grain size) · NOTE DIV 1/8 · MIN 30% · MAX 100%' },
      { page: 'MIX (knob)', set: 'MIX 40–50%' },
    ],
    clock: CLOCK,
    exp: 'EXP A = MOD REPEATS 50–150%: toe = more stuck-buffer repeats.',
    mc8: [
      { bank: 1, key: 'G' },
      { bank: 29, key: 'I' },
    ],
  },
  {
    role: 'reverse',
    slot: LVX.reverse,
    name: 'REVERSE',
    job: 'Backwards echoes that swell into each note.',
    source: { factory: 6, factoryName: 'REWIND', note: 'Factory 06 REWIND → Save As 90 (41 LOFI_REVERSE for a dirtier one).' },
    recipe: [
      { page: 'DELAY', set: 'STRUCTURE Reverse · L DIV 1/2 · R DIV dotted 1/4 · FEEDBACK 30% · MOD 10%' },
      { page: 'MIX (knob)', set: 'MIX 40% (higher = more backwards than forwards)' },
    ],
    clock: CLOCK,
    exp: EXP_MIX,
    mc8: [{ bank: 29, key: 'J' }],
  },
  {
    role: 'looper',
    slot: LVX.looper,
    name: 'LVX LOOPER',
    job: 'A home for the 60 s stereo looper: a short delay with the looper after the mix, FX 1 = Retrigger, FX 2 = Half Speed / Reverse (press = half speed, double press = reverse). The looper works in every preset; this one just has its switches set.',
    source: { factory: 51, factoryName: 'STRETCH_LOOPER', note: 'Factory 51 STRETCH_LOOPER → Save As 91.' },
    recipe: [
      { page: 'LOOPER', set: 'LOCATION POST MIX · LEVEL 100% · FEEDBACK 100% (no fade) · FX1 Retrigger · FX2 Half Speed / Reverse · QUANTIZE On (firmware 1.5+: loop length snaps to the tempo)' },
      { page: 'DELAY', set: 'STRUCTURE Standard · L/R DIV 1/4 · FEEDBACK 20% · MIX 15%' },
    ],
    clock: CLOCK + ' QUANTIZE needs the tempo, so leave the global clock on LISTEN.',
    exp: 'Optional: FX1 = Expression Pedal Warp scrubs the loop with a physical pedal in the LVX EXP jack (not wired in this rig).',
    mc8: [{ bank: 29, key: 'M' }],
    unverified: ['Looper audio is not kept at power-off (manual). The RC-505 stays the main looper; this is for quick layers inside one scene.'],
  },
  {
    role: 'swell',
    slot: LVX.swell,
    name: 'SWELL PAD',
    job: 'Volume swells into long, soft repeats: picks disappear, chords bloom. A pad the desk NightSky can take even bigger.',
    source: { note: 'BLANK → Save As 92.' },
    recipe: [
      { page: 'DYNAMICS', set: 'TYPE Swell · LOCATION PRE + DRY · ATTACK TIME ~400 ms' },
      { page: 'DELAY', set: 'STRUCTURE Standard · TYPE BBD · L DIV 1/2 · R DIV dotted 1/2 · FEEDBACK 55% · CROSSFEED 40% · HALF SPEED off' },
      { page: 'MODULATE', set: 'TYPE Chorus · LOCATION FDBK · SPEED slow · DEPTH 30% · MIX 50%' },
      { page: 'MIX (knob)', set: 'MIX 40%' },
    ],
    clock: CLOCK,
    exp: EXP_MIX,
    mc8: [{ bank: 29, key: 'L' }],
  },
  {
    role: 'shimmer',
    slot: LVX.shimmer,
    name: 'SHIMMER DLY',
    job: 'Octave-up repeats that climb: Poly Chroma in the feedback, so each echo goes up again. Pairs with the POG3 shimmer and the NightSky pad.',
    source: { factory: 8, factoryName: 'DREAM_5TH', note: 'Audition 08 DREAM_5TH (fifths). For octaves, BLANK → Save As 93.' },
    recipe: [
      { page: 'PITCH', set: 'TYPE Poly Chroma · LOCATION FDBK · PITCH 12 m2 (+1 octave) · MIX 50%' },
      { page: 'DELAY', set: 'STRUCTURE Standard · L DIV 1/4 · R DIV dotted 1/4 · FEEDBACK 45%' },
      { page: 'FILTER', set: 'TYPE Ladder · LOCATION FDBK · FREQ ~3 kHz (stops the climb getting shrill)' },
      { page: 'MIX (knob)', set: 'MIX 30%' },
    ],
    clock: CLOCK,
    exp: 'EXP A = PTCH MIX 0–100%: heel = plain echoes, toe = full shimmer.',
    mc8: [{ bank: 1, key: 'Q' }],
    unverified: ['Poly Chroma is the only mono element: it sums L/R (manual). In the feedback path the shimmer repeats are mono; fine under the NightSky.'],
  },
  {
    role: 'crush',
    slot: LVX.crush,
    name: 'BIT CRUSH',
    job: 'Lo-fi, sample-rate-reduced repeats with a random filter: video-game grit.',
    source: { factory: 33, factoryName: 'SAMPLE_&_CRUSH', note: 'Factory 33 SAMPLE_&_CRUSH → Save As 94 (66 ARCADE is the alternative).' },
    recipe: [
      { page: 'PREAMP', set: 'TYPE Bit Crusher · LOCATION FDBK · SAMPLE RATE ~30% · BIT DEPTH ~40%' },
      { page: 'MODIFIERS · S&H', set: 'ASSIGN FLTR-FREQUENCY (with FILTER Ladder in POST) · NOTE DIV 1/16' },
      { page: 'MIX (knob)', set: 'MIX 35%' },
    ],
    clock: CLOCK,
    exp: 'EXP A = PRMP SAMPLE RATE 30–100%: heel = crunchiest.',
    mc8: [{ bank: 29, key: 'K' }],
  },
  {
    role: 'slap',
    slot: LVX.slap,
    name: 'SLAPBACK',
    job: 'One short slap (about 110 ms) for punk and rockabilly leads. A fixed time, so this preset ignores the clock.',
    source: { note: 'BLANK → Save As 95.' },
    recipe: [
      { page: 'DELAY', set: 'STRUCTURE Standard · TYPE BBD · TIME ~110 ms · L/R DIV OFF · FEEDBACK 0–10% · MIDI CLOCK = FORCE IGNORE' },
      { page: 'MIX (knob)', set: 'MIX 30%' },
    ],
    clock: 'MIDI CLOCK = FORCE IGNORE (per-preset parameter on the DELAY page): the time stays at 110 ms whatever the MC8 tempo. Global TEMPO SELECT stays Preset.',
    exp: 'None.',
    mc8: [{ bank: 35, key: 'C' }],
  },
  {
    role: 'doom',
    slot: LVX.doom,
    name: 'DOOM ECHO',
    job: 'Long, dark, half-speed tape repeats under the doom riffs: up to 5.08 s of delay, the pitch drops an octave when HALF SPEED flips mid-echo.',
    source: { factory: 55, factoryName: 'TAPE_SPOOLS', note: 'Factory 55 TAPE_SPOOLS → Save As 96.' },
    recipe: [
      { page: 'DELAY', set: 'TYPE Magnetic · STRUCTURE Standard · L DIV 1/2 · R DIV 1/2 dotted · HALF SPEED on · FEEDBACK 50% · DAMPING 70%' },
      { page: 'PREAMP', set: 'TYPE Drive · LOCATION FDBK · GAIN 30% (repeats break up)' },
      { page: 'MIX (knob)', set: 'MIX 25%' },
    ],
    clock: CLOCK,
    exp: 'EXP A = FEEDBACK 60–150%.',
    mc8: [{ bank: 34, key: 'C' }],
  },
];

export const lvxSlot = (role: LvxRole) => LVX_SLOTS.find((s) => s.role === role)!;
export const lvxBySlot = (n: number) => LVX_SLOTS.find((s) => s.slot === n);
export const lvxSummary = (s: LvxSlot) => s.recipe.map((r) => `${r.page}: ${r.set}`).join(' / ');

/** Globals (on the pedal: click C3 from Preset Page → turn C3 left 2–3 clicks to GLOBALS). Not per preset. */
export const LVX_GLOBALS: { setting: string; target: string; why: string }[] = [
  { setting: 'MIDI CHANNEL', target: '9', why: 'The plan\u2019s LVX channel (ch 9 was free: the Pitch Fork+ has no MIDI). Match ch 9 in prEDITOR.' },
  { setting: 'MIDI OUT', target: 'THRU (set on pedal AFTER closing prEDITOR!)', why: 'The LVX sits mid-chain (MIDI Out → MOD 2 → NightSky → RC-505 → KeyStep). prEDITOR requires/forces "MIDI Out" while syncing over USB, so always flip this back to THRU on the pedal when you unplug prEDITOR!' },
  { setting: 'MIDI CLOCK', target: 'LISTEN', why: 'The MC8 is the clock master; presets that need a fixed time use FORCE IGNORE on their DELAY page (95 SLAPBACK).' },
  { setting: 'TEMPO SELECT', target: 'Preset', why: 'Each preset keeps its own time when no clock runs.' },
  { setting: 'INPUT LEVEL', target: 'Instrument (Line/Synth if it clips)', why: 'It follows the ACS1, whose output is hotter than a guitar. The manual: if clipping occurs in Instrument mode, choose Line/Synth (the rear LINE/SYNTH LED lights).' },
  { setting: 'DELAY TRAILS', target: 'On', why: 'Echoes ring out when a scene bypasses the LVX (CC14 = 0). Trails forces buffered bypass, which the stereo wiring needs anyway.' },
  { setting: 'SPILLOVER', target: 'Off (start)', why: 'Spillover makes every preset run through the digital mix (manual note 1). Try it later if preset changes cut echoes.' },
  { setting: 'KILL DRY', target: 'Off', why: 'The LVX is in series: dry must pass.' },
  { setting: 'RELAY BYPASS', target: 'Buffered', why: 'Relay bypass is mono only; with stereo in and out the LVX switches to buffered anyway.' },
  { setting: 'NOISE GATE', target: 'Off (0)', why: 'The ACS1 gate is before it.' },
  { setting: 'EDIT PAGE', target: 'TEXT VIEW', why: 'Six parameters per page with six knobs: the recipes on this page are written in that layout.' },
];

/** prEDITOR, step by step. Never SEND ALL: it overwrites every slot. */
export const LVX_PREDITOR: { title: string; steps: string[] }[] = [
  {
    title: 'Install and connect (on laptop)',
    steps: [
      'Download prEDITOR v4 (free, Mac/PC) from meris.us (no account needed for the editor itself).',
      'On the LVX pedal first: check GLOBALS → MIDI CHANNEL = 9, and temporarily set MIDI OUT = MIDI Out while using prEDITOR (prEDITOR requires MIDI Out to sync, and will try to force it off Thru).',
      'Plug a USB-C cable from your PC to the LVX rear USB-C jack (firmware 1.5+ does MIDI over USB, with 9 V power connected first).',
      'Open prEDITOR, choose LVX, set MIDI channel 9 if prompted, and check it shows the pedal connected (Live Device).',
    ],
  },
  {
    title: 'Back up first (before any change)',
    steps: [
      'RECEIVE ALL: pulls all 99 presets (and favourites) from the pedal into the editor.',
      'SAVE TO LIBRARY: name it "LVX factory <date>". Export the library as .json and keep it with the other backups (/backups).',
    ],
  },
  {
    title: 'Load starting presets',
    steps: [
      'In LIBRARY ORGANIZER, drag the factory preset named in the slot map onto its target slot (82–96) in the Live Device column, then REPLACE.',
      'Or build from the recipe live: select the slot, edit with prEDITOR\u2019s controls while you play, then save the slot.',
      'Community presets: prEDITOR\u2019s Community tab browses Patchstorage. Downloads that need a login are skipped in this plan.',
      'Never press SEND ALL: it writes the whole library over every slot on the pedal.',
    ],
  },
  {
    title: 'After a session — flip MIDI OUT back to THRU on the pedal!',
    steps: [
      'RECEIVE ALL again → SAVE TO LIBRARY "LVX rig <date>" → export .json.',
      'Unplug USB-C, then ON THE LVX PEDAL go to GLOBALS (short-press C3 → turn C3 left to GLOBALS) and set MIDI OUT = THRU so the NightSky, RC-505, and KeyStep downstream receive MC8 MIDI again!',
    ],
  },
];

/** What an agent can do for the LVX, without touching the pedal. */
export const LVX_AGENT_PLAN: { when: string; what: string }[] = [
  { when: 'Now', what: 'Write and keep the recipes on this page and the MC8 scenes that recall them (PC + CC14). Steven dials the sound in and saves it on the pedal or in prEDITOR.' },
  { when: 'After the first backup', what: 'Curate library .json files: prEDITOR libraries are plain JSON ({ deviceType: "LVX", banks, presets: [{ bytes, description, tags }] }, the name in ASCII at the end of bytes). An agent can merge factory + Steven\u2019s presets into one ordered rig library; Steven imports it and drags it to the pedal.' },
  { when: 'Later, optional', what: 'Byte-map calibration: Steven exports a library where each preset changes one parameter from a base preset; diffing them maps the bytes, after which new presets could be written as .json directly. Unverified: the format is undocumented and may carry a checksum.' },
  { when: 'Never', what: 'The agent does not send MIDI or SysEx to the pedal. Steven presses the MC8 button or loads the file.' },
];

export const LVX_SOURCES = [
  { label: 'LVX manual v1.5.1 (PDF)', url: 'https://meris.us/wp-content/uploads/2026/07/LVX_v1.5.1.pdf' },
  { label: 'Meris LVX product page', url: 'https://www.meris.us/product/lvx/' },
  { label: 'prEDITOR editor/librarian', url: 'https://meris.us/product/preditor-editor-librarian/' },
  { label: 'Patchstorage: LVX presets', url: 'https://patchstorage.com/platform/meris-lvx/' },
  { label: 'Morningstar: MC as an interface for LVX + prEDITOR', url: 'https://help.morningstar.io/en/article/using-the-mc-as-an-interface-for-the-meris-lvxmercury-and-preditor-1qwz826/' },
  { label: 'SoundShop: prEDITOR import steps', url: 'https://www.soundshop.co/download-instructions/meris-mercuryx' },
];
