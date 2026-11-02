/**
 * Pedalboard build plan: D'Addario XPND board, supply comparison, output plan,
 * cable shopping list and layout. Sizes are W × D × H in mm, from the maker's
 * spec page unless `uncertain`. Prices are rough US street prices, Nov 2026.
 */

export interface Source {
  label: string;
  url: string;
}

const SRC = {
  xpnd: { label: "D'Addario XPND pedalboards", url: 'https://www.daddario.com/products/xpnd-expanding-pedalboards' },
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
  pog3: { label: 'EHX POG3', url: 'https://www.ehx.com/products/pog3/' },
  pog3Review: { label: 'POG3 review (181 W × 146 D)', url: 'https://guitargearreviews.com/reviews/electro-harmonix-pog3-octaver/' },
  tensor: { label: 'Red Panda Tensor', url: 'https://www.redpandalab.com/products/tensor' },
  nightsky: { label: 'Strymon NightSky hardware specs', url: 'https://www.strymon.net/faq/what-are-the-hardware-specifications-on-nightsky/' },
  acs1: { label: 'Walrus ACS1 MKII', url: 'https://www.walrusaudio.com/products/mako-series-mkii-acs1-amp-cab-simulator' },
  mc8: { label: 'Morningstar MC8 Pro', url: 'https://www.morningstar.io/mc8-pro' },
  exp: { label: 'M-Audio EX-P (Japan spec page)', url: 'http://m-audio.jp/ex-p/' },
  ampero: { label: 'Hotone Ampero Press 25k manual', url: 'https://hotoneaudio.oss-cn-shenzhen.aliyuncs.com/prod/support/Ampero%C2%A0Press%20(25k%CE%A9%20Edition)_Manual_EN_V01_220802.1659578958506.pdf' },
  pitchfork: { label: 'EHX Pitch Fork+', url: 'https://www.ehx.com/products/pitch-fork-plus/' },
  keystep: { label: 'Arturia PSU spec sheet', url: 'https://support.arturia.com/hc/en-us/articles/4405740980242-Power-Supply-PSU-Specifications-sheet' },
  ka350: { label: 'Korg KA-350 (Thomann)', url: 'https://www.thomannmusic.com/korg_ka350_power_supply.htm' },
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
    name: 'XPND 2',
    rows: 'Two rows (four rails)',
    lengthIn: '17–31"',
    depthIn: 12.8,
    heightIn: 3.9,
    underneath: 'Fits "most standard power supplies", mounted under the non-expanding section on the pre-applied loop Velcro.',
    fits: 'Holds every pedal here at full 31" extension, with the two expression pedals on the floor in front.',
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
    'Steven has the large one: the XPND 2, two rows (four rails), 17–31" long, 12.8" (325 mm) deep.',
    'D\u2019Addario\u2019s naming: XPND 1 is the one-row board (2 rails), XPND 2 the two-row board. There is no four-row XPND.',
    'This rig needs about 1.45 m of row length with the Pitch Fork+ (plus the expression pedals); the XPND 2 gives 2 × 31" (787 mm).',
  ],
  sources: [SRC.xpnd, SRC.xpndMount, SRC.xpndReview],
};

