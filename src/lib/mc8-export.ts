/**
 * Turn the MC8 plan (src/data/mc8.ts) into Morningstar editor files.
 *
 * Format and codes are taken from the editor's own serializer
 * (editor.morningstar.io main bundle, Oct 2026) for deviceModel 4 = MC8:
 * - Bank file ("Controller Backup → Current Bank"):
 *   { schemaVersion: 1, dumpType: 'singleBank', deviceModel: 4, downloadDate, hash, data: { bank }, description }
 *   The editor restores it into the bank currently selected on the controller.
 * - hash = 32-bit `(h << 5) - h + charCode` over JSON.stringify(data); a mismatch
 *   makes the editor show its "data has been altered" warning.
 * - MC8 limits: 22 presets (A–V), 4 expression presets (one per Omniport),
 *   16 messages each, short/toggle name 10 chars, long name 24, bank name 24.
 *   Names go out over 7-bit SysEx, so ASCII only.
 * - Preset, bank and expression messages use different type tables (see lib/mc8.ts).
 * - MC8 Pro (deviceModel 8) uses the same type/action codes and data bytes but a
 *   bigger layout: 128 banks, 24 presets, 32 messages as `data: number[18]`, plus
 *   colour/shift fields. bankFile defaults to the Pro, which is what the rig uses.
 *
 * Controller settings (Omniport modes, clock ports, channel) are NOT written:
 * the editor stores them in a large `controller_settings_all` block that only a
 * real All Banks backup can supply. See MANUAL_SETTINGS.
 */
import { BANKS, chOf, type PlanBank, type PlanExp, type PlanMsg, type PlanPreset } from '../data/mc8.ts';
import { BUILD_BANKS } from '../data/mc8-build.ts';
import { asciiText } from './ascii.ts';

export { asciiText };

export const MC8_MODEL = 4;
export const MC8_PRO_MODEL = 8;
export const LIMITS = { presets: 22, expPresets: 4, msgs: 16, shortName: 10, toggleName: 10, longName: 24, bankName: 24 } as const;
/** MC8 Pro layout, checked against a factory All Banks backup (firmware 3.13.6, tests/fixtures). */
export const PRO_LIMITS = { banks: 128, presets: 24, expPresets: 4, msgs: 32, dataBytes: 18 } as const;

/** Presets per bank and messages per preset for the layout being encoded. */
export interface Layout {
  presets: number;
  msgs: number;
}
export const MC8_LAYOUT: Layout = LIMITS;
export const PRO_LAYOUT: Layout = PRO_LIMITS;

/** Preset message types (editor enum `xr`). */
const PRESET_TYPE: Record<string, number> = { PC: 1, CC: 2, 'Real Time': 5, 'MIDI Clock': 7, 'Bank Jump': 13, 'Set Toggle': 15, 'MIDI Clock Tap': 24 };
/** Set Toggle "Toggle Position" options (editor `u$e`): Dis-engage = Pos 1, Engage = Pos 2. */
const SET_TOGGLE_POS: Record<string, number> = { 'Pos 1': 0, 'Pos 2': 1 };

/**
 * Set Toggle data bytes (editor GC/HC/qC/$C/KC). Pro: A–G in d1, H–N in d2,
 * O–U in d3, V–X in d4 bits 0–2, channel = position + 1. MC8: position bit 0
 * in d1 bit 0, A–F in d1 bits 1–6, G–M in d2, N–P in d3 bits 0–2 (bit 3 =
 * position bit 1), Q–S in d3 bits 4–6, T–V in channel − 1 bits 0–2.
 */
