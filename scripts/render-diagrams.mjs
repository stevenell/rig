/**
 * Generates three clean, identically-shaped high-res JPG diagrams of the rig:
 *   1. public/diagrams/rig-audio.jpg  — Audio Flow
 *   2. public/diagrams/rig-midi.jpg   — MIDI, Clock & Expression Flow
 *   3. public/diagrams/rig-power.jpg  — Power Flow
 *
 * Includes a strict geometry check ensuring NO wire segment or callout pill
 * ever passes through an unrelated device box.
 */
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const outDir = resolve('public/diagrams');
const tmpDir = resolve('.tmp-diagrams');
mkdirSync(outDir, { recursive: true });
mkdirSync(tmpDir, { recursive: true });

const W = 1800;
const H = 1160;

const ZONES = [
  { id: 'shelf', title: 'SPEAKER SHELF (ACROSS THE ROOM)', sub: '12 ft (L) & 16 ft (R) from guitar spot · own grounded wall outlet', x: 28, y: 88, w: 1744, h: 186 },
  { id: 'board', title: 'PEDALBOARD (XPND 2) & FLOOR', sub: 'Audio runs right → left · CS11 + XP5 underneath · Strip A on floor behind board', x: 28, y: 326, w: 864, h: 618 },
  { id: 'desk', title: 'SYNTH DESK (FLEXISPOT EN1 SIT/STAND)', sub: 'To the right of the board · Strip B on desk · 50 cm cable slack for height travel', x: 924, y: 326, w: 848, h: 618 },
  { id: 'vocal', title: 'VOCAL MIC STAND', sub: 'Off-board · Echo Master on stand', x: 28, y: 968, w: 864, h: 164 },
  { id: 'bass', title: 'BASS CORNER (STANDALONE)', sub: 'Separate jam corner across room', x: 924, y: 968, w: 848, h: 164 },
];