export const XPND_FACTS = [
  'XPND 2: 17–31" long × 12.8" deep × 3.9" tall, aluminium rails, loop Velcro already on the top and the underside of every rail. Hook Velcro for the pedals is in the box.',
  'There is no dedicated supply bracket for third-party bricks. D\u2019Addario\u2019s method is Velcro on the underside of the non-expanding section. A 0.5 kg supply is fine on Velcro; use 3M Dual Lock if it creeps.',
  'D\u2019Addario\u2019s own option is the XPND Pedal Power Battery Kit / Power Bundle: a 10,000 mAh cell + "Gateway" + an 8-plug adjustable daisy chain. 9 V only, under 500 mA per pedal, 1500 mA total, and not isolated (a noise isolator is sold separately). This rig needs about 2.6 A with digital pedals: not suitable.',
  'The under-board clearance figure is only in D\u2019Addario\u2019s spec diagram (an image). Measure yours before buying any brick taller than 1" (the CIOKS units are 25.4 mm).',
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
export const BOARD = { name: 'XPND 2 at 31"', w: 787, d: 325 };

export const LAYOUT: LayoutItem[] = [
  // Back row: MIDI-controlled pedals the MC8 switches, so you never stomp on them. Signal runs right → left.
  { id: 'ridge', label: 'Ridge', gear: 'ridge', kind: 'pedal', chain: 4, x: 614, y: 8, w: 164, d: 112, h: 52, row: 'back', note: 'Jacks and power on the rear panel: pack tight, cables drop straight down between the rails.', source: SRC.kernom },
  { id: 'moho', label: 'Moho', gear: 'moho', kind: 'pedal', chain: 5, x: 445, y: 8, w: 164, d: 112, h: 52, row: 'back', source: SRC.kernom },
  { id: 'elipse', label: 'Elipse', gear: 'elipse', kind: 'pedal', chain: 6, x: 276, y: 8, w: 164, d: 112, h: 52, row: 'back', source: SRC.kernom },
  { id: 'pog3', label: 'POG3', gear: 'pog3', kind: 'pedal', chain: 7, x: 90, y: 8, w: 181, d: 146, h: 57, row: 'back', uncertain: 'EHX lists 7.125 × 5.75" without saying which is width; a review gives 181 W × 146 D. If it is 146 wide, the back row gains 35 mm.', source: SRC.pog3Review },
  { id: 'tensor', label: 'Tensor', gear: 'tensor', kind: 'pedal', chain: 8, x: 8, y: 8, w: 77, d: 121, h: 64, row: 'back', note: 'All jacks on top.', source: SRC.tensor },
  // Front row: what you touch. Stomp boxes without MIDI on the right, the MC8 in the middle.
  { id: 'nightsky', label: 'NightSky', gear: 'nightsky', kind: 'pedal', chain: 9, x: 6, y: 204, w: 178, d: 114, h: 60, row: 'front', note: 'Front-left so the Hotone on the floor reaches its EXP jack with a short cable.', source: SRC.nightsky },
  { id: 'acs1', label: 'ACS1', gear: 'acs1', kind: 'pedal', chain: 10, x: 194, y: 194, w: 74, d: 124, h: 63, row: 'front', note: 'MKII: 74 mm wide including jacks.', source: SRC.acs1 },
  { id: 'mc8', label: 'MC8 Pro', gear: 'mc8', kind: 'control', x: 278, y: 195, w: 260, d: 123, h: 52, row: 'front', note: 'Centre front: eight switches under your feet.', source: SRC.mc8 },
  { id: 'hm300', label: 'HM300', gear: 'hm300', kind: 'manual', chain: 3, x: 550, y: 195, w: 70, d: 123, h: 54, row: 'front', note: 'No MIDI, so it lives in the front row. Side jacks: in on the right, out on the left.', source: SRC.hm300 },
  { id: 'pitchfork', label: 'Pitch Fork+', gear: 'pitch-fork-plus', kind: 'manual', chain: 2, x: 632, y: 197, w: 105, d: 121, h: 57, row: 'front', note: 'No MIDI, so it lives in the front row with the stomps. After the tuner, before the HM300: pitch shifters track best on a clean signal. Only MAIN out is wired.', uncertain: 'Case size not checked against EHX: measure before fixing the layout.', source: SRC.pitchfork },
  { id: 'tuner', label: 'GTP7000', gear: 'tuner', kind: 'manual', chain: 1, x: 745, y: 227, w: 38, d: 91, h: 33, row: 'front', note: 'Right-front corner: first in line, easy to stomp and read.', uncertain: 'On-Stage gives 3.6 × 1.5 × 1.3"; placed portrait (38 wide).', source: SRC.gtp7000 },
  // Floor, just in front of the board.
  { id: 'exp-p', label: 'EX-P', gear: 'ex-p', kind: 'floor', x: 440, y: 345, w: 90, d: 210, h: 54, row: 'floor', note: 'Hard-wired 2.1 m TRS cable to MC8 Omniport 3: no cable to buy.', source: SRC.exp },
  { id: 'ampero', label: 'Ampero', gear: 'ampero-press-25k', kind: 'floor', x: 100, y: 345, w: 81, d: 162, h: 51, row: 'floor', note: 'EXP OUT → NightSky EXP.', source: SRC.ampero },
  // Under the board (dashed in the diagram).
  { id: 'dc7', label: 'DC7 v2 (under)', kind: 'under', x: 300, y: 118, w: 160, d: 88, h: 25, row: 'under', source: SRC.dc7v2 },
  { id: 'c8', label: 'CIOKS 8 (under)', kind: 'under', x: 470, y: 118, w: 120, d: 88, h: 25, row: 'under', source: SRC.c8 },
  { id: 'mod2', label: 'MOD 2 patch bay (under rear edge, jacks face back)', kind: 'under', x: 600, y: 0, w: 175, d: 60, h: 47, row: 'under', drawY: -66, note: 'Jacks face backwards.', source: SRC.mod2 },
];

export const LAYOUT_NOTES = [
  'Two rows on an XPND 2 at 31". Back row: the five MIDI pedals the MC8 switches, so you never reach over the front row to stomp them. Front row: the MC8 in the middle and the pedals you stomp yourself (tuner, Pitch Fork+, HM300).',
  'Signal path: patch bay (rear right) → tuner → Pitch Fork+ → HM300 → up to the back row → Ridge → Moho → Elipse → POG3 → Tensor → down to NightSky → ACS1 → patch bay → RC-505.',
  'It is full. Back row: 750 mm of pedals on 787 mm. Front row: 725 mm. The two expression pedals (210 and 162 mm deep) do not fit as well, so they sit on the floor along the front edge. That is the natural place for them anyway. An optional third (for Pitch Fork+ bends) would go on the floor in front of the Pitch Fork+.',
  'Rows are spaced so there is at least a 40 mm gap mid-board for the cable channel, and the deepest back pedal (POG3, 146) plus the deepest front pedal (ACS1, 124) still clears 325 mm.',
  'Do not set a pedal across the step where the telescoping section joins the fixed one. Check where that step falls at 31" on your board and nudge the layout so it lands in a gap between pedals.',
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
  pick?: 'overall' | 'value' | 'runner-up';
  sources: Source[];
}

export const SUPPLIES: SupplyOption[] = [
  {
    id: 'cioks-spb',
    name: 'CIOKS DC7 v2 + CIOKS 8 Expander (Superpower Bundle)',
    outputs: '15 (7 + 8)',
    highCurrent: 'All 15: 660 mA at 9 V each',
    isolation: 'All isolated',
    usb: 'USB-C 5 V / 3 A (15 W) on the DC7 v2',
    variable: 'Every outlet 9 / 12 / 15 / 18 V (switch per outlet)',
    polarity: '2× red centre-positive 5.5/2.1 Flex included; CIOKS sells a Volca cable (type 8)',
    size: 'DC7 160 × 88 × 25.4; CIOKS 8 120 × 88 × 25.4',
    underXpnd: 'Yes under XPND 2; the DC7 is on D\u2019Addario\u2019s confirmed list for XPND 1 too',
    price: '≈ $446 (DC7 v2 bundle); older DC7 v1 bundle $379–459',
    verdict: 'Ticks all three asks: more outputs, USB, centre-positive. Every outlet is high current, so no more juggling 250 mA outputs.',
    ok: true,
    pick: 'overall',
    sources: [SRC.dc7v2, SRC.dc7v2Manual, SRC.c8, SRC.spb, SRC.spbV2, SRC.xpndMount],
  },
  {
    id: 'cs11-xp5',
    name: 'Keep the CS11 + Truetone XP5',
    outputs: '16 (11 + 5)',
    highCurrent: '9 at 500 mA (CS11 1, 2, 10, 11 + all five XP5), five at 250 mA',
    isolation: 'All isolated',
    usb: 'None',
    variable: 'CS11: 3–4 → 18 V, 5–6 → 12 V; XP5 9 V only',
    polarity: 'CYR reverse-polarity 2.1 mm plug already in the CS11 box (wrong size for the Volca\u2019s 1.7 mm pin)',
    size: 'CS11 205 × 86 × 50; XP5 88 × 88 × 30',
    underXpnd: 'XPND 2 likely (50 mm tall: measure). Not XPND 1.',
    price: '$109.99 (XP5 only)',
    verdict: 'Cheapest. Moves the Kernoms onto 500 mA outputs. No USB, and the 12 V rear jack must only feed the XP5. XP5 pedals share a 2500 mA limit of their own.',
    ok: true,
    pick: 'value',
    sources: [SRC.cs11, SRC.xp5, SRC.xp5Manual],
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
    verdict: 'Best value with USB. But 12 outputs is exactly the board + Pitch Fork+ + Volca, with no spare.',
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
  overall: 'cioks-spb',
  value: 'cs11-xp5',
  why: [
    'The CIOKS DC7 v2 + 8 bundle is the only option that does all three things asked for. It has 15 isolated outputs. Its USB-C port (5 V / 3 A) runs the KeyStep 37 and charges the wireless receivers. And it handles centre-positive gear, with red centre-positive Flex cables in the box and a CIOKS cable made for the Volca.',
    'Every outlet gives 660 mA at 9 V. The Kernoms\u2019 300 mA recommendation, the MC8 Pro\u2019s 500–600 mA and the 300 mA digital pedals all fit any outlet, so the CS11\u2019s "Ridge/Moho on 250 mA" warning goes away.',
    'At 1" (25.4 mm) tall it fits under the XPND 2 (D\u2019Addario even confirms the DC7 under the lower XPND 1).',
    'Planned load is about 2.6 A at 9 V on the board, using supply ratings (real draw is lower). That is roughly 62% of the bundle\u2019s 48 W budget with the KeyStep on USB.',
    'Best value: keep the CS11 and add an XP5 ($110). It gives 16 outputs and moves the Kernoms to 500 mA. You give up USB (the KeyStep stays on a phone charger) and need a 1.7 mm centre-positive adapter for the Volca.',
  ],
  cautions: [
    'Every CIOKS outlet has its own voltage switch. Set all of them to 9 V before plugging anything in: the NightSky and Ridge are 9 V maximum.',
    'The DC7 v2\u2019s 48 W budget counts USB and outlet power × 1.14 plus the AUX (expander) power. Charging the JOYO case at 2 A while playing adds about 11 W and takes it to about 90%. Charge the receivers between sets.',
    'The retired CS11 can go to the bass rig (second GTP7000 + Fig Fumb) instead of a new supply there.',
  ],
};

// ───────────────────────────── Output plan ─────────────────────────────

export interface OutletPlan {
  unit: 'DC7 v2' | 'CIOKS 8' | 'USB-C';
  n: number | null;
  device: string;
  gear?: string;
  volts: string;
  /** mA used for the budget, at the outlet voltage. */
  mA: number;
  cable: string;
  basis: string;
  optional?: boolean;
  uncertain?: boolean;
}

export const OUTLET_RATING = { '9V': 660, '12V': 500, usb: 3000 };

export const OUTLETS: OutletPlan[] = [
  { unit: 'DC7 v2', n: 1, device: 'Morningstar MC8 Pro', gear: 'mc8', volts: '9 V', mA: 600, cable: 'Flex type 1 (black, 5.5/2.1 centre −), 50 cm', basis: '500 mA min, 600 mA with relay ports (Morningstar)' },
  { unit: 'DC7 v2', n: 2, device: 'Strymon NightSky', gear: 'nightsky', volts: '9 V', mA: 300, cable: 'Flex type 1, 50 cm', basis: '300 mA minimum; 9 V max' },
  { unit: 'DC7 v2', n: 3, device: 'Walrus ACS1 MKII', gear: 'acs1', volts: '9 V', mA: 300, cable: 'Flex type 1, 50 cm', basis: '300 mA minimum, isolated' },
  { unit: 'DC7 v2', n: 4, device: 'EHX POG3', gear: 'pog3', volts: '9 V', mA: 300, cable: 'Flex type 1, 30 cm', basis: '300 mA draw (EHX)' },
  { unit: 'DC7 v2', n: 5, device: 'Red Panda Tensor', gear: 'tensor', volts: '9 V', mA: 250, cable: 'Flex type 1, 50 cm', basis: '220 mA draw; 250 mA on the panel' },
  { unit: 'DC7 v2', n: 6, device: 'Korg Volca Keys (off board, optional)', gear: 'volca-keys', volts: '9 V', mA: 100, cable: 'Flex type 8 (purple, 4.75/1.7 centre +, 50 cm)', basis: 'No published draw; ~100 mA reported by users', optional: true, uncertain: true },
  { unit: 'DC7 v2', n: 7, device: 'spare', volts: '9 V', mA: 0, cable: '—', basis: 'Room for one more pedal. Not the Echo Master: it lives on the mic stand with its own supply.' },
  { unit: 'CIOKS 8', n: 1, device: 'Kernom Ridge', gear: 'ridge', volts: '9 V', mA: 300, cable: 'Flex type 1, 30 cm', basis: '250 mA min / 300 mA recommended; 9 V max' },
  { unit: 'CIOKS 8', n: 2, device: 'Kernom Moho', gear: 'moho', volts: '9 V', mA: 300, cable: 'Flex type 1, 30 cm', basis: '250 mA min / 300 mA recommended' },
  { unit: 'CIOKS 8', n: 3, device: 'Kernom Elipse', gear: 'elipse', volts: '9 V', mA: 200, cable: 'Flex type 1, 30 cm', basis: '150 mA min / 200 mA recommended' },
  { unit: 'CIOKS 8', n: 4, device: 'Behringer HM300', gear: 'hm300', volts: '9 V', mA: 30, cable: 'Flex type 1, 30 cm', basis: '30 mA (Behringer). Take the battery out.' },
  { unit: 'CIOKS 8', n: 5, device: 'On-Stage GTP7000', gear: 'tuner', volts: '9 V', mA: 20, cable: 'Flex type 1, 50 cm', basis: '20 mA (On-Stage)' },
  { unit: 'CIOKS 8', n: 6, device: 'EHX Pitch Fork+', gear: 'pitch-fork-plus', volts: '9 V', mA: 120, cable: 'Flex type 1, 30 cm', basis: 'Needs at least 120 mA at 9 V (EHX manual): 540 mA spare on a 660 mA outlet. The outlet reserved for it.' },
  { unit: 'CIOKS 8', n: 7, device: 'Arturia KeyStep 37 DC option (off board)', gear: 'keystep37', volts: '12 V', mA: 0, cable: 'Flex type 2 (red, 5.5/2.1 centre +) + extension', basis: 'Only if USB is not used. Arturia asks for a 12 V 1.5 A adapter; a 12 V outlet gives 500 mA. Untested: use USB.', optional: true, uncertain: true },
  { unit: 'CIOKS 8', n: 8, device: 'spare', volts: '9 V', mA: 0, cable: '—', basis: 'Room for one more pedal' },
  { unit: 'USB-C', n: null, device: 'Arturia KeyStep 37 (off board)', gear: 'keystep37', volts: '5 V', mA: 500, cable: 'USB-C → USB-B, 2 m', basis: 'Runs on USB bus power (Arturia); 500 mA is the USB 2.0 port maximum, real draw is likely lower', uncertain: true },
  { unit: 'USB-C', n: null, device: 'JOYO JW-06 case / Spark LINK (charging, between sets)', gear: 'joyo-jw06', volts: '5 V', mA: 2000, cable: 'Their own USB cables', basis: 'JW-06 case wants 5 V 2 A; Spark LINK 5 V 1 A', optional: true },
];

/** DC7 v2 budget: (USB W + DC7 outlets W) × 1.14 + AUX W ≤ 48 W. The CIOKS 8 is fed from the AUX. */
export function powerBudget(opts: { includeOptional?: boolean; expanderEfficiency?: number } = {}) {
  const { includeOptional = true, expanderEfficiency = 0.85 } = opts;
  const rows = OUTLETS.filter((o) => includeOptional || !o.optional);
  const watts = (o: OutletPlan) => (parseFloat(o.volts) * o.mA) / 1000;
  const sum = (unit: OutletPlan['unit']) => rows.filter((o) => o.unit === unit).reduce((s, o) => s + watts(o), 0);
  const dc7W = sum('DC7 v2');
  const usbW = sum('USB-C');
  const c8W = sum('CIOKS 8');
  const auxW = c8W / expanderEfficiency;
  const total = (dc7W + usbW) * 1.14 + auxW;
  const boardMA = rows.filter((o) => o.unit !== 'USB-C' && o.volts === '9 V' && !o.device.includes('off board')).reduce((s, o) => s + o.mA, 0);
  return { dc7W, usbW, c8W, auxW, total, limit: 48, boardMA };
}

export const VALUE_PLAN = [
  { out: 'CS11 1 (500)', device: 'MC8 Pro' },
  { out: 'CS11 2 (500)', device: 'NightSky' },
  { out: 'CS11 10 (500)', device: 'ACS1' },
  { out: 'CS11 11 (500)', device: 'POG3' },
  { out: 'CS11 5 (250, DIP off)', device: 'Tensor' },
  { out: 'CS11 7 (250)', device: 'Elipse' },
  { out: 'CS11 3 (100, DIP off)', device: 'HM300' },
  { out: 'CS11 4 (100, DIP off)', device: 'GTP7000' },
  { out: 'CS11 6 (250, DIP off)', device: 'Pitch Fork+ (120 mA)' },
  { out: 'CS11 8, 9', device: 'spare / spare' },
  { out: 'XP5 1–2 (500)', device: 'Ridge, Moho (finally on 500 mA outputs)' },
  { out: 'XP5 3 (500)', device: 'spare' },
  { out: 'XP5 4 (500)', device: 'Volca Keys: needs a 2.1 mm → 1.7 mm centre-positive adapter (the CYR is 2.1 mm only)' },
  { out: 'XP5 5', device: 'spare' },
  { out: 'USB', device: 'None: the KeyStep stays on a phone charger' },
];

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
  { group: 'Audio (off board)', item: 'Instrument cable TS', qty: 2, length: '3 m (10 ft)', route: 'MOD B/C → RC-505 INST 1 L/MONO + R', each: [15, 25], owned: 'maybe' },
  // MIDI.
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 2, length: '30 cm', route: 'MC8 MIDI Out → POG3 In; POG3 Thru → NightSky In', each: [6, 10], owned: 'maybe' },
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 1, length: '60 cm', route: 'NightSky Through → MOD MIDI 1 (inside)', each: [7, 10] },
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 1, length: '3 m', route: 'MOD MIDI 1 (outside) → RC-505 MIDI IN', each: [8, 14], owned: 'maybe' },
  { group: 'MIDI', item: '5-pin DIN MIDI', qty: 2, length: '1 m', route: 'RC-505 MIDI OUT → KeyStep 37 IN; KeyStep OUT → Volca Keys IN', each: [6, 10], owned: 'maybe' },
  { group: 'MIDI', item: '1/4" TRS (M) → 3.5 mm TRS (M), straight-wired', qty: 1, length: '60 cm', route: 'MC8 Omniport 1 (Type A) → Ridge MIDI In', each: [8, 14], owned: 'maybe' },
  { group: 'MIDI', item: '3.5 mm TRS–TRS MIDI (Type A to Type A)', qty: 2, length: '20 cm', route: 'Ridge Thru → Moho In; Moho Thru → Elipse In', each: [6, 10], owned: 'maybe' },
  { group: 'MIDI', item: '3.5 mm TRS–TRS MIDI (Type A to Type A)', qty: 1, length: '45 cm', route: 'Elipse Thru → ACS1 MIDI In (back row to front row)', each: [7, 11], owned: 'maybe' },
  { group: 'MIDI', item: '1/4" TRS–TRS', qty: 1, length: '60 cm', route: 'MC8 Omniport 2 (Tip Active) → Tensor CTRL', each: [8, 14], owned: 'maybe' },
  // Expression.
  { group: 'Expression', item: '1/4" TRS–TRS', qty: 1, length: '1–1.5 m', route: 'Ampero Press EXP OUT (floor) → NightSky EXP', each: [10, 16], owned: 'maybe' },
  { group: 'Expression', item: 'none: EX-P cable is hard-wired (≈ 2.1 m)', qty: 0, length: '—', route: 'EX-P → MC8 Omniport 3', each: [0, 0], owned: 'included' },
  { group: 'Expression', item: 'Optional: second 10k expression pedal (e.g. M-Audio EX-P, hard-wired cable)', qty: 1, length: '—', route: 'Floor → Pitch Fork+ EXP, for bends (preset 15). The MC8 cannot reach the Pitch Fork+.', each: [30, 45], future: true },
  // Power.
  { group: 'Power', item: 'CIOKS Flex type 1 (black, centre −), 30/50 cm', qty: 11, length: '30–50 cm', route: 'One per pedal (see output plan)', each: [0, 0], owned: 'included' },
  { group: 'Power', item: 'CIOKS Flex type 1, 80 cm (1080)', qty: 2, length: '80 cm', route: 'Only if the boxed lengths do not reach the tuner/NightSky corners', each: [4, 7] },
  { group: 'Power', item: 'CIOKS Flex type 8 (8050, Volca)', qty: 1, length: '50 cm', route: 'DC7 outlet 6 → Volca Keys (only reaches if the Volca sits at the board edge)', each: [4, 8] },
  { group: 'Power', item: 'USB-C → USB-B cable', qty: 1, length: '2 m', route: 'DC7 USB-C → KeyStep 37', each: [8, 12] },
  { group: 'Power', item: 'Short IEC lead (inlet type to match the DC7)', qty: 1, length: '30 cm', route: 'MOD IEC thru (inside) → DC7 mains inlet', each: [6, 10] },
  // Patch bay + mounting.
  { group: 'Patch bay & mounting', item: 'RockBoard MOD 2 V2 patch bay', qty: 1, length: '160 × 60 × 33 mm', route: '4× TRS thru, 2× MIDI thru, USB-A thru, DC thru, IEC thru: under the rear edge', each: [65, 75] },
  { group: 'Patch bay & mounting', item: '3M Dual Lock or heavy hook tape', qty: 1, length: 'pack', route: 'DC7, CIOKS 8 and MOD 2 under the rails', each: [12, 18] },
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
  'Lengths assume this layout at 31". Kernom jacks are on the rear panel; the HM300 and GTP7000 have side jacks; the Tensor, NightSky and ACS1 are top-jacked. Before ordering, lay the pedals out and measure each run with string, routing under the rails.',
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
    { jack: 'TRS D', use: 'Spare (e.g. a second exp)' },
    { jack: 'MIDI 1', use: 'MC8 DIN chain out to the RC-505 → KeyStep → Volca' },
    { jack: 'MIDI 2', use: 'Spare' },
    { jack: 'USB-A', use: 'MC8 Pro USB for the editor without unplugging anything (optional)' },
    { jack: 'IEC', use: 'Mains in → DC7 v2' },
    { jack: 'DC', use: 'Spare' },
  ],
  uncertain: 'The MOD front plate is 48 mm tall and the XPND 2 is 99 mm at the rear: check it clears the floor under the rear rail on your board.',
  sources: [SRC.mod2, SRC.mod2Price],
};

