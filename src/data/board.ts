/**
 * Pedalboard build plan: D'Addario XPND board, the CS11 + XP5 supply, output plan,
 * cable shopping list and layout. Sizes are W × D × H in mm, from the maker's
 * spec page unless `uncertain`. Prices are rough US street prices, Nov 2026.
 * The output plan itself lives in power.ts (CS11 + XP5); this file shows it.
 */

import { ALL_OUTPUTS, LOADS, type Unit } from './power.ts';

export interface Source {
  label: string;
  url: string;
}

const SRC = {
  xpnd: { label: "D'Addario XPND pedalboards", url: 'https://www.daddario.com/products/xpnd-expanding-pedalboards' },
  xpndLearn: { label: "D'Addario Learn & Earn: XPND 2 17.5–31.75\"", url: 'https://www.daddario.com/pages/learn-earn-xpnd-pedalboards' },
  xpndMount: { label: "D'Addario: power supply under XPND", url: 'https://support.daddario.com/hc/en-us/articles/4474941808660-Can-I-mount-a-power-supply-under-the-XPND-pedalboards' },
  xpndKit: { label: 'XPND Pedal Power Battery Kit', url: 'https://www.daddario.com/products/xpnd-pedal-power-battery-kits' },
  xpndClips: { label: "D'Addario XPND cable management", url: 'https://www.daddario.com/pages/learn-earn-xpnd-pedalboards' },
  xpndReview: { label: 'Guitar World XPND 1 review', url: 'https://www.guitarworld.com/gear/effects-pedals/daddario-xpnd-1-core-pedalboard-review' },
  delamar: { label: 'delamar XPND test (telescoping step)', url: 'https://www.delamar.de/test/daddario-xpnd-test/' },
  cs11: { label: 'Truetone CS11', url: 'https://www.truetone.com/CS11/' },
  xp5: { label: 'Truetone XP5', url: 'https://www.truetone.com/XP5/' },
  xp5Manual: { label: 'XP5 manual (2500 mA limit)', url: 'https://www.truetone.com/MANUALS/XP5-User-Manual-v1-4-2026-0906.pdf' },
  mod2: { label: 'RockBoard MOD 2 V2', url: 'https://www.rockboard.de/en/mod-patchbays/mod-2-v2/' },
  csbrac: { label: 'Truetone CSBRAC Pedaltrain brackets', url: 'https://store.truetone.com/products/pedalboard-mounting-brackets' },
  gtp7000: { label: 'On-Stage GTP7000', url: 'https://on-stage.com/mini-pedal-tuner' },
  hm300: { label: 'Thomann HM300 specs', url: 'https://www.thomann.co.uk/behringer_hm300.htm' },
  kernom: { label: 'Kernom Ridge specs (same case for Moho/Elipse)', url: 'https://kernom.com/en-us/products/ridge' },
  pog3: { label: 'EHX POG3 (7.125 × 5.75 × 2.25")', url: 'https://www.ehx.com/products/pog3/' },
  tensor: { label: 'Red Panda Tensor', url: 'https://www.redpandalab.com/products/tensor' },
  nightsky: { label: 'Strymon NightSky hardware specs', url: 'https://www.strymon.net/faq/what-are-the-hardware-specifications-on-nightsky/' },
  acs1: { label: 'Walrus ACS1 MKII', url: 'https://www.walrusaudio.com/products/mako-series-mkii-acs1-amp-cab-simulator' },
  mc8: { label: 'Morningstar MC8 Pro', url: 'https://www.morningstar.io/mc8-pro' },
  exp: { label: 'M-Audio EX-P (Japan spec page)', url: 'http://m-audio.jp/ex-p/' },
  ampero: { label: 'Hotone Ampero Press 25k manual', url: 'https://hotoneaudio.oss-cn-shenzhen.aliyuncs.com/prod/support/Ampero%C2%A0Press%20(25k%CE%A9%20Edition)_Manual_EN_V01_220802.1659578958506.pdf' },
  pitchfork: { label: 'EHX Pitch Fork+', url: 'https://www.ehx.com/products/pitch-fork-plus/' },
  keystep: { label: 'Arturia PSU spec sheet', url: 'https://support.arturia.com/hc/en-us/articles/4405740980242-Power-Supply-PSU-Specifications-sheet' },
  ka350: { label: 'Korg KA-350 (Thomann)', url: 'https://www.thomannmusic.com/korg_ka350_power_supply.htm' },
  cs11Faq: { label: 'Truetone CS11 FAQ (rear 12 V jack)', url: 'https://www.truetone.com/CS11/' },
  oneBeat: { label: 'One Beat OB6W3C power strip', url: 'https://www.amazon.com/Power-Strip-Surge-Protector-Extension/dp/B0B1DKN9HG' },
  flower: { label: 'Flower Pedals Sunflower Deluxe (not owned)', url: 'https://flower-pedals.com/products/sunflower-deluxe-tremolo' },
} satisfies Record<string, Source>;

// ───────────────────────────── The board ─────────────────────────────

export interface XpndVariant {
  id: 'xpnd1' | 'xpnd2';
  name: string;
  rows: string;
  lengthIn: string;
  depthIn: number;
  heightIn: number;
  underneath: string;
  fits: string;
}

