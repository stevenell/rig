/**
 * Gear catalog + MIDI facts. Researched Oct 2026 from official manuals; claims
 * that could not be confirmed from an official source carry an `unverified`
 * entry so they stay visibly flagged in the UI.
 *
 * `plannedChannel` is the channel this hub's MC8 plan assigns (see mc8.ts),
 * not the factory default.
 */

export type Category =
  | 'guitars'
  | 'basses'
  | 'bassrig'
  | 'pedals'
  | 'control'
  | 'power'
  | 'monitoring'
  | 'wireless'
  | 'vocal'
  | 'synth'
  | 'drums'
  | 'speakers';

export const CATEGORY_LABEL: Record<Category, string> = {
  guitars: 'Guitars',
  basses: 'Basses',
  bassrig: 'Bass rig',
  pedals: 'Pedals & board',
  control: 'Control',
  power: 'Power',
  monitoring: 'Amps & monitoring',
  wireless: 'Wireless',
  vocal: 'Vocal',
  synth: 'Synth',
  drums: 'Drums',
  speakers: 'Speakers',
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

export interface QuickRef {
  /** Save a tweak to the current preset: exact presses. */
  save?: string[];
  /** Select a preset slot. */
  select?: string[];
  /** Factory reset. */
  reset?: string[];
  /** Extra setup steps (pairing, MIDI, menus). */
  setup?: string[];
  /** Expression jack: type, polarity, pot value. */
  exp?: string;
}

/** Step-by-step expression heel/toe setup, with suggested settings per preset. */
export interface ExpSetup {
  steps: string[];
  save: string[];
  morph: string[];
  presets: { preset: string; use: string; heel: string; toe: string }[];
  notes?: string[];
}

export interface Gear {
  id: string;
  name: string;
  maker: string;
  category: Category;
  role: string;
  status?: 'owned' | 'incoming' | 'planned' | 'placeholder';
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
  /** Extracted from the manual so the PDF does not need opening. */
  quick?: QuickRef;
  expSetup?: ExpSetup;
  /** Open questions for Steven. */
  questions?: string[];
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
    category: 'guitars',
    role: 'Main guitar. Floyd Rose 1500 + Sustainiac Stealth PRO (the "S"), so the sustainer can feed long notes into the Tensor/NightSky.',
    chainOrder: 0,
    io: '1/4" mono out',
    stereo: 'mono',
    power: '9 V battery (clip-in compartment on the back) for the Sustainiac, which is also the active neck pickup',
    midi: null,
    settings: [
      'Specs (Schecter): 25.5" scale, 24 X-jumbo stainless frets, Floyd Rose 1500 with 41.3 mm locking nut, ebony board, Grover 18:1 tuners, Ernie Ball 10–46. Volume, Tone (or Volume/Volume: check), 3-way, Sustainiac ON/OFF and MODE mini switches.',
      'Sustainiac on → great source for NightSky Freeze / Tensor hold textures. Sustain happens at the guitar, so it works at any volume.',
    ],
    quick: {
      setup: [
        'Sustainiac ON/OFF: ON is DOWN. While it is on, only the BRIDGE pickup is heard, whatever the selector says (the neck unit is driving the strings).',
        'MODE: down = Fundamental (infinite sustain of the note) · middle = Mix (fundamental on high notes, harmonics on low; best top 3 strings, frets 3–8) · up = Harmonic (blooms to the 3rd/4th/5th harmonic).',
        'Stronger sustain: raise the driver and bridge pickup together, a bit closer on the treble side. If it fights you, lower both. Small moves matter.',
        'Battery: plugging in puts the sustainer on standby (~2 mA; a plugged-in guitar drains a battery in about 250 h). 15–40 h of sustain per battery. When the neck pickup stops working (~7 V), replace it.',
      ],
    },
    gotchas: [
      'The neck pickup needs the battery even with the sustainer off. Unplug when not playing.',
      'Use alkaline or standard 9 V lithium. Not current-limited rechargeables (the sustainer pulses), and never two 9 V (18 V destroys the board).',
      'Floyd Rose: retuning one string moves the others, which is why the C-7 Pro holds drop A.',
    ],
    unverified: [
      'Which Avenger FR S variant this is: Special Edition (Satin Candy Apple Red, Apocalypse-VI), Apocalypse (Red Reign), Pryzm Vespid (Metallic Red, active Fishman Fluence with its own battery) or 50th Anniversary (Gold Burst). Check the finish.',
      'Volume/Tone vs Volume/Volume (Schecter EU and US dealers disagree).',
    ],
    manual: { label: 'Sustainiac owner\u2019s manual (Schecter, Stealth PRO)', url: 'http://dallashodgson.info/files/Schecter_HellraiserC-1_FR_S_Manual.pdf' },
    sources: [
      { label: 'Schecter Avenger FR-S', url: 'https://www.schecterguitars.com/Avenger-FR-S' },
      { label: 'Sustainiac FAQ', url: 'https://www.sustainiac.com/faq.htm' },
      { label: 'Sustainiac: performing (modes)', url: 'https://www.sustainiac.com/perform.htm' },
    ],
  },
  {
    id: 'schecter-c7-pro',
    name: 'C-7 Pro',
    maker: 'Schecter',
    category: 'guitars',
    role: 'Heavy guitar: 7-string in drop A (A E A D G B E) for metal and hardcore. Same chain as the Avenger; the hardtail stays in drop A, so the Floyd guitar never has to be retuned.',
    io: '1/4" mono out (passive)',
    stereo: 'mono',
    midi: null,
    settings: [
      'Specs (Schecter): 26.5" scale, bolt-on 3-pc maple neck with carbon rods (Ultra Thin C), wenge board, 16" radius, 24 X-jumbo frets, Graph Tech XL Black Tusq nut (48 mm), mahogany body with burl top, Schecter Custom Hardtail string-through, 2× passive Diamond Decimator humbuckers, Volume (push-pull) / Tone / 3-way. Ships with Ernie Ball 9–62.',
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
      'Push-pull = coil split: Schecter only says "Volume (Push-Pull)".',
      'That this is the hardtail C-7 Pro (models 3636 Aurora Burst / 3637 Charcoal Burst), not the C-7 Pro FR.',
    ],
    manual: { label: 'Schecter C-7 Pro specs', url: 'https://www.schecterguitars.com/C-7-Pro' },
  },
  {
    id: 'gretsch-g5191',
    name: 'G5191BK Tim Armstrong Electromatic Hollow Body',
    maker: 'Gretsch',
    category: 'guitars',
    role: 'Tim Armstrong signature hollow body: punk/ska rhythm and cleaner tones. Hollow, so keep it away from high gain and loud monitors (feedback).',
    io: '1/4" mono out (passive)',
    stereo: 'mono',
    midi: null,
    settings: [
      'Specs (Gretsch): single-cut hollow body, 5-ply arched maple top, laminated maple, 2.75" deep, parallel tone bars with sound post; 1-pc maple neck, bound rosewood board, 12.6" radius, 22 jumbo frets; 24.33" (618 mm) scale; graphite nut 42.86 mm; Grover Sta-Tite tuners; gold hardware.',
      'Pickups: 2× "Black Top" Filter\u2019Tron humbuckers. 3-way toggle (bridge / both / neck). Controls: neck volume, bridge volume, master volume and tone(s).',
      'Bridge: Adjusto-Matic on a floating base with a Harp tailpiece. No Bigsby on the BK (only the G5191TMS has one). The bridge floats: mark its position before a string change.',
      'Strings: nickel .011–.049.',
      'In the rig: same chain as the Avenger; PUNK (bank 35) and GRUNGE (33) suit it. Lower the ACS1 gain a notch and keep the room/NightSky modest.',
    ],
    unverified: [
      'Knob count: Gretsch lists 5 controls; most Electromatic hollow bodies have 4. Count them.',
      'Zero fret: the 2013 catalog says "graphite nut with zero fret"; the current spec page does not mention one.',
      'Colour/year of this unit (BK = Matte/Flat Black with gold hardware; MS = Man Salmon).',
    ],
    sources: [
      { label: 'Gretsch G5191BK', url: 'https://gretschguitars.com/gear/build/hollow-body/g5191bk-tim-armstrong-signature-electromatic-hollow-body-with-gold-hardware/2516000506' },
      { label: 'Gretsch owner\u2019s manual (web)', url: 'https://www.gretschguitars.com/support/owners-manual' },
    ],
  },
  {
    id: 'taylor-gs-mini',
    name: 'GS Mini-e Koa',
    maker: 'Taylor',
    category: 'guitars',
    role: 'Small acoustic-electric for couch practice, songwriting and travel. Older (pre-2022) Taylor ES-B pickup/preamp: two knobs, built-in tuner, coin-cell batteries.',
    io: '1/4" endpin jack (active ES-B: input 1 MΩ, output 1 kΩ)',
    stereo: 'mono',
    power: '2× CR2032 3 V lithium coin cells in the ES-B tray (6 V total): about 300 h per pair (Taylor). Steven\u2019s is the older two-knob ES-B, not the 2022+ 9 V version.',
    midi: null,
    settings: [
      'Specs (Taylor, current GS Mini-e Koa): solid Hawaiian koa top, layered koa back and sides, Neo-Tropical mahogany neck, West African Crelicam ebony board and bridge, 23-1/2" scale, 20 frets, 1-11/16" Nubone nut, Micarta saddle, matte finish, non-cutaway. Strings: D\u2019Addario XS coated phosphor bronze medium .013–.056.',
      'Body (all GS Minis): scaled-down Grand Symphony, 17-5/8" long, 14-3/8" wide, 4-7/16" deep.',
      'Electronics: Taylor ES-B, pre-2022 version (confirmed: two knobs). Behind-the-saddle pickup with three piezo sensors, plus a preamp/tuner unit in the side of the upper bass bout, facing you.',
      'Controls (pre-2022 ES-B): VOLUME and TONE knobs, and a tuner on/off button. Tone acts like an electric guitar\u2019s passive tone control: the biggest change is between 1 and 5.',
      'Tuner: press the button on the unit. The LED shows the note name (A–G), a light by # for sharps, three lights for flat/sharp, and green "OK" in tune. It switches itself off after 3 minutes.',
      'Into the rig: RC-505 INST 2 with GAIN = INST, or a DI into a MIC input. A plain TS cable is fine.',
    ],
    quick: {
      setup: [
        'Plug in (Taylor): TONE fully up (10, far right) and VOLUME at MIN (far left). Turn the amp/RC-505 input down, plug in, set the amp EQ flat, then raise the guitar VOLUME. Roll TONE back to taste.',
        'Low battery: the tuner display shows "L" at about 4.5 V. Replace both cells together.',
        'Replace the batteries: pinch the two clips on the front of the preamp/tuner unit inward and pull the tray out. Take out both CR2032s and fit two new ones, + side as marked inside the tray. Push the tray back until the clips catch.',
        'Unplug the cable when you stop playing, to save the cells.',
      ],
    },
    manual: { label: 'Taylor ES-B guide (pre-2022, CR2032)', url: 'https://taylorguitars.zendesk.com/hc/en-us/articles/360057003012-ES-B-Pre-2022' },
    sources: [
      { label: 'Taylor GS Mini-e Koa specs', url: 'https://www.taylorguitars.com/guitars/acoustic/gs-mini-e-koa' },
      { label: 'ES-B 2022+ guide (not this guitar)', url: 'https://www.taylorguitars.com/support/electronics/taylor-es-b-acoustic-electronics' },
    ],
    unverified: [
      'Whether the jack switches the preamp on: the pre-2022 guide does not say. Most endpin-jack preamps do, so unplug anyway.',
      'Older GS Mini-e Koa units had different neck/board woods (e.g. sapele neck); the specs above are the current model.',
    ],
  },

  // ───────────────────────────── Basses ─────────────────────────────
  {
    id: 'schecter-stiletto-extreme-4',
    name: 'Stiletto Extreme-4',
    maker: 'Schecter',
    category: 'basses',
    role: 'Main bass (Black Cherry, model 2500): 34" active 4-string. Lives in the bass corner (GTP7000 tuner → Fig Fumb → Fender Rumble 25), mostly played by other people. When Steven plays bass himself it goes through the main rig instead (see /bass#main).',
    io: '1/4" mono out (active)',
    stereo: 'mono',
    power: '9 V battery (clip-in compartment); the jack switches it on',
    midi: null,
    settings: [
      'Specs (Schecter): 34" (863 mm) scale, bolt-on maple neck (Thin C), rosewood board with Vector inlays, 16" radius, 24 X-jumbo frets, Graph Tech XL Black Tusq nut (38 mm), mahogany body with quilted/flamed maple top, Diamond Bass bridge, black chrome hardware.',
      'Electronics: 2× Schecter Diamond Bass humbuckers, active 2-band EQ. Controls: Master Volume / Blend / Bass / Treble.',
      'Strings: Ernie Ball Super Long 2849, .045–.105.',
      'Truss rod: 2-way, 4 mm Allen.',
      'Active output: if the RC-505 INST 2 input clips on GAIN = INST, switch it to LINE.',
    ],
    gotchas: ['Unplug when not playing (the jack turns the preamp on). Carry a spare 9 V: active basses usually go quiet or distorted on a dying battery.'],
    unverified: [
      'Schecter EU\u2019s series blurb says EMG pickups with an EMG 2-band EQ; its spec table says Diamond Bass. Older years may differ: check the pickup covers/cavity.',
      'EQ centre frequencies and boost/cut range are not published.',
    ],
    sources: [
      { label: 'Schecter Stiletto Extreme-4', url: 'https://www.schecterguitars.com/Stiletto-Extreme-4' },
    ],
  },
  {
    id: 'ibanez-gsrm20',
    name: 'miKro GSRM20B-WNF',
    maker: 'Ibanez',
    category: 'basses',
    role: 'Short-scale (28.6") passive bass, Walnut Flat. Easy on the hands, good for writing and the fuzz-bass sound. The natural bass for the main rig: passive, so it hits the board like a guitar (see /bass#main).',
    io: '1/4" mono out (passive, no battery)',
    stereo: 'mono',
    midi: null,
    settings: [
      'Specs (Ibanez): 726 mm / 28.6" scale, GSRM4 maple neck (38 mm nut), okoume body, bound purpleheart board, 22 medium frets, 350 mm radius, B10 bridge (19 mm spacing), black hardware.',
      'Pickups: Dynamix P (neck) + Dynamix J (bridge), passive. Controls from the tail: Tone, Bridge Volume, Neck Volume.',
      'Strings: G-D-A-E .045/.065/.085/.105. Buy extra-short / miKro-length sets: 30" short-scale sets can put the windings on the tuner posts.',
      'Model code: GSRM20B, colour WNF = Walnut Flat (written GSRM20B-WNF; "GSRM20BWNF" is the dealer SKU). Older GSRM20 units have a poplar body and jatoba/rosewood board.',
    ],
    gotchas: ['Factory setups are often rough (truss rod, action, intonation): see the Ibanez maintenance manual.'],
    sources: [{ label: 'Ibanez GSRM20B', url: 'https://www.ibanez.com/usa/products/detail/gsrm20b_2y_07.html' }],
  },
  {
    id: 'fig-fumb',
    name: 'Fig Fumb',
    maker: 'Stone Deaf FX',
    category: 'bassrig',
    role: 'Big Muff-style fuzz with a parametric mid EQ and a footswitchable noise gate. Lives on the bass rig with the Schecter Stiletto: tuner → Fig Fumb → Rumble 25.',
    chainOrder: 2,
    io: '1/4" mono in/out, true bypass; TRS expression input (Stone Deaf EP-1 only)',
    stereo: 'mono',
    power: '9 V center-negative, 2.1 mm Boss-style, 55 mA draw (manual; product page says 9 V 100 mA). Isolated supply recommended. Supply not decided yet: see /power#bass-rig.',
    midi: null,
    settings: [
      'On the Schecter Stiletto Extreme-4 (active). The active output hits the fuzz harder than a passive bass would: start with Fuzz lower and use the bass volume to clean it up.',
      'Controls: Balance (output with volume compensation; unity at noon), Fuzz, Freq 35 Hz–6 kHz, Cut/Boost ±20 dB (unity at noon), 5-position Bandwidth (Q, thin → fat), Gate knob + Noise Gate footswitch, On/Off.',
      'Starting point on bass (not from the manual): Freq around 500–800 Hz with a boost fills the Muff mid-scoop and keeps the bass audible in a mix; Freq low (35–100 Hz) with a cut tightens it. Keep the clean bass blended elsewhere if the lows disappear.',
      'Volume matching: when boosting turn Balance down, when cutting turn it up.',
    ],
    quick: {
      save: ['No presets: knobs only.'],
      exp: 'TRS, works only with the Stone Deaf EP-1 (custom components): wah (boost + thin Q), phaser (cut + thin Q) or tone sweep (medium/fat Q).',
    },
    gotchas: ['The gate does not work in bypass.', 'A normal expression pedal will not work: EP-1 only.'],
    unverified: [
      'The manual\u2019s feature list mentions "foot-switchable channel selection of overdrive and fuzz", described nowhere else: probably copy from another pedal. Check the unit.',
      'Original or Black Edition (revised voicing).',
    ],
    questions: ['Which adapter? The bass corner has its own power, never the board supply. See the options on /power#bass-rig.'],
    sources: [{ label: 'Stone Deaf Fig Fumb', url: 'https://www.stonedeaffx.com/products/fig-fumb' }],
  },
  {
    id: 'tuner',
    name: 'GTP7000 Mini Pedal Tuner',
    maker: 'On-Stage',
    category: 'pedals',
    role: 'Guitar board tuner (one of two; the other is on the bass rig). First in line so tuning is clean.',
    chainOrder: 1,
    io: '1/4" mono in / out, true bypass',
    stereo: 'mono',
    power: '9 V DC, 20 mA (On-Stage); center-negative 2.1 mm (RockBoard; the On-Stage sheet only says "pay attention to the power polarity"). No battery.',
    midi: null,
    settings: [
      'Chromatic, A4 = 430–450 Hz, ±0.5 cent. 4-colour display (regular, strobe or half-strobe per the spec sheet). 3.6 × 1.5 × 1.2", 0.25 lb.',
      'Two units: this one (guitar board, CS11 output 4) and one on the bass rig (Schecter → tuner → Fig Fumb → Rumble 25).',
      'Brand: On-Stage (The Music People, Connecticut). The July 2026 board notes list an "On-Stage tuner" first in the chain, probably this one.',
    ],
    quick: {
      setup: [
        'Power first (9 V DC, check polarity), guitar into INPUT, then press ON/OFF to tune. Press ON/OFF again when done: that is the bypass.',
        'A4 button: reference pitch 430–450 Hz (default 440).',
        'FLAT button: flat modes b, bb, bbb, bbbb (shows notes 1–4 semitones down). Not needed for the C-7 in drop A: chromatic mode reads A directly.',
        'In tune: centre blue meter and both blue triangles. Flat: left meters + left triangle. Sharp: right yellow meters + right triangle.',
      ],
    },
    unverified: [
      'Whether the output is muted while tuning (the instructions do not say; most mini tuners mute).',
      'Polarity: center-negative is from RockBoard\u2019s PedalPedia, not On-Stage. Standard for 9 V pedals; check the label by the jack.',
      'How the display mode (regular / strobe / half-strobe) is selected: not in the instructions.',
    ],
    manual: { label: 'GTP7000 instructions (On-Stage PDF)', url: 'https://on-stage.com/documents/GTP7000_Instructions.pdf' },
    sources: [
      { label: 'On-Stage GTP7000 page (20 mA)', url: 'https://on-stage.com/mini-pedal-tuner' },
      { label: 'RockBoard PedalPedia (center negative)', url: 'https://www.rockboard.de/en/pedalPedia/On-Stage/GTP7000-Mini-Pedal-Tuner/321428314/' },
    ],
  },
  {
    id: 'tuner-bass',
    name: 'GTP7000 Mini Pedal Tuner (bass rig)',
    maker: 'On-Stage',
    category: 'bassrig',
    role: 'Second GTP7000, first on the bass rig: Schecter Stiletto → tuner → Fig Fumb → Rumble 25. Same unit as the board tuner; see that page for the buttons.',
    chainOrder: 1,
    io: '1/4" mono in / out, true bypass',
    stereo: 'mono',
    power: '9 V DC, 20 mA, center-negative (see the board tuner). Supply not decided yet: see /power#bass-rig.',
    midi: null,
    settings: ['Quick reference, specs and manual: /gear/tuner.'],
    questions: ['Which adapter? The bass corner has its own power, never the board supply. See the options on /power#bass-rig.'],
    sources: [{ label: 'On-Stage GTP7000 page', url: 'https://on-stage.com/mini-pedal-tuner' }],
  },
  {
    id: 'fender-rumble-25',
    name: 'Rumble 25 (V3)',
    maker: 'Fender',
    category: 'bassrig',
    role: 'Bass practice combo at the end of the bass rig: Schecter Stiletto → GTP7000 → Fig Fumb → Rumble 25. Steven\u2019s is the V3 (confirmed).',
    chainOrder: 3,
    io: '1/4" instrument input (1 MΩ), 1/8" stereo AUX IN (25 kΩ, not affected by the amp controls), 1/4" PHONES (stereo, 32 Ω minimum; mutes the speaker). No line out, no effects loop, no footswitch.',
    stereo: 'mono amp; stereo headphone out',
    power: 'Mains (IEC cable), 70 W max / 35 W typical. Not a DC device.',
    midi: null,
    settings: [
      'Specs (Fender manual): 25 W into 8 Ω (<0.3% THD, 100 Hz), one 8" Fender Special Design speaker, ported cabinet, 21 lb. Preamp sensitivity 60 mVrms.',
      'Controls: VOLUME (with the Delta-Comp limiter: more volume or harder playing = more compression), OVERDRIVE button (red LED; more VOLUME = more drive), CONTOUR button (−18 dB mid cut at 630 Hz), BASS ±15 dB @ 60 Hz, MID ±15 dB @ 630 Hz, TREBLE ±15 dB @ 6 kHz.',
      'With the Fig Fumb: leave the amp OVERDRIVE and CONTOUR off and the EQ flat; the Fig Fumb already scoops (Muff) and has its own mid control. Use CONTOUR for clean slap / low-volume practice.',
      'AUX IN is mixed after the controls: plug a phone in for play-along tracks and set its level at the phone.',
    ],
    gotchas: ['Headphones in PHONES mute the speaker.', 'No line or DI out: to record the bass, use the RC-505 INST 2 route instead (see /bass).'],
    unverified: ['The manual covers the Rumble 15 and 25 together.'],
    manual: { label: 'Rumble 15/25 owner\u2019s manual (Fender PDF)', url: 'https://www.fmicassets.com/Damroot/Original/10002/237010_bamp_manual_all_revA.pdf' },
    sources: [{ label: 'Fender Rumble 25 page', url: 'https://www.fender.com/products/rumble-25' }],
  },
  {
    id: 'pitch-fork-plus',
    name: 'Pitch Fork+',
    maker: 'Electro-Harmonix',
    category: 'pedals',
    role: 'Polyphonic pitch shifter / harmony: virtual retuning (half-step or whole-step down without touching the Floyd), fifth harmonies, detuned doubles, whammy bends and dives. Right after the tuner, before the HM300. No MIDI: stomp it and pick presets by hand.',
    chainOrder: 2,
    io: '1/4" INPUT (2.2 MΩ), MAIN OUTPUT and AUX OUTPUT (470 Ω each), 1/4" TRS EXP (expression or 0–5 V CV), 1/4" TRS EXT (3-button foot controller). Buffered bypass.',
    stereo: 'mono in; MAIN + AUX outs (the rig uses MAIN only)',
    power: '9 V DC center-negative, 2.1 mm barrel, needs at least 120 mA (EHX manual). Ships with an EHX 9.6 V / 200 mA adapter.',
    midi: null,
    expression:
      'EXP jack: TRS expression pedal (10k linear ideal; wiper on TIP, toe-down on RING) or tip–sleeve 0–5 V CV. EHX lists the M-Audio EX-P as suitable. Per preset, EXP mode routes it to FREQ (pitch bend: SHF1 / SHF2 / BOTH / 1XS2 cross-shift), GLIS (glide rise/fall time) or VOL (levels, blends, crossfades). Not reachable from the MC8, so it has its own pedal: M-Audio EX-P #2 (polarity switch on "M-Audio", range knob fully counter-clockwise) plugged straight into EXP, for bends on preset 14.',
    presets:
      '100 slots: 1–10 factory (restorable), 11–100 empty. LIVE (before slot 1) is a scratch template that resets at power-up. No MIDI recall: PRESET button + VALUE knob, the USER footswitch set to JUMP (chains of presets), or an EXT foot controller.',
    settings: [
      'Two independent pitch voices (SHIFT 1 and SHIFT 2), each ±3 octaves in semitones, plus detune (D.) ±1–99 cents. Separate DRY, SHIFT 1 and SHIFT 2 level knobs. X-MOD: cross-modulation (ring/FM) and S2D2 (adds SHIFT 2\u2019s detune to its interval).',
      'BYPASS footswitch: LATCH mode LATC (toggle on/bypass) or MOME (momentary: hold = glide up/down to the shift at the RISE/FALL rate, 4 ms–8 s; release = back to bypass). USER footswitch: AUXO, SHF1/SHF2 mute, JUMP to a preset, HOLD a glide, or a pseudo-expression crossfade (BLND, 1XF2, 1X2D, D1X2, 1XS2; momentary or latch via TOGL).',
      'Rig presets: 11 = −1/2 (Eb), 12 = −1 (D standard), 13 = detune double, 14 = bend (EX-P #2 in EXP), 15 = momentary dive; 16–21 are optional (squeal, thirds, glide rise, grunge Eb, low fourth for doom, Swedish death pre-drive alt). Octaves, fifths, organ, shimmer and 12-string are on the POG3 (MIDI): /gear/pog3/settings. Every slot with its settings, filters and "my tweaks" notes: /gear/pitch-fork-plus/settings.',
      'EX-P #2 polarity: "M-Audio". EHX wants the wiper on TIP and toe-down on RING; the EX-P\u2019s "M-Audio" position puts the wiper on the tip (EHX suggests "M-Audio EX-P (set to M-Audio)"). "Other" moves the wiper to the ring, which this jack cannot read.',
      'Retuning: the tuner sits before it, so tune the guitar to standard as usual; with preset 11 on, the tuner still reads E while the rig sounds Eb. DRY at 0 in the tuning presets, or you hear both pitches.',
      'In the chain: tuner → Pitch Fork+ → HM300. Pitch shifters track best on a clean, unclipped signal, so it goes before every drive.',
      'Power: CS11 output 6 (250 mA, DIP 4 OFF = 9 V). It needs 120 mA, so 130 mA spare.',
      'Size (EHX): 4.75 × 4.13 × 2.25" = 121 × 105 × 57 mm including knobs and switches. Upright on the board: 105 wide × 121 deep (Stompbox Garden measures 102 W × 121 D × 47 H without knobs).',
    ],
    quick: {
      save: [
        'Save a tweak to the loaded preset: the PRESET button blinks once something differs from the stored preset. Press PRESET (the display shows the current slot; do not turn VALUE), then hold VALUE about 2 s. The PRESET LED blinks, then stays lit = saved.',
        'New preset: PRESET → turn VALUE to LIVE (counter-clockwise past slot 1) → press VALUE to load it → set SHIFT 1 / SHIFT 2 (press the mode button, turn VALUE) and the three level knobs → PRESET → turn VALUE to an empty slot (no dot in the lower right) → hold VALUE 2 s.',
        'LIVE is lost at power-off: save it to a slot first.',
      ],
      select: [
        'PRESET → turn VALUE (the number blinks until loaded) → press VALUE. A dot in the lower right = a stored slot.',
        'USER footswitch = JUMP: set USER → JUMP → target slot, then SAVE the preset (or the JUMP target reverts). Chain 11 → 12 → 11 to flip between −1/2 and −1 with one footswitch.',
        'EXT foot controller (EHX Triple Foot Controller / DigiTech FS3X): MODE cycles mode buttons, UP/DOWN scroll values; in PRESET mode scroll to a slot and tap UP or DOWN to load it. Cannot save.',
      ],
      reset: ['Restore factory presets 1–10: hold PRESET while powering up; the display reads "FACTORY PRESETS RESTORED". Slots 11–100 are kept.'],
      setup: [
        'No MIDI. Nothing to set for the MC8; MIDI channel 9 stays free.',
        'AUX mode: leave it on ALL. Any other AUX setting moves those voices OFF the MAIN output, and only MAIN is wired.',
        'Momentary presets change what BYPASS does (hold = effect). The BYPASS LED stays lit until a FALL glide has finished.',
      ],
      exp: 'TRS, 10k linear ideal, wiper = tip, toe-down = ring (EHX). In this rig: M-Audio EX-P #2, polarity switch "M-Audio", range knob fully counter-clockwise. Also suggested by EHX: EHX Expression, EHX Dual Expression, Moog EP-2/EP-3, Roland EV-5, Boss FV-500L. Or 0–5 V CV on tip–sleeve.',
    },
    gotchas: [
      'No MIDI at all (no DIN, no TRS MIDI, no USB). The MC8 cannot bypass it, load a preset or move its expression, so no MC8 scene turns it off. A tuning preset left on carries into every scene: check the BYPASS LED (off = standard pitch) when you change songs or banks.',
      'The MC8 Pro relay ports could press the EXT jack, but EXT only steps through modes and values relative to where the pedal is, and cannot bypass. Not reliable enough for scenes, so it is not wired.',
      'USER modes that control frequency or volume disable that EXP function, and BLND/1XF2/1X2D/D1X2/1XS2 force BYPASS to latch.',
      'Pitch shifting adds a little latency and some warble on fast low notes; with DRY at 0 (tuning presets) that is all you hear. Fine for chords and riffs; test tight palm-muted metal before a gig.',
    ],
    unverified: [
      'Whether the DRY / SHIFT level knobs are stored per preset. Inferred yes: the manual says LIVE "uses the actual knob positions" and the PRESET LED blinks until "controls are adjusted back to the original stored value". Check after saving preset 11.',
      'Power-up state (bypassed or engaged, which preset): not in the manual. Check once; if it powers up engaged on a tuning preset, store something neutral in the last-used slot before powering off.',
      'EXP heel/toe direction is only stated for FREQ 1XS2 (heel = SHIFT 1, toe = SHIFT 2) and VOL BLND (heel = dry, toe = shifts), so preset 14 uses 1XS2 (SHIFT 1 = D. +1c, SHIFT 2 = 1OCT). SHF1 / SHF2 / BOTH directions are not stated. Leave the EX-P switch on "M-Audio": "Other" puts the wiper on the ring and the sweep stops working properly.',
      'There is no heel/toe range programming on this pedal: the sweep runs between the preset\u2019s own settings (the EXP routing is stored per preset, as the factory presets show).',
      'Latency figure and low-note tracking range: not published.',
      'Jack positions (top or sides): check before packing it tight next to the HM300.',
    ],
    manual: { label: 'Pitch Fork+ manual (EHX PDF)', url: 'https://www.ehx.com/wp-content/uploads/2022/11/pitch-fork-plus-manual.pdf' },
    sources: [
      { label: 'EHX Pitch Fork+ page (size, 120 mA)', url: 'https://www.ehx.com/products/pitch-fork-plus/' },
      { label: 'EHX: M-Audio EX-P "set to M-Audio" (tip = wiper)', url: 'https://www.ehx.com/topic/memory-boy-and-an-expression-pedal/' },
    ],
  },
  {
    id: 'hm300',
    name: 'HM300 Heavy Metal',
    maker: 'Behringer',
    category: 'pedals',
    status: 'incoming',
    role: 'Boss HM-2 clone: the Swedish death metal "chainsaw" distortion (also crust punk / d-beat). It is the distortion, so it runs into a clean or barely-crunchy amp. Manual footswitch only, no MIDI.',
    chainOrder: 3,
    io: '1/4" TS in (500 kΩ) / 1/4" TS out (1 kΩ); electronic (buffered) bypass, not true bypass',
    stereo: 'mono',
    power: '9 V center-negative, 30 mA consumption (Behringer recommends a 9 V 100 mA regulated supply); or a 9 V battery (6LR61)',
    midi: null,
    settings: [
      'Controls: LEVEL, LOW, MID, DIST. Behringer labels the second EQ knob MID; the HM-2 calls it HIGH (the "Color Mix" pair).',
      'Classic HM-2 setting: every knob at max, then back LOW and MID/HIGH off to taste. LEVEL to match the bypassed volume.',
      'It is the distortion: run it into a clean or barely-crunchy ACS1 amp (SWEDEATH, PC 5), never into METAL RHY/TGT or another high-gain preset.',
      'Gate on, a little above the usual 7.3: the SWEDEATH scene sends CC89 = 97 (about 7.6). Full DIST hisses a lot.',
      'C-7 Pro in drop A: turn LOW down (start around 1–2 o\u2019clock instead of max); full LOW on a low A turns to mush. A 6-string in B or C standard takes LOW nearer max.',
      'Also the d-beat / crust punk sound: same settings, played faster and looser.',
      'No MIDI: step on it by hand. MC8 bank 31 M SWEDEATH sets everything else; step off it before leaving the scene, since no other scene can turn it off.',
      'After the tuner and the Pitch Fork+, before the Ridge. In that order the Ridge comes after it, so for this sound the Ridge stays off (see MC8 bank 31 M). The Pitch Fork+ before it can drop the tuning (presets 11/12) under the chainsaw.',
    ],
    gotchas: [
      'With a battery, plugging into IN switches it on (there is no power switch). Unplug the input to save the battery; on the board use the 9 V supply.',
      'Buffered bypass: it stays in circuit when off (so does the Pitch Fork+ before it). If it ever hisses or colours the tone when bypassed, check the supply first.',
    ],
    unverified: [
      'How closely it tracks a real HM-2 is from user comparisons, not Behringer (Behringer only says "head to head with leading products").',
      'Knob label: Behringer\u2019s manual and site say MID; some retailers (e.g. Guitar Center) say HIGH. Check the pedal when it arrives.',
      'Behringer lists the jack as "2 mm"; Thomann says 5.5 × 2.1 mm. A standard Boss-style 2.1 mm plug should fit.',
    ],
    quick: { save: ['No presets: knobs only.'], setup: ['No power switch: plugging into IN turns it on (also the battery LED).'] },
    manual: { label: 'Behringer HM300 manual V3.0 (PDF)', url: 'https://cdn-media.empowertribe.com/2fd3b92b9f9f43e98ecd629748060880/M_BE_0709-ACB_HM300_WW.pdf' },
    sources: [
      { label: 'Behringer HM300 page', url: 'https://www.behringer.com/de/products/0709-ACB' },
      { label: 'Thomann HM300 (5.5 × 2.1 mm, 30 mA)', url: 'https://www.thomannmusic.com/behringer_hm300.htm' },
    ],
  },
  {
    id: 'ridge',
    name: 'Ridge',
    maker: 'Kernom',
    category: 'pedals',
    role: 'Analog multi-overdrive; MOOD morphs the clipping style.',
    chainOrder: 4,
    io: '1/4" mono in/out, relay true bypass; input 1 MΩ (instrument) / 32 kΩ (line), output 100 Ω; ~1.2 ms latency',
    stereo: 'mono',
    power: '9 V center-negative, 250 mA minimum / 300 mA+ recommended (supply rating, no published draw); reverse-polarity protected, no battery, do not exceed 9 V',
    midi: {
      connector: '3.5 mm TRS MIDI In + Out (Out defaults to Thru)',
      trs: 'Type A only',
      defaultChannel: '1',
      plannedChannel: 1,
      setChannel:
        'Unplug. Hold PRESET while plugging in DC (both LEDs blink blue), release. DRIVE picks ch 1/2/3 or learn (send any message on the wanted channel). VOLUME in the same menu: green = THRU, red = OUT. Hold both footswitches to confirm.',
      thru: 'Thru by default. Out mode instead sends knob/exp positions as CC (VOLUME knob in the same power-up menu).',
      bypass: 'CC28 "FS on/off" (manual p.25, range 0–127). The rig sends 127 = on / 0 = off (value meaning per Morningstar).',
      pc: '128 presets. Raw PC0 = internal favorite, PC1–127 = MIDI slots (the manual labels them "PC 1 to 128", favorite = 1). A PC also turns the pedal ON.',
      clock: 'n/a',
      ccs: [
        { cc: 20, param: 'MID', values: '0–127' },
        { cc: 21, param: 'MOOD', values: '0–127' },
        { cc: 22, param: 'VOLUME', values: '0–127' },
        { cc: 23, param: 'POST TONE', values: '0–127' },
        { cc: 24, param: 'PRE TONE', values: '0–127' },
        { cc: 25, param: 'DRIVE', values: '0–127' },
        { cc: 26, param: 'EXP (expression position)', values: '0–127' },
        { cc: 27, param: 'FS preset (footswitch)', values: '0–127' },
        { cc: 28, param: 'FS on/off (engage / bypass)', values: '127 on / 0 off' },
      ],
    },
    expression:
      'Own EXP jack (TRS, "use a stereo cable"; separate from MIDI). Morphs ALL knobs heel→toe (heel = knobs, toe = favorite or the current MIDI preset; custom heel/toe per preset). Dead while the internal favorite is active. Over MIDI: CC26 = EXP position.',
    presets:
      'Save favorite: hold PRESET until white blink. Save MIDI slot: (preset LED off) hold ON/OFF until slow blue blink, then send the PC for the slot.',
    quick: {
      save: [
        'Tweak a MIDI preset: recall it by PC, turn each knob past its stored value (LED goes solid purple = knob live), then hold ON/OFF: saves into the same slot. Holding PRESET instead saves it to the favorite (PC 0).',
        'New MIDI slot: PRESET LED off, hold ON/OFF until the LED blinks slow blue, then send the PC for the slot (fast blue blink = saved). Hold ON/OFF again to cancel.',
        'Favorite: dial it in, hold PRESET until the LED blinks white.',
        'MC8 helper: bank 30 SETUP Q–S send only the Ridge slot PC, for the "send the PC" step.',
      ],
      select: ['Only by MIDI PC (PC 1–127). PRESET toggles favorite ↔ live knobs.', 'Copy a slot: recall it, hold ON/OFF (slow blue), send the target PC.'],
      reset: [
        'Hold both footswitches while plugging in DC; both LEDs blink slow red. Release.',
        'Turn VOLUME and DRIVE to minimum (LEDs blink fast red).',
        'Hold both footswitches to confirm. Erases all presets and resets channel, Thru/Out and input level. Abort: knobs not at minimum, or unplug.',
      ],
      setup: [
        'Second power-up menu: hold ON/OFF while plugging in (LEDs blink yellow). DRIVE = input level (green instrument, default / red line); VOLUME = normal / "punishing voltage" (±15 V swing). Hold both to confirm.',
        'Heel/toe per MIDI preset: recall it, hold both (orange), hold PRESET = heel, set knobs, hold both; hold ON/OFF = toe, set, hold both; hold both to exit.',
      ],
      exp: 'TRS ("stereo cable"). Tip/wiper and pot value not published; Kernom says "any traditional guitar or keyboard expression pedal".',
    },
    gotchas: [
      'A PC turns the pedal on — add CC28=0 in MC8 presets where the Ridge should be off.',
      'User report: can ignore PCs while the internal favorite is lit.',
      'Factory reset also resets the MIDI channel to 1 and Thru/Out to Thru.',
    ],
    unverified: [
      'CC28 value meaning (127 on / 0 off rather than a toggle) is from Morningstar; Kernom only documents the 0–127 range.',
      'EXP tip/wiper and pot value not published.',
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
    category: 'pedals',
    role: 'Analog fuzz (same platform as Ridge) with octave up/down and a ring-mod MOOD zone.',
    chainOrder: 5,
    io: '1/4" mono in/out, relay true bypass; input 1 MΩ, output 100 Ω; ~1.2 ms latency',
    stereo: 'mono',
    power: '9 V center-negative, 250 mA minimum / 300 mA+ recommended (supply rating, no published draw)',
    midi: {
      connector: '3.5 mm TRS MIDI In + Out (Thru default)',
      trs: 'Type A only',
      defaultChannel: '1',
      plannedChannel: 2,
      setChannel: 'Unplug. Hold PRESET while plugging in (LEDs blink blue) → FUZZ picks ch 1/2/3 or learn → hold both footswitches.',
      thru: 'Thru by default (VOLUME knob in the same power-up menu: green Thru / red Out).',
      bypass: 'CC28 "FS on/off" (manual p.23, 0–127); the rig sends 127 / 0.',
      pc: 'Raw PC0 = favorite, PC1–127 = MIDI slots (manual labels "PC 1 to 128"). A PC turns it on.',
      clock: 'n/a',
      ccs: [
        { cc: 20, param: 'ELECTRICITY (octave / ring-mod freq)', values: '0–127' },
        { cc: 21, param: 'MOOD', values: '0–127' },
        { cc: 22, param: 'VOLUME', values: '0–127' },
        { cc: 23, param: 'POST TONE', values: '0–127' },
        { cc: 24, param: 'PRE TONE', values: '0–127' },
        { cc: 25, param: 'FUZZ', values: '0–127' },
        { cc: 26, param: 'EXP (expression position)', values: '0–127' },
        { cc: 27, param: 'FS preset (footswitch)', values: '0–127' },
        { cc: 28, param: 'FS on/off (engage / bypass)', values: '127 on / 0 off' },
      ],
    },
    expression: 'Same as Ridge: own TRS EXP jack, full-knob heel/toe morph. Over MIDI: CC26 = EXP position.',
    quick: {
      save: [
        'Tweak a MIDI preset: recall by PC, turn each knob past its stored value (solid purple = live), hold ON/OFF = same slot (hold PRESET = favorite instead).',
        'New MIDI slot: PRESET LED off, hold ON/OFF until slow blue blink, send the PC (bank 30 SETUP T sends Moho PC 2).',
        'Favorite: hold PRESET until white blink.',
      ],
      select: ['Only by MIDI PC 1–127; PRESET toggles favorite ↔ live.'],
      reset: [
        'Hold both footswitches while plugging in; LEDs blink slow red. Release.',
        'VOLUME and FUZZ to minimum (fast red).',
        'Hold both footswitches. Erases presets, channel and Thru/Out.',
      ],
      exp: 'TRS ("stereo cable"); wiring and pot value not published.',
    },
    gotchas: [
      'Ships on ch 1 like the Ridge and Elipse — change it before chaining or all three answer the same PCs.',
      'ELECTRICITY: left = octave down, centre = none, right = octave up; in the last MOOD zone it becomes the ring-mod frequency.',
      'MOOD zone 1 is under-biased / gated up to about 9 o\u2019clock.',
      'No input-level / punishing-voltage power-up menu on the Moho (the Ridge has one).',
    ],
    unverified: ['CC28 value meaning (Kernom documents only the 0–127 range).', 'EXP wiring / pot value.'],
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
    category: 'pedals',
    role: 'Multi-modulation: MOOD morphs harmonic/full trem → rotary → chorus/vibrato → flanger → phaser → vibe. SWIRL adds phaser or drive.',
    chainOrder: 6,
    io: '1/4" mono in/out, relay true bypass (~1.2 ms DSP latency); universal instrument/line input 1 MΩ, output 100 Ω',
    stereo: 'mono',
    power: '9 V center-negative, 150 mA minimum / 200 mA+ recommended (manual; Kernom FAQ says 250 mA for all three)',
    midi: {
      connector: '3.5 mm TRS MIDI In + MIDI Out',
      trs: 'Type A only',
      defaultChannel: '1',
      plannedChannel: 3,
      setChannel:
        'Unplug. Hold PRESET while plugging in (LEDs blink blue). SWIRL picks ch 1/2/3; for 4–16 put SWIRL in the fourth quadrant and send any message on the wanted channel. Hold both footswitches to confirm.',
      thru: 'Thru by default (SPEED knob in the same PRESET power-up menu: green Thru / red Out). In Out mode incoming MIDI is NOT passed on — keep Thru if chaining past it.',
      bypass: 'CC28 "FS ON/OFF" (in the manual\u2019s CC table, values not given); the rig sends 127 / 0.',
      pc: 'PC0 = favorite, PC1–127 MIDI slots; PC1–10 hold factory presets (1 Harm Trem … 10 Full Vibrato).',
      clock: 'Tap mode (CC85) by default; clock mode is a power-up setting (hold ON/OFF, SWIRL max = clock). Mutually exclusive.',
      ccs: [
        { cc: 20, param: 'SHAPE', values: '1–127' },
        { cc: 21, param: 'MOOD', values: '1–127' },
        { cc: 22, param: 'SPEED', values: '1–127' },
        { cc: 23, param: 'DEPTH', values: '1–127' },
        { cc: 24, param: 'MIX', values: '1–127' },
        { cc: 25, param: 'SWIRL', values: '1–127' },
        { cc: 26, param: 'EXP (expression position)', values: '1–127' },
        { cc: 27, param: 'FS preset (footswitch)' },
        { cc: 28, param: 'FS ON/OFF (engage / bypass)', values: '127 on / 0 off' },
        { cc: 85, param: 'Tap tempo (send ≥2×)', values: '127' },
        { cc: 86, param: 'Subdivision', values: '10 = 1:4 · 20 = 1:2 · 30 = 2:3 · 50 = 1:1 · 60 = 4:3 · 70 = 3:2 · 90 = 2:1 · 100 = 3:1 · 110 = 4:1 · 120 = 6:1' },
      ],
    },
    expression: 'Own TRS EXP jack; full-knob heel/toe morph (Kernom tip: save fast rotary as favorite, morph slow→fast). Over MIDI: CC26 = EXP position.',
    quick: {
      save: [
        'Tweak the current MIDI preset: recall by PC, re-activate the knobs you change, hold ON/OFF = same slot (hold PRESET = favorite).',
        'You cannot save a tweak straight into a different slot: copy first (recall, hold ON/OFF, send target PC), then edit.',
        'New MIDI slot: PRESET LED off, hold ON/OFF (slow blue), send PC 0–127 (fast blue = saved).',
        'Favorite: hold PRESET until the LEDs blink white (about 2 s).',
      ],
      select: [
        'Only by MIDI PC. Factory presets on PC 1–10: 1 Harmonic Trem · 2 Full Trem · 3 Fast Rotary · 4 Classic Analog Chorus · 5 Wide Tri Chorus · 6 Jet Flanger · 7 90° Phaser · 8 60\u2019s Vibe · 9 Phaser Madness · 10 Full Vibrato. Saving to 1–10 overwrites them (the rig uses 4 and 8).',
      ],
      reset: [
        'Unplug, hold both footswitches while re-plugging (slow red). Release.',
        'SPEED and SWIRL to minimum (fast red).',
        'Hold both until the LEDs go off.',
      ],
      setup: [
        'Footswitch mode: both footswitches at power-up, SWIRL max (ON/OFF blinks white), then SPEED min = standard (acts on release, default) / max = reactive (acts on press but disables ALL preset saving). Hold both.',
        'Tap vs clock: hold ON/OFF while plugging in (red), SWIRL max = MIDI clock / min = tap (default). Hold both.',
      ],
      exp: 'TRS ("stereo cable"); wiring and pot value not published.',
    },
    gotchas: [
      'CC range is 1–127 (not 0).',
      'CC86 subdivision is not stored in presets but survives power cycles — send CC86=50 to reset.',
      'If the knobs seem dead, check the EXP pedal is not parked at toe.',
      'Reactive footswitch mode disables preset saving.',
    ],
    unverified: ['CC28 values (Kernom lists CC28 without a range).', 'CC85 value (manual: send it 2+ times in rhythm; 127 is safe).'],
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
    category: 'pedals',
    role: 'Polyphonic pitch generator, not just octaves: five voices (−2 oct, −1 oct, a fifth above, +1 oct, +2 oct) plus dry, each with its own level and pan, with filter, attack, detune, 100 presets.',
    chainOrder: 7,
    io: '1/4" mono in; stereo L/R outs (per-voice pan) + buffered DIRECT out',
    stereo: 'mono in → stereo capable out',
    power: '9 V center-negative, 300 mA draw (manual); max 10.5 V; ships with an EHX 9.6 V / 500 mA supply',
    midi: {
      connector: '5-pin DIN MIDI In + MIDI Out (Out = thru only). USB-C is for the EHXport editor.',
      defaultChannel: 'OMNI (all channels!)',
      plannedChannel: 4,
      setChannel: 'NavCoder up → Global Settings → MIDI → MIDI Channel. Also turn MIDI Thru ON.',
      thru: 'MIDI Thru is OFF by default — turn it on or the NightSky behind it gets nothing.',
      bypass: 'CC79 = 0 bypass / 1–127 on. Manual PCs: 125 = EFFECT OFF, 126 = EFFECT ON (raw 124/125 if raw = manual − 1).',
      pc: 'Manual numbering: PC 1–100 load presets; 122 EFFECT toggle, 123/124 PRESET down/up, 125 off, 126 on, 127 Preset↔Live toggle, 128 Live. Raw = manual − 1 (inferred). Safer: CC81 value 0–99 = load preset (value+1) and turn ON; CC82 = load and bypass.',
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
        { cc: '122 (ch16)', param: 'Local control', values: '0 off / 1 on (default on)' },
        { cc: '124 (ch16)', param: 'Omni off', values: '0–127' },
        { cc: '125 (ch16)', param: 'Omni on', values: '0–127' },
      ],
    },
    expression:
      '1/4" TRS EXP in, 10k–100k pot, wiper on TIP; or CV 0–5 V on a TS plug (never above 5 V). EHX lists EHX Expression / Dual Expression / Next Step, Boss FV-500L, Moog EP-3 and M-Audio EX-P. Modes (hold EXP 2 s): Volume (default), Crossfade (heel/toe preset morph), Warp (whammy bend), Filter, Freeze+Gliss, Freeze+Volume; plus Reverse, No-Pedal Value and Calibration. Over MIDI the MC8 drives it with CC4.',
    presets: '100 user presets (1–10 factory). Save: hold NavCoder ~1 s. Recall: PRESET footswitches, PC, or CC81/82.',
    quick: {
      save: [
        'Hold the NavCoder centre just over 1 s. Empty slot: "Preset Saved". Occupied slot: choose Save (same number) or Save As (pick another), or Cancel.',
        'Shortcut from a home screen: NavCoder up, right, right (Global → Presets → Save Preset) saves immediately.',
        'Over MIDI: CC80 value n saves to preset n+1.',
      ],
      select: [
        'Footswitches: in LIVE, press PRESET ▲/▼ once to load the current number, then each press steps and loads (hold to scroll).',
        'NavCoder: rotate to the number, press the centre.',
        'Both PRESET footswitches (or a centre press while loaded) unload the preset and go back to LIVE.',
        'PRESET LED: solid = loaded, blinking = edited, off = LIVE.',
      ],
      reset: [
        'NavCoder up (Global) → Factory Settings → Restore.',
        'Pick Presets 1–10 (default: only rewrites 1–10), Expression, Display, or All Settings (erases all 100 presets and every global, then restarts).',
        'Back up with EHXport first.',
      ],
      setup: [
        'Global → MIDI: MIDI Channel 4 (default Omni), MIDI Thru ON (default Off), MIDI Keyboard Off (default; On makes notes on its channel play the voices).',
      ],
      exp: 'TRS, tip = wiper, 10k–100k (EX-P works). CV 0–5 V on TS.',
    },
    gotchas: [
      'Ships in OMNI — it will react to every other pedal\u2019s PCs until you give it a channel.',
      'Never send anything on ch 16 down this chain: POG3 treats CC122/124/125 on ch 16 as system commands (CC122 = 0 = Local Off freezes the panel).',
      'Raw PC numbering is one lower than the manual\u2019s table (inferred). CC81/82 avoid the off-by-one (manual: "send data value 00 to load Preset 1").',
      '"Last source wins": after a preset load, touching a slider takes over from the stored value (LED blinks). Same for MIDI, EXP and EHXport.',
      'FOCUS must be on for Warp/Freeze to move the +1/+2 voices; −2, −1 and the fifth always warp.',
      'SPREAD skips the two sub-octave voices. DETUNE only moves +1/+2 (and DRY with DRY DETUNE on); CC1 and CC119 both drive it.',
    ],
    unverified: [
      'Raw PC = manual PC − 1 (inferred from the manual listing "PC 128").',
      'Whether a preset PC also turns the effect on (CC81 does).',
      'Whether USB-C works as class-compliant MIDI.',
      'Plug size (standard 2.1 mm assumed).',
    ],
    manual: { label: 'POG3 manual (PDF)', url: 'https://www.ehx.com/wp-content/uploads/2024/07/POG3_manual_web_v1.pdf' },
    sources: [{ label: 'EHX POG3 page', url: 'https://www.ehx.com/products/pog3/' }],
  },
  {
    id: 'tensor',
    name: 'Tensor',
    maker: 'Red Panda',
    category: 'pedals',
    role: 'Tape stop / reverse / time-stretch / pitch shift / live sampler-looper.',
    chainOrder: 8,
    io: 'Default mono in → stereo out on a TRS output jack (L = tip, R = ring). Serial ≥ 067000 only: units below 67000 are mono in / mono out.',
    stereo: 'mono in → stereo out (TRS)',
    power: '9 V center-negative, 2.1 mm, 220 mA draw (manual spec); panel and product page say 250 mA supply',
    midi: {
      connector: 'USB Mini-B (class-compliant) or the 1/4" CTRL jack set to TRS MIDI In',
      trs: 'Tip active (tip = data, ring unused). MC8 Omniport mode "MIDI Out – Tip Active".',
      defaultChannel: '1',
      plannedChannel: 5,
      setChannel: 'Web editor → Config tab over USB (Chrome), or SysEx F0 00 02 23 08 12 <ch-1> F7.',
      thru: 'None. No TRS MIDI out — nothing can be chained after it.',
      bypass: 'CC88 < 64 bypass / ≥ 64 on',
      pc: '31 presets, recalled by PC (the rig assumes PC0–30).',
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
        { cc: 31, param: 'Pitch glide rate (time per octave)', values: '0 min … 127 max' },
        { cc: 62, param: 'Play once', values: '≥64' },
        { cc: 65, param: 'Forward ↔ SPEED knob', values: '0–63 forward / 64–127 knob' },
        { cc: 66, param: 'Full speed ↔ TIME & PITCH knobs', values: '0–63 full speed / 64–127 knobs' },
        { cc: 76, param: 'Toggle Speed', values: '<64 neutral / ≥64 knob' },
        { cc: 77, param: 'Toggle Time', values: '<64 neutral / ≥64 knob' },
        { cc: 78, param: 'Toggle Pitch', values: '<64 neutral / ≥64 knob' },
        { cc: 79, param: 'Toggle Random', values: '<64 off / ≥64 knob' },
        { cc: 80, param: 'HOLD footswitch (send gated 127/0)', values: '≥64 press / <64 release' },
        { cc: 81, param: 'ON footswitch (gated)', values: '≥64 press / <64 release' },
        { cc: 85, param: 'HOLD momentary/latching', values: '<64 mom / ≥64 latch' },
        { cc: 86, param: 'ON momentary/latching', values: '<64 mom / ≥64 latch' },
        { cc: 87, param: 'Hold/Sample (deprecated, use 112–117)', values: '127 rec · 96 dub · 64 play · 48 one-shot · 24 stop · 0 live' },
        { cc: 88, param: 'Bypass (receive only)', values: '<64 bypass / ≥64 on' },
        { cc: 90, param: 'Drift (receive only)', values: '<64 off / ≥64 on' },
        { cc: 112, param: 'Loop record', values: '≥64' },
        { cc: 113, param: 'Loop overdub', values: '≥64' },
        { cc: 114, param: 'Loop play / retrigger', values: '≥64' },
        { cc: 115, param: 'One-shot play', values: '≥64' },
        { cc: 116, param: 'Stop loop', values: '≥64' },
        { cc: 117, param: 'Clear loop → live', values: '≥64' },
      ],
    },
    expression:
      'Shares the single CTRL jack with TRS MIDI (one function at a time). Tip = wiper (0–3.3 V), ring = 3.3 V reference, sleeve = ground; 5–25k linear. Because the MC8 uses CTRL for MIDI, expression has to come from the MC8 as CC4. Custom heel/toe (up to 6 params) is stored per preset.',
    presets: '31 presets. Save: hold HOLD+ON a few seconds, then send the PC; or SysEx / web editor. Presets store knobs, toggles, exp assignment, decay, glide.',
    quick: {
      save: [
        'Hold HOLD + ON together for several seconds, then send a PC: the current sound saves to that slot. The MC8 sends PC 0 (AMBIENT) and PC 1 (GLITCH) for slots 1–2.',
        'Or web editor → Preset tab (Chrome, https, firmware ≥ 1.2.0), or SysEx F0 00 02 23 08 13 <slot> F7.',
      ],
      select: ['Only by MIDI PC (31 slots), a remote switch on CTRL, or the web editor. No front-panel preset selection. Right LED blinks green on load.'],
      reset: [
        'Configuration only (presets survive). Unplug; set HOLD and DIR toggles down.',
        'Hold ON while plugging in (right LED solid white).',
        'Flip HOLD and DIR up (left blinks green, right solid blue). When both LEDs cycle through all colours, power-cycle.',
        'After a reset, re-do Ctrl Port = "MIDI In (TRS)" + Save in the web editor, and the MIDI channel.',
      ],
      exp: 'CTRL jack: tip = wiper 0–3.3 V, ring = 3.3 V out, sleeve = ground, 5–25k linear. Configure heel/toe: hold ON while plugging in the pedal (yellow ×3), rock heel/toe setting knobs, hold ON 3 s to save.',
    },
    settings: [
      'One-time: web editor → Ctrl Port → "MIDI In (TRS)" → click Save (LED blinks green). Unsaved = lost at power-off.',
      'EX-P straight in (if ever used without MIDI): polarity "M-Audio", range knob fully counter-clockwise.',
    ],
    gotchas: [
      'Plain DIN→TRS cables can pick up ground-loop noise (CTRL jack has no optocoupler).',
      'Lehle MIDI Junction / Type B adapters do not work.',
      'Use gated (press 127 / release 0) MC8 messages for CC80/81.',
      'Stereo halves the hold time (9.4 s mono → 4.7 s stereo).',
      'Bypass mode defaults to Auto: DSP bypass when ON is momentary, analog when latching. Kill Dry mutes the dry signal even in bypass.',
      'Over TRS MIDI the web editor can send but cannot read the pedal state (use USB to read).',
      'TIME compression only works on loop playback, not live.',
    ],
    unverified: [
      'Serial number of this unit (below 67000 = mono in and mono out).',
      'PC numbering 0–30 vs 1–31, and what a PC to an empty slot does (manual only says "31 presets").',
      'Ring unused for TRS MIDI (manual only says "tip active").',
    ],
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
    category: 'pedals',
    role: 'Time-warped reverb synthesizer: shimmer/glimmer, drive, filter, freeze, morph, 8-step sequencer.',
    chainOrder: 9,
    io: '1/4" stereo in/out (LEFT IN for mono), INST/LINE switch',
    stereo: 'stereo in / stereo out',
    power: '9 V center-negative, 2.1 mm, 300 mA minimum supply (Strymon publishes no measured draw); maximum 9 V',
    midi: {
      connector: '5-pin DIN MIDI In + Out, USB, and the EXP jack can be set to TRS MIDI',
      trs: 'Type A (tip = receive) if using the EXP jack — but the DIN In is simpler.',
      defaultChannel: '1',
      plannedChannel: 6,
      setChannel: 'Hold INFINITE at power-up → SPEED knob: green 1, amber 2, red 3, blue = learn from the next PC (use blue for ch 6).',
      thru: '5-pin "MIDI Through" (PRESET 6 in globals): default On = own messages only; set RED = Through to pass MIDI downstream. Send CC (PRESET 4) and Send PC (PRESET 5) default Off; leave them off.',
      bypass: 'CC102 = 0 bypass / 1–127 on',
      pc: '300 locations 0–299 via CC0 bank (0: PC 0–127, 1: 128–255, 2: PC 0–43 = 256–299); the 16 onboard presets ARE bank-0 PC 0–15 (green 1–8, amber 9–16). Always powers up in bank 0. Bank-0 PC127 = Manual (live knobs, cannot store).',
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
      '1/4" TRS EXP jack (factory mode = Expression). Strymon wants ≥ 25k, so the Hotone 25K is the matched pedal (the EX-Ps go to the MC8 and the Pitch Fork+). Heel/toe sweeps any knobs between two settings, stored per preset: see "Set expression heel/toe" below. MIDI CC100 does the same sweep only if MIDI Expression (CC60) is ON in that preset.',
    expSetup: {
      steps: [
        'Once, in globals: hold INFINITE while connecting power, release when the three footswitch LEDs light. Turn REVERB until the INFINITE LED is GREEN (EXP jack = Expression, the factory default). Press any footswitch to exit.',
        'Plug the Hotone 25K EXP OUT into the NightSky EXP jack with a TRS cable.',
        'Load the preset to set up (PRESET 1–8; press the lit button again for amber 9–16), e.g. onboard 1.',
        'Hold PRESET 1 and PRESET 8 together for one second, until all eight PRESET buttons flash GREEN.',
        'Rock the pedal back to HEEL. Buttons 1–4 flash GREEN. Turn the knobs to the heel sound; once a knob moves, 1–4 flash RED.',
        'Rock the pedal forward to TOE. Buttons 5–8 flash GREEN. Turn the knobs to the toe sound; once a knob moves, 5–8 flash RED.',
        'Press a PRESET button to store and exit (the manual says any; press the lit one to be safe). The buttons stop flashing.',
      ],
      save: [
        'Heel/toe lives in the preset, so save the preset afterwards or it is lost when another preset loads: hold FAVORITE until it flashes blue, release, then press FAVORITE again to save to the current slot.',
        'Strymon: expression settings are "saved and recalled as part of the onboard favorite setting and MIDI accessible presets". Each preset has its own heel/toe; a preset without one ignores the pedal.',
        'Knobs not turned during setup are not swept. Unplugging the pedal leaves the preset at its saved knob settings.',
      ],
      morph: [
        'MORPH is separate from heel/toe. It is a third knob set per preset, reached by holding the ON footswitch (or MC8 bank 3 G MORPH, CC36): NightSky glides from the current sound to the morph sound at the Morph Speed, and back on release.',
        'Set the morph sound: hold PRESET 2 and PRESET 7 until 1–8 flash GREEN, set the knobs, press any PRESET to exit. Morph Speed: hold ON and turn REVERB. Then save the preset.',
        'Use them for different jobs: heel/toe for a gradual swell under your foot, MORPH for a momentary "throw" (a huge decay or shimmer jump) without moving the pedal. If both are set on the same knob, which wins is not documented: keep MORPH on knobs the pedal does not sweep (e.g. pedal = MIX/DECAY, morph = SIZE/PITCH or LOW CUT).',
      ],
      presets: [
        { preset: 'Onboard 1 · room (PC 0)', use: 'HOME A, CLEAN, HARDCORE RHYTHM, GRUNGE, PUNK LEAD', heel: 'Saved sound: MIX ~25%, DECAY ~30%, SHIMMER off', toe: 'MIX ~45%, DECAY ~55%. A small lift for a chorus or a ringing last chord, still a room' },
        { preset: 'Onboard 2 · lead plate (PC 1)', use: 'HOME C LEAD, METAL C/N, HARDCORE C/M, GRUNGE C', heel: 'Saved plate: MIX ~30%, DECAY ~45%', toe: 'MIX ~55%, DECAY ~75%, HIGH CUT a little brighter. Push for long held notes; back off for fast runs' },
        { preset: 'Onboard 3 · shimmer (PC 2)', use: 'HOME E OCTAVE', heel: 'Shimmer level 0, MIX ~30%: a plain hall under the POG3 organ', toe: 'Shimmer level ~60%, MIX ~60%, DECAY ~80%. Fades the shimmer in instead of having it always on' },
        { preset: 'Onboard 4 · huge pad (PC 3)', use: 'HOME F AMBIENT, HARDCORE B BREAKDOWN, DOOM A–D', heel: 'MIX ~25%, DECAY ~30%, SHIMMER off (the classic starter from the expression plan)', toe: 'MIX ~70%, DECAY ~90%, shimmer level ~60%. Toe down before FREEZE for the biggest frozen chord' },
        { preset: 'Onboard 5 · dark (PC 4)', use: 'HOME G GLITCH (under the Tensor)', heel: 'Saved sound: HIGH CUT low, MIX ~35%', toe: 'MIX ~60%, DECAY ~85%, HIGH CUT opened. A dark wash that brightens as you push' },
      ],
      notes: [
        'Starting points, not from Strymon. NightSky knobs have no numbers: the % values are rough knob positions from fully counter-clockwise.',
        'Set heel to the preset\u2019s normal sound. Then the pedal parked heel-down sounds exactly like the MC8 scene that loaded it.',
        'The MC8 does not touch the Hotone: it only loads the preset (PC) and can send CC100 from Omniport 4 if you ever move the Hotone there.',
      ],
    },
    presets: 'Sequencer: hold INFINITE to enter; 8 steps of Size/Pitch with glide; FAVORITE taps tempo (or runs it on clock). Loading a preset stops the sequence.',
    quick: {
      save: [
        'Hold FAVORITE until its LED flashes blue, release.',
        'Then: press FAVORITE again = save to the current location (also a MIDI-selected one); or press a PRESET button 1–8 then FAVORITE (press the same PRESET twice first for the amber bank 9–16); or send a PC to save there.',
        'INFINITE exits without saving. A save stores knobs, switches, Live Edit functions (incl. MIDI clock + MIDI expression), expression heel/toe, morph and the sequence.',
      ],
      select: ['PRESET 1–8 recalls an onboard preset (press the lit button again to switch green 1–8 ↔ amber 9–16). FAVORITE toggles preset ↔ live knobs. MIDI: PC 0–15 = onboard 1–16.'],
      reset: [
        'Hold ON while powering up; release when the ON LED flashes.',
        'Turn LENGTH 0 → 100% and back, twice. FAVORITE goes amber, red, amber; all LEDs flash red; it restarts.',
        'The Quick Start says this replaces all presets with factory defaults: assume presets are wiped.',
      ],
      setup: [
        'Globals: hold INFINITE while powering up, release when all three LEDs light. SPEED = MIDI channel (blue = learn from next PC → use for ch 6). LENGTH = TRS MIDI out (On / Through / Off). PRESET 6 = DIN Through (red). PRESET 1 = True/Buffered bypass. Press any footswitch to exit.',
        'Live Edit (saved per preset): hold PRESET 1 + 4. Turn SPEED = Respond to MIDI clock (green On); LOW CUT = MIDI expression (On). Equivalent CC63 / CC60.',
        'EXP jack mode (REVERB knob in globals): green Expression (default), blue MIDI, red Preset up/down, white section bypass.',
      ],
      exp: '1/4" TRS, ≥ 25 kΩ pot (Hotone 25K, Moog EP-3, Mission EP-25K). Heel/toe: hold PRESET 1 + 8 for 1 s, heel → set knobs, toe → set knobs, press any PRESET to store (per preset).',
    },
    gotchas: [
      'Enabling Persist (spillover) forces Buffered Bypass.',
      'A sequence needs at least 2 active steps; unlit steps are skipped, not rests. Max step 2000 ms.',
      'CC60 (MIDI exp) and CC63 (clock) are OFF by default and saved per preset — send them in the MC8 bank-enter messages or save them into each preset.',
      'Manual contradicts itself on the TRS MIDI Output default — if the EXP jack is ever used for MIDI-in only, set it Off.',
      'EXP/TRS jack has no opto-isolator; possible ground-loop tick if used for MIDI.',
    ],
    unverified: [
      'How clock maps to step length.',
      'Whether a PC engages a bypassed NightSky (the plan sends CC102 = 127 after every PC anyway).',
      'TRS-MIDI Type A and EXP tip = wiper are not stated by Strymon.',
    ],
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
    category: 'pedals',
    role: 'Amp + cab/IR simulator; the board\u2019s "amp". Stereo, with separate L/R amps and cabs if wanted.',
    chainOrder: 10,
    io: '2× 1/4" TS in (1.1 MΩ), 2× 1/4" TS out (220 Ω) (mono/mono, mono/stereo, stereo/stereo) + headphone out, USB-C',
    stereo: 'stereo in / stereo out',
    power: 'Isolated 9 V center-negative, 300 mA minimum (supply rating, no published draw); no daisy chains',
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
    quick: {
      save: [
        'Hold Bypass + Boost until the preset LED blinks (the LED turns purple while a preset is modified). Boost settings save the same way.',
        'Menu route: Global Sound (Left + Middle encoders) → Preset, hold the Right encoder 3 s → Overwrite (also Copy / Paste / Swap).',
        'The MC8 re-sends boost (CC31) and gate threshold (CC89) on every scene, so saving those has no effect; amp, cab, EQ, gain and room save normally.',
      ],
      select: [
        'Press and release Bypass + Boost together: Red → Green → Blue in the current bank.',
        'Bank: Global Sound (Left + Middle) → Preset → Middle encoder picks the bank (press) → Right encoder picks the preset (press) → Left + Middle to exit.',
        'MIDI PC 0–127 reaches every slot (A Red = 0, A Green = 1 … ). Boots into the last-used preset.',
      ],
      reset: [
        'Hold both stomps while applying power; keep holding ~10 s ("Factory reset, hold both stomps 10 seconds"). Release when told.',
        'Wait ~45 s ("Updating preset storage"). Custom presets are erased; back up IRs too (the manual does not say whether IRs survive).',
      ],
      setup: [
        'MIDI channel: Global Preferences (Middle + Right encoders) → MIDI → Chnl 7; Middle + Right again to exit.',
        'Gate: Global Sound (Left + Middle) → Gate → Threshold / Release.',
        'Out EQ (HPF 20–200 Hz, LPF 20 kHz–1 kHz) and Amp EQ (Presence = 5 kHz shelf up to +10 dB, Resonance = 90 Hz peak up to +12 dB) are stored per preset.',
      ],
    },
    settings: [
      'Noise gate: Global Sound menu (press Left + Middle encoders) → Gate → Threshold / Release. Steven tested threshold 7.3 with the C-7 Pro: clean.',
      'The ACS1 sits after the NightSky and Tensor, so its gate also cuts reverb tails, freezes and holds. Rule: gate ON in heavy presets, OFF in clean/ambient ones. Every MC8 scene sends CC89 right after the ACS1 PC (93 = on, 0 = off), so it works whether or not the gate is stored per preset.',
      'Presets to create for the genre banks: see /genres#presets (Bank B Red = PC 3 onward; Bank A Red/Green = PC 0/1 stay as HOME uses them).',
    ],
    gotchas: [
      'Level, gain and EQ are split into L and R CCs. A single CC only moves one side, so MC8 messages and expression targets send the pair.',
      'Room level has no CC; only room type (102) and decay (103). Out EQ HPF/LPF have no CC either.',
      'Factory reset wipes custom presets (manual); back up IRs first in case it takes them too.',
      'No gate on/off CC: only threshold (CC89) and release (CC90). The plan turns the gate "off" with threshold 0.',
    ],
    unverified: [
      'TRS Type A, and even the 3.5 mm connector: the manual only says MIDI "IN" and "THRU".',
      'CC30 bypass values/polarity (manual prints "0–5"); 0 = bypass / 127 = on is the working assumption.',
      'Room type CC102 0/1/2 = Room/Hall/Spring (manual order 1/2/3).',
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
    category: 'pedals',
    role: 'Tabletop 5-track loop station + mixer hub: guitar, vocal mic and synth all land here; drives the FRFR and headphones.',
    chainOrder: 11,
    io: '2× XLR mic (48 V phantom), INST 1 L/R + INST 2 L/R (1/4"), MAIN L/R, SUB 1 L/R, SUB 2 L/R, PHONES, 2× CTL/EXP (TRS)',
    stereo: 'stereo',
    power: 'Own Boss PSB-1U adapter only (DC 9 V, 2.0 A, center-negative). Draw 1.0 A with phantom on, 0.9 A without. Never on the pedalboard supply.',
    midi: {
      connector: '5-pin DIN MIDI In + Out, USB-B (MIDI + audio)',
      defaultChannel: 'RX CH CTL 1 (RHYTHM 10, VOICE 1, TX CH = RX CTL)',
      plannedChannel: 8,
      setChannel: 'MENU → MIDI → RX CH CTL = 8, TX CH = RX CTL. Leave RX CH RHYTHM at 10.',
      thru: 'THRU MIDI IN → MIDI OUT (the DIN chain continues to the KeyStep); factory default is OFF, so this must be changed. THRU USB IN = OFF.',
      bypass: 'n/a',
      pc: 'PC 0–98 = memories 01–99 (current manual eng04; the older eng02 said 1–99). Bank select is ignored. Set PC OUT = OFF (factory ON).',
      clock:
        'Follows the MC8 (the rig clock master): SYNC CLOCK = MIDI, SYNC → OUT = OFF, SYNC START = OFF. Factory defaults are AUTO / OUT ON / START ALL, so all three are real changes. Options: SYNC CLOCK AUTO (MIDI > USB > internal) / INTERNAL / MIDI / USB; SYNC START OFF / ALL / RHYTHM.',
      ccs: [
        { cc: '1–31, 64–95', param: 'Receivable CCs — only via ASSIGN 1–16 (per memory). No fixed CC map.' },
        { cc: 'ASSIGN', param: 'SOURCE = MIDI CC#nn, SOURCE MODE = MOMENT or TOGGLE, ACT LO/HI 0–127, TARGET (+ MIN/MAX) = e.g. TRK1 REC/PLY, CUR.TRK STOP, ALL ST/STP, TAP TEMPO, UN/RED, CLEAR…' },
        { cc: '1–31, 64–127 (out)', param: 'ASSIGN can also transmit these CCs as a TARGET' },
      ],
    },
    expression:
      'Two CTL/EXP TRS jacks (one EXP or two footswitches each). Boss officially lists only FV-500H/L, EV-30, EV-5; others at your own risk.',
    settings: [
      'Guitar: ACS1 L/R → INST 1 L/MONO + R (line-level pedal output; try the +20 dBu max-level setting).',
      'Vocal (mic stand, off the board): Pyle PDMIC58 → Echo Master → XLR → MIC 1 with phantom power OFF. The Echo Master output is close to mic level, so a MIC input is the right place; +48 V would go into the Echo Master output, which needs none.',
      'Synth: Volca Keys (3.5 mm) → INST 2 L/MONO, MENU → INPUT → SETUP → INST2 GAIN = LINE. Steven\u2019s own bass goes through the board into INST 1 like the guitar (see /bass#main); INST 2 (GAIN = INST) is the board-free alternative.',
      'MENU → INPUT → DYNAMICS → INST 1 NS / INST 2 NS (noise suppressor while loop recording) default to 40. Set INST 1 NS to 0 so recorded loops keep the NightSky/Tensor tails; the ACS1 gate already cleans up the heavy presets.',
      'Per track (press the TRACK button): INPUT turns MIC 1/2, INST1 L/R, INST2 L/R and RHYTHM on/off for that track\u2019s recording, so a bass track can record only INST 2.',
      'Build one "template" memory with ASSIGN 1–8 (see MC8 → Looper bank) and copy it to every memory you use.',
    ],
    gotchas: [
      'Only CC 1–31 and 64–95 can be received.',
      'ASSIGNs live in the memory — WRITE the memory or they are lost.',
      'With SYNC CLOCK = AUTO any incoming clock (e.g. echoed back through the MC8) takes over the tempo.',
      'Tempo cannot change while recording/overdubbing.',
      'Factory CLOCK OUT = ON and PC OUT = ON plus THRU MIDI IN = OFF means the KeyStep downstream would get the RC-505\u2019s clock and PCs, not the MC8\u2019s. Change all three.',
      'The owner\u2019s manual also says clock "is output at all times", contradicting the SYNC OUT setting: check the KeyStep follows the MC8 tempo after setting OUT = OFF.',
      'With SYNC START = ALL (default) an incoming MIDI Start plays every track.',
      'Tracks with 1SHOT = ON or LOOP SYNC = OFF do not send Start/Stop.',
      'Per-memory CTL/EXP settings and ASSIGNs need WRITE.',
    ],
    quick: {
      save: [
        'Press [EXIT] + [ENTER] together (WRITE screen).',
        'Press knob [1] or [2] (WRITE); turn [1]–[4] to pick the destination memory (skip to keep the current one).',
        'Press [ENTER]. Do not power off while "EXECUTING…" shows. Unwritten recordings and edits are lost on memory change or power-off.',
      ],
      select: ['Knob [1] on the play screen (KNOB FUNC 1 = MEMORY), MEMORY INC/DEC on a CTL, or MIDI PC 0–98 (= 01–99).'],
      reset: [
        '[MENU] → page to FACTORY RESET → press knob [4].',
        'Choose MEMORY (01–99), SYSTEM, or MEMORY+SYSTEM, then [ENTER]. SYSTEM resets the MIDI settings: redo RX CH CTL 8, THRU, SYNC, PC OUT.',
      ],
      setup: [
        'MENU → MIDI: RX CH CTL 8 · TX CH RX CTL · SYNC CLOCK MIDI · SYNC OUT OFF · SYNC START OFF · PC OUT OFF · THRU MIDI IN = MIDI OUT · THRU USB IN = OFF.',
        'CLEAR a memory: [EXIT] + [ENTER] → knob [3]/[4] (CLEAR) → pick memory → [ENTER].',
      ],
      exp: 'Two 1/4" TRS CTL/EXP jacks (CTL 1,2/EXP 1 and CTL 3,4/EXP 2), one expression pedal or one or two footswitches (FS-5U/6/7) each. Boss specifies only FV-500H/L, EV-30, EV-5. MIN/MAX 0–255. Polarity not documented.',
    },
    unverified: ['Plug size of the PSB-1U lead (proprietary Boss adapter; just use it).'],
    manual: { label: 'Owner\u2019s manual eng04 (PDF)', url: 'https://static.roland.com/assets/media/pdf/RC-505mk2_eng04_W.pdf' },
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
    chainOrder: 12,
    io: '1× 1/4" MONO line in (not for a bare guitar), 1/8" stereo aux in, Bluetooth 5.0 in, 1/8" headphone out (mutes speakers)',
    stereo: 'mono 1/4" input; stereo only via 1/8" aux (narrow image)',
    power: 'Mains via a C7 (figure-8) cable, 100–240 V, 45 W; internal Li-ion up to 13 h, recharge up to 3 h. 30 W peak on AC / 24 W battery. No DC input: not on the pedal supply.',
    midi: null,
    settings: [
      'Simplest: RC-505 MAIN L/MONO → 1/4" input.',
      'Stereo-ish: RC-505 MAIN L/R → 2× TS-to-1/8" TRS Y-cable → aux in.',
      'Keep the RC-505 MAIN level at or under unity: the input is set up for modelers at 0 dB max.',
    ],
    quick: {
      setup: [
        'Power off, connect, set the source near unity. Power the sources first, then the FRFR-GO; raise Input Volume, then Main Volume.',
        'Bluetooth: hold BT 1.5 s (LED flashes) → pair "FRFR-GO" (code 0000). Hold 1.5 s again to unpair.',
        'Phones (1/8") mutes the speakers; level = MAIN VOLUME.',
        'Battery LED: green 15–100%, red 5–15%, off below 5%. Store at about 50%, charge every 6 months, not below 0 °C / above 32 °C.',
      ],
    },
    gotchas: ['Do not plug a guitar straight in: line-level modeler input.'],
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
    settings: ['Use the RC-505 PHONES jack for the full stereo image. The FRFR-GO phones out mutes its speakers and follows MAIN VOLUME; with the mono 1/4" input feeding it, it is mono.'],
  },
  {
    id: 'tribit',
    name: 'StormBox Blast 2 (×2)',
    maker: 'Tribit',
    category: 'speakers',
    role: 'Room playback / a wide stereo pair fed from the RC-505 SUB outs. 200 W Bluetooth party speakers.',
    io: 'Under the rubber rear cover: 3.5 mm AUX in, 2× 1/4" (6.35 mm) mic inputs with their own volume + reverb knobs, USB-C (charging), USB-A out (power bank), AC in. No XLR and no instrument input. Bluetooth 5.4.',
    stereo: 'each speaker is internally 2.1 (stereo tweeters/mids + sub)',
    power: 'Built-in AC supply (cable included) or 79.92 Wh battery (up to 30 h at 50% volume); charges in about 5 h on AC, about 12 h on USB-C',
    midi: null,
    settings: [
      'RC-505 SUB 1 L → speaker A AUX, SUB 1 R → speaker B AUX. Use 1/4" TS → 3.5 mm TRS cables with tip+ring bridged (mono to both drivers) or each speaker only plays one side.',
      'Output 200 W on AC / 180 W on battery; 40 Hz–20 kHz. XBass, X-3D and EQ in the Tribit app.',
      'The 1/4" mic inputs take a Pyle PDMIC58 with its included XLR→1/4" cable (karaoke reverb path). Not meant for a guitar.',
      'Drum kit: one speaker takes the Alesis Command module PHONES out on AUX (3.5 mm TRS–TRS aux cable).',
      'Keep the rear cover sealed when not in use (IP67 only when closed).',
    ],
    quick: {
      setup: [
        'Bluetooth: press BT once = pairing; hold 2 s = disconnect. Connect to "Tribit StormBox Blast 2", not "LE-Tribit…". Up to two phones at once.',
        'With BT and an AUX cable both connected, double-press BT to switch source.',
        'TWS stereo (Bluetooth only): connect A to the phone, press A\u2019s TWS, then B\u2019s TWS (B not connected to anything). A = left, B = right. Press TWS again for Party mode (both play the same). Hold TWS 2 s to unpair.',
        'Power: hold 8 s = force off. Hold + and − together 5 s = reset. Auto-off after 30 min with no audio.',
      ],
    },
    gotchas: [
      'Do not TWS-pair them while feeding each one from the RC-505 over AUX: TWS is for Bluetooth and could collapse the L/R split.',
      'Auto-off after 30 min of silence also applies on AUX.',
    ],
    unverified: ['USB-C input wattage (not published).', 'Whether AUX audio is relayed over TWS.'],
    sources: [{ label: 'Tribit StormBox Blast 2', url: 'https://tribit.com/products/tribit-stormbox-blast-2-portable-bluetooth-speaker' }],
  },

  // ───────────────────────────── Power ─────────────────────────────
  {
    id: 'truetone-cs11',
    name: '1 SPOT Pro CS11',
    maker: 'Truetone',
    category: 'power',
    role: 'The board\u2019s power supply, kept for the XPND build: 11 isolated, regulated outputs, plus a Truetone XP5 on its rear 12 V jack for 5 more (16 in total). See /power for what goes on each.',
    io: '11 isolated front outputs (5.5 × 2.1 mm, center-negative) + rear 12 V expansion output (center-POSITIVE, for XP5/XP8 only); IEC mains inlet 100–240 V',
    power: 'Outputs 1, 2, 10, 11: 9 V 500 mA · 3, 4: 9 or 18 V 100 mA · 5, 6: 9 or 12 V 250 mA · 7, 8, 9: 9 V 250 mA. Total of the labels 3450 mA.',
    midi: null,
    settings: [
      'Voltage switches: four mini DIP switches on the bottom, in output order. Switch 1 → output 3 (off 9 V / on 18 V), 2 → output 4 (9/18 V), 3 → output 5 (9/12 V), 4 → output 6 (9/12 V). Every pedal on this board is 9 V: all OFF.',
      'Output numbers are not printed on the unit; the manual numbers them 1–11 left to right. Label the cables.',
      'Over 400 mA → outputs 1, 2, 10 or 11. Each output delivers more than its label; keep the total under 3450 mA. Too little current just means the pedal will not start (no damage).',
      'Included: DC cables 2× 26" (purple), 2× 22" (blue), 4× 18" (white), 3× 12" (yellow), MC2 (split/combine), and converter plugs CYR (red, reverse polarity 2.1 mm), CL6 (green, reverse 2.5 mm), C2.5 (gray, 2.5 mm), C35 (black, 3.5 mm), CBAT (battery clip). Pedaltrain brackets + screws.',
      'Size 205 × 86 × 50 mm, 971 g. 5-year warranty.',
    ],
    gotchas: [
      'Rear 12 V output is center-positive and meant for XP5/XP8 boxes (the manual says pedals on it will add noise). It feeds the XP5 only, through the XP5\u2019s DCLINK cable.',
      'Never set a DIP switch on for a 9 V pedal: 12/18 V can damage it.',
      'Mains: IEC inlet, 100–240 V, 1.5 A max. Keep the ground pin (Truetone: never remove the grounding pin on IEC cables). In this rig its IEC cable runs from the oraimo\u2019s AC outlet 1.',
    ],
    unverified: ['Current rating of the rear 12 V output (Truetone only says it is "high-current" and runs a Quad Cortex). Whether XP5 load counts against the 3450 mA label total is not stated; the plan keeps the combined load under 3450 mA anyway.'],
    manual: { label: 'CS11 owner\u2019s manual v1.3 (Truetone)', url: 'https://www.truetone.com/MANUALS/CS11-User-Manual-v1.3-2024-0515.pdf' },
    sources: [{ label: 'Truetone CS11 page', url: 'https://www.truetone.com/CS11/' }],
  },
  {
    id: 'truetone-xp5',
    name: '1 SPOT Pro XP5',
    maker: 'Truetone',
    category: 'power',
    status: 'planned',
    role: 'To buy (~$110): expansion box for the CS11. Five more isolated 9 V 500 mA outputs, powered from the CS11\u2019s rear 12 V jack, so no extra wall adapter. Runs the Ridge and Moho on full 500 mA outputs.',
    io: 'Two linked 12 V DC input jacks on the back (either one takes power, the other can feed a second XP5). Five 9 V outputs, 5.5 × 2.1 mm, center-negative.',
    power: 'Input: 12 V DC from the CS11 rear expansion output via the included DCLINK cable. Outputs 1–5: 9 V, 500 mA each, independently isolated and filtered. Total of the labels 2500 mA.',
    midi: null,
    settings: [
      'Connection: the included DCLINK (20", 508 mm, right-angle both ends, 5.5 × 2.1 mm) goes from the CS11 rear 12 V jack to either XP5 input jack. Do not use the CS11 rear jack for anything else.',
      'In the box: 3× DC18 (18", white), 2× DC12 (12", yellow), 1× DCLINK, 1× CYR reverse-polarity plug (red). The manual\u2019s text also calls the CYR "not included"; the cable list includes it. Check the box.',
      'Size 88 × 88 × 30 mm, 336 g. 9 V only: no switches. 5-year warranty.',
      'Mount it under the XPND next to the CS11 (30 mm tall), or use it as a pedal riser (Truetone shows both).',
      'Plain XP5 has no power adapter (the XP5-PS version adds a 12 V 2.5 A one). The CS11 powers this one.',
    ],
    gotchas: [
      'The 12 V link jacks are center-positive: never plug a pedal into them. Truetone only lists a Quad Cortex (with CYR) or a 12 V HeadRush modeler as OK there.',
      'Each output delivers more than its label; keep the total of everything on the XP5 (and on a second linked XP5) at 2500 mA or less.',
    ],
    unverified: ['Price: $109.99 from Truetone\u2019s store, Nov 2026.'],
    manual: { label: 'XP5 owner\u2019s manual v1.4 (Truetone)', url: 'https://www.truetone.com/MANUALS/XP5-User-Manual-v1-4-2026-0906.pdf' },
    sources: [
      { label: 'Truetone XP5 page (specs)', url: 'https://www.truetone.com/XP5/' },
      { label: 'Truetone store: XP5', url: 'https://store.truetone.com/products/1-spot-pro-xp5-power-supply' },
      { label: 'Truetone accessories (DCLINK)', url: 'https://www.truetone.com/Accessories/' },
    ],
  },
  {
    id: 'oraimo-s120',
    name: 'HyperGaN S120 charging station',
    maker: 'oraimo',
    category: 'power',
    role: 'The rig\u2019s mains + USB hub (owned). Its 2 AC outlets feed the CS11 and the RC-505 adapter; its USB ports run the KeyStep 37 mk2 and charge the wireless receivers and the phone. Because of it, the board supply does not need USB.',
    io: '3× USB-C (PD with PPS), 1× USB-A, 2× AC outlets (one on each side); 5 ft (1.5 m) mains cord.',
    power: 'Mains in, 125 V AC. AC outlets: 1250 W total (125 V, 10 A pass-through). USB: 120 W total. USB-C1/C2 up to 100 W, USB-C3 and USB-A up to 30 W each.',
    midi: null,
    settings: [
      'Model OCW-A108F, "HyperGaN S120" (Amazon B0BW9C52PG). The plug-in HyperGaN C120F (OCW-E109F) has the same USB ports but no AC outlets: not this one.',
      'USB sharing (oraimo charts): one USB-C device = 100 W. C1 + C2 = 60 + 60 W. Three USB-C = 45 + 45 + 30 W. All four ports = 45 + 45 W, with USB-C3 and USB-A sharing about 24 W (the C120F chart says 10 W each).',
      'PPS on all USB-C ports (C1/C2 3.3–21 V up to 5 A; C3 up to 1.5 A, per the C120F test). The rig only needs plain 5 V.',
      'Size about 4.5 × 2 × 1.5" (114 × 51 × 38 mm), per a review. US 120 V only (the AC outlets pass mains straight through).',
      'Assignment: AC 1 → CS11 IEC cable (through the patch bay\u2019s IEC thru). AC 2 → RC-505 PSB-1U. USB-C3 → KeyStep 37 mk2 (USB-C ↔ USB-C). USB-C1 → phone. USB-C2 → JOYO JW-06 case. USB-A → Spark LINK (one set at a time). See /power#oraimo.',
      'Mounting: Dual Lock it beside the board at the rear right (near the patch bay), or under the rear rail only if the side outlets and plugs clear the floor. Plugs stick out of both sides, so leave room there.',
    ],
    gotchas: [
      'GaN chargers are switch-mode. USB power into the KeyStep can add whine or a ground hum through its MIDI/audio path. The KeyStep 37 mk2 has no DC jack, so the fixes are a USB ground-loop isolator on its cable or a separate USB power bank.',
      'Multi-port chargers commonly cut every USB port for a moment when a device is plugged in or unplugged, while they renegotiate power. Plug the phone in before the set, not while the KeyStep is running a sequence. Not documented by oraimo: test it once.',
      'Not a power conditioner or surge protector (oraimo lists only overvoltage/overcurrent/short-circuit protection for the USB side).',
      'It gets warm under load (reviews). Keep it in open air, not wedged against the CS11.',
    ],
    unverified: [
      'Whether the AC outlets are 3-pin (grounded) on Steven\u2019s unit: check. The CS11 IEC cable must keep its ground; if the outlets are 2-pin, plug the CS11 into the wall instead.',
      'Per-port voltages for the USB-A port and the four-port split are from the C120F sister model and reviews; oraimo\u2019s S120 page is not online.',
    ],
    sources: [
      { label: 'Amazon: oraimo 120W charging station (OCW-A108F)', url: 'https://www.amazon.com/Charging-Station-Outlets-Charger-Included/dp/B0BW9C52PG' },
      { label: 'The Gadgeteer review (OCW-A108F specs, port sharing)', url: 'https://the-gadgeteer.com/2023/07/09/oraimo-usb-charger-review-power-for-the-whole-family/' },
      { label: 'Lon.TV review (1250 W pass-through, 120 V only)', url: 'https://blog.lon.tv/2023/07/22/oraimo-usb-c-gan-charger-power-strip-review/' },
      { label: 'oraimo C120F sister model (per-port specs)', url: 'https://www.oraimo.com/en/product/120w-gan-super-fast-charging-4-port-multi-device-charging-hypergan-c120f' },
    ],
  },

  // ───────────────────────────── Wireless ─────────────────────────────
  {
    id: 'spark-link',
    name: 'Spark LINK (×2 sets)',
    maker: 'Positive Grid',
    category: 'wireless',
    role: 'Two 2.4 GHz wireless guitar systems: cable-free into the board or the Spark GO.',
    io: 'TX: 1/4" plug with hinge (guitar). RX: 1/4" plug (amp/pedal input). USB-C charging on each.',
    power: '500 mAh Li-ion in each TX and RX: up to 6 h, about 2 h to charge from a 5 V / 1 A USB supply',
    midi: null,
    settings: ['2.4 GHz, 24-bit / 48 kHz, 20 Hz–20 kHz, latency < 3 ms, 70 ft (21 m) line of sight. Up to 4 systems in one room.'],
    quick: {
      setup: [
        'Plug the TX into the guitar, the RX into the input. Hold each button to power on: they pair automatically (blue = pairing).',
        'Re-pair: both on, double-press the TX button.',
        'Mute: quick-press the TX button (flashes yellow/green); press again to unmute.',
        'Battery LED: green 60–100%, yellow 6–60%, red under 5%. Charging: flashing colour, solid green = full.',
        'Two sets: label them A and B. If they cross-link, power everything off, then power and re-pair one pair at a time.',
      ],
      reset: ['Pinhole reset button on the side.'],
    },
    gotchas: ['TX turns off after 15 min without signal; RX turns off 15 s after losing the TX.'],
    unverified: ['Whether the supplied cable charges TX and RX together.'],
    sources: [{ label: 'Spark LINK user manual (help center)', url: 'https://help.positivegrid.com/hc/en-us/articles/21271916873485-Spark-LINK-Quick-Start-Guide-User-Manual' }],
  },
  {
    id: 'joyo-jw06',
    name: 'JW-06',
    maker: 'JOYO',
    category: 'wireless',
    role: '5.8 GHz wireless guitar system with a charging case. Less crowded band than 2.4 GHz (Wi-Fi/Bluetooth), but more line-of-sight.',
    io: 'TX and RX: 1/4" mono plugs. Charging case with USB input.',
    power: '3.7 V 500 mAh Li-ion in TX and RX: over 5 h each; the case refills both about twice. Charge the case from 5 V / 2 A USB.',
    midi: null,
    settings: ['48 kHz / 24-bit, latency < 6 ms, 10 Hz–22 kHz, range > 20 m (60 ft). 4 channel banks; up to 4 systems in one place. FCC ID 2AIN7-JW-06.'],
    quick: {
      setup: [
        'Power: long-press the button.',
        'Pair: double-click the RX button (flashes red/blue), then double-click the TX. After about 2 s both go solid blue.',
        'Channel bank: tap the button once to step to the next bank; the number of red flashes = bank.',
        'RX flashing blue = no link (out of range, interference, TX off). Flashing red = low battery. Red while charging, off when full.',
      ],
    },
    gotchas: [
      'Not for 18 V active systems or extremely hot pickups; lower the instrument volume with active pickups (the Stiletto).',
      'Charge at least every 2 months (lithium self-discharge).',
    ],
    unverified: ['Manual PDF not stored (JOYO serves it only through a JavaScript download; FCC mirrors block scripts). Facts are from the FCC-filed manual text.'],
    sources: [
      { label: 'JOYO JW-06 page (manual download button)', url: 'https://www.joyoaudio.com/product/284.html' },
      { label: 'JW-06 manual (FCC filing)', url: 'https://fccid.io/2AIN7-JW-06/User-Manual/User-Manual-7319932' },
    ],
  },
  {
    id: 'spark-go',
    name: 'Spark GO (Pearl)',
    maker: 'Positive Grid',
    category: 'monitoring',
    role: 'Pocket 5 W smart amp + Bluetooth speaker for practice away from the board.',
    io: '1/4" guitar in; 1/8" stereo headphone/line out (mutes the speaker; mode set in the app); Bluetooth 5.0 ("Spark GO Audio"); USB-C charging + USB audio interface (1 in × 2 out, 16-bit / 44.1 kHz)',
    stereo: 'mono speaker; stereo on the headphone out',
    power: 'Built-in 2500 mAh Li-ion: 8 h at half volume, 4 h full; about 2 h to charge on USB-C (input 5 V 1.2 A; a 5 V 2 A charger is fine). Playable while charging.',
    midi: null,
    settings: ['5 W class D, 2" speaker + passive radiator, 110 Hz–20 kHz. Pearl is just the finish.', 'App settings: EQ Scenario, HP/Line out, standby timer, Hi-Z (on for hot pickups).'],
    quick: {
      save: ['In the Spark app (Bluetooth): edit the tone → save menu → "Save to Hardware" → pick CH1–4. There is no save button combo on the amp.'],
      select: ['Press Preset to cycle the 4 onboard presets (red LED shows which).'],
      reset: [
        'Power off. Hold Power/Pair + Preset until the power LED turns white, release.',
        'Hold Power/Pair or Preset until all 4 preset LEDs blink once. It powers off; turn it back on. Clears presets, pairings, HP/Line mode, EQ Scenario and power saving.',
      ],
      setup: ['Tuner: hold Preset (guitar muted; preset LEDs show tuning). Press Preset to exit.', 'Bluetooth music has priority over USB audio; one at a time.'],
    },
    unverified: ['Manual PDF not stored: the Positive Grid help center is behind a Cloudflare challenge. Facts are from the official spec pages and manual text.'],
    sources: [
      { label: 'Spark GO user manual (help center)', url: 'https://help.positivegrid.com/hc/en-us/articles/18424610022541-Spark-GO-User-Manual' },
      { label: 'Spark GO tech specs', url: 'https://help.positivegrid.com/hc/en-us/articles/13744400601229-Technical-Specification-for-Spark-GO' },
    ],
  },

  // ───────────────────────────── Control ─────────────────────────────
  {
    id: 'mc8',
    name: 'MC8',
    maker: 'Morningstar',
    category: 'control',
    role: 'MIDI brain. Steven\u2019s unit is an MC8 Pro: 128 banks, 24 presets and 32 messages per preset, 4 expression presets per bank (checked against his All Banks backup). The plan uses A–H / I–P (page 2) and a few Q–T helpers, ≤ 16 messages each, so it also reads on a plain MC8 (banks 1–30).',
    io: 'MC8 Pro: 5-pin DIN MIDI In + Out, 3.5 mm TRS MIDI In + Out, 4× 1/4" TRS Omniports (TRS MIDI out / expression in / aux switches), 2 relay ports (A/B), USB-C Device + USB-C Host, Bluetooth MIDI',
    power: 'MC8 Pro: 9–12 V center-negative, at least 500 mA at 9 V (600 mA with the relay ports; more at higher brightness or powering a USB Host device). Never above 12 V. (Plain MC8: 120 mA.)',
    midi: {
      connector: 'DIN In/Out + 3.5 mm TRS In/Out + 4 Omniports + USB-C (4 virtual ports) + BLE',
      trs: 'Per Omniport: Standard (Type A: tip data, ring powered) / Tip Active (ring floating) / Ring Active (tip floating) / Type B. Omniports cannot send SysEx.',
      defaultChannel: 'Receive channel in Controller Settings',
      plannedChannel: 15,
      thru: 'MC8 Pro: "MIDI Thru Settings Matrix" (which pathways relay MIDI). The plain MC8 has MIDI Thru + Cross MIDI Thru instead.',
      pc: 'Incoming PC = bank select: PC 0 → bank 1 … PC 127 → bank 128 (plain MC8: PC 0–29).',
      clock:
        'The rig clock master: BPM per song bank, tap on bank 1 → H, Clock Persist ON, clock out on DIN only, Ignore MIDI Clock ON.',
      ccs: [
        { cc: 0, param: 'Incoming: bank up', values: 'any' },
        { cc: 1, param: 'Incoming: bank down', values: 'any' },
        { cc: 2, param: 'Incoming: engage toggle', values: '127 all / 0–23 preset A–X' },
        { cc: 3, param: 'Incoming: disengage toggle', values: '127 all / 0–23 preset A–X' },
        { cc: 4, param: 'Incoming: page', values: '0 toggle · 1 up · 2 down · 3/4/5 page 1/2/3' },
        { cc: '5 / 6', param: 'Incoming: set BPM (MSB 2 bits / LSB 7 bits)' },
        { cc: 7, param: 'Incoming: looper mode' },
        { cc: 8, param: 'Incoming: MIDI clock tap', values: '0–127' },
        { cc: 9, param: 'Incoming: jump to last bank/page' },
        { cc: '10–33', param: 'Incoming: engage preset A–X (plain MC8: 10–31 = A–V)', values: '1 press · 2 release · 3 long · 4 long release · 5 double tap …' },
        { cc: '40–43', param: 'Incoming: relay A tip / A ring / B tip / B ring (Pro)', values: '1 tap NO · 2 tap NC · 3 close · 4 open · 5 toggle' },
        { cc: '51–54', param: 'Incoming: engage expression preset 1–4' },
      ],
    },
    quick: {
      save: [
        'Edit in the Morningstar Editor (Chrome/Opera/Brave; Allow MIDI → Connect); changes are written to the controller as you go.',
        'This hub: Download for MC8 on /mc8 → Editor → Controller Backup → Restore (with the matching bank selected).',
      ],
      select: ['Banks: A+B down / C+D up. Pages: E+F down, G+H up (Pro). Menu: E+H.'],
      reset: [
        'Back up first: Editor → Controller Backup → All Banks.',
        'MC8 Pro: E+H → Factory Reset → "Reset Current Profile" (per profile, 8 profiles). Plain MC8: E+H → Factory Reset → hold the switch.',
        'Stuck in a message loop: hold B while powering up (Safe Mode, no messages run).',
      ],
      setup: [
        'Omniport modes: Controller Settings → Configure Omniports (1 = MIDI Standard, 2 = Tip Active, 3 = Expression, 4 = spare). Restart after changing, then calibrate.',
        'Calibrate expression: E+H → Edit Expression Preset → Calibrate (or Editor). TRS pedal = "Voltage Divider", TS = "Rheostat". Heel → Next, toe → Next.',
        'Clock: Controller Settings → MIDI Clock Persist ON, Ignore MIDI Clock ON, clock port = 5-pin DIN only.',
        'Profiles (Pro): E+H → Select Profile; each profile has its own 128 banks.',
      ],
      exp: '1/4" TRS on an Omniport. 10k linear is ideal; 10–25k works (set Expression Sensitivity to Medium/Low if it jitters).',
    },
    settings: [
      'Editor: https://editor.morningstar.io (Chrome/Opera/Brave, desktop). Android: editor-mobile.morningstar.io. iOS: Morningstar app.',
      'Backup: Controller Backup tab → "All Banks" (includes controller settings) → .json. Import it on the MC8 → History page.',
      'Firmware: v3.13.6 is the latest stable for the MC8 Pro; v3.14.0 is a pre-release (Sept 2026). Back up before updating.',
      'USB-C Host port: WIDI uHost goes here, not on the Device port.',
    ],
    gotchas: [
      'Omniports do not send SysEx, and clock on Omniports can jitter under heavy CC — keep clock on DIN.',
      'Long Press also fires Press → put "short press" messages on Release.',
      'Restart after changing an Omniport mode, then calibrate the expression pedal.',
    ],
    unverified: [
      'Gotchas above (clock jitter on Omniports, Long Press also firing Press, restart after an Omniport change) come from Morningstar\u2019s articles/forum, not the user manual.',
      'Plug size (standard 2.1 mm assumed).',
    ],
    manual: { label: 'MC8 user manual', url: 'https://help.morningstar.io/en/article/mc8-user-manual-1fzlzjx/' },
    midiChart: { label: 'Message types', url: 'https://help.morningstar.io/en/article/message-types-1du3iiv/' },
    sources: [
      { label: 'Editor manual', url: 'https://help.morningstar.io/en/article/morningstar-editor-user-manual-81kpjn/' },
      { label: 'Expression message types', url: 'https://help.morningstar.io/en/article/expression-message-types-ypcxpn/' },
      { label: 'Action types', url: 'https://help.morningstar.io/en/article/action-types-6h5mav/' },
      { label: 'Firmware (MC8 Pro)', url: 'https://firmware.morningstar.io/mc8-pro' },
      { label: 'Community backup-JSON types (GriffinSauce)', url: 'https://github.com/GriffinSauce/morningstar-config' },
    ],
  },
  {
    id: 'ex-p',
    name: 'EX-P',
    maker: 'M-Audio',
    category: 'control',
    role: 'Expression pedal #1 → MC8 Omniport 3: per-bank targets (ACS1 swell, RC-505 track level, Tensor morph). On the floor in front of the MC8.',
    io: 'Hardwired 1/4" TRS cable (about 1.8 m / 6 ft; no jack); polarity switch on the bottom (M-Audio / Other); range knob on the side. Passive.',
    quick: {
      setup: [
        'Polarity switch: "M-Audio". Morningstar wants the wiper on the tip, and "M-Audio" is the tip-wiper position.',
        'Range knob fully counter-clockwise for the full sweep.',
        'MC8: Omniport 3 = Expression, restart, then E+H → Edit Expression Preset → Calibrate → Voltage Divider → heel → Next → toe → Next.',
        'Sweep backwards on the MC8? Swap min and max in that bank\u2019s expression preset rather than using "Other" (which moves the wiper to the ring). If it is still odd, reconnect with the MC8 powered off (M-Audio).',
      ],
    },
    midi: null,
    expression:
      '~10k linear pot + 1k series resistor. "M-Audio" position = tip is wiper (standard); "Other" = ring is wiper (Blackaddr teardown). Range knob fully counter-clockwise for full sweep. Ideal for the MC8 (10k is Morningstar\u2019s sweet spot); weak match for Strymon (wants ≥ 25k).',
    unverified: [
      '10k pot value and pin mapping are from teardowns/user measurements (the 1k series resistor is confirmed by Red Panda). M-Audio does not publish which wire each switch position uses.',
    ],
    manual: { label: 'M-Audio EX-P page', url: 'https://www.m-audio.com/accessories/ex-p' },
    sources: [
      { label: 'M-Audio support: polarity', url: 'https://support.m-audio.com/en/support/solutions/articles/69000861879' },
      { label: 'Morningstar MC8 manual (wiper on tip)', url: 'https://manuals.morningstar.io/mc-midi-controller/MC8-User-Manual.929989199.html' },
      { label: 'Blackaddr: EX-P teardown ("M-AUDIO" = tip wiper)', url: 'http://blackaddr.com/expression-pedal-repair-and-mod/' },
      { label: 'Red Panda: EX-P setup', url: 'https://support.redpandalab.com/support/solutions/articles/43000774406' },
    ],
  },
  {
    id: 'ex-p-2',
    name: 'EX-P #2',
    maker: 'M-Audio',
    category: 'control',
    status: 'incoming',
    role: 'Expression pedal #2 (on the way), dedicated to the Pitch Fork+ EXP jack for whammy bends (preset 14 BEND). The Pitch Fork+ has no MIDI, so this is the only way to bend it. On the floor in front of the Pitch Fork+.',
    io: 'Same as EX-P #1: hardwired 1/4" TRS cable (about 1.8 m), polarity switch on the bottom, range knob on the side. Passive.',
    midi: null,
    quick: {
      setup: [
        'Polarity switch: "M-Audio". The Pitch Fork+ manual: wiper on TIP, toe-down on RING. EHX suggests the "M-Audio EX-P (set to M-Audio)".',
        'Range knob fully counter-clockwise, so heel-to-toe covers the whole bend.',
        'Plug the hardwired cable straight into the Pitch Fork+ EXP jack. No calibration step on the Pitch Fork+.',
        'Pitch Fork+ preset 14: EXP → FREQ = 1XS2, SHIFT 1 = D. +1c, SHIFT 2 = 1OCT, both level knobs equal, DRY 0. Heel = unison, toe = an octave up (the direction EHX documents for 1XS2). Do not use "Other".',
        'In other presets EXP FREQ is OFF (the tuning presets set it OFF on purpose), so a bumped pedal does nothing there.',
      ],
      exp: 'TRS, ~10k linear, "M-Audio" = wiper on tip. Matches the Pitch Fork+ (10k linear ideal).',
    },
    expression: 'Pitch Fork+ EXP only. Not on the MC8: Omniport 4 stays free for the Hotone or an aux switch.',
    unverified: ['10k pot value and switch wiring are from teardowns, as for EX-P #1.'],
    manual: { label: 'M-Audio EX-P page', url: 'https://www.m-audio.com/accessories/ex-p' },
    sources: [
      { label: 'Pitch Fork+ manual (EXP wiring)', url: 'https://www.ehx.com/wp-content/uploads/2022/11/pitch-fork-plus-manual.pdf' },
      { label: 'EHX: EX-P "set to M-Audio"', url: 'https://www.ehx.com/topic/memory-boy-and-an-expression-pedal/' },
      { label: 'M-Audio support: polarity', url: 'https://support.m-audio.com/en/support/solutions/articles/69000861879' },
    ],
  },
  {
    id: 'ampero-press-25k',
    name: 'Ampero Press 25kΩ Edition',
    maker: 'Hotone',
    category: 'control',
    status: 'incoming',
    role: 'The third expression pedal (on the way) → NightSky EXP jack (matched 25k): heel/toe per NightSky preset. Or MC8 Omniport 4 for multi-target sweeps. On the floor in front of the NightSky.',
    io: '1/4" mono IN + OUT (passive volume, 100k pot) and 1/4" TRS EXP OUT (25k pot) — both work at once',
    midi: null,
    expression:
      'The "25 ohm Ampero" is the Hotone Ampero Press 25kΩ Edition (model SP-30H, ~$80). 25k expression pot was made to match Strymon/Line 6. No power needed. No polarity switch, no toe switch documented.',
    unverified: [
      'Tip = wiper (likely; schematic image only).',
      'Model number SP-30H and price are from the Hotone shop, not the manual.',
      'Retailer claims of a toe switch: the manual lists only INPUT / EXP OUT / OUTPUT, so probably wrong.',
    ],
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
    name: 'KeyStep 37 mk2',
    maker: 'Arturia',
    category: 'synth',
    role: 'Keyboard / polyphonic sequencer / arp driving the Volca Keys; follows the rig clock. 37 slim keys with velocity + aftertouch, OLED screen, four mode-aware knobs.',
    io: '5-pin DIN MIDI In + Out (no separate Thru jack; MIDI Thru is a menu setting that merges into Out), USB-C, four 3.5 mm CV outs (Pitch, Gate, Mod 1, Mod 2), 3.5 mm TRS Sync In + Out (clock on tip, start/stop on ring), TRS sustain/expression pedal in, power switch',
    power: 'USB-C bus power only, 5 V 500 mA (Arturia PSU sheet); there is no DC jack. oraimo charging station USB-C3 through a USB-C ↔ USB-C cable (the box includes USB-C → USB-A). Not for the CS11/XP5.',
    midi: {
      connector: '5-pin DIN In/Out + USB-C (class compliant)',
      defaultChannel: '1',
      plannedChannel: 11,
      setChannel: 'Encoder → MIDI → Output Channel (shortcut: Shift + Stop, turn the encoder). Same menu: Input Channel (rig: 16), Keyboard Play Channel (rig: Auto).',
      thru: 'Menu setting MIDI → MIDI Thru (rig: Off). On merges what arrives at MIDI In into MIDI Out; notes on the KeyStep\u2019s Input Channel are kept for its sequencer either way.',
      clock: 'Encoder → Sync → Clock Receive: Internal / USB / MIDI / Clock (Sync In) / Auto (default). No rear switches, no reboot. Following external clock, it re-sends it on MIDI Out, USB and Sync Out (Clock Send On). Sync In/Out types: 1, 4, 24, 48 PPQ or Korg.',
    },
    settings: [
      'Sync → Clock Receive = Auto (follows the MC8); Clock Send, Transport Send and Transport Receive On.',
      'MIDI → Output Channel 11 → Volca Keys on 11. Input Channel 16. MIDI Thru Off.',
      'CC banks A–D: Volca CCs (see /learn/synth/keystep#cc-knobs).',
    ],
    quick: {
      save: [
        '64 patterns: 4 banks × 16, up to 64 steps and 8 notes per step. Select: Shift + Bank key (lowest four keys) + Pattern key. Save: Shift + Seq (Save) → encoder → press.',
        'Length: Shift + Length, turn the encoder (1–64). Shift + Reload returns to the saved version.',
        'More storage: MIDI Control Center → Recall From → Save As. Store To overwrites the unit.',
      ],
      reset: [
        'Global settings: encoder → Misc → Reset Settings → Yes (patterns are kept).',
        'Patterns: long-press Seq → All Patterns Init (wipes all 64; back them up first).',
      ],
      setup: [
        'Everything is in the encoder menus (MIDI, Sync, CV/Gate, Controls, Misc) or MIDI Control Center 1.23+, which also updates the firmware.',
        'Sustain/expression pedal: Controls → Pedal Input picks the type. Sustain polarity is sensed at power-up: plug it in before switching on, foot off.',
        'Firmware version: encoder → Misc → Firmware Version.',
      ],
    },
    gotchas: [
      'Notes arriving on its MIDI Input Channel feed the sequencer and arp; the rig sets it to 16, which nothing sends on.',
      'The sequencer and arp will not run if Clock Receive is MIDI/USB/Clock and no clock is arriving. Auto falls back to its own tempo.',
      'USB from a GaN charger (the oraimo) can add whine or ground hum, heard through the Volca/RC-505 path. There is no DC jack on the mk2: fix it with a USB ground-loop isolator, or a separate USB power bank.',
      'Some USB-C devices do not power up from a C-to-C cable. If it stays dark on the oraimo C port, use the included USB-C → USB-A cable on a USB-A port.',
      'Chains and the chord memory are lost at power-off (chords survive inside a saved pattern).',
    ],
    questions: ['37 keys (KeyStep 37 mk2) or 32 keys (KeyStep mk2)? The site assumes 37. Ports, power and menus are the same; the 32-key model has no four knobs, Control or MIDI CC buttons.'],
    unverified: [
      'Whether a transposed pattern snaps back when you let go without Hold (not stated in manual 1.1.0).',
      'Factory MIDI Input Channel (not stated): set it to 16 either way.',
      'MIDI Thru On with the MC8 clock: may send the Volca the clock twice. Untested; the rig leaves Thru Off.',
    ],
    manual: { label: 'KeyStep 37 mk2 manual 1.1.0 (PDF)', url: 'https://dl.arturia.net/products/keystep-37-mk2/manual/keystep-37-mk2_Manual_1_1_0_EN.pdf' },
    sources: [
      { label: 'Arturia: KeyStep 37 mk2', url: 'https://www.arturia.com/products/hybrid-synths/keystep-mk2/keystep-37-mk2' },
      { label: 'Arturia FAQ: KeyStep 37 mk2 general questions', url: 'https://support.arturia.com/hc/en-us/articles/24770905471004-KeyStep-37-mk2-General-Questions' },
      { label: 'Arturia FAQ: KeyStep 37 mk2 control modes', url: 'https://support.arturia.com/hc/en-us/articles/24772934453020-KeyStep-37-mk2-Control-modes' },
      { label: 'Arturia PSU spec sheet (5 V 500 mA, USB-C)', url: 'https://support.arturia.com/hc/en-us/articles/4405740980242-Power-Supply-PSU-Specifications-sheet' },
      { label: 'Downloads: firmware, cheat sheet, MIDI Control Center', url: 'https://www.arturia.com/support/downloads-manuals/product/keystep-37-mk2' },
    ],
  },
  {
    id: 'volca-keys',
    name: 'Volca Keys',
    maker: 'Korg',
    category: 'synth',
    role: '3-voice analog poly synth with delay.',
    io: '5-pin MIDI In (no Out), 3.5 mm Sync In/Out, 3.5 mm headphone/line out',
    stereo: 'mono',
    power: '6× AA (about 10 h alkaline) or the Korg KA-350 (9 V, center-POSITIVE). Optional: CS11 output 8 through a CYR reverse-polarity plug + a 2.1 → 1.7 mm pin adapter. Never a straight CS11 cable.',
    midi: {
      connector: '5-pin DIN In only',
      defaultChannel: '1',
      plannedChannel: 11,
      setChannel: 'Hold MEMORY while powering on → press key 1–16.',
      clock: 'MIDI Clock Src (FUNC power-up setting 6): Auto (default) follows clock/Start/Stop. Sync In overrides the internal step clock.',
      ccs: [
        { cc: 'PB', param: 'Pitch bend (received)' },
        { cc: 5, param: 'Portamento' },
        { cc: 11, param: 'Expression' },
        { cc: 40, param: 'Voice', values: '0–12 poly · 13–37 unison · 38–62 octave · 63–87 fifth · 88–112 unison ring · 113–127 poly ring' },
        { cc: 41, param: 'Octave', values: '0–21 32′ · 22–43 16′ · 44–65 8′ · 66–87 4′ · 88–109 2′ · 110–127 1′' },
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
    quick: {
      save: ['8 sequence memories. Save: hold FUNC + MEMORY, press M1–M8. Load: MEMORY, then M1–M8.'],
      reset: ['Sequences to factory: hold FUNC + MEMORY while powering on → REC and PLAY blink → REC (PLAY cancels).', 'Clear: FUNC + ALL (all sequence data), FUNC + CLEAR (motion).'],
      setup: [
        'Globals: hold FUNC while powering on, keys 1–7, REC saves and restarts. 1 auto power-off (on; about 4 h) · 2 battery type · 3/4 sync out/in polarity · 5 tempo range · 6 MIDI Clock Src (Auto) · 7 MIDI RX ShortMessage (On).',
      ],
    },
    gotchas: [
      'Feed it MIDI clock OR a Sync In pulse, not both (inferred: a connected Sync In makes it ignore the internal step clock).',
      'If global 7 "MIDI RX ShortMessage" is Off it ignores notes AND CCs.',
      'Center-positive power with a 1.7 mm pin: a CS11 output needs the CYR (red) reverse-polarity plug AND a 5.5 × 2.1 → 1.7 mm pin adapter. Check the polarity with a meter before the first plug-in. Two stacked adapters are fragile; tape them, or keep the KA-350 / batteries.',
    ],
    unverified: ['KA-350 polarity (center-positive) is from Korg-shop/retailer listings; plug size and draw not published.'],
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
    io: 'Internal mic only; 3.5 mm stereo REC IN (0 dBu, 9.5 kΩ); 3.5 mm OUTPUT/PHONES; DC IN',
    power: '2× AA (about 6 h), Roland PSB-6U (3 V DC, sold separately) or UDC-25 USB cable; 380 mA. 3 V device: never on a pedal supply.',
    midi: null,
    quick: {
      save: ['10 user tracks U01–U10 recorded through REC IN (recording over a slot overwrites it; under 3 s records nothing). Unplug REC IN when done: nothing else works while it is plugged in.'],
      reset: ['Hold the three buttons shown in the manual\u2019s "Returning to the Factory Settings" while powering on → "Factory reset" → confirm. Erases recordings and user tracks; will not run on a low battery.'],
      setup: ['Reference pitch 415–465 Hz (default 440). Metronome 30–250 BPM with tap. Auto power-off after 30 min.'],
    },
    gotchas: [
      'No external mic input and no live mic → output path, so it is not part of the vocal chain.',
      'Plugging/unplugging the adapter while on switches it off, even with batteries in.',
    ],
    unverified: ['Which three buttons start the factory reset (icons did not survive text extraction: see the manual).'],
    manual: { label: 'VT-12 owner\u2019s manual (PDF)', url: 'https://static.roland.com/assets/media/pdf/VT-12_egfispd02_W.pdf' },
  },
  {
    id: 'echomaster',
    name: 'Echo Master',
    maker: 'Death By Audio',
    category: 'vocal',
    role: 'Vocal fuzz-ish lo-fi delay with XLR in/out; always on. Mounted on the mic stand and moves with it: a separate vocal setup, off the pedalboard, with its own power. Mostly Steven\u2019s.',
    io: 'XLR mic in (transformer-balanced preamp), XLR out, SEND/RECEIVE loop before the echo (always 100% in the path, not affected by MIX); output is near mic level',
    power: '9 V center-negative, 2.1 mm, 25 mA draw. Its own included DBA supply at the mic stand, not the board supply. Connect power BEFORE the XLRs.',
    midi: null,
    settings: [
      'Pyle PDMIC58 (dynamic) → XLR → Echo Master → XLR → RC-505 MIC 1, phantom power OFF. The RC-505 is the mixer, so the vocal reaches every output and can be looped.',
      'Without the RC-505 (singing alone): Echo Master XLR out → the Pyle XLR (F) → 1/4" cable → a Tribit 1/4" mic input. Mic-level output suits it; keep the Tribit mic reverb low, the Echo Master is already the effect.',
      'Time 30–620 ms; past ~290 ms is the deliberately lo-fi "Red Zone".',
      'MIX: fully down = dry, max = 50/50. F-BACK runs from one repeat to self-oscillation; the red part of the scale is a large volume boost.',
    ],
    quick: { save: ['No presets, no bypass switch: it is always on.'], setup: ['Power first, then XLRs (DBA warning). Keep F-BACK out of the red zone unless you want the volume jump.'] },
    gotchas: ['Provides no phantom power — dynamic mics only (the Pyle PDMIC58s are dynamic).', 'Capable of very loud feedback (manual warning).', 'No bypass footswitch.'],
    unverified: ['"Does not pass +48 V" and the near-mic-level output come from a dealer FAQ, not DBA.'],
    manual: { label: 'DBA Echo Master manual (PDF)', url: 'https://cdn.shopify.com/s/files/1/2261/8655/files/Death-By-Audio-Echo-master-Digital-Manual-compressed.pdf' },
    sources: [{ label: 'DBA Echo Master page', url: 'https://deathbyaudio.com/products/echo-master-1' }],
  },
  {
    id: 'pyle-mics',
    name: 'PDMIC58 (×2)',
    maker: 'Pyle',
    category: 'vocal',
    role: 'Dynamic vocal mics. Dynamic (moving coil) is what the Echo Master needs: it provides no phantom power.',
    io: 'XLR 3-pin male. Comes with a 15 ft XLR (F) → 1/4" unbalanced cable; no XLR–XLR cable included.',
    midi: null,
    settings: [
      'Specs (Pyle): dynamic, uni-directional (cardioid per dealers), 50 Hz–15 kHz, 600 Ω ±30%, sensitivity −54 dB ±3 dB (1 V/Pa), zinc body, steel grille with pop filter, no on/off switch. Sing 5–10 cm away.',
      'Mic → Echo Master → RC-505 MIC 1 needs two XLR (F) → XLR (M) mic cables. RC-505 phantom OFF.',
      'The included XLR → 1/4" cable is for a Tribit mic input or an amp.',
    ],
    sources: [{ label: 'Pyle PDMIC58', url: 'https://pyleusa.com/products/pdmic58' }],
  },

  // ───────────────────────────── Drums ─────────────────────────────
  {
    id: 'alesis-kit',
    name: 'Command X Mesh Kit Special Edition',
    maker: 'Alesis',
    category: 'drums',
    role: 'Mesh e-kit, mostly played by other people. Standalone: module → one Tribit StormBox Blast 2. Not part of the pedal rig.',
    io: 'Command (Advanced) Drum Module: 2× 1/4" TRS main outs, 1/8" (3.5 mm) stereo PHONES, 1/8" AUX IN, 5-pin MIDI In/Out, USB-MIDI, USB stick port, Crash 2 / Tom 4 trigger ins',
    stereo: 'stereo',
    power: 'Own included adapter: 9 V DC 500 mA center-POSITIVE',
    midi: null,
    settings: [
      'Setup: module PHONES (3.5 mm stereo) → Tribit AUX (3.5 mm) with a plain 3.5 mm TRS–TRS aux cable. Turn PHONES VOLUME down, power on, bring it up. Tribit volume about half.',
      'Alternative: main OUT (1/4") → Tribit AUX with a 1/4" TS → 3.5 mm TRS (mono-bridged) cable, level on MASTER VOLUME.',
      'Kits 001–050 preset, 051–070 user (press Kit to switch); turn the dial to pick.',
    ],
    quick: {
      save: ['Kit or voice edits: press Save, or they are lost at power-off.'],
      reset: ['Kit → Menu → Factory Reset → pick Kit / Song / Voice / Trigger Settings / All → Enter → Enter.'],
      setup: ['Utility (Menu → Utility): Auto Power 30 / 60 min / Off, Lefty Mode, Local Ctrl, GM Mode.', 'Metronome Output = All or Phones: with PHONES feeding the Tribit, the click plays in the room either way.'],
    },
    gotchas: [
      'Steven\u2019s note said a 1/4" stereo/phones jack: per the manual PHONES is 3.5 mm and the main outs are 1/4". PHONES → aux needs no adapter.',
      'The Tribit turns itself off after 30 min of silence, also on AUX.',
      'That Tribit is one of the RC-505 SUB 1 pair. Unplug the RC-505 cable from its AUX while the kit uses it.',
    ],
    unverified: [
      'Retail listings say 74 kits (54 + 20) and 671 sounds; the v1.2 module guide says 70 (50 + 20) and 629. Newer firmware or a module revision.',
      'Whether PHONES mutes the main outs (not stated).',
    ],
    manual: { label: 'Command Drum Module user guide v1.2 (Alesis PDF)', url: 'https://www.alesis.com/rscdn/2086/downloads/Command%20Drum%20Module%20-%20User%20Guide%20-%20v1.2.pdf' },
    sources: [
      { label: 'Alesis: Command Mesh SE vs Command X Mesh SE', url: 'https://support.alesis.com/en/support/solutions/articles/69000838664-alesis-command-mesh-kit-se-alesis-command-x-mesh-kit-se-kit-comparisons' },
      { label: 'Guitar Center listing (box contents)', url: 'https://www.guitarcenter.com/Alesis/Command-X-Mesh-Kit-Special-Edition-1500000369741.gc' },
    ],
  },
];

export const gearById = (id: string) => GEAR.find((g) => g.id === id);

/** Channel → device, for decoding MC8 messages. */
export const CHANNEL_MAP: Record<number, string> = Object.fromEntries(
  GEAR.filter((g) => g.midi?.plannedChannel && g.id !== 'volca-keys').map((g) => [g.midi!.plannedChannel!, g.id]),
);
