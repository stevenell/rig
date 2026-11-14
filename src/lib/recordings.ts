/**
 * /ideas recordings: what the upload endpoint accepts and how a file is named
 * and typed. Pure helpers, no imports, so the page script, the API and the
 * tests share them.
 */

export const RECORDING_MAX_BYTES = 50 * 1024 * 1024;

/** A recording id: 16 hex characters. The browser picks it, so a retry of the same take cannot be stored twice. */
export const isRecordingId = (s: unknown): s is string => typeof s === 'string' && /^[0-9a-f]{16}$/.test(s);

/** A new id in the browser or the Worker (same shape as newId() in src/lib/db.ts). */
export function newRecordingId(): string {
  const b = new Uint8Array(8);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

/** File extension → audio type, for files whose type the browser leaves empty (common for voice memos on Android). */
const BY_EXT: Record<string, string> = {
  webm: 'audio/webm',
  weba: 'audio/webm',
  ogg: 'audio/ogg',
  oga: 'audio/ogg',
  opus: 'audio/ogg',
  m4a: 'audio/mp4',
  mp4: 'audio/mp4',
  aac: 'audio/aac',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  flac: 'audio/flac',
  amr: 'audio/amr',
  '3gp': 'audio/3gpp',
  '3gpp': 'audio/3gpp',
  aif: 'audio/aiff',
  aiff: 'audio/aiff',
};

/**
 * The type to store and play back: the browser's own (without ";codecs=…")
 * when it is audio or video, otherwise guessed from the file name. null = not
 * an audio file.
 */
export function audioMime(type: string | null | undefined, name?: string | null): string | null {
  const t = (type || '').split(';')[0].trim().toLowerCase();
  if (t.startsWith('audio/') || t.startsWith('video/')) return t;
  if (t && t !== 'application/octet-stream') return null;
  const ext = /\.([a-z0-9]{2,5})$/i.exec(name || '')?.[1].toLowerCase();
  return (ext && BY_EXT[ext]) || null;
}

/** Extension for the stored object (recordings/<id>.<ext>). */
export function extFor(mime: string): string {
  const m = mime.toLowerCase();
  if (m.includes('webm')) return 'webm';
  if (m.includes('mp4') || m.includes('m4a')) return 'm4a';
  if (m.includes('aac')) return 'aac';
  if (m.includes('ogg') || m.includes('opus')) return 'ogg';
  if (m.includes('mpeg') || m.includes('mp3')) return 'mp3';
  if (m.includes('wav')) return 'wav';
  if (m.includes('flac')) return 'flac';
  if (m.includes('amr')) return 'amr';
  if (m.includes('3gpp')) return '3gp';
  if (m.includes('aiff')) return 'aiff';
  return 'webm';
}

type Checked = { ok: true; mime: string } | { ok: false; error: string; status: number };

/** The checks on an uploaded take, in the order the endpoint applies them. */
export function checkUpload(file: { size: number; type: string; name?: string } | null): Checked {
  if (!file || file.size === 0) return { ok: false, error: 'the recording is empty (no audio arrived)', status: 400 };
  if (file.size > RECORDING_MAX_BYTES) return { ok: false, error: 'the recording is larger than 50 MB', status: 413 };
  const mime = audioMime(file.type, file.name);
  if (!mime) return { ok: false, error: 'not an audio file', status: 415 };
  return { ok: true, mime };
}

export const fmtDuration = (ms: number | null | undefined) =>
  ms ? `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}` : '';

export const fmtBytes = (b: number) => (b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} kB`);
