/**
 * The forms that save into rig_form_values / rig_form_files, by id. The API
 * only accepts a form listed here, with the fields and upload slots its page
 * really has. To add a procedure: describe its fields in its data file and
 * add one entry.
 */
// ".ts" in the paths so the tests and the read script can load this file in plain Node.
import { CAL_FIELDS, CAL_FORM, CAL_UPLOAD, type CalField } from '../data/rc505-calibration.ts';
import { MEM_FIELDS, MEM_FORM, MEM_UPLOAD } from '../data/rc505-memories.ts';
import { V12_FIELDS, V12_FORM } from '../data/mc8-v12.ts';
import { V13_FIELDS, V13_FORM } from '../data/mc8-v13.ts';
import type { FileSpec } from './form-files.ts';
import type { FieldSpec, FormSpec } from './form-values.ts';

export const fieldSpec = (f: CalField): FieldSpec =>
  f.kind === 'number' ? { kind: 'number', min: f.min, max: f.max } : f.kind === 'choice' ? { kind: 'choice', options: f.options.map((o) => o[0]) } : { kind: 'text', max: f.max };

export interface FormEntry extends FormSpec {
  files?: FileSpec;
}

export const FORMS: Record<string, FormEntry> = {
  [CAL_FORM]: {
    id: CAL_FORM,
    fields: Object.fromEntries(CAL_FIELDS.map((f) => [f.id, fieldSpec(f)])),
    files: { prefix: CAL_UPLOAD.prefix, slots: [...CAL_UPLOAD.slots], maxBytes: CAL_UPLOAD.maxBytes, expects: 'rc505-data' },
  },
  [MEM_FORM]: {
    id: MEM_FORM,
    fields: Object.fromEntries(MEM_FIELDS.map((f) => [f.id, fieldSpec(f)])),
    files: { prefix: MEM_UPLOAD.prefix, slots: [...MEM_UPLOAD.slots], maxBytes: MEM_UPLOAD.maxBytes, expects: 'rc505-data' },
  },
  [V12_FORM]: {
    id: V12_FORM,
    fields: Object.fromEntries(V12_FIELDS.map((f) => [f.id, fieldSpec(f)])),
  },
  [V13_FORM]: {
    id: V13_FORM,
    fields: Object.fromEntries(V13_FIELDS.map((f) => [f.id, fieldSpec(f)])),
  },
};

export const formSpec = (id: string): FormEntry | null => (Object.hasOwn(FORMS, id) ? FORMS[id] : null);

/** The largest upload any form takes: a request over this is refused before it is read. */
export const MAX_UPLOAD_BYTES = Math.max(0, ...Object.values(FORMS).map((f) => f.files?.maxBytes ?? 0));
