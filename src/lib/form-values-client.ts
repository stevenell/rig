/**
 * Browser side of the saved answers (see src/lib/form-values.ts). One call per
 * page: connectFormValues('rc505-cal'). Every element with data-field="<id>"
 * (number and text boxes, textareas, radio groups) is then kept in step with
 * the rig:
 *
 *   - starts from the answers the server rendered into the page (#form-values-data),
 *     so every device shows the same ones;
 *   - saves a change by itself (a moment after typing stops, at once for a
 *     choice) through postSave, and says so in #values-status when the save
 *     failed (no connection, signed out), keeps the answer on this device,
 *     and retries by itself and on Retry;
 *   - elements with data-recall="<id>" show a field's value again elsewhere;
 *   - re-reads the rig's answers when the tab comes back to the front.
 *
 * Browser only.
 */
import { applyPendingValues, pendingValuesKey, readPendingValues, settlePendingValues, type FormValues, type PendingValues } from './form-values';
import { SaveError, getJson, postSave } from './save';

const RETRY_MS = [3000, 8000, 20000, 60000];
/** How long after the last keystroke a typed answer is sent. */
const TYPING_MS = 800;

export interface FormConnection {
  get(field: string): string;
  /** Every answer as shown now. */
  all(): FormValues;
  /** Answers not confirmed by the rig yet. */
  unsaved(): number;
}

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

type Input = HTMLInputElement | HTMLTextAreaElement;

