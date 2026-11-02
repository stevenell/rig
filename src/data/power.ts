/**
 * Power plan: Truetone 1 SPOT Pro CS11 + XP5 expansion (16 isolated 9 V
 * outputs) and what is on each, plus the oraimo charging station that feeds
 * the mains and USB devices.
 *
 * Output ratings are from Truetone (CS11 manual v1.3, XP5 manual v1.4). Device
 * figures are from each manual; `basis` says whether a number is a published
 * draw or only a supply recommendation (which overstates the real draw), and
 * `uncertain` marks numbers that are guesses or conflict between sources.
 */

export type Unit = 'CS11' | 'XP5';

export interface Output {
  id: string;
  unit: Unit;
  n: number;
  volts: string;
  mA: number;
  switchable?: string;
  highCurrent?: boolean;
}

export const CS11 = {
  name: 'Truetone 1 SPOT Pro CS11',
  /** Sum of the output labels. Truetone: outputs can exceed their label; keep the total under this. */
  labelTotal: 3450,
};

export const XP5 = {
  name: 'Truetone 1 SPOT Pro XP5',
  /** XP5 manual: keep everything on the XP5 (or two linked XP5s) at 2500 mA or less. */
  labelTotal: 2500,
  price: 109.99,
};

export const CS11_OUTPUTS: Output[] = [
  { id: 'o1', unit: 'CS11', n: 1, volts: '9 V', mA: 500, highCurrent: true },
  { id: 'o2', unit: 'CS11', n: 2, volts: '9 V', mA: 500, highCurrent: true },
  { id: 'o3', unit: 'CS11', n: 3, volts: '9 V (18 V)', mA: 100, switchable: 'DIP 1: off 9 V / on 18 V' },
  { id: 'o4', unit: 'CS11', n: 4, volts: '9 V (18 V)', mA: 100, switchable: 'DIP 2: off 9 V / on 18 V' },
  { id: 'o5', unit: 'CS11', n: 5, volts: '9 V (12 V)', mA: 250, switchable: 'DIP 3: off 9 V / on 12 V' },
  { id: 'o6', unit: 'CS11', n: 6, volts: '9 V (12 V)', mA: 250, switchable: 'DIP 4: off 9 V / on 12 V' },
  { id: 'o7', unit: 'CS11', n: 7, volts: '9 V', mA: 250 },
  { id: 'o8', unit: 'CS11', n: 8, volts: '9 V', mA: 250 },
  { id: 'o9', unit: 'CS11', n: 9, volts: '9 V', mA: 250 },
  { id: 'o10', unit: 'CS11', n: 10, volts: '9 V', mA: 500, highCurrent: true },
  { id: 'o11', unit: 'CS11', n: 11, volts: '9 V', mA: 500, highCurrent: true },
];

export const XP5_OUTPUTS: Output[] = [1, 2, 3, 4, 5].map((n) => ({ id: `x${n}`, unit: 'XP5', n, volts: '9 V', mA: 500, highCurrent: true }));

export const ALL_OUTPUTS: Output[] = [...CS11_OUTPUTS, ...XP5_OUTPUTS];

export interface Load {
  device: string;
  volts: string;
  polarity: string;
  plug: string;
  /** mA used for the budget (the published draw, or the supply recommendation when no draw is published). */
  mA: number | null;
  basis: string;
  uncertain?: boolean;
  /** CS11 (o1–o11) or XP5 (x1–x5) output id, if it is on the board supply. */
  output?: string;
  /** On the board supply only if Steven wants it there. */
  optional?: boolean;
  /** Which Truetone DC cable (or adapter chain) runs to it. */
  cable?: string;
  /** How it is powered when not on the board supply. */
  supply: string;
  /** Converter plug or special cable. */
  adapter?: string;
  note?: string;
}

const CN = 'center-negative';
const BARREL = '5.5 × 2.1 mm barrel';
const VOLCA_PLUG = '1.7 mm center pin (CIOKS: 4.75 × 1.7; Thomann lists the KA-350 as 4.8 × 1.7)';