export function setToggleBytes(keys: string, pos: number, pro: boolean): { d: number[]; c: number } {
  const bit = (i: number) => (keys.includes(String.fromCharCode(65 + i)) ? 1 : 0);
  const bits = (from: number, n: number) => Array.from({ length: n }, (_, k) => bit(from + k) << k).reduce((a, b) => a | b, 0);
  if (pro) return { d: [bits(0, 7), bits(7, 7), bits(14, 7), bits(21, 3)], c: pos + 1 };
  const d3 = bits(13, 3) | (((pos & 2) >> 1) << 3) | (bits(16, 3) << 4);
  return { d: [(bits(0, 6) << 1) | (pos & 1), bits(6, 7), d3, 0], c: (((pos >> 2) & 1) << 3 | bits(19, 3)) + 1 };
}
/** Bank enter/exit message types (editor enum `$l`). */
const BANK_TYPE: Record<string, number> = { PC: 1, CC: 2, 'Real Time': 5, 'MIDI Clock': 18, 'Bank Jump': 22 };
const EXP_CC_LINEAR = 1;
const EXP_CC_CUSTOM = 13;

const ACTION: Record<string, number> = { Press: 1, Release: 2, 'Long Press': 3, 'Pos 1': 1, 'Pos 2': 1 };
const BANK_ON_ENTER = 1;
const TOGGLE_POS1 = 0;
const TOGGLE_POS2 = 1;
const TOGGLE_BOTH = 2;
const REALTIME: Record<string, number> = { Start: 1, Stop: 2, Continue: 3 };
/** Bank Jump data3 bits 1–2 set = run the target bank's enter/exit messages. */
const JUMP_RUN_BANK_MSGS = 0b110;
const DEFAULT_SONG_BPM = 120;

/** Message shape the current editor writes for the MC8 (keys in its order). */
export interface RawMsg {
  d1: number;
  d2: number;
  d3: number;
  d4: number;
  m: number;
  c: number;
  t: number;
  a: number;
  tg: number;
  mi: string;
}

export interface RawPreset {
  presetNum: number;
  bankNum: number;
  isExp: boolean;
  shortName: string;
  toggleName: string;
  longName: string;
  toToggle: boolean;
  toBlink: boolean;
  toMsgScroll: boolean;
  toggleGroup: number;
  msgArray: RawMsg[];
}

export interface RawBank {
  bankNumber: number;
  bankName: string;
  bankClearToggle: boolean;
  bankMsgArray: RawMsg[];
  presetArray: RawPreset[];
  expPresetArray: RawPreset[];
}

/** Pro message: d1..d18 in `data`, then the same keys as the MC8. */
export interface ProMsg {
  data: number[];
  m: number;
  c: number;
  t: number;
  a: number;
  tg: number;
  mi: string;
}

export interface ProPreset {
  presetNum: number;
  bankNum: number;
  isExp: boolean;
  shortName: string;
  toggleName: string;
  longName: string;
  shiftName: string;
  toToggle: boolean;
  toBlink: boolean;
  toMsgScroll: boolean;
  toggleGroup: number;
  ledColor: number;
  ledToggleColor: number;
  ledShiftColor: number;
  nameColor: number;
  nameToggleColor: number;
  nameShiftColor: number;
  backgroundColor: number;
  toggleBackgroundColor: number;
  shiftBackgroundColor: number;
  msgArray: ProMsg[];
}

export interface ProBank {
  bankNumber: number;
  bankName: string;
  bankClearToggle: boolean;
  bankMsgArray: ProMsg[];
  presetArray: ProPreset[];
  expPresetArray: ProPreset[];
  bankDescription: string;
  toDisplay: boolean;
  pageLimit: number;
  backgroundColor: number;
  textColor: number;
  isColorEnabled: boolean;
}

export interface BankFile {
  schemaVersion: 1;
  dumpType: 'singleBank';
  deviceModel: number;
  downloadDate: string;
  hash: number;
  data: { bank: RawBank | ProBank };
  description: string;
}

export interface ExportBank {
  /** 0-based bank number on the controller. */
  index: number;
  name: string;
  slug: string;
  plan: PlanBank;
}

