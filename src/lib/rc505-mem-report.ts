/**
 * Loading memories 02–06 as plain text, for `npm run rc505:mem`: tick progress,
 * what is still needed, every answer and note grouped by section and step, and
 * the optional backup upload. Pure (no database, no files), so the tests can check it.
 */
// ".ts" in the paths so the read script and the tests can load this file in plain Node.
import { MEM_GENERAL, MEM_SECTIONS, MEM_TICK_IDS, MEM_UPLOAD, memNeedItems, memNoteField, memStatus } from '../data/rc505-memories.ts';
import { fileSummary, fmtMB, summaryLine } from './form-files.ts';
import { answerLine, needLines, statusNote, type CalState } from './rc505-cal-report.ts';
import { itemDone, progress, resolveNeed } from './step-need.ts';

/** Same shape as the calibration state: ticks (list rc505-mem), answers and uploads (form rc505-mem). */
export type MemState = CalState;

const box = (on: boolean) => (on ? '[x]' : '[ ]');
const indent = (text: string, pad: string) => text.split('\n').join(`\n${pad}`);

export function memReport(state: MemState): string {
  const { checks, values, files } = state;
  const done = (id: string) => !!checks[id];
  const get = (f: string) => values[f];
  const items = memNeedItems();
  const out: string[] = [
    `RC-505 memories 02–06: ${MEM_TICK_IDS.filter(done).length} / ${MEM_TICK_IDS.length} steps ticked`,
    ...needLines(progress(items, done, get)),
    '',
    'Upload (R2 bucket dustandstars-rig)',
  ];
  for (const slot of MEM_UPLOAD.slots) {
    const mine = files.filter((f) => f.slot === slot);
    if (!mine.length) out.push(`  ${slot}: nothing uploaded (optional)`);
    for (const f of mine) out.push(`  ${slot}: ${f.filename || 'file'} · ${fmtMB(f.bytes)} · ${f.created_at} · ${summaryLine(fileSummary(f))}\n    ${f.r2_key}\n    sha256 ${f.sha256}`);
  }

  for (const s of MEM_SECTIONS) {
    out.push('', `${s.label}. ${s.title} (${s.steps.filter((st) => done(st.id)).length}/${s.steps.length})`);
    for (const f of s.fields ?? []) {
      const line = answerLine(f, values);
      if (line) out.push(`  ${line}`);
    }
    for (const st of s.steps) {
      const it = items.find((x) => x.id === st.id)!;
      const answered = !done(st.id) && itemDone(it, done, get) ? '  (answered, counts as done)' : '';
      out.push(`  ${box(done(st.id))} ${String(st.n).padStart(2)}  ${st.title}${statusNote(memStatus(st.id), values)}${answered}`);
      for (const f of st.fields ?? []) {
        const line = answerLine(f, values);
        if (line) out.push(`        ${line}`);
      }
      const note = values[memNoteField(st).id];
      if (note) out.push(`        note: ${indent(note, '              ')}`);
    }
  }

  out.push('', 'General notes', `  ${values[MEM_GENERAL.id] ? indent(values[MEM_GENERAL.id], '  ') : '(none)'}`);
  return out.join('\n') + '\n';
}

/** Choice fields with no answer yet, on needed steps that are not done (optional and not-needed steps are left out). */
export function memUnanswered(values: MemState['values'], checks: MemState['checks'] = {}): string[] {
  const get = (f: string) => values[f];
  return memNeedItems()
    .filter((it) => resolveNeed(it.status, get) === 'needed' && !itemDone(it, (id) => !!checks[id], get))
    .flatMap((it) => (MEM_SECTIONS.flatMap((s) => s.steps).find((st) => st.id === it.id)!.fields ?? []).filter((f) => f.kind === 'choice' && !values[f.id]).map((f) => f.id));
}

/** Sound checks or screen checks answered with something other than works / yes. */
export function memProblems(values: MemState['values']): string[] {
  return MEM_SECTIONS.flatMap((s) =>
    s.steps.flatMap((st) => (st.fields ?? []).filter((f) => values[f.id] === 'not-as-expected' || (values[f.id] === 'no' && /^m(09|1[0-3])-/.test(f.id))).map((f) => f.id)),
  );
}
