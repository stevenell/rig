/**
 * Lab notes: findings written at the pedalboard on /mc8/lab/<bank> and read
 * back later (the inbox, `npm run lab:notes`) to write the next MC8 plan.
 * Table rig_lab_notes (db/lab.sql); rig_notes is separate and untouched.
 *
 * Pure helpers only (validation, grouping, the Markdown export) and no data
 * imports, so the phone page script and the tests can both use them.
 *
 * Stored keys and combos are plan keys A–X ('F', 'A C F R'); what the reader
 * sees is the page and the switch letter printed on the MC8 (src/lib/mc8-keys.ts).
 */
import { bankButtonText, comboShort, parseKeys } from './mc8-keys.ts';

export const LAB_VERDICTS = ['keep', 'change', 'drop'] as const;
export type LabVerdict = (typeof LAB_VERDICTS)[number];

export const LAB_STATUSES = ['open', 'applied', 'wontfix'] as const;
export type LabStatus = (typeof LAB_STATUSES)[number];

export const VERDICT_LABEL: Record<LabVerdict, string> = { keep: 'Keep', change: 'Change', drop: 'Drop' };
export const STATUS_LABEL: Record<LabStatus, string> = { open: 'Open', applied: 'Applied', wontfix: 'Won\u2019t fix' };

/** MC8 Pro: 128 banks, 24 presets A–X in three pages of 8. */
export const LAB_KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWX';
export const LAB_BANKS_MAX = 128;
export const LAB_LIMITS = { body: 4000, endedOn: 24, endedKnob: 40, endedValue: 120 } as const;

/** Knob positions offered as one-tap values, 7 o'clock (minimum) to 5 o'clock (maximum). */
export const LAB_CLOCK = [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5].map((h) => (h === 12 ? 'noon' : `${h} o'clock`));

export const isLabVerdict = (s: string): s is LabVerdict => (LAB_VERDICTS as readonly string[]).includes(s);
export const isLabStatus = (s: string): s is LabStatus => (LAB_STATUSES as readonly string[]).includes(s);

export type EndedOn = Record<string, string>;

/** What the API validates and the db helpers write. */
export interface LabNoteFields {
  /** mc8:41 | mc8:41F | gear:<id> | exp:<experiment>/<trial> */
  ref: string;
  bank: number | null;
  /** Main key the note attaches to; null = a note on the whole bank. */
  key: string | null;
  /** Gear id of the pedal the finding is about, or ''. */
  gear: string;
  /** Keys that were on when judged, in A–X order: 'A C F R'. */
  combo: string;
  verdict: LabVerdict | '';
  rating: number | null;
  body: string;
  /** '<gear id>.<knob>' → where it ended up: { 'moho.fuzz': "10 o'clock", 'acs1.gate': '7.3' } */
  ended_on: EndedOn;
  status: LabStatus;
  /** Plan version on the MC8 when the note was written. */
  plan_seen: string;
  /** Plan version that applied it, e.g. v13; only with status applied. */
  applied_in: string;
  recording_id: string | null;
}

export interface LabNote extends LabNoteFields {
  id: string;
  created_at: string;
  updated_at: string;
}

// ───────────────────────────── refs, keys, pages ─────────────────────────────

export const labRef = (bank: number, key?: string | null) => `mc8:${bank}${key ?? ''}`;

/** 'mc8:41F' → { bank: 41, key: 'F' }; 'mc8:41' → { bank: 41, key: null }; anything else → null. */
export function parseLabRef(ref: string): { bank: number; key: string | null } | null {
  const m = /^mc8:(\d{1,3})([A-X])?$/.exec(ref);
  if (!m) return null;
  const bank = Number(m[1]);
  return bank >= 1 && bank <= LAB_BANKS_MAX ? { bank, key: m[2] ?? null } : null;
}

/**
 * What was typed or tapped → the stored combo: unique plan keys in A–X order.
 * 'p1 F, p1 A, p3 B' → 'A F R'; plan keys are taken as they are ('f, a  C a' → 'A C F').
 * null when a token is not a key.
 */
export function normalizeCombo(s: string): string | null {
  const keys = parseKeys(s);
  if (!keys) return null;
  return [...LAB_KEYS].filter((k) => keys.includes(k)).join(' ');
}