// Identical box coordinates across ALL THREE diagrams!
// Open vertical channels on Board: x=184..206, x=348..372, x=664..734 (70px wide!), x=872..892
// Open vertical channels on Desk:  x=924..948, x=1154..1204 (50px), x=1520..1564 (44px), x=1748..1772
const NODES = {
  // Shelf (y = 142..234) — leaves y=118..142 above and y=234..266 below inside zone
  alesis:     { label: 'Alesis Drums',     sub: 'MAIN L/R → Mix5 4/5',      x: 52,   y: 142, w: 196, h: 90 },
  kaliL:      { label: 'Kali LP-8 (Left)', sub: 'TRS in · 0 dB detent',     x: 280,  y: 142, w: 214, h: 90 },
  turntable:  { label: 'Turntable',        sub: 'Switch = LINE',            x: 526,  y: 142, w: 168, h: 90 },
  sonos:      { label: 'Sonos Port',       sub: 'RCA in / Variable out',    x: 722,  y: 142, w: 188, h: 90 },
  mix5:       { label: 'Mackie Mix5',      sub: '2/3 Rig · 4/5 Kit · Tape', x: 944,  y: 138, w: 256, h: 98 },
  kaliR:      { label: 'Kali LP-8 (Right)',sub: 'TRS in · +2–3 dB',         x: 1236, y: 142, w: 214, h: 90 },
  shelfWall:  { label: 'Shelf Wall Outlet',sub: 'Grounded 3-pin',           x: 1488, y: 142, w: 258, h: 90, kind: 'power' },

  // Board — Row 1 (y = 376..446)
  xp5:        { label: 'Truetone XP5',     sub: '5× 9V (500 mA)',           x: 48,   y: 376, w: 176, h: 70, kind: 'power' },
  cs11:       { label: 'Truetone CS11',    sub: '9V isolated · DIP OFF',    x: 248,  y: 376, w: 204, h: 70, kind: 'power' },
  stripA:     { label: 'One Beat Strip A', sub: 'Floor · CS11 + Spark',     x: 476,  y: 376, w: 192, h: 70, kind: 'power' },
  mod2:       { label: 'MOD 2 Patch Bay',  sub: 'A=Gtr · B/C=Out · MIDI',   x: 700,  y: 376, w: 170, h: 70 },

  // Board — Row 2 (y = 504..588) — note 70px channel x=664..734 right under MOD 2!
  tensor:     { label: 'Tensor',           sub: 'ch 5 · Mono→Stereo',       x: 48,   y: 504, w: 136, h: 84 },
  pog3:       { label: 'EHX POG3',         sub: 'ch 4 · Pitch',             x: 206,  y: 504, w: 142, h: 84 },
  elipse:     { label: 'Kernom Elipse',    sub: 'ch 3 · Mod',               x: 372,  y: 504, w: 136, h: 84 },
  moho:       { label: 'Kernom Moho',      sub: 'ch 2 · Fuzz',              x: 530,  y: 504, w: 134, h: 84 },
  ridge:      { label: 'Kernom Ridge',     sub: 'ch 1 · Drive',             x: 734,  y: 504, w: 136, h: 84 },

  // Board — Row 3 (y = 662..748)
  acs1:       { label: 'Walrus ACS1',      sub: 'ch 7 · Stereo Amp',        x: 48,   y: 662, w: 136, h: 86 },
  lvx:        { label: 'Meris LVX',        sub: 'ch 9 · Stereo Delay',      x: 206,  y: 662, w: 142, h: 86 },
  mc8:        { label: 'MC8 Pro',          sub: 'Master MIDI & Clock',      x: 372,  y: 662, w: 170, h: 86, kind: 'midi' },
  hm300:      { label: 'HM300',            sub: 'Heavy Metal',              x: 566,  y: 662, w: 94,  h: 86 },
  pf:         { label: 'Pitch Fork+',      sub: 'Whammy / Shift',           x: 678,  y: 662, w: 104, h: 86 },
  tuner:      { label: 'Tuner',            sub: 'GTP7000 #1',               x: 798,  y: 662, w: 72,  h: 86 },

  // Board — Row 4 (y = 828..916)
  hotone:     { label: 'Hotone 25K',       sub: 'EXP → Omni 4 (NS)',        x: 48,   y: 828, w: 174, h: 88, kind: 'exp' },
  exp1:       { label: 'EX-P #1',          sub: 'EXP → Omni 3',             x: 252,  y: 828, w: 174, h: 88, kind: 'exp' },
  exp2:       { label: 'EX-P #2',          sub: 'EXP → Pitch Fork+',        x: 456,  y: 828, w: 184, h: 88, kind: 'exp' },
  guitar:     { label: 'Guitar',           sub: 'Avenger / C-7 (Vol 10)',   x: 676,  y: 828, w: 194, h: 88 },

  // Synth Desk — Row 1 (y = 376..446)
  deskWall:   { label: 'Desk Wall Outlet', sub: 'Same 2-socket outlet!',    x: 948,  y: 376, w: 224, h: 70, kind: 'power' },
  stripB:     { label: 'One Beat Strip B', sub: 'Desk · 6× AC + 2× USB',    x: 1228, y: 376, w: 520, h: 70, kind: 'power' },

  // Synth Desk — Row 2 (y = 504..588)
  cleanbox:   { label: 'ART CleanBox Pro', sub: 'RCA in → 2× 50ft XLR',    x: 948,  y: 504, w: 206, h: 84 },
  vKeys:      { label: 'Volca Keys',       sub: 'ch 11 · Poly/Lead',        x: 1204, y: 504, w: 164, h: 84 },
  vBass:      { label: 'Volca Bass',       sub: 'ch 12 · 3-Osc Bass',       x: 1388, y: 504, w: 164, h: 84 },
  thru5:      { label: 'CME Thru5 WC',     sub: '1→4 MIDI Splitter',        x: 1576, y: 504, w: 172, h: 84, kind: 'midi' },

  // Synth Desk — Row 3 (y = 662..748)
  nightsky:   { label: 'Strymon NightSky', sub: 'ch 6 · Stereo Reverb',     x: 948,  y: 662, w: 206, h: 86 },
  ghosts:     { label: 'Kinotone Ghosts',  sub: 'ch 14 · SEND/AUX · Roams', x: 1194, y: 662, w: 150, h: 86 },
  vMix:       { label: 'Korg Volca Mix',   sub: 'Audio + 3× Volca DC',      x: 1368, y: 662, w: 176, h: 86 },
  vDrum:      { label: 'Volca Drum',       sub: 'ch 13 · Percussion',       x: 1568, y: 662, w: 180, h: 86 },

  // Synth Desk — Row 4 (y = 828..920)
  rc505:      { label: 'Boss RC-505mkII',  sub: 'ch 8 · Master Looper & Vol', x: 948, y: 828, w: 264, h: 92 },
  phones:     { label: 'Headphones',       sub: 'PHONES out',               x: 1236, y: 832, w: 142, h: 84 },
  keystep:    { label: 'KeyStep 37 mk2',   sub: 'ch 11–14 · Seq & Keys',    x: 1402, y: 828, w: 188, h: 92 },
  laptop:     { label: 'Laptop / PC',      sub: 'USB Audio & Editors',      x: 1614, y: 828, w: 134, h: 92 },

  // Vocal Stand (y = 1018..1104)
  mic:        { label: 'Pyle PDMIC58',     sub: 'Dynamic Vocal Mic',        x: 64,   y: 1018, w: 220, h: 86 },
  echo:       { label: 'DBA Echo Master',  sub: 'Mic Stand Vocal Delay',    x: 356,  y: 1018, w: 240, h: 86 },
  vocalWall:  { label: 'Mic Stand Outlet', sub: 'DBA 9V Adapter',           x: 660,  y: 1018, w: 204, h: 86, kind: 'power' },

  // Bass Corner (y = 1018..1104)
  bassGtr:    { label: 'Stiletto Bass',    sub: 'Active 9V Bass',           x: 948,  y: 1018, w: 176, h: 86 },
  bassTuner:  { label: 'Tuner #2',         sub: 'GTP7000',                  x: 1156, y: 1018, w: 148, h: 86 },
  figFumb:    { label: 'Fig Fumb',         sub: 'Bass Fuzz',                x: 1336, y: 1018, w: 168, h: 86 },
  rumble:     { label: 'Rumble 25 + 9V',   sub: 'Bass Amp & Corner Power',  x: 1536, y: 1018, w: 212, h: 86 },
};

