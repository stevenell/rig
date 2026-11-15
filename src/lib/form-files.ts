/**
 * Files uploaded from a procedure page (first: the two RC-505 calibration
 * backups, zipped). The file goes to the private R2 bucket under the form's
 * prefix and gets a row in rig_form_files (db/forms.sql).
 *
 * Pure helpers, no imports: what the upload endpoint accepts, how the object
 * is named, and what is inside a ZIP. Shared by the page script, the API,
 * the read script and the tests.
 */

export interface FileSpec {
  /** R2 key prefix, ending in "/". */
  prefix: string;
  /** What the file is for; one upload box per slot. */
  slots: string[];
  maxBytes: number;
  /** What the ZIP has to hold. */
  expects: 'rc505-data';
}

export const fmtMB = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** A file id: 16 hex characters (newId() in src/lib/db.ts). */
export const isFileId = (s: unknown): s is string => typeof s === 'string' && /^[0-9a-f]{16}$/.test(s);

type Checked = { ok: true } | { ok: false; error: string; status: number };

/** Said when a file is over the limit: what to zip instead. */
export const tooBigMessage = (size: number, max: number) =>
  `the file is ${fmtMB(size)}, and the rig takes ${fmtMB(max)} at most. Zip only the DATA folder inside ROLAND (about 3–4 MB), not WAVE and not the whole ROLAND folder`;

/**
 * The checks made before the file is read, in the order the endpoint applies
 * them. The page runs the same checks before sending, so a file that is too
 * big is refused at once instead of after a long upload.
 */
export function checkZipUpload(spec: FileSpec, slot: unknown, file: { size: number; name?: string } | null): Checked {
  if (typeof slot !== 'string' || !spec.slots.includes(slot)) return { ok: false, error: `slot must be one of: ${spec.slots.join(', ')}`, status: 400 };
  if (!file || file.size === 0) return { ok: false, error: 'no file arrived (or it is empty)', status: 400 };
  if (file.size > spec.maxBytes) return { ok: false, error: tooBigMessage(file.size, spec.maxBytes), status: 413 };
  if (file.name != null && !/\.zip$/i.test(file.name)) return { ok: false, error: 'not a .zip file. Right-click the DATA folder → Compress to → ZIP File, and choose the DATA.zip it makes', status: 415 };
  return { ok: true };
}

/** Every ZIP starts with a local file header ("PK\x03\x04"); an empty one starts with the end record. */
export const looksLikeZip = (b: Uint8Array) => b.length >= 22 && b[0] === 0x50 && b[1] === 0x4b && ((b[2] === 3 && b[3] === 4) || (b[2] === 5 && b[3] === 6));

export interface ZipEntry {
  /** Path inside the ZIP, with "/" between folders. */
  name: string;
  /** Size once unpacked. */
  size: number;
}

/**
 * The file list of a ZIP, read from its central directory (nothing is
 * unpacked). null when the directory cannot be read (not a ZIP, cut short, or
 * a ZIP64 archive, which a 200-file folder never is).
 */