const planBank = (n: number | string) => {
  const b = [...BANKS, ...BUILD_BANKS].find((x) => x.n === n);
  if (!b) throw new Error(`plan has no bank ${n}`);
  return b;
};

/**
 * The banks this export writes. Bank 4 is the song template (copy it to 5–28 in the editor).
 * Banks 31–38 only exist on the MC8 Pro.
 */
export const EXPORT_BANKS: ExportBank[] = [
  { index: 0, name: 'HOME', slug: 'home', plan: planBank(1) },
  { index: 1, name: 'LOOPER', slug: 'looper', plan: planBank(2) },
  { index: 2, name: 'TEXTURE', slug: 'texture', plan: planBank(3) },
  { index: 3, name: 'SONG TEMPLATE', slug: 'song-template', plan: planBank('4–28') },
  { index: 28, name: 'STEREO', slug: 'stereo', plan: planBank(29) },
  { index: 29, name: 'SETUP', slug: 'setup', plan: planBank(30) },
  { index: 30, name: 'METAL', slug: 'metal', plan: planBank(31) },
  { index: 31, name: 'HARDCORE', slug: 'hardcore', plan: planBank(32) },
  { index: 32, name: 'GRUNGE', slug: 'grunge', plan: planBank(33) },
  { index: 33, name: 'DOOM', slug: 'doom', plan: planBank(34) },
  { index: 34, name: 'PUNK', slug: 'punk', plan: planBank(35) },
  { index: 35, name: 'BASS', slug: 'bass', plan: planBank(36) },
  ...BUILD_BANKS.map((b, i) => ({ index: Number(b.n) - 1, name: b.name, slug: `build-${i + 1}`, plan: b })),
  // Lost + Found trial (plan v13). Banks 40–44 stay untouched.
  { index: 44, name: 'LAB LOST+FOUND', slug: 'lab-lost-found', plan: planBank(45) },
];

const MC8_BANKS = 30;

/** Settings a bank file cannot carry; set them by hand in Controller Settings. */
export const MANUAL_SETTINGS = [
  'Configure Omniports: Omniport 1 = MIDI Out – Standard (Type A), Omniport 2 = MIDI Out – Tip Active, Omniport 3 = Expression (then Calibrate, Voltage Divider), Omniport 4 = Expression (Hotone Ampero Press 25K; already Expression in the Nov 8 backup, Calibrate heel/toe once it is plugged in).',
  'Lost + Found trial only (from 2026-11-16, /gear/lost-found/trial): Omniport 4 = MIDI Out – Ring Active instead, then restart the MC8. The ready-made plan files put it back to Expression, so set it again after loading one. When the trial ends: Omniport 4 = Expression, restart, plug the Hotone back in and calibrate heel/toe.',
  'General Configuration: MIDI Channel 15, MIDI Clock Persist ON, Ignore MIDI Clock ON.',
  'MIDI Clock port settings: DIN (5-pin) checked, Omniports unchecked.',
  'Optional, for laptop editors (/editors): USB Virtual MIDI Ports = 2 and MIDI Thru Settings Matrix USB Device → Omniport, then restart. These come from the backup you build from, so a file built from a backup taken before you turned them on turns them off again.',
];

export const ALL_BANKS_FILE = 'MC8_All_Banks_Plan.json';

export const exportFileName = (b: ExportBank) => `MC8_Bank_${String(b.index + 1).padStart(2, '0')}_${b.slug}.json`;

export function mc8Hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return h;
}

export const hashMatches = (file: { hash?: unknown; data?: unknown }) => file.hash === mc8Hash(JSON.stringify(file.data));

/** Names must already be MC8-safe: anything else is a plan bug, not something to truncate silently. */
function mc8Name(s: string, max: number, what: string): string {
  if (!/^[\x20-\x7e]*$/.test(s)) throw new Error(`${what} "${s}" has non-ASCII characters`);
  if (s.length > max) throw new Error(`${what} "${s}" is longer than ${max} characters`);
  return s;
}