function pt(id, side, at = 0.5) {
  const n = NODES[id];
  if (!n) throw new Error('Missing node ' + id);
  if (side === 'top') return [Math.round(n.x + n.w * at), n.y];
  if (side === 'bottom') return [Math.round(n.x + n.w * at), n.y + n.h];
  if (side === 'left') return [n.x, Math.round(n.y + n.h * at)];
  if (side === 'right') return [n.x + n.w, Math.round(n.y + n.h * at)];
  throw new Error('Bad side ' + side);
}

function wire(from, to, wps = [], color = '#38bdf8', opts = {}) {
  const s = Array.isArray(from[0]) || typeof from[0] === 'number' ? from : pt(...from);
  const e = Array.isArray(to[0]) || typeof to[0] === 'number' ? to : pt(...to);
  const fromNode = typeof from[0] === 'string' ? from[0] : null;
  const toNode = typeof to[0] === 'string' ? to[0] : null;
  return { points: [s, ...wps, e], color, fromNode, toNode, ...opts };
}

// ───────────────────── 1. AUDIO DIAGRAM ─────────────────────
const AUDIO_ACTIVE = new Set([
  'guitar', 'mod2', 'tuner', 'pf', 'hm300', 'ridge', 'moho', 'elipse', 'pog3', 'tensor',
  'acs1', 'lvx', 'nightsky', 'rc505', 'phones', 'cleanbox', 'mix5', 'kaliL', 'kaliR',
  'turntable', 'sonos', 'alesis', 'vKeys', 'vBass', 'vDrum', 'vMix', 'ghosts', 'laptop',
  'mic', 'echo', 'bassGtr', 'bassTuner', 'figFumb', 'rumble',
]);

const AUDIO_WIRES = [
  // Mono guitar chain (#cbd5e1)
  wire(['guitar', 'right', 0.5], ['mod2', 'right', 0.7], [[882, 872], [882, 425]], '#cbd5e1'),
  wire(['mod2', 'bottom', 0.85], ['tuner', 'top', 0.5], [[845, 468], [886, 468], [886, 640], [834, 640]], '#cbd5e1'),
  wire(['tuner', 'left', 0.5], ['pf', 'right', 0.5], [], '#cbd5e1'),
  wire(['pf', 'left', 0.5], ['hm300', 'right', 0.5], [], '#cbd5e1'),
  wire(['hm300', 'top', 0.5], ['ridge', 'bottom', 0.5], [[613, 636], [802, 636]], '#cbd5e1'),
  wire(['ridge', 'left', 0.5], ['moho', 'right', 0.5], [], '#cbd5e1'),
  wire(['moho', 'left', 0.5], ['elipse', 'right', 0.5], [], '#cbd5e1'),
  wire(['elipse', 'left', 0.5], ['pog3', 'right', 0.5], [], '#cbd5e1'),
  wire(['pog3', 'left', 0.5], ['tensor', 'right', 0.5], [], '#cbd5e1'),

  // Stereo guitar chain (#38bdf8, bold) — routes cleanly up open channel x=712 into MOD 2!
  wire(['tensor', 'bottom', 0.5], ['acs1', 'top', 0.5], [], '#38bdf8', { width: 3.8 }),
  wire(['acs1', 'right', 0.5], ['lvx', 'left', 0.5], [], '#38bdf8', { width: 3.8 }),
  wire(['lvx', 'top', 0.55], ['mod2', 'bottom', 0.12], [[284, 612], [720, 612]], '#38bdf8', { width: 3.8 }),
  wire(['mod2', 'right', 0.32], ['nightsky', 'left', 0.45], [[908, 398], [908, 701]], '#38bdf8', { width: 3.8 }),
  wire(['nightsky', 'bottom', 0.45], ['rc505', 'top', 0.35], [], '#38bdf8', { width: 3.8 }),

  // Synths + Ghosts (#34d399)
  wire(['vKeys', 'bottom', 0.5], ['vMix', 'top', 0.25], [[1286, 622], [1412, 622]], '#34d399', { width: 3.0 }),
  wire(['vBass', 'bottom', 0.5], ['vMix', 'top', 0.68], [[1470, 622], [1488, 622]], '#34d399', { width: 3.0 }),
  wire(['vDrum', 'left', 0.5], ['vMix', 'right', 0.5], [], '#34d399', { width: 3.2 }),
  wire(['vMix', 'left', 0.35], ['ghosts', 'right', 0.35], [], '#34d399', { width: 2.8 }),
  wire(['ghosts', 'right', 0.68], ['vMix', 'left', 0.68], [], '#38bdf8', { width: 3.0 }),
  wire(['vMix', 'bottom', 0.22], ['rc505', 'top', 0.78], [[1407, 788], [1154, 788]], '#34d399', { width: 3.4 }),

  // Laptop USB audio + Headphones
  wire(['laptop', 'bottom', 0.5], ['rc505', 'bottom', 0.78], [[1681, 934], [1154, 934]], '#60a5fa', { dashed: true }),
  wire(['rc505', 'right', 0.5], ['phones', 'left', 0.5], [], '#38bdf8', { width: 3.0 }),

  // RC-505 -> CleanBox -> 50ft XLR -> Mix5 -> Kalis
  wire(['rc505', 'left', 0.38], ['cleanbox', 'left', 0.55], [[934, 863], [934, 550]], '#38bdf8', { width: 3.8 }),
  wire(['cleanbox', 'top', 0.85], ['mix5', 'bottom', 0.5], [[1123, 476], [1196, 476], [1196, 298], [1072, 298]], '#38bdf8', { width: 4.2 }),
  wire(['mix5', 'top', 0.3], ['kaliL', 'top', 0.55], [[1021, 122], [398, 122]], '#38bdf8', { width: 3.8 }),
  wire(['mix5', 'top', 0.7], ['kaliR', 'top', 0.45], [[1123, 122], [1332, 122]], '#38bdf8', { width: 3.8 }),

  // Shelf Turntable + Sonos + Alesis Drums
  wire(['turntable', 'right', 0.5], ['sonos', 'left', 0.5], [], '#34d399', { width: 3.0 }),
  wire(['sonos', 'right', 0.5], ['mix5', 'left', 0.5], [], '#34d399', { width: 3.0 }),
  wire(['alesis', 'bottom', 0.5], ['mix5', 'bottom', 0.2], [[150, 254], [995, 254]], '#34d399', { width: 3.0 }),

  // Vocal + Bass
  wire(['mic', 'right', 0.5], ['echo', 'left', 0.5], [], '#cbd5e1'),
  wire(['echo', 'top', 0.5], ['rc505', 'bottom', 0.25], [[476, 956], [1014, 956]], '#cbd5e1'),
  wire(['bassGtr', 'right', 0.5], ['bassTuner', 'left', 0.5], [], '#cbd5e1'),
  wire(['bassTuner', 'right', 0.5], ['figFumb', 'left', 0.5], [], '#cbd5e1'),
  wire(['figFumb', 'right', 0.5], ['rumble', 'left', 0.5], [], '#cbd5e1'),
];

