/**
 * BUILD banks: one MC8 button per pedal preset slot, so every preset the plan
 * relies on can be created at the board. Press the button, dial the sound in
 * with the pedal's knobs, save it on the pedal, next button.
 *
 * Derived from BANKS (src/data/mc8.ts): a slot is a build target as soon as a
 * scene recalls it (PC, or POG3 CC81/82), plus any preset documented in
 * pedal-presets.ts that no scene recalls yet. Each button replays the ACS1
 * part of the first scene that uses the slot (preset, boost, gate CC89), so
 * the pedal is heard through the amp it is played with. The gate is sent by
 * the scenes, not trusted to the saved preset, and the buttons do the same.
 */
import { gearById } from './gear.ts';
import { BANKS, BUILD_BANK_NUMBERS, KERNOM_DEVICES, allOff, cc, jump, jumpHome, nameOf, pc, type PlanBank, type PlanMsg, type PlanPreset } from './mc8.ts';
import { ACS1_PRESETS, ELIPSE, GATE, LVX, MOHO, NIGHTSKY, PEDAL_PRESETS, POG3, RIDGE, TENSOR, acs1Slot, pog3Load } from './pedal-presets.ts';
import { POG3_NEW } from './pog3.ts';
import { asciiText } from '../lib/ascii.ts';
import { bankButtonText } from '../lib/mc8-keys.ts';

/** Build order: the amp first (everything else is heard through it), then the chain. */
export const BUILD_DEVICES = ['acs1', 'ridge', 'moho', 'elipse', 'pog3', 'tensor', 'lvx', 'nightsky'] as const;
export type BuildDevice = (typeof BUILD_DEVICES)[number];
export const isBuildDevice = (d?: string): d is BuildDevice => BUILD_DEVICES.includes(d as BuildDevice);

/** 24 Pro presets (A–X): W switches BUILD bank, X = HOME<. */
export const TARGETS_PER_BANK = 22;

export interface Recall {
  device: BuildDevice;
  /** POG3: its 1-based preset number. Everything else: the PC number. */
  slot: number;
}

export const recallId = (r: Recall) => `${r.device}-${r.slot}`;

/** The preset slot a plan message recalls, or null. */
export function recallOf(m: PlanMsg): Recall | null {
  if (!isBuildDevice(m.device) || typeof m.n !== 'number') return null;
  if (m.type === 'PC') return { device: m.device, slot: m.device === 'pog3' ? m.n + 1 : m.n };
  if (m.type === 'CC' && m.device === 'pog3' && (m.n === 81 || m.n === 82) && typeof m.v === 'number') return { device: 'pog3', slot: m.v + 1 };
  return null;
}

export interface Use {
  bank: number | string;
  /** Preset key, or undefined for bank-enter messages. */
  key?: string;
  name?: string;
  msgs: PlanMsg[];
}

/** "bank 31, page 1, switch A (RHYTHM)", or "bank 4 on enter" for a bank-enter list. */
export const useLabel = (u: Use) => (u.key ? bankButtonText(u.bank, u.key, u.name) : `bank ${u.bank} on enter`);

/** Every slot the plan recalls, with the scenes (or bank-enter lists) that recall it, in plan order. */
export function planRecalls(banks: PlanBank[] = BANKS): Map<string, { recall: Recall; uses: Use[] }> {
  const out = new Map<string, { recall: Recall; uses: Use[] }>();
  const scan = (msgs: PlanMsg[], use: Use) => {
    for (const m of msgs) {
      const r = recallOf(m);
      if (!r) continue;
      const id = recallId(r);
      const e = out.get(id) ?? { recall: r, uses: [] };
      if (!e.uses.includes(use)) e.uses.push(use);
      out.set(id, e);
    }
  };
  for (const b of banks) {
    if (b.onEnter) scan(b.onEnter, { bank: b.n, msgs: b.onEnter });
    for (const p of b.presets) scan(p.msgs, { bank: b.n, key: p.key, name: p.name, msgs: p.msgs });
  }
  return out;
}

