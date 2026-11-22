/**
 * Power plan: Truetone 1 SPOT Pro CS11 + XP5 expansion (16 isolated 9 V
 * outputs) and what is on each, plus the two One Beat power strips that feed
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
const VOLCA_PLUG = '1.7 mm center pin (Thomann lists the KA-350 as 4.8 × 1.7)';

export const LOADS: Load[] = [
  // ── CS11 high-current outputs (500 mA): the middle and right of the board ──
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
    device: 'moho',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'Kernom: 250 mA minimum, 300 mA+ recommended; no published draw',
    uncertain: true,
    output: 'o10',
    cable: 'DC18 (white, 18")',
    supply: 'CS11',
    note: 'On a 500 mA output: the 300 mA recommendation with 200 mA spare. Output 10 sits almost under it now the CS11 runs lengthwise along the rear.',
  },
  {
    device: 'ridge',
    volts: '9 V (max 9 V)',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'Kernom: 250 mA minimum, 300 mA+ recommended; no published draw',
    uncertain: true,
    output: 'o11',
    cable: 'DC18 (white, 18")',
    supply: 'CS11',
    note: 'On a 500 mA output, like the Moho. Output 11 is the CS11 end nearest it; from the XP5 at the far end it would need a DC26.',
  },
  {
    device: 'nightsky',
    volts: '9 V (max 9 V)',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'Strymon minimum supply rating; no published draw',
    uncertain: true,
    supply: 'Own Strymon 9 V DC adapter (up to 667 mA) on One Beat strip A AC 3',
    note: 'On the synth desk behind the RC-505, off the board supply. Strymon: 9 V center-negative, 300 mA minimum, never above 9 V. Adapter picks under "Synth desk" (NightSky power).',
  },
  // ── XP5 (all 500 mA): on the telescoping section, under the left half ──
  {
    device: 'tensor',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 220,
    basis: 'Red Panda published consumption (panel says 250 mA supply)',
    output: 'x1',
    cable: 'DC22 (blue, 22")',
    supply: 'XP5',
    note: 'The farthest pedal from the supplies: XP5 output 1 is the nearest output to it.',
  },
  {
    device: 'lvx',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'Meris minimum supply rating ("at least 300 mA"); about 238 mA measured by a third party, unverified',
    output: 'x2',
    cable: 'DC22 (blue, 22")',
    supply: 'XP5',
    note: 'In the front row between the ACS1 and the MC8, on the NightSky\u2019s old DC22. Its DC jack position is not known, so the run is worked to the middle of its rear edge: about 39 cm, 17 cm spare.',
  },
  {
    device: 'pog3',
    volts: '9 V (max 10.5 V)',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'EHX published draw ("Current Draw: 300mA at 9V")',
    output: 'x3',
    cable: 'DC18 (white, 18")',
    supply: 'XP5',
    note: 'EHX ships a 9.6 V / 500 mA supply; a 9 V output is fine.',
  },
  {
    device: 'acs1',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 300,
    basis: 'Walrus minimum supply rating ("isolated, 300 mA min"); no published draw',
    output: 'x4',
    cable: 'DC26 (purple, 26")',
    supply: 'XP5',
    note: 'Walrus: isolated output, no daisy chain. In the front-left corner, so the spare DC26 replaces the DC18 (about 54 cm of run; a DC22 would leave under 2 cm).',
  },
  {
    device: 'elipse',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 200,
    basis: 'Kernom manual: 150 mA minimum, 200 mA+ recommended (FAQ says 250 mA)',
    uncertain: true,
    output: 'x5',
    cable: 'DC12 (yellow, 12")',
    supply: 'XP5',
    note: 'Right above the XP5. A 500 mA output covers even the FAQ\u2019s 250 mA with room to spare.',
  },
  // ── CS11 250 mA outputs ──
  {
    device: 'pitch-fork-plus',
    volts: '9 V',
    polarity: CN,
    plug: BARREL,
    mA: 120,
    basis: 'EHX manual: "requires at least 120mA at 9VDC" (ships with a 9.6 V / 200 mA adapter)',
    output: 'o9',
    cable: 'DC18 (white, 18")',
    supply: 'CS11',
    note: 'Output 9 (250 mA, fixed 9 V, no DIP switch), the nearest 250 mA output to it. 130 mA spare.',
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
    cable: 'DC18 (white, 18")',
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
    device: 'one-beat-strip',
    volts: 'mains 125 V',
    polarity: '—',
    plug: 'Attached 5 ft flat-plug mains cord',
    mA: null,
    basis: '6 grounded AC outlets, 1875 W (13 A cord); USB 5 V / 3.1 A shared across 4 ports',
    supply: 'Wall outlet behind the synth desk\u2019s left end',
    note: 'Strip A (board side): CS11, RC-505, NightSky adapter and the ART CleanBox adapter on AC; Spark LINK charging on USB. See "Mains and USB" below.',
  },
  {
    device: 'one-beat-strip-b',
    volts: 'mains 125 V',
    polarity: '—',
    plug: 'Attached 5 ft flat-plug mains cord',
    mA: null,
    basis: 'Same model as strip A',
    supply: 'The same wall outlet as strip A (its other receptacle), never into strip A',
    note: 'Strip B (synth desk, to buy): Volca Mix and MX28 on AC; KeyStep and Thru5 WC on USB.',
  },
  {
    device: 'oraimo-s120',
    volts: 'mains 125 V',
    polarity: '—',
    plug: 'Attached 5 ft mains cord',
    mA: null,
    basis: 'AC outlets 1250 W total (pass-through, grounded); USB 120 W total',
    supply: 'Spare: its own wall outlet away from the rig',
    note: 'Replaced by the One Beat strips. Now the charger for the phone, the JOYO case and the spare Spark LINK set, or a travel charger. Never plugged into either strip.',
  },
  {
    device: 'rc505',
    volts: '9 V',
    polarity: CN,
    plug: 'Boss PSB-1U',
    mA: 1000,
    basis: 'Boss published draw (1.0 A with phantom, 0.9 A without)',
    supply: 'Own Boss PSB-1U adapter (9 V, 2 A), plugged into One Beat strip A AC 2',
    note: 'Draws 2× the biggest board output; Boss says use only the PSB-1U. Never on the CS11 or XP5.',
  },
  {
    device: 'frfr-go',
    volts: 'mains 100–240 V',
    polarity: '—',
    plug: 'C7 (figure-8) mains cable',
    mA: null,
    basis: '45 W from the wall; internal Li-ion (13 h, recharge ≤ 3 h)',
    supply: 'Selling: off the strips (its old outlet, strip A AC 4, now feeds the CleanBox adapter)',
    note: 'No DC input at all. Replaced by the Kali LP-8 pair.',
  },
  {
    device: 'cleanbox',
    volts: '7.5–12 V, AC or DC',
    polarity: 'not stated by ART',
    plug: 'Included external adapter (plug size not stated)',
    mA: 150,
    basis: 'ART manual V1.5: "7.5-12 V AC/DC, < 150 mA" (a ceiling, not a measured draw). The adapter\u2019s own rating is not published',
    supply: 'Own included adapter, plugged into One Beat strip A AC 4',
    note: 'Beside the RC-505. Use only the included adapter: its voltage, AC or DC, polarity and plug are not in the manual, so read the label before anything else goes near that jack. Never on the CS11 or XP5.',
  },
  {
    device: 'mackie-mix5',
    volts: '18 V AC',
    polarity: 'AC (no polarity)',
    plug: 'included Mackie external AC adapter (proprietary plug)',
    mA: 600,
    basis: 'Mackie Mix Series Owner\u2019s Manual: US external supply output AC 18V~ 600 mA (adapter rating)',
    supply: 'Own included 18 V AC adapter on a grounded wall outlet at the speaker shelf across the room (off the strips)',
    note: 'No power switch on the unit: plug the cord into the Mix5 first, then into the shelf outlet. Never swap this AC-output brick with any DC pedal or synth adapter.',
  },
  {
    device: 'sonos-port',
    volts: '12 V DC',
    polarity: 'own adapter',
    plug: 'included Sonos power supply',
    mA: 1000,
    basis: 'Sonos Port external power supply rating (12 V DC, 1 A)',
    optional: true,
    supply: 'Own included adapter on a grounded wall outlet at the speaker shelf across the room (off the strips)',
    note: 'Planned. Share the same grounded shelf outlet / surge strip as the Mackie Mix5, turntable and Kalis.',
  },
  {
    device: 'kali-lp8',
    volts: 'mains 100–240 V',
    polarity: '—',
    plug: 'IEC mains cord (one per speaker)',
    mA: null,
    basis: 'Internal switch-mode supply; Kali does not publish the mains draw (100 W of amplifier per speaker). Budgeted at 60 W each',
    supply: 'Grounded wall outlets on the far side of the room, different from the rig\u2019s (whether both speakers share one outlet: to confirm). Off the strips since the speakers moved to a shelf across the room',
    note: 'Fed over balanced TRS from the shelf Mackie Mix5 (which receives the balanced XLR runs from the CleanBox), so a speaker may be on a different outlet from the rig (see the Kali gear page for hum). Each outlet must be grounded: check with the outlet tester.',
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
    supply: 'One Beat strip B USB-C 1 (5 V) → 2 m USB-C ↔ USB-C cable, on the synth desk',
    note: 'Its MIDI to the RC-505 and the Thru5 is 5-pin DIN, opto-isolated, so USB power cannot make a ground loop through it. If a whine ever shows up (with CV in use), add a USB ground-loop isolator or a USB power bank. Never the board supply.',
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
    supply: 'Internal 500 mAh batteries (6 h); charge one set on strip A USB-C 1, the other on the oraimo',
  },
  {
    device: 'joyo-jw06',
    volts: 'USB 5 V',
    polarity: '—',
    plug: 'USB (charging case)',
    mA: 2000,
    basis: 'JOYO: 5 V / 2 A charger into the case',
    supply: 'Internal batteries (5+ h) + charging case; charge the case on the oraimo (spare), not a strip: with a Spark LINK set charging, its 2 A would leave strip A\u2019s shared 3.1 A USB with no margin',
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
    supply: 'Volca Mix DC OUT. Off the desk: 6× AA (about 10 h) or its own Korg KA-350',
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
    supply: 'Volca Mix DC OUT. Off the desk: 6× AA (about 10 h) or a Korg KA-350',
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
    supply: 'Volca Mix DC OUT. Off the desk: 6× AA (about 8 h) or a Korg KA-350',
    note: 'The hungriest Volca by far: more than the other two together.',
  },
  {
    device: 'midi-thru5',
    volts: 'USB 5 V',
    polarity: '— (USB)',
    plug: 'USB-C (cable included)',
    mA: 4,
    basis: 'CME spec: 20 mW (4 mA at 5 V)',
    supply: 'One Beat strip B USB-A 1 (its included cable), or any 5 V USB charger',
    note: 'It cannot be powered over MIDI. A power bank may switch off at this tiny load unless it has an always-on (low-current) mode.',
  },
  {
    device: 'volca-mix',
    volts: '9 V',
    polarity: 'own adapter',
    plug: 'included Korg adapter',
    mA: 300,
    basis: 'Korg: 300 mA for the mixer itself; its three DC OUT jacks share 800 mA for the Volcas',
    supply: 'Its own included adapter on One Beat strip B AC 1',
    note: 'One adapter for the mixer and all three Volcas.',
  },
  {
    device: 'rolls-mx28',
    volts: '12 V',
    polarity: CN,
    plug: 'included Rolls 12 V adapter',
    mA: 150,
    basis: 'Rolls spec: 12 VDC 150 mA adapter (center negative); the jack takes 12–16 V',
    supply: 'Its own included adapter on One Beat strip B AC 2',
    note: 'Center-NEGATIVE 12 V: the only one on the desk. Never swap it with the Volca Mix or Alesis adapters (9 V center-positive).',
  },
];

/** Synth desk: three Volcas, the Thru5 WC, the Volca Mix and the Rolls MX28. Off the board supply, on strip B. */
export const SYNTH_POWER = {
  devices: ['volca-keys', 'volca-bass', 'volca-drum', 'midi-thru5', 'volca-mix', 'rolls-mx28'],
  volcas: ['volca-keys', 'volca-bass', 'volca-drum'],
  /** Korg: the Volca Mix DC OUT jacks share 800 mA at 9 V. */
  dcOutLimit: 800,
  why: 'The Volcas are center-positive with a 1.7 mm pin, so the pedal supplies (center-negative, 2.1 mm) are the wrong fit without adapter stacks, and the synth desk is not on the board anyway. The desk (Steven\u2019s FlexiSpot EN1 sit/stand) gets its own One Beat strip (B, the same model as the board-side strip A), under the desk top at the centre rear: Volca Mix adapter on AC 1, Rolls MX28 adapter on AC 2, Thru5 WC on USB-A 1, KeyStep on USB-C 1.',
  pick: 'Korg Volca Mix (owned)',
  options: [
    {
      name: 'Owned: Korg Volca Mix',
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
    { item: '2× 1/4" TS cables, 0.5–1 m', qty: 1, price: [8, 14] as [number, number], note: 'Rolls MX28 OUT L/R → RC-505 INST 2 L/R: the MX28 sits in the rack slot right behind the RC-505. The Volca Mix reaches MX28 CH1 on the existing 2× RCA → 2× 1/4" TS cable (see "Synth desk layout")' },
  ],
  notes: [
    'Never a CS11 or XP5 output: those are center-negative. Every Volca, the Volca Mix and the KA-350 are center-positive.',
    'The Thru5 WC needs only 20 mW: any USB port works. Avoid USB power banks with auto-off.',
    'Strip B (a second One Beat OB6W3C) is the one mains buy for the desk: see "Mains and USB".',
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
        'A compact supply with 4–8 isolated 9 V outputs (Donner, Caline, Joyo and similar budget bricks run roughly $30–60; Truetone/Strymon cost more). Each output should be rated 100 mA or more.',
      caveat: 'Isolation fixes the daisy-chain noise. Spare outputs leave room for another bass pedal later.',
    },
    {
      name: 'Two adapters',
      detail: 'One 9 V center-negative adapter per pedal. Two wall plugs, but each pedal has its own supply.',
      caveat: 'Avoid unregulated "9 V" wall warts: they read 11–13 V with a light load and hum.',
    },
  ],
  notes: [
    'Keep it separate from the board: do not borrow a CS11 or XP5 output for it. Five CS11 outputs are spare, but the corner is across the room: give it its own supply.',
    'Never the Alesis or Volca adapters: both are center-POSITIVE.',
  ],
};