/**
 * One MC8 page as the switches sit on the controller: E F G H on the top row,
 * A B C D on the bottom row (page 0); pages 1 and 2 hold the next eight plan
 * keys each, on the same switches.
 */
export function pageRows(page: number): string[][] {
  const k = LAB_KEYS.slice(page * 8, page * 8 + 8);
  return [[...k.slice(4, 8)], [...k.slice(0, 4)]];
}

export const pageOfKey = (key: string) => Math.floor(LAB_KEYS.indexOf(key) / 8);

/** 'v11' → 'v12'; anything without a number comes back unchanged. */
export const nextVersion = (v: string) => v.replace(/\d+/, (n) => String(Number(n) + 1));

// ───────────────────────────── ended on ─────────────────────────────

const GEAR_ID = /^[a-z0-9][a-z0-9-]{0,39}$/;
const VERSION = /^v\d{1,4}(?:[.-]?[a-z0-9]{1,8})?$/;
const hasControl = (s: string) => /[\u0000-\u001f\u007f]/.test(s);

/** Gear id in front of the first dot: 'moho.fuzz' → 'moho'. */
export const endedOnGear = (key: string) => key.slice(0, Math.max(0, key.indexOf('.')));

/** Stored JSON → object; anything unreadable → {}. */
export function readEndedOn(json: unknown): EndedOn {
  try {
    const o = typeof json === 'string' ? JSON.parse(json || '{}') : json;
    if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
    return Object.fromEntries(Object.entries(o as Record<string, unknown>).map(([k, v]) => [k, String(v)]));
  } catch {
    return {};
  }
}

/** { 'moho.fuzz': "10 o'clock", 'acs1.gate': '7.3' } → "moho.fuzz = 10 o'clock; acs1.gate = 7.3" */
export const endedOnText = (e: EndedOn, sep = '; ') => Object.entries(e).map(([k, v]) => `${k} = ${v}`).join(sep);

/** The edit form's text, one 'pedal.knob = value' per line (or ';' between them) → object. Lines without '=' are an error. */
export function parseEndedOnText(text: string): { ok: true; value: EndedOn } | { ok: false; error: string } {
  const value: EndedOn = {};
  for (const line of text.split(/[\n;]/).map((l) => l.trim()).filter(Boolean)) {
    const i = line.indexOf('=');
    const key = line.slice(0, Math.max(0, i)).trim();
    if (!key.includes('.')) return { ok: false, error: `Ended on: "${line.slice(0, 40)}" is not "pedal.knob = value".` };
    value[key] = line.slice(i + 1).trim();
  }
  return { ok: true, value };
}

function checkEndedOn(raw: unknown, isGear: (id: string) => boolean): { ok: true; value: EndedOn } | { ok: false; error: string } {
  let o: unknown = raw;
  if (typeof raw === 'string') {
    if (!raw.trim()) return { ok: true, value: {} };
    try {
      o = JSON.parse(raw);
    } catch {
      return { ok: false, error: 'Ended on is not valid JSON.' };
    }
  }
  if (o == null) return { ok: true, value: {} };
  if (typeof o !== 'object' || Array.isArray(o)) return { ok: false, error: 'Ended on must be a JSON object.' };
  const entries = Object.entries(o as Record<string, unknown>);
  if (entries.length > LAB_LIMITS.endedOn) return { ok: false, error: `Ended on: ${LAB_LIMITS.endedOn} values at most.` };
  const value: EndedOn = {};
  for (const [k, v] of entries) {
    const key = k.trim();
    const gear = endedOnGear(key);
    const knob = key.slice(gear.length + 1).trim();
    if (!GEAR_ID.test(gear) || !knob || knob.length > LAB_LIMITS.endedKnob || hasControl(knob)) {
      return { ok: false, error: `Ended on: "${key.slice(0, 40)}" is not "pedal.knob".` };
    }
    if (!isGear(gear)) return { ok: false, error: `Ended on: no gear with id "${gear}".` };
    if (typeof v !== 'string' && typeof v !== 'number') return { ok: false, error: `Ended on: ${key} needs a text value.` };
    const val = String(v).trim();
    if (!val || val.length > LAB_LIMITS.endedValue || hasControl(val)) {
      return { ok: false, error: `Ended on: ${key} needs a value of 1–${LAB_LIMITS.endedValue} characters.` };
    }
    value[`${gear}.${knob}`] = val;
  }
  return { ok: true, value };
}

