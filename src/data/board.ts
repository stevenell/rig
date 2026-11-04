/**
 * Pedalboard build plan: D'Addario XPND board, supply comparison, output plan,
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
  dc7v2: { label: 'CIOKS DC7 v2', url: 'https://cioks.com/power-supplies/future-power-generation/cioks-dc7-v2/' },
  dc7v2Manual: { label: 'CIOKS DC7 v2 manual (power table)', url: 'https://cioks.com/media/sr1pzwhn/cioks-dc7-v2-manual-20ug1-251010-1.pdf' },
  c8: { label: 'CIOKS 8 Expander', url: 'https://cioks.com/power-supplies/future-power-generation/cioks-8-expander/' },
  c4: { label: 'CIOKS 4 Expander', url: 'https://cioks.com/power-supplies/future-power-generation/cioks-4-expander/' },
  crux: { label: 'CIOKS Crux', url: 'https://cioks.com/power-supplies/future-power-generation/cioks-crux/' },
  dc10: { label: 'CIOKS DC10', url: 'https://cioks.com/power-supplies/linear-range/cioks-dc10/' },
  spb: { label: 'CIOKS Superpower Bundle (CIOKS USA)', url: 'https://cioksusa.com/product/spb/' },
  spbV2: { label: 'zZounds: Superpower Bundle DC7 V2 + 8', url: 'https://www.zzounds.com/cat--Cioks--5327' },
  flex2: { label: 'CIOKS Flex type 2 (centre +)', url: 'https://cioks.com/accessories/flex-cables/type-2/' },
  flex8: { label: 'CIOKS Flex type 8 (Volca)', url: 'https://cioks.com/accessories/flex-cables/type-8/' },
  zuma: { label: 'Strymon Zuma', url: 'https://www.strymon.net/product/zuma/' },
  ojai: { label: 'Strymon Ojai', url: 'https://www.strymon.net/product/ojai/' },
  ojaiR30: { label: 'Strymon Ojai R30', url: 'https://www.strymon.net/product/ojai-r30/' },
  phoenix: { label: 'Walrus Phoenix (Walrus)', url: 'https://www.walrusaudio.com/blogs/news/83805251-phoenix-clean-15-output-power-supply' },
  lvl12: { label: 'Fender Engine Room LVL12', url: 'https://www.fender.com/products/engine-room-lvl12-power-supply' },
  lvl8: { label: 'Fender Engine Room LVL8', url: 'https://www.fender.com/products/engine-room-lvl8-power-supply' },
  cs11: { label: 'Truetone CS11', url: 'https://www.truetone.com/CS11/' },
  cs12: { label: 'Truetone CS12', url: 'https://www.truetone.com/CS12/' },
  xp5: { label: 'Truetone XP5', url: 'https://www.truetone.com/XP5/' },
  xp8: { label: 'Truetone XP8-PS', url: 'https://www.truetone.com/XP8-PS/' },
  xp5Manual: { label: 'XP5 manual (2500 mA limit)', url: 'https://www.truetone.com/MANUALS/XP5-User-Manual-v1-4-2026-0906.pdf' },
  x8: { label: 'Voodoo Lab Pedal Power X8', url: 'https://voodoolab.com/product/pedal-power-x8/' },
  mondo: { label: 'Voodoo Lab Pedal Power MONDO', url: 'https://voodoolab.com/product/pedal-power-mondo/' },
  vl4x4: { label: 'Voodoo Lab Pedal Power 4x4', url: 'https://voodoolab.com/product/pedal-power-4x4/' },
  powermax: { label: 'Eventide PowerMax', url: 'https://store.eventideaudio.com/products/powermax' },
  mod2: { label: 'RockBoard MOD 2 V2', url: 'https://www.rockboard.de/en/mod-patchbays/mod-2-v2/' },
  mod2Price: { label: 'RockBoard MODs (US store)', url: 'https://shopwmusicdistributionusa.com/collections/rockboard-mods-electronics' },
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
    underneath: 'Limited clearance. D\u2019Addario has confirmed only: XPND battery kit, CIOKS DC7, KSE Falken 1, Voodoo Lab Pedal Power X4, Harley Benton ISO-5 Pro, RockBoard ISO Power Block V6, Mission 529X.',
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
  'There is no dedicated supply bracket for third-party bricks. D\u2019Addario\u2019s method is Velcro on the underside of the non-expanding section. The CS11 and XP5 (336 g) want 3M Dual Lock rather than the loop Velcro alone.',
  'D\u2019Addario\u2019s own option is the XPND Pedal Power Battery Kit / Power Bundle: a 10,000 mAh cell + "Gateway" + an 8-plug adjustable daisy chain. 9 V only, under 500 mA per pedal, 1500 mA total, and not isolated (a noise isolator is sold separately). This rig needs about 2.6 A with digital pedals: not suitable.',
  'The under-board clearance figure is only in D\u2019Addario\u2019s spec diagram (an image). Measure yours: the CS11 is 50 mm tall and the XP5 30 mm. If the CS11 does not fit under the fixed section, mount it on top at the rear or beside the board (the CIOKS units are 25.4 mm, the alternative if nothing fits).',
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
  { id: 'mod2', label: 'MOD 2 patch bay (under rear edge, jacks face back)', kind: 'under', x: 600, y: 0, w: 175, d: 60, h: 47, row: 'under', drawY: -66, note: 'Jacks face backwards.', source: SRC.mod2 },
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

// ───────────────────────────── Supplies ─────────────────────────────

export interface SupplyOption {
  id: string;
  name: string;
  outputs: string;
  highCurrent: string;
  isolation: string;
  usb: string;
  variable: string;
  polarity: string;
  size: string;
  underXpnd: string;
  price: string;
  verdict: string;
  ok: boolean;
  pick?: 'overall' | 'alternative' | 'runner-up';
  sources: Source[];
}

export const SUPPLIES: SupplyOption[] = [
  {
    id: 'cs11-xp5',
    name: 'Keep the CS11 + Truetone XP5',
    outputs: '16 (11 + 5)',
    highCurrent: '9 at 500 mA (CS11 1, 2, 10, 11 + all five XP5), two at 100 mA, five at 250 mA',
    isolation: 'All isolated',
    usb: 'None on the supply: the One Beat strip Steven owns covers USB (KeyStep, Thru5, chargers)',
    variable: 'CS11: 3–4 → 18 V, 5–6 → 12 V; XP5 9 V only',
    polarity: 'CYR reverse-polarity 2.1 mm plugs in both boxes; the Volca needs a 2.1 → 1.7 mm adapter after the CYR',
    size: 'CS11 205 × 86 × 50; XP5 88 × 88 × 30',
    underXpnd: 'XPND 2 likely (CS11 50 mm tall: measure). Not XPND 1.',
    price: '$109.99 (XP5 only)',
    verdict: 'Cheapest by far and nothing is wasted. The XP5 runs off the CS11 rear 12 V jack with the included DCLINK (no second wall adapter) and puts the Kernoms on 500 mA outputs. 2590 mA in total with five outputs to spare; USB comes from the One Beat strip.',
    ok: true,
    pick: 'overall',
    sources: [SRC.cs11, SRC.cs11Faq, SRC.xp5, SRC.xp5Manual, SRC.oneBeat],
  },
  {
    id: 'cioks-spb',
    name: 'CIOKS DC7 v2 + CIOKS 8 Expander (Superpower Bundle)',
    outputs: '15 (7 + 8)',
    highCurrent: 'All 15: 660 mA at 9 V each',
    isolation: 'All isolated',
    usb: 'USB-C 5 V / 3 A (15 W) on the DC7 v2 (not needed: the One Beat strip covers USB)',
    variable: 'Every outlet 9 / 12 / 15 / 18 V (switch per outlet)',
    polarity: '2× red centre-positive 5.5/2.1 Flex included; CIOKS sells a Volca cable (type 8)',
    size: 'DC7 160 × 88 × 25.4; CIOKS 8 120 × 88 × 25.4',
    underXpnd: 'Yes under XPND 2; the DC7 is on D\u2019Addario\u2019s confirmed list for XPND 1 too',
    price: '≈ $446 (DC7 v2 bundle); older DC7 v1 bundle $379–459',
    verdict: 'The alternative: every outlet is high current, 1" tall, and a proper Volca cable. Worth it only if the CS11 does not fit under the board or the CS11 + XP5 ever proves noisy. Costs about $335 more.',
    ok: true,
    pick: 'alternative',
    sources: [SRC.dc7v2, SRC.dc7v2Manual, SRC.c8, SRC.spb, SRC.spbV2, SRC.xpndMount],
  },
  {
    id: 'cs11-xp8',
    name: 'Keep the CS11 + Truetone XP8-PS',
    outputs: '19 (11 + 8)',
    highCurrent: '12 at 500 mA',
    isolation: 'All isolated',
    usb: 'None',
    variable: 'As CS11; XP8 9 V only',
    polarity: 'CYR plug (2.1 mm) included',
    size: 'XP8 133 × 88 × 30 + its own 12 V 4 A adapter',
    underXpnd: 'XPND 2 likely',
    price: '$169.99',
    verdict: 'More outputs than needed, and a second wall adapter unless it is run from the CS11.',
    ok: true,
    sources: [SRC.xp8],
  },
  {
    id: 'lvl12',
    name: 'Fender Engine Room LVL12',
    outputs: '12',
    highCurrent: 'All 12: 500 mA at 9 V',
    isolation: 'All ground-isolated',
    usb: 'USB-A 12 W + USB-C 18 W',
    variable: '2 outlets 9 V/500, 12 V/375, 18 V/250',
    polarity: 'Includes a reverse-polarity 2.5→2.1 cable (not Volca)',
    size: '282 × 93 × 42',
    underXpnd: 'XPND 2 likely (long but 42 mm)',
    price: '$309.99',
    verdict: 'Good value with USB. But 12 outputs is exactly the board + Pitch Fork+ + Volca, with no spare, and the One Beat strip already covers USB.',
    ok: true,
    pick: 'runner-up',
    sources: [SRC.lvl12],
  },
  {
    id: 'zuma-ojai',
    name: 'Strymon Zuma + Ojai R30 (or Ojai)',
    outputs: '14 (9 + 5)',
    highCurrent: 'All 14: 500 mA at 9 V',
    isolation: 'Dual-isolated',
    usb: 'None',
    variable: 'Zuma 8–9 and R30 4–5: 9 / 12 / 18 V',
    polarity: 'No reverse cables included',
    size: 'Zuma 173 × 84 × 46; R30 130 × 58 × 29',
    underXpnd: 'XPND 2 likely',
    price: '$279 + $189 = $468 (with plain Ojai $448)',
    verdict: 'Superb but the dearest, and no USB or centre-positive help.',
    ok: true,
    sources: [SRC.zuma, SRC.ojaiR30, SRC.ojai],
  },
  {
    id: 'powermax',
    name: 'Eventide PowerMax V2 (+ PowerMini expander)',
    outputs: '7 (+4 with PowerMini)',
    highCurrent: 'All at 660 mA at 9 V',
    isolation: 'All isolated',
    usb: '5 V 1 A',
    variable: '4 outlets 9 / 12 / 15 / 18 V',
    polarity: 'Centre-positive Flex cables included (CIOKS-made)',
    size: '160 × 88 × 25',
    underXpnd: 'Yes (DC7 sibling)',
    price: '$279 + PowerMini ≈ $120–140 (uncertain)',
    verdict: 'A CIOKS DC7 v1 cousin: 11 outlets for about the bundle price. The bundle gives 15 and a 3 A USB-C.',
    ok: true,
    sources: [SRC.powermax],
  },
  {
    id: 'dc7-c4',
    name: 'CIOKS DC7 v2 + CIOKS 4 Expander',
    outputs: '11 (7 + 4)',
    highCurrent: 'All at 660 mA',
    isolation: 'All isolated',
    usb: 'USB-C 3 A',
    variable: 'All outlets 9–18 V',
    polarity: 'As DC7',
    size: '160 × 88 × 25.4 + small 4',
    underXpnd: 'Yes',
    price: '$289 + $170 = $459',
    verdict: 'Costs more than the 15-outlet bundle for fewer outlets.',
    ok: true,
    sources: [SRC.dc7v2, SRC.c4],
  },
  {
    id: 'crux',
    name: 'CIOKS Crux',
    outputs: '1 (DC7 add-on)',
    highCurrent: '9 V 2700 mA or 12 V 2000 mA',
    isolation: 'Isolated',
    usb: '—',
    variable: '9 or 12 V',
    polarity: '—',
    size: '40 × 88 × 25.4',
    underXpnd: 'Yes',
    price: '≈ $89',
    verdict: 'For a Quad Cortex/Helix-class load. Nothing here needs it.',
    ok: false,
    sources: [SRC.crux],
  },
  {
    id: 'dc10',
    name: 'CIOKS DC10',
    outputs: '10 (8 isolated sections)',
    highCurrent: '4 × 400 mA (paired), 2 × 200',
    isolation: 'Pairs 7/8 and 9/10 share ground',
    usb: 'None',
    variable: '9 / 12 / 15 V on some outlets',
    polarity: 'Flex cables',
    size: '158 × 98 × 35',
    underXpnd: 'XPND 2 likely',
    price: '≈ $249',
    verdict: 'Only 1600 mA total: too little for ~2.5 A.',
    ok: false,
    sources: [SRC.dc10],
  },
  {
    id: 'phoenix',
    name: 'Walrus Phoenix 15',
    outputs: '15',
    highCurrent: 'Only 4 × 300 mA; 11 × 100 mA',
    isolation: 'All isolated',
    usb: 'None',
    variable: '2 × 9/12 V, 1 × 9/18 V (100 mA)',
    polarity: '2 × 2.5→2.1 reverse cables',
    size: '247 × 66 × 50',
    underXpnd: 'XPND 2 likely',
    price: '$279 list (street varies)',
    verdict: 'Lots of outputs but eight pedals here need 250 mA or more.',
    ok: false,
    sources: [SRC.phoenix],
  },
  {
    id: 'cs12',
    name: 'Truetone CS12',
    outputs: '12',
    highCurrent: '2 × 500, 2 × 250; rest 100 mA',
    isolation: 'All isolated',
    usb: 'None',
    variable: '18 V, 9/12 V, 4–9 V, 9 V AC',
    polarity: 'CYR plug',
    size: '205 × 86 × 50',
    underXpnd: 'XPND 2 likely',
    price: '$229.99 (≈ $198 street)',
    verdict: 'A step down from the CS11 for this rig: fewer high-current outputs, 3000 mA total.',
    ok: false,
    sources: [SRC.cs12],
  },
  {
    id: 'mondo',
    name: 'Voodoo Lab Pedal Power MONDO',
    outputs: '12',
    highCurrent: '4 × 400, 2 × 250; 6 × 100',
    isolation: 'All isolated (9/12 V pairs not isolated from each other)',
    usb: 'None',
    variable: '9/12 V DIP, SAG 4–9 V',
    polarity: 'Standard cables',
    size: '273 × 86 × 44',
    underXpnd: 'XPND 2 likely',
    price: '$299.99',
    verdict: 'Six high-current outputs; this rig needs eight. No USB.',
    ok: false,
    sources: [SRC.mondo],
  },
  {
    id: 'x8',
    name: 'Voodoo Lab Pedal Power X8 (×2)',
    outputs: '8 each',
    highCurrent: 'All 500 mA',
    isolation: 'All isolated',
    usb: 'None',
    variable: '9 V only',
    polarity: 'Standard cables',
    size: '140 × 70 × 25 (+ 12 V 2 A adapter each)',
    underXpnd: 'Yes',
    price: '$169.99 each ($340 for two)',
    verdict: 'Two wall adapters, no USB, no 12 V. One X8 alone is too few outputs.',
    ok: false,
    sources: [SRC.x8],
  },
  {
    id: 'vl4x4',
    name: 'Voodoo Lab Pedal Power 4x4',
    outputs: '8',
    highCurrent: '4 × 400 mA',
    isolation: 'All isolated',
    usb: 'None',
    variable: '2 × 9/12 V',
    polarity: 'Standard cables',
    size: '178 × 86 × 46',
    underXpnd: 'XPND 2 likely',
    price: '$199.99',
    verdict: 'Too few outputs.',
    ok: false,
    sources: [SRC.vl4x4],
  },
  {
    id: 'lvl8',
    name: 'Fender Engine Room LVL8',
    outputs: '8',
    highCurrent: 'All 500 mA',
    isolation: 'All isolated',
    usb: 'USB-A + USB-C',
    variable: '2 × 9/12/18 V',
    polarity: '2.5→2.1 reverse cable',
    size: '244 × 91 × 42',
    underXpnd: 'XPND 2 likely',
    price: '$259.99',
    verdict: 'Too few outputs.',
    ok: false,
    sources: [SRC.lvl8],
  },
  {
    id: 'xpnd-kit',
    name: "D'Addario XPND Pedal Power kit",
    outputs: '8-plug daisy chain',
    highCurrent: 'None over 500 mA; 1500 mA total',
    isolation: 'Not isolated (isolator sold separately)',
    usb: 'USB-C input (battery or wall)',
    variable: '9 V only',
    polarity: 'Plugs can be reversed',
    size: 'Slim, made for XPND',
    underXpnd: 'Yes',
    price: '≈ $100–150 (uncertain)',
    verdict: 'Battery daisy chain for small boards. Not for ~2.5 A of digital pedals.',
    ok: false,
    sources: [SRC.xpndKit],
  },
];

export const RECOMMENDATION = {
  overall: 'cs11-xp5',
  alternative: 'cioks-spb',
  why: [
    'Keep the CS11 and add a Truetone XP5 ($110). Together they give 16 isolated 9 V outputs: nine at 500 mA, five at 250 and two at 100. Every board device has its own output with room to spare, and five are still free (the Volcas are powered on the synth desk, not from the board).',
    'The XP5 has no adapter of its own: the included 20" DCLINK runs from the CS11\u2019s rear 12 V (center-positive) expansion jack into either of the XP5\u2019s two linked input jacks. One mains lead for the whole board.',
    'The Kernoms finally get the 300 mA Kernom recommends: Ridge and Moho move to XP5 outputs 1–2 (500 mA), which retires the "Ridge/Moho on 250 mA" warning.',
    'Load: about 1990 mA on the CS11 (of 3450) and 600 mA on the XP5 (of 2500). Even counted together, 2590 mA is under the CS11\u2019s own 3450 mA, so it works whichever way Truetone counts the rear jack.',
    'USB was the one thing the CS11 lacked; the One Beat strip Steven owns covers it (KeyStep 37 mk2, Thru5 WC, Spark LINK charging) and feeds the CS11, RC-505, Volca Mix and FRFR-GO from its six grounded AC outlets. The oraimo is now spare.',
  ],
  alternativeWhy:
    'Alternative: the CIOKS DC7 v2 + CIOKS 8 bundle (≈ $446). 15 outlets that all give 660 mA, only 25.4 mm tall, and a CIOKS cable made for the Volca. Choose it only if the 50 mm CS11 will not fit under the XPND (and is unwelcome on top), or if the board ever hums in a way the CS11 is to blame for. Its USB-C would be redundant with the strip.',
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

/** The supply purchase in the plan: the XP5 only (the CS11 and the One Beat strip are owned). */
export const SUPPLY_COST = 110;

