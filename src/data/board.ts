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
  nightskyManual: { label: 'NightSky manual Rev F (rear panel, p. 13)', url: 'https://www.strymon.net/manuals/Nightsky_UserManual_RevF.pdf' },
  lvx: { label: 'Meris LVX', url: 'https://www.meris.us/product/lvx/' },
  acs1: { label: 'Walrus ACS1 MKII', url: 'https://www.walrusaudio.com/products/mako-series-mkii-acs1-amp-cab-simulator' },
  mc8: { label: 'Morningstar MC8 Pro', url: 'https://www.morningstar.io/mc8-pro' },
  exp: { label: 'M-Audio EX-P (Japan spec page)', url: 'http://m-audio.jp/ex-p/' },
  ampero: { label: 'Hotone Ampero Press 25k manual', url: 'https://hotoneaudio.oss-cn-shenzhen.aliyuncs.com/prod/support/Ampero%C2%A0Press%20(25k%CE%A9%20Edition)_Manual_EN_V01_220802.1659578958506.pdf' },
  pitchfork: { label: 'EHX Pitch Fork+', url: 'https://www.ehx.com/products/pitch-fork-plus/' },
  keystep: { label: 'Arturia PSU spec sheet', url: 'https://support.arturia.com/hc/en-us/articles/4405740980242-Power-Supply-PSU-Specifications-sheet' },
  ka350: { label: 'Korg KA-350 (Thomann)', url: 'https://www.thomannmusic.com/korg_ka350_power_supply.htm' },
  cs11Faq: { label: 'Truetone CS11 FAQ (rear 12 V jack)', url: 'https://www.truetone.com/CS11/' },
  oneBeat: { label: 'One Beat OB6W3C power strip', url: 'https://www.amazon.com/Power-Strip-Surge-Protector-Extension/dp/B0B1DKN9HG' },
  flower: { label: 'Flower Pedals Sunflower Deluxe (not needed: LVX covers stereo trem/pan)', url: 'https://flower-pedals.com/products/sunflower-deluxe-tremolo' },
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
    underneath: 'Fits "most standard power supplies", mounted under the non-expanding section on the pre-applied loop Velcro. On Steven\u2019s board the left side telescopes, so that is the right-hand section: the MOD 2 and CS11 are there; the XP5 is just past it on the telescoping section.',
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
  'Steven\u2019s board telescopes on the left, so the right-hand section is the fixed one. As built (estimated from the photo of the underside): the fixed section is the right-hand 395–415 mm, holding the MOD 2 and the CS11 end to end, and its inner aluminium end bracket sits about 372–392 mm from the left end. The joint, a small step in the rails, is at that bracket: under the Elipse and the MC8 in this layout, as planned.',
  'There is no dedicated supply bracket for third-party bricks. D\u2019Addario\u2019s method is Velcro on the underside of the non-expanding section. The CS11 (971 g) is there; the XP5 (336 g) would not fit beside it, so it is just past the end bracket on the telescoping section. Both hang upside down, so use heavy-duty hook (or Dual Lock) and a strap backup: see Mounting.',
  'The XP5 is on the telescoping rails, so it has to come off (unplug the DCLINK and its five DC leads first) before the board can be collapsed. Steven plans to leave the board extended.',
  'D\u2019Addario\u2019s own option is the XPND Pedal Power Battery Kit / Power Bundle: a 10,000 mAh cell + "Gateway" + an 8-plug adjustable daisy chain. 9 V only, under 500 mA per pedal, 1500 mA total, and not isolated (a noise isolator is sold separately). This rig needs about 2.9 A with digital pedals: not suitable.',
  'Clearance, as built: the CS11 (50 mm tall) fits cradled between the rails at the rear, but one corner reaches the same level as the feet, so it rests on the floor. Check the board does not rock on it (see Mounting). The XP5 (30 mm) and the MOD 2 clear the floor.',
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
  /** Known jack positions along the jack edge, mm from the item's left end as seen from the player. Unlisted jacks: the middle. */
  jacks?: Record<string, number>;
  /** Edge the jacks are on (default the rear edge). */
  jackEdge?: 'rear' | 'front';
  note?: string;
  uncertain?: string;
  source?: Source;
}

/** XPND 2 at full extension. */
export const BOARD = { name: 'XPND 2 at full extension (31")', w: 787, d: 325 };

/**
 * Left side telescopes, so the fixed section is on the right. The band is the fixed
 * section's inner end bracket, where the rail step is, in mm from the left end.
 * As built, estimated from the underside photo (MOD 2 + CS11 end to end fill the fixed section).
 */
export const XPND_JOINT = { telescopes: 'left' as const, fromX: 372, toX: 392, asBuilt: 'estimated' as const };