export const XPND: XpndVariant[] = [
  {
    id: 'xpnd2',
    name: 'XPND 2 (PW-XPNDPB-02)',
    rows: 'Two rows (four rails)',
    lengthIn: '17–31" (D\u2019Addario\u2019s Learn page: 17.5–31.75")',
    depthIn: 12.8,
    heightIn: 3.9,
    underneath: 'Fits "most standard power supplies", mounted under the non-expanding section on the pre-applied loop Velcro. On Steven\u2019s board the left side telescopes, so that is the right-hand section.',
    fits: 'Holds every pedal here at full extension (planned at 31"), with the three expression pedals on the floor in front.',
  },
  {
    id: 'xpnd1',
    name: 'XPND 1',
    rows: 'One row (two rails)',
    lengthIn: '14–24"',
    depthIn: 5.85,
    heightIn: 2.57,
    underneath: 'Limited clearance: D\u2019Addario confirms only a short list of slim supplies and its own battery kit. The CS11 is not on it.',
    fits: 'About 600 mm of one row: e.g. the three Kernoms + Tensor. Everything else would need a second board.',
  },
];

export const XPND_VERDICT = {
  have: 'xpnd2' as const,
  why: [
    'Steven has the large one: the XPND 2 (model PW-XPNDPB-02, confirmed), two rows (four rails), 17–31" long, 12.8" (325 mm) deep.',
    'D\u2019Addario\u2019s naming: XPND 1 is the one-row board (2 rails), XPND 2 the two-row board. There is no four-row XPND.',
    'This rig needs about 1.45 m of row length with the Pitch Fork+ (the three expression pedals go on the floor); the XPND 2 gives 2 × 31" (787 mm).',
  ],
  sources: [SRC.xpnd, SRC.xpndLearn, SRC.xpndMount, SRC.xpndReview],
};

export const XPND_FACTS = [
  'XPND 2: 17–31" long × 12.8" deep × 3.9" tall on the product page; D\u2019Addario\u2019s Learn & Earn page (and a retailer\u2019s 44.45–80.65 cm) give 17.5–31.75". The plan uses 31" (787 mm); if yours reaches 31.75", that is about 19 mm of extra slack at the left end. Aluminium rails, loop Velcro already on the top and the underside of every rail. Hook Velcro for the pedals is in the box.',
  'Steven\u2019s board telescopes on the left, so the right-hand section is the fixed one. Collapsed it is about 17" (432 mm), so the joint, a small step in the rails, falls roughly 355–430 mm from the left end at full extension (estimate: which rail is on the outside decides where in that band). Under the Elipse and the MC8 in this layout.',
  'There is no dedicated supply bracket for third-party bricks. D\u2019Addario\u2019s method is Velcro on the underside of the non-expanding section. The CS11 (971 g) and XP5 (336 g) hang upside down there, so use heavy-duty hook (or Dual Lock) and a strap backup: see Mounting.',
  'D\u2019Addario\u2019s own option is the XPND Pedal Power Battery Kit / Power Bundle: a 10,000 mAh cell + "Gateway" + an 8-plug adjustable daisy chain. 9 V only, under 500 mA per pedal, 1500 mA total, and not isolated (a noise isolator is sold separately). This rig needs about 2.6 A with digital pedals: not suitable.',
  'The under-board clearance figure is only in D\u2019Addario\u2019s spec diagram (an image). Measure yours: the CS11 is 50 mm tall and the XP5 30 mm. If the CS11 does not fit under the fixed section, mount it on top at the rear or beside the board.',
  'Four cable clips come with the board (2 internal, 2 external). They snap between the rails to form a cable channel and also brace the telescoping sections.',
];

// ───────────────────────────── Layout ─────────────────────────────

export type ItemKind = 'pedal' | 'manual' | 'control' | 'spare' | 'floor' | 'under';

export interface LayoutItem {
  id: string;
  label: string;
  gear?: string;
  kind: ItemKind;
  /** Signal-chain position (guitar = 0). */
  chain?: number;
  /** mm from the board\u2019s left / rear edge. */
  x: number;
  y: number;
  w: number;
  d: number;
  h?: number;
  row: 'back' | 'front' | 'floor' | 'under';
  /** Where the diagram draws it, when the real position would hide a pedal. */
  drawY?: number;
  note?: string;
  uncertain?: string;
  source?: Source;
}

/** XPND 2 at full extension. */
export const BOARD = { name: 'XPND 2 at full extension (31")', w: 787, d: 325 };

/**
 * Left side telescopes, so the fixed section (where the supplies go) is on the right.
 * The joint step is somewhere in this band, in mm from the left end (estimate from the
 * ~17" collapsed length): Steven to measure.
 */
export const XPND_JOINT = { telescopes: 'left' as const, fromX: 355, toX: 432 };

