/**
 * Answers typed into a procedure page (first: the RC-505 calibration pass),
 * stored in rig_form_values (db/forms.sql) as one row per form + field, so
 * they are on the rig and not only in the browser that typed them.
 *
 * Generic on purpose: a form is described by a FormSpec (which fields exist
 * and what each may hold), so a later procedure only adds a spec.
 *
 * Pure helpers only (validation, the merge rules for unsent answers) and no
 * data imports, so the page scripts, the API and the tests can all use them.
 */

export type FieldSpec = { kind: 'number'; min: number; max: number } | { kind: 'choice'; options: string[] } | { kind: 'text'; max: number };

export interface FormSpec {
  id: string;
  fields: Record<string, FieldSpec>;
}

export const FORM_LIMITS = { id: 60, bulk: 200, body: 200_000 } as const;

/** Form and field ids are slugs: "rc505-cal", "mix-mic1-in", "note-07". */
const ID = /^[a-z0-9][a-z0-9-]*$/;
export const isFormId = (s: unknown): s is string => typeof s === 'string' && s.length <= FORM_LIMITS.id && ID.test(s);
export const isFieldId = isFormId;

/** field id → value, always text ('' = cleared). */
export type FormValues = Record<string, string>;

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

/**
 * One value, as the field's spec allows it. '' (or null) clears the field.
 * Numbers are whole numbers inside the range; a choice is one of its options;
 * text is trimmed and refused, not cut, when it is too long.
 */
export function parseFieldValue(spec: FieldSpec, raw: unknown, name = 'value'): Parsed<string> {
  if (raw == null) return { ok: true, value: '' };
  if (typeof raw !== 'string' && typeof raw !== 'number') return { ok: false, error: `${name} must be text or a number.` };
  if (typeof raw === 'number' && !Number.isFinite(raw)) return { ok: false, error: `${name} is not a number.` };
  const text = String(raw).replace(/\r\n?/g, '\n').trim();
  if (text === '') return { ok: true, value: '' };
  if (spec.kind === 'number') {
    if (!/^-?\d{1,6}$/.test(text)) return { ok: false, error: `${name} must be a whole number.` };
    const n = Number(text);
    if (n < spec.min || n > spec.max) return { ok: false, error: `${name} must be between ${spec.min} and ${spec.max}.` };
    return { ok: true, value: String(n) };
  }
  if (spec.kind === 'choice') {
    if (!spec.options.includes(text)) return { ok: false, error: `${name} must be one of: ${spec.options.join(', ')}.` };
    return { ok: true, value: text };
  }
  if (text.length > spec.max) return { ok: false, error: `${name} is too long (${text.length} characters, ${spec.max} at most).` };
  return { ok: true, value: text };
}

export interface FormChange {
  form: string;
  values: FormValues;
}

/**
 * POST /api/form-values body.
 *   one:     { form, field, value }
 *   several: { form, values: { "<field>": "<value>", … } }
 * `spec` is the form the body names (looked up by the caller); null = no such form.
 */
export function parseFormChange(raw: unknown, specFor: (form: string) => FormSpec | null | undefined): Parsed<FormChange> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'Expected a JSON object.' };
  const o = raw as Record<string, unknown>;
  if (!isFormId(o.form)) return { ok: false, error: 'form is missing or not a form id.' };
  const spec = specFor(o.form);
  if (!spec) return { ok: false, error: `No form called ${o.form}.` };

  let entries: [string, unknown][];
  if (o.values != null) {
    if (o.field != null) return { ok: false, error: 'Send field or values, not both.' };
    if (typeof o.values !== 'object' || Array.isArray(o.values)) return { ok: false, error: 'values must be an object of field id → value.' };
    entries = Object.entries(o.values as Record<string, unknown>);
  } else if (o.field != null) {
    if (typeof o.field !== 'string') return { ok: false, error: 'field must be text.' };
    entries = [[o.field, o.value]];
  } else {
    return { ok: false, error: 'field or values is missing.' };
  }
  if (entries.length === 0) return { ok: false, error: 'values is empty.' };
  if (entries.length > FORM_LIMITS.bulk) return { ok: false, error: `${FORM_LIMITS.bulk} fields at most.` };

  const values: FormValues = {};
  for (const [k, v] of entries) {
    const id = k.trim();
    // Own properties only: "constructor" and friends are not fields.
    const field = isFieldId(id) && Object.hasOwn(spec.fields, id) ? spec.fields[id] : null;
    if (!field) return { ok: false, error: `Not a field of ${spec.id}: ${String(k).slice(0, 40)}` };
    const r = parseFieldValue(field, v, id);
    if (!r.ok) return r;
    values[id] = r.value;
  }
  return { ok: true, value: { form: spec.id, values } };
}

/** rig_form_values rows → { field: value }, leaving out cleared fields. */
export function rowsToValues(rows: { field: unknown; value: unknown }[]): FormValues {
  const out: FormValues = {};
  for (const r of rows) if (typeof r.field === 'string' && typeof r.value === 'string' && r.value !== '') out[r.field] = r.value;
  return out;
}

// ───────────── answers typed on this device that the rig has not confirmed yet ─────────────

/** v = the value, t = when it was typed (ms). */
export type PendingValues = Record<string, { v: string; t: number }>;

export const pendingValuesKey = (form: string) => `rig:form:pending:${form}`;

export function readPendingValues(json: string | null | undefined): PendingValues {
  if (!json) return {};
  try {
    const o = JSON.parse(json);
    if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
    const out: PendingValues = {};
    for (const [k, p] of Object.entries(o as Record<string, any>)) {
      if (isFieldId(k) && p && typeof p.v === 'string') out[k] = { v: p.v, t: Number(p.t) || 0 };
    }
    return out;
  } catch {
    return {};
  }
}

/** What the page shows: the rig's values with this device's unsent answers on top. */
export function applyPendingValues(server: FormValues, pending: PendingValues): FormValues {
  const out: FormValues = {};
  for (const [k, v] of Object.entries(server)) if (v !== '') out[k] = v;
  for (const [k, p] of Object.entries(pending)) {
    if (p.v !== '') out[k] = p.v;
    else delete out[k];
  }
  return out;
}

/** After the rig confirmed `sent`: drop those answers unless the field was changed again meanwhile. */
export function settlePendingValues(pending: PendingValues, sent: PendingValues): PendingValues {
  const out: PendingValues = {};
  for (const [k, p] of Object.entries(pending)) if (!sent[k] || sent[k].t !== p.t) out[k] = p;
  return out;
}