export const LOADS: Load[] = [
  // ── CS11 high-current outputs (500 mA) ──
  {
    device: 'mc8',
    volts: '9–12 V (run at 9 V)',
    polarity: CN,
    plug: BARREL,
    mA: 500,
    basis: 'Morningstar minimum for the MC8 Pro at 70% brightness; +100 mA with the relay ports (unused here)',
    output: 'o1',
    cable: 'DC18 (white, 18")',
    supply: 'CS11',
    note: 'Exactly the label, which Truetone says each output exceeds. The relay ports are unused, so 500 mA is the real need. If it ever resets, lower the screen/LED brightness first.',
  },
  {
    device: 'nightsky',
    volts: '9 V (max 9 V)',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'Strymon minimum supply rating; no published draw',
    output: 'o2',
    cable: 'DC22 (blue, 22")',
    supply: 'CS11',
    note: 'Only a minimum is published, so it gets a 500 mA output for margin.',
  },
  {
    device: 'acs1',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'Walrus minimum supply rating ("isolated, 300 mA min"); no published draw',
    output: 'o10',
    cable: 'DC18 (white, 18")',
    supply: 'CS11',
    note: 'Walrus: isolated output, no daisy chain.',
  },
  {
    device: 'pog3',
    volts: '9 V (max 10.5 V)',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'EHX published draw ("Current Draw: 300mA at 9V")',
    output: 'o11',
    cable: 'DC18 (white, 18")',
    supply: 'CS11',
    note: 'EHX ships a 9.6 V / 500 mA supply; a 9 V output is fine.',
  },
  // ── XP5 (all 500 mA) ──
  {
    device: 'ridge',
    volts: '9 V (max 9 V)',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'Kernom: 250 mA minimum, 300 mA+ recommended; no published draw',
    uncertain: true,
    output: 'x1',
    cable: 'DC12 (yellow, 12", from the XP5 box)',
    supply: 'XP5',
    note: 'On a 500 mA output: the 300 mA recommendation with 200 mA spare. This is what the XP5 is for.',
  },
  {
    device: 'moho',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'Kernom: 250 mA minimum, 300 mA+ recommended; no published draw',
    uncertain: true,
    output: 'x2',
    cable: 'DC12 (yellow, 12", from the XP5 box)',
    supply: 'XP5',
    note: 'On a 500 mA output, like the Ridge.',
  },
  // ── CS11 250 mA outputs ──
  {
    device: 'tensor',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 220,
    basis: 'Red Panda published consumption (panel says 250 mA supply)',
    output: 'o5',
    cable: 'DC26 (purple, 26")',
    supply: 'CS11',
    note: 'Output 5 is switchable: DIP 3 must stay OFF (9 V).',
  },
  {
    device: 'pitch-fork-plus',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 120,
    basis: 'EHX manual: "requires at least 120mA at 9VDC" (ships with a 9.6 V / 200 mA adapter)',
    output: 'o6',
    cable: 'DC18 (white, 18")',
    supply: 'CS11',
    note: 'Output 6 (250 mA) is switchable: DIP 4 must stay OFF (9 V). 130 mA spare.',
  },
  {
    device: 'elipse',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 200,
    basis: 'Kernom manual: 150 mA minimum, 200 mA+ recommended (FAQ says 250 mA)',
    uncertain: true,
    output: 'o7',
    cable: 'DC12 (yellow, 12")',
    supply: 'CS11',
    note: 'Even the FAQ\u2019s 250 mA fits the label. If it ever resets, swap it with a spare XP5 output.',
  },
  // ── CS11 100 mA outputs ──
  {
    device: 'hm300',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 30,
    basis: 'Behringer published consumption (recommends a 100 mA supply)',
    output: 'o3',
    cable: 'DC22 (blue, 22")',
    supply: 'CS11',
    note: 'Output 3 is switchable: DIP 1 must stay OFF (9 V). Behringer says "2 mm" jack; a standard 2.1 mm plug fits (Thomann). Take the battery out.',
  },
  {
    device: 'tuner',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 20,
    basis: 'On-Stage published consumption (GTP7000); polarity from RockBoard',
    output: 'o4',
    cable: 'DC26 (purple, 26")',
    supply: 'CS11',
    note: 'Output 4 is switchable: DIP 2 must stay OFF (9 V). On-Stage GTP7000: 20 mA, so 80 mA of the label is spare.',
  },
  // ── Vocal setup on the mic stand: own supply (see VOCAL_POWER) ──
  {
    device: 'echomaster',
    volts: '9 V',
    polarity: CN,
    plug: '2.1 mm barrel',
    mA: 25,
    basis: 'DBA published draw',
    supply: 'Own included DBA 9 V adapter, at the mic stand',
    note: 'Mounted on the mic stand and moves with it, so it is not on the board supply. Connect power before the XLRs.',
  },
  // ── Not on the board supply ──
  {
    device: 'oraimo-s120',
    volts: 'mains 125 V',
    polarity: '—',
    plug: 'Attached 5 ft mains cord',
    mA: null,
    basis: 'AC outlets 1250 W total (pass-through); USB 120 W total',
    supply: 'Wall outlet',
    note: 'Feeds the CS11 (AC 1) and the RC-505 adapter (AC 2), runs the KeyStep (USB-C3) and charges the receivers and phone. See "oraimo" below.',
  },
  {
    device: 'rc505',
    volts: '9 V',
    polarity: CN,
    plug: 'Boss PSB-1U',
    mA: 1000,
    basis: 'Boss published draw (1.0 A with phantom, 0.9 A without)',
    supply: 'Own Boss PSB-1U adapter (9 V, 2 A), plugged into the oraimo AC outlet 2',
    note: 'Draws 2× the biggest board output; Boss says use only the PSB-1U. Never on the CS11 or XP5.',
  },
  {
    device: 'frfr-go',
    volts: 'mains 100–240 V',
    polarity: '—',
    plug: 'C7 (figure-8) mains cable',
    mA: null,
    basis: '45 W from the wall; internal Li-ion (13 h, recharge ≤ 3 h)',
    supply: 'Wall outlet (both oraimo AC outlets are taken), or its battery',
    note: 'No DC input at all. 45 W would fit the oraimo\u2019s 1250 W easily if an outlet were free (e.g. with the RC-505 on the wall instead).',
  },
  // ── Bass rig: supply UNKNOWN (see BASS_RIG_POWER) ──
  {
    device: 'tuner-bass',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 20,
    basis: 'On-Stage published consumption (GTP7000); polarity from RockBoard',
    supply: 'UNKNOWN',
    note: 'Bass rig. No battery option. Not on the CS11.',
  },
  {
    device: 'fig-fumb',
    volts: '9 V',
    polarity: CN,
    plug: '2.1 mm Boss-style',
    mA: 55,
    basis: 'Stone Deaf manual draw (product page says 9 V 100 mA)',
    supply: 'UNKNOWN',
    note: 'Bass rig. The manual lists no battery option and asks for an isolated supply to reduce noise. Not on the CS11.',
  },
  {
    device: 'fender-rumble-25',
    volts: 'mains',
    polarity: '—',
    plug: 'IEC mains cable',
    mA: null,
    basis: 'Fender: 70 W max / 35 W typical from the wall',
    supply: 'Mains',
    note: 'Bass rig amp. Not a DC device.',
  },
  {
    device: 'keystep37',
    volts: 'USB 5 V',
    polarity: '— (USB)',
    plug: 'USB-C (no DC jack)',
    mA: 500,
    basis: 'Arturia PSU sheet: KeyStep 37 mk2 = USB-C, 5 V DC 500 mA (a rating, not a measured draw)',
    supply: 'oraimo USB-C3 (5 V) → USB-C ↔ USB-C cable',
    note: 'Caution: USB from a GaN charger can add whine or ground noise. The mk2 has no DC jack, so if you hear it, add a USB ground-loop isolator or run it from a separate USB power bank. Never the board supply.',
  },
  {
    device: 'vt12',
    volts: '3 V',
    polarity: '—',
    plug: 'Roland PSB-6U / UDC-25 USB',
    mA: 380,
    basis: 'Roland published draw',
    supply: '2× AA (about 6 h), PSB-6U (3 V) or UDC-25 USB cable',
    note: '3 V device. Any CS11 output would destroy it.',
  },
  {
    device: 'alesis-kit',
    volts: '9 V',
    polarity: 'center-POSITIVE',
    plug: 'included Alesis adapter',
    mA: 500,
    basis: 'Alesis Command module spec (9 VDC, 500 mA, center-positive)',
    supply: 'Own included adapter',
    note: 'Center-positive and not on the board.',
  },
  {
    device: 'spark-go',
    volts: 'USB-C 5 V',
    polarity: '—',
    plug: 'USB-C',
    mA: 1200,
    basis: 'Positive Grid input rating (5 V 1.2 A; 5 V 2 A charger is fine)',
    supply: 'Internal battery (8 h at half volume), USB-C charging',
  },
  {
    device: 'spark-link',
    volts: 'USB 5 V',
    polarity: '—',
    plug: 'USB-C',
    mA: 1000,
    basis: 'Positive Grid recommends a 5 V / 1 A charger',
    supply: 'Internal 500 mAh batteries (6 h); charge on the oraimo USB-A',
  },
  {
    device: 'joyo-jw06',
    volts: 'USB 5 V',
    polarity: '—',
    plug: 'USB (charging case)',
    mA: 2000,
    basis: 'JOYO: 5 V / 2 A charger into the case',
    supply: 'Internal batteries (5+ h) + charging case; charge the case on the oraimo USB-C2',
  },
  {
    device: 'tribit',
    volts: 'mains or USB-C',
    polarity: '—',
    plug: 'AC cable / USB-C',
    mA: null,
    basis: 'built-in AC supply; USB-C input rating not published',
    supply: 'Mains (AC cable) or its battery (30 h)',
  },
  {
    device: 'schecter-avenger',
    volts: '9 V battery',
    polarity: '—',
    plug: '9 V clip',
    mA: null,
    basis: 'Sustainiac: ~2 mA standby, more when sustaining (15–40 h per battery)',
    supply: '9 V battery in the guitar',
    note: 'The Sustainiac neck driver is also the active neck pickup: a flat battery silences the neck pickup. Unplug when not playing.',
  },
  {
    device: 'schecter-stiletto-extreme-4',
    volts: '9 V battery',
    polarity: '—',
    plug: '9 V clip',
    mA: null,
    basis: 'active 2-band EQ',
    supply: '9 V battery in the bass',
    note: 'The jack switches the battery on: unplug when not playing.',
  },
  // ── Synth desk (see SYNTH_POWER) ──
  {
    device: 'volca-keys',
    volts: '9 V',
    polarity: 'center-POSITIVE',
    plug: VOLCA_PLUG,
    mA: 150,
    basis: 'no published draw; users report roughly 20–150 mA, so it is budgeted at the top of that',
    uncertain: true,
    cable: 'Volca Mix DC cable (included)',
    supply: 'Volca Mix DC OUT (planned). Until then 6× AA (about 10 h) or its own Korg KA-350',
    note: 'Center-positive: never a straight CS11 or XP5 cable.',
  },
  {
    device: 'volca-bass',
    volts: '9 V',
    polarity: 'center-POSITIVE',
    plug: VOLCA_PLUG,
    mA: 150,
    basis: 'no published draw; users report roughly 20–150 mA, so it is budgeted at the top of that',
    uncertain: true,
    cable: 'Volca Mix DC cable (included)',
    supply: 'Volca Mix DC OUT (planned). Until then 6× AA (about 10 h) or a Korg KA-350',
    note: 'Center-positive: never a straight CS11 or XP5 cable.',
  },
  {
    device: 'volca-drum',
    volts: '9 V',
    polarity: 'center-POSITIVE',
    plug: VOLCA_PLUG,
    mA: 344,
    basis: 'Korg spec: current consumption 344 mA',
    cable: 'Volca Mix DC cable (included)',
    supply: 'Volca Mix DC OUT (planned). Until then 6× AA (about 8 h) or a Korg KA-350',
    note: 'The hungriest Volca by far: more than the other two together.',
  },
  {
    device: 'midi-thru5',
    volts: 'USB 5 V',
    polarity: '— (USB)',
    plug: 'USB-C (cable included)',
    mA: 4,
    basis: 'CME spec: 20 mW (4 mA at 5 V)',
    supply: 'A USB port on the synth-desk power strip, or any 5 V USB charger',
    note: 'It cannot be powered over MIDI. A power bank may switch off at this tiny load unless it has an always-on (low-current) mode.',
  },
  {
    device: 'volca-mix',
    volts: '9 V',
    polarity: 'own adapter',
    plug: 'included Korg adapter',
    mA: 300,
    basis: 'Korg: 300 mA for the mixer itself; its three DC OUT jacks share 800 mA for the Volcas',
    optional: true,
    supply: 'Its own included adapter on the synth-desk power strip',
    note: 'Planned buy. One adapter for the mixer and all three Volcas.',
  },
];

