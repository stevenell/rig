/** MC8 names and message info go out over 7-bit SysEx: printable ASCII only. */
const SUBS: Record<string, string> = {
  '−': '-',
  '–': '-',
  '—': '-',
  '÷': '/',
  '×': 'x',
  '→': '>',
  '◂': '<',
  '▶': '>',
  '’': "'",
  '‘': "'",
  '“': '"',
  '”': '"',
  '…': '...',
};

/** Free text (message info) → printable ASCII, cut to `max`. */
export function asciiText(s: string, max: number): string {
  return [...s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')]
    .map((ch) => SUBS[ch] ?? ch)
    .join('')
    .replace(/[^\x20-\x7e]/g, '')
    .trim()
    .slice(0, max);
}
