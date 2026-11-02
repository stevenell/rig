/**
 * Gear catalog + MIDI facts. Researched Oct 2026 from official manuals; claims
 * that could not be confirmed from an official source carry an `unverified`
 * entry so they stay visibly flagged in the UI.
 *
 * `plannedChannel` is the channel this hub's MC8 plan assigns (see mc8.ts),
 * not the factory default.
 */

export type Category =
  | 'guitar-chain'
  | 'control'
  | 'synth'
  | 'vocal'
  | 'monitoring'
  | 'drums'
  | 'instruments';

export const CATEGORY_LABEL: Record<Category, string> = {
  'guitar-chain': 'Guitar chain',
  control: 'Control',
  synth: 'Synth',
  vocal: 'Vocal',
  monitoring: 'Monitoring',
  drums: 'Drums',
  instruments: 'Guitars & basses',
};

export interface Source {
  label: string;
  url: string;
}

export interface CC {
  cc: number | string;
  param: string;
  values?: string;
}

export interface Midi {
  connector: string;
  trs?: string;
  defaultChannel: string;
  plannedChannel?: number;
  setChannel?: string;
  thru?: string;
  bypass?: string;
  pc?: string;
  clock?: string;
  ccs?: CC[];
  /** Second CC map (e.g. hardware revision) with its own heading. */
  altCcs?: { title: string; ccs: CC[] };
}

export interface Gear {
  id: string;
  name: string;
  maker: string;
  category: Category;
  role: string;
  status?: 'owned' | 'incoming' | 'placeholder';
  chainOrder?: number;
  io?: string;
  stereo?: string;
  power?: string;
  midi?: Midi | null;
  expression?: string;
  presets?: string;
  settings?: string[];
  gotchas?: string[];
  unverified?: string[];
  manual?: Source;
  midiChart?: Source;
  sources?: Source[];
}