export function zipEntries(b: Uint8Array): ZipEntry[] | null {
  if (!looksLikeZip(b)) return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  // The end record is the last 22 bytes, or earlier when the ZIP has a comment (up to 65535 bytes).
  let end = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 22 - 65535); i--) {
    if (v.getUint32(i, true) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) return null;
  const count = v.getUint16(end + 10, true);
  const dirSize = v.getUint32(end + 12, true);
  const dirStart = v.getUint32(end + 16, true);
  if (count === 0xffff || dirStart === 0xffffffff || dirStart + dirSize > b.length) return null;

  const utf8 = new TextDecoder();
  const out: ZipEntry[] = [];
  let p = dirStart;
  for (let i = 0; i < count; i++) {
    if (p + 46 > b.length || v.getUint32(p, true) !== 0x02014b50) return null;
    const size = v.getUint32(p + 24, true);
    const nameLen = v.getUint16(p + 28, true);
    const extraLen = v.getUint16(p + 30, true);
    const commentLen = v.getUint16(p + 32, true);
    if (p + 46 + nameLen > b.length) return null;
    const name = utf8.decode(b.subarray(p + 46, p + 46 + nameLen)).replace(/\\/g, '/');
    // Folders are listed too ("DATA/"): only files count.
    if (!name.endsWith('/')) out.push({ name, size });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

export interface Rc505DataSummary {
  /** Files in the ZIP. */
  entries: number;
  /** MEMORYnnnA/B.RC0 files (a full DATA folder has 198: two per memory). */
  memoryFiles: number;
  /** SYSTEM1.RC0 and SYSTEM2.RC0 are both there. */
  system: boolean;
  rhythm: boolean;
  /** Memory numbers (1–99) of which at least one file is there. */
  memories: number[];
  /** Audio or work files (.WAV, .BIN): the WAVE folder was zipped too. */
  audioFiles: number;
  /** Size of everything once unpacked. */
  unpackedBytes: number;
}

const base = (name: string) => name.slice(name.lastIndexOf('/') + 1).toUpperCase();

/** What an RC-505mkII storage backup ZIP holds, from its file names. */
export function rc505DataSummary(entries: ZipEntry[]): Rc505DataSummary {
  const names = entries.map((e) => base(e.name));
  const memories = new Set<number>();
  let memoryFiles = 0;
  for (const n of names) {
    const m = /^MEMORY(\d{3})[AB]\.RC0$/.exec(n);
    if (m) {
      memoryFiles++;
      memories.add(Number(m[1]));
    }
  }
  return {
    entries: entries.length,
    memoryFiles,
    system: names.includes('SYSTEM1.RC0') && names.includes('SYSTEM2.RC0'),
    rhythm: names.includes('RHYTHM.RC0'),
    memories: [...memories].sort((a, b) => a - b),
    audioFiles: names.filter((n) => /\.(WAV|BIN)$/.test(n)).length,
    unpackedBytes: entries.reduce((s, e) => s + e.size, 0),
  };
}

export interface ZipVerdict {
  /** Refuse the upload: this is not the settings folder at all. */
  error?: string;
  /** Saved, but something the comparison needs is missing: shown next to "Saved". */
  warnings: string[];
  summary: Rc505DataSummary | null;
}

/**
 * Is this ZIP the settings part of an RC-505 backup?
 *   - no .RC0 memory file in it → refused (the wrong folder was zipped);
 *   - memory files there but SYSTEM files or the scratch memories missing → saved, with a warning;
 *   - file list unreadable → saved, with a warning (the bytes are kept as they came).
 */
export function judgeRc505Zip(bytes: Uint8Array): ZipVerdict {
  if (!looksLikeZip(bytes)) return { error: 'this is not a ZIP file. Right-click the DATA folder → Compress to → ZIP File, and choose the DATA.zip it makes', warnings: [], summary: null };
  const entries = zipEntries(bytes);
  if (!entries) return { warnings: ['The file list inside the ZIP could not be read, so its contents were not checked. It is saved as it came.'], summary: null };
  const s = rc505DataSummary(entries);
  if (s.memoryFiles === 0) {
    return {
      error: s.audioFiles
        ? 'this ZIP holds audio files but no MEMORY….RC0 settings files: it looks like the WAVE folder. Zip the DATA folder inside ROLAND instead'
        : 'this ZIP holds no MEMORY….RC0 settings files. Zip the DATA folder inside ROLAND (it holds MEMORY001A.RC0 … SYSTEM2.RC0)',
      warnings: [],
      summary: s,
    };
  }
  const warnings: string[] = [];
  if (!s.system) warnings.push('SYSTEM1.RC0 and SYSTEM2.RC0 are not both in this ZIP. Step 9 changes system settings, so they are needed: zip the whole DATA folder.');
  const missing = [97, 98].filter((m) => !s.memories.includes(m));
  if (missing.length) warnings.push(`No files for memory ${missing.join(' and ')} in this ZIP. Zip the whole DATA folder.`);
  if (s.memoryFiles < 198) warnings.push(`${s.memoryFiles} of the 198 memory files are in this ZIP.`);
  if (s.audioFiles) warnings.push(`${s.audioFiles} audio or work file${s.audioFiles === 1 ? '' : 's'} came along (the WAVE folder). Not needed, but it does no harm.`);
  return { warnings, summary: s };
}

/** One line for the list of uploads: "201 files · 198 memory files · SYSTEM ✓". */
export function summaryLine(s: Rc505DataSummary | null): string {
  if (!s) return 'contents not checked';
  return [`${s.entries} files`, `${s.memoryFiles} memory files`, s.system ? 'SYSTEM files included' : 'SYSTEM files missing'].join(' · ');
}

/** UTC time as it appears in the object name: 20261116T193005Z. */
export const keyStamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');

/**
 * R2 key of an upload: <prefix><UTC time>_<slot>_<first 8 of the id>.zip.
 * The id makes every key different, so an upload never replaces an earlier one.
 */
export function uploadKey(spec: FileSpec, slot: string, id: string, when: Date): string {
  if (!spec.slots.includes(slot)) throw new Error(`no slot ${slot}`);
  if (!isFileId(id)) throw new Error('not a file id');
  return `${spec.prefix}${keyStamp(when)}_${slot}_${id.slice(0, 8)}.zip`;
}

/** A row of rig_form_files as the page and the read script see it. */
export interface FormFile {
  id: string;
  form: string;
  slot: string;
  r2_key: string;
  filename: string;
  bytes: number;
  sha256: string;
  /** JSON of the summary (Rc505DataSummary), or ''. */
  detail: string;
  created_at: string;
}

export function fileSummary(f: Pick<FormFile, 'detail'>): Rc505DataSummary | null {
  try {
    const o = JSON.parse(f.detail || 'null');
    return o && typeof o === 'object' && typeof o.entries === 'number' ? (o as Rc505DataSummary) : null;
  } catch {
    return null;
  }
}

/** The name a download gets: the last part of the key. */
export const downloadName = (f: Pick<FormFile, 'r2_key'>) => f.r2_key.slice(f.r2_key.lastIndexOf('/') + 1);

export const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');
