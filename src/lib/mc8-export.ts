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
 *
 * Controller settings (Omniport modes, clock ports, channel) are NOT written:
 * the editor stores them in a large `controller_settings_all` block that only a
 * real All Banks backup can supply. See MANUAL_SETTINGS.
 */
import { BANKS, chOf, type PlanBank, type PlanExp, type PlanMsg, type PlanPreset } from '../data/mc8.ts';

export const MC8_MODEL = 4;
export const LIMITS = { presets: 22, expPresets: 4, msgs: 16, shortName: 10, toggleName: 10, longName: 24, bankName: 24 } as const;

/** Preset message types (editor enum `xr`). */
const PRESET_TYPE: Record<string, number> = { PC: 1, CC: 2, 'Real Time': 5, 'MIDI Clock': 7, 'Bank Jump': 13, 'MIDI Clock Tap': 24 };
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

export interface BankFile {
  schemaVersion: 1;
  dumpType: 'singleBank';
  deviceModel: number;
  downloadDate: string;
  hash: number;
  data: { bank: RawBank };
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
  const b = BANKS.find((x) => x.n === n);
  if (!b) throw new Error(`plan has no bank ${n}`);
  return b;
};

/** The banks this export writes. Bank 4 is the song template (copy it to 5–28 in the editor). */
export const EXPORT_BANKS: ExportBank[] = [
  { index: 0, name: 'HOME', slug: 'home', plan: planBank(1) },
  { index: 1, name: 'LOOPER', slug: 'looper', plan: planBank(2) },
  { index: 2, name: 'TEXTURE', slug: 'texture', plan: planBank(3) },
  { index: 3, name: 'SONG TEMPLATE', slug: 'song-template', plan: planBank('4–28') },
  { index: 29, name: 'SETUP', slug: 'setup', plan: planBank(30) },
];

/** Settings a bank file cannot carry; set them by hand in Controller Settings. */
export const MANUAL_SETTINGS = [
  'Configure Omniports: Omniport 1 = MIDI Out – Standard (Type A), Omniport 2 = MIDI Out – Tip Active, Omniport 3 = Expression (then Calibrate, Voltage Divider).',
  'General Configuration: MIDI Channel 15, MIDI Clock Persist ON, Ignore MIDI Clock ON.',
  'MIDI Clock port settings: DIN (5-pin) checked, Omniports unchecked.',
];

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

const SUBS: Record<string, string> = {
  '−': '-',
  '–': '-',
  '—': '-',
  '÷': '/',
  '×': 'x',
  '→': '>',
  '◂': '<',
  '▶': '>',
  '’': "'",
  '‘': "'",
  '“': '"',
  '”': '"',
  '…': '...',
};

/** Free text (message info) → printable ASCII, cut to `max`. */
export function asciiText(s: string, max: number): string {
  return [...s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')]
    .map((ch) => SUBS[ch] ?? ch)
    .join('')
    .replace(/[^\x20-\x7e]/g, '')
    .trim()
    .slice(0, max);
}

/** Names must already be MC8-safe: anything else is a plan bug, not something to truncate silently. */
function mc8Name(s: string, max: number, what: string): string {
  if (!/^[\x20-\x7e]*$/.test(s)) throw new Error(`${what} "${s}" has non-ASCII characters`);
  if (s.length > max) throw new Error(`${what} "${s}" is longer than ${max} characters`);
  return s;
}

const emptyMsg = (m: number): RawMsg => ({ d1: 0, d2: 0, d3: 0, d4: 0, m, c: 1, t: 0, a: 0, tg: TOGGLE_BOTH, mi: '' });

function pad(msgs: Omit<RawMsg, 'm'>[], where: string): RawMsg[] {
  if (msgs.length > LIMITS.msgs) throw new Error(`${where}: ${msgs.length} messages (MC8 max ${LIMITS.msgs})`);
  return Array.from({ length: LIMITS.msgs }, (_, i) => (msgs[i] ? { ...msgs[i], m: i } : emptyMsg(i)));
}

/** Rebuild with the editor's key order (d1..d4, m, c, t, a, tg, mi). */
const ordered = (x: RawMsg): RawMsg => ({ d1: x.d1, d2: x.d2, d3: x.d3, d4: x.d4, m: x.m, c: x.c, t: x.t, a: x.a, tg: x.tg, mi: x.mi });

const firstInt = (v: unknown): number | null => {
  const m = String(v ?? '').match(/-?\d+/);
  return m ? Number(m[0]) : null;
};

/** Returns null for plan placeholders (type '…') that have no MC8 equivalent. */
export function encodeMsg(p: PlanMsg, ctx: 'preset' | 'bank', where: string): Omit<RawMsg, 'm'> | null {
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
      if (bank == null || bank < 1 || bank > 30) throw new Error(`${where}: Bank Jump target "${p.v}"`);
      d = [bank - 1, 0, JUMP_RUN_BANK_MSGS, 0];
      break;
    }
  }
  return { d1: d[0], d2: d[1], d3: d[2], d4: d[3], c, t, a, tg, mi };
}