export const LAYOUT: LayoutItem[] = [
  // Back row: MIDI-controlled pedals the MC8 switches, so you never stomp on them. Signal runs right → left.
  { id: 'ridge', label: 'Ridge', gear: 'ridge', kind: 'pedal', chain: 4, x: 614, y: 8, w: 164, d: 112, h: 52, row: 'back', note: 'Jacks and power on the rear panel: pack tight, cables drop straight down between the rails.', source: SRC.kernom },
  { id: 'moho', label: 'Moho', gear: 'moho', kind: 'pedal', chain: 5, x: 445, y: 8, w: 164, d: 112, h: 52, row: 'back', source: SRC.kernom },
  { id: 'elipse', label: 'Elipse', gear: 'elipse', kind: 'pedal', chain: 6, x: 276, y: 8, w: 164, d: 112, h: 52, row: 'back', source: SRC.kernom },
  { id: 'pog3', label: 'POG3', gear: 'pog3', kind: 'pedal', chain: 7, x: 90, y: 8, w: 181, d: 146, h: 57, row: 'back', note: 'EHX: 7.125 × 5.75 × 2.25" (181 × 146 × 57 mm); Steven measured 181 mm wide, so it sits landscape.', source: SRC.pog3 },
  { id: 'tensor', label: 'Tensor', gear: 'tensor', kind: 'pedal', chain: 8, x: 8, y: 8, w: 77, d: 121, h: 64, row: 'back', note: 'All jacks on top.', source: SRC.tensor },
  // Front row: what you touch. Stomp boxes without MIDI on the right, the MC8 in the middle.
  // As built: the ACS1 at the far left, the LVX between it and the MC8 (signal ACS1 → LVX → patch bay).
  { id: 'acs1', label: 'ACS1', gear: 'acs1', kind: 'pedal', chain: 9, x: 6, y: 194, w: 74, d: 124, h: 63, row: 'front', note: 'MKII: 74 mm wide including jacks. Front-left corner, in front of the Tensor, feeding the LVX beside it.', source: SRC.acs1 },
  { id: 'lvx', label: 'LVX', gear: 'lvx', kind: 'pedal', chain: 10, x: 90, y: 204, w: 184, d: 114, h: 51, row: 'front', note: 'Between the ACS1 and the MC8, in front of the POG3: the last pedal on the board, its L/R outs go to MOD 2 B/C. Rear-panel jacks (L/R in, L/R out, EXP, MIDI In/Out, USB-C, 9 V) face the cable channel. 4 mm from the MC8.', uncertain: 'Jack order along the rear panel not known: every run to it is worked from the middle of its rear edge.', source: SRC.lvx },
  { id: 'mc8', label: 'MC8 Pro', gear: 'mc8', kind: 'control', x: 278, y: 195, w: 260, d: 123, h: 52, row: 'front', note: 'Centre front: eight switches under your feet.', source: SRC.mc8 },
  { id: 'hm300', label: 'HM300', gear: 'hm300', kind: 'manual', chain: 3, x: 550, y: 195, w: 70, d: 123, h: 54, row: 'front', note: 'No MIDI, so it lives in the front row. Side jacks: in on the right, out on the left.', source: SRC.hm300 },
  { id: 'pitchfork', label: 'Pitch Fork+', gear: 'pitch-fork-plus', kind: 'manual', chain: 2, x: 632, y: 197, w: 105, d: 121, h: 57, row: 'front', note: 'EHX: 4.75 × 4.13 × 2.25" (121 × 105 × 57 mm), placed 105 wide × 121 deep (a measured unit is 102 × 121 × 47 without knobs). No MIDI, so it lives in the front row with the stomps. After the tuner, before the HM300: pitch shifters track best on a clean signal. Only MAIN out is wired; EX-P #2 on the floor in front plugs into its EXP jack.', source: SRC.pitchfork },
  { id: 'tuner', label: 'GTP7000', gear: 'tuner', kind: 'manual', chain: 1, x: 745, y: 227, w: 38, d: 91, h: 33, row: 'front', note: 'Right-front corner: first in line, easy to stomp and read.', uncertain: 'On-Stage gives 3.6 × 1.5 × 1.3"; placed portrait (38 wide).', source: SRC.gtp7000 },
  // Floor, just in front of the board.
  { id: 'ampero', label: 'Hotone', gear: 'ampero-press-25k', kind: 'floor', x: 54, y: 345, w: 81, d: 162, h: 51, row: 'floor', note: 'Expression 3: EXP OUT → MC8 Omniport 4 (TRS–TRS, about 56 cm of run on the existing 1 m cable); the MC8 sends it to the NightSky on the desk as CC100. Front left, in front of the ACS1 and the LVX.', source: SRC.ampero },
  { id: 'exp-p', label: 'EX-P #1', gear: 'ex-p', kind: 'floor', x: 363, y: 345, w: 90, d: 210, h: 54, row: 'floor', note: 'Expression 1: hard-wired 2.1 m TRS cable to MC8 Omniport 3, polarity switch on M-Audio. In front of the MC8.', source: SRC.exp },
  { id: 'exp-p-2', label: 'EX-P #2', gear: 'ex-p-2', kind: 'floor', x: 640, y: 345, w: 90, d: 210, h: 54, row: 'floor', note: 'Expression 2: hard-wired cable to the Pitch Fork+ EXP jack, polarity switch on M-Audio. In front of the Pitch Fork+ (preset 14 bends).', source: SRC.exp },
  // Under the board (dashed in the diagram).
  { id: 'cs11', label: 'CS11 (under)', gear: 'truetone-cs11', kind: 'under', x: 394, y: 4, w: 205, d: 86, h: 50, row: 'under', note: 'Fixed section, lengthwise along the rear rail between the MOD 2 and the end bracket, cradled between the rails. Outputs face the front (output 1 at the bracket end, 11 at the MOD end); the back panel with the IEC inlet and the 12 V expansion jack faces out the rear edge; DIP switches face the floor. One corner reaches the level of the feet and rests on the floor.', uncertain: 'As built, estimated from the photo (not measured). Check the board does not rock on the CS11 corner.', source: SRC.cs11 },
  { id: 'xp5', label: 'XP5 (under)', gear: 'truetone-xp5', kind: 'under', x: 280, y: 8, w: 88, d: 88, h: 30, row: 'under', note: 'Telescoping section, just past the fixed section\u2019s end bracket, at the rear. Outputs face the front, 12 V inputs face the rear; the DCLINK runs under the bracket from the CS11 rear jack. Under the Elipse: it feeds the Elipse and the four far-left pedals. Take it off before collapsing the board.', uncertain: 'As built, estimated from the photo (not measured).', source: SRC.xp5 },
  { id: 'mod2', label: 'MOD 2 patch bay (under, rear right)', gear: 'rockboard-mod2', kind: 'under', x: 600, y: 0, w: 175, d: 60, h: 47, row: 'under', drawY: -66, jackEdge: 'front', jacks: { a: 162, b: 144, c: 126, d: 108, 'midi-1': 82, 'midi-2': 56, dc: 30 }, note: 'Fixed section, rear right corner, front plate on and at the rear edge: the outer jacks face out the back, the inner jacks face into the board. Inner face, right to left from the board\u2019s right end: the four TRS jacks, the two MIDI, USB, DC, then the IEC at the CS11 end.', uncertain: 'As built, estimated from the photo (not measured); the DC jack position is a guess.', source: SRC.mod2 },
];