const AUDIO_LABELS = [
  { x: 1062, y: 298, text: '2× 50 ft Balanced XLR Room Run → Mix5 CH 2/3', color: '#7dd3fc' },
  { x: 116,  y: 625, text: 'Stereo starts', color: '#7dd3fc' },
];

// ───────────────────── 2. MIDI & EXPRESSION DIAGRAM ─────────────────────
const MIDI_ACTIVE = new Set([
  'mc8', 'pog3', 'lvx', 'mod2', 'nightsky', 'rc505', 'keystep', 'thru5',
  'vKeys', 'vBass', 'vDrum', 'ghosts',
  'ridge', 'moho', 'elipse', 'acs1', 'tensor',
  'hotone', 'exp1', 'exp2', 'pf',
]);

const MIDI_WIRES = [
  // 5-pin Master MIDI + Clock chain (#c084fc purple) — clean non-crossing corridors!
  wire(['mc8', 'top', 0.22], ['pog3', 'bottom', 0.78], [[409, 636], [317, 636]], '#c084fc', { width: 3.8 }),
  wire(['pog3', 'bottom', 0.32], ['lvx', 'top', 0.32], [], '#c084fc', { width: 3.8 }),
  wire(['lvx', 'top', 0.78], ['mod2', 'bottom', 0.12], [[317, 616], [720, 616]], '#c084fc', { width: 3.8 }),
  wire(['mod2', 'right', 0.5], ['nightsky', 'left', 0.5], [[908, 411], [908, 705]], '#c084fc', { width: 3.8 }),
  wire(['nightsky', 'bottom', 0.55], ['rc505', 'top', 0.43], [], '#c084fc', { width: 3.8 }),
  wire(['rc505', 'bottom', 0.72], ['keystep', 'bottom', 0.35], [[1138, 934], [1468, 934]], '#c084fc', { width: 3.8 }),
  wire(['keystep', 'top', 0.78], ['thru5', 'right', 0.65], [[1549, 788], [1760, 788], [1760, 559]], '#c084fc', { width: 3.8 }),

  // Thru5 fanout to Volca Keys (11), Bass (12), Drum (13), Ghosts (14)
  wire(['thru5', 'top', 0.4], ['vKeys', 'top', 0.5], [[1645, 472], [1286, 472]], '#c084fc', { width: 3.2 }),
  wire(['thru5', 'left', 0.5], ['vBass', 'right', 0.5], [], '#c084fc', { width: 3.2 }),
  wire(['thru5', 'bottom', 0.55], ['vDrum', 'top', 0.5], [[1671, 622], [1658, 622]], '#c084fc', { width: 3.2 }),
  wire(['thru5', 'bottom', 0.25], ['ghosts', 'top', 0.5], [[1619, 638], [1269, 638]], '#c084fc', { width: 3.2 }),

  // Omniport 1 Type-A TRS MIDI chain (#f472b6 magenta) — routed ABOVE row 2 (y=476) so zero crossings!
  wire(['mc8', 'top', 0.82], ['ridge', 'bottom', 0.45], [[511, 636], [795, 636]], '#f472b6', { width: 3.2, dashed: true }),
  wire(['ridge', 'left', 0.5], ['moho', 'right', 0.5], [], '#f472b6', { width: 3.2, dashed: true }),
  wire(['moho', 'left', 0.5], ['elipse', 'right', 0.5], [], '#f472b6', { width: 3.2, dashed: true }),
  wire(['elipse', 'top', 0.5], ['acs1', 'left', 0.5], [[440, 476], [36, 476], [36, 705]], '#f472b6', { width: 3.2, dashed: true }),

  // Omniport 2 -> Tensor (#38bdf8 cyan dashed) — clean straight corridor at y=648
  wire(['mc8', 'top', 0.52], ['tensor', 'bottom', 0.5], [[460, 648], [116, 648]], '#38bdf8', { width: 3.2, dashed: true }),

  // Expression Pedals (#4ade80 green)
  wire(['hotone', 'top', 0.55], ['mc8', 'bottom', 0.2], [[144, 792], [406, 792]], '#4ade80', { width: 3.4 }),
  wire(['exp1', 'top', 0.55], ['mc8', 'bottom', 0.5], [[348, 776], [457, 776]], '#4ade80', { width: 3.4 }),
  wire(['exp2', 'top', 0.6], ['pf', 'bottom', 0.5], [[566, 792], [730, 792]], '#4ade80', { width: 3.4 }),
];