const emptyMsg = (m: number): RawMsg => ({ d1: 0, d2: 0, d3: 0, d4: 0, m, c: 1, t: 0, a: 0, tg: TOGGLE_BOTH, mi: '' });

function pad(msgs: Omit<RawMsg, 'm'>[], where: string, max: number = LIMITS.msgs): RawMsg[] {
  if (msgs.length > max) throw new Error(`${where}: ${msgs.length} messages (max ${max})`);
  return Array.from({ length: max }, (_, i) => (msgs[i] ? { ...msgs[i], m: i } : emptyMsg(i)));
}

/** Rebuild with the editor's key order (d1..d4, m, c, t, a, tg, mi). */
const ordered = (x: RawMsg): RawMsg => ({ d1: x.d1, d2: x.d2, d3: x.d3, d4: x.d4, m: x.m, c: x.c, t: x.t, a: x.a, tg: x.tg, mi: x.mi });

const firstInt = (v: unknown): number | null => {
  const m = String(v ?? '').match(/-?\d+/);
  return m ? Number(m[0]) : null;
};

/** Returns null for plan placeholders (type '…') that have no MC8 equivalent. */
export function encodeMsg(p: PlanMsg, ctx: 'preset' | 'bank', where: string, pro = true): Omit<RawMsg, 'm'> | null {
  if (p.type === '…') return null;
  const table = ctx === 'bank' ? BANK_TYPE : PRESET_TYPE;
  const t = table[p.type];
  if (!t) throw new Error(`${where}: message type "${p.type}" is not supported for ${ctx} messages`);

  let a: number;
  let tg = TOGGLE_BOTH;
  if (ctx === 'bank') {
    if (p.action !== 'On Bank Enter') throw new Error(`${where}: bank messages must be "On Bank Enter", got "${p.action}"`);
    a = BANK_ON_ENTER;
  } else {
    if (!(p.action in ACTION)) throw new Error(`${where}: action "${p.action}" is not valid on a preset`);
    a = ACTION[p.action];
    if (p.action === 'Pos 1') tg = TOGGLE_POS1;
    if (p.action === 'Pos 2') tg = TOGGLE_POS2;
  }

  let c = 1;
  if (p.device) {
    const ch = chOf(p.device);
    if (!ch) throw new Error(`${where}: ${p.device} has no planned MIDI channel`);
    c = ch;
  }
  const byte = (n: unknown, what: string) => {
    const v = typeof n === 'number' ? n : firstInt(n);
    if (v == null || v < 0 || v > 127) throw new Error(`${where}: ${what} "${n}" is not 0–127`);
    return v;
  };

  let d = [0, 0, 0, 0];
  let mi = asciiText(p.note ?? '', 48);
  switch (p.type) {
    case 'PC':
      d = [byte(p.n, 'PC number'), 0, 0, 0];
      break;
    case 'CC':
      d = [byte(p.n, 'CC number'), byte(p.v, 'CC value'), 0, 0];
      break;
    case 'Real Time': {
      const rt = REALTIME[String(p.v)];
      if (!rt) throw new Error(`${where}: Real Time "${p.v}" (expected Start/Stop/Continue)`);
      d = [rt, 0, 0, 0];
      break;
    }
    case 'MIDI Clock': {
      let bpm = firstInt(p.v);
      if (bpm == null) {
        bpm = DEFAULT_SONG_BPM;
        mi = asciiText(`set song BPM (${bpm} placeholder)`, 48);
      }
      if (bpm < 1 || bpm > 999) throw new Error(`${where}: BPM ${bpm} out of range`);
      d = [Math.floor(bpm / 100), bpm % 100, 0, 0];
      break;
    }
    case 'MIDI Clock Tap':
      break;
    case 'Bank Jump': {
      const bank = firstInt(p.v);
      if (bank == null || bank < 1 || bank > PRO_LIMITS.banks) throw new Error(`${where}: Bank Jump target "${p.v}"`);
      d = [bank - 1, 0, JUMP_RUN_BANK_MSGS, 0];
      break;
    }
    case 'Set Toggle': {
      if (ctx === 'bank') throw new Error(`${where}: Set Toggle is only encoded for presets`);
      const pos = SET_TOGGLE_POS[String(p.v)];
      const keys = p.keys ?? '';
      if (pos == null) throw new Error(`${where}: Set Toggle position "${p.v}" (expected Pos 1 / Pos 2)`);
      const max = pro ? PRO_LIMITS.presets : LIMITS.presets;
      if (!keys || [...keys].some((k) => k.charCodeAt(0) - 65 < 0 || k.charCodeAt(0) - 65 >= max)) throw new Error(`${where}: Set Toggle presets "${keys}"`);
      const st = setToggleBytes(keys, pos, pro);
      d = st.d;
      c = st.c;
      break;
    }
  }
  return { d1: d[0], d2: d[1], d3: d[2], d4: d[3], c, t, a, tg, mi };
}