/** Synth desk: three Volcas, the Thru5 WC and the (planned) Volca Mix. Off the board supply, on their own mains strip. */
export const SYNTH_POWER = {
  devices: ['volca-keys', 'volca-bass', 'volca-drum', 'midi-thru5', 'volca-mix'],
  volcas: ['volca-keys', 'volca-bass', 'volca-drum'],
  /** Korg: the Volca Mix DC OUT jacks share 800 mA at 9 V. */
  dcOutLimit: 800,
  why: 'The Volcas are center-positive with a 1.7 mm pin, so the pedal supplies (center-negative, 2.1 mm) are the wrong fit without adapter stacks, and the synth desk is not on the board anyway. Both oraimo AC outlets are taken, so the desk gets its own power strip.',
  pick: 'Korg Volca Mix',
  options: [
    {
      name: 'Recommended: Korg Volca Mix',
      price: [130, 160] as [number, number],
      detail:
        'One adapter powers the mixer and, through its three DC OUT jacks, all three Volcas (DC cables included). It also solves the audio: Keys and Bass on the two mono channels, the Drum on the stereo channel, one stereo RCA out to the RC-505 INST 2 L/R. Three audio cables are included too.',
      caveat: 'The three Volcas share 800 mA: Drum 344 + Keys ≈ 150 + Bass ≈ 150 ≈ 644 mA. Fine for these three; a fourth Volca needs its own supply.',
    },
    {
      name: 'Power only: one Korg KA-350 + a 3-way Volca daisy chain',
      price: [50, 65] as [number, number],
      detail:
        'KA-350 (9 V 1.7 A, center-positive, about $40–50) and a 3-plug daisy-chain cable with 1.7 mm center-positive plugs (about $10–15). 644 of 1700 mA.',
      caveat: 'Powers them but does not mix them: the RC-505 has two line inputs (INST 2 L and R), so the third Volca still needs a mixer. A shared, non-isolated supply can buzz between digital (Drum) and analog (Keys, Bass) units; if it does, give the Drum its own adapter.',
    },
    {
      name: 'Batteries',
      price: [35, 60] as [number, number],
      detail: '18× AA NiMH (Eneloop-type) and a charger. About 10 h for the Keys and Bass, about 8 h for the Drum. Set global 2 (battery type) to NiMH on each so the level shows correctly.',
      caveat: 'Silent and hum-free, good for the couch. Not for long sessions, and the Drum empties first.',
    },
  ],
  parts: [
    { item: 'Korg Volca Mix (adapter, 3 DC cables, 3 audio cables included)', qty: 1, price: [130, 160] as [number, number] },
    { item: 'Surge-protected power strip with USB-A ports (desk)', qty: 1, price: [15, 30] as [number, number], note: 'Volca Mix adapter in an outlet; Thru5 WC USB cable in a USB port' },
    { item: '2× RCA → 2× 1/4" TS stereo cable, 1.5–3 m', qty: 1, price: [10, 15] as [number, number], note: 'Volca Mix main out → RC-505 INST 2 L/R' },
  ],
  notes: [
    'Never a CS11 or XP5 output: those are center-negative. Every Volca, the Volca Mix and the KA-350 are center-positive.',
    'The Thru5 WC needs only 20 mW: any USB port works. Avoid USB power banks with auto-off.',
    'USB → 9 V boost cables exist, but each Volca would need its own (the Drum wants 344 mA), and USB chargers are a common source of whine. Not recommended here.',
    'Draws for the Keys and Bass are budgeted, not measured. A USB-style inline meter on the DC side, or a multimeter, settles it.',
  ],
};