export const LAYOUT: LayoutItem[] = [
  // Back row: MIDI-controlled pedals the MC8 switches, so you never stomp on them. Signal runs right → left.
  { id: 'ridge', label: 'Ridge', gear: 'ridge', kind: 'pedal', chain: 4, x: 614, y: 8, w: 164, d: 112, h: 52, row: 'back', note: 'Jacks and power on the rear panel: pack tight, cables drop straight down between the rails.', source: SRC.kernom },
  { id: 'moho', label: 'Moho', gear: 'moho', kind: 'pedal', chain: 5, x: 445, y: 8, w: 164, d: 112, h: 52, row: 'back', source: SRC.kernom },
  { id: 'elipse', label: 'Elipse', gear: 'elipse', kind: 'pedal', chain: 6, x: 276, y: 8, w: 164, d: 112, h: 52, row: 'back', source: SRC.kernom },
  { id: 'pog3', label: 'POG3', gear: 'pog3', kind: 'pedal', chain: 7, x: 90, y: 8, w: 181, d: 146, h: 57, row: 'back', note: 'EHX: 7.125 × 5.75 × 2.25" (181 × 146 × 57 mm); Steven measured 181 mm wide, so it sits landscape.', source: SRC.pog3 },
  { id: 'tensor', label: 'Tensor', gear: 'tensor', kind: 'pedal', chain: 8, x: 8, y: 8, w: 77, d: 121, h: 64, row: 'back', note: 'All jacks on top.', source: SRC.tensor },
  // Front row: what you touch. Stomp boxes without MIDI on the right, the MC8 in the middle.
  { id: 'nightsky', label: 'NightSky', gear: 'nightsky', kind: 'pedal', chain: 9, x: 6, y: 204, w: 178, d: 114, h: 60, row: 'front', note: 'Front-left so the Hotone on the floor reaches its EXP jack with a short cable.', source: SRC.nightsky },
  { id: 'acs1', label: 'ACS1', gear: 'acs1', kind: 'pedal', chain: 10, x: 194, y: 194, w: 74, d: 124, h: 63, row: 'front', note: 'MKII: 74 mm wide including jacks.', source: SRC.acs1 },
  { id: 'mc8', label: 'MC8 Pro', gear: 'mc8', kind: 'control', x: 278, y: 195, w: 260, d: 123, h: 52, row: 'front', note: 'Centre front: eight switches under your feet.', source: SRC.mc8 },
  { id: 'hm300', label: 'HM300', gear: 'hm300', kind: 'manual', chain: 3, x: 550, y: 195, w: 70, d: 123, h: 54, row: 'front', note: 'No MIDI, so it lives in the front row. Side jacks: in on the right, out on the left.', source: SRC.hm300 },
  { id: 'pitchfork', label: 'Pitch Fork+', gear: 'pitch-fork-plus', kind: 'manual', chain: 2, x: 632, y: 197, w: 105, d: 121, h: 57, row: 'front', note: 'EHX: 4.75 × 4.13 × 2.25" (121 × 105 × 57 mm), placed 105 wide × 121 deep (a measured unit is 102 × 121 × 47 without knobs). No MIDI, so it lives in the front row with the stomps. After the tuner, before the HM300: pitch shifters track best on a clean signal. Only MAIN out is wired; EX-P #2 on the floor in front plugs into its EXP jack.', source: SRC.pitchfork },
  { id: 'tuner', label: 'GTP7000', gear: 'tuner', kind: 'manual', chain: 1, x: 745, y: 227, w: 38, d: 91, h: 33, row: 'front', note: 'Right-front corner: first in line, easy to stomp and read.', uncertain: 'On-Stage gives 3.6 × 1.5 × 1.3"; placed portrait (38 wide).', source: SRC.gtp7000 },
  // Floor, just in front of the board.
  { id: 'ampero', label: 'Hotone', gear: 'ampero-press-25k', kind: 'floor', x: 54, y: 345, w: 81, d: 162, h: 51, row: 'floor', note: 'Expression 3: EXP OUT → NightSky EXP (TRS–TRS, 1–1.5 m). In front of the NightSky.', source: SRC.ampero },
  { id: 'exp-p', label: 'EX-P #1', gear: 'ex-p', kind: 'floor', x: 363, y: 345, w: 90, d: 210, h: 54, row: 'floor', note: 'Expression 1: hard-wired 2.1 m TRS cable to MC8 Omniport 3, polarity switch on M-Audio. In front of the MC8.', source: SRC.exp },
  { id: 'exp-p-2', label: 'EX-P #2', gear: 'ex-p-2', kind: 'floor', x: 640, y: 345, w: 90, d: 210, h: 54, row: 'floor', note: 'Expression 2: hard-wired cable to the Pitch Fork+ EXP jack, polarity switch on M-Audio. In front of the Pitch Fork+ (preset 14 bends).', source: SRC.exp },
  // Under the board (dashed in the diagram).
  { id: 'cs11', label: 'CS11 (under)', gear: 'truetone-cs11', kind: 'under', x: 445, y: 60, w: 86, d: 205, h: 50, row: 'under', note: 'Turned front-to-back, just right of the telescoping joint, outputs facing left: the far-left pedals (Tensor, NightSky, POG3, ACS1) are then within reach of the 22" and 26" cables.', uncertain: '50 mm tall: check the clearance under the fixed section.', source: SRC.cs11 },
  { id: 'xp5', label: 'XP5 (under)', gear: 'truetone-xp5', kind: 'under', x: 541, y: 118, w: 88, d: 88, h: 30, row: 'under', note: 'DCLINK (20") from the CS11 rear 12 V jack. Under the Moho/Ridge, so their 12" cables reach.', source: SRC.xp5 },
  { id: 'mod2', label: 'MOD 2 patch bay (under rear edge, jacks face back)', gear: 'rockboard-mod2', kind: 'under', x: 600, y: 0, w: 175, d: 60, h: 47, row: 'under', drawY: -66, note: 'Jacks face backwards.', source: SRC.mod2 },
];

