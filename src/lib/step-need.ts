/**
 * Which steps of a procedure page are still needed, and how many are left.
 *
 * A step is needed unless its status says otherwise:
 *   - optional: tickable, never counted as left;
 *   - not-needed: shown greyed with the reason, no tick required, never counted;
 *   - conditional: counted only while its condition holds (an answer on the page).
 * A step counts as done when it is ticked, or when every field in `doneWhen`
 * has an answer (a check that was answered but never ticked).
 *
 * Pure: the pages (server and browser), the read scripts and the tests share it.
 */
// ".ts" in the paths so the read scripts and the tests can load this file in plain Node.
import type { CalBlock } from '../data/rc505-calibration.ts';

export type StepNeed = 'needed' | 'optional' | 'not-needed' | 'conditional';

/** Conditional steps: needed once `field` has an answer other than `not`. */
export interface StepCondition {
  field: string;
  not: string;
  /** Shown while the condition does not hold, e.g. "only if step 36 was not “5 then 1”". */
  label: string;
}

export interface StepStatus {
  need: StepNeed;
  /** One line: why the step is optional, not needed or conditional, or what changed. */
  why?: string;
  /** When the decision was made (YYYY-MM-DD). */
  date?: string;
  /** The current title, when it differs from the original. */
  title?: string;
  /** The current instruction, shown instead of the original (which stays, collapsed under "Original step"). */
  now?: CalBlock[];
  /** Where to press for the current instruction (replaces the original hints). */
  how?: string[];
  /** Fields to show with the current instruction, in this order. The step's other fields go under "Original step" and never count as open. */
  fields?: string[];
  /** Field labels for the current instruction (the field ids stay). */
  labels?: Record<string, string>;
  when?: StepCondition;
  /** The step is done once all of these have an answer, ticked or not. */
  doneWhen?: string[];
  /** Rough minutes, for "about N minutes" (2 when not given). */
  minutes?: number;
}

/** One tick on a page, with what the "What is left" box and the counters need. */
export interface NeedItem {
  id: string;
  /** Step number; table rows have none. */
  n?: number;
  title: string;
  /** Section id, for the per-section counts. */
  sec: string;
  status: StepStatus;
}

export type Getter = (field: string) => string | undefined;
export type Has = (id: string) => boolean;

export const NEED_LABEL: Record<Exclude<StepNeed, 'needed'>, string> = {
  optional: 'Optional',
  'not-needed': 'Not needed',
  conditional: 'Only if needed',
};

const DEFAULT_MINUTES = 2;

/** needed / optional / not-needed, with a conditional step resolved against the answers. */
export function resolveNeed(s: StepStatus, get: Getter): Exclude<StepNeed, 'conditional'> {
  if (s.need !== 'conditional') return s.need;
  const v = s.when ? (get(s.when.field) ?? '') : '';
  return v !== '' && v !== s.when!.not ? 'needed' : 'not-needed';
}

export function itemDone(it: NeedItem, has: Has, get: Getter): boolean {
  if (has(it.id)) return true;
  const d = it.status.doneWhen;
  return !!d?.length && d.every((f) => !!get(f));
}

/** Field ids of a step that count as open questions while it is needed. */
export function openFields(s: StepStatus, all: string[]): string[] {
  return s.fields ? all.filter((f) => s.fields!.includes(f)) : all;
}

export interface Progress {
  /** Needed and not done, in page order. */
  left: NeedItem[];
  needed: number;
  neededDone: number;
  minutesLeft: number;
  optional: NeedItem[];
  notNeeded: NeedItem[];
  /** Raw tick count over every item. */
  ticked: number;
  total: number;
  /** Per section: needed items and how many of them are left. */
  sections: Record<string, { needed: number; left: number }>;
}

export function progress(items: NeedItem[], has: Has, get: Getter): Progress {
  const p: Progress = { left: [], needed: 0, neededDone: 0, minutesLeft: 0, optional: [], notNeeded: [], ticked: 0, total: items.length, sections: {} };
  for (const it of items) {
    if (has(it.id)) p.ticked++;
    const sec = (p.sections[it.sec] ??= { needed: 0, left: 0 });
    const need = resolveNeed(it.status, get);
    if (need === 'optional') p.optional.push(it);
    else if (need === 'not-needed') p.notNeeded.push(it);
    else {
      p.needed++;
      sec.needed++;
      if (itemDone(it, has, get)) p.neededDone++;
      else {
        p.left.push(it);
        sec.left++;
        p.minutesLeft += it.status.minutes ?? DEFAULT_MINUTES;
      }
    }
  }
  return p;
}

/** "6 steps left, about 10 minutes." · "Nothing needed is left." */
export function leftLine(p: Progress): string {
  const n = p.left.length;
  if (!n) return 'Nothing needed is left.';
  return `${n} step${n === 1 ? '' : 's'} left, about ${p.minutesLeft} minute${p.minutesLeft === 1 ? '' : 's'}.`;
}

/** The short name of an item in lists: "34 Load memory 02". */
export const itemName = (it: NeedItem) => (it.n ? `${it.n} ${it.status.title ?? it.title}` : (it.status.title ?? it.title));

/** What the browser needs to recount: no functions, no long text. */
export const needItemsData = (items: NeedItem[]) =>
  items.map((it) => ({ id: it.id, n: it.n, title: it.title, sec: it.sec, status: { need: it.status.need, title: it.status.title, when: it.status.when, doneWhen: it.status.doneWhen, minutes: it.status.minutes } }));