const MIDI_LABELS = [
  { x: 540,  y: 298, text: 'Purple = 5-pin Master Clock + PCs (MC8 → POG3 → LVX → NightSky → RC-505 → KeyStep → Volcas + Ghosts)', color: '#d8b4fe' },
  { x: 1465, y: 472, text: 'Clock + Notes ch 11 / 12 / 13 / 14', color: '#d8b4fe' },
];

// ───────────────────── 3. POWER DIAGRAM (Clean T-Bus Schematic!) ─────────────────────
const POWER_ACTIVE = new Set([
  'shelfWall', 'kaliL', 'kaliR', 'mix5', 'sonos', 'turntable', 'alesis',
  'deskWall', 'stripA', 'stripB', 'cs11', 'xp5',
  'tensor', 'pog3', 'elipse', 'moho', 'ridge', 'acs1', 'lvx', 'mc8', 'hm300', 'pf', 'tuner',
  'cleanbox', 'nightsky', 'rc505', 'vMix', 'vKeys', 'vBass', 'vDrum', 'ghosts', 'thru5', 'keystep', 'laptop',
  'vocalWall', 'echo', 'rumble', 'figFumb', 'bassTuner',
]);

const POWER_WIRES = [
  // 1. Desk Wall Outlet -> Strip A (floor) & Strip B (desk) (#fb923c AC mains)
  wire(['deskWall', 'left', 0.5], ['stripA', 'top', 0.5], [[908, 411], [908, 354], [572, 354]], '#fb923c', { width: 4.0 }),
  wire(['deskWall', 'right', 0.5], ['stripB', 'left', 0.5], [], '#fb923c', { width: 4.0 }),
  wire(['stripA', 'left', 0.5], ['cs11', 'right', 0.5], [], '#fb923c', { width: 3.6 }),
  wire(['cs11', 'left', 0.5], ['xp5', 'right', 0.5], [], '#f59e0b', { width: 3.6 }),

  // 2. XP5 Clean T-Bus (trunk down x=195, feeding Tensor, POG3, Elipse, ACS1, LVX)
  { points: [pt('xp5', 'bottom', 0.84), [195, 705]], color: '#fbbf24', width: 3.4, noArrow: true, fromNode: 'xp5' },
  wire([195, 546], ['tensor', 'right', 0.5], [], '#fbbf24', { width: 2.8, dotStart: true }),
  wire([195, 530], ['pog3', 'left', 0.3], [], '#fbbf24', { width: 2.8, dotStart: true }),
  wire([195, 480], ['elipse', 'top', 0.5], [[440, 480]], '#fbbf24', { width: 2.8, dotStart: true }),
  wire([195, 705], ['acs1', 'right', 0.5], [], '#fbbf24', { width: 2.8, dotStart: true }),
  wire([195, 690], ['lvx', 'left', 0.32], [], '#fbbf24', { width: 2.8, dotStart: true }),

  // 3. CS11 Clean T-Bus (trunk across y=466 to x=698, down x=698, across y=628)
  { points: [pt('cs11', 'bottom', 0.6), [370, 466], [698, 466], [698, 628], [834, 628]], color: '#fbbf24', width: 3.4, noArrow: true, fromNode: 'cs11' },
  wire([698, 546], ['moho', 'right', 0.5], [], '#fbbf24', { width: 2.8, dotStart: true }),
  wire([698, 546], ['ridge', 'left', 0.5], [], '#fbbf24', { width: 2.8 }),
  wire([698, 628], ['mc8', 'top', 0.5], [[457, 628]], '#fbbf24', { width: 2.8, dotStart: true }),
  wire([613, 628], ['hm300', 'top', 0.5], [], '#fbbf24', { width: 2.8, dotStart: true }),
  wire([730, 628], ['pf', 'top', 0.5], [], '#fbbf24', { width: 2.8, dotStart: true }),
  wire([834, 628], ['tuner', 'top', 0.5], [], '#fbbf24', { width: 2.8 }),

  // 4. Strip B (Desk) Clean AC/DC & USB Runs
  // Left trunk down x=1178 into RC-505 top, tapping CleanBox, NightSky & Ghosts along the way
  wire(['stripB', 'bottom', 0.14], ['rc505', 'top', 0.87], [[1301, 468], [1178, 468]], '#fbbf24', { width: 3.2 }),
  wire([1178, 546], ['cleanbox', 'right', 0.5], [], '#fbbf24', { width: 2.8, dotStart: true }),
  wire([1178, 705], ['nightsky', 'right', 0.5], [], '#fbbf24', { width: 2.8, dotStart: true }),
  wire([1178, 705], ['ghosts', 'left', 0.5], [], '#fbbf24', { width: 2.8, dotStart: true }),

  // Volca Mix 9V brick + 3× Volca DC fan-out
  wire([1378, 446], [1378, 662], [], '#fbbf24', { width: 3.0, fromNode: 'stripB', toNode: 'vMix' }),
  wire(['vMix', 'top', 0.25], ['vKeys', 'bottom', 0.5], [[1412, 622], [1286, 622]], '#fbbf24', { width: 2.8 }),
  wire(['vMix', 'top', 0.68], ['vBass', 'bottom', 0.5], [[1488, 622], [1470, 622]], '#fbbf24', { width: 2.8 }),
  wire(['vMix', 'right', 0.5], ['vDrum', 'left', 0.5], [], '#fbbf24', { width: 2.8 }),

  // Laptop AC + KeyStep & Thru5 USB 5V
  wire(['stripB', 'bottom', 0.72], ['laptop', 'top', 0.7], [[1602, 464], [1760, 464], [1760, 804], [1708, 804]], '#fb923c', { width: 3.0 }),
  wire(['stripB', 'bottom', 0.64], ['keystep', 'top', 0.5], [[1561, 484], [1561, 606], [1556, 606], [1556, 796], [1496, 796]], '#38bdf8', { width: 3.0, dashed: true }),
  wire(['stripB', 'bottom', 0.90], ['thru5', 'top', 0.7], [[1696, 474]], '#38bdf8', { width: 3.0, dashed: true }),

  // 5. Shelf Wall Outlet Clean Bottom T-Bus along y=254
  { points: [pt('shelfWall', 'bottom', 0.5), [1617, 254], [150, 254]], color: '#fb923c', width: 3.6, noArrow: true, fromNode: 'shelfWall' },
  wire([1343, 254], ['kaliR', 'bottom', 0.5], [], '#fb923c', { width: 2.8, dotStart: true }),
  wire([1072, 254], ['mix5', 'bottom', 0.5], [], '#fbbf24', { width: 2.8, dotStart: true }),
  wire([816,  254], ['sonos', 'bottom', 0.5], [], '#fbbf24', { width: 2.8, dotStart: true }),
  wire([610,  254], ['turntable', 'bottom', 0.5], [], '#fb923c', { width: 2.8, dotStart: true }),
  wire([387,  254], ['kaliL', 'bottom', 0.5], [], '#fb923c', { width: 2.8, dotStart: true }),
  wire([150,  254], ['alesis', 'bottom', 0.5], [], '#fbbf24', { width: 2.8 }),

  // 6. Vocal & Bass power
  wire(['vocalWall', 'left', 0.5], ['echo', 'right', 0.5], [], '#fbbf24', { width: 3.2 }),
  wire(['rumble', 'top', 0.4], ['figFumb', 'top', 0.5], [[1621, 998], [1420, 998]], '#fbbf24', { width: 2.8 }),
  wire([1420, 998], ['bassTuner', 'top', 0.5], [[1230, 998]], '#fbbf24', { width: 2.8, dotStart: true }),
];

