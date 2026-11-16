/**
 * How the site writes an MC8 button for the reader.
 *
 * The plan, the Morningstar editor and every stored ref (notes `mc8:1F`, lab
 * notes, check ids, anchors) call the 24 presets of a bank A–X. The pedal does
 * not: it has eight footswitches marked A–H and three pages, and its screen
 * shows the preset names of the current page. So I–P are page 2 switches A–H
 * and Q–X are page 3 switches A–H, and a bare "I" or "M" means nothing at the
 * pedal.
 *
 * Everything shown to the reader goes through these helpers:
 *   full form   "page 2, switch A (CLEAR)", with "bank 2, " in front when the
 *               bank is not given by the page or section;
 *   short form  "p2 A", for key columns, chips and dense lists
 *               ("bank 2 p2 A" where the column also holds the bank).
 * The stored key (A–X) never changes; only what is displayed does.
 *
 * Pure, no imports: the pages, the browser scripts and the tests share it.
 */

/** Plan and editor keys, in order: three pages of eight. */
export const MC8_KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWX';
/** The letters printed on the MC8's eight footswitches. */
export const MC8_SWITCHES = 'ABCDEFGH';

/** Is this one plan key, A–X? (Expression presets and out-of-range slots are not.) */
export const isMc8Key = (key: unknown): key is string => typeof key === 'string' && key.length === 1 && MC8_KEYS.includes(key);

const index = (key: string): number => {
  if (!isMc8Key(key)) throw new Error(`"${key}" is not an MC8 preset key (A–X)`);
  return MC8_KEYS.indexOf(key);
};

/** Page 1–3 the key is on. */
export const keyPage = (key: string): number => Math.floor(index(key) / 8) + 1;
/** The footswitch letter A–H as printed on the MC8. */
export const keySwitch = (key: string): string => MC8_SWITCHES[index(key) % 8];
/** Plan key of a switch on a page: (2, 'A') → 'I'. */
export const keyAt = (page: number, sw: string): string => {
  const i = MC8_SWITCHES.indexOf(sw);
  if (i < 0 || sw.length !== 1 || !Number.isInteger(page) || page < 1 || page > 3) throw new Error(`no MC8 switch "${sw}" on page ${page}`);
  return MC8_KEYS[(page - 1) * 8 + i];
};

/** Short form: 'I' → 'p2 A'. */
export const keyShort = (key: string): string => `p${keyPage(key)} ${keySwitch(key)}`;
/** 'I' → 'page 2, switch A'. */
export const keyWhere = (key: string): string => `page ${keyPage(key)}, switch ${keySwitch(key)}`;

/** Full form without the bank: ('I', 'CLEAR') → 'page 2, switch A (CLEAR)'. */
export const buttonText = (key: string, name?: string): string => (name ? `${keyWhere(key)} (${name})` : keyWhere(key));
/** Full form: (2, 'I', 'CLEAR') → 'bank 2, page 2, switch A (CLEAR)'. */
export const bankButtonText = (bank: number | string, key: string, name?: string): string => `bank ${bank}, ${buttonText(key, name)}`;
/** Short form with optional name and bank: ('I', 'CLEAR', 2) → 'bank 2 p2 A CLEAR'. */
export const buttonShort = (key: string, name?: string, bank?: number | string): string =>
  [bank == null ? '' : `bank ${bank}`, keyShort(key), name ?? ''].filter(Boolean).join(' ');

/** Short range: ('I', 'M') → 'p2 A–E'; across pages ('H', 'O') → 'p1 H to p2 G'. */
export const keyRangeShort = (from: string, to: string): string =>
  keyPage(from) === keyPage(to) ? `p${keyPage(from)} ${keySwitch(from)}–${keySwitch(to)}` : `${keyShort(from)} to ${keyShort(to)}`;
/** Range in words: ('I', 'M') → 'page 2, switches A–E'; ('H', 'O') → 'page 1, switch H to page 2, switch G'. */
export const keyRangeWhere = (from: string, to: string): string =>
  keyPage(from) === keyPage(to) ? `page ${keyPage(from)}, switches ${keySwitch(from)}–${keySwitch(to)}` : `${keyWhere(from)} to ${keyWhere(to)}`;

/** A list of keys in short form: 'IJK' → 'p2 A, p2 B, p2 C'. */
export const keysShort = (keys: string | string[], sep = ', '): string => [...keys].map(keyShort).join(sep);

/** Short form for anything a backup can hold: a key A–X, or a label such as 'EXP1' (left as it is). */
export const slotShort = (slot: string): string => (isMc8Key(slot) ? keyShort(slot) : slot);

/**
 * Stored lab-note combos are 'A C F R' (plan keys). Shown as 'p1 A · p1 C · p1 F · p3 B'.
 * Tokens that are not keys are left alone.
 */
export const comboShort = (combo: string, sep = ' · '): string =>
  combo
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(slotShort)
    .join(sep);

/**
 * What a reader types for keys: 'p2 A', 'p2A', 'page 2 A' or a plain plan key
 * ('I'), separated by spaces, commas or '·'. Returns the plan keys in the order
 * typed, or null when anything else is in the text.
 */
export function parseKeys(text: string): string[] | null {
  const out: string[] = [];
  const rest = text
    .toUpperCase()
    .replace(/(?:P(?:AGE)?\s*([123])\s*,?\s*(?:SWITCH\s*)?([A-H]))(?![A-Z0-9])/g, (_m, page: string, sw: string, at: number) => {
      out.push(`${String(at).padStart(6, '0')}${keyAt(Number(page), sw)}`);
      return ' '.repeat(_m.length);
    })
    .replace(/(?<![A-Z0-9])[A-X](?![A-Z0-9])/g, (m, at: number) => {
      out.push(`${String(at).padStart(6, '0')}${m}`);
      return ' ';
    });
  if (/[^\s,·]/.test(rest)) return null;
  return out.sort().map((s) => s.slice(6));
}

/**
 * How pages work, said once per page where buttons are first used.
 * B+C = page up is from the MC8 PRO user manual ("Press G+H to page up and E+F
 * to page down within a bank. Pressing B+C will also page up.", docs/manuals/mc8)
 * and matches what the site already said ("Page 2 is reached with B+C").
 * It is a fixed dual-switch function: the controller settings in a backup hold
 * no setting for it, and the plan sets no Page Limit.
 */
export const MC8_PAGE_UP = 'B+C';
export const MC8_PAGES_HOW: string[] = [
  'The MC8 has eight footswitches, marked A to H. Each bank has three pages of eight presets, and the screen shows the names of the page you are on, with the bank and page number.',
  `Press ${MC8_PAGE_UP} together to go to the next page (G+H also pages up; E+F pages down).`,
  'So a button is written the way you find it at the pedal: the page, the switch letter printed on the MC8, and the name on its screen, for example “page 2, switch A (CLEAR)”. Tables shorten that to “p2 A”.',
];
/** The same in one line, for pages where the buttons are only part of the story. */
export const MC8_PAGES_LINE = `MC8 buttons are written as page, switch, and the name on the screen: “page 2, switch A (CLEAR)”, or “p2 A” in tables. The switch letters A–H are the ones printed on the MC8; press ${MC8_PAGE_UP} together for the next page (E+F pages down).`;
/** For readers who also use the Morningstar editor, which lists the 24 presets of a bank by letter. */
export const MC8_EDITOR_LETTERS =
  'Only the Morningstar editor uses other letters: it lists the 24 presets of a bank as A to X, so its presets I to P are page 2, switches A to H, and Q to X are page 3, switches A to H.';