/** CS11 + XP5 totals in mA. */
export function boardLoad(opts: { includeOptional?: boolean } = {}) {
  const { includeOptional = true } = opts;
  const rows = OUTLETS.filter((o) => includeOptional || !o.optional);
  const sum = (u: Unit) => rows.filter((o) => o.unit === u).reduce((s, o) => s + o.mA, 0);
  const cs11 = sum('CS11');
  const xp5 = sum('XP5');
  return { cs11, xp5, total: cs11 + xp5, cs11Limit: 3450, xp5Limit: 2500, free: OUTLETS.filter((o) => !o.device).length };
}

// ── Alternative: CIOKS DC7 v2 + CIOKS 8 ──

export interface CioksOutlet {
  unit: 'DC7 v2' | 'CIOKS 8';
  n: number;
  device: string;
  gear?: string;
  volts: string;
  mA: number;
  cable: string;
  optional?: boolean;
  uncertain?: boolean;
}

export const CIOKS_RATING = 660;

export const CIOKS_PLAN: CioksOutlet[] = [
  { unit: 'DC7 v2', n: 1, device: 'Morningstar MC8 Pro', gear: 'mc8', volts: '9 V', mA: 600, cable: 'Flex type 1 (black, centre −), 50 cm' },
  { unit: 'DC7 v2', n: 2, device: 'Strymon NightSky', gear: 'nightsky', volts: '9 V', mA: 300, cable: 'Flex type 1, 50 cm' },
  { unit: 'DC7 v2', n: 3, device: 'Walrus ACS1 MKII', gear: 'acs1', volts: '9 V', mA: 300, cable: 'Flex type 1, 50 cm' },
  { unit: 'DC7 v2', n: 4, device: 'EHX POG3', gear: 'pog3', volts: '9 V', mA: 300, cable: 'Flex type 1, 30 cm' },
  { unit: 'DC7 v2', n: 5, device: 'Red Panda Tensor', gear: 'tensor', volts: '9 V', mA: 250, cable: 'Flex type 1, 50 cm' },
  { unit: 'DC7 v2', n: 6, device: 'Korg Volca Keys (off board, optional)', gear: 'volca-keys', volts: '9 V', mA: 100, cable: 'Flex type 8 (purple, 4.75/1.7 centre +), 50 cm', optional: true, uncertain: true },
  { unit: 'DC7 v2', n: 7, device: 'spare', volts: '9 V', mA: 0, cable: '—' },
  { unit: 'CIOKS 8', n: 1, device: 'Kernom Ridge', gear: 'ridge', volts: '9 V', mA: 300, cable: 'Flex type 1, 30 cm' },
  { unit: 'CIOKS 8', n: 2, device: 'Kernom Moho', gear: 'moho', volts: '9 V', mA: 300, cable: 'Flex type 1, 30 cm' },
  { unit: 'CIOKS 8', n: 3, device: 'Kernom Elipse', gear: 'elipse', volts: '9 V', mA: 200, cable: 'Flex type 1, 30 cm' },
  { unit: 'CIOKS 8', n: 4, device: 'Behringer HM300', gear: 'hm300', volts: '9 V', mA: 30, cable: 'Flex type 1, 30 cm' },
  { unit: 'CIOKS 8', n: 5, device: 'On-Stage GTP7000', gear: 'tuner', volts: '9 V', mA: 20, cable: 'Flex type 1, 50 cm' },
  { unit: 'CIOKS 8', n: 6, device: 'EHX Pitch Fork+', gear: 'pitch-fork-plus', volts: '9 V', mA: 120, cable: 'Flex type 1, 30 cm' },
  { unit: 'CIOKS 8', n: 7, device: 'spare', volts: '9 V', mA: 0, cable: '—' },
  { unit: 'CIOKS 8', n: 8, device: 'spare', volts: '9 V', mA: 0, cable: '—' },
];

