/**
 * Parse, decode and diff Morningstar MC8 backup JSON from the web editor.
 *
 * Morningstar publishes no schema. The layout below is read from the editor's
 * own serializer (editor.morningstar.io, 2026) and matches a real 2021 MC8
 * "All Banks" dump (github.com/GriffinSauce/morningstar-config/examples):
 *   { schemaVersion: 1, dumpType: 'allBanks' | 'singleBank', deviceModel: 4 (MC8),
 *     downloadDate, hash, data: { bankArray: Bank[] } | { bank: Bank }, description? }
 *   Bank { bankNumber, bankName, bankClearToggle, bankMsgArray, presetArray, expPresetArray }
 * `hash` is a 32-bit string hash of JSON.stringify(data); the editor warns
 * ("data altered") when it does not match.
 * Messages appear in three shapes depending on editor/firmware version:
 *   v1 { data1..data4, channel, type, action, toggle, msgInfo, msgNum }
 *   v2 { d1..d4, c, t, a, tg, mi, m }          (current editor, MC8)
 *   v3 { data: number[18], c, t, a, tg, mi, m } (Pro models)
 * Preset, bank (enter/exit) and expression messages use three different type
 * tables, and bank messages use their own action codes.
 */
import { CHANNEL_MAP, gearById } from '../data/gear.ts';
import { keysShort, slotShort } from './mc8-keys.ts';

export type MsgCtx = 'preset' | 'bank' | 'exp';

/** Preset message types (editor enum `xr`). */
export const TYPE_NAMES: Record<number, string> = {
  1: 'PC',
  2: 'CC',
  3: 'Note On',
  4: 'Note Off',
  5: 'Real Time',
  6: 'SysEx',
  7: 'MIDI Clock',
  8: 'PC Scroll Up',
  9: 'PC Scroll Down',
  10: 'Bank Up',
  11: 'Bank Down',
  12: 'Bank Change Mode',
  13: 'Bank Jump',
  14: 'Toggle Page',
  15: 'Set Toggle',
  16: 'Set MIDI Thru',
  17: 'Select Exp Message',
  18: 'Looper Mode',
  19: 'Strymon Bank Up',
  20: 'Strymon Bank Down',
  21: 'Fractal Tuner',
  22: 'Toggle Preset',
  23: 'Delay',
  24: 'MIDI Clock Tap',
  25: 'Song Position',
  26: 'CC Waveform',
  27: 'Engage Preset',
  28: 'Kemper Tuner',
  29: 'Song Select',
  30: 'Set Display',
  31: 'CC Sequence',
  32: 'CC Value Scroll',
  33: 'PC Number Scroll',
  34: 'PC Multi Channel',
  35: 'Keystroke',
  36: 'Utility',
  37: 'Fractal Integration',
  38: 'NRPN',
  39: 'ML10X',
  40: 'Relay Switching',
  41: 'MIDI MMC',
  42: 'Trigger Messages',
  43: 'Focus Mode',
  44: 'Preset Rename',
  45: 'ML5R',
  46: 'Multi Engage/Bypass',
};

/** Bank enter/exit message types (editor enum `$l`). */
export const BANK_TYPE_NAMES: Record<number, string> = {
  1: 'PC',
  2: 'CC',
  3: 'Note On',
  4: 'Note Off',
  5: 'Real Time',
  6: 'Set Toggle',
  7: 'Select Exp Message',
  8: 'Strymon Bank Up',
  9: 'Strymon Bank Down',
  10: 'Delay',
  11: 'Song Position',
  12: 'Looper Mode',
  13: 'PC Scroll Up',
  14: 'PC Scroll Down',
  15: 'Engage Preset',
  16: 'Utility',
  17: 'PC Multi Channel',
  18: 'MIDI Clock',
  19: 'Relay Switching',
  20: 'MIDI MMC',
  21: 'Focus Mode',
  22: 'Bank Jump',
  23: 'Song Select',
  24: 'CC Waveform',
  25: 'CC Sequence',
  26: 'ML10X',
  27: 'Toggle Page',
  28: 'ML5R',
  29: 'SysEx',
  30: 'Multi Engage/Bypass',
};

