/**
 * Manuals library. docs/manuals/manifest.json lists every document fetched
 * for the gear in gear.ts. Files live in the private R2 bucket under
 * `manuals/<file>` (the PDFs are not in git) and are served behind Access
 * by /api/manuals/<file>.
 */
import manifest from '../../docs/manuals/manifest.json';

export type ManualKind = 'manual' | 'midi' | 'quickstart' | 'specs' | 'html' | 'url' | 'missing';

export interface ManualEntry {
  device: string;
  title: string;
  kind: ManualKind;
  /** Path under docs/manuals/ and under `manuals/` in R2, e.g. "pog3/manual.pdf". */
  file?: string | null;
  sourceUrl?: string;
  retrieved?: string;
  version?: string | null;
  bytes?: number | null;
  /** Why a `missing` entry could not be found. */
  reason?: string;
}

export const MANIFEST = manifest as { generated: string; storage: string; entries: ManualEntry[] };
export const MANUALS: ManualEntry[] = MANIFEST.entries;

export const KIND_LABEL: Record<ManualKind, string> = {
  manual: 'Manual',
  midi: 'MIDI chart',
  quickstart: 'Quick start',
  specs: 'Specs',
  html: 'Web page',
  url: 'Link',
  missing: 'Missing',
};

export const manualsFor = (device: string) => MANUALS.filter((m) => m.device === device);

/** Link to open a document: the worker route for stored files, else the source URL. */
export const manualHref = (m: ManualEntry) => (m.file ? `/api/manuals/${m.file}` : m.sourceUrl ?? '#');

export const manualByFile = (file: string) => MANUALS.find((m) => m.file === file);

export const fmtBytes = (n?: number | null) =>
  n == null ? '' : n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
