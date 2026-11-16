/**
 * Loading MC8 plan v12 as plain text, for `npm run mc8:v12`: tick progress,
 * what is still needed, every answer and note grouped by section and step.
 * Pure (no database, no files), so the tests can check it.
 */
// ".ts" in the paths so the read script and the tests can load this file in plain Node.
import { V12_GENERAL, V12_SECTIONS, V12_TICK_IDS, v12NeedItems, v12NoteField, v12Status } from '../data/mc8-v12.ts';
import { answerLine, needLines, statusNote } from './rc505-cal-report.ts';
import { itemDone, progress, resolveNeed } from './step-need.ts';

export interface V12State {
  /** Ticked ids (rig_checks, list mc8-v12). */
  checks: Record<string, boolean>;
  /** Answers and notes (rig_form_values, form mc8-v12). */
  values: Record<string, string>;
}

const box = (on: boolean) => (on ? '[x]' : '[ ]');
const indent = (text: string, pad: string) => text.split('\n').join(`\n${pad}`);

export function v12Report(state: V12State): string {
  const { checks, values } = state;
  const done = (id: string) => !!checks[id];
  const get = (f: string) => values[f];
  const items = v12NeedItems();
  const out: string[] = [`MC8 plan v12 loading: ${V12_TICK_IDS.filter(done).length} / ${V12_TICK_IDS.length} steps ticked`, ...needLines(progress(items, done, get))];
  for (const s of V12_SECTIONS) {
    out.push('', `${s.label}. ${s.title} (${s.steps.filter((st) => done(st.id)).length}/${s.steps.length})`);
    for (const st of s.steps) {
      const it = items.find((x) => x.id === st.id)!;
      const answered = !done(st.id) && itemDone(it, done, get) ? '  (answered, counts as done)' : '';
      out.push(`  ${box(done(st.id))} ${String(st.n).padStart(2)}  ${st.title}${statusNote(v12Status(st.id), values)}${answered}`);
      for (const f of st.fields ?? []) {
        const line = answerLine(f, values);
        if (line) out.push(`        ${line}`);
      }
      const note = values[v12NoteField(st).id];
      if (note) out.push(`        note: ${indent(note, '              ')}`);
    }
  }
  out.push('', 'General notes', `  ${values[V12_GENERAL.id] ? indent(values[V12_GENERAL.id], '  ') : '(none)'}`);
  return out.join('\n') + '\n';
}

/** Choice fields with no answer yet, on needed steps that are not done. */
export function v12Unanswered(values: V12State['values'], checks: V12State['checks'] = {}): string[] {
  const get = (f: string) => values[f];
  const steps = V12_SECTIONS.flatMap((s) => s.steps);
  return v12NeedItems()
    .filter((it) => resolveNeed(it.status, get) === 'needed' && !itemDone(it, (id) => !!checks[id], get))
    .flatMap((it) => (steps.find((st) => st.id === it.id)!.fields ?? []).filter((f) => f.kind === 'choice' && !values[f.id]).map((f) => f.id));
}

/** Checks answered with “something else” or “no”. */
export function v12Problems(values: V12State['values']): string[] {
  return V12_SECTIONS.flatMap((s) => s.steps.flatMap((st) => (st.fields ?? []).filter((f) => values[f.id] === 'other' || values[f.id] === 'no').map((f) => f.id)));
}
