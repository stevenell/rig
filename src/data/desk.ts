/**
 * Synth desk plan: Steven's FlexiSpot EN1 (40 × 24" electric sit/stand desk)
 * against the wall to the right of the pedalboard, holding the RC-505,
 * NightSky, KeyStep 37 mk2 and the volca rack 3x3 (three Volcas, the Volca Mix, the
 * Rolls MX28 and the Thru5 WC). Sizes are W × D in mm from each maker's spec
 * page (Thru5 WC estimated). Top view: y = 0 is the wall (rear), the front
 * edge is y = DESK.d. Rack slots are drawn as the top view of each angled
 * tray, so they are shallower than the 115 mm units.
 */
import { MONITOR_RUNS } from './monitors.ts';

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

/**
 * The owned desk. Minimum for this kit: the RC-505 (420) and KeyStep (547) make a 99 cm front row,
 * and the rack (604 × 285) has to sit either beside the RC-505 (about 103 cm wide) or partly behind
 * it (about 55 cm deep): about 100 × 55 cm.
 */
export const DESK = {
  name: 'FlexiSpot EN1, 102 × 61 cm (40 × 24"), 71–121 cm sit/stand',
  gear: 'flexispot-en1',
  w: 1016,
  d: 610,
  minW: 1000,
  minD: 550,
};

/** The volca rack 3x3, back right, 40 mm off the rear edge: outline only (the slots are DESK_LAYOUT items). Size unverified: see the gear page. */
export const DESK_RACK = { label: 'volca rack 3x3', gear: 'volca-rack', x: DESK.w - 604, y: 40, w: 604, d: 285 };

const SLOT = { w: 193, d: 90 };
const col = (i: number) => DESK_RACK.x + 9 + i * 196;
const tier = { top: DESK_RACK.y + 5, middle: DESK_RACK.y + 100, bottom: DESK_RACK.y + 195 };

/**
 * The Kali LP-8 pair is no longer drawn here. Until Nov 2026 the two stood on stands just off the
 * desk's rear corners; they have moved to a shelf on the opposite side of the room, on long XLR
 * runs from the ART CleanBox (see the Kali gear page and monitors.ts).
 */

/** Under the desktop, left rear (board side): One Beat strip A (127 × 48 mm), outlets facing the board. */
export const DESK_STRIP = { x: 8, y: 30, w: 48, d: 127 };
/** Under the desktop, centre rear (under the rack's left edge): strip B, to buy, for the desk gear. */
export const DESK_STRIP_B = { x: 380, y: 12, w: 127, d: 48 };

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
  { id: 'mx28', label: 'Rolls MX28', gear: 'rolls-mx28', x: col(0), y: tier.bottom, ...SLOT, note: 'Bottom tier, left slot, right behind the RC-505: OUT L/R → INST 2 on 0.5–1 m 1/4" TS cables. CH1 Volca Mix, CH2 Alesis, CH3 PC.' },
  { id: 'mix', label: 'Volca Mix', gear: 'volca-mix', x: col(1), y: tier.bottom, ...SLOT, note: 'Bottom tier, middle: its included cables reach the Drum beside it and the Keys and Bass above. RCA out → MX28 CH1.' },
  { id: 'drum', label: 'Volca Drum', gear: 'volca-drum', x: col(2), y: tier.bottom, ...SLOT, note: 'Bottom tier. Stereo into Volca Mix channel 3. Right-angle MIDI plug.' },
  { id: 'free', label: 'Free (phone, notes)', x: 70, y: 20, w: 320, d: 200 },
  // Front row: the RC-505 on the left (nearest the board), the KeyStep on the right, in front of the rack.
  { id: 'nightsky', label: 'NightSky', gear: 'nightsky', x: 10, y: DESK.d - 10 - 234 - 10 - 114, w: 178, d: 114, note: 'Front left, right behind the RC-505\u2019s left end, nearest the board: the 3 m patch bay leads (MOD 2 B/C, MIDI 1) land here, its L/R outs go to RC-505 INST 1 on 50 cm TS and its MIDI OUT (Through) to the RC-505 MIDI IN. INPUT switch INST (LINE if it clips). Knobs within reach over the RC-505; the MC8 switches it over MIDI. Power: its own Strymon 9 V adapter from strip A AC 3, under the desk right behind it.' },
  { id: 'cleanbox', label: 'CleanBox', gear: 'cleanbox', x: 200, y: DESK.d - 10 - 234 - 10 - 109, w: 117, d: 109, planned: true, note: 'Suggested spot, to confirm: right behind the RC-505, beside the NightSky. RC-505 MAIN L/MONO + R → its RCA inputs on short TS → RCA cables; its two XLR outputs leave the desk for the Kalis. Adapter on strip A AC 4.' },
  { id: 'rc505', label: 'RC-505mkII', gear: 'rc505', x: 10, y: DESK.d - 10 - 234, w: 420, d: 234, note: 'Front left, closest to the board: INST 1 from the NightSky behind it; the 3 m patch bay leads reach the NightSky with slack for the height travel. MAIN L/MONO + R go to the CleanBox behind it.' },
  { id: 'keystep', label: 'KeyStep 37 mk2', gear: 'keystep37', x: DESK.w - 10 - 547, y: DESK.d - 10 - 148, w: 547, d: 148, note: 'Front right, in front of the rack, where your hands are. USB-C to strip B under the desk.' },
];