const keyIndex = (key: string, presets: number = LIMITS.presets) => {
  const i = key.charCodeAt(0) - 65;
  if (key.length !== 1 || i < 0 || i >= presets) throw new Error(`preset key "${key}" is not A–${String.fromCharCode(64 + presets)}`);
  return i;
};

function presetJson(bank: number, i: number, p: PlanPreset | undefined, layout: Layout): RawPreset {
  const where = `bank ${bank + 1} preset ${String.fromCharCode(65 + i)}`;
  if (!p) {
    return {
      presetNum: i,
      bankNum: bank,
      isExp: false,
      shortName: 'EMPTY',
      toggleName: 'EMPTY',
      longName: '',
      toToggle: false,
      toBlink: false,
      toMsgScroll: false,
      toggleGroup: 0,
      msgArray: pad([], where),
    };
  }
  const name = mc8Name(p.name, LIMITS.shortName, `${where} name`);
  const on = `${name} ON`;
  const pro = layout.presets === PRO_LIMITS.presets;
  // A plain MC8 has 16 slots: where a scene does not fit, its stomp sync is the part to lose.
  const real = p.msgs.filter((m) => m.type !== '…');
  const fit = !pro && real.length > layout.msgs ? real.filter((m) => m.group !== 'stomp sync') : real;
  const msgs = fit.map((m) => encodeMsg(m, 'preset', where, pro)).filter((m): m is Omit<RawMsg, 'm'> => !!m);
  return {
    presetNum: i,
    bankNum: bank,
    isExp: false,
    shortName: name,
    toggleName: p.toggle && on.length <= LIMITS.toggleName ? on : name,
    longName: p.longName ? mc8Name(p.longName, LIMITS.longName, `${where} long name`) : name,
    toToggle: !!p.toggle,
    toBlink: false,
    toMsgScroll: false,
    toggleGroup: 0,
    msgArray: pad(msgs, where, layout.msgs).map(ordered),
  };
}

/** Editor "Scaling Factor" value for a signed curve: -20…-1 → 1…20, 0 → 0, +1…+20 → 21…40. */
export const scalingValue = (curve: number) => (curve === 0 ? 0 : curve < 0 ? 21 + curve : 20 + curve);