// ───────────────────────────── Names ─────────────────────────────

const ROLES: Partial<Record<BuildDevice, Record<string, number>>> = { ridge: RIDGE, moho: MOHO, elipse: ELIPSE, pog3: POG3, tensor: TENSOR, lvx: LVX, nightsky: NIGHTSKY };
const roleOf = (r: Recall) => Object.entries(ROLES[r.device] ?? {}).find(([, n]) => n === r.slot)?.[0];
const ROLE_NAMES: Record<string, string> = { octUp: 'OCT UP', fakeBass: 'FAKE BASS', pad: 'HUGE PAD', plate: 'LEAD PLATE' };

/** Button-name abbreviations (button names are 10 characters max). */
const ABBR: Record<string, string> = {
  // ACS1, by preset name
  CLEAN: 'CLEAN',
  DRIVEN: 'DRIVEN',
  'METAL RHY': 'MTL R',
  'METAL TGT': 'MTL T',
  SWEDEATH: 'SWEDTH',
  'HC RHY': 'HC R',
  'HC BRKDWN': 'HC BD',
  GRUNGE: 'GRUNGE',
  DOOM: 'DOOM',
  PUNK: 'PUNK',
  BASS: 'BASS',
  // Other pedals, by role
  crunch: 'CRN',
  lead: 'LEAD',
  tight: 'TGT',
  grunge: 'GRG',
  punk: 'PUNK',
  fuzz: 'FUZZ',
  doom: 'DOOM',
  chorus: 'CHOR',
  vibe: 'VIBE',
  organ: 'ORGN',
  octUp: 'UP',
  sub: 'SUB',
  warp: 'WRP',
  fakeBass: 'BAS',
  harm5: 'HR5',
  shim: 'SHM',
  twelve: '12S',
  organPad: 'ORG',
  wash: 'WSH',
  stretch: 'STR',
  random: 'RND',
  room: 'ROOM',
  plate: 'PLATE',
  shimmer: 'SHIM',
  pad: 'PAD',
  dark: 'DARK',
  // LVX roles (lead, doom and shimmer shared with the lines above)
  home: 'HOME',
  tape: 'TAPE',
  pingPong: 'PONG',
  trem: 'TREM',
  pan: 'PAN',
  wideTape: 'WIDE',
  glitch: 'GLT',
  reverse: 'REV',
  looper: 'LOOP',
  swell: 'SWL',
  crush: 'CRSH',
  slap: 'SLAP',
};

const PREFIX: Record<BuildDevice, string> = { acs1: 'ACS', ridge: 'RDG', moho: 'MHO', elipse: 'ELP', pog3: 'POG', tensor: 'TNS', lvx: 'LV', nightsky: 'NS' };

/**
 * The number the pedal (or its manual) uses for the slot. Kernom pedals have no
 * display, so their slots go by raw PC like the rest of the plan; the Tensor and
 * NightSky number presets from 1, the POG3 shows its preset number.
 */
export function slotNumber(r: Recall): number {
  return r.device === 'tensor' || r.device === 'nightsky' ? r.slot + 1 : r.slot;
}

export function slotLabel(r: Recall): string {
  switch (r.device) {
    case 'acs1':
      return `PC ${r.slot} · ${acs1Slot(r.slot)}`;
    case 'ridge':
    case 'moho':
      return `MIDI slot ${r.slot} (PC ${r.slot})`;
    case 'elipse':
      return `Factory preset ${r.slot} (PC ${r.slot})`;
    case 'pog3':
      return `Preset ${r.slot} (CC81 = ${pog3Load(r.slot)})`;
    case 'tensor':
      return `Preset ${r.slot + 1} (PC ${r.slot})`;
    case 'nightsky':
      return `Onboard ${r.slot + 1} (PC ${r.slot})`;
    case 'lvx':
      return `Preset ${r.slot} (PC ${r.slot})`;
  }
}

// ───────────────────────────── Targets ─────────────────────────────