export const LAYOUT_NOTES = [
  'Two rows on an XPND 2 at 31". Back row: the five MIDI pedals the MC8 switches, so you never reach over the front row to stomp them. Front row: the MC8 in the middle and the pedals you stomp yourself (tuner, Pitch Fork+, HM300).',
  'Signal path: patch bay (rear right) → tuner → Pitch Fork+ → HM300 → up to the back row → Ridge → Moho → Elipse → POG3 → Tensor → down to ACS1 → LVX → patch bay → NightSky (synth desk) → RC-505.',
  'It is full. Back row: 750 mm of pedals on 787 mm. Front row: 731 mm. The three expression pedals (EX-P 210 mm deep, Hotone 162) sit on the floor along the front edge: Hotone → MC8 Omniport 4 (left; it drives the desk NightSky over MIDI), EX-P #1 → MC8 (centre), EX-P #2 → Pitch Fork+ (right). Velcro them to a strip of floor mat or a board extension if they wander.',
  'Rows are spaced so there is at least a 40 mm gap mid-board for the cable channel, and the deepest back pedal (POG3, 146) plus the deepest front pedal (ACS1, 124) would still clear 325 mm even in line. As built they are not in line: the ACS1 is in front of the Tensor (65 mm channel) and the LVX in front of the POG3 (50 mm), so every front pedal has at least 50 mm of channel behind it.',
  'Fit check with the POG3 at its measured 181 mm: the plan still fits at 31" with nothing moved on top. Back row 750 mm of pedals + 4 gaps of 5 mm in 787 mm (9 mm spare, about 28 mm at 31.75"); front row, left to right ACS1, LVX, MC8, HM300, Pitch Fork+, tuner: 731 mm with 10 mm gaps, except 4 mm between the LVX and the MC8. Depth: POG3 146 + 50 mm channel + LVX 114 inside 325.',
  'The telescoping joint (left side telescopes) is at the fixed section\u2019s inner end bracket, about 372–392 mm from the left end as built (estimated): under the Elipse in the back row and the MC8 in the front row, and no reorder moves a gap there (the MC8 alone is 260 mm wide). If either rocks on the step, add a second layer of hook tape under its lower (left) half so it sits level.',
  'Under the board, as built (estimated from the photo): the MOD 2 in the rear right corner, the CS11 lengthwise beside it along the rear rail with its outputs facing the front, both on the fixed section; the XP5 just past the end bracket on the telescoping section, under the Elipse. The XP5 must come off before the board collapses.',
  'Power follows the supplies: the XP5 feeds the left (Tensor, LVX, POG3, ACS1, Elipse) and the CS11 the middle and right (MC8, Moho, Ridge, HM300, Pitch Fork+, tuner), plus the desk NightSky from output 2 through the MOD 2 DC thru. Every board run reaches with a cable from the two boxes; the NightSky also needs a 3 m 2.1 mm extension (unverified: voltage drop and jack reliability).',
  'Flower Pedals Sunflower Deluxe (stereo harmonic tremolo, not owned): not needed: LVX covers stereo trem/pan.',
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
    'Why the XP5: it keeps the CS11 Steven already had, runs off the CS11\u2019s rear 12 V jack (one mains lead for the whole board), and its five 500 mA outputs are exactly what the Kernoms were missing: with them, every 300 mA pedal and all three Kernoms get a 500 mA output. Replacing the CS11 with a bigger supply would have cost far more for the same result.',
  why: [
    'Together the CS11 and XP5 give 16 isolated 9 V outputs: nine at 500 mA, five at 250 and two at 100. Every board device, and the NightSky on the desk, has its own output with room to spare, and four are still free (the Volcas are powered on the synth desk, not from the board).',
    'The XP5 has no adapter of its own: the included 20" DCLINK runs from the CS11\u2019s rear 12 V (center-positive) expansion jack into either of the XP5\u2019s two linked input jacks. One mains lead for the whole board.',
    'The Kernoms get the 300 mA Kernom recommends: Ridge and Moho on CS11 outputs 11 and 10 (500 mA, right under them), the Elipse on XP5 output 5 (500 mA). That retires the "Ridge/Moho on 250 mA" warning.',
    'Load: about 1570 mA on the CS11 (of 3450) and 1320 mA on the XP5 (of 2500), so each runs at about half of its label. Even counted together, 2890 mA is under the CS11\u2019s own 3450 mA, so it works whichever way Truetone counts the rear jack.',
    'USB was the one thing the CS11 lacked; the One Beat strip Steven owns covers it (KeyStep 37 mk2, Thru5 WC, Spark LINK charging) and feeds the CS11, RC-505, Volca Mix, MX28 and both Kali monitors from its six grounded AC outlets. The oraimo is now spare.',
  ],
  cautions: [
    'Leave CS11 DIP switches 1–4 OFF (9 V) before plugging anything in: the Ridge (and the desk NightSky) are 9 V maximum. The XP5 is 9 V only.',
    'The CS11 rear 12 V jack and the XP5 input jacks are center-POSITIVE 12 V: only the DCLINK goes there, never a pedal cable.',
    'Truetone does not publish a current rating for the CS11 rear jack (its FAQ calls it high-current, enough for a Quad Cortex). The XP5\u2019s 1320 mA here is about half of the 2500 mA the XP5 is built to draw from it, and the combined 2890 mA is under the CS11\u2019s 3450 mA anyway.',
    'The CS11 IEC lead goes on One Beat AC 1 (3-pin, grounded outlets) and straight into the CS11\u2019s inlet at the board\u2019s rear edge. Truetone says never defeat the IEC ground, so also check the wall outlet behind the desk is grounded (a plug-in outlet tester).',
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
  /** Estimated run and spare length in mm (see powerRuns). */
  run?: PowerRun;
}

// ───────────────────────────── DC runs ─────────────────────────────

/** Truetone cable lengths in mm (CS11 and XP5 manuals). */
export const DC_CABLE_MM = { DC12: 305, DC18: 457, DC22: 559, DC26: 660, DCLINK: 508 } as const;
export type DcCable = keyof typeof DC_CABLE_MM;

/** Both boxes together (the cables are identical): CS11 2× DC26, 2× DC22, 4× DC18, 3× DC12; XP5 3× DC18, 2× DC12. */
export const DC_CABLE_POOL: Record<Exclude<DcCable, 'DCLINK'>, number> = { DC26: 2, DC22: 2, DC18: 7, DC12: 5 };

/** Added to every run: the plugs, the drop out of the supply and the climb through a rail gap to the jack. */
export const RUN_ALLOWANCE_MM = 150;

const item = (id: string) => LAYOUT.find((i) => i.id === id)!;

/** Output jack on the front face of the CS11/XP5 (as built: outputs face the front, output 1 at the left end). */
export function outputPoint(id: string) {
  const o = ALL_OUTPUTS.find((x) => x.id === id)!;
  const box = item(o.unit === 'CS11' ? 'cs11' : 'xp5');
  const [first, pitch] = o.unit === 'CS11' ? [15, 17.5] : [16, 13.5];
  return { x: box.x + first + pitch * (o.n - 1), y: box.y + box.d };
}

/** A jack on an item's jack edge: its listed position, else the middle of that edge (jack positions are not measured). */
export function jackPoint(i: LayoutItem, jack?: string) {
  const along = (jack && i.jacks?.[jack]) ?? i.w / 2;
  return { x: i.x + along, y: i.jackEdge === 'front' ? i.y + i.d : i.y };
}

/** DC jack estimate: the listed `dc` jack, else the middle of the pedal's rear edge. */
export const dcJack = (i: LayoutItem) => jackPoint(i, 'dc');

export interface PowerRun {
  device: string;
  output: string;
  cable: DcCable;
  runMm: number;
  slackMm: number;
}

/** Estimated cable run for every board output: along and across under the board, plus the allowance. */
export function powerRuns(): PowerRun[] {
  return LOADS.filter((l) => l.output && l.cable).map((l) => {
    const a = outputPoint(l.output!);
    const b = l.viaPatchBayDc ? jackPoint(item('mod2'), 'dc') : dcJack(LAYOUT.find((i) => i.gear === l.device)!);
    const runMm = Math.round(Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + RUN_ALLOWANCE_MM);
    const cable = l.cable!.match(/DC\d+/)![0] as DcCable;
    return { device: l.device, output: l.output!, cable, runMm, slackMm: DC_CABLE_MM[cable] - runMm };
  });
}

/**
 * DCLINK: CS11 back panel (12 V jack, position along it not known) to the XP5 back panel (inputs),
 * along the rear edge and under the end bracket. 100 mm covers the two right-angle plugs and the dip under the bracket.
 */
export function dclinkReach() {
  const cs11 = item('cs11');
  const xp5 = item('xp5');
  const along = (lo: number, hi: number) => [lo + 15, hi - 15];
  const [c0, c1] = along(cs11.x, cs11.x + cs11.w);
  const [x0, x1] = along(xp5.x, xp5.x + xp5.w);
  const best = Math.round(c0 - x1 + 100);
  const worst = Math.round(c1 - x0 + 100);
  return { best, worst, cable: DC_CABLE_MM.DCLINK, slack: DC_CABLE_MM.DCLINK - worst };
}

// ───────────────────────────── Audio, MIDI and expression runs ─────────────────────────────

/** Added to signal runs: 100 mm for plugs and the drop under the rails and back up, 40 mm for a hop on top between neighbours. */
export const SIGNAL_ALLOWANCE_MM = { under: 100, top: 40 } as const;

export interface SignalRun {
  id: string;
  from: { item: string; jack?: string };
  to: { item: string; jack?: string };
  via: keyof typeof SIGNAL_ALLOWANCE_MM;
  /** Length of the planned cable in mm. */
  cableMm: number;
}

/** Runs to and from the ACS1, LVX and MC8 Omniport 4, worked from the layout. For a pair of cables, the longer leg. */
export const SIGNAL_RUNS: SignalRun[] = [
  { id: 'tensor-acs1', from: { item: 'tensor' }, to: { item: 'acs1' }, via: 'top', cableMm: 1000 },
  { id: 'acs1-lvx', from: { item: 'acs1' }, to: { item: 'lvx' }, via: 'top', cableMm: 300 },
  { id: 'lvx-mod', from: { item: 'lvx' }, to: { item: 'mod2', jack: 'b' }, via: 'under', cableMm: 1200 },
  { id: 'pog3-lvx', from: { item: 'pog3' }, to: { item: 'lvx' }, via: 'under', cableMm: 500 },
  { id: 'lvx-mod-midi', from: { item: 'lvx' }, to: { item: 'mod2', jack: 'midi-1' }, via: 'under', cableMm: 1000 },
  { id: 'elipse-acs1', from: { item: 'elipse' }, to: { item: 'acs1' }, via: 'under', cableMm: 1000 },
  { id: 'ampero-mc8', from: { item: 'ampero' }, to: { item: 'mc8' }, via: 'under', cableMm: 1000 },
];

/** Estimated run and spare for each signal run: along and across the board between the jacks, plus the allowance. */
export function signalRuns() {
  return SIGNAL_RUNS.map((r) => {
    const a = jackPoint(item(r.from.item), r.from.jack);
    const b = jackPoint(item(r.to.item), r.to.jack);
    const runMm = Math.round(Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + SIGNAL_ALLOWANCE_MM[r.via]);
    return { ...r, runMm, slackMm: r.cableMm - runMm };
  });
}

/** One row per CS11/XP5 output, from the power plan. */
export const OUTLETS: OutletPlan[] = ALL_OUTPUTS.map((o) => {
  const l = LOADS.find((x) => x.output === o.id);
  return {
    run: l ? powerRuns().find((r) => r.output === o.id) : undefined,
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
  /** SIGNAL_RUNS id, when the run is worked from the layout. */
  run?: string;
}

export const CABLES: CableItem[] = [
  // Audio on the board: flat / pancake TS patch cables.
  { group: 'Audio (on board)', item: 'Flat TS patch, right-angle pancake', qty: 1, length: '45 cm (18")', route: 'MOD jack A (inner face, facing into the board) → GTP7000 in: straight forward under the right end and up to its right-side jack, about 35–40 cm', each: [10, 16] },
  { group: 'Audio (on board)', item: 'Flat TS patch', qty: 2, length: '15 cm (6")', route: 'GTP7000 → Pitch Fork+ IN; Pitch Fork+ MAIN OUT → HM300', each: [8, 12] },
  { group: 'Audio (on board)', item: 'Flat TS patch', qty: 1, length: '45 cm (18")', route: 'HM300 out → Ridge in (front row up to the back row, under the rails)', each: [10, 16] },
  { group: 'Audio (on board)', item: 'Flat TS patch', qty: 2, length: '15 cm (6")', route: 'Ridge → Moho, Moho → Elipse (rear-panel jacks)', each: [8, 12] },
  { group: 'Audio (on board)', item: 'Flat TS patch', qty: 2, length: '20 cm (8")', route: 'Elipse → POG3 in, POG3 LEFT out → Tensor in', each: [8, 12] },
  { group: 'Audio (on board)', item: 'TRS (M) → 2× TS (M) insert/Y cable', qty: 1, length: '1 m (3 ft)', route: 'Tensor stereo out → ACS1 L/R in, on top: the ACS1 is right in front of the Tensor, about 23 cm; coil the extra of the existing 1 m Y in the channel', each: [10, 18], owned: 'maybe', run: 'tensor-acs1' },
  { group: 'Audio (on board)', item: 'Flat TS patch', qty: 2, length: '30 cm (12")', route: 'ACS1 L/R out → LVX L/R in, on top: about 19 cm to the middle of the LVX rear panel (its jack order is not known yet)', each: [8, 13], owned: 'maybe', run: 'acs1-lvx' },
  { group: 'Audio (on board)', item: 'TS patch / short instrument cable', qty: 2, length: '1.2 m (4 ft)', route: 'LVX L/R out → MOD jacks B/C (inner face): down into the mid-board channel, right along it in front of the supplies, back to the MOD, about 81 cm', each: [14, 22], run: 'lvx-mod' },
  // Audio off the board.
  { group: 'Audio (off board)', item: 'Instrument cable TS', qty: 1, length: '3–6 m', route: 'Guitar → MOD jack A (or plug the wireless receiver straight into jack A)', each: [15, 30], owned: 'maybe' },
  { group: 'Audio (off board)', item: 'Instrument cable TS', qty: 2, length: '3 m (10 ft)', route: 'MOD B/C → NightSky L/R in (NightSky front left on the sit/stand desk, INPUT switch INST, LINE if it clips: about 1.4–1.6 m at standing height plus slack for the travel, so 1.5 m is too short)', each: [15, 25], owned: 'maybe' },
  { group: 'Audio (off board)', item: 'TS patch cable', qty: 2, length: '50 cm', route: 'Synth desk: NightSky L/R out → RC-505 INST 1 L/MONO + R (the NightSky sits right behind the RC-505)', each: [8, 13] },
  // MIDI.
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 1, length: '30 cm', route: 'MC8 MIDI Out → POG3 In', each: [6, 10], owned: 'maybe' },
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 1, length: '50 cm', route: 'POG3 Thru → LVX MIDI In: back row down across the channel, about 30 cm to the middle of the LVX rear panel', each: [6, 10], owned: 'maybe', run: 'pog3-lvx' },
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 1, length: '1 m', route: 'LVX MIDI Out (THRU) → MOD MIDI 1 (inner face): along the mid-board channel, about 74 cm', each: [7, 12], run: 'lvx-mod-midi' },
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 1, length: '3 m', route: 'MOD MIDI 1 (outside) → NightSky MIDI IN (on the sit/stand desk: same run as the audio leads, with slack for the travel)', each: [8, 14], owned: 'maybe' },
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 1, length: '30–50 cm', route: 'Synth desk: NightSky MIDI OUT (PRESET 6 red = Through) → RC-505 MIDI IN', each: [5, 9] },
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 2, length: '1 m', route: 'Synth desk: RC-505 MIDI OUT → KeyStep 37 mk2 MIDI IN; KeyStep MIDI OUT → CME Thru5 WC IN (the old KeyStep → Volca Keys cable; full-size 5-pin on the mk2: no TRS adapters)', each: [6, 10], owned: 'maybe' },
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 3, length: '30–50 cm', route: 'Synth desk: Thru5 WC THRU 1/2/3 → Volca Keys / Bass / Drum MIDI IN', each: [5, 9] },
  { group: 'MIDI', item: '1/4" TRS (M) → 3.5 mm TRS (M), straight-wired', qty: 1, length: '60 cm', route: 'MC8 Omniport 1 (Type A) → Ridge MIDI In', each: [8, 14], owned: 'maybe' },
  { group: 'MIDI', item: '3.5 mm TRS–TRS MIDI (Type A to Type A)', qty: 2, length: '20 cm', route: 'Ridge Thru → Moho In; Moho Thru → Elipse In', each: [6, 10], owned: 'maybe' },
  { group: 'MIDI', item: '3.5 mm TRS–TRS MIDI (Type A to Type A)', qty: 1, length: '1 m', route: 'Elipse Thru → ACS1 MIDI In: back row, left along the channel to the front-left corner, about 60 cm (45 cm no longer reaches; 75 cm would do if you find one)', each: [7, 12], owned: 'maybe', run: 'elipse-acs1' },
  { group: 'MIDI', item: '1/4" TRS–TRS', qty: 1, length: '60 cm', route: 'MC8 Omniport 2 (Tip Active) → Tensor CTRL', each: [8, 14], owned: 'maybe' },
  // Expression.
  { group: 'Expression', item: '1/4" TRS–TRS', qty: 1, length: '1 m', route: 'Ampero Press EXP OUT (floor) → MC8 Omniport 4: about 56 cm on the existing 1 m cable (the old Hotone → NightSky EXP one); the MC8 sends it on as NightSky CC100', each: [10, 16], owned: 'maybe', run: 'ampero-mc8' },
  { group: 'Expression', item: 'none: EX-P #1 cable is hard-wired (≈ 2.1 m)', qty: 0, length: '—', route: 'EX-P #1 → MC8 Omniport 3', each: [0, 0], owned: 'included' },
  { group: 'Expression', item: 'none: EX-P #2 cable is hard-wired (≈ 2.1 m)', qty: 0, length: '—', route: 'EX-P #2 → Pitch Fork+ EXP (bends, preset 14)', each: [0, 0], owned: 'included' },
  // Power.
  { group: 'Power', item: 'Truetone DC cables from the CS11 box (2× DC26, 2× DC22, 4× DC18, 3× DC12)', qty: 11, length: '12–26"', route: 'Pooled with the XP5 box\u2019s cables (identical): see the output plan for which goes where. The second DC26 runs XP5 4 → ACS1 in the front-left corner, the NightSky\u2019s old DC22 XP5 2 → LVX. Spare after the plan: 4× DC12', each: [0, 0], owned: 'included' },
  { group: 'Power', item: 'Truetone DC cables + DCLINK from the XP5 box (3× DC18, 2× DC12, DCLINK 20")', qty: 1, length: '12–20"', route: 'DC18s to the POG3 and CS11 runs (the last one CS11 2 → MOD 2 DC thru, for the desk NightSky); DCLINK: CS11 rear 12 V → XP5 input along the rear edge, under the end bracket (≈ 16–39 cm of its 51 cm)', each: [0, 0], owned: 'included' },
  { group: 'Power', item: '5.5 × 2.1 mm DC extension (male–female)', qty: 1, length: '3 m', route: 'MOD 2 DC thru (outside) → NightSky 9 V on the synth desk, with the audio and MIDI leads. UNVERIFIED: voltage drop over DC18 + thru + 3 m, and jack reliability; check it boots and stays quiet at full desk height. Fallback: a 9 V 300 mA+ center-negative adapter, which needs another outlet (the strip is full)', each: [6, 12] },
  { group: 'Power', item: 'USB-C ↔ USB-C cable (USB 2.0 is enough)', qty: 1, length: '2 m', route: 'One Beat USB-C 1 (under the synth desk top) → KeyStep 37 mk2 (USB-C only, no DC jack). Its box includes a USB-C → USB-A cable: fine on a USB-A port if C-to-C will not power it.', each: [8, 12] },
  { group: 'Power', item: 'CS11 IEC mains cord (in the CS11 box)', qty: 1, length: '≈ 1.5–1.8 m needed', route: 'One Beat AC 1 → CS11 IEC inlet directly: its back panel faces out the rear edge beside the MOD 2, so no MOD jumper (the MOD IEC thru is spare). The strip is under the sit/stand desk top, so the run drops from desk height with slack for the travel; if the CS11\u2019s cord is shorter, any 6 ft (1.8 m) grounded IEC cord', each: [0, 0], owned: 'included' },
  // Patch bay + mounting.
  { group: 'Patch bay & mounting', item: 'RockBoard MOD 2 V2 patch bay', qty: 1, length: '160 × 60 × 33 mm', route: 'Bought and mounted: 4× TRS thru, 2× MIDI thru, USB-A thru, DC thru, IEC thru, under the rear right corner', each: [0, 0], owned: 'owned' },
  { group: 'Patch bay & mounting', item: 'Hook-and-loop (Velcro) tape', qty: 1, length: 'roll', route: 'Pedals on top of the rails; heavy-duty grade for the CS11, XP5 and MOD 2 underneath; spare strips for shimming a pedal over the telescoping joint (see mounting)', each: [0, 0], owned: 'owned' },
  { group: 'Patch bay & mounting', item: '3M Dual Lock', qty: 1, length: 'small roll', route: 'Only if your Velcro is the thin craft-store kind: for the CS11, XP5 and MOD 2 hanging under the rails', each: [8, 14], optional: true },
  { group: 'Patch bay & mounting', item: 'Velcro cable ties / zip ties', qty: 1, length: 'pack', route: 'Tie runs to the rails and clips; one around the rail and each of the CS11 and XP5 as a backup (the XP5\u2019s round a telescoping rail only)', each: [6, 10] },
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
  'Lengths assume this layout at 31" (full extension), with the RC-505 on the synth desk next to the board\u2019s rear right. Kernom jacks are on the rear panel; the HM300 and GTP7000 have side jacks; the Tensor and ACS1 are top-jacked; the LVX is rear-jacked. Before ordering, lay the pedals out and measure each run with string, routing under the rails.',
  'A solderless kit (e.g. 10 ft of cable + 10–12 pancake plugs) is often cheaper than eleven fixed patches and gives exact lengths. Plan about $90–130 for a kit.',
  'MIDI: the 5-pin chain is one longer than before because it passes through the patch bay. The Tensor takes plain 1/4" TRS–TRS from Omniport 2 (Tip Active), per the MC8 port plan.',
  'Patch bay runs, rechecked for the MOD 2 as built (rear right, inner jacks facing into the board): jack A → tuner stays 45 cm (about 35–40 cm needed); LVX → MIDI 1 stays 1 m (about 74 cm), because it crosses the board in front of the supplies. If the 60 cm ones are already bought, they will not reach.',
  'LVX in the NightSky\u2019s old front-row spot (ACS1 front-left, LVX beside it; signal ACS1 → LVX). The NightSky moved to the synth desk. Every board cable is reused. Runs worked from the layout, jack to jack along and across the board plus 10 cm under the rails or 4 cm on top: Tensor → ACS1 Y about 23 cm (the 1 m Y); ACS1 → LVX about 19 cm (the 30 cm patches); LVX → MOD B/C about 81 cm (the 1.2 m leads); POG3 → LVX MIDI about 30 cm (50 cm); LVX → MOD MIDI 1 about 74 cm (1 m); Elipse → ACS1 MIDI about 60 cm (1 m); Hotone → MC8 Omniport 4 about 56 cm (1 m). The LVX jack order is not known, so every pedal is worked from the middle of its jack edge: check the tight ones with string.',
  'Desk NightSky, new: 2× 50 cm TS NightSky L/R out → RC-505 INST 1, a 30–50 cm DIN NightSky → RC-505 MIDI IN and a 3 m 2.1 mm DC extension from the MOD 2 DC thru. The 3 m MOD B/C leads and the 3 m MIDI 1 lead now end at the NightSky instead of the RC-505.',
  'Mains: the MOD\u2019s inner IEC socket faces into the board and the CS11\u2019s inlet faces out the rear, so a jumper between them would have to wrap round the CS11\u2019s free end and across all its DC leads (about 60–80 cm, a C14-to-C13 lead). Not worth it: plug the CS11 cord in directly and leave the MOD IEC thru spare.',
  '"Maybe own": the existing board and the chain-page shopping list already cover several of these. Count what you have first.',
];