export const POWER_NOTES = [
  'CS11: 11 isolated, regulated, center-negative outputs with 5.5 × 2.1 mm cables (11 included: 2× DC26 purple, 2× DC22 blue, 4× DC18 white, 3× DC12 yellow, plus an MC2 combiner).',
  'XP5: 5 more isolated 9 V 500 mA outputs. It has no adapter: the included 20" DCLINK runs from the CS11 rear 12 V jack to either XP5 input. In the box: 3× DC18, 2× DC12, DCLINK, CYR.',
  'Output numbers are not printed on either unit: number the CS11 1–11 left to right as in its manual, the XP5 1–5, and label the cables (e.g. "C1", "X1"). Mounted upside down under the board, the order reads mirrored from below: CS11 output 1 is the end by the aluminium end bracket (its three-line "9V/12V" and "9V/18V" labels are outputs 3–6), output 11 the end by the MOD 2.',
  'Cables from both boxes are the same 5.5 × 2.1 mm type, so the plan draws on the pool: 2× DC26, 2× DC22, 7× DC18, 5× DC12 (16), 11 used. Spare: 1× DC18, 4× DC12 (the second DC26 is the ACS1\u2019s in the front-left corner).',
  'CS11 outputs 3–6 have DIP switches on the bottom (3/4: 9 or 18 V; 5/6: 9 or 12 V). Every device here is 9 V: leave all four switches OFF. The XP5 is 9 V only.',
  'Anything drawing more than 400 mA goes on CS11 1, 2, 10, 11 or any XP5 output (Truetone).',
  'Truetone says each output handles more than its label; the limits that matter are the totals: 3450 mA for the CS11 and 2500 mA for the XP5. A pedal on too small an output just fails to start; nothing is damaged.',
  'CS11 rear 12 V output and the XP5 link jacks: center-POSITIVE, for Truetone expansion boxes only. Never a pedal.',
  'Converter plugs: CS11 box CYR (red, reverse polarity 2.1 mm), CL6 (green, reverse 2.5 mm), C2.5 (gray, 2.5 mm), C35 (black, 3.5 mm), CBAT (battery clip); XP5 box another CYR.',
];