export const synthDcLoad = () =>
  SYNTH_POWER.volcas.reduce((s, d) => s + (LOADS.find((l) => l.device === d)?.mA ?? 0), 0);

/** Vocal setup: the Echo Master lives on the mic stand with its own adapter. */
export const VOCAL_POWER = {
  devices: ['echomaster'],
  why: 'The Echo Master is mounted on the mic stand and moves around with it, so it runs from its own DBA 9 V adapter, not the pedalboard supply. The mic is dynamic and needs no power; RC-505 phantom stays OFF.',
};

/** Bass corner (Schecter → GTP7000 → Fig Fumb → Rumble 25): its own power, never the board supply; which adapter is not decided. */
export const BASS_RIG_POWER = {
  devices: ['tuner-bass', 'fig-fumb'],
  status: 'UNKNOWN',
  why: 'The bass corner is across the room and mostly for other people, so it has its own power: neither pedal is on the CS11 or XP5, and nothing from the main board is in the corner. Neither pedal documents a battery option.',
  /** Supply ratings, not draws: the Fig Fumb product page asks for 100 mA, the tuner draws 20 mA. */
  supplyTarget: '9 V DC, center-negative, 2.1 mm, at least 150 mA in total (draws add up to 75 mA)',
  options: [
    {
      name: 'Cheapest: one 9 V adapter + a 2-plug daisy-chain cable',
      detail:
        'Any regulated 9 V center-negative 2.1 mm adapter rated 500 mA or more (Boss PSA-style or a generic pedal adapter) and a 2-way daisy-chain/splitter cable. Roughly $15–25.',
      caveat:
        'Shared ground: the tuner\u2019s digital display can leak a whine or hiss into the Fig Fumb, and a fuzz amplifies whatever is on its supply. Stone Deaf asks for an isolated supply. Usually fine with only two pedals; if it whines, move the Fig Fumb to its own adapter or go isolated.',
    },
    {
      name: 'Quieter: a small isolated supply',
      detail:
        'A compact supply with 4–8 isolated 9 V outputs (Donner, Caline, Joyo and similar budget bricks run roughly $30–60; Truetone/Cioks/Strymon cost more). Each output should be rated 100 mA or more.',
      caveat: 'Isolation fixes the daisy-chain noise. Spare outputs leave room for another bass pedal later.',
    },
    {
      name: 'Two adapters',
      detail: 'One 9 V center-negative adapter per pedal. Two wall plugs, but each pedal has its own supply.',
      caveat: 'Avoid unregulated "9 V" wall warts: they read 11–13 V with a light load and hum.',
    },
  ],
  notes: [
    'Keep it separate from the board: do not borrow a CS11 or XP5 output for it. Three XP5 outputs are spare, but the corner is across the room: give it its own supply.',
    'Never the Alesis or Volca adapters: both are center-POSITIVE.',
  ],
};