/** Expression preset message types (editor enum `Uze`). */
export const EXP_TYPE_NAMES: Record<number, string> = {
  1: 'Exp CC',
  2: 'CC Toe Down',
  3: 'CC Heel Down',
  4: 'Toggle Channel Toe Down',
  5: 'Toggle CC Toe Down',
  6: 'CC On Engage',
  7: 'CC On Disengage',
  8: 'PC On Engage',
  9: 'PC On Disengage',
  10: 'PC Toe Down',
  11: 'PC Heel Down',
  12: 'Pitch Bend',
  13: 'Exp CC (custom curve)',
  14: 'Waveform Engine Speed',
  15: 'Sequencer Engine Speed',
  16: 'Utility',
};

export const BANK_ACTION_NAMES = [
  'Nothing',
  'On Enter Bank',
  'On Exit Bank',
  'On Enter Bank (once)',
  'On Exit Bank (once)',
  'On Enter Bank · Page 1',
  'On Enter Bank · Page 2',
  'On Toggle Page · Page 1',
  'On Toggle Page · Page 2',
];

export const REALTIME_NAMES = ['Nothing', 'Start', 'Stop', 'Continue'];

export const ACTION_NAMES = [
  '—',
  'Press',
  'Release',
  'Long Press',
  'Long Press Release',
  'Double Tap',
  'Double Tap Release',
  'Long Double Tap',
  'Long Double Tap Release',
  'Release All',
  'Long Press Scroll',
  'On Disengage',
  'On First Engage',
  'On First Engage (only)',
];

export const TOGGLE_NAMES = ['Pos 1', 'Pos 2', 'Both', 'Shift'];

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWX';

export interface Msg {
  slot: number;
  /** Which type/action table applies. Missing on snapshots stored before Nov 2026 (= 'preset'). */
  ctx?: MsgCtx;
  type: number;
  action: number;
  toggle: number;
  channel: number;
  d: number[];
  info: string;
  /** Set on v3 (Pro) Set Toggle messages, which pack their data differently from the MC8. */
  pro?: boolean;
}

export interface Preset {
  index: number;
  letter: string;
  shortName: string;
  toggleName: string;
  longName: string;
  toToggle: boolean;
  messages: Msg[];
}

export interface Bank {
  index: number;
  name: string;
  bankMsgs: Msg[];
  presets: Preset[];
  expPresets: Preset[];
}

export interface Snapshot {
  format: 'v1' | 'v2' | 'v3' | 'mixed' | 'empty';
  dumpType: string;
  deviceModel: number | null;
  downloadDate: string | null;
  hash: string | null;
  banks: Bank[];
}

type Raw = Record<string, any>;

const num = (v: unknown, fallback = 0): number => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

function msgFormat(raw: Raw): 'v1' | 'v2' | 'v3' | null {
  if (Array.isArray(raw.data)) return 'v3';
  if ('d1' in raw || 't' in raw) return 'v2';
  if ('data1' in raw || 'type' in raw) return 'v1';
  return null;
}

export function parseMsg(raw: Raw, fallbackSlot: number, formats?: Set<string>, ctx: MsgCtx = 'preset'): Msg | null {
  if (!raw || typeof raw !== 'object') return null;
  const fmt = msgFormat(raw);
  if (fmt && formats) formats.add(fmt);
  const type = num(raw.type ?? raw.t);
  if (!type) return null;
  const d = Array.isArray(raw.data)
    ? raw.data.slice(0, 4).map((x: unknown) => num(x))
    : [raw.data1 ?? raw.d1, raw.data2 ?? raw.d2, raw.data3 ?? raw.d3, raw.data4 ?? raw.d4].map((x) => num(x));
  return {
    slot: num(raw.msgNum ?? raw.m, fallbackSlot),
    ctx,
    type,
    action: num(raw.action ?? raw.a),
    toggle: num(raw.toggle ?? raw.tg),
    channel: num(raw.channel ?? raw.c),
    d,
    info: str(raw.msgInfo ?? raw.mi),
    ...(fmt === 'v3' && ctx === 'preset' && type === 15 ? { pro: true } : {}),
  };
}