/** One Beat OB6W3C: the spec both strips share (A is Steven's, B is the same model, to buy). */
export const STRIP = {
  device: 'one-beat-strip',
  /** All four USB ports share 5 V / 3.1 A (One Beat spec). */
  usbSharedMA: 3100,
  usbCMaxMA: 3000,
  usbAMaxMA: 2400,
  /** The listing gives 15 A outlets but a 13 A cord: plan on 13 A × 120 V. */
  acLimitW: 1560,
  cordFt: 5,
};

export type StripPortKind = 'AC' | 'USB-C' | 'USB-A';

export interface StripPort {
  id: string;
  port: string;
  kind: StripPortKind;
  device?: string;
  what: string;
  /** Estimated mains watts (AC ports). */
  watts?: number;
  /** 5 V draw (USB ports). */
  mA?: number;
  /** 'live' = on while playing; 'charging' = may be charging at the same time. */
  use?: 'live' | 'charging';
  note?: string;
}

export interface StripPlan {
  id: 'a' | 'b';
  label: string;
  /** Gear id of this unit. */
  device: string;
  status: 'owned' | 'planned';
  where: string;
  ports: StripPort[];
  capacity: string[];
}

const spare = (id: string, port: string, kind: StripPortKind, what = 'Spare'): StripPort => ({ id, port, kind, what });