export const POWER_NOTES = [
  'CS11: 11 isolated, regulated, center-negative outputs with 5.5 × 2.1 mm cables (11 included: 2× DC26 purple, 2× DC22 blue, 4× DC18 white, 3× DC12 yellow, plus an MC2 combiner).',
  'XP5: 5 more isolated 9 V 500 mA outputs. It has no adapter: the included 20" DCLINK runs from the CS11 rear 12 V jack to either XP5 input. In the box: 3× DC18, 2× DC12, DCLINK, CYR.',
  'Output numbers are not printed on either unit: number the CS11 1–11 left to right as in its manual, the XP5 1–5, and label the cables (e.g. "C1", "X1").',
  'CS11 outputs 3–6 have DIP switches on the bottom (3/4: 9 or 18 V; 5/6: 9 or 12 V). Every device here is 9 V: leave all four switches OFF. The XP5 is 9 V only.',
  'Anything drawing more than 400 mA goes on CS11 1, 2, 10, 11 or any XP5 output (Truetone).',
  'Truetone says each output handles more than its label; the limits that matter are the totals: 3450 mA for the CS11 and 2500 mA for the XP5. A pedal on too small an output just fails to start; nothing is damaged.',
  'CS11 rear 12 V output and the XP5 link jacks: center-POSITIVE, for Truetone expansion boxes only. Never a pedal.',
  'Converter plugs: CS11 box CYR (red, reverse polarity 2.1 mm), CL6 (green, reverse 2.5 mm), C2.5 (gray, 2.5 mm), C35 (black, 3.5 mm), CBAT (battery clip); XP5 box another CYR.',
];