const keyIndex = (key: string) => {
  const i = key.charCodeAt(0) - 65;
  if (key.length !== 1 || i < 0 || i >= LIMITS.presets) throw new Error(`preset key "${key}" is not A–V`);
  return i;
};

function presetJson(bank: number, i: number, p?: PlanPreset): RawPreset {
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
  const msgs = p.msgs.map((m) => encodeMsg(m, 'preset', where)).filter((m): m is Omit<RawMsg, 'm'> => !!m);
  return {
    presetNum: i,
    bankNum: bank,
    isExp: false,
    shortName: name,
    toggleName: p.toggle && on.length <= LIMITS.toggleName ? on : name,
    longName: name,
    toToggle: !!p.toggle,
    toBlink: false,
    toMsgScroll: false,
    toggleGroup: 0,
    msgArray: pad(msgs, where).map(ordered),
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

export function bankJson(b: ExportBank): RawBank {
  const { plan, index } = b;
  const byIndex = new Map<number, PlanPreset>();
  for (const p of plan.presets) {
    const i = keyIndex(p.key);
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
    presetArray: Array.from({ length: LIMITS.presets }, (_, i) => presetJson(index, i, byIndex.get(i))),
    expPresetArray: Array.from({ length: LIMITS.expPresets }, (_, i) => expJson(index, i, exps.get(i))),
  };
}

export function bankFile(b: ExportBank, date = new Date()): BankFile {
  const data = { bank: bankJson(b) };
  return {
    schemaVersion: 1,
    dumpType: 'singleBank',
    deviceModel: MC8_MODEL,
    downloadDate: date.toISOString(),
    hash: mc8Hash(JSON.stringify(data)),
    data,
    description: `Rig plan: bank ${b.index + 1} ${b.name} (generated by rig.dustandstars.space)`,
  };
}

/**
 * Full controller file built from a REAL "All Banks" backup: only the exported
 * banks are replaced; every other bank and the controller settings are kept
 * exactly as they are in the template. Refuses anything else.
 */
export function mergeIntoBackup(template: any, date = new Date()): any {
  if (!template || typeof template !== 'object') throw new Error('template is not a JSON object');
  if (template.dumpType !== 'allBanks') throw new Error(`template dumpType is "${template.dumpType}", expected "allBanks" (Controller Backup → All Banks)`);
  if (Number(template.deviceModel) !== MC8_MODEL) throw new Error(`template deviceModel is ${template.deviceModel}, expected ${MC8_MODEL} (MC8)`);
  const banks = template.data?.bankArray;
  if (!Array.isArray(banks) || banks.length !== 30) throw new Error('template data.bankArray must hold all 30 MC8 banks');
  banks.forEach((bk: any, i: number) => {
    if (bk?.bankNumber !== i) throw new Error(`template bank at position ${i} has bankNumber ${bk?.bankNumber}`);
  });
  const replaced = new Map(EXPORT_BANKS.map((b) => [b.index, bankJson(b)]));
  const data = { ...template.data, bankArray: banks.map((bk: any, i: number) => replaced.get(i) ?? bk) };
  return {
    ...template,
    downloadDate: date.toISOString(),
    hash: mc8Hash(JSON.stringify(data)),
    data,
    description: `Rig plan banks ${EXPORT_BANKS.map((b) => b.index + 1).join(', ')} merged into backup from ${template.downloadDate ?? 'unknown date'}`,
  };
}