function parseMsgs(arr: unknown, formats: Set<string>, ctx: MsgCtx): Msg[] {
  if (!Array.isArray(arr)) return [];
  return arr.map((m, i) => parseMsg(m, i, formats, ctx)).filter((m): m is Msg => !!m);
}

function parsePreset(raw: Raw, i: number, formats: Set<string>, ctx: MsgCtx = 'preset'): Preset {
  const index = num(raw.presetNum, i);
  return {
    index,
    letter: LETTERS[index] ?? String(index + 1),
    shortName: str(raw.shortName),
    toggleName: str(raw.toggleName),
    longName: str(raw.longName),
    toToggle: !!raw.toToggle,
    messages: parseMsgs(raw.msgArray, formats, ctx),
  };
}

function parseBank(raw: Raw, i: number, formats: Set<string>): Bank {
  const presets = Array.isArray(raw.presetArray) ? raw.presetArray : [];
  const exps = Array.isArray(raw.expPresetArray) ? raw.expPresetArray : [];
  return {
    index: num(raw.bankNumber, i),
    name: str(raw.bankName),
    bankMsgs: parseMsgs(raw.bankMsgArray, formats, 'bank'),
    presets: presets.map((p: Raw, j: number) => parsePreset(p, j, formats)),
    expPresets: exps.map((p: Raw, j: number) => {
      const e = parsePreset(p, j, formats, 'exp');
      e.letter = `EXP${j + 1}`;
      return e;
    }),
  };
}

export function parseBackup(input: string | Raw): Snapshot {
  let root: Raw;
  if (typeof input === 'string') {
    try {
      root = JSON.parse(input);
    } catch {
      throw new Error('File is not valid JSON.');
    }
  } else root = input;
  if (!root || typeof root !== 'object') throw new Error('File is not an MC8 backup.');

  const data = root.data ?? root;
  let rawBanks: Raw[] | null = null;
  if (Array.isArray(data?.bankArray)) rawBanks = data.bankArray.filter((b: unknown) => b != null);
  else if (Array.isArray(data?.bank?.presetArray)) rawBanks = [data.bank];
  else if (Array.isArray(data) && data.some((b: Raw) => b && Array.isArray(b.presetArray))) rawBanks = data;
  else if (Array.isArray(data?.presetArray)) rawBanks = [data];
  if (!rawBanks) throw new Error('No banks found — expected data.bankArray, data.bank or a single bank with presetArray.');

  const formats = new Set<string>();
  const banks = rawBanks.map((b, i) => parseBank(b ?? {}, i, formats));
  const format = formats.size === 0 ? 'empty' : formats.size > 1 ? 'mixed' : ([...formats][0] as Snapshot['format']);
  return {
    format,
    dumpType: str(root.dumpType) || (rawBanks.length === 1 ? 'bank' : 'allBanks'),
    deviceModel: root.deviceModel != null ? num(root.deviceModel) : null,
    downloadDate: str(root.downloadDate) || null,
    hash: root.hash != null ? String(root.hash) : null,
    banks,
  };
}

/** Thru matrix sources and destinations as named in an MC8 Pro All Banks backup (controller settings). */
export const THRU_PORTS = ['usbHost', 'usbDevice', 'din5', 'mm35', 'omniport', 'bluetooth'] as const;
export type ThruPort = (typeof THRU_PORTS)[number];