/** The oraimo HyperGaN S120 charging station: mains for the CS11 and RC-505, USB for the KeyStep and chargers. */
export const ORAIMO_PLAN = {
  device: 'oraimo-s120',
  ac: [
    { port: 'AC outlet 1', device: 'truetone-cs11', what: 'CS11 IEC mains cable (via the MOD 2 patch bay IEC thru)', watts: 'CS11 input 100–240 V, 1.5 A max; about 25–30 W for this board (estimate: 2.7 A × 9 V at ~85% efficiency)' },
    { port: 'AC outlet 2', device: 'rc505', what: 'Boss PSB-1U adapter (RC-505mkII)', watts: 'about 10 W (1.0 A at 9 V)' },
  ],
  usb: [
    { port: 'USB-C3 (30 W)', device: 'keystep37', what: 'KeyStep 37 mk2 bus power, USB-C ↔ USB-C cable', mA: 500, note: 'Arturia rates it 5 V 500 mA. If it will not power up from C to C, use its included USB-C → USB-A cable on the USB-A port (swap with the Spark LINK).' },
    { port: 'USB-C1 (100 W)', device: 'phone', what: 'Phone', mA: null, note: 'Plug it in before the set: a new device can make the charger reset every port for a moment.' },
    { port: 'USB-C2 (100 W)', device: 'joyo-jw06', what: 'JOYO JW-06 charging case', mA: 2000, note: '5 V / 2 A (10 W)' },
    { port: 'USB-A (30 W)', device: 'spark-link', what: 'Spark LINK TX/RX (one set at a time)', mA: 1000, note: '5 V / 1 A' },
  ],
  wall: [{ device: 'frfr-go', what: 'HeadRush FRFR-GO: its own C7 mains cable on a wall outlet (both oraimo AC outlets are taken). 45 W would fit the oraimo if an outlet were free.' }],
  capacity: [
    'AC: about 40 W planned (CS11 + RC-505) of 1250 W. Adding the FRFR-GO (45 W) would still be under 10%.',
    'USB: about 25 W while everything charges (KeyStep 2.5 W, JOYO case 10 W, Spark LINK 5 W, a phone 5–25 W) of 120 W. With all four ports in use, USB-C3 and USB-A share about 24 W (oraimo chart), so the KeyStep (2.5 W) and Spark LINK (5 W) fit.',
  ],
  cautions: [
    'KeyStep on GaN USB: switch-mode chargers can put whine or ground noise into a synth. If the Volcas/KeyStep path hums or whines, add a USB ground-loop isolator or run the KeyStep from a separate USB power bank (the KeyStep 37 mk2 has no DC jack).',
    'Check the oraimo AC outlets are 3-pin (grounded) before running the CS11 from them: Truetone says never remove the ground pin on IEC cables. If they are 2-pin, plug the CS11 into the wall instead.',
    'It is not a surge protector or power conditioner. For gigs on unknown mains, put a surge-protected strip before it.',
    'US 120 V only (the AC outlets pass mains straight through).',
  ],
  mounting: [
    'Put it beside the board at the rear right, next to the MOD 2 patch bay, where every mains lead is short. Dual Lock it to the floor end of the XPND\u2019s rear rail or to a small plywood plate that sits under the board\u2019s rear feet, so stepping on cables cannot drag it.',
    'Under the board only if the clearance allows: the AC outlets are on both sides and the PSB-1U brick and the CS11 IEC plug stick out sideways. Leave air around it; it gets warm.',
    'Keep mains away from feet and signal: run the oraimo cord and the two AC leads along the rear edge only, cable-tied to the rear rail, never across the front where you stand. Cross audio/MIDI at 90° if you must.',
    'Strain relief: loop and tie each mains lead to the rail 5–10 cm from its plug so a tug pulls the tie, not the plug. Use the oraimo\u2019s 5 ft cord to reach the wall rather than a second extension.',
    'Unplug the oraimo cord from the wall (not the board end) when packing up, and never coil mains in with the guitar cables.',
  ],
};