/**
 * Two strips under the desktop, both into the wall outlet behind the desk's left end.
 * A (board side) takes everything at the left end: the board's CS11 lead, the RC-505,
 * the NightSky and the ART CleanBox. B (centre rear, under the rack) takes the rack and
 * the KeyStep, so no desk cord crosses the desk. The Kalis left the strips in Nov 2026
 * when they moved to a shelf across the room (different outlets from the rig; whether they share one: to confirm).
 */
export const STRIPS: StripPlan[] = [
  {
    id: 'a',
    label: 'Strip A: board side',
    device: 'one-beat-strip',
    status: 'owned',
    where: 'Under the desktop, left rear corner (board side), outlets facing the board: right above the wall outlet.',
    ports: [
      { id: 'a-ac1', port: 'AC 1', kind: 'AC', device: 'truetone-cs11', what: 'CS11 IEC mains cord → CS11 inlet (back panel, at the board\u2019s rear edge beside the MOD 2)', watts: 30, note: 'Estimate: 2.6 A × 9 V at about 85% efficiency, rounded up. The only 3-pin (grounded) load: the strip\u2019s outlets are 3-pin, Steven to confirm the wall outlet is grounded.' },
      { id: 'a-ac2', port: 'AC 2', kind: 'AC', device: 'rc505', what: 'Boss PSB-1U adapter (RC-505, front left of the desk)', watts: 10, note: '1.0 A at 9 V. A brick: put it on a face of its own.' },
      { id: 'a-ac3', port: 'AC 3', kind: 'AC', device: 'nightsky', what: 'Strymon 9 V DC adapter → NightSky (behind the RC-505)', watts: 4, note: '9 V center-negative, 300 mA minimum (Strymon); the Strymon adapter gives up to 667 mA. About 3 W.' },
      { id: 'a-ac4', port: 'AC 4', kind: 'AC', device: 'cleanbox', what: 'ART CleanBox adapter (the CleanBox sits beside the RC-505)', watts: 3, note: 'Under 150 mA at 7.5–12 V (ART): under 2 W at the box, 3 W budgeted. A brick: a face of its own. Was the left Kali, which moved out into the room.' },
      spare('a-ac5', 'AC 5', 'AC', 'Spare: laptop charger for the editors, or a lamp'),
      spare('a-ac6', 'AC 6', 'AC'),
      { id: 'a-usbc1', port: 'USB-C 1', kind: 'USB-C', device: 'spark-link', what: 'Spark LINK charging, one set at a time', mA: 1000, use: 'charging', note: '5 V / 1 A. The second set charges on the oraimo.' },
      spare('a-usbc2', 'USB-C 2', 'USB-C', 'Spare: phone top-ups'),
      spare('a-usba1', 'USB-A 1', 'USB-A'),
      spare('a-usba2', 'USB-A 2', 'USB-A'),
    ],
    capacity: [
      'AC: about 47 W (CS11 30, RC-505 10, NightSky 4, CleanBox 3) of about 1560 W (13 A cord). Two outlets spare.',
      'USB: 1 A while a Spark LINK set charges, of the shared 3.1 A.',
    ],
  },
  {
    id: 'b',
    label: 'Strip B: synth desk',
    device: 'one-beat-strip-b',
    status: 'planned',
    where: 'Under the desktop, centre rear (behind the RC-505\u2019s right end, under the rack\u2019s left edge), outlets facing down and right. Its 5 ft cord runs about 40 cm left to the same wall outlet as strip A.',
    ports: [
      { id: 'b-ac1', port: 'AC 1', kind: 'AC', device: 'volca-mix', what: 'Volca Mix adapter: the Mix and, through its DC OUT, all three Volcas', watts: 10, note: '300 mA + up to 800 mA at 9 V.' },
      { id: 'b-ac2', port: 'AC 2', kind: 'AC', device: 'rolls-mx28', what: 'Rolls MX28 12 V adapter (rack bottom left, behind the RC-505)', watts: 3, note: '150 mA at 12 V. Put it on a different face from the Volca Mix adapter.' },
      spare('b-ac3', 'AC 3', 'AC', 'Spare: was the right Kali, which moved out into the room. Fallback for the CleanBox adapter if strip A is too crowded'),
      spare('b-ac4', 'AC 4', 'AC', 'Spare: a 4th Volca\u2019s adapter or a pedal on the rack spare slots'),
      spare('b-ac5', 'AC 5', 'AC'),
      spare('b-ac6', 'AC 6', 'AC'),
      { id: 'b-usbc1', port: 'USB-C 1', kind: 'USB-C', device: 'keystep37', what: 'KeyStep 37 mk2, 2 m USB-C ↔ USB-C cable', mA: 500, use: 'live', note: 'Arturia rates it 5 V 500 mA. If it stays dark on C-to-C, use its included USB-C → USB-A cable on USB-A 2.' },
      { id: 'b-usba1', port: 'USB-A 1', kind: 'USB-A', device: 'midi-thru5', what: 'CME Thru5 WC (its included cable, up into the rack)', mA: 4, use: 'live', note: '20 mW.' },
      spare('b-usbc2', 'USB-C 2', 'USB-C'),
      spare('b-usba2', 'USB-A 2', 'USB-A', 'Spare: short phone top-ups while the KeyStep runs'),
    ],
    capacity: [
      'AC: about 13 W (Volca Mix 10, MX28 3) of about 1560 W. Four outlets spare.',
      'USB: about 0.5 A live (KeyStep 0.5, Thru5 0.004) of the shared 3.1 A.',
    ],
  },
];