/** DC7 v2 budget: (USB W + DC7 outlets W) × 1.14 + AUX W ≤ 48 W. The CIOKS 8 is fed from the AUX. USB unused (the strip covers it). */
export function powerBudget(opts: { includeOptional?: boolean; expanderEfficiency?: number } = {}) {
  const { includeOptional = true, expanderEfficiency = 0.85 } = opts;
  const rows = CIOKS_PLAN.filter((o) => includeOptional || !o.optional);
  const watts = (o: CioksOutlet) => (parseFloat(o.volts) * o.mA) / 1000;
  const sum = (unit: CioksOutlet['unit']) => rows.filter((o) => o.unit === unit).reduce((s, o) => s + watts(o), 0);
  const dc7W = sum('DC7 v2');
  const usbW = 0;
  const c8W = sum('CIOKS 8');
  const auxW = c8W / expanderEfficiency;
  const total = (dc7W + usbW) * 1.14 + auxW;
  const boardMA = rows.filter((o) => !o.device.includes('off board')).reduce((s, o) => s + o.mA, 0);
  return { dc7W, usbW, c8W, auxW, total, limit: 48, boardMA };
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
  owned?: 'maybe' | 'included';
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
  { group: 'Patch bay & mounting', item: 'RockBoard MOD 2 V2 patch bay', qty: 1, length: '160 × 60 × 33 mm', route: '4× TRS thru, 2× MIDI thru, USB-A thru, DC thru, IEC thru: under the rear edge', each: [65, 75] },
  { group: 'Patch bay & mounting', item: '3M Dual Lock or heavy hook tape', qty: 1, length: 'pack', route: 'CS11, XP5 and MOD 2 under the rails; spare hook tape for shimming a pedal over the telescoping joint', each: [12, 18] },
  { group: 'Patch bay & mounting', item: 'Velcro cable ties / zip ties', qty: 1, length: 'pack', route: 'Tie runs to the rails and clips', each: [6, 10] },
];