export const DESK_PLACEMENT = [
  'The FlexiSpot EN1 stands against the wall to the right of the board, its left end 20–30 cm from the board\u2019s rear-right corner, where the MOD 2 patch bay is. Turn right from the board and the RC-505 is in front of you.',
  'Volca rack back right, 3–5 cm off the wall so the Volcas\u2019 top-rear jacks and plugs clear it. Its bottom-left slot (the Rolls MX28) sits right behind the RC-505; the KeyStep goes in front of the rack with about 13 cm between them.',
  'Two One Beat strips are screwed under the desktop, so they travel with everything on the desk. Strip A (owned) at the left rear, board side: CS11, RC-505, NightSky adapter, CleanBox adapter. Strip B (to buy) at the centre rear under the rack\u2019s left edge: Volca Mix, MX28, KeyStep, Thru5. Both 5 ft cords drop to the same wall outlet behind the desk\u2019s left end (B\u2019s runs about 40 cm left first): at full height (121 cm) check they still hang loose. The CS11 lead to the board needs about 1.5–1.8 m (see /board#strip).',
  'Kali LP-8 monitors: no longer at the desk\u2019s rear corners. Since Nov 2026 they stand on a shelf about 3 ft (0.9 m) high on the opposite side of the room from the playing position, fed from the ART CleanBox on the desk over two long XLR runs (about 40 ft to the left speaker, 35 ft to the right, along the edge of the room). They use outlets over there, not the rig\u2019s (see the Kali gear page).',
  'ART CleanBox (117 × 109 mm, 47 mm tall): on the desk beside the RC-505. Suggested spot, to confirm: right behind the RC-505 next to the NightSky, so the two TS → RCA leads from MAIN L/MONO and MAIN R stay short. Its adapter goes on strip A AC 4.',
  'Kali height: on the 3 ft shelf the tweeters sit at about 4 ft (1.2 m), close to seated ear height (an estimate). They do not move with the desk. Turn each toward the playing position (see the Kali gear page for the shelf, boundary EQ and left/right balance).',
  'Heights: a memory preset for seated synth work (about 71–76 cm) and one for standing with the guitar (start at 95–105 cm, so the RC-505 faders are reachable over the guitar). The rack\u2019s top tier is about 28 cm above the desk top.',
  'Size check: the RC-505 (420 × 234) and the KeyStep (547 × 148) make a 99 cm front row. The rack (about 604 × 285 mm, unverified) fits beside or behind them only on a top at least about 100 × 55 cm; the EN1\u2019s 102 × 61 cm leaves a free corner behind the RC-505, which now holds the NightSky (178 × 114) at its front.',
  'Rack slots (bottom tier = front): bottom Rolls MX28 · Volca Mix · Volca Drum; middle Volca Keys · Volca Bass · Thru5 WC; top three spare. The two mixers sit lowest and nearest your hands, the MX28 on the RC-505 side.',
  'Volca jacks are on the top rear edge, under the tray above on the lower tiers: right-angle 5-pin MIDI plugs on the bottom and middle tiers, and route cables through the gaps between the trays.',
  'Spare slots: the three on the top tier (four if the Thru5 is Velcroed to the back of the rack). A mono or stereo pedal there can sit on the Volca Mix effects loop: SEND OUT (3.5 mm, mono sum of the channel SEND knobs) → pedal → AUX IN (3.5 mm stereo, after the master chain, no level knob). Sunflower Deluxe: not needed: LVX covers stereo trem/pan.',
];