export function connectFormValues(form: string, onChange: () => void = () => {}): FormConnection {
  let server: FormValues | null = null;
  try {
    server = JSON.parse(document.getElementById('form-values-data')?.textContent || 'null')?.values ?? null;
  } catch {}

  let pending: PendingValues = readPendingValues(store.get(pendingValuesKey(form)));
  let state: FormValues = {};
  let busy = false;
  let fails = 0;
  let retryTimer = 0;
  let typingTimer = 0;
  let failure: SaveError | null = null;
  let lastRefresh = Date.now();
  let stamp = 0;
  const tick = () => (stamp = Math.max(Date.now(), stamp + 1));

  const inputs = [...document.querySelectorAll<Input>('[data-field]')];
  const fieldOf = (el: Element) => (el as HTMLElement).dataset.field!;
  const statusEl = () => document.getElementById('values-status');

  function show(kind: 'idle' | 'saving' | 'saved' | 'failed') {
    const el = statusEl();
    if (!el) return;
    el.replaceChildren();
    el.className = `sync ${kind}`;
    if (kind === 'saving') el.textContent = 'Saving answers\u2026';
    else if (kind === 'saved') el.textContent = 'Answers saved \u2713';
    else if (kind === 'failed' && failure) {
      const n = Object.keys(pending).length;
      // The rig names a refused field by its id ("mix-mic2-in must be …"): show the label next to the box instead.
      const why = failure.message.replace(/\.+$/, '').replace(/\b[a-z0-9]+(?:-[a-z0-9]+)+\b/g, (id) => {
        const input = document.querySelector<HTMLElement>(`[data-field="${id}"]`);
        const label = input?.closest('[data-field-wrap]')?.querySelector('legend, span')?.textContent?.trim();
        return label || id;
      });
      el.append(`${n} answer${n === 1 ? '' : 's'} not saved yet: ${why}. Kept on this device. `);
      if (failure.kind === 'signed-out' || failure.kind === 'not-json') {
        const a = document.createElement('a');
        a.href = '/';
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = 'Sign in';
        el.append(a, ' ');
      }
      if (failure.retryable) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ghost';
        b.textContent = 'Retry';
        b.addEventListener('click', () => void flush());
        el.append(b);
      }
    }
  }

  /** Put the answers into the page. A box that is being typed in is left alone. */
  function paint() {
    for (const el of inputs) {
      const id = fieldOf(el);
      const v = state[id] ?? '';
      if (el instanceof HTMLInputElement && el.type === 'radio') {
        el.checked = el.value === v;
      } else if (el !== document.activeElement && el.value !== v) {
        el.value = v;
      }
      // A note that holds text is opened, so it is never hidden inside a closed "Skipped / looked different".
      if (v && el instanceof HTMLTextAreaElement) el.closest('details')?.setAttribute('open', '');
      el.closest('[data-field-wrap]')?.classList.toggle('unsaved', id in pending);
    }
    for (const el of document.querySelectorAll<HTMLElement>('[data-recall]')) {
      const v = state[el.dataset.recall!] ?? '';
      el.textContent = v || '\u2014';
      el.classList.toggle('empty', !v);
    }
  }

  function apply() {
    state = applyPendingValues(server ?? {}, pending);
    store.set(pendingValuesKey(form), JSON.stringify(pending));
    paint();
    onChange();
  }

  /** Send some answers; they leave the unsent list only when the rig confirms them. */
  async function send(sent: PendingValues): Promise<void> {
    const out = await postSave<{ ok?: boolean; values?: FormValues }>('/api/form-values', {
      form,
      values: Object.fromEntries(Object.entries(sent).map(([id, p]) => [id, p.v])),
    });
    if (out.ok !== true || !out.values || typeof out.values !== 'object') throw new SaveError('not-json', 'the answer did not come from the rig');
    pending = settlePendingValues(pending, sent);
    server = out.values;
  }

  async function flush(): Promise<void> {
    clearTimeout(typingTimer);
    if (busy) return;
    const sent = { ...pending };
    const ids = Object.keys(sent);
    if (!ids.length) return;
    busy = true;
    clearTimeout(retryTimer);
    show('saving');
    try {
      try {
        await send(sent);
      } catch (e) {
        // One refused answer (a number out of range) must not hold the others back: send them one at a time.
        if (!(e instanceof SaveError) || e.kind !== 'rejected' || ids.length < 2) throw e;
        let refused: SaveError | null = null;
        for (const id of ids) {
          try {
            await send({ [id]: sent[id] });
          } catch (x) {
            if (!(x instanceof SaveError) || x.kind !== 'rejected') throw x;
            refused = x;
          }
        }
        if (refused) throw refused;
      }
      fails = 0;
      failure = null;
      apply();
      show('saved');
    } catch (e) {
      failure = e instanceof SaveError ? e : new SaveError('server', String((e as Error)?.message || e));
      fails++;
      apply();
      show('failed');
      if (failure.retryable) retryTimer = window.setTimeout(() => void flush(), RETRY_MS[Math.min(fails - 1, RETRY_MS.length - 1)]);
    }
    busy = false;
    // Answers changed while the request was out.
    if (!failure && Object.keys(pending).length) void flush();
  }

  /** The rig's answers as they are now (another device may have typed something). */
  async function refresh(): Promise<void> {
    lastRefresh = Date.now();
    try {
      const out = await getJson<{ values?: FormValues }>(`/api/form-values?form=${encodeURIComponent(form)}`);
      if (out.values && typeof out.values === 'object') {
        server = out.values;
        apply();
      }
    } catch {
      // Keep showing what we have; a failed save is reported by flush().
    }
  }

  function change(id: string, value: string, now: boolean) {
    pending[id] = { v: value, t: tick() };
    failure = null;
    apply();
    clearTimeout(typingTimer);
    if (now) void flush();
    else typingTimer = window.setTimeout(() => void flush(), TYPING_MS);
  }

  for (const el of inputs) {
    const id = fieldOf(el);
    if (el instanceof HTMLInputElement && el.type === 'radio') {
      // A second click on the chosen answer clears it (a radio cannot be un-chosen otherwise).
      el.addEventListener('click', () => {
        if ((state[id] ?? '') === el.value) {
          el.checked = false;
          change(id, '', true);
        } else {
          change(id, el.value, true);
        }
      });
    } else {
      el.addEventListener('input', () => change(id, el.value, false));
      // Leaving the box: send at once, and show the value as the rig keeps it.
      el.addEventListener('change', () => void flush());
      el.addEventListener('blur', () => {
        void flush();
        paint();
      });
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
  // Closing the tab mid-word: the answer is already in localStorage and is sent on the next visit.

  // No onChange() yet: the page calls its own render once everything is connected.
  state = applyPendingValues(server ?? {}, pending);
  paint();
  // The rig's answers could not be read while rendering: ask again.
  if (!server) void refresh().then(() => flush());
  else void flush();

  return {
    get: (id) => state[id] ?? '',
    all: () => ({ ...state }),
    unsaved: () => Object.keys(pending).length,
  };
}