export const LAYOUT_NOTES = [
  'Two rows on an XPND 2 at 31". Back row: the five MIDI pedals the MC8 switches, so you never reach over the front row to stomp them. Front row: the MC8 in the middle and the pedals you stomp yourself (tuner, Pitch Fork+, HM300).',
  'Signal path: patch bay (rear right) → tuner → Pitch Fork+ → HM300 → up to the back row → Ridge → Moho → Elipse → POG3 → Tensor → down to NightSky → ACS1 → patch bay → RC-505.',
  'It is full. Back row: 750 mm of pedals on 787 mm. Front row: 725 mm. The three expression pedals (EX-P 210 mm deep, Hotone 162) sit on the floor along the front edge, each in front of what it drives: Hotone → NightSky (left), EX-P #1 → MC8 (centre), EX-P #2 → Pitch Fork+ (right). Velcro them to a strip of floor mat or a board extension if they wander.',
  'Rows are spaced so there is at least a 40 mm gap mid-board for the cable channel, and the deepest back pedal (POG3, 146) plus the deepest front pedal (ACS1, 124) still clears 325 mm.',
  'Fit check with the POG3 at its measured 181 mm: the plan still fits at 31" with nothing moved on top. Back row 750 mm of pedals + 4 gaps of 5 mm in 787 mm (9 mm spare, about 28 mm at 31.75"); depth: POG3 146 + 40 mm channel + ACS1 124 inside 325.',
  'The telescoping joint (left side telescopes) falls roughly 355–430 mm from the left end: under the Elipse in the back row and the MC8 in the front row, and no reorder moves a gap there (the MC8 alone is 260 mm wide). If either rocks on the step, add a second layer of hook tape under its lower (left) half so it sits level.',
  'Under the board, the CS11 and XP5 moved right (CS11 from 445 mm, XP5 from 541 mm) so both sit under the fixed section as D\u2019Addario says. Four CS11 cables swap to match: NightSky DC26, POG3 DC22, tuner DC22, HM300 DC18. Same cables from the box, nothing to buy.',
  'Future option, not owned: a Flower Pedals Sunflower Deluxe (stereo harmonic tremolo, 122 × 67 mm, side jacks) after the ACS1 would not fit on the board at any length: the board is already at full extension and the front row has 62 mm spare in total. If you get one, put it off the board between MOD 2 B/C and the RC-505 INST 1 (on the synth desk, or the floor at the board\u2019s right end). It draws under 200 mA at 9 V, so a spare XP5 output works if it is within reach, and it has 3.5 mm Type A MIDI in/thru, so it could join the MC8\u2019s MIDI chain.',
  'Tuner, Pitch Fork+ and HM300 sit close together; the HM300 and tuner have side jacks, so leave plug clearance between them and check where the Pitch Fork+ jacks are before packing it tight.',
];

// ───────────────────────────── Supply ─────────────────────────────

export const SUPPLY = {
  name: 'Truetone CS11 + XP5',
  status: 'Both owned',
  outputs: '16 isolated 9 V (11 + 5): nine at 500 mA, five at 250, two at 100',
  size: 'CS11 205 × 86 × 50 mm; XP5 88 × 88 × 30 mm',
  sources: [SRC.cs11, SRC.cs11Faq, SRC.xp5, SRC.xp5Manual],
  whyXp5:
    'Why the XP5: it keeps the CS11 Steven already had, runs off the CS11\u2019s rear 12 V jack (one mains lead for the whole board), and its five 500 mA outputs are exactly what the Kernoms were missing. Replacing the CS11 with a bigger supply would have cost far more for the same result.',
  why: [
    'Together the CS11 and XP5 give 16 isolated 9 V outputs: nine at 500 mA, five at 250 and two at 100. Every board device has its own output with room to spare, and five are still free (the Volcas are powered on the synth desk, not from the board).',
    'The XP5 has no adapter of its own: the included 20" DCLINK runs from the CS11\u2019s rear 12 V (center-positive) expansion jack into either of the XP5\u2019s two linked input jacks. One mains lead for the whole board.',
    'The Kernoms finally get the 300 mA Kernom recommends: Ridge and Moho move to XP5 outputs 1–2 (500 mA), which retires the "Ridge/Moho on 250 mA" warning.',
    'Load: about 1990 mA on the CS11 (of 3450) and 600 mA on the XP5 (of 2500). Even counted together, 2590 mA is under the CS11\u2019s own 3450 mA, so it works whichever way Truetone counts the rear jack.',
    'USB was the one thing the CS11 lacked; the One Beat strip Steven owns covers it (KeyStep 37 mk2, Thru5 WC, Spark LINK charging) and feeds the CS11, RC-505, Volca Mix and FRFR-GO from its six grounded AC outlets. The oraimo is now spare.',
  ],
  cautions: [
    'Leave CS11 DIP switches 1–4 OFF (9 V) before plugging anything in: the NightSky and Ridge are 9 V maximum. The XP5 is 9 V only.',
    'The CS11 rear 12 V jack and the XP5 input jacks are center-POSITIVE 12 V: only the DCLINK goes there, never a pedal cable.',
    'Truetone does not publish a current rating for the CS11 rear jack (its FAQ calls it high-current, enough for a Quad Cortex). The XP5\u2019s 600 mA here is far below that, and the combined 2590 mA is under the CS11\u2019s 3450 mA anyway.',
    'The CS11 IEC lead goes on One Beat AC 1 (3-pin, grounded outlets). Truetone says never defeat the IEC ground, so also check the wall outlet behind the desk is grounded (a plug-in outlet tester).',
  ],
};