// ───────────────────────────── validation ─────────────────────────────

export type LabResult<T> = { ok: true; value: T } | { ok: false; error: string };

const fail = (error: string) => ({ ok: false as const, error });
const text = (v: unknown) => (v == null ? '' : String(v)).trim();

export interface LabParseOptions {
  /** Default for plan_seen (PLAN_VERSION in src/data/mc8.ts). */
  planVersion: string;
  /** Is this a gear id? Defaults to accepting any well-formed id. */
  isGear?: (id: string) => boolean;
}

/** 'applied' needs the version that applied it; any other status clears it. */
export function parseLabStatus(statusRaw: unknown, appliedInRaw: unknown): LabResult<{ status: LabStatus; applied_in: string }> {
  const status = text(statusRaw).toLowerCase() || 'open';
  if (!isLabStatus(status)) return fail(`Status must be one of ${LAB_STATUSES.join(', ')}.`);
  if (status !== 'applied') return { ok: true, value: { status, applied_in: '' } };
  const applied_in = text(appliedInRaw).toLowerCase();
  if (!VERSION.test(applied_in)) return fail('Applied needs the plan version that applied it, e.g. v12.');
  return { ok: true, value: { status, applied_in } };
}

/**
 * Checks one note as posted (form fields are strings; ended_on is a JSON
 * object or its text). Nothing is silently cut: a field over its limit is an error.
 */
export function parseLabNote(raw: Record<string, unknown>, o: LabParseOptions): LabResult<LabNoteFields> {
  const isGear = o.isGear ?? (() => true);

  let bank: number | null = null;
  const bankText = text(raw.bank);
  if (bankText) {
    if (!/^\d{1,3}$/.test(bankText) || Number(bankText) < 1 || Number(bankText) > LAB_BANKS_MAX) return fail(`Bank must be 1–${LAB_BANKS_MAX}.`);
    bank = Number(bankText);
  }
  let key: string | null = text(raw.key).toUpperCase() || null;
  if (key && (key.length !== 1 || !LAB_KEYS.includes(key))) return fail('Key must be one preset: page 1–3 and switch A–H (sent as its plan key, one letter A–X).');

  const gear = text(raw.gear).toLowerCase();
  if (gear && (!GEAR_ID.test(gear) || !isGear(gear))) return fail(`No gear with id "${gear.slice(0, 40)}".`);

  let ref = text(raw.ref);
  if (bank == null && ref.startsWith('mc8:')) {
    const p = parseLabRef(ref);
    if (!p) return fail('Ref must look like mc8:41 or mc8:41F.');
    if (key && p.key && key !== p.key) return fail('Ref and key do not match.');
    bank = p.bank;
    key = key ?? p.key;
  }
  if (bank != null) {
    if (ref && ref !== labRef(bank, key)) return fail('Ref does not match the bank and key.');
    ref = labRef(bank, key);
  } else {
    if (key) return fail('A key needs a bank.');
    if (!ref && gear) ref = `gear:${gear}`;
    const g = /^gear:(.+)$/.exec(ref);
    if (g) {
      if (!GEAR_ID.test(g[1]) || !isGear(g[1])) return fail(`No gear with id "${g[1].slice(0, 40)}".`);
    } else if (!/^exp:[\w-]{1,40}\/[\w.-]{1,40}$/.test(ref)) {
      return fail('A note needs a bank, a pedal, or a ref like exp:<experiment>/<trial>.');
    }
  }

  // The main key is always part of the combo.
  const combo = normalizeCombo(`${text(raw.combo)} ${key ?? ''}`);
  if (combo == null) return fail('Keys on must be written by page and switch, e.g. "p1 A, p1 C, p3 B".');
  if (combo && bank == null) return fail('A combo needs a bank.');

  const verdict = text(raw.verdict).toLowerCase();
  if (verdict && !isLabVerdict(verdict)) return fail(`Verdict must be one of ${LAB_VERDICTS.join(', ')}.`);

  let rating: number | null = null;
  const ratingText = text(raw.rating);
  if (ratingText) {
    if (!/^[1-5]$/.test(ratingText)) return fail('Rating must be 1–5.');
    rating = Number(ratingText);
  }

  const body = text(raw.body);
  if (body.length > LAB_LIMITS.body) return fail(`The note is over ${LAB_LIMITS.body} characters.`);

  const ended = checkEndedOn(raw.ended_on, isGear);
  if (!ended.ok) return ended;

  const st = parseLabStatus(raw.status, raw.applied_in);
  if (!st.ok) return st;

  const plan_seen = raw.plan_seen == null ? o.planVersion : text(raw.plan_seen).toLowerCase();
  if (plan_seen && !VERSION.test(plan_seen)) return fail('Plan version must look like v11.');

  const recording_id = text(raw.recording_id) || null;
  if (recording_id && !/^[A-Za-z0-9_-]{1,64}$/.test(recording_id)) return fail('Recording id is not valid.');

  if (!verdict && rating == null && !body && Object.keys(ended.value).length === 0) {
    return fail('Nothing to save: pick a verdict or a rating, add a knob value, or write a note.');
  }

  return {
    ok: true,
    value: {
      ref,
      bank,
      key,
      gear,
      combo,
      verdict: verdict as LabVerdict | '',
      rating,
      body,
      ended_on: ended.value,
      ...st.value,
      plan_seen,
      recording_id,
    },
  };
}

