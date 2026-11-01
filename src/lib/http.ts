export const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });

export const field = (form: FormData, name: string, max = 20000) => String(form.get(name) ?? '').trim().slice(0, max);

export const intField = (form: FormData, name: string): number | null => {
  const v = field(form, name);
  if (!v) return null;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
};

/** Only same-site relative paths are allowed as a redirect target. */
export function back(form: FormData, fallback: string): Response {
  const r = field(form, 'return');
  const target = r.startsWith('/') && !r.startsWith('//') ? r : fallback;
  return new Response(null, { status: 303, headers: { location: target } });
}