// ───────────────────────────── Output plan ─────────────────────────────

export interface OutletPlan {
  unit: Unit;
  n: number;
  /** Output label in mA. */
  rating: number;
  volts: string;
  device?: string;
  gear?: string;
  /** mA used for the budget. */
  mA: number;
  cable: string;
  basis: string;
  optional?: boolean;
  uncertain?: boolean;
}

/** One row per CS11/XP5 output, from the power plan. */
export const OUTLETS: OutletPlan[] = ALL_OUTPUTS.map((o) => {
  const l = LOADS.find((x) => x.output === o.id);
  return {
    unit: o.unit,
    n: o.n,
    rating: o.mA,
    volts: o.switchable ? `9 V (${o.switchable.split(':')[0]} off)` : '9 V',
    device: l?.device,
    gear: l?.device,
    mA: l?.mA ?? 0,
    cable: l?.cable ?? '—',
    basis: l ? l.basis : o.unit === 'XP5' ? 'Spare, 500 mA' : `Spare, ${o.mA} mA`,
    optional: l?.optional,
    uncertain: l?.uncertain,
  };
});

/** CS11 + XP5 totals in mA. */
export function boardLoad(opts: { includeOptional?: boolean } = {}) {
  const { includeOptional = true } = opts;
  const rows = OUTLETS.filter((o) => includeOptional || !o.optional);
  const sum = (u: Unit) => rows.filter((o) => o.unit === u).reduce((s, o) => s + o.mA, 0);
  const cs11 = sum('CS11');
  const xp5 = sum('XP5');
  return { cs11, xp5, total: cs11 + xp5, cs11Limit: 3450, xp5Limit: 2500, free: OUTLETS.filter((o) => !o.device).length };
}

// ───────────────────────────── Cables ─────────────────────────────

export type CableGroup = 'Audio (on board)' | 'Audio (off board)' | 'MIDI' | 'Expression' | 'Power' | 'Patch bay & mounting';

export interface CableItem {
  group: CableGroup;
  item: string;
  qty: number;
  length: string;
  route: string;
  /** Rough each, USD. */
  each: [number, number];
  owned?: 'maybe' | 'included' | 'owned';
  /** Only needed in some cases: counted in "buy everything", not in the low end of the rough cost. */
  optional?: boolean;
  future?: boolean;
}

