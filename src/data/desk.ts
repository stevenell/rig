/**
 * Synth desk plan: a small desk to the right of the pedalboard, against the
 * wall, holding the RC-505, KeyStep 37 mk2 and the volca rack 3x3 (three
 * Volcas, the Volca Mix, the Rolls MX28 and the Thru5 WC). Sizes are W × D in
 * mm from each maker's spec page (Thru5 WC estimated). Top view: y = 0 is the
 * wall (rear), the front edge is y = DESK.d. Rack slots are drawn as the top
 * view of each angled tray, so they are shallower than the 115 mm units.
 */

export interface DeskItem {
  id: string;
  label: string;
  gear?: string;
  x: number;
  y: number;
  w: number;
  d: number;
  note?: string;
  planned?: boolean;
  uncertain?: string;
}

/** Suggested desk: 120 × 50 cm. The minimum that holds everything is about 100 × 45 cm. */
export const DESK = { name: 'Small desk, 120 × 50 cm (about 47 × 20")', w: 1200, d: 500, minW: 1000, minD: 450 };

/** The volca rack 3x3 behind the KeyStep: outline only (the slots are DESK_LAYOUT items). Size unverified: see the gear page. */
export const DESK_RACK = { label: 'volca rack 3x3', gear: 'volca-rack', x: 450, y: 15, w: 604, d: 290 };

const SLOT = { w: 193, d: 90 };
const col = (i: number) => 459 + i * 196;
const tier = { top: 20, middle: 115, bottom: 210 };

export const DESK_LAYOUT: DeskItem[] = [
  // volca rack, top tier (rear, highest): spare.
  { id: 'spare1', label: 'Spare slot', x: col(0), y: tier.top, ...SLOT, note: 'Top tier: effects pedal on the Volca Mix send, or a 4th Volca.' },
  { id: 'spare2', label: 'Spare slot', x: col(1), y: tier.top, ...SLOT },
  { id: 'spare3', label: 'Spare slot', x: col(2), y: tier.top, ...SLOT },
  // Middle tier: Keys and Bass above the Volca Mix, the Thru5 above the Drum.
  { id: 'keys', label: 'Volca Keys', gear: 'volca-keys', x: col(0), y: tier.middle, ...SLOT, note: 'Middle tier. Mono into Volca Mix channel 1. Right-angle MIDI plug: the top tray is above its rear jacks.' },
  { id: 'bass', label: 'Volca Bass', gear: 'volca-bass', x: col(1), y: tier.middle, ...SLOT, note: 'Middle tier, right above the Volca Mix. Mono into channel 2. Right-angle MIDI plug.' },
  { id: 'thru5', label: 'Thru5 WC', gear: 'midi-thru5', x: col(2) + 40, y: tier.middle + 15, w: 110, d: 60, uncertain: 'Size estimated (palm-sized box); CME does not list it on the product page.', note: 'Middle tier, or Velcro it to the back of the rack and free the slot. THRU 1/2/3 → Keys, Bass, Drum on 30–50 cm cables.' },
  // Bottom tier (front, nearest you): the two mixers and the Drum.
  { id: 'mx28', label: 'Rolls MX28', gear: 'rolls-mx28', x: col(0), y: tier.bottom, ...SLOT, note: 'Bottom tier, RC-505 side: OUT L/R → INST 2 on 1–1.5 m 1/4" TS cables. CH1 Volca Mix, CH2 Alesis, CH3 PC.' },
  { id: 'mix', label: 'Volca Mix', gear: 'volca-mix', x: col(1), y: tier.bottom, ...SLOT, note: 'Bottom tier, middle: its included cables reach the Drum beside it and the Keys and Bass above. RCA out → MX28 CH1.' },
  { id: 'drum', label: 'Volca Drum', gear: 'volca-drum', x: col(2), y: tier.bottom, ...SLOT, note: 'Bottom tier. Stereo into Volca Mix channel 3. Right-angle MIDI plug.' },
  { id: 'free', label: 'Free (laptop, notes)', x: 20, y: 20, w: 410, d: 200 },
  // Front row: the RC-505 on the left (nearest the board), the KeyStep on the right, in front of the rack.
  { id: 'rc505', label: 'RC-505mkII', gear: 'rc505', x: 20, y: 246, w: 420, d: 234, note: 'Left front corner, closest to the board: the patch bay leads (audio + MIDI) are 1.5 m.' },
  { id: 'keystep', label: 'KeyStep 37 mk2', gear: 'keystep37', x: 470, y: 332, w: 547, d: 148, note: 'Front right, where your hands are. USB-C to the strip under the desk.' },
];