export const outputById = (id: string) => ALL_OUTPUTS.find((o) => o.id === id);
export const outputName = (id: string) => {
  const o = outputById(id);
  return o ? `${o.unit} ${o.n}` : id;
};
export const outputLabel = (id: string) => {
  const o = outputById(id);
  return o ? `${o.unit} output ${o.n} (${o.volts}, ${o.mA} mA)` : id;
};
export const loadFor = (device: string) => LOADS.find((l) => l.device === device);

export function outputUse(id: string) {
  const o = outputById(id)!;
  const loads = LOADS.filter((l) => l.output === id);
  const used = loads.reduce((s, l) => s + (l.mA ?? 0), 0);
  return { output: o, loads, used, headroom: loads.length ? o.mA - used : null, over: used > o.mA };
}

/** Totals per unit. `withOptional` adds the optional loads that are on a board output. */
export function powerSummary(opts: { withOptional?: boolean } = {}) {
  const { withOptional = true } = opts;
  const on = LOADS.filter((l) => l.output && (withOptional || !l.optional));
  const sum = (unit: Unit) => on.filter((l) => outputById(l.output!)!.unit === unit).reduce((s, l) => s + (l.mA ?? 0), 0);
  const uses = ALL_OUTPUTS.map((o) => outputUse(o.id));
  const cs11 = sum('CS11');
  const xp5 = sum('XP5');
  return {
    cs11,
    xp5,
    used: cs11 + xp5,
    unknown: on.filter((l) => l.mA == null || l.uncertain).length,
    outputs: ALL_OUTPUTS.length,
    outputsUsed: uses.filter((u) => u.loads.length).length,
    outputsFree: uses.filter((u) => !u.loads.length).length,
    overloaded: uses.filter((u) => u.over).length,
  };
}