export interface UsbPassThrough {
  /** False when the file has no MC8 Pro thru matrix (bank file, plain MC8). */
  found: boolean;
  /** USB Device (the computer) → each output. */
  to: Record<Exclude<ThruPort, 'usbDevice'>, boolean>;
  /** "USB Virtual MIDI Ports": how many of the 4 USB ports are active. */
  virtualPorts: number | null;
}

/** Where a backup relays MIDI from the computer, read from controller_settings. */
export function usbPassThrough(root: Raw): UsbPassThrough {
  const off = { usbHost: false, din5: false, mm35: false, omniport: false, bluetooth: false };
  const cs = root?.data?.controller_settings?.data?.controller_settings?.data;
  const row = cs?.midiThruMatrix?.data?.usbDevice;
  if (!row || typeof row !== 'object') return { found: false, to: off, virtualPorts: null };
  const to = { ...off };
  for (const k of Object.keys(off) as (keyof typeof off)[]) to[k] = row[k] === true;
  return { found: true, to, virtualPorts: cs.numMidiCable != null ? num(cs.numMidiCable) : null };
}

// ───────────────────────────── Decoding ─────────────────────────────

export function deviceFor(channel: number): string | null {
  const id = CHANNEL_MAP[channel];
  return id ? gearById(id)?.name ?? id : null;
}

/**
 * Catalog CC keys are a number, a pair ('22 / 23' with param 'Volume L / R')
 * or a range ('50–57'). A pair resolves to its own side's label.
 */
export function ccLabel(key: number | string, param: string, n: number): string | null {
  if (typeof key === 'number') return key === n ? param : null;
  const pair = key.split('/').map((s) => Number(s.trim()));
  if (pair.length === 2 && pair.every(Number.isFinite)) {
    const side = pair.indexOf(n);
    if (side < 0) return null;
    const m = param.match(/^(.*\S)\s+L\s*\/\s*R$/);
    return m ? `${m[1]} ${side === 0 ? 'L' : 'R'}` : param;
  }
  const range = key.split(/[–-]/).map((s) => Number(s.trim()));
  if (range.length === 2 && range.every(Number.isFinite)) return n >= range[0] && n <= range[1] ? param : null;
  return Number(key) === n ? param : null;
}

function ccName(channel: number, n: number): string | null {
  const id = CHANNEL_MAP[channel];
  for (const c of gearById(id ?? '')?.midi?.ccs ?? []) {
    const label = ccLabel(c.cc, c.param, n);
    if (label) return label;
  }
  return null;
}

export function typeName(m: Pick<Msg, 'type' | 'ctx'>): string {
  const table = m.ctx === 'bank' ? BANK_TYPE_NAMES : m.ctx === 'exp' ? EXP_TYPE_NAMES : TYPE_NAMES;
  return table[m.type] ?? `Type ${m.type}`;
}

export function actionName(m: Pick<Msg, 'action' | 'ctx'>): string {
  if (m.ctx === 'bank') return BANK_ACTION_NAMES[m.action] ?? String(m.action);
  if (m.ctx === 'exp') return m.action === 0 ? 'Expression' : String(m.action);
  return ACTION_NAMES[m.action] ?? String(m.action);
}

/** Editor "Scaling Factor" option value → signed curve (-20…+20). */
export const curveOf = (v: number) => (v === 0 ? 0 : v <= 20 ? v - 21 : v - 20);

/** Set Toggle "Toggle Position" options (editor `u$e`). */
export const SET_TOGGLE_NAMES: Record<number, string> = {
  0: 'Pos 1 (Dis-engage Toggle)',
  1: 'Pos 2 (Engage Toggle)',
  2: 'Toggle',
  3: 'Shift',
  4: 'Unshift',
  5: 'Shift+',
  6: 'Set Toggle',
  7: 'Shift Hold',
};