export const CABLES: CableItem[] = [
  // Audio on the board: flat / pancake TS patch cables.
  { group: 'Audio (on board)', item: 'Flat TS patch, right-angle pancake', qty: 1, length: '45 cm (18")', route: 'MOD jack A (inside) → GTP7000 in, under the board', each: [10, 16] },
  { group: 'Audio (on board)', item: 'Flat TS patch', qty: 2, length: '15 cm (6")', route: 'GTP7000 → Pitch Fork+ IN; Pitch Fork+ MAIN OUT → HM300', each: [8, 12] },
  { group: 'Audio (on board)', item: 'Flat TS patch', qty: 1, length: '45 cm (18")', route: 'HM300 out → Ridge in (front row up to the back row, under the rails)', each: [10, 16] },
  { group: 'Audio (on board)', item: 'Flat TS patch', qty: 2, length: '15 cm (6")', route: 'Ridge → Moho, Moho → Elipse (rear-panel jacks)', each: [8, 12] },
  { group: 'Audio (on board)', item: 'Flat TS patch', qty: 2, length: '20 cm (8")', route: 'Elipse → POG3 in, POG3 LEFT out → Tensor in', each: [8, 12] },
  { group: 'Audio (on board)', item: 'TRS (M) → 2× TS (M) insert/Y cable', qty: 1, length: '≈ 50 cm', route: 'Tensor stereo out → NightSky L/R in', each: [10, 18], owned: 'maybe' },
  { group: 'Audio (on board)', item: 'Flat TS patch', qty: 2, length: '15 cm (6")', route: 'NightSky L/R out → ACS1 L/R in', each: [8, 12], owned: 'maybe' },
  { group: 'Audio (on board)', item: 'Flat TS patch', qty: 2, length: '60 cm (24")', route: 'ACS1 L/R out → MOD jacks B/C (inside), under the board', each: [11, 17] },
  // Audio off the board.
  { group: 'Audio (off board)', item: 'Instrument cable TS', qty: 1, length: '3–6 m', route: 'Guitar → MOD jack A (or plug the wireless receiver straight into jack A)', each: [15, 30], owned: 'maybe' },
  { group: 'Audio (off board)', item: 'Instrument cable TS', qty: 2, length: '1.5 m (5 ft)', route: 'MOD B/C → RC-505 INST 1 L/MONO + R (RC-505 on the synth desk beside the board; 3 m cables also work)', each: [12, 20], owned: 'maybe' },
  // MIDI.
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 2, length: '30 cm', route: 'MC8 MIDI Out → POG3 In; POG3 Thru → NightSky In', each: [6, 10], owned: 'maybe' },
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 1, length: '60 cm', route: 'NightSky Through → MOD MIDI 1 (inside)', each: [7, 10] },
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 1, length: '1.5 m', route: 'MOD MIDI 1 (outside) → RC-505 MIDI IN (RC-505 on the synth desk; a 3 m cable also works)', each: [7, 12], owned: 'maybe' },
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 2, length: '1 m', route: 'Synth desk: RC-505 MIDI OUT → KeyStep 37 mk2 MIDI IN; KeyStep MIDI OUT → CME Thru5 WC IN (the old KeyStep → Volca Keys cable; full-size 5-pin on the mk2: no TRS adapters)', each: [6, 10], owned: 'maybe' },
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 3, length: '30–50 cm', route: 'Synth desk: Thru5 WC THRU 1/2/3 → Volca Keys / Bass / Drum MIDI IN', each: [5, 9] },
  { group: 'MIDI', item: '1/4" TRS (M) → 3.5 mm TRS (M), straight-wired', qty: 1, length: '60 cm', route: 'MC8 Omniport 1 (Type A) → Ridge MIDI In', each: [8, 14], owned: 'maybe' },
  { group: 'MIDI', item: '3.5 mm TRS–TRS MIDI (Type A to Type A)', qty: 2, length: '20 cm', route: 'Ridge Thru → Moho In; Moho Thru → Elipse In', each: [6, 10], owned: 'maybe' },
  { group: 'MIDI', item: '3.5 mm TRS–TRS MIDI (Type A to Type A)', qty: 1, length: '45 cm', route: 'Elipse Thru → ACS1 MIDI In (back row to front row)', each: [7, 11], owned: 'maybe' },
  { group: 'MIDI', item: '1/4" TRS–TRS', qty: 1, length: '60 cm', route: 'MC8 Omniport 2 (Tip Active) → Tensor CTRL', each: [8, 14], owned: 'maybe' },
  // Expression.
  { group: 'Expression', item: '1/4" TRS–TRS', qty: 1, length: '1–1.5 m', route: 'Ampero Press EXP OUT (floor) → NightSky EXP', each: [10, 16], owned: 'maybe' },
  { group: 'Expression', item: 'none: EX-P #1 cable is hard-wired (≈ 2.1 m)', qty: 0, length: '—', route: 'EX-P #1 → MC8 Omniport 3', each: [0, 0], owned: 'included' },
  { group: 'Expression', item: 'none: EX-P #2 cable is hard-wired (≈ 2.1 m)', qty: 0, length: '—', route: 'EX-P #2 → Pitch Fork+ EXP (bends, preset 14)', each: [0, 0], owned: 'included' },
  // Power.
  { group: 'Power', item: 'Truetone DC cables from the CS11 box (2× DC26, 2× DC22, 4× DC18, 3× DC12)', qty: 11, length: '12–26"', route: 'One per CS11 output (see output plan)', each: [0, 0], owned: 'included' },
  { group: 'Power', item: 'Truetone DC cables + DCLINK from the XP5 box (3× DC18, 2× DC12, DCLINK 20")', qty: 1, length: '12–20"', route: 'Ridge, Moho, spares; DCLINK: CS11 rear 12 V → XP5 input', each: [0, 0], owned: 'included' },
  { group: 'Power', item: 'USB-C ↔ USB-C cable (USB 2.0 is enough)', qty: 1, length: '2 m', route: 'One Beat USB-C 1 (synth desk leg) → KeyStep 37 mk2 (USB-C only, no DC jack). Its box includes a USB-C → USB-A cable: fine on a USB-A port if C-to-C will not power it.', each: [8, 12] },
  { group: 'Power', item: 'Short IEC C13 lead', qty: 1, length: '30–50 cm', route: 'MOD IEC thru (inside) → CS11 mains inlet (the CS11 now sits further right, closer to the MOD)', each: [6, 10] },
  { group: 'Power', item: 'CS11 IEC mains cord (in the CS11 box)', qty: 1, length: '≈ 1 m needed', route: 'One Beat AC 1 → MOD IEC thru (outside), behind the board', each: [0, 0], owned: 'included' },
  // Patch bay + mounting.
  { group: 'Patch bay & mounting', item: 'RockBoard MOD 2 V2 patch bay', qty: 1, length: '160 × 60 × 33 mm', route: 'Bought. 4× TRS thru, 2× MIDI thru, USB-A thru, DC thru, IEC thru: under the rear edge', each: [0, 0], owned: 'owned' },
  { group: 'Patch bay & mounting', item: 'Hook-and-loop (Velcro) tape', qty: 1, length: 'roll', route: 'Pedals on top of the rails; heavy-duty grade for the CS11, XP5 and MOD 2 underneath; spare strips for shimming a pedal over the telescoping joint (see mounting)', each: [0, 0], owned: 'owned' },
  { group: 'Patch bay & mounting', item: '3M Dual Lock', qty: 1, length: 'small roll', route: 'Only if your Velcro is the thin craft-store kind: for the CS11, XP5 and MOD 2 hanging under the rails', each: [8, 14], optional: true },
  { group: 'Patch bay & mounting', item: 'Velcro cable ties / zip ties', qty: 1, length: 'pack', route: 'Tie runs to the rails and clips; one around the rail and each of the CS11 and XP5 as a backup', each: [6, 10] },
];