// ───────────────────────────── Tips ─────────────────────────────

export const TIPS = [
  'Set the length first (31"), mount the supply and patch bay underneath, then lay out the pedals. Do not collapse the board with everything wired: every cable length assumes 31".',
  'Put the DC7 and CIOKS 8 under the fixed (non-expanding) section, as D\u2019Addario says. Then the telescoping rails do not drag across them.',
  'Use the four cable clips as the spine. Snap them between the rails where the two rows meet to form the mid-board channel. Run the long cables (patch bay to tuner, HM300 to Ridge, ACS1 to patch bay, MC8 to Tensor) through that channel under the board.',
  'Power on one side, signal on the other. Run DC cables from the supplies along the front edge of the back-row rails, and audio/MIDI along the rear edge. Where they must cross, cross at 90°.',
  'Rear-jacked Kernoms: drop their audio, MIDI and power straight down through the rail gap behind them. Nothing shows on top.',
  'The rails are Velcroed on both faces. Use Velcro cable ties around a rail to anchor each run rather than taping to the Velcro.',
  'Keep the DC7 and CIOKS 8 at least a few cm from the Tensor/NightSky TRS MIDI and expression runs. The CIOKS units are switch-mode; they are quiet, but short MIDI/exp cables near a brick are the usual source of ticks.',
  'Avoid the telescoping step: keep pedals and the supply off the joint between the sections.',
  'Label both ends of every DC cable with its outlet number, and note the voltage switch positions on a sticker under the board.',
  'Leave a 5–10 cm service loop on the patch bay leads so the MOD can be unscrewed without unplugging everything.',
  'The rubber feet adjust: raise the rear slightly if the floor pedals sit too low next to the MC8.',
];

