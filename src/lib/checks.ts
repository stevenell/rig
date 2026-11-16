/**
 * Checklist ticks (/setup, /mc8/build, /learn/rig, /learn/looper,
 * /learn/exercises, /gear/rc505/calibration, /gear/rc505/memories, /mc8/v12, /mc8/v13), stored in rig_checks (db/checks.sql) so the phone and the
 * PC show the same list. Until Nov 2026 they lived only in each browser's
 * localStorage; that copy is kept as a fallback cache and uploaded once.
 *
 * Pure helpers only (validation, the merge rules, the old localStorage format)
 * and no data imports, so the page scripts and the tests can both use them.
 */

export const CHECK_LISTS = ['setup', 'build', 'learn-rig', 'looper', 'exercises', 'rc505-cal', 'rc505-mem', 'mc8-v12', 'mc8-v13'] as const;
export type CheckList = (typeof CHECK_LISTS)[number];
export const isCheckList = (s: unknown): s is CheckList => typeof s === 'string' && (CHECK_LISTS as readonly string[]).includes(s);

/**
 * The localStorage key each page used before the ticks moved to the server:
 * a JSON object { "<item id>": true }. Still written, as the fallback cache.
 */
export const LEGACY_KEYS: Record<CheckList, string> = {
  setup: 'rig:setup-done',
  build: 'rig:build-done',
  'learn-rig': 'rig:learn-rig-done',
  looper: 'rig:looper-done',
  exercises: 'rig:exercises',
  // Added after the move (Nov 15 2026): there was no old page, the key only holds the fallback cache.
  'rc505-cal': 'rig:rc505-cal-done',
  'rc505-mem': 'rig:rc505-mem-done',
  'mc8-v12': 'rig:mc8-v12-done',
  // Added Nov 16 2026 with /mc8/v13, likewise.
  'mc8-v13': 'rig:mc8-v13-done',
};

/** Toggles made on this device that the server has not confirmed yet. */
export const pendingKey = (list: CheckList) => `rig:checks:pending:${list}`;
/** Set once this browser's old ticks have been uploaded. */
export const migratedKey = (list: CheckList) => `rig:checks:migrated:${list}`;

export const CHECK_LIMITS = { item: 120, bulk: 600 } as const;

/** Item ids are slugs, with "/" between exercise and step: "rc505-assign", "slow-bass/tap", "acs1-0". */
const ITEM = /^[a-z0-9][a-z0-9._/-]*$/;
export const isCheckItem = (s: unknown): s is string => typeof s === 'string' && s.length <= CHECK_LIMITS.item && ITEM.test(s);

/**
 * Old id → current id, per list, for when a step is renamed: add the pair here
 * and the tick follows. tests/checks.test.ts fails if an id that once existed
 * is neither still an item nor listed here (or in CHECK_RETIRED).
 */
export const CHECK_ALIASES: Record<CheckList, Record<string, string>> = {
  setup: {},
  build: {},
  'learn-rig': {},
  looper: {},
  exercises: {},
  'rc505-cal': {},
  'rc505-mem': {},
  'mc8-v12': {},
  'mc8-v13': {},
};

/** Ids whose item was removed for good (nothing to carry the tick to). */
export const CHECK_RETIRED: Record<CheckList, string[]> = {
  setup: [],
  // Pitch Fork+ preset 16 left the plan on Nov 2 2026, the day after the list was written.
  build: ['pitch-fork-plus-16'],
  'learn-rig': [],
  looper: [],
  exercises: [],
  'rc505-cal': [],
  'rc505-mem': [],
  'mc8-v12': [],
  'mc8-v13': [],
};

/** The id a tick is stored under: old "build:<id>" keys lose the prefix, renamed ids follow CHECK_ALIASES. */
export function canonicalItem(list: CheckList, item: string): string {
  const id = list === 'build' && item.startsWith('build:') ? item.slice(6) : item;
  return CHECK_ALIASES[list][id] ?? id;
}

/** item id → ticked. Only ticked items need to be present. */
export type CheckState = Record<string, boolean>;

export interface CheckChange {
  list: CheckList;
  items: CheckState;
}

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

const asBool = (v: unknown): boolean | null => (v === true || v === 1 || v === '1' || v === 'true' ? true : v === false || v === 0 || v === '0' || v === 'false' ? false : null);

/**
 * POST /api/checks body.
 *   one:  { list, item, checked }
 *   bulk: { list, items: { "<item>": true | false, … } }
 *   mode: "merge" keeps only the ticked items ("checked wins": nothing is un-ticked).
 */
