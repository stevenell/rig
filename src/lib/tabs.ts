/**
 * Tabs library helpers shared by the page script, the API and the tests.
 * URL parsing reads the slug only; nothing here fetches the page.
 */

export const TUNINGS = [
  'Standard',
  'Eb standard (half step down)',
  'D standard',
  'Drop D',
  'Drop C#',
  'Drop C',
  'Standard 7 (B)',
  'Drop A (7-string)',
  'Open G',
  'Open D',
  'DADGAD',
  'Bass standard',
  'Bass drop D',
];

/** Gear ids from src/data/gear.ts that you play songs on. */
export const GUITARS: { id: string; label: string }[] = [
  { id: 'schecter-avenger', label: 'Avenger' },
  { id: 'schecter-c7-pro', label: 'C-7 Pro' },
  { id: 'taylor-gs-mini', label: 'GS Mini-e' },
  { id: 'gretsch-g5191', label: 'G5191' },
  { id: 'schecter-stiletto-extreme-4', label: 'Stiletto bass' },
  { id: 'ibanez-gsrm20', label: 'miKro bass' },
];

export const guitarLabel = (id: string) => GUITARS.find((g) => g.id === id)?.label ?? id;

export const STATUSES = [
  { id: 'learning', label: 'Learning' },
  { id: 'can_play', label: 'Can play' },
  { id: 'want', label: 'Want to learn' },
] as const;
export type Status = (typeof STATUSES)[number]['id'];

export const statusLabel = (id: string) => STATUSES.find((s) => s.id === id)?.label ?? id;

export const DIFFICULTIES = ['', 'Beginner', 'Easy', 'Medium', 'Hard', 'Expert'];

export interface TabSource {
  url: string;
  label: string;
  preferred: boolean;
}

export interface ParsedTabUrl {
  site: string;
  title: string;
  artist: string;
  /** UG tab type (Chords, Tab, Bass, Pro …) when the slug says so. */
  kind: string;
  /** Default link label, e.g. "UG chords" or "UG chords ver 3". */
  label: string;
  /** Songsterr slugs run artist and title together; the page lets you move the split. */
  ambiguousSplit?: string[];
}

const UG_KINDS: [string, string][] = [
  ['guitar-pro', 'Pro'],
  ['official', 'Official'],
  ['chords', 'Chords'],
  ['tabs', 'Tab'],
  ['tab', 'Tab'],
  ['bass', 'Bass'],
  ['ukulele', 'Ukulele'],
  ['power', 'Power'],
  ['drums', 'Drums'],
  ['video', 'Video'],
  ['pro', 'Pro'],
];

const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'vs']);