export function cableTotals() {
  const buy = CABLES.filter((c) => c.owned !== 'included' && c.owned !== 'owned' && !c.future);
  const sum = (items: CableItem[], i: 0 | 1) => items.reduce((s, c) => s + c.qty * c.each[i], 0);
  const maybe = buy.filter((c) => c.owned === 'maybe');
  const optional = buy.filter((c) => c.optional);
  return {
    lo: sum(buy, 0),
    hi: sum(buy, 1),
    maybeLo: sum(maybe, 0),
    maybeHi: sum(maybe, 1),
    optionalLo: sum(optional, 0),
    optionalHi: sum(optional, 1),
  };
}

export const CABLE_NOTES = [
  'Lengths assume this layout at 31" (full extension), with the RC-505 on the synth desk next to the board\u2019s rear right. Kernom jacks are on the rear panel; the HM300 and GTP7000 have side jacks; the Tensor, NightSky and ACS1 are top-jacked. Before ordering, lay the pedals out and measure each run with string, routing under the rails.',
  'A solderless kit (e.g. 10 ft of cable + 10–12 pancake plugs) is often cheaper than eleven fixed patches and gives exact lengths. Plan about $90–130 for a kit.',
  'MIDI: the 5-pin chain is one longer than before because it passes through the patch bay. The Tensor takes plain 1/4" TRS–TRS from Omniport 2 (Tip Active), per the MC8 port plan.',
  '"Maybe own": the existing board and the chain-page shopping list already cover several of these. Count what you have first.',
];

// ───────────────────────────── Patch bay ─────────────────────────────

export const PATCH_BAY = {
  pick: 'RockBoard MOD 2 V2',
  status: 'Owned',
  why: 'Small (160 × 60 × 33 mm, 420 g) and it carries everything that leaves the board: audio, 5-pin MIDI, USB, DC and IEC mains. The front plate comes off so it can mount on top or underneath. On the XPND, mount it under the rear rail at the right end, jacks facing back, with heavy-duty hook-and-loop (see Mounting).',
  jacks: [
    { jack: 'TRS A', use: 'Guitar in (or the JW-06 / Spark LINK receiver plugged in directly)' },
    { jack: 'TRS B / C', use: 'ACS1 L / R out → RC-505 INST 1 L/MONO / R (the RC-505 then feeds the FRFR-GO)' },
    { jack: 'TRS D', use: 'Spare' },
    { jack: 'MIDI 1', use: 'MC8 DIN chain out to the RC-505 → KeyStep → Thru5 WC → three Volcas' },
    { jack: 'MIDI 2', use: 'Spare (the synth desk needs nothing from the board beyond MIDI 1)' },
    { jack: 'USB-A', use: 'MC8 Pro USB for the editor without unplugging anything (optional)' },
    { jack: 'IEC', use: 'Mains in (from One Beat AC 1) → CS11' },
    { jack: 'DC', use: 'Spare' },
  ],
  uncertain: 'The MOD front plate is 48 mm tall and the XPND 2 is 99 mm at the rear: check it clears the floor under the rear rail on your board.',
  sources: [SRC.mod2],
};

// ───────────────────────────── Mounting ─────────────────────────────

export const MOUNTING = {
  top: 'Steven\u2019s Velcro (hook-and-loop) is fine for the pedals on top of the rails: hook on the pedal, pressed onto the rails\u2019 loop.',
  under: 'Underneath it is different. The CS11 (971 g) and XP5 (336 g) under the fixed section and the MOD 2 (420 g) under the rear rail hang upside down. The hook-and-loop grip holds; the weak point is the adhesive, under constant peel load and warmed by the supplies, which slowly creeps off.',
  steps: [
    'Use industrial or heavy-duty grade hook-and-loop (or 3M Dual Lock) under the board, not the thin craft-store kind.',
    'Clean both surfaces with isopropyl alcohol and let them dry, press the strips on hard, then let the adhesive cure about 24 h before hanging anything on it.',
    'Back up the CS11 and the XP5 with a zip tie or Velcro strap around the rail and the box, so a failed adhesive leaves them hanging instead of dropping.',
  ],
  hardware: [
    'CS11 bracket: Truetone\u2019s only bracket is the CSBRAC set for Pedaltrain boards, and the CS11 ships with it (also sold separately, about $22). Neither Truetone nor D\u2019Addario lists it for the XPND, whose rails are not Pedaltrain\u2019s. Try it only if it lines up with your rails; otherwise heavy-duty hook plus the strap.',
    'MOD 2 V2: includes mounting screws, counter nuts and a TX wrench, made for RockBoard MOD slots. The XPND has none, so they do not help here (RockBoard sells a separate Mounting Rack for other boards). Hook-and-loop it.',
  ],
  sources: [SRC.xpndMount, SRC.csbrac, SRC.cs11, SRC.mod2],
};

