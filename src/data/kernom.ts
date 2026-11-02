/**
 * Kernom Preset Studio files for the Kernom slots the MC8 plan recalls.
 * `npm run kernom:export` writes them (exports/kernom/, and with --install the
 * app's library); /mc8/build and /editors describe the workflow.
 *
 * Format, read from the app's own library (v1.0.2 beta, 2026-11-02): one JSON
 * file per preset, values as strings 0–127, keys in CC order (CC20–25).
 * The app only reads fixed folders under Presets/<Pedal>/ (MyPresets, Hardware,
 * Kernom, Artists, Clone); its "create folder" makes subfolders of MyPresets,
 * so the plan goes in MyPresets/Rig Plan.
 */
import { BANKS, chOf, nameOf } from './mc8.ts';
import { BUILD_TARGETS, planRecalls, recallId, type BuildTarget } from './mc8-build.ts';
import { PEDAL_PRESETS } from './pedal-presets.ts';

export const KERNOM_PEDALS = ['ridge', 'moho', 'elipse'] as const;
export type KernomPedal = (typeof KERNOM_PEDALS)[number];

/** Folder name under Documents\Kernom\Kernom Preset Studio\Presets\. */
export const APP_FOLDER: Record<KernomPedal, string> = { ridge: 'Ridge', moho: 'Moho', elipse: 'Elipse' };
export const LIBRARY_DIR = 'Documents\\Kernom\\Kernom Preset Studio';
export const RIG_FOLDER = 'Rig Plan';
/** Every generated file carries this tag; the exporter never touches a file without it. */
export const OWN_TAG = 'rig-plan';
export const TITLE_PREFIX = 'RIG';

/** potentiometers keys in the app's order (CC20–25), with the knob label printed on the pedal. */
export const KNOBS: Record<KernomPedal, { key: string; label: string }[]> = {
  ridge: [
    { key: 'mid', label: 'MID' },
    { key: 'mood', label: 'MOOD' },
    { key: 'volume', label: 'VOLUME' },
    { key: 'postTone', label: 'POST TONE' },
    { key: 'preTone', label: 'PRE TONE' },
    { key: 'drive', label: 'DRIVE' },
  ],
  moho: [
    { key: 'electricity', label: 'ELECTRICITY' },
    { key: 'mood', label: 'MOOD' },
    { key: 'volume', label: 'VOLUME' },
    { key: 'postTone', label: 'POST TONE' },
    { key: 'preTone', label: 'PRE TONE' },
    { key: 'fuzz', label: 'FUZZ' },
  ],
  elipse: [
    { key: 'shape', label: 'SHAPE' },
    { key: 'mood', label: 'MOOD' },
    { key: 'speed', label: 'SPEED' },
    { key: 'depth', label: 'DEPTH' },
    { key: 'mix', label: 'MIX' },
    { key: 'swirl', label: 'SWIRL' },
  ],
};

export const MIN = 0;
export const MAX = 127;
/** Every Hardware/*.json "Empty" slot and most factory knobs sit at 64: noon. */
export const NOON = 64;

/**
 * Clock position → 0–127, assuming the usual 300° sweep: 7 o'clock = 0, noon = 64, 5 o'clock = 127.
 * Hours 1–5 are afternoon; 6 is the dead zone between the end stops.
 */
export function clockValue(hour: number): number {
  const h = hour >= 1 && hour <= 5 ? hour + 12 : hour === 12 ? 12 : hour;
  if (h < 7 || h > 17) throw new Error(`${hour} o'clock is outside the 7–5 sweep`);
  return Math.min(MAX, Math.max(MIN, Math.round((h - 7) * (MAX / 10))));
}

const hourOf = (s: string) => (s === 'noon' ? 12 : Number(s));
/** "8–9" → 8.5 (the middle of a range), "noon–1" → 12.5. */
function clockSpec(a: string, b?: string): number {
  if (!b) return clockValue(hourOf(a));
  return Math.round((clockValue(hourOf(a)) + clockValue(hourOf(b))) / 2);
}

/**
 * Words the plan uses for zone knobs. MOOD on the Ridge morphs from an ultra-clean
 * boost (0, factory CleanBoost) to fuzzy high gain (127, factory Fuzz); on the Moho
 * zone 1 is gated (up to about 9 o'clock), the last zone is ring mod (factory Lord
 * of The Ring Mod = 127), and factory Grunge sits at 70.
 */