/** Presets and position a Set Toggle message targets (inverse of the editor's packing, see mc8-export setToggleBytes). */
export function setToggleOf(m: Pick<Msg, 'd' | 'channel' | 'pro'>): { keys: string[]; pos: number } {
  const [d1, d2, d3, d4] = m.d;
  const ch = m.channel - 1;
  const bits = m.pro
    ? [d1, d2, d3].flatMap((b) => Array.from({ length: 7 }, (_, k) => (b >> k) & 1)).concat([0, 1, 2].map((k) => (d4 >> k) & 1))
    : [
        ...Array.from({ length: 6 }, (_, k) => (d1 >> (k + 1)) & 1),
        ...Array.from({ length: 7 }, (_, k) => (d2 >> k) & 1),
        ...[0, 1, 2, 4, 5, 6].map((k) => (d3 >> k) & 1),
        ...[0, 1, 2].map((k) => (ch >> k) & 1),
      ];
  const pos = m.pro ? ch & 15 : (((ch >> 3) & 1) << 2) | (((d3 >> 3) & 1) << 1) | (d1 & 1);
  return { keys: bits.flatMap((b, i) => (b ? [LETTERS[i]] : [])), pos };
}

export function describe(m: Msg): string {
  const t = typeName(m);
  const [d1, d2, d3, d4] = m.d;
  const ccLine = () => {
    const name = ccName(m.channel, d1);
    return `CC ${d1} = ${d2}${name ? ` (${name})` : ''}`;
  };
  if (m.ctx === 'exp') {
    if (m.type === 1 || m.type === 13) {
      const name = ccName(m.channel, d1);
      const curve = m.type === 13 ? ` curve ${curveOf(d4) > 0 ? '+' : ''}${curveOf(d4)}` : '';
      return `Exp CC ${d1} ${d2}–${d3}${curve}${name ? ` (${name})` : ''}`;
    }
  } else {
    const bank = m.ctx === 'bank';
    switch (t) {
      case 'PC':
        return `PC ${d1}`;
      case 'CC':
        return ccLine();
      case 'Note On':
      case 'Note Off':
        return `${t} ${d1} vel ${d2}`;
      case 'Real Time':
        return `Real Time ${REALTIME_NAMES[d1] ?? d1}`;
      case 'MIDI Clock': {
        const bpm = d1 * 100 + d2;
        const kind = d3 & 1 | ((d3 >> 4) & 3) << 1;
        if (kind === 0) return bpm === 0 ? 'MIDI Clock stop' : `MIDI Clock ${bpm} BPM`;
        return `MIDI Clock [${m.d.join(', ')}]`;
      }
      case 'MIDI Clock Tap':
        return t;
      case 'Bank Jump':
        if (!bank && d2 >= 125) return `Bank Jump → last used${d2 === 127 ? ' bank' : ' bank/page'}`;
        return `Bank Jump → bank ${d1 + 1}${(d3 & 6) !== 6 ? ' (skips bank messages)' : ''}`;
      case 'Set Toggle': {
        if (bank) break;
        const { keys, pos } = setToggleOf(m);
        return `Set Toggle ${keysShort(keys, ', ') || '(none)'} → ${SET_TOGGLE_NAMES[pos] ?? `position ${pos}`}`;
      }
    }
  }
  const nonZero = m.d.some((x) => x !== 0);
  return nonZero ? `${t} [${m.d.join(', ')}]` : t;
}

const CHANNEL_TYPES = new Set(['PC', 'CC', 'Note On', 'Note Off', 'PC Multi Channel', 'Song Select', 'Song Position']);
const hasChannel = (m: Msg) => (m.ctx === 'exp' ? m.type !== 0 : CHANNEL_TYPES.has(typeName(m)));

export function describeFull(m: Msg): string {
  const dev = m.channel ? deviceFor(m.channel) : null;
  const target = m.channel && hasChannel(m) ? ` → ${dev ?? 'ch'} ${dev ? `(ch ${m.channel})` : m.channel}` : '';
  return `${describe(m)}${target}`;
}