export interface BuildTarget extends Recall {
  id: string;
  slotLabel: string;
  /** What to call it when saving / in the checklist. */
  name: string;
  status: 'existing' | 'new' | 'factory';
  /** Short target settings; the full table is at settingsHref. */
  settings: string;
  settingsHref: string;
  /** Scenes that recall it (empty for documented-only presets). */
  usedIn: string[];
  /** The scene the button replays the amp from. */
  context: string;
  /** ACS1 gate the button sends (CC89 value), as in that scene. */
  gate: number;
  button: string;
  longName: string;
  how: string[];
  msgs: PlanMsg[];
  /** Filled in when the targets are laid out on banks. */
  bank: number;
  key: string;
}

const press = (m: PlanMsg): PlanMsg => ({ ...m, action: 'Press' });

/** PC + boost + gate the scene sends to the ACS1 (the plan always sends them together). */
function acsPart(msgs: PlanMsg[]): PlanMsg[] | null {
  const i = msgs.findIndex((m) => m.device === 'acs1' && m.type === 'PC');
  return i < 0 ? null : msgs.slice(i, i + 3).map(press);
}

const HOME_AMP = acsPart(BANKS[0].presets[0].msgs)!;

function contextFor(uses: Use[]): { use?: Use; amp: PlanMsg[] } {
  const scene = uses.find((u) => acsPart(u.msgs)) ?? uses[0];
  if (!scene) return { amp: HOME_AMP };
  const own = acsPart(scene.msgs);
  if (own) return { use: scene, amp: own };
  const bank = BANKS.find((b) => b.n === scene.bank);
  const sibling = bank?.presets.map((p) => acsPart(p.msgs)).find(Boolean);
  return { use: scene, amp: sibling ?? HOME_AMP };
}

/** Messages the scene sends to the target pedal (its recall and anything that shapes it, e.g. POG3 voice levels). */
function targetPart(r: Recall, use?: Use): PlanMsg[] {
  const kernomEngage = (m: PlanMsg) => (KERNOM_DEVICES as readonly string[]).includes(m.device ?? '') && m.type === 'CC' && m.n === 28;
  const own = (use?.msgs ?? []).filter((m) => m.device === r.device && m.group !== 'all off' && m.action !== 'Pos 2' && !kernomEngage(m)).map(press);
  const recall = own.length ? own : [r.device === 'pog3' ? cc('Press', 'pog3', 81, pog3Load(r.slot)) : pc('Press', r.device, r.slot)];
  if (r.device === 'tensor' && !recall.some((m) => m.type === 'CC' && m.n === 88)) recall.push(cc('Press', 'tensor', 88, 127));
  if (r.device === 'lvx' && !recall.some((m) => m.type === 'CC' && m.n === 14)) recall.push(cc('Press', 'lvx', 14, 127, 'LVX on'));
  if (r.device === 'nightsky') {
    if (!recall.some((m) => m.type === 'CC' && m.n === 102)) recall.push(cc('Press', 'nightsky', 102, 127));
    recall.push(cc('Press', 'nightsky', 60, 127, 'MIDI expression on (saves with the preset)'), cc('Press', 'nightsky', 63, 127, 'follow clock (saves with the preset)'));
  }
  return recall;
}

const gateText = (v: number) => (v === GATE.off ? 'gate off (threshold 0)' : `gate on (threshold ${v === GATE.heavy ? GATE.heavyDisplay : v === GATE.on ? GATE.display : ((v / 127) * 10).toFixed(1)})`);