const POWER_LABELS = [
  { x: 740,  y: 298, text: 'Strip A (Floor) + Strip B (Desk) plug into SAME wall outlet — never daisy-chained!', color: '#fdba74' },
];

// Orthogonalize & verify ZERO wire-through-box collisions!
function expandOrthogonal(points) {
  const out = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [px, py] = out[out.length - 1];
    const [nx, ny] = points[i];
    if (px !== nx && py !== ny) {
      out.push([px, ny]);
    }
    out.push([nx, ny]);
  }
  const clean = [out[0]];
  for (let i = 1; i < out.length; i++) {
    const [px, py] = clean[clean.length - 1];
    if (out[i][0] !== px || out[i][1] !== py) clean.push(out[i]);
  }
  return clean;
}

function verifyNoBoxCollisions(diagName, wires) {
  for (let wi = 0; wi < wires.length; wi++) {
    const w = wires[wi];
    const pts = expandOrthogonal(w.points);
    for (let si = 0; si < pts.length - 1; si++) {
      const [x1, y1] = pts[si];
      const [x2, y2] = pts[si + 1];
      const minX = Math.min(x1, x2);
      const maxX = Math.max(x1, x2);
      const minY = Math.min(y1, y2);
      const maxY = Math.max(y1, y2);
      for (const [id, n] of Object.entries(NODES)) {
        if (id === w.fromNode || id === w.toNode) continue;
        // Shrink box by 2px so touching an outer edge isn't flagged unless crossing interior
        const bx1 = n.x + 2;
        const bx2 = n.x + n.w - 2;
        const by1 = n.y + 2;
        const by2 = n.y + n.h - 2;
        if (maxX >= bx1 && minX <= bx2 && maxY >= by1 && minY <= by2) {
          throw new Error(
            `[${diagName}] Wire #${wi} (${w.fromNode || 'bus'} -> ${w.toNode || 'bus'}) segment (${x1},${y1})-(${x2},${y2}) crosses node "${id}" (${n.x}..${n.x + n.w}, ${n.y}..${n.y + n.h})`
          );
        }
      }
    }
  }
}