const EDITABLE = ['gear', 'combo', 'verdict', 'rating', 'body', 'ended_on', 'status', 'applied_in'] as const;

/**
 * An edit: the posted fields (those that are not undefined) laid over the
 * stored note, then checked like a new one. Bank, key, ref and plan_seen stay.
 */
export function parseLabEdit(note: LabNoteFields, raw: Record<string, unknown>, o: LabParseOptions): LabResult<LabNoteFields> {
  const merged: Record<string, unknown> = { ...note };
  for (const f of EDITABLE) if (raw[f] !== undefined) merged[f] = raw[f];
  return parseLabNote(merged, o);
}

/** D1 row → note (ended_on JSON decoded). Also used by `npm run lab:notes`. */
export function decodeLabNote(r: Record<string, unknown>): LabNote {
  return { ...(r as unknown as LabNote), ended_on: readEndedOn(r.ended_on) };
}

// ───────────────────────────── reading ─────────────────────────────

/** The note is about this pedal: its gear field, its ref, or an ended-on value for it. */
export const mentionsGear = (n: Pick<LabNoteFields, 'gear' | 'ref' | 'ended_on'>, gearId: string) =>
  n.gear === gearId || n.ref === `gear:${gearId}` || Object.keys(n.ended_on).some((k) => endedOnGear(k) === gearId);

export interface LabGroup<T> {
  /** null = notes without a bank (gear: and exp: refs). */
  bank: number | null;
  count: number;
  /** key '' = notes on the whole bank; for bank null the "key" is the ref. */
  keys: { key: string; notes: T[] }[];
}

/**
 * By bank (ascending, no-bank notes last), then key (bank-level first, then A–X),
 * then oldest first, so a later finding reads after the one it revises.
 */
export function groupLabNotes<T extends Pick<LabNote, 'bank' | 'key' | 'ref' | 'created_at'>>(notes: T[]): LabGroup<T>[] {
  const banks = new Map<number | null, Map<string, T[]>>();
  for (const n of notes) {
    const keys = banks.get(n.bank) ?? new Map<string, T[]>();
    banks.set(n.bank, keys);
    const k = n.bank == null ? n.ref : (n.key ?? '');
    keys.set(k, [...(keys.get(k) ?? []), n]);
  }
  const keyRank = (k: string) => (k === '' ? -1 : LAB_KEYS.indexOf(k));
  return [...banks.entries()]
    .sort(([a], [b]) => (a ?? Infinity) - (b ?? Infinity))
    .map(([bank, keys]) => ({
      bank,
      count: [...keys.values()].reduce((t, l) => t + l.length, 0),
      keys: [...keys.entries()]
        .sort(([a], [b]) => (bank == null ? a.localeCompare(b) : keyRank(a) - keyRank(b)))
        .map(([key, list]) => ({ key, notes: [...list].sort((a, b) => a.created_at.localeCompare(b.created_at)) })),
    }));
}