function buildMsgs(t: Recall, amp: PlanMsg[], own: PlanMsg[]): PlanMsg[] {
  const others = allOff().filter((m) => m.device !== t.device);
  const verbOff = t.device === 'nightsky' ? [] : [cc('Press', 'nightsky', 102, 0, 'reverb off: hear the pedal alone')];
  const ampOn = cc('Press', 'acs1', 30, 127, 'ACS1 on: the amp sim stays on');
  const [acsPc, , acsGate] = t.device === 'acs1' ? own : amp;
  const ampMsgs = [
    { ...acsPc, note: t.device === 'acs1' ? `load ${slotLabel(t)}` : `amp as played: ${acs1Slot(acsPc.n!)}` },
    cc('Press', 'acs1', 31, t.device === 'acs1' ? 0 : Number(amp[1].v), t.device === 'acs1' ? 'boost off (save the base sound)' : Number(amp[1].v) ? 'boost on, as played' : 'boost off'),
    { ...acsGate, note: `${gateText(Number(acsGate.v))}, as the scenes send it` },
  ];
  // Kernom slots are saved by sending their PC, so the target goes last.
  return [...others, ...verbOff, ampOn, ...ampMsgs, ...(t.device === 'acs1' ? [] : own)];
}

const KERNOM_SAVE_NEW = (n: number) => [
  'Press the button: the rest of the board is set as played (slot may still be empty).',
  'Dial the knobs in live (PRESET LED off).',
  `Hold ON/OFF until the LED blinks slow blue, then press the button again: its PC ${n} stores the slot (fast blue = saved).`,
  'Press once more to check it recalls.',
];

const KERNOM_TWEAK = (n: number) => [
  `Press: PC ${n} recalls the slot and turns the pedal on (if the slot was already loaded and the pedal is off, press its ON/OFF instead).`,
  'Tweak: turn each knob past its stored value (solid purple = live), then hold ON/OFF to save into the same slot.',
];

function howTo(t: Recall, status: BuildTarget['status'], gate: number): string[] {
  const n = t.slot;
  switch (t.device) {
    case 'acs1':
      return [
        `Press: loads ${acs1Slot(n)} (PC ${n}), boost off, ${gateText(gate)} as the scenes send it.`,
        status === 'existing'
          ? `Existing HOME slot: keep the sound; re-save it now so the stored gate is ${gate === GATE.off ? 'off (threshold 0)' : gateText(gate)}.`
          : 'Dial in amp, gain, EQ and cab with the knobs; Amp EQ, Out EQ, Room and Gate are in Global Sound (Left + Middle encoders).',
        'Save: hold Bypass + Boost until the preset LED blinks.',
      ];
    case 'ridge':
    case 'moho':
      return status === 'new' ? KERNOM_SAVE_NEW(n) : KERNOM_TWEAK(n);
    case 'elipse':
      return [
        `Factory preset ${n}: press to audition. Nothing to build.`,
        `To change it: tweak (re-activate the knobs you move), hold ON/OFF: overwrites factory preset ${n}.`,
      ];
    case 'pog3':
      return [
        `Press: CC81 = ${pog3Load(n)} loads preset ${n} and turns it on${n === POG3.fakeBass ? ', then sets the voice levels the FAKE BASS scene sends (dry 0, −1 oct full)' : ''}.`,
        status === 'new' ? 'Set the sliders and buttons to the target (an empty slot loads whatever it holds; LIVE is fine as a start).' : 'Existing preset: check it, tweak if needed.',
        `Save: hold the NavCoder about 1 s → Save (or Save As → ${n} if you built it in LIVE).`,
      ];
    case 'tensor':
      return [
        `Press: PC ${n} loads preset ${n + 1}, CC88 turns it on.`,
        'Tweak knobs and toggles (EX-P heel/toe on CC4 is stored per preset).',
        `Save: hold HOLD + ON together for several seconds, then press the button again (its PC ${n} saves to the slot).`,
      ];
    case 'nightsky':
      return [
        `Press: PC ${n} loads onboard ${n + 1}, turns it on, and sets MIDI expression (CC60) and clock (CC63) on so they save with it.`,
        'Tweak; heel/toe for the Hotone: hold PRESET 1 + 8 (see the NightSky heel/toe guide).',
        'Save: hold FAVORITE until it flashes blue, release, press FAVORITE again (saves to the current location).',
      ];
    case 'lvx':
      return [
        `Press: PC ${n} loads preset ${n}, CC14 = 127 turns it on (never PC 0: that bypasses the LVX).`,
        status === 'new'
          ? `Build it from the recipe (/gear/lvx/presets#slot-${n}): on the pedal in TEXT VIEW, or drag a library preset onto slot ${n} in prEDITOR (USB-C) and REPLACE.`
          : 'Existing preset: check it, tweak if needed.',
        'Save: hold C3 → SAVE AS (name, number) → hold C3 again. Quick save: hold the lit footswitch.',
      ];
  }
}