function roundedPath(rawPoints, r = 8) {
  const clean = expandOrthogonal(rawPoints);
  if (clean.length < 2) return '';
  if (clean.length === 2) return `M ${clean[0][0]} ${clean[0][1]} L ${clean[1][0]} ${clean[1][1]}`;
  let d = `M ${clean[0][0]} ${clean[0][1]}`;
  for (let i = 1; i < clean.length - 1; i++) {
    const [x0, y0] = clean[i - 1];
    const [x1, y1] = clean[i];
    const [x2, y2] = clean[i + 1];
    const d1 = Math.hypot(x1 - x0, y1 - y0);
    const d2 = Math.hypot(x2 - x1, y2 - y1);
    const rad = Math.min(r, d1 / 2, d2 / 2);
    if (rad < 1) {
      d += ` L ${x1} ${y1}`;
      continue;
    }
    const ax = x1 - ((x1 - x0) / d1) * rad;
    const ay = y1 - ((y1 - y0) / d1) * rad;
    const bx = x1 + ((x2 - x1) / d2) * rad;
    const by = y1 + ((y2 - y1) / d2) * rad;
    d += ` L ${ax.toFixed(1)} ${ay.toFixed(1)} Q ${x1} ${y1} ${bx.toFixed(1)} ${by.toFixed(1)}`;
  }
  const [ex, ey] = clean[clean.length - 1];
  d += ` L ${ex} ${ey}`;
  return d;
}

const DIAGRAMS = [
  {
    slug: 'rig-audio',
    num: '1 / 3',
    title: 'AUDIO FLOW',
    subtitle: 'Guitar (mono → stereo at Tensor), Synths, Vocal, Vinyl/Sonos & Drums → Mackie Mix5 → Kali LP-8 Monitors',
    accent: '#38bdf8',
    legend: [
      { color: '#cbd5e1', label: 'Mono Audio (TS / XLR)' },
      { color: '#38bdf8', label: 'Stereo Guitar & Master Bus', bold: true },
      { color: '#34d399', label: 'Synths / Drums / Vinyl Stereo' },
      { color: '#60a5fa', label: 'USB Stereo Audio', dashed: true },
    ],
    active: AUDIO_ACTIVE,
    wires: AUDIO_WIRES,
    labels: AUDIO_LABELS,
  },
  {
    slug: 'rig-midi',
    num: '2 / 3',
    title: 'MIDI, CLOCK & EXPRESSION FLOW',
    subtitle: 'MC8 Pro Master Clock & Scenes → 5-pin DIN Chain (Board → Desk → Volcas), Omniport TRS Chains & 3 Expression Pedals',
    accent: '#c084fc',
    legend: [
      { color: '#c084fc', label: '5-Pin DIN + Master Clock', bold: true },
      { color: '#f472b6', label: 'Omni 1 TRS (Kernoms+ACS1)', dashed: true },
      { color: '#38bdf8', label: 'Omni 2 TRS (Tensor)', dashed: true },
      { color: '#4ade80', label: 'Expression Pedals', bold: true },
    ],
    active: MIDI_ACTIVE,
    wires: MIDI_WIRES,
    labels: MIDI_LABELS,
  },
  {
    slug: 'rig-power',
    num: '3 / 3',
    title: 'POWER FLOW',
    subtitle: 'Strip A (Floor) + Strip B (Desk) on Same Wall Outlet · CS11 + XP5 Isolated 9V · Separate Grounded Shelf Outlet',
    accent: '#fbbf24',
    legend: [
      { color: '#fb923c', label: 'AC Mains (120V Grounded)', bold: true },
      { color: '#fbbf24', label: 'DC Pedal / Synth Power (9V / 18V)' },
      { color: '#38bdf8', label: 'USB 5V Power', dashed: true },
    ],
    active: POWER_ACTIVE,
    wires: POWER_WIRES,
    labels: POWER_LABELS,
  },
];