export function parseCheckChange(raw: unknown): Parsed<CheckChange> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'Expected a JSON object.' };
  const o = raw as Record<string, unknown>;
  if (!isCheckList(o.list)) return { ok: false, error: `list must be one of: ${CHECK_LISTS.join(', ')}.` };
  const list = o.list;
  if (o.mode != null && o.mode !== 'set' && o.mode !== 'merge') return { ok: false, error: 'mode must be set or merge.' };

  let entries: [unknown, unknown][];
  if (o.items != null) {
    if (o.item != null) return { ok: false, error: 'Send item or items, not both.' };
    if (typeof o.items !== 'object' || Array.isArray(o.items)) return { ok: false, error: 'items must be an object of item id → true or false.' };
    entries = Object.entries(o.items as Record<string, unknown>);
  } else if (o.item != null) {
    entries = [[o.item, o.checked]];
  } else {
    return { ok: false, error: 'item or items is missing.' };
  }
  if (entries.length === 0) return { ok: false, error: 'items is empty.' };
  if (entries.length > CHECK_LIMITS.bulk) return { ok: false, error: `${CHECK_LIMITS.bulk} items at most.` };

  const items: CheckState = {};
  for (const [k, v] of entries) {
    if (typeof k !== 'string') return { ok: false, error: 'item must be text.' };
    const id = canonicalItem(list, k.trim());
    if (!isCheckItem(id)) return { ok: false, error: `Not an item id: ${String(k).slice(0, 40)}` };
    const checked = asBool(v);
    if (checked == null) return { ok: false, error: `checked must be true or false (${id}).` };
    if (o.mode === 'merge' && !checked) continue;
    // Two spellings of one item in the same request: ticked wins.
    items[id] = items[id] === true ? true : checked;
  }
  return { ok: true, value: { list, items } };
}

/** rig_checks rows → the ticked items. */
export function rowsToState(rows: { item: unknown; checked: unknown }[]): CheckState {
  const out: CheckState = {};
  for (const r of rows) if (typeof r.item === 'string' && Number(r.checked) === 1) out[r.item] = true;
  return out;
}

/**
 * What the old page left in localStorage → the ticked item ids, in today's
 * spelling. Anything unreadable gives {} (never throws).
 */
export function readLegacy(list: CheckList, json: string | null | undefined): CheckState {
  if (!json) return {};
  let o: unknown;
  try {
    o = JSON.parse(json);
  } catch {
    return {};
  }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
  const out: CheckState = {};
  for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
    if (!v) continue;
    const id = canonicalItem(list, k);
    if (isCheckItem(id)) out[id] = true;
  }
  return out;
}

/** The fallback cache, in the same format the old pages wrote (so an old tab still reads it). */
export function writeLegacy(list: CheckList, state: CheckState): string {
  const out: Record<string, true> = {};
  for (const [k, v] of Object.entries(state)) if (v) out[list === 'build' ? `build:${k}` : k] = true;
  return JSON.stringify(out);
}

/**
 * First visit after the move: the items ticked in this browser that the server
 * does not have yet. Ticked wins, so nothing here ever un-ticks a server item.
 */
export function migrationUpload(server: CheckState, local: CheckState): string[] {
  return Object.keys(local).filter((id) => local[id] && !server[id]);
}

/** A toggle waiting for the server: c = ticked, t = when it was made (ms). */
export type Pending = Record<string, { c: boolean; t: number }>;

export function readPending(json: string | null | undefined): Pending {
  if (!json) return {};
  try {
    const o = JSON.parse(json);
    if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
    const out: Pending = {};
    for (const [k, v] of Object.entries(o as Record<string, any>)) {
      if (isCheckItem(k) && v && typeof v.c === 'boolean') out[k] = { c: v.c, t: Number(v.t) || 0 };
    }
    return out;
  } catch {
    return {};
  }
}

/** What the page shows: the server's list with this device's unsent toggles on top. */
export function applyPending(server: CheckState, pending: Pending): CheckState {
  const out: CheckState = {};
  for (const [k, v] of Object.entries(server)) if (v) out[k] = true;
  for (const [k, p] of Object.entries(pending)) {
    if (p.c) out[k] = true;
    else delete out[k];
  }
  return out;
}

/** After the server confirmed `sent`: drop those toggles unless the item was toggled again meanwhile. */
export function settlePending(pending: Pending, sent: Pending): Pending {
  const out: Pending = {};
  for (const [k, p] of Object.entries(pending)) if (!sent[k] || sent[k].t !== p.t) out[k] = p;
  return out;
}