function details(r: Recall, use?: Use) {
  const pp = PEDAL_PRESETS.find((p) => p.gear === r.device && p.n === r.slot);
  const role = roleOf(r);
  if (r.device === 'acs1') {
    const a = ACS1_PRESETS.find((p) => p.pc === r.slot);
    return {
      name: a?.name ?? `PC ${r.slot}`,
      abbr: a ? ABBR[a.name] : undefined,
      status: a?.status ?? 'new',
      settings: a && a.status === 'new' ? `${a.amp}; ${a.gain}; ${a.eq}; cab ${a.cab}; ${a.ampEq}; ${a.outEq}; room ${a.room}` : 'As saved.',
      settingsHref: `/genres#acs1-${r.slot}`,
    } as const;
  }
  const name = pp?.name ?? (role ? ROLE_NAMES[role] ?? role.toUpperCase() : `SLOT ${slotNumber(r)}`);
  const abbr = role ? ABBR[role] : undefined;
  if (pp) {
    const settingsHref =
      r.device === 'pog3' && POG3_NEW.includes(r.slot)
        ? `/gear/pog3/settings#preset-${r.slot}`
        : r.device === 'lvx'
          ? `/gear/lvx/presets#slot-${r.slot}`
          : `/genres#preset-${r.device}-${r.slot}`;
    return { name, abbr, status: pp.status, settings: pp.settings, settingsHref } as const;
  }
  const note = (use?.msgs ?? []).find((m) => recallOf(m) && recallId(recallOf(m)!) === recallId(r))?.note;
  if (r.device === 'elipse') return { name, abbr, status: 'factory', settings: `Factory preset${note ? `: ${note.replace(/^factory /, '')}` : ''}.`, settingsHref: '/gear/elipse' } as const;
  if (r.device === 'nightsky') {
    const ns = gearById('nightsky')?.expSetup?.presets.find((p) => p.preset.includes(`(PC ${r.slot})`));
    return {
      name,
      abbr,
      status: 'existing',
      settings: ns ? `As saved. Heel: ${ns.heel}. Toe: ${ns.toe}.` : 'As saved.',
      settingsHref: '/gear/nightsky#exp-setup',
    } as const;
  }
  return { name, abbr, status: 'existing', settings: `Existing slot, as saved${note ? ` (${note})` : ''}.`, settingsHref: `/gear/${r.device}` } as const;
}

function target(r: Recall, uses: Use[]): Omit<BuildTarget, 'bank' | 'key'> {
  const { use, amp } = contextFor(uses);
  const own = r.device === 'acs1' ? acsPart(use!.msgs)! : targetPart(r, use);
  const d = details(r, use);
  const msgs = buildMsgs(r, amp, own);
  const gate = Number(msgs.find((m) => m.device === 'acs1' && m.n === GATE.cc)!.v);
  const label = slotLabel(r);
  const button = r.device === 'acs1' ? `ACS ${d.abbr ?? r.slot}` : `${PREFIX[r.device]} ${slotNumber(r)}${d.abbr ? ` ${d.abbr}` : ''}`;
  const recallMsg = msgs.find((m) => recallOf(m) && recallId(recallOf(m)!) === recallId(r))!;
  recallMsg.note = asciiText(`${nameOf(r.device)} ${label}: ${d.name}`, 48);
  return {
    ...r,
    id: recallId(r),
    slotLabel: label,
    name: d.name,
    status: d.status,
    settings: d.settings,
    settingsHref: d.settingsHref,
    usedIn: uses.map(useLabel),
    context: use ? useLabel(use) : `${bankButtonText(1, 'A', 'HOME')}; not recalled by any scene yet`,
    gate,
    button,
    longName: asciiText(`${PREFIX[r.device]} ${r.device === 'acs1' ? `${r.slot} ${acs1Slot(r.slot).replace('Bank ', '')}` : slotNumber(r)} ${d.name}`, 24),
    how: howTo(r, d.status, gate),
    msgs,
  };
}