// ───────────────────────────── Questions & uncertain facts ─────────────────────────────

export const QUESTIONS = [
  'How much clearance is there under your XPND 2\u2019s fixed section (floor to rail underside)? The CIOKS units need about 26 mm; the CS11 needs 50 mm.',
  'Which end of the board telescopes? The supply goes under the fixed end.',
  'Is the POG3 181 mm wide (landscape) or 146 mm wide? It decides whether the back row has spare room.',
  'Volca Keys on the board supply (Flex type 8, 50 cm reach) or keep it on batteries / a KA-350?',
  'Pitch Fork+ bends: buy a second expression pedal for its EXP jack, or use the momentary dive preset only?',
];

export const UNCERTAIN = [
  'XPND under-board clearance and exact usable top length at 31" (D\u2019Addario only publishes overall size; the diagram is an image).',
  'POG3 orientation (181 × 146 mm, which way round).',
  'Pitch Fork+ case size and jack positions (about 105 × 121 mm used in the layout).',
  'Kernom jack positions and all cable lengths: estimates from the layout, not measured.',
  'Volca Keys draw (no Korg figure; users report about 100 mA) and plug (CIOKS says 4.75/1.7 mm centre-positive; Thomann lists the KA-350 as 4.8/1.7).',
  'KeyStep 37 from a 12 V / 500 mA outlet: Arturia asks for a 1.5 A adapter. USB bus power is the safe route.',
  'Whether the DC7 v2 USB-C port is isolated from the DC outlets: not stated. If the KeyStep adds hum through its MIDI/USB, power it from a phone charger instead.',
  'All prices: rough US street prices, Nov 2026. The DC7 v2 bundle price is from one retailer (zZounds); the older DC7 bundle ranges $379–459.',
];

export { SRC as BOARD_SOURCES };
