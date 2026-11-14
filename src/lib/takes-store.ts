/**
 * Takes recorded on /ideas, kept in this browser (IndexedDB) until the rig
 * confirms it has them. Before Nov 2026 a take lived only in the page's memory
 * until "Save idea" was pressed: a reload, a tab the phone closed in the
 * background or a missed button lost it. Now:
 *
 *   - while recording, every second of audio is written here as it arrives,
 *     so an interrupted recording can be recovered;
 *   - a finished take stays here until the upload is confirmed, then it is
 *     removed (the rig's copy is the one that counts).
 *
 * Browser only. openTakes() resolves to null when IndexedDB is unavailable
 * (some private modes); the page then keeps takes in memory and says so.
 */

export interface Take {
  /** 16 hex characters; also the recording's id on the rig, so a retry cannot store it twice. */
  id: string;
  /** recording = still being recorded (or interrupted); ready = finished, waiting for the rig. */
  state: 'recording' | 'ready';
  blob?: Blob;
  mime: string;
  bytes: number;
  durationMs: number;
  createdAt: number;
  /** When the last second of audio arrived (ms): a "recording" take that has gone quiet was interrupted. */
  lastAt: number;
  title: string;
  notes: string;
  song_id: string;
  ref: string;
  /** Original file name, for uploaded files. */
  name?: string;
  /** Put back together from an interrupted recording. */
  recovered?: boolean;
  /** An upload was started at least once (its answer may have been lost). */
  tried?: boolean;
}

export interface TakeStore {
  put(take: Take): Promise<void>;
  all(): Promise<Take[]>;
  /** Removes the take and its recorded seconds. */
  remove(id: string): Promise<void>;
  addChunk(id: string, seq: number, blob: Blob): Promise<void>;
  chunks(id: string): Promise<Blob[]>;
}

const DB_NAME = 'rig-ideas';
const TAKES = 'takes';
const CHUNKS = 'chunks';

const done = <T>(req: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const finished = (tx: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });

export async function openTakes(): Promise<TakeStore | null> {
  if (typeof indexedDB === 'undefined') return null;
  let db: IDBDatabase;
  try {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains(TAKES)) d.createObjectStore(TAKES, { keyPath: 'id' });
      if (!d.objectStoreNames.contains(CHUNKS)) d.createObjectStore(CHUNKS, { keyPath: ['take', 'seq'] });
    };
    db = await done(req);
  } catch {
    return null;
  }
  const range = (id: string) => IDBKeyRange.bound([id, 0], [id, Number.MAX_SAFE_INTEGER]);

  return {
    async put(take) {
      const tx = db.transaction(TAKES, 'readwrite');
      tx.objectStore(TAKES).put(take);
      await finished(tx);
    },
    async all() {
      const list = await done(db.transaction(TAKES).objectStore(TAKES).getAll() as IDBRequest<Take[]>);
      return list.sort((a, b) => a.createdAt - b.createdAt);
    },
    async remove(id) {
      const tx = db.transaction([TAKES, CHUNKS], 'readwrite');
      tx.objectStore(TAKES).delete(id);
      tx.objectStore(CHUNKS).delete(range(id));
      await finished(tx);
    },
    async addChunk(id, seq, blob) {
      const tx = db.transaction(CHUNKS, 'readwrite');
      tx.objectStore(CHUNKS).put({ take: id, seq, blob });
      await finished(tx);
    },
    async chunks(id) {
      const rows = await done(db.transaction(CHUNKS).objectStore(CHUNKS).getAll(range(id)) as IDBRequest<{ seq: number; blob: Blob }[]>);
      return rows.sort((a, b) => a.seq - b.seq).map((r) => r.blob);
    },
  };
}

/** Seconds without new audio after which a "recording" take counts as interrupted rather than live in another tab. */
export const INTERRUPTED_AFTER_MS = 15000;