/** Open notes per 'bank' and per 'bank+key' ('1', '1F'), for badges and the bank list. */
export function openCounts(notes: Pick<LabNote, 'bank' | 'key' | 'status'>[]): Map<string, number> {
  const m = new Map<string, number>();
  const add = (k: string) => m.set(k, (m.get(k) ?? 0) + 1);
  for (const n of notes) {
    if (n.status !== 'open' || n.bank == null) continue;
    add(String(n.bank));
    if (n.key) add(`${n.bank}${n.key}`);
  }
  return m;
}

/** Bank and preset names for the export; both optional (unknown banks print as numbers). */
export interface LabNames {
  bank?: (bank: number) => string | undefined;
  preset?: (bank: number, key: string) => string | undefined;
}

/** 'keep · 4/5 · with p1 A, p1 C, p1 F, p3 B · about moho': the short facts of one note, without its text. */
export function labFacts(n: Pick<LabNote, 'verdict' | 'rating' | 'combo' | 'key' | 'gear'>): string[] {
  return [
    n.verdict,
    n.rating != null ? `${n.rating}/5` : '',
    n.combo && n.combo !== (n.key ?? '') ? `with ${comboShort(n.combo, ', ')}` : '',
    n.gear ? `about ${n.gear}` : '',
  ].filter(Boolean);
}

/** A timestamp's day where the code runs (the phone, the laptop): '2026-11-11'. */
export function localDay(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const labStatusText = (n: Pick<LabNote, 'status' | 'applied_in'>) =>
  n.status === 'applied' ? `applied in ${n.applied_in || '?'}` : n.status === 'wontfix' ? 'won\u2019t fix' : 'open';

/**
 * Compact Markdown, grouped by bank then key:
 *
 *   ## Bank 1 HOME
 *   - **bank 1, page 1, switch F (AMBIENT)** · change · 4/5 · with p1 A, p1 C, p1 F, p3 B · 2026-11-11 · plan v11
 *     Tensor hold too loud under the fuzz.
 *     ended on: moho.fuzz = 10 o'clock; acs1.gate = 7.3
 */
export function labNotesMarkdown(
  notes: LabNote[],
  o: { names?: LabNames; ids?: boolean; title?: string; /** Day of a timestamp; default is the UTC day. */ day?: (iso: string) => string } = {},
): string {
  const day = o.day ?? ((iso: string) => iso.slice(0, 10));
  const open = notes.filter((n) => n.status === 'open').length;
  const title = o.title ?? `MC8 lab notes: ${open} open${notes.length > open ? `, ${notes.length - open} closed` : ''}`;
  const out = [`# ${title}`];
  if (!notes.length) out.push('', 'No notes.');
  for (const g of groupLabNotes(notes)) {
    const bankName = g.bank != null ? o.names?.bank?.(g.bank) : undefined;
    out.push('', g.bank == null ? '## No bank' : `## Bank ${g.bank}${bankName ? ` ${bankName}` : ''}`);
    for (const { key, notes: list } of g.keys) {
      const preset = g.bank != null && key ? o.names?.preset?.(g.bank, key) : undefined;
      const where = g.bank == null ? key : key ? bankButtonText(g.bank, key, preset) : `bank ${g.bank} (whole bank)`;
      for (const n of list) {
        const head = [
          `**${where}**`,
          ...labFacts(n),
          day(n.created_at),
          n.plan_seen ? `plan ${n.plan_seen}` : '',
          n.status === 'open' ? '' : labStatusText(n),
          o.ids ? `id ${n.id}` : '',
        ].filter(Boolean);
        out.push(`- ${head.join(' · ')}`);
        for (const line of n.body.split('\n').map((l) => l.trim()).filter(Boolean)) out.push(`  ${line}`);
        if (Object.keys(n.ended_on).length) out.push(`  ended on: ${endedOnText(n.ended_on)}`);
      }
    }
  }
  return out.join('\n') + '\n';
}