// ───────────────────────────── Tips ─────────────────────────────

export const TIPS = [
  'Set the length first (full extension, 31"), mount the supply and patch bay underneath (and let the adhesive cure for a day), then lay out the pedals. Do not collapse the board with everything wired: every cable length assumes full extension.',
  'Put the CS11 and XP5 under the fixed (non-expanding) section, as D\u2019Addario says: on Steven\u2019s board that is the right-hand section, because the left side telescopes. Find the joint first, then start the CS11 just right of it (planned at 445 mm from the left end), turned front-to-back with its outputs facing left, and the XP5 beside it so the 20" DCLINK runs straight. Then the telescoping rails do not drag across them.',
  'Use the four cable clips as the spine. Snap them between the rails where the two rows meet to form the mid-board channel. Run the long cables (patch bay to tuner, HM300 to Ridge, ACS1 to patch bay, MC8 to Tensor) through that channel under the board.',
  'Power on one side, signal on the other. Run DC cables from the supplies along the front edge of the back-row rails, and audio/MIDI along the rear edge. Where they must cross, cross at 90°.',
  'Rear-jacked Kernoms: drop their audio, MIDI and power straight down through the rail gap behind them. Nothing shows on top. Their XP5 cables are the short DC12s, so the XP5 sits under the back row on the right.',
  'The rails are Velcroed on both faces. Use Velcro cable ties around a rail to anchor each run rather than taping to the Velcro.',
  'Keep the CS11 and XP5 a few cm from the Tensor/NightSky TRS MIDI and expression runs. Short MIDI/exp cables near a switch-mode brick are the usual source of ticks.',
  'The telescoping step lands under the Elipse and the MC8 whichever way you arrange them. Level either one with an extra strip of hook tape on its lower side rather than leaving it to rock; keep the supplies off the joint entirely.',
  'Label both ends of every DC cable with its output ("C1"–"C11", "X1"–"X5"), and put a "DIP 1–4 OFF" sticker under the board.',
  'Leave a 5–10 cm service loop on the patch bay leads so the MOD can be unscrewed without unplugging everything.',
  'The rubber feet adjust: raise the rear slightly if the floor pedals sit too low next to the MC8.',
];

/** The One Beat strip on the synth desk leg next to the board: see power.ts STRIP_PLAN for the port plan. */
export const STRIP_MOUNTING = [
  'The strip is screwed (two keyholes) to the inside of the synth desk\u2019s left leg, the leg nearest the board\u2019s rear-right corner and the MOD 2 patch bay. The 5 ft cord goes up the wall to the outlet behind the desk.',
  'From the board, only one mains lead: the CS11 IEC cord from AC 1 to the MOD IEC thru, about 1 m along the floor behind the board, with a strain-relief loop tied to the rear rail 5–10 cm from the MOD.',
  'The RC-505 PSB-1U, FRFR-GO, Volca Mix adapter and the USB leads go up the desk leg, not across the board.',
  'Mains away from signal: nothing crosses the front of the board where you stand. If a mains lead has to cross audio or MIDI, cross at 90°.',
  'The oraimo is spare: do not plug it into the strip (a power strip into a power strip). Use it to charge the phone, JOYO case and the second Spark LINK set elsewhere.',
];

// ───────────────────────────── Questions & uncertain facts ─────────────────────────────

export const QUESTIONS = [
  'How much clearance is there under your XPND 2\u2019s fixed section (floor to rail underside)? The CS11 needs 50 mm and the XP5 30 mm.',
  'Where exactly is the telescoping joint at full extension (mm from the left end)? The plan assumes 355–430 mm. The CS11 has to start right of it.',
  'Does your board reach 31" or 31.75" at full extension, and how much flat rail is there end to end? (Measure the top of a rail.)',
  'Is the wall outlet behind the synth desk grounded? A plug-in outlet tester answers it; the CS11 needs the ground.',
];

export const UNCERTAIN = [
  'XPND under-board clearance and exact usable top length at full extension (D\u2019Addario publishes 31" on the product page and 31.75" on its Learn page; the spec diagram is an image).',
  'Telescoping joint position: 355–430 mm from the left end is an estimate from the collapsed length, not a published figure.',
  'CS11 rear 12 V expansion jack current rating: Truetone calls it high-current but publishes no figure. The XP5 load (600 mA) and the combined 2590 mA are both well inside any reading of the limits.',
  'CS11 jack positions: the plan assumes its outputs can face left once it is turned front-to-back. If the IEC inlet ends up on the left instead, use the 30–50 cm IEC lead to reach it from the MOD.',
  'Pitch Fork+ jack positions (case size is EHX\u2019s 121 × 105 × 57 mm).',
  'Kernom jack positions and all cable lengths: estimates from the layout, not measured. Kernom draws: only supply recommendations are published.',
  'Volca Keys and Bass draws (no Korg figure; users report roughly 20–150 mA; the Volca Drum is 344 mA per Korg) and plug (Thomann lists the KA-350 as 4.8/1.7 mm centre-positive). The Volcas are off the board: see /power#synth.',
  'One Beat strip USB: what the shared 3.1 A limit does on overload (cut or sag) is not published.',
  'All prices: rough US street prices, Nov 2026.',
];

export { SRC as BOARD_SOURCES };