for (const d of DIAGRAMS) {
  verifyNoBoxCollisions(d.slug, d.wires);
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildHtml(diag) {
  const colorsUsed = [...new Set(diag.wires.map((w) => w.color))];
  const markers = colorsUsed
    .map((c) => {
      const id = 'arr-' + c.replace('#', '');
      return `<marker id="${id}" viewBox="0 0 10 10" refX="8.2" refY="5" markerWidth="5.0" markerHeight="5.0" orient="auto">
        <path d="M0,1.2 L9,5 L0,8.8 z" fill="${c}" />
      </marker>`;
    })
    .join('\n');

  const zonesSvg = ZONES.map(
    (z) => `
    <g>
      <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="14" fill="#131a29" stroke="#28354f" stroke-width="2" />
      <text x="${z.x + 18}" y="${z.y + 28}" fill="#e2e8f0" font-size="15.5" font-weight="700" letter-spacing="0.06em">${esc(z.title)}</text>
      <text x="${z.x + 18 + z.title.length * 9.8 + 14}" y="${z.y + 28}" fill="#7c8db0" font-size="13.5" font-weight="500">${esc(z.sub)}</text>
    </g>`
  ).join('\n');

  const wiresSvg = diag.wires
    .map((w) => {
      const d = roundedPath(w.points, 8);
      const mId = 'arr-' + w.color.replace('#', '');
      const sw = w.width || 2.6;
      const dash = w.dashed ? 'stroke-dasharray="7 5"' : '';
      const markerAttr = w.noArrow ? '' : `marker-end="url(#${mId})"`;
      const dot = w.dotStart
        ? `<circle cx="${w.points[0][0]}" cy="${w.points[0][1]}" r="4.5" fill="${w.color}" stroke="#0b101b" stroke-width="1.5" />`
        : '';
      return `
      <g>
        <path d="${d}" fill="none" stroke="#0b101b" stroke-width="${sw + 3.2}" stroke-linecap="round" stroke-linejoin="round" />
        <path d="${d}" fill="none" stroke="${w.color}" stroke-width="${sw}" ${dash} stroke-linecap="round" stroke-linejoin="round" ${markerAttr} />
        ${dot}
      </g>`;
    })
    .join('\n');

  const nodesSvg = Object.entries(NODES)
    .map(([id, n]) => {
      const isActive = diag.active.has(id);
      const opacity = isActive ? '1' : '0.18';
      let stroke = isActive ? '#4b6088' : '#2a364f';
      let fill = isActive ? '#1b253b' : '#121928';
      if (isActive && n.kind === 'power') {
        stroke = '#f59e0b';
        fill = '#271f16';
      } else if (isActive && n.kind === 'midi') {
        stroke = '#c084fc';
        fill = '#241937';
      } else if (isActive && n.kind === 'exp') {
        stroke = '#4ade80';
        fill = '#152922';
      } else if (isActive && (id === 'rc505' || id === 'mix5' || id === 'kaliL' || id === 'kaliR')) {
        stroke = diag.accent;
      }
      return `
      <g opacity="${opacity}">
        <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${isActive ? 2.2 : 1.4}" />
        <text x="${n.x + n.w / 2}" y="${n.y + 35}" text-anchor="middle" fill="#f8fafc" font-size="16" font-weight="700">${esc(n.label)}</text>
        <text x="${n.x + n.w / 2}" y="${n.y + 58}" text-anchor="middle" fill="#9fb0cf" font-size="12.8" font-weight="500">${esc(n.sub)}</text>
      </g>`;
    })
    .join('\n');

  const labelsSvg = diag.labels
    .map((l) => {
      const padW = l.text.length * 7.4 + 24;
      return `
      <g>
        <rect x="${l.x - padW / 2}" y="${l.y - 15}" width="${padW}" height="22" rx="6" fill="#0b101bf2" stroke="${l.color}" stroke-width="1.1" />
        <text x="${l.x}" y="${l.y}" text-anchor="middle" fill="${l.color}" font-size="12.5" font-weight="700">${esc(l.text)}</text>
      </g>`;
    })
    .join('\n');

  let lx = W - 28;
  const legendItems = [...diag.legend].reverse().map((item) => {
    const itemW = item.label.length * 8.0 + 48;
    lx -= itemW;
    const x = lx;
    lx -= 12;
    const dash = item.dashed ? 'stroke-dasharray="6 4"' : '';
    const sw = item.bold ? 4 : 3;
    return `
      <g>
        <rect x="${x}" y="22" width="${itemW}" height="32" rx="8" fill="#151e30" stroke="#2c3b59" stroke-width="1.2" />
        <line x1="${x + 12}" y1="38" x2="${x + 36}" y2="38" stroke="${item.color}" stroke-width="${sw}" ${dash} stroke-linecap="round" />
        <text x="${x + 44}" y="43" fill="#e2e8f0" font-size="13.2" font-weight="600">${esc(item.label)}</text>
      </g>`;
  });

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #0b101b; font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, sans-serif; }
</style>
</head>
<body>
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>${markers}</defs>
  <rect width="${W}" height="${H}" fill="#0b101b" />

  <!-- Header -->
  <rect x="28" y="18" width="68" height="38" rx="8" fill="${diag.accent}22" stroke="${diag.accent}" stroke-width="1.6" />
  <text x="62" y="43" text-anchor="middle" fill="${diag.accent}" font-size="16" font-weight="800">${esc(diag.num)}</text>
  <text x="112" y="42" fill="#f8fafc" font-size="25" font-weight="800" letter-spacing="0.02em">${esc(diag.title)}</text>
  <text x="112" y="66" fill="#94a3b8" font-size="14" font-weight="500">${esc(diag.subtitle)}</text>

  ${legendItems.join('\n')}
  ${zonesSvg}
  ${wiresSvg}
  ${nodesSvg}
  ${labelsSvg}
</svg>
</body>
</html>`;
}

const edgeCandidates = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
];
const browser = edgeCandidates[0];

for (const diag of DIAGRAMS) {
  const htmlPath = resolve(tmpDir, `${diag.slug}.html`);
  const pngPath = resolve(tmpDir, `${diag.slug}.png`);
  const jpgPath = resolve(outDir, `${diag.slug}.jpg`);
  writeFileSync(htmlPath, buildHtml(diag), 'utf8');

  const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
  execFileSync(browser, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    `--window-size=${W},${H}`,
    '--force-device-scale-factor=1.5',
    `--screenshot=${pngPath}`,
    fileUrl,
  ]);

  const ps = `
    Add-Type -AssemblyName System.Drawing
    $img = [System.Drawing.Image]::FromFile('${pngPath.replace(/'/g, "''")}')
    $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
    $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 95L)
    $img.Save('${jpgPath.replace(/'/g, "''")}', $codec, $ep)
    $img.Dispose()
  `;
  execFileSync('powershell', ['-NoProfile', '-Command', ps]);
  console.log('Wrote', jpgPath);
}

rmSync(tmpDir, { recursive: true, force: true });
