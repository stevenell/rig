/**
 * Browser side of the checklist ticks (see src/lib/checks.ts). One call per
 * page: connectChecks('setup', render). The page reads checks.has(id) and
 * calls checks.set(id, true | false); this module does the rest:
 *
 *   - starts from the list the server rendered into the page (#checks-data),
 *     so every device shows the same ticks;
 *   - on the first visit after the move, uploads the ticks this browser kept
 *     in localStorage (ticked wins, nothing is un-ticked) and keeps that copy
 *     as a fallback cache;
 *   - shows a tap at once, sends it, and says so in #sync-status when the save
 *     failed (no connection, signed out) and retries by itself and on Retry;
 *   - re-reads the server's list when the tab comes back to the front.
 */
import {
  LEGACY_KEYS,
  applyPending,
  migratedKey,
  migrationUpload,
  pendingKey,
  readLegacy,
  readPending,
  settlePending,
  writeLegacy,
  type CheckList,
  type CheckState,
  type Pending,
} from './checks';
import { SaveError, getJson, postSave } from './save';

export interface Checks {
  has(id: string): boolean;
  set(id: string, checked: boolean): void;
  /** Several at once (Reset un-ticks everything with one request). */
  setMany(items: CheckState): void;
  /** Ids ticked right now. */
  ticked(): string[];
}

const RETRY_MS = [3000, 8000, 20000, 60000];

const store = {
  get(k: string): string | null {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string) {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
};

export function connectChecks(list: CheckList, onChange: () => void): Checks {
  let server: CheckState | null = null;
  try {
    server = JSON.parse(document.getElementById('checks-data')?.textContent || 'null')?.checks ?? null;
  } catch {}

  /** This browser's copy: the old pages' localStorage map, kept up to date as a fallback. */
  const cache = readLegacy(list, store.get(LEGACY_KEYS[list]));
  let pending: Pending = readPending(store.get(pendingKey(list)));
  let migrated = !!store.get(migratedKey(list));
  let stamp = 0;
  const tick = () => (stamp = Math.max(Date.now(), stamp + 1));

  if (!migrated) {
    // First visit since the ticks moved to the server: queue what this browser has and the server lacks.
    for (const id of migrationUpload(server ?? {}, cache)) pending[id] ??= { c: true, t: tick() };
  }

  let state: CheckState = {};
  let busy = false;
  let fails = 0;
  let timer = 0;
  let failure: SaveError | null = null;
  let lastRefresh = Date.now();

  const statusEl = () => document.getElementById('sync-status');

  function show(kind: 'idle' | 'saving' | 'saved' | 'failed') {
    const el = statusEl();
    if (!el) return;
    el.replaceChildren();
    el.className = `sync ${kind}`;
    if (kind === 'saving') el.textContent = 'Saving\u2026';
    else if (kind === 'saved') el.textContent = 'Saved \u2713';
    else if (kind === 'failed' && failure) {
      const n = Object.keys(pending).length;
      el.append(`${n} tick${n === 1 ? '' : 's'} not saved yet: ${failure.message}. Kept on this device. `);
      if (failure.kind === 'signed-out' || failure.kind === 'not-json') {
        const a = document.createElement('a');
        a.href = '/';
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = 'Sign in';
        el.append(a, ' ');
      }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ghost';
      b.textContent = 'Retry';
      b.addEventListener('click', () => void flush());
      el.append(b);
    }
  }

  function persist() {
    store.set(pendingKey(list), JSON.stringify(pending));
    store.set(LEGACY_KEYS[list], writeLegacy(list, state));
  }

  function apply() {
    state = applyPending(server ?? cache, pending);
    persist();
    onChange();
  }

  function markMigrated() {
    if (migrated) return;
    migrated = true;
    store.set(migratedKey(list), new Date().toISOString());
  }

  async function flush(): Promise<void> {
    if (busy) return;
    const sent = { ...pending };
    const ids = Object.keys(sent);
    if (!ids.length) {
      // Nothing of this browser's to add; only call it migrated once the server's list was really read.
      if (server) markMigrated();
      return;
    }
    busy = true;
    clearTimeout(timer);
    show('saving');
    try {
      const out = await postSave<{ ok?: boolean; checks?: CheckState }>('/api/checks', {
        list,
        items: Object.fromEntries(ids.map((id) => [id, sent[id].c])),
      });
      if (out.ok !== true || !out.checks || typeof out.checks !== 'object') throw new SaveError('not-json', 'the answer did not come from the rig');
      pending = settlePending(pending, sent);
      server = out.checks;
      fails = 0;
      failure = null;
      markMigrated();
      apply();
      show('saved');
    } catch (e) {
      failure = e instanceof SaveError ? e : new SaveError('server', String((e as Error)?.message || e));
      fails++;
      show('failed');
      if (failure.retryable) timer = window.setTimeout(() => void flush(), RETRY_MS[Math.min(fails - 1, RETRY_MS.length - 1)]);
    }
    busy = false;
    // Taps made while the request was out.
    if (!failure && Object.keys(pending).length) void flush();
  }

  /** The server's list as it is now (another device may have ticked something). */
  async function refresh(): Promise<void> {
    lastRefresh = Date.now();
    try {
      const out = await getJson<{ checks?: CheckState }>(`/api/checks?list=${encodeURIComponent(list)}`);
      if (out.checks && typeof out.checks === 'object') {
        server = out.checks;
        apply();
      }
    } catch {
      // Keep showing what we have; a failed save is reported by flush().
    }
  }

  const wake = () => {
    if (document.visibilityState !== 'visible') return;
    if (Date.now() - lastRefresh > 3000) void refresh().then(() => flush());
    else void flush();
  };
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('pageshow', (e) => {
    if ((e as PageTransitionEvent).persisted) wake();
  });
  window.addEventListener('online', () => void flush());

  state = applyPending(server ?? cache, pending);
  persist();
  // The server's list could not be read while rendering: ask again.
  if (!server) void refresh().then(() => flush());
  else void flush();

  const change = (items: CheckState) => {
    for (const [id, checked] of Object.entries(items)) pending[id] = { c: checked, t: tick() };
    failure = null;
    apply();
    void flush();
  };

  return {
    has: (id) => !!state[id],
    set: (id, checked) => change({ [id]: checked }),
    setMany: change,
    ticked: () => Object.keys(state).filter((id) => state[id]),
  };
}