export const GEAR: Gear[] = [
  // ───────────────────────────── Guitar chain ─────────────────────────────
  {
    id: 'schecter-avenger',
    name: 'Avenger FR-S',
    maker: 'Schecter',
    category: 'instruments',
    role: 'Main guitar. Floyd Rose + Sustainiac (the "-S"), so the sustainer can feed long notes into the Tensor/NightSky.',
    chainOrder: 0,
    io: '1/4" mono out',
    stereo: 'mono',
    midi: null,
    settings: ['Sustainiac on → great source for NightSky Freeze / Tensor hold textures.'],
    unverified: ['FR-S = Floyd Rose + Sustainiac is the usual Schecter naming; confirm on this unit.'],
  },
  {
    id: 'schecter-c7-pro',
    name: 'C-7 Pro',
    maker: 'Schecter',
    category: 'instruments',
    role: 'Heavy guitar: 7-string in drop A (A E A D G B E) for metal and hardcore. Same chain as the Avenger; the hardtail stays in drop A, so the Floyd guitar never has to be retuned.',
    io: '1/4" mono out (passive)',
    stereo: 'mono',
    midi: null,
    settings: [
      'Specs (Schecter): 26.5" scale, bolt-on 3-pc maple neck with carbon rods, 16" radius, 24 X-jumbo frets, Graph Tech Tusq nut (48 mm), Schecter Custom Hardtail string-through, 2× passive Diamond Decimator humbuckers, push-pull volume = coil split. Ships with 9–62.',
      'Strings for drop A: 9–62 is floppy at A. Use a 7-string set with a .064–.068 low string, e.g. 10-13-17-30-42-54-64, or swap in a single .068 for more tension. Keep the B/E strings you like; only the low end needs weight.',
      'Nut: the slot is cut for .062. If the new low string pings or sticks while tuning, the slot needs a light widening (a tech job; do not deepen it).',
      'Truss rod: more string tension pulls the neck forward. Retune to drop A, wait an hour, check relief (fret the low A at fret 1 and the last fret; about 0.25 mm / .010" gap at fret 8). The 2-way rod takes a 4 mm (5/32") Allen key; quarter turns.',
      'Action: start at about 2.0 mm (bass side) / 1.6 mm (treble side) at fret 12; 16" radius and X-jumbo frets stay clean that low.',
      'Intonation: after the new strings, rod and action. Tune each string to drop-A pitch, compare the 12th-fret harmonic with the fretted note; fretted sharp → move that saddle back (away from the neck), flat → forward. Expect the low A saddle to end up furthest back.',
      'Pickups: lower the bass side of the bridge pickup a little (try 3 mm from the low string, fretted at the last fret) so the low A does not get flubby or pulled by the magnet. Treble side about 2 mm.',
      'EQ for low A (55 Hz fundamental): keep the ACS1 Out EQ HPF at 40–50 Hz, not 80+, or the low A loses its body; go to ~60 Hz only for a tighter chug. Keep Resonance (90 Hz bump) low (0–20%) and Bass 35–45%. Tighten with the Ridge as a low-gain boost (PRE TONE up cuts lows before the amp) rather than by cutting the amp\u2019s bass. Mud lives at 200–300 Hz: RC-505 INPUT EQ on INST 1, LO MID 250 Hz, −2…−4 dB. LPF 8–10 kHz to remove fizz.',
      'Leave the POG3 sub-octave off on the low strings: −1 octave of low A is 27.5 Hz, which is mud on the FRFR and inaudible on headphones.',
      'Cleans: neck pickup with the volume knob pulled up (coil split).',
    ],
    unverified: [
      'String gauges, action and relief figures are common starting points for 26.5" drop A, not Schecter specs.',
      'Whether the nut needs widening depends on the gauge you pick.',
    ],
    manual: { label: 'Schecter C-7 Pro specs', url: 'https://www.schecterguitars.com/C-7-Pro' },
  },
  {
    id: 'tuner',
    name: 'Tuner',
    maker: '(on the board)',
    category: 'guitar-chain',
    role: 'First in line so tuning is clean and it can mute the chain.',
    chainOrder: 1,
    io: 'mono in / mono out',
    stereo: 'mono',
    midi: null,
    unverified: ['Which tuner? The old board used an On-Stage inline tuner. Fill in.'],
  },
  {
    id: 'hm300',
    name: 'HM300 Heavy Metal',
    maker: 'Behringer',
    category: 'guitar-chain',
    status: 'incoming',
    role: 'Boss HM-2 clone: the Swedish death metal "chainsaw" distortion (also crust punk / d-beat). It is the distortion, so it runs into a clean or barely-crunchy amp. Manual footswitch only, no MIDI.',
    chainOrder: 2,
    io: '1/4" TS in (500 kΩ) / 1/4" TS out (1 kΩ); electronic (buffered) bypass, not true bypass',
    stereo: 'mono',
    power: '9 V center-negative (2.1 mm barrel), 30 mA; or a 9 V battery',
    midi: null,
    settings: [
      'Controls: LEVEL, LOW, MID, DIST. Behringer labels the second EQ knob MID; the HM-2 calls it HIGH (the "Color Mix" pair).',
      'Classic HM-2 setting: every knob at max, then back LOW and MID/HIGH off to taste. LEVEL to match the bypassed volume.',
      'It is the distortion: run it into a clean or barely-crunchy ACS1 amp (SWEDEATH, PC 5), never into METAL RHY/TGT or another high-gain preset.',
      'Gate on, a little above the usual 7.3: the SWEDEATH scene sends CC89 = 97 (about 7.6). Full DIST hisses a lot.',
      'C-7 Pro in drop A: turn LOW down (start around 1–2 o\u2019clock instead of max); full LOW on a low A turns to mush. A 6-string in B or C standard takes LOW nearer max.',
      'Also the d-beat / crust punk sound: same settings, played faster and looser.',
      'No MIDI: step on it by hand. MC8 bank 31 M SWEDEATH sets everything else; step off it before leaving the scene, since no other scene can turn it off.',
      'First after the tuner, before the Ridge. In that order the Ridge comes after it, so for this sound the Ridge stays off (see MC8 bank 31 M).',
    ],
    gotchas: [
      'With a battery, plugging into IN switches it on (there is no power switch). Unplug the input to save the battery; on the board use the 9 V supply.',
      'Buffered bypass: it stays in circuit when off. Fine first in the chain; if it ever hisses or colours the tone when bypassed, check the supply first.',
    ],
    unverified: [
      'How closely it tracks a real HM-2 is from user comparisons, not Behringer (Behringer only says "head to head with leading products").',
      'Knob label: Behringer\u2019s manual and site say MID; some retailers (e.g. Guitar Center) say HIGH. Check the pedal when it arrives.',
      'Behringer lists the jack as "2 mm"; Thomann says 5.5 × 2.1 mm. A standard Boss-style 2.1 mm plug should fit.',
    ],
    manual: { label: 'Behringer HM300 page (manual PDF linked)', url: 'https://www.behringer.com/de/products/0709-ACB' },
    sources: [
      { label: 'HM300 quick start (specs: 30 mA, center negative)', url: 'https://imagescdn.juno.co.uk/manual/493734-01U.pdf' },
      { label: 'Thomann HM300 (5.5 × 2.1 mm, 30 mA)', url: 'https://www.thomannmusic.com/behringer_hm300.htm' },
    ],
  },
  {
    id: 'ridge',
    name: 'Ridge',
    maker: 'Kernom',
    category: 'guitar-chain',
    role: 'Analog multi-overdrive; MOOD morphs the clipping style.',
    chainOrder: 3,
    io: '1/4" mono in/out, relay true bypass',
    stereo: 'mono',
    power: '9 V center-negative, 300 mA recommended',
    midi: {
      connector: '3.5 mm TRS MIDI In + Out (Out defaults to Thru)',
      trs: 'Type A only',
      defaultChannel: '1',
      plannedChannel: 1,
      setChannel:
        'Hold PRESET while powering up (both LEDs blink blue) → DRIVE knob picks ch 1/2/3; 4th zone = learn (send any message on the wanted channel) → hold both switches to confirm.',
      thru: 'Thru by default. Out mode instead sends knob/exp positions as CC (VOLUME knob in the same power-up menu).',
      bypass: 'CC28 = 127 engage / 0 bypass (works per Morningstar; not in Kernom docs)',
      pc: '128 presets. PC0 = internal favorite, PC1–127 = MIDI slots. A PC also turns the pedal ON.',
      clock: 'n/a',
      ccs: [
        { cc: 20, param: 'MID', values: '0–127' },
        { cc: 21, param: 'MOOD', values: '0–127' },
        { cc: 22, param: 'VOLUME', values: '0–127' },
        { cc: 23, param: 'POST TONE', values: '0–127' },
        { cc: 24, param: 'PRE TONE', values: '0–127' },
        { cc: 25, param: 'DRIVE', values: '0–127' },
        { cc: 28, param: 'Engage / bypass (undocumented)', values: '127 on / 0 off' },
      ],
    },
    expression:
      'Own EXP jack (TRS, separate from MIDI). Morphs ALL knobs heel→toe (heel = knobs, toe = favorite or the current MIDI preset; custom heel/toe per preset). Dead while the internal favorite is active. Not reachable over MIDI — no expression CC.',
    presets:
      'Save favorite: hold PRESET until white blink. Save MIDI slot: (preset LED off) hold ON/OFF until slow blue blink, then send the PC for the slot.',
    gotchas: [
      'A PC turns the pedal on — add CC28=0 in MC8 presets where the Ridge should be off.',
      'User report: ignores CC27 and can ignore PCs while the internal favorite is lit.',
    ],
    unverified: [
      'CC28 bypass is from Morningstar/forum, not Kernom.',
      'EXP jack size / tip-wiper / pot value not published.',
    ],
    manual: {
      label: 'Ridge manual v2.0 (PDF)',
      url: 'https://cdn.shopify.com/s/files/1/0486/4720/9116/files/KERNOM_RIDGE_MANUAL_aa2d2e0a-83ee-4869-b406-4fe750da2eed.pdf?v=1745311391',
    },
    sources: [
      { label: 'Kernom support / FAQ', url: 'https://kernom.com/pages/support' },
      {
        label: 'Morningstar blog (CC28 bypass)',
        url: 'https://www.morningstar.io/post/simplify-your-midi-pedalboard-with-multi-engage-bypass-a-new-solution',
      },
      { label: 'Morningstar forum: engage/disengage', url: 'https://forum.morningstar.io/t/how-to-engage-disengage-a-pedal/6645' },
    ],
  },
  {
    id: 'moho',
    name: 'Moho',
    maker: 'Kernom',
    category: 'guitar-chain',
    role: 'Analog fuzz (same platform as Ridge) with octave up/down and a ring-mod MOOD zone.',
    chainOrder: 4,
    io: '1/4" mono in/out, relay true bypass',
    stereo: 'mono',
    power: '9 V center-negative, 300 mA recommended',
    midi: {
      connector: '3.5 mm TRS MIDI In + Out (Thru default)',
      trs: 'Type A only',
      defaultChannel: '1',
      plannedChannel: 2,
      setChannel: 'Hold PRESET at power-up → FUZZ knob picks ch 1/2/3 (or learn zone) → hold both switches.',
      thru: 'Thru by default (VOLUME knob in the power-up menu switches Thru/Out).',
      bypass: 'CC28 = 127 / 0 (presumed same as Ridge)',
      pc: 'PC0 = favorite, PC1–127 = MIDI slots. A PC turns it on.',
      clock: 'n/a',
      ccs: [
        { cc: 20, param: 'ELECTRICITY (octave / ring-mod freq)', values: '0–127' },
        { cc: 21, param: 'MOOD', values: '0–127' },
        { cc: 22, param: 'VOLUME', values: '0–127' },
        { cc: 23, param: 'POST TONE', values: '0–127' },
        { cc: 24, param: 'PRE TONE', values: '0–127' },
        { cc: 25, param: 'FUZZ', values: '0–127' },
        { cc: 28, param: 'Engage / bypass (presumed)', values: '127 on / 0 off' },
      ],
    },
    expression: 'Same as Ridge: own TRS EXP jack, full-knob heel/toe morph, not reachable over MIDI.',
    gotchas: ['Ships on ch 1 like the Ridge and Elipse — change it before chaining or all three answer the same PCs.'],
    unverified: ['CC28 bypass on the Moho.', 'EXP wiring / pot value.'],
    manual: {
      label: 'Moho manual (PDF)',
      url: 'https://cdn.shopify.com/s/files/1/0486/4720/9116/files/KERNOM_MOHO_MANUAL.pdf?v=1746510071',
    },
    sources: [{ label: 'Kernom support', url: 'https://kernom.com/pages/support' }],
  },
  {
    id: 'elipse',
    name: 'Elipse',
    maker: 'Kernom',
    category: 'guitar-chain',
    role: 'Multi-modulation: MOOD morphs harmonic/full trem → rotary → chorus/vibrato → flanger → phaser → vibe. SWIRL adds phaser or drive.',
    chainOrder: 5,
    io: '1/4" mono in/out, relay true bypass (~1.2 ms DSP latency)',
    stereo: 'mono',
    power: '9 V center-negative, 200 mA recommended',
    midi: {
      connector: '3.5 mm TRS MIDI In + MIDI Out',
      trs: 'Type A only',
      defaultChannel: '1',
      plannedChannel: 3,
      setChannel: 'Hold PRESET at power-up → SWIRL knob picks ch 1/2/3 (or learn zone) → hold both switches.',
      thru: 'Thru by default. In Out mode incoming MIDI is NOT passed on — keep Thru if chaining past it.',
      bypass: 'CC28 = 127 / 0 (presumed)',
      pc: 'PC0 = favorite, PC1–127 MIDI slots; PC1–10 hold factory presets (1 Harm Trem … 10 Full Vibrato).',
      clock: 'Tap mode (CC85) by default; clock mode is a power-up setting (hold ON/OFF, SWIRL max = clock). Mutually exclusive.',
      ccs: [
        { cc: 20, param: 'SHAPE', values: '1–127' },
        { cc: 21, param: 'MOOD', values: '1–127' },
        { cc: 22, param: 'SPEED', values: '1–127' },
        { cc: 23, param: 'DEPTH', values: '1–127' },
        { cc: 24, param: 'MIX', values: '1–127' },
        { cc: 25, param: 'SWIRL', values: '1–127' },
        { cc: 28, param: 'Engage / bypass (presumed)', values: '127 on / 0 off' },
        { cc: 85, param: 'Tap tempo (send ≥2×)', values: '127' },
        { cc: 86, param: 'Subdivision', values: '10 = 1:4 · 20 = 1:2 · 30 = 2:3 · 50 = 1:1 · 60 = 4:3 · 70 = 3:2 · 90 = 2:1 · 100 = 3:1 · 110 = 4:1 · 120 = 6:1' },
      ],
    },
    expression: 'Own TRS EXP jack; full-knob heel/toe morph (Kernom tip: save fast rotary as favorite, morph slow→fast). Not reachable over MIDI.',
    gotchas: [
      'CC range is 1–127 (not 0).',
      'CC86 subdivision is not stored in presets but survives power cycles — send CC86=50 to reset.',
      'If the knobs seem dead, check the EXP pedal is not parked at toe.',
    ],
    unverified: ['CC28 bypass.', 'CC85 value (127 is safe).'],
    manual: {
      label: 'Elipse manual v1 (PDF)',
      url: 'https://cdn.shopify.com/s/files/1/0486/4720/9116/files/KERNOM_ELIPSE_MANUAL_84d16342-3e31-49ca-8254-f3a1957d1c66.pdf?v=1745311392',
    },
    sources: [{ label: 'Elipse product page', url: 'https://kernom.com/products/elipse' }],
  },
  {
    id: 'pog3',
    name: 'POG3',
    maker: 'Electro-Harmonix',
    category: 'guitar-chain',
    role: 'Polyphonic pitch generator, not just octaves: five voices (−2 oct, −1 oct, a fifth above, +1 oct, +2 oct) plus dry, each with its own level and pan, with filter, attack, detune, 100 presets.',
    chainOrder: 6,
    io: '1/4" mono in; stereo L/R outs (per-voice pan) + buffered DIRECT out',
    stereo: 'mono in → stereo capable out',
    power: '9 V, 300 mA',
    midi: {
      connector: '5-pin DIN MIDI In + MIDI Out (Out = thru only). USB-C is for the EHXport editor.',
      defaultChannel: 'OMNI (all channels!)',
      plannedChannel: 4,
      setChannel: 'NavCoder up → Global Settings → MIDI → MIDI Channel. Also turn MIDI Thru ON.',
      thru: 'MIDI Thru is OFF by default — turn it on or the NightSky behind it gets nothing.',
      bypass: 'CC79 = 0 bypass / 1–127 on (or raw PC124 off / PC125 on)',
      pc: 'Manual is 1-based: preset 1–100 = raw PC0–99. Safer: CC81 value 0–99 = load preset (value+1) and turn ON; CC82 = load and bypass.',
      clock: 'n/a',
      ccs: [
        { cc: 1, param: 'DETUNE slider (mod wheel)' },
        { cc: 4, param: 'Expression (coarse) — use this one', values: '0–127' },
        { cc: 7, param: 'MASTER VOL' },
        { cc: 9, param: 'INPUT GAIN' },
        { cc: 36, param: 'Expression fine (LSB)' },
        { cc: 70, param: 'LEFT output enable', values: '0 off / ≥1 on' },
        { cc: 71, param: 'RIGHT output enable', values: '0 off / ≥1 on' },
        { cc: 72, param: 'DIRECT output enable', values: '0 off / ≥1 on' },
        { cc: 73, param: 'EXP enable', values: '0 off / ≥1 on' },
        { cc: 74, param: 'FOCUS enable' },
        { cc: 75, param: 'DRY ATTACK enable' },
        { cc: 76, param: 'DRY FILTER enable' },
        { cc: 77, param: 'DRY DETUNE enable' },
        { cc: 78, param: 'Home screen view', values: '0–4' },
        { cc: 79, param: 'EFFECT on / bypass', values: '0 bypass / ≥1 on' },
        { cc: 80, param: 'Save to preset (value+1)', values: '0–99' },
        { cc: 81, param: 'Load preset (value+1) + effect ON', values: '0–99' },
        { cc: 82, param: 'Load preset (value+1) + BYPASS', values: '0–99' },
        { cc: 102, param: 'DRY pan' },
        { cc: 103, param: '−2 oct pan' },
        { cc: 104, param: '−1 oct pan' },
        { cc: 105, param: '+5th pan' },
        { cc: 106, param: '+1 oct pan' },
        { cc: 107, param: '+2 oct pan' },
        { cc: 108, param: 'Q knob' },
        { cc: 109, param: 'ENV knob' },
        { cc: 110, param: 'SPREAD knob' },
        { cc: 111, param: 'DRY level' },
        { cc: 112, param: '−2 oct level' },
        { cc: 113, param: '−1 oct level' },
        { cc: 114, param: '+5th level' },
        { cc: 115, param: '+1 oct level' },
        { cc: 116, param: '+2 oct level' },
        { cc: 117, param: 'ATTACK slider' },
        { cc: 118, param: 'FILTER slider' },
        { cc: 119, param: 'DETUNE slider' },
        { cc: '122 (ch16)', param: 'Local control', values: '0 off / 1 on' },
        { cc: '124 (ch16)', param: 'Omni off' },
        { cc: '125 (ch16)', param: 'Omni on' },
      ],
    },
    expression:
      '1/4" TRS EXP/CV in, 10k–100k pot, wiper on TIP. EHX lists the M-Audio EX-P as compatible. Modes: Volume, Crossfade (heel/toe preset morph), Warp (whammy bend), Filter, Freeze+Gliss, Freeze+Volume. Calibrate in the menu. Over MIDI the MC8 can drive it with CC4.',
    presets: '100 user presets (1–10 factory). Save: hold NavCoder ~1 s. Recall: PRESET footswitches, PC, or CC81/82.',
    gotchas: [
      'Ships in OMNI — it will react to every other pedal\u2019s PCs until you give it a channel.',
      'Never send anything on ch 16 down this chain: POG3 treats CC122/124/125 on ch 16 as system commands.',
      'Raw PC numbering is one lower than the manual\u2019s table (inferred). CC81/82 avoid the off-by-one.',
    ],
    unverified: ['Raw PC = manual PC − 1 (inferred from the manual listing "PC 128").', 'Whether USB-C works as class-compliant MIDI.'],
    manual: { label: 'POG3 manual (PDF)', url: 'https://www.ehx.com/wp-content/uploads/2024/07/POG3_manual_web_v1.pdf' },
    sources: [{ label: 'EHX POG3 page', url: 'https://www.ehx.com/products/pog3/' }],
  },
  {
    id: 'tensor',
    name: 'Tensor',
    maker: 'Red Panda',
    category: 'guitar-chain',
    role: 'Tape stop / reverse / time-stretch / pitch shift / live sampler-looper.',
    chainOrder: 7,
    io: 'Default mono in → stereo out on a TRS output jack (L = tip, R = ring). Stereo-in on serial ≥ 067000.',
    stereo: 'mono in → stereo out (TRS)',
    midi: {
      connector: 'USB Mini-B (class-compliant) or the 1/4" CTRL jack set to TRS MIDI In',
      trs: 'Tip active (tip = data, ring unused). MC8 Omniport mode "MIDI Out – Tip Active".',
      defaultChannel: '1',
      plannedChannel: 5,
      setChannel: 'Web editor → Config tab over USB (Chrome), or SysEx F0 00 02 23 08 12 <ch-1> F7.',
      thru: 'None. No TRS MIDI out — nothing can be chained after it.',
      bypass: 'CC88 < 64 bypass / ≥ 64 on',
      pc: '31 presets = PC0–30. A PC for an unsaved slot is ignored.',
      clock: 'No MIDI clock ("planned for firmware 1.3"; 1.2.7 is current). Tap via HOLD or a tap switch on CTRL.',
      ccs: [
        { cc: 4, param: 'Expression (CTRL morph)', values: '0–127' },
        { cc: 20, param: 'Speed', values: '0 = −100% reverse · 64 = stop · 127 = +100%' },
        { cc: 21, param: 'Time', values: '0 = 1:4 stretch · 64 = 1:1 · 127 = 4:1' },
        { cc: 22, param: 'Pitch', values: '0 = −2 oct · 64 = unison · 127 = +2 oct' },
        { cc: 23, param: 'Blend', values: '0 dry … 127 wet' },
        { cc: 24, param: 'Random', values: '0–127 (assumed)' },
        { cc: 25, param: 'Loop decay', values: '0 = 0 dB … 126 = −31.5 dB · 127 = splice' },
        { cc: 28, param: 'Hold mode', values: '0–42 Next · 43–85 Replace · 86–127 Overdub' },
        { cc: 29, param: 'Loop direction', values: '0–42 rev · 43–85 alt · 86–127 fwd' },
        { cc: 30, param: 'Transpose (semitones)', values: '40 = −2 oct · 64 = unison · 88 = +2 oct' },
        { cc: 31, param: 'Pitch glide rate' },
        { cc: 62, param: 'Play once', values: '≥64' },
        { cc: 65, param: 'Toggle Speed fwd ↔ knob' },
        { cc: 66, param: 'Toggle full speed ↔ Time/Pitch knobs' },
        { cc: 76, param: 'Toggle Speed', values: '<64 neutral / ≥64 knob' },
        { cc: 77, param: 'Toggle Time', values: '<64 neutral / ≥64 knob' },
        { cc: 78, param: 'Toggle Pitch', values: '<64 neutral / ≥64 knob' },
        { cc: 79, param: 'Toggle Random', values: '<64 off / ≥64 knob' },
        { cc: 80, param: 'HOLD footswitch (send gated 127/0)', values: '≥64 press / <64 release' },
        { cc: 81, param: 'ON footswitch (gated)', values: '≥64 press / <64 release' },
        { cc: 85, param: 'HOLD momentary/latching', values: '<64 mom / ≥64 latch' },
        { cc: 86, param: 'ON momentary/latching', values: '<64 mom / ≥64 latch' },
        { cc: 88, param: 'Bypass', values: '<64 bypass / ≥64 on' },
        { cc: 90, param: 'Drift', values: '<64 off / ≥64 on' },
        { cc: 112, param: 'Loop record', values: '≥64' },
        { cc: 113, param: 'Loop overdub', values: '≥64' },
        { cc: 114, param: 'Loop play / retrigger', values: '≥64' },
        { cc: 115, param: 'One-shot play', values: '≥64' },
        { cc: 116, param: 'Stop loop', values: '≥64' },
        { cc: 117, param: 'Clear loop → live', values: '≥64' },
      ],
    },
    expression:
      'Shares the single CTRL jack with TRS MIDI (one function at a time). Tip = wiper, 5–25k linear. Because the MC8 uses CTRL for MIDI, expression has to come from the MC8 as CC4. Custom heel/toe (up to 6 params) is stored per preset.',
    presets: '31 presets. Save: hold HOLD+ON a few seconds, then send the PC; or SysEx / web editor. Presets store knobs, toggles, exp assignment, decay, glide.',
    settings: [
      'One-time: web editor → Ctrl Port → "MIDI In (TRS)" → click Save (LED blinks green). Unsaved = lost at power-off.',
      'EX-P straight in (if ever used without MIDI): polarity "M-Audio", range knob fully counter-clockwise.',
    ],
    gotchas: [
      'Plain DIN→TRS cables can pick up ground-loop noise (CTRL jack has no optocoupler).',
      'Lehle MIDI Junction / Type B adapters do not work.',
      'Use gated (press 127 / release 0) MC8 messages for CC80/81.',
    ],
    unverified: ['Serial number of this unit (decides stereo-in support).'],
    manual: { label: 'Tensor owner\u2019s manual (PDF)', url: 'https://www.redpandalab.com/content/docs/Tensor%20Owners%20Manual.pdf' },
    sources: [
      { label: 'Red Panda: MC8 setup', url: 'https://support.redpandalab.com/support/solutions/articles/43000652059-morningstar-engineering-mc8-setup' },
      { label: 'Red Panda: TRS MIDI via CTRL', url: 'https://support.redpandalab.com/support/solutions/articles/43000585020-trs-midi-using-control-jack' },
      { label: 'Red Panda: MIDI clock FAQ', url: 'https://support.redpandalab.com/support/solutions/articles/43000686563-does-the-tensor-support-midi-clock-' },
      { label: 'Red Panda downloads / firmware', url: 'https://www.redpandalab.com/downloads' },
      { label: 'Red Panda: EX-P settings', url: 'https://support.redpandalab.com/support/solutions/articles/43000774406' },
    ],
  },
  {
    id: 'nightsky',
    name: 'NightSky',
    maker: 'Strymon',
    category: 'guitar-chain',
    role: 'Time-warped reverb synthesizer: shimmer/glimmer, drive, filter, freeze, morph, 8-step sequencer.',
    chainOrder: 8,
    io: '1/4" stereo in/out (LEFT IN for mono), INST/LINE switch',
    stereo: 'stereo in / stereo out',
    midi: {
      connector: '5-pin DIN MIDI In + Out, USB, and the EXP jack can be set to TRS MIDI',
      trs: 'Type A (tip = receive) if using the EXP jack — but the DIN In is simpler.',
      defaultChannel: '1',
      plannedChannel: 6,
      setChannel: 'Hold INFINITE at power-up → SPEED knob: green 1, amber 2, red 3, blue = learn from the next PC (use blue for ch 6).',
      thru: '5-pin "MIDI Through" (PRESET 6 in globals): default On = own messages only; set RED = Through to pass MIDI downstream.',
      bypass: 'CC102 = 0 bypass / 1–127 on',
      pc: '16 onboard (PC0–15) + 300 over MIDI via CC0 bank (0: 0–127, 1: 128–255, 2: 256–299). Bank-0 PC127 = Manual.',
      clock: 'Clock only drives the sequencer tempo, and only if "Respond to MIDI Clock" (CC63) is ON — saved per preset, OFF in all factory presets.',
      ccs: [
        { cc: 0, param: 'Bank select', values: '0–2' },
        { cc: 11, param: 'Mix – reverb level' },
        { cc: 12, param: 'Mix – dry level' },
        { cc: 13, param: 'Mod speed' },
        { cc: 14, param: 'Mod target', values: '0 verb · 1 pitch · 2 filter' },
        { cc: 15, param: 'Mod depth' },
        { cc: 16, param: 'Mod shape', values: '0 tri · 1 sq · 2 ramp · 3 saw · 4 rand · 5 env' },
        { cc: 17, param: 'Pre-delay' },
        { cc: 18, param: 'Decay length' },
        { cc: 19, param: 'Texture', values: '0 sparse · 1 dense · 2 diffuse' },
        { cc: 20, param: 'Size / Pitch' },
        { cc: 21, param: 'Quantize', values: '0 smooth · 1 half-step · 2 scale' },
        { cc: 22, param: 'Low cut' },
        { cc: 23, param: 'High cut' },
        { cc: 24, param: 'Filter', values: '0 regen · 1 lowpass' },
        { cc: 25, param: 'Lowpass Q' },
        { cc: 26, param: 'Voice interval', values: '0 −oct … 12 −detune · 13 +detune … 25 +oct' },
        { cc: 27, param: 'Scale', values: '0 min pent · 1 maj pent · 2 major · 3 dorian · 4 min blues · 5 harm min · 6 whole · 7 dim' },
        { cc: 28, param: 'Shimmer', values: '0 input · 1 regen' },
        { cc: 29, param: 'Shimmer level' },
        { cc: 30, param: 'Glimmer', values: '0 off · 1 high · 2 low' },
        { cc: 31, param: 'Glimmer gain' },
        { cc: 33, param: 'Drive', values: '0 off · 1 pre · 2 post' },
        { cc: 34, param: 'Drive level' },
        { cc: 35, param: 'Freeze', values: '0 off / ≥1 on' },
        { cc: 36, param: 'Morph', values: '0 off / ≥1 on' },
        { cc: 37, param: 'Morph speed' },
        { cc: 41, param: 'Sequence mode', values: '0 preset / ≥1 sequence' },
        { cc: '42–49', param: 'Sequencer step 1–8 on/off' },
        { cc: '50–57', param: 'Sequencer step 1–8 size' },
        { cc: 58, param: 'Sequence glide' },
        { cc: 60, param: 'MIDI expression on/off (needed for CC100)' },
        { cc: 63, param: 'Respond to MIDI clock on/off' },
        { cc: 80, param: 'Footswitch ON', values: '0 release / ≥1 press' },
        { cc: 81, param: 'Footswitch FAVORITE' },
        { cc: 82, param: 'Footswitch INFINITE' },
        { cc: 83, param: 'Persist (spillover)' },
        { cc: 93, param: 'Sequence tap' },
        { cc: 100, param: 'Expression pedal', values: '0–127' },
        { cc: 102, param: 'Bypass / on', values: '0 bypass / ≥1 on' },
      ],
    },
    expression:
      '1/4" TRS EXP jack (factory mode = Expression). Strymon wants ≥ 25k → the Hotone 25K is the matched pedal. Heel/toe morph across any knobs: hold PRESET 1+8, set heel knobs, set toe knobs, press any preset to save (per preset). MIDI CC100 does the same morph only if MIDI Expression (CC60) is ON in that preset.',
    presets: 'Sequencer: hold INFINITE to enter; 8 steps of Size/Pitch with glide; FAVORITE taps tempo (or runs it on clock). Loading a preset stops the sequence.',
    gotchas: [
      'CC60 (MIDI exp) and CC63 (clock) are OFF by default and saved per preset — send them in the MC8 bank-enter messages or save them into each preset.',
      'Manual contradicts itself on the TRS MIDI Output default — if the EXP jack is ever used for MIDI-in only, set it Off.',
      'EXP/TRS jack has no opto-isolator; possible ground-loop tick if used for MIDI.',
    ],
    unverified: ['How clock maps to step length.'],
    manual: { label: 'NightSky manual Rev F (PDF)', url: 'https://www.strymon.net/manuals/Nightsky_UserManual_RevF.pdf' },
    sources: [
      { label: 'Strymon: NightSky sequencer + clock', url: 'https://www.strymon.net/faq/how-to-sync-the-nightsky-sequencer-to-midi-clock/' },
      { label: 'Strymon: expression pedal FAQ', url: 'https://www.strymon.net/faq/what-expression-pedal-can-i-use/' },
      { label: 'Morningstar: Strymon setup', url: 'https://manuals.morningstar.io/mc-midi-controller/strymon' },
    ],
  },
  {
    id: 'acs1',
    name: 'ACS1 MkII (Mako)',
    maker: 'Walrus Audio',
    category: 'guitar-chain',
    role: 'Amp + cab/IR simulator; the board\u2019s "amp". Stereo, with separate L/R amps and cabs if wanted.',
    chainOrder: 9,
    io: '2× 1/4" TS in, 2× 1/4" TS out (mono/mono, mono/stereo, stereo/stereo) + headphone out, USB-C',
    stereo: 'stereo in / stereo out',
    power: '9 V center-negative, ≥ 300 mA',
    midi: {
      connector: '3.5 mm TRS MIDI In + MIDI Thru',
      trs: 'Type A (inferred from Walrus selling Type A cables)',
      defaultChannel: '1',
      plannedChannel: 7,
      setChannel: 'Global Preferences (press Middle + Right encoders) → MIDI → Chnl.',
      thru: 'Dedicated MIDI Thru jack.',
      bypass: 'CC30 (0 bypass / 127 on)',
      pc: 'Three presets per bank: Bank A Red/Green/Blue = PC 0/1/2, Bank B = 3/4/5, Bank C = 6/7/8 … all 128 slots reachable by PC.',
      clock: 'n/a',
      ccs: [
        { cc: '3 / 9', param: 'Bass L / R' },
        { cc: '14 / 15', param: 'Mid L / R' },
        { cc: '20 / 21', param: 'Treble L / R' },
        { cc: '22 / 23', param: 'Volume L / R' },
        { cc: '24 / 25', param: 'Gain L / R' },
        { cc: '26 / 27', param: 'Cab L / R', values: '0–11 (cabs 1–12)' },
        { cc: '28 / 29', param: 'Amp L / R', values: '0–5' },
        { cc: 30, param: 'Bypass', values: '0 / 127 (manual misprints 0–5)' },
        { cc: 31, param: 'Boost', values: '0 off / 127 on' },
        { cc: 85, param: 'IR bypass', values: '0 / 127' },
        { cc: 86, param: 'Amp bypass', values: '0 / 127' },
        { cc: 89, param: 'Gate threshold', values: '0–127; rig sends 93 (≈ 7.3) for gate on, 97 (≈ 7.6) in SWEDEATH (HM300), 0 for gate off' },
        { cc: 90, param: 'Gate release', values: '0–127' },
        { cc: 102, param: 'Room select', values: '0–2 (room / hall / spring)' },
        { cc: 103, param: 'Room decay' },
        { cc: 104, param: 'Presence' },
        { cc: 105, param: 'Resonance' },
      ],
    },
    expression: 'No expression input. Use MC8 expression → CC22 + CC23 (volume L/R) or CC24 + CC25 (gain L/R) — send both so stereo stays balanced.',
    presets:
      '128 slots; the pedal reaches 3 per bank (Red/Green/Blue, cycled with Bypass + Boost), MIDI reaches all. Save: hold Bypass + Boost until the LED blinks. IRs: walrusaudio.io in Chrome over USB → IR Manager; 24-bit / 48 kHz WAV.',
    settings: [
      'Noise gate: Global Sound menu (press Left + Middle encoders) → Gate → Threshold / Release. Steven tested threshold 7.3 with the C-7 Pro: clean.',
      'The ACS1 sits after the NightSky and Tensor, so its gate also cuts reverb tails, freezes and holds. Rule: gate ON in heavy presets, OFF in clean/ambient ones. Every MC8 scene sends CC89 right after the ACS1 PC (93 = on, 0 = off), so it works whether or not the gate is stored per preset.',
      'Presets to create for the genre banks: see /genres#presets (Bank B Red = PC 3 onward; Bank A Red/Green = PC 0/1 stay as HOME uses them).',
    ],
    gotchas: [
      'Level, gain and EQ are split into L and R CCs. A single CC only moves one side, so MC8 messages and expression targets send the pair.',
      'Room level has no CC; only room type (102) and decay (103).',
      'Factory reset wipes custom IRs and presets — back up IRs first.',
      'No gate on/off CC: only threshold (CC89) and release (CC90). The plan turns the gate "off" with threshold 0.',
    ],
    unverified: [
      'TRS Type A.',
      'Amp index order for CC28/29 (assumed manual order: Fullerton, London, Dartford, Red, Citrus, Tread = 0–5).',
      'Gate per preset: the manual says Out EQ and Amp EQ are "stored per preset" but says nothing about the gate. Save it in each preset anyway; the MC8 sends CC89 regardless.',
      'Gate CC scale: 93 assumes the screen shows threshold 0.0–10.0 (7.3/10 × 127). After a heavy scene, open the Gate menu and check it reads 7.3; each 0.1 is about 1.3 CC steps.',
      'Threshold 0 = gate effectively off (inferred from "sets the level at which the gate will open"). If the gate menu also has an on/off switch, keep it ON in the heavy presets.',
    ],
    manual: { label: 'ACS1 MkII manual (PDF)', url: 'https://cdn.shopify.com/s/files/1/0906/8480/files/ACS1_MKII_Digital_Manual.pdf' },
    sources: [
      { label: 'Walrus MkII product page', url: 'https://www.walrusaudio.com/products/mako-series-mkii-acs1-amp-cab-simulator' },
    ],
  },
  {
    id: 'rc505',
    name: 'RC-505mkII',
    maker: 'Boss',
    category: 'guitar-chain',
    role: 'Tabletop 5-track loop station + mixer hub: guitar, vocal mic and synth all land here; drives the FRFR and headphones.',
    chainOrder: 10,
    io: '2× XLR mic (48 V phantom), INST 1 L/R + INST 2 L/R (1/4"), MAIN L/R, SUB 1 L/R, SUB 2 L/R, PHONES, 2× CTL/EXP (TRS)',
    stereo: 'stereo',
    midi: {
      connector: '5-pin DIN MIDI In + Out, USB-B (MIDI + audio)',
      defaultChannel: 'RX CH CTL — check (factory default unverified)',
      plannedChannel: 8,
      setChannel: 'MENU → MIDI → RX CH CTL = 8, TX CH = RX CTL. Leave RX CH RHYTHM at 10.',
      thru: 'THRU MIDI IN → MIDI OUT (the DIN chain continues to the KeyStep). THRU USB IN = OFF.',
      bypass: 'n/a',
      pc: 'PC selects memory 01–99 (manual: PC 1–99). Raw PC0 is probably memory 01 — test.',
      clock:
        'Follows the MC8 (the rig clock master): SYNC CLOCK = MIDI, SYNC CLOCK OUT = OFF, SYNC START = OFF. Options: SYNC CLOCK AUTO / INTERNAL / MIDI / USB; SYNC START OFF / ALL / RHYTHM.',
      ccs: [
        { cc: '1–31, 64–95', param: 'Receivable CCs — only via ASSIGN 1–16 (per memory). No fixed CC map.' },
        { cc: 'ASSIGN', param: 'SOURCE = MIDI CC#nn, MODE = MOMENT, TARGET = e.g. TRK1 REC/PLY, CUR.TRK STOP, ALL ST/STP, TAP TEMPO, UN/RED, CLEAR…' },
      ],
    },
    expression:
      'Two CTL/EXP TRS jacks (one EXP or two footswitches each). Boss officially lists only FV-500H/L, EV-30, EV-5; others at your own risk.',
    settings: [
      'Guitar: ACS1 L/R → INST 1 L/MONO + R (line-level pedal output; try the +20 dBu max-level setting).',
      'Vocal: Echomaster XLR out → MIC 1 with phantom OFF.',
      'Synth: Volca Keys (3.5 mm) → INST 2 L/MONO, MENU → INPUT → SETUP → INST2 GAIN = LINE. A real bass also goes to INST 2 (GAIN = INST); see /bass.',
      'MENU → INPUT → DYNAMICS → INST 1 NS / INST 2 NS (noise suppressor while loop recording) default to 40. Set INST 1 NS to 0 so recorded loops keep the NightSky/Tensor tails; the ACS1 gate already cleans up the heavy presets.',
      'Per track (press the TRACK button): INPUT turns MIC 1/2, INST1 L/R, INST2 L/R and RHYTHM on/off for that track\u2019s recording, so a bass track can record only INST 2.',
      'Build one "template" memory with ASSIGN 1–8 (see MC8 → Looper bank) and copy it to every memory you use.',
    ],
    gotchas: [
      'Only CC 1–31 and 64–95 can be received.',
      'ASSIGNs live in the memory — WRITE the memory or they are lost.',
      'With SYNC CLOCK = AUTO any incoming clock (e.g. echoed back through the MC8) takes over the tempo.',
      'Tempo cannot change while recording/overdubbing.',
    ],
    unverified: ['Factory MIDI defaults.', 'PC0 vs PC1 = memory 01.'],
    manual: { label: 'Owner\u2019s manual (PDF)', url: 'https://static.roland.com/assets/media/pdf/RC-505mk2_eng02_W.pdf' },
    midiChart: { label: 'Parameter guide v04 (PDF, Ver. 1.3)', url: 'https://static.roland.com/assets/media/pdf/RC-505mk2_Parameter_eng04_W.pdf' },
    sources: [
      { label: 'Boss: RC-505mkII specs', url: 'https://www.boss.info/us/products/rc-505mk2/specifications/' },
      { label: 'Roland: MIDI CC assign example', url: 'https://support.roland.com/hc/en-us/articles/17036600597531' },
    ],
  },
  {
    id: 'frfr-go',
    name: 'FRFR-GO',
    maker: 'HeadRush',
    category: 'monitoring',
    role: 'Battery FRFR monitor — the "amp speaker" for the board.',
    chainOrder: 11,
    io: '1× 1/4" MONO line in (not for a bare guitar), 1/8" stereo aux in, Bluetooth 5.0 in, 1/8" headphone out (mutes speakers)',
    stereo: 'mono 1/4" input; stereo only via 1/8" aux (narrow image)',
    power: 'Battery up to 13 h; 30 W peak on AC / 24 W battery',
    midi: null,
    settings: [
      'Simplest: RC-505 MAIN L/MONO → 1/4" input.',
      'Stereo-ish: RC-505 MAIN L/R → 2× TS-to-1/8" TRS Y-cable → aux in.',
    ],
    unverified: ['Whether the 1/4" input feeds both drivers equally.'],
    manual: {
      label: 'FRFR-GO user guide (PDF)',
      url: 'https://cdn.inmusicbrands.com/HeadRush/frfr-go/FRFR-GO%20-%20User%20Guide%20-%20v1.0.pdf',
    },
    sources: [{ label: 'HeadRush FRFR-GO page', url: 'https://www.headrushfx.com/products/frfr-go/index.html' }],
  },
  {
    id: 'headphones',
    name: 'Headphones',
    maker: '(fill in)',
    category: 'monitoring',
    role: 'Best place to hear the stereo image (Tensor → NightSky → ACS1 is stereo).',
    io: 'RC-505 PHONES (1/4" stereo)',
    stereo: 'stereo',
    midi: null,
    settings: ['Use the RC-505 PHONES jack, not the FRFR-GO headphone out (that one is fed by the mono 1/4" path).'],
  },
  {
    id: 'tribit',
    name: 'Tribit speakers (×2)',
    maker: 'Tribit',
    category: 'monitoring',
    role: 'Room playback / a wide stereo pair fed from the RC-505 SUB outs.',
    io: '3.5 mm aux in (StormBox Blast has one under the rear cover)',
    stereo: 'each speaker is itself stereo',
    midi: null,
    settings: [
      'RC-505 SUB 1 L → speaker A, SUB 1 R → speaker B. Use 1/4" TS → 3.5 mm TRS cables with tip+ring bridged (mono to both drivers) or each speaker only plays one side.',
    ],
    unverified: ['Exact model (StormBox Blast assumed).'],
    sources: [{ label: 'Tribit manuals', url: 'https://tribit.com/pages/user-manual' }],
  },

  // ───────────────────────────── Control ─────────────────────────────
  {
    id: 'mc8',
    name: 'MC8',
    maker: 'Morningstar',
    category: 'control',
    role: 'MIDI brain. Steven\u2019s unit is an MC8 Pro: 128 banks, 24 presets and 32 messages per preset, 4 expression presets per bank (checked against his All Banks backup). The plan uses A–H / I–P (page 2) and a few Q–T helpers, ≤ 16 messages each, so it also reads on a plain MC8 (banks 1–30).',
    io: '5-pin DIN MIDI In + Out, 4× 1/4" TRS Omniports (TRS MIDI out / expression in / aux switches), USB-B (device only)',
    power: '9–12 V center-negative, budget 250 mA',
    midi: {
      connector: 'DIN In/Out + 4 Omniports + USB (4 virtual ports)',
      trs: 'Per Omniport: Standard (Type A) / Tip Active / Ring Active / Type B',
      defaultChannel: 'Receive channel in Controller Settings',
      plannedChannel: 15,
      thru: 'MIDI Thru (all types) + Cross MIDI Thru (USB↔DIN; PC/CC/Note/Clock/PB/AT).',
      clock:
        'The rig clock master: BPM per song bank, tap on bank 1 → H, Clock Persist ON, clock out on DIN only, Ignore MIDI Clock ON.',
      ccs: [
        { cc: '5 / 6', param: 'Incoming: set BPM (MSB/LSB)' },
        { cc: 8, param: 'Incoming: tap tempo' },
        { cc: '10–31', param: 'Incoming: engage preset A–V' },
        { cc: '51–54', param: 'Incoming: engage expression preset 1–4' },
      ],
    },
    settings: [
      'Editor: https://editor.morningstar.io (Chrome/Opera/Brave, desktop). Android: editor-mobile.morningstar.io. iOS: Morningstar app.',
      'Backup: Controller Backup tab → "All Banks" (includes controller settings) → .json. Import it on the MC8 → History page.',
      'Current firmware v3.13.6 (2025-08-29).',
    ],
    gotchas: [
      'Omniports do not send SysEx, and clock on Omniports can jitter under heavy CC — keep clock on DIN.',
      'Long Press also fires Press → put "short press" messages on Release.',
      'Restart after changing an Omniport mode, then calibrate the expression pedal.',
    ],
    manual: { label: 'MC8 user manual', url: 'https://help.morningstar.io/en/article/mc8-user-manual-1fzlzjx/' },
    midiChart: { label: 'Message types', url: 'https://help.morningstar.io/en/article/message-types-1du3iiv/' },
    sources: [
      { label: 'Editor manual', url: 'https://help.morningstar.io/en/article/morningstar-editor-user-manual-81kpjn/' },
      { label: 'Expression message types', url: 'https://help.morningstar.io/en/article/expression-message-types-ypcxpn/' },
      { label: 'Action types', url: 'https://help.morningstar.io/en/article/action-types-6h5mav/' },
      { label: 'Firmware', url: 'https://firmware.morningstar.io/mc8' },
      { label: 'Community backup-JSON types (GriffinSauce)', url: 'https://github.com/GriffinSauce/morningstar-config' },
    ],
  },
  {
    id: 'ex-p',
    name: 'EX-P',
    maker: 'M-Audio',
    category: 'control',
    role: 'Expression pedal #1 → MC8 Omniport 3.',
    io: '1/4" TRS out; polarity switch (M-Audio / Other); range knob',
    midi: null,
    expression:
      '~10k linear pot + 1k series resistor. "M-Audio" position = tip is wiper (standard). Range knob fully counter-clockwise for full sweep. Ideal for the MC8 (10k is Morningstar\u2019s sweet spot); weak match for Strymon (wants ≥ 25k).',
    unverified: ['10k pot value and pin mapping are from teardowns/user measurements.'],
    manual: { label: 'M-Audio EX-P page', url: 'https://www.m-audio.com/accessories/ex-p' },
    sources: [
      { label: 'M-Audio support: polarity', url: 'https://support.m-audio.com/en/support/solutions/articles/69000861879' },
      { label: 'Red Panda: EX-P setup', url: 'https://support.redpandalab.com/support/solutions/articles/43000774406' },
    ],
  },
  {
    id: 'ampero-press-25k',
    name: 'Ampero Press 25kΩ Edition',
    maker: 'Hotone',
    category: 'control',
    status: 'incoming',
    role: 'Expression pedal #2 (on the way) → NightSky EXP jack (matched 25k), or MC8 Omniport 4.',
    io: '1/4" mono IN + OUT (passive volume, 100k pot) and 1/4" TRS EXP OUT (25k pot) — both work at once',
    midi: null,
    expression:
      'The "25 ohm Ampero" is the Hotone Ampero Press 25kΩ Edition (model SP-30H, ~$80). 25k expression pot was made to match Strymon/Line 6. No power needed. No polarity switch, no toe switch documented.',
    unverified: ['Tip = wiper (likely; schematic image only).', 'Retailer claims of a toe switch — probably wrong.'],
    manual: {
      label: 'Ampero Press 25k manual (PDF)',
      url: 'https://hotoneaudio.oss-cn-shenzhen.aliyuncs.com/prod/support/Ampero%C2%A0Press%20(25k%CE%A9%20Edition)_Manual_EN_V01_220802.1659578958506.pdf',
    },
    sources: [
      { label: 'Hotone shop page', url: 'https://shop.hotoneaudio.com/products/ampero-press-25k%CF%89-edition' },
      { label: 'Hotone Japan (25k rationale)', url: 'https://www.hotone.jp/brands/hotone/products/ampero-press-25k' },
    ],
  },

  // ───────────────────────────── Synth ─────────────────────────────
  {
    id: 'keystep37',
    name: 'KeyStep 37',
    maker: 'Arturia',
    category: 'synth',
    role: 'Keyboard / sequencer / arp driving the Volca Keys; follows the rig clock.',
    io: '5-pin DIN MIDI In + Out, USB-B, CV pitch/gate/mod outs, 3.5 mm Sync In/Out, sustain in',
    midi: {
      connector: 'DIN In/Out + USB',
      defaultChannel: '1 (Shift + key 1–16)',
      plannedChannel: 11,
      setChannel: 'Shift + key 1–16. Transpose channel defaults to 16 (MIDI Control Center).',
      thru: 'MIDI Thru option in MIDI Control Center.',
      clock: 'Rear DIP switches: Internal / USB / MIDI / Sync In (reboot after change). Following external clock, it re-sends it on MIDI Out, USB and Sync Out.',
    },
    settings: ['Clock source DIP = MIDI (follows the MC8 clock).', 'MIDI channel 11 → Volca Keys on 11.'],
    gotchas: ['Notes arriving on ch 16 transpose its sequence — another reason nothing in the rig uses ch 16.'],
    manual: { label: 'KeyStep 37 manual v1.1 (PDF)', url: 'https://dl.arturia.net/products/keystep-37/manual/keystep-37_Manual_1_1_EN.pdf' },
    sources: [{ label: 'Arturia KeyStep 37 FAQ', url: 'https://support.arturia.com/hc/en-us/articles/4405748057618-KeyStep-37-General-Questions' }],
  },
  {
    id: 'volca-keys',
    name: 'Volca Keys',
    maker: 'Korg',
    category: 'synth',
    role: '3-voice analog poly synth with delay.',
    io: '5-pin MIDI In (no Out), 3.5 mm Sync In/Out, 3.5 mm headphone/line out, 9 V or 6× AA',
    stereo: 'mono',
    midi: {
      connector: '5-pin DIN In only',
      defaultChannel: '1',
      plannedChannel: 11,
      setChannel: 'Hold MEMORY while powering on → press key 1–16.',
      clock: 'MIDI Clock Src (FUNC power-up setting 6): Auto (default) follows clock/Start/Stop. Sync In overrides the internal step clock.',
      ccs: [
        { cc: 5, param: 'Portamento' },
        { cc: 11, param: 'Expression' },
        { cc: 40, param: 'Voice' },
        { cc: 41, param: 'Octave' },
        { cc: 42, param: 'Detune' },
        { cc: 43, param: 'VCO EG int' },
        { cc: 44, param: 'Cutoff' },
        { cc: 45, param: 'VCF EG int' },
        { cc: 46, param: 'LFO rate' },
        { cc: 47, param: 'LFO pitch int' },
        { cc: 48, param: 'LFO cutoff int' },
        { cc: 49, param: 'EG attack' },
        { cc: 50, param: 'EG decay/release' },
        { cc: 51, param: 'EG sustain' },
        { cc: 52, param: 'Delay time' },
        { cc: 53, param: 'Delay feedback' },
      ],
    },
    gotchas: ['Feed it MIDI clock OR a Sync In pulse, not both.'],
    manual: { label: 'Volca Keys owner\u2019s manual (PDF)', url: 'https://cdn.korg.com/us/support/download/files/93f9f953416733d196f8d817bb3bc668.pdf' },
    midiChart: { label: 'MIDI implementation (TXT)', url: 'https://cdn.korg.com/us/support/download/files/348ad7bac64b8a64d3d72d2092a7f989.txt' },
  },

  // ───────────────────────────── Vocal ─────────────────────────────
  {
    id: 'vt12',
    name: 'VT-12 Vocal Trainer',
    maker: 'Roland',
    category: 'vocal',
    role: 'Standalone practice tool: pitch meter, reference tones, metronome, exercises, 10 user tracks.',
    io: 'Internal mic only; 3.5 mm REC IN; 3.5 mm OUTPUT/PHONES',
    midi: null,
    gotchas: ['No external mic input and no live mic → output path, so it is not part of the vocal chain.'],
    manual: { label: 'VT-12 owner\u2019s manuals', url: 'https://www.roland.com/global/support/by_product/vt-12/owners_manuals/31c22d5a-65e2-4978-9e8e-85b52a2f997e/' },
  },
  {
    id: 'echomaster',
    name: 'Echo Master',
    maker: 'Death By Audio',
    category: 'vocal',
    role: 'Vocal fuzz-ish lo-fi delay with XLR in/out; always on.',
    io: 'XLR mic in, XLR out, send/return loop (pre-echo); output is near mic level',
    power: '9 V center-negative, 25 mA (connect power before XLRs)',
    midi: null,
    settings: ['Pyle mic → Echo Master → RC-505 MIC 1, phantom power OFF.', 'Time 30–620 ms; past ~290 ms is the deliberately lo-fi "Red Zone".'],
    gotchas: ['No phantom power and does not pass +48 V — dynamic mics only.'],
    unverified: ['Phantom-pass and output-level statements come from a dealer FAQ.'],
    manual: { label: 'DBA Echo Master page', url: 'https://deathbyaudio.com/products/echo-master-1' },
  },
  {
    id: 'pyle-mics',
    name: 'Mics (×2)',
    maker: 'Pyle',
    category: 'vocal',
    role: 'Cheap dynamic vocal mics.',
    io: 'XLR',
    midi: null,
    unverified: ['Model numbers — fill in. Must be dynamic to work through the Echo Master.'],
  },

  // ───────────────────────────── Drums ─────────────────────────────
  {
    id: 'alesis-kit',
    name: 'Electronic drum kit',
    maker: 'Alesis',
    category: 'drums',
    role: 'Practice kit (~$500).',
    status: 'placeholder',
    midi: null,
    settings: [
      'Model unknown. Around $500: Nitro Max ($450, USB-MIDI only) or Nitro Pro / Surge Mesh SE (~$600; Surge Mesh SE also has 5-pin MIDI In/Out).',
      'Check the module name on the brain and fill in.',
    ],
    sources: [{ label: 'Nitro Max module guide (PDF)', url: 'https://www.alesis.com/rscdn/2102/documents/Nitro%20Max%20Drum%20Module%20-%20User%20Guide%20-%20v1.1.pdf' }],
  },

  // ───────────────────────────── Guitars & basses ─────────────────────────────
  {
    id: 'other-instruments',
    name: 'Other guitars & basses',
    maker: '—',
    category: 'instruments',
    status: 'placeholder',
    role: 'Placeholder — add each instrument (make, model, tuning, strings, notes).',
    midi: null,
  },
];

export const gearById = (id: string) => GEAR.find((g) => g.id === id);

/** Channel → device, for decoding MC8 messages. */
export const CHANNEL_MAP: Record<number, string> = Object.fromEntries(
  GEAR.filter((g) => g.midi?.plannedChannel && g.id !== 'volca-keys').map((g) => [g.midi!.plannedChannel!, g.id]),
);
