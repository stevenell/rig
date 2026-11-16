/**
 * What /mc8/lab shows for a bank number, and the pedals and knobs offered for
 * "ended on" values. Works for any bank 1–128: plan banks show their preset
 * names, song banks the template names, anything else 24 unnamed keys.
 */
import { GEAR, gearById } from './gear.ts';
import { KNOBS } from './kernom.ts';
import { BANKS, type PlanBank } from './mc8.ts';
import { BUILD_BANKS } from './mc8-build.ts';
import { LAB_BANKS_MAX, LAB_KEYS, type LabNames } from '../lib/lab-notes.ts';

export interface LabKey {
  key: string;
  /** Name on the MC8 display; '' when the plan has no preset on this key. */
  name: string;
  purpose: string;
  toggle: boolean;
}

export interface LabBank {
  n: number;
  name: string;
  /** In the plan (src/data/mc8.ts or the BUILD banks), a song bank (template names), or not in the plan. */
  kind: 'plan' | 'song' | 'free';
  /** All 24 keys A–X. */
  keys: LabKey[];
  /** Pages (0–2) to show: those with a preset, or all three for a bank that is not in the plan. */
  pages: number[];
}

const SONG_TEMPLATE = BANKS.find((b) => typeof b.n === 'string')!;
const [SONG_FIRST, SONG_LAST] = String(SONG_TEMPLATE.n).split('–').map(Number);

/** Plan banks with a number of their own, in bank order. */
export const LAB_PLAN_BANKS: PlanBank[] = [...BANKS, ...BUILD_BANKS]
  .filter((b): b is PlanBank & { n: number } => typeof b.n === 'number')
  .sort((a, b) => (a.n as number) - (b.n as number));

export const isLabBank = (n: number) => Number.isInteger(n) && n >= 1 && n <= LAB_BANKS_MAX;

export function labBank(n: number): LabBank {
  const plan = LAB_PLAN_BANKS.find((b) => b.n === n);
  const song = !plan && n >= SONG_FIRST && n <= SONG_LAST;
  const source = plan ?? (song ? SONG_TEMPLATE : undefined);
  const keys = [...LAB_KEYS].map((key) => {
    const p = source?.presets.find((x) => x.key === key);
    return { key, name: p?.name ?? '', purpose: p?.purpose ?? '', toggle: !!p?.toggle };
  });
  const used = [0, 1, 2].filter((page) => keys.slice(page * 8, page * 8 + 8).some((k) => k.name));
  return {
    n,
    name: plan ? plan.name : song ? 'SONG' : '',
    kind: plan ? 'plan' : song ? 'song' : 'free',
    keys,
    pages: used.length ? used : [0, 1, 2],
  };
}

export const LAB_NAMES: LabNames = {
  bank: (n) => labBank(n).name || undefined,
  preset: (n, key) => labBank(n).keys.find((k) => k.key === key)?.name || undefined,
};

/** Knobs offered per pedal. Kernom: the six printed on the pedal. Any other name can be typed. */
const EXTRA_KNOBS: Record<string, string[]> = {
  pog3: ['dry', '-2 oct', '-1 oct', '+5th', '+1 oct', '+2 oct', 'attack', 'filter', 'detune', 'q', 'env', 'spread', 'master', 'input gain'],
  tensor: ['speed', 'time', 'pitch', 'blend', 'random'],
  nightsky: ['reverb', 'dry', 'mod speed', 'mod depth', 'length', 'size', 'low cut', 'high cut', 'interval', 'shimmer'],
  acs1: ['volume', 'gain', 'bass', 'mid', 'treble', 'room', 'gate', 'boost'],
  lvx: ['time', 'mix', 'feedback', 'mod', 'crossfeed'],
  // Lost + Found (trial): the six panel knobs, then the hidden layer.
  'lost-found': ['left time', 'left modify', 'mix', 'blend', 'right time', 'right modify', 'left alt', 'right alt', 'left eq', 'right eq', 'spill', 'glue', 'wet volume'],
};

export interface LabPedal {
  id: string;
  name: string;
  knobs: string[];
}

/** The rig's MIDI pedals (a planned channel in gear.ts), in channel order. */
export const LAB_PEDALS: LabPedal[] = GEAR.filter((g) => g.category === 'pedals' && g.midi?.plannedChannel)
  .sort((a, b) => a.midi!.plannedChannel! - b.midi!.plannedChannel!)
  .map((g) => ({
    id: g.id,
    name: g.name.replace(/ \(.*\)$/, ''),
    knobs: (KNOBS as Record<string, { label: string }[]>)[g.id]?.map((k) => k.label.toLowerCase()) ?? EXTRA_KNOBS[g.id] ?? [],
  }));

export const isGearId = (id: string) => !!gearById(id);
