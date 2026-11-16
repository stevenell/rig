/**
 * Loading MC8 plan v13 and the Lost + Found trial setup as plain text, for `npm run mc8:v13`: tick progress,
 * what is still needed, every answer and note grouped by section and step.
 * Pure (no database, no files), so the tests can check it.
 */
// ".ts" in the paths so the read script and the tests can load this file in plain Node.
import { V13_GENERAL, V13_SECTIONS, V13_TICK_IDS, v13NeedItems, v13NoteField, v13Status } from '../data/mc8-v13.ts';
import { answerLine, needLines, statusNote } from './rc505-cal-report.ts';
import { itemDone, progress, resolveNeed } from './step-need.ts';

export interface V13State {
  /** Ticked ids (rig_checks, list mc8-v13). */
  checks: Record<string, boolean>;
  /** Answers and notes (rig_form_values, form mc8-v13). */
  values: Record<string, string>;
}

const box = (on: boolean) => (on ? '[x]' : '[ ]');
const indent = (text: string, pad: string) => text.split('\n').join(`\n${pad}`);

export function v13Report(state: V13State): string {
  const { checks, values } = state;
  const done = (id: string) => !!checks[id];
  const get = (f: string) => values[f];
  const items = v13NeedItems();
  const out: string[] = [`MC8 plan v13 loading: ${V13_TICK_IDS.filter(done).length} / ${V13_TICK_IDS.length} steps ticked`, ...needLines(progress(items, done, get))];
  for (const s of V13_SECTIONS) {
    out.push('', `${s.label}. ${s.title} (${s.steps.filter((st) => done(st.id)).length}/${s.steps.length})`);
    for (const st of s.steps) {
      const it = items.find((x) => x.id === st.id)!;
      const answered = !done(st.id) && itemDone(it, done, get) ? '  (answered, counts as done)' : '';
      out.push(`  ${box(done(st.id))} ${String(st.n).padStart(2)}  ${st.title}${statusNote(v13Status(st.id), values)}${answered}`);
      for (const f of st.fields ?? []) {
        const line = answerLine(f, values);
        if (line) out.push(`        ${line}`);
      }
      const note = values[v13NoteField(st).id];
      if (note) out.push(`        note: ${indent(note, '              ')}`);
    }
  }
  out.push('', 'General notes', `  ${values[V13_GENERAL.id] ? indent(values[V13_GENERAL.id], '  ') : '(none)'}`);
  return out.join('\n') + '\n';
}

/** Choice fields with no answer yet, on needed steps that are not done. */
export function v13Unanswered(values: V13State['values'], checks: V13State['checks'] = {}): string[] {
  const get = (f: string) => values[f];
  const steps = V13_SECTIONS.flatMap((s) => s.steps);
  return v13NeedItems()
    .filter((it) => resolveNeed(it.status, get) === 'needed' && !itemDone(it, (id) => !!checks[id], get))
    .flatMap((it) => (steps.find((st) => st.id === it.id)!.fields ?? []).filter((f) => f.kind === 'choice' && !values[f.id]).map((f) => f.id));
}

/** Answers that mean the plan or the page is wrong for this unit: “something else”, “no”, swapped footswitch CCs, the panel winning. */
const NOT_EXPECTED = new Set(['other', 'no', 'right', 'panel']);
export function v13Problems(values: V13State['values']): string[] {
  return V13_SECTIONS.flatMap((s) => s.steps.flatMap((st) => (st.fields ?? []).filter((f) => NOT_EXPECTED.has(values[f.id])).map((f) => f.id)));
}