export const DESK_PLACEMENT = [
  'The desk stands against the wall to the right of the board, its left end 20–30 cm from the board\u2019s rear-right corner, where the MOD 2 patch bay is. Turn right from the board and the RC-505 is in front of you.',
  'The One Beat strip is screwed to the inside of the desk\u2019s left leg (board side), with the wall outlet behind the desk: the 5 ft cord reaches, and the CS11 lead to the MOD 2 is about 1 m.',
  'Kali LP-8 monitors (254 × 286 mm each, 42 cm tall): off the desk top, on stands or shelves to the left and right of where you sit or stand, forming an equilateral triangle with your head (about 1–1.5 m a side), tweeters at ear height. Set the boundary EQ for the spot (see the Kali gear page).',
  'Height: a normal 73–76 cm (29–30") desk for seated synth sessions. If you want to work the RC-505 standing with the guitar on, a 90–100 cm standing desk (or a riser under the RC-505) is easier on the back.',
  'Size from the footprints: the volca rack 3x3 (about 604 × 285 mm, unverified) sits behind the KeyStep; the RC-505 (420 × 234) and the KeyStep (547 × 148) make a 99 cm front row. 120 × 50 cm leaves a free corner behind the RC-505; 100 × 45 cm is the tight minimum.',
  'Rack slots (bottom tier = front): bottom Rolls MX28 · Volca Mix · Volca Drum; middle Volca Keys · Volca Bass · Thru5 WC; top three spare. The two mixers sit lowest and nearest your hands, the MX28 on the RC-505 side.',
  'Volca jacks are on the top rear edge, under the tray above on the lower tiers: right-angle 5-pin MIDI plugs on the bottom and middle tiers, and route cables through the gaps between the trays.',
  'Spare slots: the three on the top tier (four if the Thru5 is Velcroed to the back of the rack). A mono or stereo pedal there can sit on the Volca Mix effects loop: SEND OUT (3.5 mm, mono sum of the channel SEND knobs) → pedal → AUX IN (3.5 mm stereo, after the master chain, no level knob). The Sunflower Deluxe stays a wishlist idea.',
];

export interface DeskCable {
  from: string;
  to: string;
  cable: string;
  length: string;
  note?: string;
}

export const DESK_CABLES: DeskCable[] = [
  { from: 'MOD 2 TRS B / C (board)', to: 'RC-505 INST 1 L/MONO + R', cable: '2× 1/4" TS instrument cable', length: '1.5 m (5 ft)', note: 'Floor to desk top. The 3 m cables in the old plan also work.' },
  { from: 'MOD 2 MIDI 1 (board)', to: 'RC-505 MIDI IN', cable: '5-pin DIN', length: '1.5 m' },
  { from: 'RC-505 MIDI OUT', to: 'KeyStep 37 mk2 MIDI IN', cable: '5-pin DIN', length: '1 m', note: 'Owned (the old KeyStep → Volca Keys cable).' },
  { from: 'KeyStep MIDI OUT', to: 'Thru5 WC IN', cable: '5-pin DIN', length: '1 m', note: 'Owned; 50 cm would do.' },
  { from: 'Thru5 WC THRU 1 / 2 / 3', to: 'Volca Keys / Bass / Drum MIDI IN', cable: '3× 5-pin DIN', length: '30–50 cm' },
  { from: 'Volca Keys, Bass, Drum', to: 'Volca Mix channels 1, 2, 3', cable: '3.5 mm audio + DC-DC cables (included with the Mix)', length: 'included', note: 'The Mix in the middle of the bottom tier keeps every run short; check the included cables reach the middle tier.' },
  { from: 'Volca Mix LINE OUT (RCA)', to: 'Rolls MX28 CH1 L/R', cable: '2× RCA → 2× 1/4" TS', length: 'existing', note: 'Owned (the old Volca Mix → INST 2 cable); the MX28 is the next slot over.' },
  { from: 'Alesis Command module MAIN L/R', to: 'Rolls MX28 CH2 L/R', cable: '2× 1/4" TS', length: 'kit to desk, about 3 m', note: 'Measure the run from the drum module to the rack first.' },
  { from: 'PC 3.5 mm out', to: 'Rolls MX28 CH3 L/R', cable: '3.5 mm TRS → 2× 1/4" TS', length: '2–3 m', note: 'Or the PC into the Alesis AUX IN (3.5 mm) and leave CH3 free.' },
  { from: 'Rolls MX28 OUT L/R', to: 'RC-505 INST 2 L/MONO + R', cable: '2× 1/4" TS', length: '1–1.5 m', note: 'INST2 GAIN = LINE, STEREO LINK INST2 ON.' },
  { from: 'RC-505 MAIN L/MONO / R', to: 'Kali LP-8 left / right TRS input', cable: '2× 1/4" TS–TS', length: 'about 3 m', note: 'Measure to where the speakers stand. Unbalanced: keep the runs short and away from mains leads.' },
  { from: 'One Beat AC 4 / AC 6 (desk leg)', to: 'Kali LP-8 left / right', cable: 'Included IEC mains cords', length: 'included' },
  { from: 'One Beat AC 5 (desk leg)', to: 'Rolls MX28 DC IN', cable: 'Included 12 V adapter', length: 'included', note: 'Center-negative: not interchangeable with the Volca Mix adapter.' },
  { from: 'One Beat USB-C 1 (desk leg)', to: 'KeyStep 37 mk2', cable: 'USB-C ↔ USB-C', length: '2 m' },
  { from: 'One Beat USB-A 1 (desk leg)', to: 'Thru5 WC', cable: 'Included USB cable', length: 'included', note: 'If it does not reach the desk top: 1.5–2 m USB-A → USB-C.' },
];
