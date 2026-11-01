/**
 * Lab = what used to be the separate guitar-lab site: the songwriting sandbox
 * (src/lab/) plus its July 2026 docs. The docs describe the board before the
 * rig turned over, so they are kept as history, not merged into gear/chain.
 */
import type { MarkdownInstance } from 'astro';

export interface ArchiveDoc {
  slug: string;
  title: string;
  blurb: string;
  written: string;
  file: string;
}

export const ARCHIVE: ArchiveDoc[] = [
  {
    slug: 'pedalboard-2026-07',
    title: 'Pedalboard (July 2026)',
    blurb: 'The old board: Rainbow Machine, Soul POG, Lost + Found, Qi, Xero, Flint, ACS1 → FRFR-GO.',
    written: '2026-07-18',
    file: 'pedalboard-2026-07.md',
  },
  {
    slug: 'mc8-workflow-2026-07',
    title: 'MC8 + gig-ready workflow (July 2026)',
    blurb: 'The original "20 minutes to a usable tone" problem, Path A vs loop switcher, and the looper decision.',
    written: '2026-07-18',
    file: 'mc8-workflow-2026-07.md',
  },
  {
    slug: 'xero-looper',
    title: 'Walrus Xero Polylooper how-to',
    blurb: 'Controls, LED colour key, modes, and the bass + rhythm recipe.',
    written: '2026-07-18',
    file: 'xero-looper.md',
  },
  {
    slug: 'other-gear-2026-07',
    title: 'Other gear (July 2026)',
    blurb: 'FRFR-GO notes and Akai MPK Mini sound-source options.',
    written: '2026-07-18',
    file: 'other-gear-2026-07.md',
  },
];

const files = import.meta.glob<MarkdownInstance<Record<string, unknown>>>('../lab/archive/*.md', { eager: true });

export function archiveDoc(slug: string) {
  const doc = ARCHIVE.find((d) => d.slug === slug);
  if (!doc) return null;
  const md = files[`../lab/archive/${doc.file}`];
  return md ? { ...doc, Content: md.Content } : null;
}