/** Documented presets that no scene recalls yet still get a button. */
const documented = (): Recall[] => [
  ...ACS1_PRESETS.map((p) => ({ device: 'acs1' as const, slot: p.pc })),
  ...PEDAL_PRESETS.filter((p) => isBuildDevice(p.gear)).map((p) => ({ device: p.gear as BuildDevice, slot: p.n })),
];

function allTargets(): Omit<BuildTarget, 'bank' | 'key'>[] {
  const recalls = planRecalls();
  for (const r of documented()) if (!recalls.has(recallId(r))) recalls.set(recallId(r), { recall: r, uses: [] });
  return [...recalls.values()]
    .sort((a, b) => BUILD_DEVICES.indexOf(a.recall.device) - BUILD_DEVICES.indexOf(b.recall.device) || a.recall.slot - b.recall.slot)
    .map((e) => target(e.recall, e.uses));
}

/** Whole pedals stay on one bank when they fit. */
function layout(targets: Omit<BuildTarget, 'bank' | 'key'>[]): BuildTarget[][] {
  const banks: Omit<BuildTarget, 'bank' | 'key'>[][] = [[]];
  for (const d of BUILD_DEVICES) {
    let group = targets.filter((t) => t.device === d);
    while (group.length) {
      let cur = banks[banks.length - 1];
      if (cur.length && cur.length + Math.min(group.length, TARGETS_PER_BANK) > TARGETS_PER_BANK) banks.push((cur = []));
      const take = group.slice(0, TARGETS_PER_BANK - cur.length);
      cur.push(...take);
      group = group.slice(take.length);
    }
  }
  if (banks.length > BUILD_BANK_NUMBERS.length) throw new Error(`build needs ${banks.length} banks; only ${BUILD_BANK_NUMBERS.join(', ')} are reserved`);
  return banks.map((list, i) => list.map((t, j) => ({ ...t, bank: BUILD_BANK_NUMBERS[i], key: String.fromCharCode(65 + j) })));
}

export const BUILD_LAYOUT: BuildTarget[][] = layout(allTargets());
export const BUILD_TARGETS: BuildTarget[] = BUILD_LAYOUT.flat();

const devicesIn = (list: BuildTarget[]) => [...new Set(list.map((t) => nameOf(t.device)))].join(', ');

export const BUILD_BANKS: PlanBank[] = BUILD_LAYOUT.map((list, i) => {
  const n = BUILD_BANK_NUMBERS[i];
  const next = BUILD_BANK_NUMBERS[(i + 1) % BUILD_LAYOUT.length];
  const presets: PlanPreset[] = list.map((t) => ({
    key: t.key,
    name: t.button,
    longName: t.longName,
    purpose: `${nameOf(t.device)} ${t.slotLabel}: ${t.name}. ${t.how.join(' ')}`,
    msgs: t.msgs,
  }));
  if (BUILD_LAYOUT.length > 1) presets.push(jump('W', `BUILD ${(i + 1) % BUILD_LAYOUT.length + 1}>`, next));
  presets.push(jumpHome('X'));
  return {
    n,
    name: `BUILD ${i + 1}`,
    purpose: `Preset build, part ${i + 1} of ${BUILD_LAYOUT.length}: ${devicesIn(list)}. Each button loads one slot with the other pedals off and the ACS1 on, as played (amp, boost and gate CC89 from the first scene that uses it). Dial it in, save on the pedal, next button. Checklist: /mc8/build. Page 3, switch G = other BUILD bank, switch H = HOME<.`,
    presets,
  };
});

/** Pitch Fork+ presets: no MIDI, so they are on the checklist but have no button. */
export const MANUAL_BUILDS = PEDAL_PRESETS.filter((p) => !isBuildDevice(p.gear));