/** Sit/stand cautions for the moving desk. */
export const DESK_SIT_STAND = [
  'Slack: every cable that leaves the desk (patch bay leads, the two XLR runs from the CleanBox to the Kalis, the CS11 lead, the Alesis and PC leads, the two strip wall cords) needs about 50 cm of slack for the 50 cm travel. Bundle it in one loose loop at the left rear, not draped over the board.',
  'Raise it slowly the first few times and watch the cables at the back and the board side; stop and re-route if anything tightens or catches on the rack or the board. The XLR plugs must not hang their weight on the CleanBox: it is light (0.5 kg) and a tight cable will drag it off the desk.',
  'Nothing under the desk that the top can come down on: the strips are under the top, and the board stays clear of the desk\u2019s footprint.',
  'The volca rack\u2019s size is still unverified (604 × 285 mm from one retailer listing): Steven, measure it on the desk, especially the depth, before fixing anything in place.',
];

export interface DeskCable {
  from: string;
  to: string;
  cable: string;
  length: string;
  note?: string;
}

export const DESK_CABLES: DeskCable[] = [
  { from: 'MOD 2 TRS B / C (board)', to: 'NightSky L / R IN', cable: '2× 1/4" TS instrument cable', length: '3 m (10 ft)', note: 'Floor to desk top: about 1.1–1.3 m seated, 1.4–1.6 m standing, plus slack for the travel. 1.5 m is too tight once the desk goes up. NightSky INPUT switch INST (LINE if it clips).' },
  { from: 'MOD 2 MIDI 1 (board)', to: 'NightSky MIDI IN', cable: '5-pin DIN', length: '3 m', note: 'Same run as the audio leads.' },
  { from: 'One Beat strip A AC 3 (under the desktop)', to: 'NightSky 9 V', cable: 'Strymon 9V DC Power Supply (or Truetone 1 SPOT)', length: 'included', note: '9 V center-negative, 300 mA minimum (Strymon). The strip is right under the NightSky: no DC run from the board.' },
  { from: 'NightSky L / R OUT', to: 'RC-505 INST 1 L/MONO + R', cable: '2× 1/4" TS patch', length: '50 cm', note: 'New. The NightSky is right behind the RC-505.' },
  { from: 'NightSky MIDI OUT (PRESET 6 red = Through)', to: 'RC-505 MIDI IN', cable: '5-pin DIN', length: '30–50 cm', note: 'New.' },
  { from: 'RC-505 MIDI OUT', to: 'KeyStep 37 mk2 MIDI IN', cable: '5-pin DIN', length: '1 m', note: 'Owned (the old KeyStep → Volca Keys cable). Both on the desk.' },
  { from: 'KeyStep MIDI OUT', to: 'Thru5 WC IN', cable: '5-pin DIN', length: '1 m', note: 'Owned; 50 cm would do.' },
  { from: 'Thru5 WC THRU 1 / 2 / 3', to: 'Volca Keys / Bass / Drum MIDI IN', cable: '3× 5-pin DIN', length: '30–50 cm' },
  { from: 'Volca Keys, Bass, Drum', to: 'Volca Mix channels 1, 2, 3', cable: '3.5 mm audio + DC-DC cables (included with the Mix)', length: 'included', note: 'The Mix in the middle of the bottom tier keeps every run short; check the included cables reach the middle tier.' },
  { from: 'Volca Mix LINE OUT (RCA)', to: 'Rolls MX28 CH1 L/R', cable: '2× RCA → 2× 1/4" TS', length: 'existing', note: 'Owned (the old Volca Mix → INST 2 cable); the MX28 is the next slot over.' },
  { from: 'Alesis Command module MAIN L/R', to: 'Rolls MX28 CH2 L/R', cable: '2× 1/4" TS', length: 'kit to desk, about 3 m', note: 'Measure the run from the drum module to the rack at standing height, plus 50 cm of slack.' },
  { from: 'PC 3.5 mm out', to: 'Rolls MX28 CH3 L/R', cable: '3.5 mm TRS → 2× 1/4" TS', length: '2–3 m', note: 'Measure at standing height plus 50 cm. Or the PC into the Alesis AUX IN (3.5 mm) and leave CH3 free.' },
  { from: 'Rolls MX28 OUT L/R', to: 'RC-505 INST 2 L/MONO + R', cable: '2× 1/4" TS', length: '0.5–1 m', note: 'The MX28 is in the rack slot right behind the RC-505. INST2 GAIN = LINE, STEREO LINK INST2 ON.' },
  { from: 'RC-505 MAIN L/MONO / R', to: 'ART CleanBox UNBALANCED INPUT 1 / 2 (RCA)', cable: '2× 1/4" TS → RCA', length: '0.5–1 m', note: 'New. Unbalanced, so keep it short: the CleanBox sits beside the RC-505. Its inputs are RCA jacks (or one 3.5 mm stereo jack), not 1/4".' },
  { from: 'ART CleanBox BALANCED OUTPUT 1 / 2 (XLR)', to: 'Mackie Mix5 LINE IN 2/3 L / R (on the shelf, → Kali LP-8 TRS inputs)', cable: '2× XLR microphone cable + 2× XLR (F) → TRS (M) adapters + 1–2 TRS extenders (owned)', length: `${MONITOR_RUNS.cableFt} ft assumed (to confirm)`, note: `Balanced end to end. Around the edge of the room: about ${MONITOR_RUNS.leftFt} ft left, ${MONITOR_RUNS.rightFt} ft right. 50 cm of slack at the desk for the travel; away from mains cords, crossing them at right angles; spare length coiled loosely away from adapters. On the shelf, 2× balanced 1/4" TRS–TRS cables (3–6 ft) run Mix5 MAIN OUT L/R → Kali 1/4" TRS inputs (nothing in the Kali XLR inputs).` },
  { from: 'One Beat strip A AC 4 (under the desktop)', to: 'ART CleanBox power jack', cable: 'Included adapter', length: 'included', note: '7.5–12 V AC or DC, under 150 mA (ART). Read the adapter label; cord length to confirm.' },
  { from: 'Wall outlet(s) on the far side of the room', to: 'Kali LP-8 left / right', cable: 'Included IEC mains cords', length: 'included', note: 'Off the desk and off the strips since the speakers moved to the shelf. Different outlet(s) from the rig; preferably one outlet for both speakers (to confirm). Grounded outlets only.' },
  { from: 'One Beat strip B AC 1 (under the desktop)', to: 'Volca Mix DC IN', cable: 'Included 9 V adapter', length: 'included', note: 'Strip B is right under the rack.' },
  { from: 'One Beat strip B AC 2 (under the desktop)', to: 'Rolls MX28 DC IN', cable: 'Included 12 V adapter', length: 'included', note: 'Center-negative: not interchangeable with the Volca Mix adapter.' },
  { from: 'One Beat strip B USB-C 1 (under the desktop)', to: 'KeyStep 37 mk2', cable: 'USB-C ↔ USB-C', length: '2 m' },
  { from: 'One Beat strip B USB-A 1 (under the desktop)', to: 'Thru5 WC', cable: 'Included USB cable', length: 'included', note: 'Strip B is under the rack, so the included cable should reach.' },
];