function expJson(bank: number, slot: number, e?: PlanExp): RawPreset {
  const where = `bank ${bank + 1} EXP${slot + 1}`;
  const msgs: Omit<RawMsg, 'm'>[] = (e?.targets ?? []).map((t) => {
    const c = chOf(t.device);
    if (!c) throw new Error(`${where}: ${t.device} has no planned MIDI channel`);
    const curve = t.curve ? firstInt(t.curve.replace(/^[^+\-\d]*/, '')) : null;
    if (curve != null && (curve < -20 || curve > 20)) throw new Error(`${where}: curve ${curve} out of range`);
    return {
      d1: t.cc,
      d2: t.min,
      d3: t.max,
      d4: curve ? scalingValue(curve) : 0,
      c,
      t: curve ? EXP_CC_CUSTOM : EXP_CC_LINEAR,
      a: 0,
      tg: TOGGLE_BOTH,
      mi: asciiText(t.note ?? '', 48),
    };
  });
  const name = e ? mc8Name(e.name, LIMITS.shortName, `${where} name`) : 'EXPRN';
  return {
    presetNum: slot,
    bankNum: bank,
    isExp: true,
    shortName: name,
    toggleName: name,
    longName: '',
    toToggle: false,
    toBlink: false,
    toMsgScroll: false,
    toggleGroup: 0,
    msgArray: pad(msgs, where).map(ordered),
  };
}

/** The plan bank in the plain MC8 layout; `layout` = PRO_LAYOUT allows A–X and 32 messages (the Pro encoder builds on this). */
export function bankJson(b: ExportBank, layout: Layout = MC8_LAYOUT): RawBank {
  const { plan, index } = b;
  const byIndex = new Map<number, PlanPreset>();
  for (const p of plan.presets) {
    const i = keyIndex(p.key, layout.presets);
    if (byIndex.has(i)) throw new Error(`bank ${index + 1}: preset ${p.key} defined twice`);
    byIndex.set(i, p);
  }
  const exps = new Map<number, PlanExp>();
  for (const e of plan.exp ?? []) {
    if (e.slot < 1 || e.slot > LIMITS.expPresets) throw new Error(`bank ${index + 1}: EXP slot ${e.slot} is not 1–4`);
    exps.set(e.slot - 1, e);
  }
  const where = `bank ${index + 1} enter messages`;
  const enter = (plan.onEnter ?? []).map((m) => encodeMsg(m, 'bank', where)).filter((m): m is Omit<RawMsg, 'm'> => !!m);
  return {
    bankNumber: index,
    bankName: mc8Name(b.name, LIMITS.bankName, `bank ${index + 1} name`),
    bankClearToggle: false,
    bankMsgArray: pad(enter, where).map(ordered),
    presetArray: Array.from({ length: layout.presets }, (_, i) => presetJson(index, i, byIndex.get(i), layout)),
    expPresetArray: Array.from({ length: LIMITS.expPresets }, (_, i) => expJson(index, i, exps.get(i))),
  };
}

// ───────────────────────────── MC8 Pro ─────────────────────────────

/** Factory-empty Pro message. Bank messages ship with d10 = 127. */
export const proEmptyMsg = (m: number, bank: boolean): ProMsg => ({
  data: Array.from({ length: PRO_LIMITS.dataBytes }, (_, i) => (bank && i === 9 ? 127 : 0)),
  m,
  c: 1,
  t: 0,
  a: 0,
  tg: TOGGLE_BOTH,
  mi: '',
});

function toPro(x: RawMsg, bank: boolean): ProMsg {
  const { data } = proEmptyMsg(x.m, bank);
  data.splice(0, 4, x.d1, x.d2, x.d3, x.d4);
  return { data, m: x.m, c: x.c, t: x.t, a: x.a, tg: x.tg, mi: x.mi };
}

const proMsgs = (msgs: RawMsg[], bank: boolean) =>
  Array.from({ length: PRO_LIMITS.msgs }, (_, i) => (msgs[i] && msgs[i].t ? toPro(msgs[i], bank) : proEmptyMsg(i, bank)));