/** Computed checks first, then the rig-specific warnings. */
export function powerWarnings(nameOf: (device: string) => string = (d) => d): string[] {
  const w: string[] = [];
  for (const o of ALL_OUTPUTS) {
    const u = outputUse(o.id);
    if (u.over)
      w.push(
        `${o.unit} output ${o.n} is labelled ${o.mA} mA but ${u.loads.map((l) => nameOf(l.device)).join(' + ')} ${u.loads.length > 1 ? 'are' : 'is'} budgeted at ${u.used} mA.`,
      );
  }
  const s = powerSummary();
  if (s.cs11 > CS11.labelTotal) w.push(`CS11 total ${s.cs11} mA is over its ${CS11.labelTotal} mA.`);
  if (s.xp5 > XP5.labelTotal) w.push(`XP5 total ${s.xp5} mA is over its ${XP5.labelTotal} mA.`);
  if (s.used > CS11.labelTotal) w.push(`CS11 + XP5 together draw ${s.used} mA, over the CS11\u2019s ${CS11.labelTotal} mA: Truetone does not say whether the XP5 load counts against it.`);
  w.push(
    'MC8 Pro needs at least 500 mA (600 mA with the relay ports, which are unused): CS11 output 1. Never a 250 mA output.',
    'NightSky, ACS1 and POG3 publish only "300 mA minimum" supply ratings (POG3: a 300 mA draw), so they take CS11 outputs 2, 10 and 11. The Ridge and Moho (250 mA minimum, 300 recommended) are on XP5 outputs 1 and 2 at 500 mA.',
    'DIP switches for CS11 outputs 3–6 must all be OFF (9 V). The HM300, tuner, Tensor and Pitch Fork+ sit on those outputs, and the NightSky/Ridge are 9 V maximum.',
    'RC-505mkII draws about 1 A: its own PSB-1U only (on the oraimo AC 2). FRFR-GO is mains/battery. VT-12 is a 3 V device. The KeyStep 37 mk2 is USB-C only and the Alesis module is center-positive: none of these go on the board supply. The Volcas are center-positive too: they live on the synth desk (see "Synth desk" below).',
    `${s.outputsFree} outputs are free for new pedals (${ALL_OUTPUTS.filter((o) => !outputUse(o.id).loads.length).map((o) => `${o.unit} ${o.n}`).join(', ')}); the XP5 ones are 500 mA.`,
    'Bass corner power is UNKNOWN but separate: the second GTP7000 and the Fig Fumb are not on the board supply. See "Bass corner" below.',
  );
  return w;
}
