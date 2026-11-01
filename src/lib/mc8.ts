/**
 * Parse, decode and diff Morningstar MC8 backup JSON from the web editor.
 *
 * Morningstar publishes no schema. Layout per a real MC8 "All Banks" dump and
 * the community types in github.com/GriffinSauce/morningstar-config:
 *   { schemaVersion, dumpType, deviceModel, downloadDate, hash,
 *     data: { bankArray: [ { bankName, bankMsgArray, presetArray, expPresetArray } ] } }
 * Messages appear in three shapes depending on editor/firmware version:
 *   v1 { data1..data4, channel, type, action, toggle, msgInfo, msgNum }
 *   v2 { d1..d4, c, t, a, tg, mi, m }
 *   v3 { data: number[18], c, t, a, tg, mi, m }
 */
import { CHANNEL_MAP, gearById } from '../data/gear.ts';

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
  31: 'CC Sequence',
  32: 'CC Value Scroll',
  33: 'PC Number Scroll',
  34: 'PC Multi Channel',
  35: 'Keystroke',
  36: 'Utility',
  37: 'Fractal Integration',
  39: 'ML5R/ML5X',
  40: 'Relay Interface',
};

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

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUV';

export interface Msg {
  slot: number;
  type: number;
  action: number;
  toggle: number;
  channel: number;
  d: number[];
  info: string;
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

export function parseMsg(raw: Raw, fallbackSlot: number, formats?: Set<string>): Msg | null {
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
    type,
    action: num(raw.action ?? raw.a),
    toggle: num(raw.toggle ?? raw.tg),
    channel: num(raw.channel ?? raw.c),
    d,
    info: str(raw.msgInfo ?? raw.mi),
  };
}

function parseMsgs(arr: unknown, formats: Set<string>): Msg[] {
  if (!Array.isArray(arr)) return [];
  return arr.map((m, i) => parseMsg(m, i, formats)).filter((m): m is Msg => !!m);
}

function parsePreset(raw: Raw, i: number, formats: Set<string>): Preset {
  const index = num(raw.presetNum, i);
  return {
    index,
    letter: LETTERS[index] ?? String(index + 1),
    shortName: str(raw.shortName),
    toggleName: str(raw.toggleName),
    longName: str(raw.longName),
    toToggle: !!raw.toToggle,
    messages: parseMsgs(raw.msgArray, formats),
  };
}

function parseBank(raw: Raw, i: number, formats: Set<string>): Bank {
  const presets = Array.isArray(raw.presetArray) ? raw.presetArray : [];
  const exps = Array.isArray(raw.expPresetArray) ? raw.expPresetArray : [];
  return {
    index: num(raw.bankNumber, i),
    name: str(raw.bankName),
    bankMsgs: parseMsgs(raw.bankMsgArray, formats),
    presets: presets.map((p: Raw, j: number) => parsePreset(p, j, formats)),
    expPresets: exps.map((p: Raw, j: number) => {
      const e = parsePreset(p, j, formats);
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
  if (Array.isArray(data?.bankArray)) rawBanks = data.bankArray;
  else if (Array.isArray(data) && data.some((b: Raw) => b && Array.isArray(b.presetArray))) rawBanks = data;
  else if (Array.isArray(data?.presetArray)) rawBanks = [data];
  if (!rawBanks) throw new Error('No banks found — expected data.bankArray or a single bank with presetArray.');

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

export function describe(m: Msg): string {
  const t = TYPE_NAMES[m.type] ?? `Type ${m.type}`;
  const [d1, d2] = m.d;
  switch (m.type) {
    case 1:
      return `PC ${d1}`;
    case 2: {
      const name = ccName(m.channel, d1);
      return `CC ${d1} = ${d2}${name ? ` (${name})` : ''}`;
    }
    case 3:
    case 4:
      return `${t} ${d1} vel ${d2}`;
    default: {
      const nonZero = m.d.some((x) => x !== 0);
      return nonZero ? `${t} [${m.d.join(', ')}]` : t;
    }
  }
}

export function describeFull(m: Msg): string {
  const dev = m.channel ? deviceFor(m.channel) : null;
  const target = m.channel ? ` → ${dev ?? 'ch'} ${dev ? `(ch ${m.channel})` : m.channel}` : '';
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

const msgSig = (m: Msg) =>
  [ACTION_NAMES[m.action] ?? m.action, m.toggle ? TOGGLE_NAMES[m.toggle] ?? m.toggle : null, describeFull(m)]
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
    const where = `${bankLabel} · ${p.letter}${name ? ` "${name}"` : ''}`;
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