export const proFactoryPreset = (bank: number, i: number, isExp: boolean): ProPreset => ({
  presetNum: i,
  bankNum: bank,
  isExp,
  shortName: 'EMPTY',
  toggleName: '',
  longName: '',
  shiftName: '',
  toToggle: false,
  toBlink: false,
  toMsgScroll: false,
  toggleGroup: 0,
  ledColor: 0,
  ledToggleColor: 0,
  ledShiftColor: 0,
  nameColor: 7,
  nameToggleColor: 7,
  nameShiftColor: 7,
  backgroundColor: 0,
  toggleBackgroundColor: 0,
  shiftBackgroundColor: 0,
  msgArray: Array.from({ length: PRO_LIMITS.msgs }, (_, m) => proEmptyMsg(m, false)),
});

export const proFactoryBank = (i: number): ProBank => ({
  bankNumber: i,
  bankName: '',
  bankClearToggle: false,
  bankMsgArray: Array.from({ length: PRO_LIMITS.msgs }, (_, m) => proEmptyMsg(m, true)),
  presetArray: Array.from({ length: PRO_LIMITS.presets }, (_, p) => proFactoryPreset(i, p, false)),
  expPresetArray: Array.from({ length: PRO_LIMITS.expPresets }, (_, p) => proFactoryPreset(i, p, true)),
  bankDescription: '',
  toDisplay: false,
  pageLimit: 0,
  backgroundColor: 127,
  textColor: 127,
  isColorEnabled: true,
});

const content = (p: RawPreset | ProPreset) => ({
  shortName: p.shortName,
  toggleName: p.toggleName,
  longName: p.longName,
  shiftName: '',
  toToggle: p.toToggle,
  toBlink: p.toBlink,
  toMsgScroll: p.toMsgScroll,
  toggleGroup: p.toggleGroup,
});

/**
 * The plan bank in Pro layout. `base` supplies colours and other Pro-only
 * fields (a template bank or the factory bank); presets the plan does not use
 * are reset to factory content.
 */
export function proBankJson(b: ExportBank, base: ProBank = proFactoryBank(b.index)): ProBank {
  const mc8 = bankJson(b, PRO_LAYOUT);
  const planned = new Set(b.plan.presets.map((p) => keyIndex(p.key, PRO_LAYOUT.presets)));
  const plannedExp = new Set((b.plan.exp ?? []).map((e) => e.slot - 1));
  const preset = (tp: ProPreset, i: number, isExp: boolean): ProPreset => {
    const used = isExp ? plannedExp.has(i) : planned.has(i);
    const src = used ? (isExp ? mc8.expPresetArray : mc8.presetArray)[i] : null;
    const f = proFactoryPreset(b.index, i, isExp);
    return {
      ...tp,
      presetNum: i,
      bankNum: b.index,
      isExp,
      ...content(src ?? f),
      msgArray: src ? proMsgs(src.msgArray, false) : f.msgArray,
    };
  };
  return {
    ...base,
    bankNumber: b.index,
    bankName: mc8.bankName,
    bankClearToggle: false,
    bankMsgArray: proMsgs(mc8.bankMsgArray, true),
    presetArray: base.presetArray.map((p, i) => preset(p, i, false)),
    expPresetArray: base.expPresetArray.map((p, i) => preset(p, i, true)),
  };
}

const sameKeys = (a: object, b: object) => Object.keys(a).join() === Object.keys(b).join();

/** Throws unless `bk` has exactly the Pro layout the encoder writes. */
function checkProBank(bk: any, i: number) {
  const f = proFactoryBank(i);
  const where = `template bank ${i + 1}`;
  if (!bk || !sameKeys(bk, f)) throw new Error(`${where} does not have the MC8 Pro bank fields`);
  const msgsOk = (arr: any) =>
    Array.isArray(arr) && arr.length === PRO_LIMITS.msgs && arr.every((m: any) => sameKeys(m, f.bankMsgArray[0]) && m.data.length === PRO_LIMITS.dataBytes);
  if (!msgsOk(bk.bankMsgArray)) throw new Error(`${where}: expected ${PRO_LIMITS.msgs} bank messages with ${PRO_LIMITS.dataBytes} data bytes`);
  for (const [arr, n] of [[bk.presetArray, PRO_LIMITS.presets], [bk.expPresetArray, PRO_LIMITS.expPresets]] as const) {
    if (!Array.isArray(arr) || arr.length !== n) throw new Error(`${where}: expected ${n} presets`);
    for (const p of arr) {
      if (!sameKeys(p, f.presetArray[0]) || !msgsOk(p.msgArray)) throw new Error(`${where} preset ${p?.presetNum}: unexpected MC8 Pro preset layout`);
    }
  }
}