export const STRIP_NOTES: { buy: string[]; grounding: string[]; cautions: string[]; mounting: string[] } = {
  buy: ['Strip B: a second One Beat OB6W3C (same model as strip A), about $15–25 on Amazon (price varies; check it is the 6-outlet, 2× USB-C + 2× USB-A version).'],
  grounding: [
    'Plug both strips into the same wall outlet behind the desk (its two receptacles), or at least outlets on the same circuit: never one on a circuit from another room. Two ground points a long way apart are the classic hum loop through the audio cables: everything from the board to the RC-505 and the CleanBox is joined by unbalanced leads, and the MX28 on strip B feeds the RC-505 on strip A.',
    'The Kalis are the one exception. Since Nov 2026 they stand on a shelf on the opposite side of the room, fed from the ART CleanBox over balanced XLR, so they plug into grounded wall outlets over there, different from the rig\u2019s, even on another circuit. Preferably both speakers on one outlet (to confirm). A balanced input cancels most of the hum that an unbalanced one would pick up between two grounds. The CleanBox is not an isolator, though: if a speaker hums, follow the steps on the Kali gear page. Never lift a mains ground pin to cure it.',
    'Never plug strip B into strip A (or either into an extension cord or the oraimo). One Beat\u2019s FAQ: "Never connect strip-to-strip"; daisy-chaining defeats the surge protection and the breaker, and UL listings forbid it.',
    'The two strips carry about 60 W (about 180 W for the whole rig with the Kalis, budgeted at 60 W each on their own outlets), far under one 15 A circuit, so sharing the outlet is not a load problem. Some safety guides ask for one strip per duplex outlet: if the room has another grounded outlet on the same circuit within reach, that is just as good.',
  ],
  cautions: [
    'Port resets: the One Beat\u2019s ports are plain 5 V with no negotiation; what they do on overload is not documented. Test once: start a KeyStep sequence, then plug a phone into strip B USB-A 2.',
    'Noise and ground: the KeyStep and Thru5 reach the Volcas only over 5-pin MIDI, which is opto-isolated at every receiver, so USB power cannot form a ground loop through them. With both strips on one outlet the board, the desk and the RC-505 still have one ground point; the Kalis, on balanced XLR, are the exception (see Grounding).',
    'Cord reach: 5 ft (1.5 m) each. The wall outlet is behind the desk\u2019s left (board) end; the desk travels up to 121 cm, so check both cords still hang loose at full height (strip B\u2019s runs about 40 cm further). No extension cord in front of either.',
    'Two switches: power up strip B (Volca Mix, Volcas), then strip A (board, NightSky, RC-505 with its volume down, CleanBox), then the Kalis at their own switches, last. Off in reverse: Kalis first, so nothing thumps through them when a strip goes off. Or leave both strips on and use each device\u2019s own switch.',
    'Spare-port caution: some buyers report the USB ports dying after months. If the KeyStep goes dark, try strip B USB-A 2 with its USB-A cable, then strip A, then any 5 V phone charger.',
  ],
  mounting: [
    'Strip A: two screws in the keyholes under the FlexiSpot EN1 top at the left rear corner (board side), outlets facing the board; screws no longer than about 16 mm (5/8") in the 25 mm top. Strip B the same way, centre rear under the rack\u2019s left edge. Both ride with the desk; their cords drop to the wall outlet behind the left end.',
    'Bricks on different faces: on A the PSB-1U, the Strymon adapter and the CleanBox adapter each on a face of its own (three bricks, three faces), the CS11 IEC cord beside one of them; on B the Volca Mix and MX28 adapters apart. The outlets are 1.6" apart; test-fit before screwing them up. If the three bricks crowd strip A, the CleanBox adapter goes on strip B AC 3.',
    'CS11 lead: from strip A AC 1 under the desk top down to the floor behind the board and straight into the CS11\u2019s IEC inlet, which faces out the rear edge next to the MOD 2: about 1.5–1.8 m with 50 cm of slack for the desk travel (a 6 ft grounded IEC cord if the CS11\u2019s is shorter). Tie it to the rear rail with a strain-relief loop 5–10 cm from the inlet. The MOD IEC thru is spare.',
    'Mains away from feet and signal: every mains lead runs behind the board and the desk, never across the front where you stand. Leads that leave the moving desk (the CS11 lead, both wall cords, and the two XLR runs from the CleanBox to the Kalis) get about 50 cm of slack in one loose loop at the rear. Cross audio/MIDI at 90° if you must. The long XLR runs follow the edge of the room: away from mains cords and adapters, and spare length coiled loosely, not on a strip or an adapter.',
    'Unplug both strip cords from the wall when packing up, and never coil mains in with the guitar cables.',
  ],
};

