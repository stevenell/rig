/**
 * Synth desk plan: a small desk to the right of the pedalboard, against the
 * wall, holding the RC-505, KeyStep 37 mk2, three Volcas, the Volca Mix and the
 * Thru5 WC. Sizes are W × D in mm from each maker's spec page (Thru5 WC
 * estimated). Top view: y = 0 is the wall (rear), the front edge is y = DESK.d.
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

export const DESK_LAYOUT: DeskItem[] = [
  // Rear row along the wall: the Volca Mix second from the left, so its included audio and DC cables reach all three Volcas.
  { id: 'keys', label: 'Volca Keys', gear: 'volca-keys', x: 20, y: 20, w: 193, d: 115, note: 'Mono into Volca Mix channel 1.' },
  { id: 'mix', label: 'Volca Mix', gear: 'volca-mix', x: 223, y: 20, w: 193, d: 115, planned: true, note: 'Right behind the RC-505: its RCA main out reaches INST 2 with a 1–1.5 m cable.' },
  { id: 'bass', label: 'Volca Bass', gear: 'volca-bass', x: 426, y: 20, w: 193, d: 115, note: 'Mono into Volca Mix channel 2.' },
  { id: 'drum', label: 'Volca Drum', gear: 'volca-drum', x: 629, y: 20, w: 193, d: 115, note: 'Stereo into Volca Mix channel 3.' },
  { id: 'free', label: 'Free (4th Volca, laptop)', x: 842, y: 20, w: 338, d: 115 },
  // Middle: the Thru5 WC between the Volca row and the front row, within 50 cm of all three Volcas.
  { id: 'thru5', label: 'Thru5 WC', gear: 'midi-thru5', x: 380, y: 160, w: 110, d: 60, uncertain: 'Size estimated (palm-sized box); CME does not list it on the product page.', note: 'THRU 1/2/3 → Keys, Bass, Drum on 30–50 cm cables.' },
  // Front row: the RC-505 on the left (nearest the board), the KeyStep on the right.
  { id: 'rc505', label: 'RC-505mkII', gear: 'rc505', x: 20, y: 246, w: 420, d: 234, note: 'Left front corner, closest to the board: the patch bay leads (audio + MIDI) are 1.5 m.' },
  { id: 'keystep', label: 'KeyStep 37 mk2', gear: 'keystep37', x: 470, y: 332, w: 547, d: 148, note: 'Front right, where your hands are. USB-C to the strip under the desk.' },
];

export const DESK_PLACEMENT = [
  'The desk stands against the wall to the right of the board, its left end 20–30 cm from the board\u2019s rear-right corner, where the MOD 2 patch bay is. Turn right from the board and the RC-505 is in front of you.',
  'The One Beat strip is screwed to the inside of the desk\u2019s left leg (board side), with the wall outlet behind the desk: the 5 ft cord reaches, and the CS11 lead to the MOD 2 is about 1 m.',
  'Height: a normal 73–76 cm (29–30") desk for seated synth sessions. If you want to work the RC-505 standing with the guitar on, a 90–100 cm standing desk (or a riser under the RC-505) is easier on the back.',
  'Size from the footprints: four Volca-size boxes (193 × 115 mm each) make an 80 cm rear row; the RC-505 (420 × 234) and the KeyStep (547 × 148) make a 99 cm front row. 120 × 50 cm leaves room for cables at the back and a free corner; 100 × 45 cm is the tight minimum.',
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
  { from: 'Volca Keys, Bass, Drum', to: 'Volca Mix channels 1, 2, 3', cable: '3.5 mm audio + DC-DC cables (included with the Mix)', length: 'included', note: 'Check the included lengths when it arrives; the Mix in the middle keeps every run to about 40 cm.' },
  { from: 'Volca Mix LINE OUT (RCA)', to: 'RC-505 INST 2 L/MONO + R', cable: '2× RCA → 2× 1/4" TS', length: '1–1.5 m' },
  { from: 'One Beat USB-C 1 (desk leg)', to: 'KeyStep 37 mk2', cable: 'USB-C ↔ USB-C', length: '2 m' },
  { from: 'One Beat USB-A 1 (desk leg)', to: 'Thru5 WC', cable: 'Included USB cable', length: 'included', note: 'If it does not reach the desk top: 1.5–2 m USB-A → USB-C.' },
];