export const msgCount = (s: Snapshot) =>
  s.banks.reduce(
    (n, b) =>
      n +
      b.bankMsgs.length +
      b.presets.reduce((k, p) => k + p.messages.length, 0) +
      b.expPresets.reduce((k, p) => k + p.messages.length, 0),
    0,
  );

export const isUsed = (p: Preset) => p.messages.length > 0;

export const presetRef = (bankIndex: number, letter: string) => `mc8:${bankIndex + 1}${letter}`;

// ───────────────────────────── Diff ─────────────────────────────

export interface Change {
  kind: 'added' | 'removed' | 'changed';
  where: string;
  ref?: string;
  field: string;
  before?: string;
  after?: string;
}

export const msgSig = (m: Msg) =>
  [actionName(m), m.toggle !== 2 ? TOGGLE_NAMES[m.toggle] ?? m.toggle : null, describeFull(m)]
    .filter((x) => x != null)
    .join(' · ');

function diffMsgs(a: Msg[], b: Msg[], where: string, ref: string | undefined, out: Change[]) {
  const bySlot = (list: Msg[]) => new Map(list.map((m) => [m.slot, m]));
  const A = bySlot(a);
  const B = bySlot(b);
  const slots = [...new Set([...A.keys(), ...B.keys()])].sort((x, y) => x - y);
  for (const s of slots) {
    const x = A.get(s);
    const y = B.get(s);
    const field = `msg ${s + 1}`;
    if (x && !y) out.push({ kind: 'removed', where, ref, field, before: msgSig(x) });
    else if (!x && y) out.push({ kind: 'added', where, ref, field, after: msgSig(y) });
    else if (x && y && msgSig(x) !== msgSig(y)) out.push({ kind: 'changed', where, ref, field, before: msgSig(x), after: msgSig(y) });
  }
}

function diffField(where: string, ref: string | undefined, field: string, a: string, b: string, out: Change[]) {
  if (a === b) return;
  out.push({ kind: a && !b ? 'removed' : !a && b ? 'added' : 'changed', where, ref, field, before: a || undefined, after: b || undefined });
}

function diffPresets(a: Preset[], b: Preset[], bankLabel: string, bankIndex: number, out: Change[]) {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const x = a[i];
    const y = b[i];
    const p = (y ?? x)!;
    const name = y?.shortName || x?.shortName;
    const where = `${bankLabel} · ${slotShort(p.letter)}${name ? ` "${name}"` : ''}`;
    const ref = p.letter.startsWith('EXP') ? undefined : presetRef(bankIndex, p.letter);
    diffField(where, ref, 'short name', x?.shortName ?? '', y?.shortName ?? '', out);
    diffField(where, ref, 'toggle name', x?.toggleName ?? '', y?.toggleName ?? '', out);
    diffField(where, ref, 'long name', x?.longName ?? '', y?.longName ?? '', out);
    diffField(where, ref, 'toggle mode', x?.toToggle ? 'on' : '', y?.toToggle ? 'on' : '', out);
    diffMsgs(x?.messages ?? [], y?.messages ?? [], where, ref, out);
  }
}

export function diffSnapshots(a: Snapshot, b: Snapshot): Change[] {
  const out: Change[] = [];
  const n = Math.max(a.banks.length, b.banks.length);
  for (let i = 0; i < n; i++) {
    const x = a.banks[i];
    const y = b.banks[i];
    const idx = (y ?? x)!.index;
    const label = `Bank ${idx + 1}${y?.name || x?.name ? ` "${y?.name || x?.name}"` : ''}`;
    diffField(label, undefined, 'bank name', x?.name ?? '', y?.name ?? '', out);
    diffMsgs(x?.bankMsgs ?? [], y?.bankMsgs ?? [], `${label} · bank messages`, undefined, out);
    diffPresets(x?.presets ?? [], y?.presets ?? [], label, idx, out);
    diffPresets(x?.expPresets ?? [], y?.expPresets ?? [], label, idx, out);
  }
  return out;
}
