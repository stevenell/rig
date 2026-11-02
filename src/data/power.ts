/**
 * Power plan: Truetone 1 SPOT Pro CS11 outputs and what is on each.
 *
 * Output ratings are from Truetone (CS11 manual v1.3 + product page). Device
 * figures are from each manual; `basis` says whether a number is a published
 * draw or only a supply recommendation (which overstates the real draw), and
 * `uncertain` marks numbers that are guesses or conflict between sources.
 */

export interface Output {
  id: string;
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

export const CS11_OUTPUTS: Output[] = [
  { id: 'o1', n: 1, volts: '9 V', mA: 500, highCurrent: true },
  { id: 'o2', n: 2, volts: '9 V', mA: 500, highCurrent: true },
  { id: 'o3', n: 3, volts: '9 V (18 V)', mA: 100, switchable: 'DIP 1: off 9 V / on 18 V' },
  { id: 'o4', n: 4, volts: '9 V (18 V)', mA: 100, switchable: 'DIP 2: off 9 V / on 18 V' },
  { id: 'o5', n: 5, volts: '9 V (12 V)', mA: 250, switchable: 'DIP 3: off 9 V / on 12 V' },
  { id: 'o6', n: 6, volts: '9 V (12 V)', mA: 250, switchable: 'DIP 4: off 9 V / on 12 V' },
  { id: 'o7', n: 7, volts: '9 V', mA: 250 },
  { id: 'o8', n: 8, volts: '9 V', mA: 250 },
  { id: 'o9', n: 9, volts: '9 V', mA: 250 },
  { id: 'o10', n: 10, volts: '9 V', mA: 500, highCurrent: true },
  { id: 'o11', n: 11, volts: '9 V', mA: 500, highCurrent: true },
];

export interface Load {
  device: string;
  volts: string;
  polarity: string;
  plug: string;
  /** mA used for the budget (the published draw, or the supply recommendation when no draw is published). */
  mA: number | null;
  basis: string;
  uncertain?: boolean;
  /** CS11 output id, if it is on the CS11. */
  output?: string;
  /** How it is powered when not on the CS11. */
  supply: string;
  /** Converter plug or special cable. */
  adapter?: string;
  note?: string;
}

const CN = 'center-negative';
const BARREL = '5.5 × 2.1 mm barrel';

export const LOADS: Load[] = [
  // ── High-current outputs (500 mA) ──
  {
    device: 'mc8',
    volts: '9–12 V (run at 9 V)',
    polarity: CN,
    plug: BARREL,
    mA: 500,
    basis: 'Morningstar minimum for the MC8 Pro at 70% brightness; +100 mA with the relay ports',
    output: 'o1',
    supply: 'CS11',
    note: 'The old plan budgeted 250 mA; that was the plain MC8 figure (120 mA) with margin. The Pro needs a 500 mA output. Plug size not stated by Morningstar.',
  },
  {
    device: 'nightsky',
    volts: '9 V (max 9 V)',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'Strymon minimum supply rating; no published draw',
    output: 'o2',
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
    supply: 'CS11',
    note: 'EHX ships a 9.6 V / 500 mA supply; a 9 V output is fine.',
  },
  // ── 250 mA outputs ──
  {
    device: 'tensor',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 220,
    basis: 'Red Panda published consumption (panel says 250 mA supply)',
    output: 'o5',
    supply: 'CS11',
    note: 'Output 5 is switchable: DIP 3 must stay OFF (9 V).',
  },
  {
    device: 'ridge',
    volts: '9 V (max 9 V)',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'Kernom: 250 mA minimum, 300 mA+ recommended; no published draw',
    uncertain: true,
    output: 'o7',
    supply: 'CS11',
  },
  {
    device: 'moho',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'Kernom: 250 mA minimum, 300 mA+ recommended; no published draw',
    uncertain: true,
    output: 'o8',
    supply: 'CS11',
  },
  {
    device: 'elipse',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 200,
    basis: 'Kernom manual: 150 mA minimum, 200 mA+ recommended (FAQ says 250 mA)',
    uncertain: true,
    output: 'o9',
    supply: 'CS11',
  },
  {
    device: 'pitch-fork-plus',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 120,
    basis: 'EHX manual: "requires at least 120mA at 9VDC" (ships with a 9.6 V / 200 mA adapter)',
    output: 'o6',
    supply: 'CS11',
    note: 'Output 6 (250 mA) is switchable: DIP 4 must stay OFF (9 V). Freed when the Echo Master moved to its own supply on the mic stand.',
  },
  // ── 100 mA outputs ──
  {
    device: 'hm300',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 30,
    basis: 'Behringer published consumption (recommends a 100 mA supply)',
    output: 'o3',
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
  // ── Not on the CS11 ──
  {
    device: 'rc505',
    volts: '9 V',
    polarity: CN,
    plug: 'Boss PSB-1U',
    mA: 1000,
    basis: 'Boss published draw (1.0 A with phantom, 0.9 A without)',
    supply: 'Own Boss PSB-1U adapter (9 V, 2 A)',
    note: 'Draws 4× the CS11\u2019s biggest output; Boss says use only the PSB-1U. Never on the CS11.',
  },
  {
    device: 'frfr-go',
    volts: 'mains 100–240 V',
    polarity: '—',
    plug: 'C7 (figure-8) mains cable',
    mA: null,
    basis: '45 W from the wall; internal Li-ion (13 h, recharge ≤ 3 h)',
    supply: 'Mains (C7 cable) or its battery',
    note: 'No DC input at all: it cannot go on the CS11.',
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
    volts: '12 V or USB 5 V',
    polarity: 'center-POSITIVE (12 V DC jack)',
    plug: 'DC jack or USB-B',
    mA: null,
    basis: 'Arturia: 12 V DC 1.5 A adapter (not included) or USB',
    supply: 'USB (computer or phone charger)',
    note: 'Center-positive 12 V at up to 1.5 A: the CS11 12 V outputs are center-negative and 250 mA. Use USB.',
  },
  {
    device: 'volca-keys',
    volts: '9 V',
    polarity: 'center-POSITIVE',
    plug: 'Korg KA-350 (size not published)',
    mA: null,
    basis: 'no published draw; Korg KA-350 adapter is 9 V 1.7 A',
    uncertain: true,
    supply: '6× AA (about 10 h) or a Korg KA-350',
    adapter: 'CYR (red) reverse-polarity plug if ever put on a CS11 9 V output',
    note: 'Center-positive: a straight CS11 cable would reverse it. Off the board anyway.',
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
    supply: 'Internal 500 mAh batteries (6 h), USB charging',
  },
  {
    device: 'joyo-jw06',
    volts: 'USB 5 V',
    polarity: '—',
    plug: 'USB (charging case)',
    mA: 2000,
    basis: 'JOYO: 5 V / 2 A charger into the case',
    supply: 'Internal batteries (5+ h) + charging case',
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
];

/** Vocal setup: the Echo Master lives on the mic stand with its own adapter. */
export const VOCAL_POWER = {
  devices: ['echomaster'],
  why: 'The Echo Master is mounted on the mic stand and moves around with it, so it runs from its own DBA 9 V adapter, not the pedalboard supply. The mic is dynamic and needs no power; RC-505 phantom stays OFF.',
};

/** Bass corner (Schecter → GTP7000 → Fig Fumb → Rumble 25): its own power, never the board supply; which adapter is not decided. */
export const BASS_RIG_POWER = {
  devices: ['tuner-bass', 'fig-fumb'],
  status: 'UNKNOWN',
  why: 'The bass corner is across the room and mostly for other people, so it has its own power: neither pedal is on the CS11 (or the planned CIOKS), and nothing from the main board is in the corner. Neither pedal documents a battery option.',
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
    'Keep it separate from the board: do not borrow a CS11 or CIOKS output for it. When the board moves to the CIOKS, the retired CS11 could become the bass corner\u2019s supply.',
    'Never the Alesis or Volca adapters: both are center-POSITIVE.',
  ],
};

export const POWER_NOTES = [
  'All 11 front outputs are isolated, regulated and center-negative, with 5.5 × 2.1 mm cables (11 included: 2× 26", 2× 22", 4× 18", 3× 12", plus an MC2 combiner).',
  'Output numbers are not printed on the unit: number 1–11 left to right as in the manual diagram, and label the cables.',
  'Outputs 3–6 have DIP switches on the bottom (3/4: 9 or 18 V; 5/6: 9 or 12 V). Every device here is 9 V: leave all four switches OFF.',
  'Anything drawing more than 400 mA goes on 1, 2, 10 or 11 (Truetone).',
  'Truetone says each output handles more than its label; the real limit is the 3450 mA total. A pedal on too small an output just fails to start; nothing is damaged.',
  'Rear 12 V output: center-POSITIVE, for Truetone XP5/XP8 expansion boxes only. Do not plug pedals into it.',
  'Converter plugs in the box: CYR (red, reverse polarity 2.1 mm), CL6 (green, reverse 2.5 mm), C2.5 (gray, 2.5 mm), C35 (black, 3.5 mm), CBAT (battery clip).',
];

export const outputById = (id: string) => CS11_OUTPUTS.find((o) => o.id === id);
export const outputLabel = (id: string) => {
  const o = outputById(id);
  return o ? `output ${o.n} (${o.volts}, ${o.mA} mA)` : id;
};
export const loadFor = (device: string) => LOADS.find((l) => l.device === device);

export function outputUse(id: string) {
  const o = outputById(id)!;
  const loads = LOADS.filter((l) => l.output === id);
  const used = loads.reduce((s, l) => s + (l.mA ?? 0), 0);
  return { output: o, loads, used, headroom: loads.length ? o.mA - used : null, over: used > o.mA };
}

export function powerSummary() {
  const on = LOADS.filter((l) => l.output);
  const uses = CS11_OUTPUTS.map((o) => outputUse(o.id));
  return {
    used: on.reduce((s, l) => s + (l.mA ?? 0), 0),
    unknown: on.filter((l) => l.mA == null || l.uncertain).length,
    outputsUsed: uses.filter((u) => u.loads.length).length,
    outputsFree: uses.filter((u) => !u.loads.length).length,
    overloaded: uses.filter((u) => u.over).length,
  };
}

/** Computed checks first, then the rig-specific warnings. */
export function powerWarnings(nameOf: (device: string) => string = (d) => d): string[] {
  const w: string[] = [];
  for (const o of CS11_OUTPUTS) {
    const u = outputUse(o.id);
    if (u.over)
      w.push(
        `Output ${o.n} is labelled ${o.mA} mA but ${u.loads.map((l) => nameOf(l.device)).join(' + ')} ${u.loads.length > 1 ? 'are' : 'is'} budgeted at ${u.used} mA.`,
      );
  }
  const s = powerSummary();
  if (s.used > CS11.labelTotal) w.push(`Total ${s.used} mA is over the CS11\u2019s ${CS11.labelTotal} mA.`);
  w.push(
    'Ridge and Moho on 250 mA outputs: Kernom asks for 250 mA minimum and recommends 300. Truetone says the outputs deliver more than the label and the total has lots of room, so this should be fine; if either resets when engaged or a PC arrives, measure it (Truetone mA meter) or swap it with the Tensor.',
    'MC8 Pro needs at least 500 mA (600 mA with the relay ports): output 1 only. Do not put it on a 250 mA output.',
    'NightSky, ACS1 and POG3 publish only "300 mA minimum" supply ratings (POG3: a 300 mA draw), so they take the other 500 mA outputs.',
    'DIP switches for outputs 3–6 must all be OFF (9 V). The HM300, tuner, Tensor and Pitch Fork+ sit on those outputs, and the NightSky/Ridge are 9 V maximum.',
    'RC-505mkII draws about 1 A: its own PSB-1U only. FRFR-GO is mains/battery. VT-12 is a 3 V device. KeyStep 37, Volca Keys and the Alesis module are center-positive: none of these go on the CS11.',
    'All 11 outputs are used (the Pitch Fork+ took output 6 when the Echo Master moved to its own supply on the mic stand). Adding a board pedal means a Truetone XP5/XP8 on the rear 12 V jack, or sharing a 100 mA output with the MC2 cable only for tiny pedals (e.g. HM300 30 mA + tuner 20 mA on one output).',
    'Bass corner power is UNKNOWN but separate: the second GTP7000 and the Fig Fumb are not on the board supply. See "Bass corner" below.',
  );
  return w;
}