export const stripById = (id: StripPlan['id']) => STRIPS.find((s) => s.id === id)!;
export const allStripPorts = () => STRIPS.flatMap((s) => s.ports.map((p) => ({ ...p, strip: s.id })));
export const stripPort = (id: string) => allStripPorts().find((p) => p.id === id);
/** The strip ports a device is plugged into. */
export const stripOf = (device: string) => allStripPorts().filter((p) => p.device === device);

/** USB load on a strip's shared 5 V rail: `live` only, or live + charging. */
export function stripUsbLoad(strip: StripPlan, opts: { withCharging?: boolean } = {}) {
  const { withCharging = true } = opts;
  return strip.ports
    .filter((p) => p.kind !== 'AC' && p.use && (withCharging || p.use === 'live'))
    .reduce((s, p) => s + (p.mA ?? 0), 0);
}

export const stripAcWatts = (strip: StripPlan) => strip.ports.filter((p) => p.kind === 'AC').reduce((s, p) => s + (p.watts ?? 0), 0);

/** NightSky on the desk: its own 9 V adapter on strip A, off the board supply. */
export const NIGHTSKY_POWER = {
  device: 'nightsky',
  spec: '9 V DC, center-negative, 2.1 mm barrel, 300 mA minimum; never more than 9 V (Strymon FAQ).',
  pick: 'Strymon 9V DC Power Supply',
  options: [
    {
      name: 'Strymon 9V DC Power Supply (USA)',
      price: 19,
      detail: 'Strymon\u2019s own stock adapter for all its pedals: 9 V center-negative, up to 667 mA, low noise, 100–240 V. Strymon store, $19.',
      url: 'https://www.strymon.net/product/replacement-9v-power-supply/',
    },
    {
      name: 'Truetone 1 SPOT (NW1)',
      price: 29.99,
      detail: '9 V center-negative 2.1 mm, 1700 mA, 10 ft output cable (handy from strip A to the NightSky with the desk up). $29.99 at Truetone, about $28 at Sweetwater/Amazon. Not isolated, but that only matters when one adapter feeds several pedals: here it feeds one.',
      url: 'https://www.truetone.com/1SPOT/',
    },
  ],
  notes: [
    'Either is a regulated switching supply: avoid unregulated "9 V" wall warts (they read 11–13 V at light load, over the NightSky\u2019s 9 V maximum).',
    'Never the Volca, Volca Mix or Alesis adapters: center-POSITIVE.',
    'CS11 output 2 is free again (500 mA) for a future board pedal. Trial only, from 2026-11-16: it feeds the Lost + Found (/gear/lost-found/trial#power).',
  ],
};