/** "dont-stop-me-now" → "Dont Stop Me Now" (small words lower-case after the first). */
export function titleCase(slug: string): string {
  return slug
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((w, i) => (i > 0 && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

function hostOf(u: URL) {
  return u.hostname.replace(/^www\./, '').toLowerCase();
}

/** Short source name for a link label. */
export function siteName(url: string): string {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return 'Link';
  }
  const h = hostOf(u);
  if (h.endsWith('ultimate-guitar.com')) return 'UG';
  if (h.endsWith('songsterr.com')) return 'Songsterr';
  if (h === 'youtu.be' || h.endsWith('youtube.com')) return 'YouTube';
  if (/\.pdf$/i.test(u.pathname)) return 'PDF';
  return h;
}

function parseUg(u: URL): ParsedTabUrl | null {
  // Current: /tab/<artist>/<song>-<kind>-<id>   Old: /<letter>/<artist>/<song>[_verN]_<crd|tab|btab>.htm
  const parts = u.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  if (parts[0] === 'tab' && parts.length >= 3) {
    let slug = parts[2].replace(/-\d+$/, '');
    let kind = '';
    let ver = '';
    const v = /-ver-?(\d+)$/.exec(slug);
    if (v) {
      ver = v[1];
      slug = slug.slice(0, v.index);
    }
    for (const [suffix, name] of UG_KINDS) {
      if (slug.endsWith('-' + suffix)) {
        kind = name;
        slug = slug.slice(0, -suffix.length - 1);
        break;
      }
    }
    const label = ['UG', kind.toLowerCase(), ver && `ver ${ver}`].filter(Boolean).join(' ');
    return { site: 'UG', artist: titleCase(parts[1]), title: titleCase(slug), kind, label };
  }
  if (parts.length >= 3 && /\.htm$/.test(parts[2])) {
    const m = /^(.+?)(?:_ver(\d+))?_(crd|tab|btab|pro|ukulele_crd)\.htm$/.exec(parts[2]);
    if (!m) return null;
    const kind = { crd: 'Chords', tab: 'Tab', btab: 'Bass', pro: 'Pro', ukulele_crd: 'Ukulele' }[m[3]] ?? '';
    const label = ['UG', kind.toLowerCase(), m[2] && `ver ${m[2]}`].filter(Boolean).join(' ');
    return { site: 'UG', artist: titleCase(parts[1]), title: titleCase(m[1]), kind, label };
  }
  return null;
}

function parseSongsterr(u: URL): ParsedTabUrl | null {
  // /a/wsa/<artist>-<title>-[bass-|drum-]tab-s<id>[t<track>]
  const parts = u.pathname.split('/').filter(Boolean);
  const last = decodeURIComponent(parts[parts.length - 1] || '');
  const m = /^(.+?)-(?:(bass|drum)-)?tab-s\d+(?:t\d+)?$/.exec(last);
  if (!m) return null;
  const words = m[1].split('-').filter(Boolean);
  // No separator between artist and title in the slug: guess one word, two for "the …".
  let split = words[0] === 'the' && words.length > 2 ? 2 : 1;
  if (words.length < 2) split = 0;
  const kind = m[2] === 'bass' ? 'Bass' : m[2] === 'drum' ? 'Drums' : 'Tab';
  return {
    site: 'Songsterr',
    artist: titleCase(words.slice(0, split).join('-')),
    title: titleCase(words.slice(split).join('-')),
    kind,
    label: kind === 'Tab' ? 'Songsterr' : `Songsterr ${kind.toLowerCase()}`,
    ambiguousSplit: words,
  };
}

/** Title/artist from a UG or Songsterr URL slug; other links just get a site label. */
export function parseTabUrl(raw: string): ParsedTabUrl | null {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol)) return null;
  const h = hostOf(u);
  if (h.endsWith('ultimate-guitar.com')) return parseUg(u) ?? { site: 'UG', title: '', artist: '', kind: '', label: 'UG' };
  if (h.endsWith('songsterr.com')) return parseSongsterr(u) ?? { site: 'Songsterr', title: '', artist: '', kind: '', label: 'Songsterr' };
  const site = siteName(raw);
  return { site, title: '', artist: '', kind: '', label: site };
}

/** First URL found in pasted text (share sheets often add the page title before the link). */
export function extractUrl(text: string): string | null {
  const m = /https?:\/\/[^\s<>"']+/.exec(text);
  return m ? m[0].replace(/[).,]+$/, '') : null;
}

/** Normalize a list of sources: valid http(s) URLs only, exactly one preferred (the first, if none chosen). */
export function cleanSources(list: TabSource[]): TabSource[] {
  const out = list
    .map((s) => ({ url: s.url.trim(), label: s.label.trim().slice(0, 80), preferred: !!s.preferred }))
    .filter((s) => {
      try {
        return /^https?:$/.test(new URL(s.url).protocol);
      } catch {
        return false;
      }
    })
    .map((s) => ({ ...s, label: s.label || siteName(s.url) }));
  const p = out.findIndex((s) => s.preferred);
  return out.map((s, i) => ({ ...s, preferred: i === (p === -1 ? 0 : p) }));
}

export const preferredSource = (list: TabSource[]) => list.find((s) => s.preferred) ?? list[0] ?? null;

/** Accepted tab file uploads. */
export const TAB_FILE_TYPES: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/heic': 'heic',
};
export const TAB_FILE_MAX = 20 * 1024 * 1024;