export function cableTotals() {
  const buy = CABLES.filter((c) => c.owned !== 'included' && !c.future);
  const lo = buy.reduce((s, c) => s + c.qty * c.each[0], 0);
  const hi = buy.reduce((s, c) => s + c.qty * c.each[1], 0);
  const maybe = buy.filter((c) => c.owned === 'maybe');
  const maybeLo = maybe.reduce((s, c) => s + c.qty * c.each[0], 0);
  const maybeHi = maybe.reduce((s, c) => s + c.qty * c.each[1], 0);
  return { lo, hi, maybeLo, maybeHi };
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
  why: 'Small (160 × 60 × 33 mm) and it carries everything that leaves the board: audio, 5-pin MIDI, USB, DC and IEC mains. The front plate comes off so it can mount on top or underneath. On the XPND, Velcro it under the rear rail at the right end, jacks facing back.',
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
  sources: [SRC.mod2, SRC.mod2Price],
};

// ───────────────────────────── Tips ─────────────────────────────

export const TIPS = [
  'Set the length first (full extension, 31"), mount the supply and patch bay underneath, then lay out the pedals. Do not collapse the board with everything wired: every cable length assumes full extension.',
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
  'Volca Keys and Bass draws (no Korg figure; users report roughly 20–150 mA; the Volca Drum is 344 mA per Korg) and plug (CIOKS says 4.75/1.7 mm centre-positive; Thomann lists the KA-350 as 4.8/1.7). The Volcas are off the board: see /power#synth.',
  'One Beat strip USB: what the shared 3.1 A limit does on overload (cut or sag) is not published.',
  'All prices: rough US street prices, Nov 2026. The DC7 v2 bundle price is from one retailer (zZounds).',
];

export { SRC as BOARD_SOURCES };
