/**
 * The calibration pass as plain text, for `npm run rc505:cal`: tick progress,
 * every recorded value and note grouped by section and step, and the uploaded
 * backups. Pure (no database, no files), so the tests can check it.
 */
// ".ts" in the paths so the read script and the tests can load this file in plain Node.
import {
  CAL_SECTIONS,
  CAL_STEP_IDS,
  CAL_TABLES,
  CAL_TICK_IDS,
  CAL_UPLOAD,
  GENERAL_NOTES,
  calPlain,
  sectionTicks,
  stepNoteField,
  type CalField,
  type CalSection,
} from '../data/rc505-calibration.ts';
import { fileSummary, fmtMB, summaryLine, type FormFile } from './form-files.ts';
import type { FormValues } from './form-values.ts';

export interface CalState {
  /** Ticked ids (rig_checks, list rc505-cal). */
  checks: Record<string, boolean>;
  /** Answers (rig_form_values, form rc505-cal). */
  values: FormValues;
  /** Uploads (rig_form_files, form rc505-cal), newest first. */
  files: FormFile[];
}

const box = (on: boolean) => (on ? '[x]' : '[ ]');
const indent = (text: string, pad: string) => text.split('\n').join(`\n${pad}`);

/** "MIC1 IN = 100" · "What M did = Stayed reversed … [edge]" · null when the field is empty. */
export function answerLine(f: CalField, values: FormValues): string | null {
  const v = values[f.id];
  if (!v) return null;
  if (f.kind === 'choice') {
    const label = f.options.find((o) => o[0] === v)?.[1];
    return `${f.label} = ${label ?? v} [${v}]`;
  }
  return `${f.label} = ${indent(v, '      ')}`;
}

const heading = (s: CalSection) => (s.label === 'Fallback' ? s.title : `${s.label}. ${s.title}`);

export function calReport(state: CalState): string {
  const { checks, values, files } = state;
  const done = (id: string) => !!checks[id];
  const out: string[] = [];
  const rows = CAL_TICK_IDS.filter((id) => !CAL_STEP_IDS.includes(id));
  out.push(
    `RC-505 calibration pass: ${CAL_STEP_IDS.filter(done).length} / ${CAL_STEP_IDS.length} steps ticked, ${rows.filter(done).length} / ${rows.length} table rows ticked`,
    '',
    'Uploads (R2 bucket dustandstars-rig)',
  );
  for (const slot of CAL_UPLOAD.slots) {
    const mine = files.filter((f) => f.slot === slot);
    if (!mine.length) out.push(`  ${slot}: nothing uploaded yet`);
    for (const f of mine) out.push(`  ${slot}: ${f.filename || 'file'} · ${fmtMB(f.bytes)} · ${f.created_at} · ${summaryLine(fileSummary(f))}\n    ${f.r2_key}\n    sha256 ${f.sha256}`);
  }
  out.push('', 'Backup folders on the laptop', `  pre-calibration: ${values['folder-pre'] || '(not typed in)'}`, `  calibration: ${values['folder-cal'] || '(not typed in)'}`);

  for (const s of CAL_SECTIONS) {
    const ticks = sectionTicks(s);
    out.push('', `${heading(s)} (${ticks.filter(done).length}/${ticks.length})`);
    for (const f of s.fields ?? []) {
      const line = answerLine(f, values);
      if (line) out.push(`  ${line}`);
    }
    // Table rows with a tick (sections 4 and 8).
    for (const b of s.intro ?? []) {
      if (typeof b !== 'object' || !('table' in b) || !b.ticks) continue;
      const t = CAL_TABLES[b.table];
      t.ticks?.forEach((id, i) => out.push(`  ${box(done(id))} ${t.head[0]} ${calPlain(t.rows[i][0])}${t.head[1] === 'TARGET' ? ` → ${calPlain(t.rows[i][1])}` : ''}`));
    }
    if (s.noteField) {
      const line = answerLine(s.noteField, values);
      if (line) out.push(`  note: ${indent(values[s.noteField.id], '        ')}`);
    }
    for (const st of s.steps) {
      out.push(`  ${box(done(st.id))} ${String(st.n).padStart(2)}  ${st.title}`);
      for (const f of st.fields ?? []) {
        if (f.id === 'folder-pre' || f.id === 'folder-cal') continue;
        const line = answerLine(f, values);
        if (line) out.push(`        ${line}`);
      }
      const note = values[stepNoteField(st).id];
      if (note) out.push(`        note: ${indent(note, '              ')}`);
    }
  }

  out.push('', 'General notes', `  ${values[GENERAL_NOTES.id] ? indent(values[GENERAL_NOTES.id], '  ') : '(none)'}`);
  return out.join('\n') + '\n';
}

/** Choice fields of the MC8 test (section 12, without the fallback) that have no answer yet. */
export function unanswered(values: FormValues): string[] {
  const s12 = CAL_SECTIONS.find((s) => s.id === 'sec-12')!;
  return s12.steps.flatMap((st) => (st.fields ?? []).filter((f) => f.kind === 'choice' && !values[f.id]).map((f) => f.id));
}