// ───────────────────────────── Patch bay ─────────────────────────────

export const PATCH_BAY = {
  pick: 'RockBoard MOD 2 V2',
  status: 'Owned',
  why: 'Small (160 × 60 × 33 mm, 420 g) and it carries everything that leaves the board: audio, 5-pin MIDI, USB, DC and IEC mains. The front plate comes off so it can mount on top or underneath. As built: under the rear right corner with the front plate on and at the rear edge, so the outer jacks face out the back and the inner jacks face into the board (heavy-duty hook-and-loop, see Mounting).',
  jacks: [
    { jack: 'TRS A', use: 'Guitar in (or the JW-06 / Spark LINK receiver plugged in directly)' },
    { jack: 'TRS B / C', use: 'LVX L / R out → NightSky L / R in on the desk → RC-505 INST 1 L/MONO / R (the RC-505 then feeds the Kali monitors)' },
    { jack: 'TRS D', use: 'Spare' },
    { jack: 'MIDI 1', use: 'MC8 DIN chain out (via POG3 → LVX) to the NightSky → RC-505 → KeyStep → Thru5 WC → three Volcas' },
    { jack: 'MIDI 2', use: 'Spare (the synth desk needs nothing from the board beyond MIDI 1)' },
    { jack: 'USB-A', use: 'MC8 Pro USB for the editor without unplugging anything (optional)' },
    { jack: 'IEC', use: 'Spare: the CS11 inlet faces out the rear edge beside the MOD, so its cord from One Beat AC 1 plugs straight in' },
    { jack: 'DC', use: 'NightSky power pass-through: CS11 output 2 on a DC18 in, a 3 m 2.1 mm extension out to the NightSky on the desk (unverified: voltage drop and jack reliability)' },
  ],
  uncertain: 'Seen from inside the board, the inner jacks run mirrored from the lettering on the plate. Before wiring, check with a cable which inner TRS jack is A (guitar) and which MIDI is 1, then label them.',
  sources: [SRC.mod2],
};