export function bankFile(b: ExportBank, date = new Date(), model = MC8_PRO_MODEL): BankFile {
  if (model !== MC8_MODEL && model !== MC8_PRO_MODEL) throw new Error(`unsupported deviceModel ${model}`);
  if (model === MC8_MODEL && b.index >= MC8_BANKS) throw new Error(`bank ${b.index + 1} ${b.name} needs an MC8 Pro (the MC8 has ${MC8_BANKS} banks)`);
  const data = { bank: model === MC8_PRO_MODEL ? proBankJson(b) : bankJson(b) };
  return {
    schemaVersion: 1,
    dumpType: 'singleBank',
    deviceModel: model,
    downloadDate: date.toISOString(),
    hash: mc8Hash(JSON.stringify(data)),
    data,
    description: `Rig plan: bank ${b.index + 1} ${b.name} (generated by rig.dustandstars.space)`,
  };
}

/**
 * Full controller file built from a REAL "All Banks" backup (MC8 or MC8 Pro):
 * only the exported banks are replaced; every other bank and the controller
 * settings are kept exactly as they are in the template. Refuses anything else.
 */
export function mergeIntoBackup(template: any, date = new Date()): any {
  if (!template || typeof template !== 'object') throw new Error('template is not a JSON object');
  if (template.dumpType !== 'allBanks') throw new Error(`template dumpType is "${template.dumpType}", expected "allBanks" (Controller Backup → All Banks)`);
  const model = Number(template.deviceModel);
  if (model !== MC8_MODEL && model !== MC8_PRO_MODEL) {
    throw new Error(`template deviceModel is ${template.deviceModel}, expected ${MC8_MODEL} (MC8) or ${MC8_PRO_MODEL} (MC8 Pro)`);
  }
  const pro = model === MC8_PRO_MODEL;
  const count = pro ? PRO_LIMITS.banks : MC8_BANKS;
  const banks = template.data?.bankArray;
  if (!Array.isArray(banks) || banks.length !== count) throw new Error(`template data.bankArray must hold all ${count} ${pro ? 'MC8 Pro' : 'MC8'} banks`);
  banks.forEach((bk: any, i: number) => {
    if (bk?.bankNumber !== i) throw new Error(`template bank at position ${i} has bankNumber ${bk?.bankNumber}`);
  });
  const missing = EXPORT_BANKS.filter((b) => b.index >= count);
  if (missing.length) {
    throw new Error(`plan banks ${missing.map((b) => b.index + 1).join(', ')} need an MC8 Pro; this ${count}-bank backup has no room for them`);
  }
  if (pro) for (const b of EXPORT_BANKS) checkProBank(banks[b.index], b.index);
  const replaced = new Map<number, RawBank | ProBank>(EXPORT_BANKS.map((b) => [b.index, pro ? proBankJson(b, banks[b.index]) : bankJson(b)]));
  const data = { ...template.data, bankArray: banks.map((bk: any, i: number) => replaced.get(i) ?? bk) };
  return {
    ...template,
    downloadDate: date.toISOString(),
    hash: mc8Hash(JSON.stringify(data)),
    data,
    description: `Rig plan banks ${EXPORT_BANKS.map((b) => b.index + 1).join(', ')} merged into backup from ${template.downloadDate ?? 'unknown date'}`,
  };
}