/** The oraimo S120 after the One Beat took over: spare, away from the rig. */
export const ORAIMO_SPARE = {
  device: 'oraimo-s120',
  status: 'spare',
  why: 'The One Beat does everything the oraimo did at the rig with six grounded outlets instead of two, plus surge protection; the oraimo\u2019s only edge was fast USB-C PD, which nothing in the rig needs. Steven confirmed its AC outlets are grounded, so it stays a safe backup.',
  uses: [
    'Charging station away from the rig (nightstand or shelf): phone, JOYO JW-06 case, the second Spark LINK set, the Spark GO. Its 120 W USB handles all of them at once.',
    'Travel or gig-bag charger: 100 W USB-C PD will run a laptop for the editors.',
    'Backup for the strip\u2019s USB: if a strip USB port dies, the KeyStep can run from the oraimo until it is replaced (then expect the brief PD port resets again).',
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
    'LVX, ACS1 and POG3 publish only "300 mA minimum" supply ratings (POG3: a 300 mA draw), so they take XP5 outputs 2–4 at 500 mA, nearest them on the left. The NightSky (300 mA minimum) is on the synth desk on its own Strymon 9 V adapter (strip A AC 3), so CS11 output 2 is free (lent to the Lost + Found for its trial from 2026-11-16; it is not in the table or the totals). The Ridge and Moho (250 mA minimum, 300 recommended) are on CS11 outputs 11 and 10 at 500 mA, and the Elipse on XP5 5: every Kernom has a 500 mA output.',
    'DIP switches for CS11 outputs 3–6 must all be OFF (9 V). The HM300 and tuner sit on outputs 3–4 (5–6 are spare), and the NightSky/Ridge are 9 V maximum.',
    'RC-505mkII draws about 1 A: its own PSB-1U only (on One Beat strip A AC 2). The Kali monitors are mains (IEC), on wall outlets across the room from the rig. The ART CleanBox runs on its own included adapter (strip A AC 4). VT-12 is a 3 V device. The KeyStep 37 mk2 is USB-C only and the Alesis module is center-positive: none of these go on the board supply. The Volcas are center-positive too: they live on the synth desk (see "Synth desk" below).',
    `${s.outputsFree} outputs are free for new pedals (${ALL_OUTPUTS.filter((o) => !outputUse(o.id).loads.length).map((o) => `${o.unit} ${o.n} (${o.mA} mA)`).join(', ')}).`,
    'Bass corner power is UNKNOWN but separate: the second GTP7000 and the Fig Fumb are not on the board supply. See "Bass corner" below.',
  );
  return w;
}