// ───────────────────────────── Mounting ─────────────────────────────

export const MOUNTING = {
  top: 'Steven\u2019s Velcro (hook-and-loop) is fine for the pedals on top of the rails: hook on the pedal, pressed onto the rails\u2019 loop.',
  under: 'Underneath it is different. The CS11 (971 g) and MOD 2 (420 g) on the fixed section and the XP5 (336 g) on the telescoping section hang upside down. The hook-and-loop grip holds; the weak point is the adhesive, under constant peel load and warmed by the supplies, which slowly creeps off.',
  asBuilt: [
    'Done (as built, positions estimated from the photo): MOD 2 in the rear right corner, front plate on and at the rear edge; CS11 lengthwise beside it along the rear rail, outputs facing the front, cradled between the rails; XP5 just past the aluminium end bracket on the telescoping section, outputs facing the front.',
    'Floor contact: one CS11 corner reaches the level of the feet, so it rests on the floor. On a hard, flat floor press down on each corner of the board in turn: it should sit on its four feet without rocking. If it rocks on the CS11, raise the feet slightly (they adjust); if it only touches, that is fine, and stepping on the board then presses the CS11 onto its tape rather than peeling it.',
    'The CS11\u2019s DIP switches face the floor: check all four are OFF now, while they are easy to see, and that the floor-contact corner is not the one with the switches.',
    'XP5 on the telescoping rails: strap it to a telescoping rail only, never across the joint to a fixed one, and take it off (DCLINK and its five leads first) before collapsing the board.',
  ],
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

/** Order of operations for the build; `done` is what Steven has finished. */
export const BUILD_ORDER: { step: string; done?: boolean }[] = [
  { step: 'Set the length: full extension, 31". It stays extended: every cable length assumes it.', done: true },
  { step: 'Mount underneath: MOD 2 rear right, CS11 lengthwise beside it (outputs forward), XP5 just past the end bracket on the telescoping section.', done: true },
  { step: 'While it is upside down: set CS11 DIP switches 1–4 OFF, add the backup straps on the CS11 and XP5 if they are not on yet, and give the adhesive its 24 h. Then, right side up on a hard floor, check it does not rock on the CS11 corner.' },
  { step: 'Plug in the DCLINK (CS11 rear 12 V → either XP5 input) and the CS11 mains cord straight into its inlet; power up with no pedals connected.' },
  { step: 'Lay out the pedals on top, back row then front row, and level the Elipse and MC8 over the joint step.' },
  { step: 'Label the DC cables ("C1"–"C11", "X1"–"X5") and run them from the output plan, then audio, then MIDI; plug each pedal in and test it before tying anything down.' },
];

export const TIPS = [
  'Set the length first (full extension, 31"), mount the supply and patch bay underneath (and let the adhesive cure for a day), then lay out the pedals: see the build order. Do not collapse the board with everything wired: every cable length assumes full extension, and the XP5 on the telescoping section has to come off first.',
  'Under the board, as built: the MOD 2 and CS11 end to end along the rear of the fixed (non-expanding) section, the right-hand one because the left side telescopes, and the XP5 just past the end bracket on the telescoping section. The DCLINK runs along the rear edge under the bracket. The CS11 outputs face the front, so the DC leads fan out forward under the board to the rail gaps.',
  'Use the four cable clips as the spine. Snap them between the rails where the two rows meet to form the mid-board channel. Run the long cables (patch bay to tuner, HM300 to Ridge, LVX to patch bay, MC8 to Tensor) through that channel under the board.',
  'Power on one side, signal on the other. Run DC cables from the supplies along the front edge of the back-row rails, and audio/MIDI along the rear edge. Where they must cross, cross at 90°.',
  'Rear-jacked Kernoms: drop their audio, MIDI and power straight down through the rail gap behind them. Nothing shows on top. The Ridge and Moho take DC18s from CS11 outputs 11 and 10 right below them; the Elipse a DC12 from the XP5 below it.',
  'The rails are Velcroed on both faces. Use Velcro cable ties around a rail to anchor each run rather than taping to the Velcro.',
  'Keep the CS11 and XP5 a few cm from the Tensor TRS MIDI and Hotone expression runs: the XP5 is now under the left half, so route those along the front of the mid-board channel, not along the rear. Short MIDI/exp cables near a switch-mode brick are the usual source of ticks.',
  'The telescoping step lands under the Elipse and the MC8 whichever way you arrange them. Level either one with an extra strip of hook tape on its lower side rather than leaving it to rock; keep the supplies off the joint entirely.',
  'Label both ends of every DC cable with its output ("C1"–"C11", "X1"–"X5"), and put a "DIP 1–4 OFF" sticker under the board.',
  'Leave a 5–10 cm service loop on the patch bay leads so the MOD can come off its tape without unplugging everything.',
  'The rubber feet adjust: raise the rear slightly if the floor pedals sit too low next to the MC8. Raising the rear also lifts the CS11 corner off the floor; lowering it presses the CS11 harder into the floor.',
];

/** The One Beat strip under the synth desk top next to the board: see power.ts STRIP_PLAN for the port plan. */
export const STRIP_MOUNTING = [
  'The strip is screwed (two keyholes, 16 mm screws max) under the FlexiSpot EN1 top at its left rear corner, nearest the board\u2019s rear-right corner and the MOD 2 patch bay, so it rides with the desk. The 5 ft cord drops to the wall outlet behind the desk: check it hangs loose at full height.',
  'From the board, only one mains lead: the CS11 IEC cord from AC 1 straight into the CS11 inlet at the rear edge (beside the MOD 2), about 1.5–1.8 m from under the desk top down to the floor behind the board with 50 cm of slack for the height travel, and a strain-relief loop tied to the rear rail 5–10 cm from the inlet.',
  'The RC-505 PSB-1U, the Volca Mix and MX28 adapters and the USB leads stay on the desk with the strip; only the CS11 lead, the Kali cords and the wall cord leave it, each with slack. None cross the board.',
  'Mains away from signal: nothing crosses the front of the board where you stand. If a mains lead has to cross audio or MIDI, cross at 90°.',
  'The oraimo is spare: do not plug it into the strip (a power strip into a power strip). Use it to charge the phone, JOYO case and the second Spark LINK set elsewhere.',
];

// ───────────────────────────── Questions & uncertain facts ─────────────────────────────

export const QUESTIONS = [
  'Does the board sit flat on its four feet on a hard floor, or rock on the CS11 corner that reaches the floor?',
  'Where exactly is the fixed section\u2019s inner end bracket (mm from the left end)? The as-built estimate is 372–392 mm; the CS11, XP5 and joint positions on the drawing hang off it.',
  'Where are the DC jacks on the Ridge, Moho, MC8 and LVX? Run lengths assume the middle of each pedal\u2019s rear edge; the tightest runs are listed on the output plan.',
  'What is the LVX\u2019s jack order along its rear panel, from the player\u2019s side? Every run to it assumes the middle; the planned cables have at least 11 cm spare either way.',
  'Where is the MOD 2 DC thru jack on the inner face, and does the NightSky boot and stay quiet on CS11 2 → DC18 → MOD DC thru → 3 m extension at full desk height?',
  'Does your board reach 31" or 31.75" at full extension, and how much flat rail is there end to end? (Measure the top of a rail.)',
  'Is the wall outlet behind the synth desk grounded? A plug-in outlet tester answers it; the CS11 needs the ground.',
];

export const UNCERTAIN = [
  'XPND under-board clearance and exact usable top length at full extension (D\u2019Addario publishes 31" on the product page and 31.75" on its Learn page; the spec diagram is an image).',
  'Under-board positions (MOD 2, CS11, XP5) and the joint at 372–392 mm: as built, estimated from one photo and the known box sizes, not measured.',
  'CS11 rear 12 V expansion jack current rating: Truetone calls it high-current but publishes no figure. The XP5 load (1320 mA) is about half of what the XP5 is rated to draw from it, and the combined 2890 mA is under the CS11\u2019s 3450.',
  'CS11 back panel: Truetone\u2019s manual puts the IEC inlet and the 12 V jack on the back, but not where along it. The DCLINK reach is worked for both ends (worst case still about 12 cm spare).',
  'DC run lengths: estimated as the distance along and across under the board plus 150 mm for plugs and rail gaps, to the middle of each pedal\u2019s rear edge. Before tying down, check the tight ones (about 5 cm spare or less) with the cable itself.',
  'Pitch Fork+ jack positions (case size is EHX\u2019s 121 × 105 × 57 mm).',
  'Audio, MIDI and expression runs to the ACS1, LVX and MC8: estimated jack to jack along and across the board, plus 100 mm under the rails or 40 mm on top. The LVX jack order is not known; it, the Tensor, POG3, Elipse, ACS1, MC8 and the Hotone use the middle of their jack edge; MOD 2 inner jacks are spaced from the right end and may be mirrored, and its DC jack position is a guess.',
  'Desk NightSky power: CS11 output 2 → DC18 → MOD 2 DC thru → 3 m 2.1 mm extension. Voltage drop over the run and the thru jack\u2019s reliability are unverified.',
  'Kernom jack positions and all cable lengths: estimates from the layout, not measured. Kernom draws: only supply recommendations are published.',
  'Volca Keys and Bass draws (no Korg figure; users report roughly 20–150 mA; the Volca Drum is 344 mA per Korg) and plug (Thomann lists the KA-350 as 4.8/1.7 mm centre-positive). The Volcas are off the board: see /power#synth.',
  'One Beat strip USB: what the shared 3.1 A limit does on overload (cut or sag) is not published.',
  'All prices: rough US street prices, Nov 2026.',
];

export { SRC as BOARD_SOURCES };