export const WORDS: { pedal: KernomPedal; key: string; match: RegExp; value: number; meaning: string }[] = [
  { pedal: 'ridge', key: 'mood', match: /least saturated/i, value: 0, meaning: 'cleanest boost end (factory CleanBoost = 0)' },
  { pedal: 'ridge', key: 'mood', match: /more open/i, value: clockValue(10), meaning: '10 o\u2019clock, the open side (factory Clone = 29, Screamer = 53)' },
  { pedal: 'ridge', key: 'mood', match: /rawer/i, value: clockValue(1), meaning: '1 o\u2019clock, a little rawer than noon (factory Green Day = 78)' },
  { pedal: 'moho', key: 'mood', match: /fuzz zone/i, value: 70, meaning: 'fuzz zone, as factory Grunge (70); gated below ~25, ring mod near 127' },
  { pedal: 'moho', key: 'electricity', match: /no-octave/i, value: NOON, meaning: 'centre = no octave (left = octave down, right = octave up)' },
];

export interface Knob {
  key: string;
  label: string;
  value: number;
  /** The plan's words for this knob, or null when the plan leaves it out (noon assumed). */
  said: string | null;
  /** Plain-words reading of the value. */
  reading: string;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const CLOCK = /^(\d{1,2}|noon)(?:\s*[–-]\s*(\d{1,2}|noon))?(?:\s*o['\u2019]clock)?/i;

/** Plan text such as "DRIVE 8–9 o'clock, VOLUME noon–1, PRE/POST TONE noon, MOOD at its least saturated end." → knob values. */
export function parseKnobs(pedal: KernomPedal, settings: string): Knob[] {
  const parts = settings.split(/\s*[,·;]\s*|\.\s+|\.$/).filter(Boolean);
  return KNOBS[pedal].map(({ key, label }) => {
    const labels = [label, ...(label.endsWith(' TONE') ? ['PRE/POST TONE'] : [])];
    const part = parts.find((p) => labels.some((l) => new RegExp(`(^|[^/\\w])${escape(l)}\\b`).test(p)));
    const said = part ? part.trim() : null;
    if (!said) return { key, label, value: NOON, said: null, reading: 'not in the plan: noon' };
    const rest = said.replace(new RegExp(`^.*?(PRE/POST TONE|${escape(label)})\\s*`), '');
    const m = CLOCK.exec(rest);
    if (m) return { key, label, value: clockSpec(m[1].toLowerCase(), m[2]?.toLowerCase()), said, reading: `${m[0]}${/o.clock/i.test(m[0]) || m[1] === 'noon' ? '' : ' o\u2019clock'}` };
    const w = WORDS.find((x) => x.pedal === pedal && x.key === key && x.match.test(rest));
    if (w) return { key, label, value: w.value, said, reading: w.meaning };
    throw new Error(`${pedal} ${label}: no rule for "${said}" (add one to WORDS)`);
  });
}

/**
 * Slots already saved on the pedals by hand. The plan has no written settings for
 * them, so these are starting points (from the factory presets named) for an app
 * copy; sending one replaces the hand-saved sound.
 */
export const PLAN_VERSIONS: Record<string, { settings: string; basis: string }> = {
  'ridge-1': { settings: 'DRIVE 1 o\u2019clock, VOLUME 1 o\u2019clock, MID noon, PRE/POST TONE noon, MOOD 9 o\u2019clock.', basis: 'factory Clone (transparent crunch)' },
  'ridge-2': { settings: 'DRIVE 2 o\u2019clock, VOLUME 1–2 o\u2019clock, MID 1 o\u2019clock, PRE TONE noon, POST TONE 1 o\u2019clock, MOOD noon.', basis: 'factory Screamer with more drive and mids' },
  'moho-1': { settings: 'FUZZ 1 o\u2019clock, VOLUME noon, POST TONE 11 o\u2019clock, PRE TONE 1 o\u2019clock, ELECTRICITY at the no-octave setting, MOOD in the fuzz zone.', basis: 'factory Grunge' },
};

export interface PresetFile {
  position: number;
  title: string;
  info: string;
  hashtags: string[];
  potentiometers: Record<string, string>;
  favorite: boolean;
  locked: boolean;
}

export interface RigPreset {
  id: string;
  pedal: KernomPedal;
  pc: number;
  channel: number;
  name: string;
  kind: 'new' | 'plan-version';
  title: string;
  fileName: string;
  knobs: Knob[];
  banks: string[];
  file: PresetFile;
}

const isKernom = (t: BuildTarget): t is BuildTarget & { device: KernomPedal } => (KERNOM_PEDALS as readonly string[]).includes(t.device);
const tag = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function banksFor(id: string): string[] {
  const uses = planRecalls().get(id)?.uses ?? [];
  const names = uses.map((u) => BANKS.find((b) => b.n === u.bank)?.name).filter((n): n is string => !!n && n !== 'SETUP');
  const documented = PEDAL_PRESETS.find((p) => `${p.gear}-${p.n}` === id)?.used;
  return [...new Set(names.length ? names : documented ? [documented] : [])];
}

/** Every Kernom slot in the plan that needs a file (Elipse factory slots do not). */
export function rigPresets(targets: BuildTarget[] = BUILD_TARGETS): RigPreset[] {
  const out: RigPreset[] = [];
  for (const t of targets.filter(isKernom)) {
    if (t.status === 'factory') continue;
    const pp = PEDAL_PRESETS.find((p) => p.gear === t.device && p.n === t.slot);
    const pv = PLAN_VERSIONS[t.id];
    const kind = t.status === 'new' ? 'new' : 'plan-version';
    const settings = kind === 'new' ? pp?.settings : pv?.settings;
    if (!settings) throw new Error(`${t.id}: no knob settings (add them to pedal-presets.ts or PLAN_VERSIONS)`);
    const knobs = parseKnobs(t.device, settings);
    const channel = chOf(t.device)!;
    const banks = banksFor(t.id);
    const title = `${TITLE_PREFIX} ${t.slot} ${t.name}${kind === 'plan-version' ? ' (plan)' : ''}`;
    const assumed = knobs.filter((k) => !k.said).map((k) => k.label);
    const info = [
      `MC8 slot: ${nameOf(t.device)} PC ${t.slot} · ch ${channel} · ${t.name} · from rig plan.`,
      kind === 'new'
        ? `New slot. Used in ${banks.join(', ') || 'no scene yet'}.`
        : `PLAN VERSION: PC ${t.slot} already holds the sound saved by hand; sending this replaces it. Start: ${pv!.basis}.`,
      assumed.length ? `${assumed.join(', ')} not in the plan: noon.` : '',
      'Send to the raw PC after the slot-100 test.',
    ]
      .filter(Boolean)
      .join(' ');
    const hashtags = [...new Set(['rig', OWN_TAG, t.device, `pc${t.slot}`, kind, ...banks.map(tag)])];
    out.push({
      id: t.id,
      pedal: t.device,
      pc: t.slot,
      channel,
      name: t.name,
      kind,
      title,
      fileName: `${title.replace(/[<>:"/\\|?*]/g, '-')}.json`,
      knobs,
      banks,
      file: {
        position: 0,
        title,
        info,
        hashtags,
        potentiometers: Object.fromEntries(knobs.map((k) => [k.key, String(k.value)])),
        favorite: false,
        locked: false,
      },
    });
  }
  for (const p of KERNOM_PEDALS) out.filter((r) => r.pedal === p).forEach((r, i) => (r.file.position = i));
  return out;
}

/** The app's own layout: 2-space JSON, CRLF, no trailing newline. */
export const fileText = (f: PresetFile) => JSON.stringify(f, null, 2).replace(/\n/g, '\r\n');

export const isOwn = (text: string): boolean => {
  try {
    const j = JSON.parse(text);
    return Array.isArray(j.hashtags) && j.hashtags.includes(OWN_TAG);
  } catch {
    return false;
  }
};

export type WriteDecision = 'create' | 'unchanged' | 'update' | 'skip-foreign' | 'skip-changed';

/**
 * Never overwrite a file the exporter did not write. One of ours that differs is
 * updated in the repo copy, but in the app library only with --force (it may
 * have been edited in the app, which is the master).
 */
export function decideWrite(existing: string | null, next: string, opts: { force: boolean }): WriteDecision {
  if (existing === null) return 'create';
  if (!isOwn(existing)) return 'skip-foreign';
  if (existing.replace(/\r\n/g, '\n') === next.replace(/\r\n/g, '\n')) return 'unchanged';
  return opts.force ? 'update' : 'skip-changed';
}

/** Elipse slots the plan uses are factory presets: nothing to send. */
export const ELIPSE_FACTORY = BUILD_TARGETS.filter((t) => t.device === 'elipse' && t.status === 'factory').map((t) => ({ pc: t.slot, name: t.name, id: recallId(t) }));
