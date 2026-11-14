/**
 * Every ordinary "Save" form on the site (notes, practice log, songs, tabs,
 * lessons, patches…) posts to /api/… and gets "303 → back to the page".
 *
 * Sent the plain browser way, a save made after the Cloudflare Access session
 * ran out never reaches the rig: the browser is taken to the sign-in page and
 * comes back to an empty form, with the typed text gone and nothing said.
 *
 * This sends the same form in the background instead (postSave), so:
 *   - saved  → the page reloads / moves on exactly as before;
 *   - failed → the form stays as typed and says why, with a sign-in link when
 *     the session ran out.
 *
 * Forms opt out with data-native (file downloads), or by handling submit
 * themselves and calling preventDefault(). Without JavaScript the forms still
 * post the plain way.
 *
 * Loaded once by RigLayout. Browser only.
 */
import { SaveError, afterSave, postSave } from './save.ts';

/** The forms this takes over: same-site POSTs to /api/ that nobody else handled. */
export function wantsBackgroundSave(f: { method: string; action: string | null; native: boolean; target: string | null }, origin: string, here: string): boolean {
  if (f.native || f.method.toLowerCase() !== 'post') return false;
  if (f.target && f.target !== '_self') return false;
  let u: URL;
  try {
    u = new URL(f.action || here, here);
  } catch {
    return false;
  }
  return u.origin === origin && u.pathname.startsWith('/api/');
}

function message(form: HTMLFormElement): HTMLElement {
  let box = form.querySelector<HTMLElement>(':scope > .save-msg');
  if (!box) {
    box = document.createElement('p');
    box.className = 'save-msg';
    box.setAttribute('role', 'alert');
    form.append(box);
  }
  return box;
}

function showFailure(form: HTMLFormElement, err: SaveError) {
  const box = message(form);
  box.className = 'save-msg err';
  box.replaceChildren(`Not saved: ${err.message}. What you typed is still here. `);
  if (err.kind === 'signed-out' || err.kind === 'not-json') {
    const a = document.createElement('a');
    a.href = '/';
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'Sign in again';
    box.append(a, ' (opens a new tab), then come back and press the button once more.');
  } else if (err.retryable) {
    box.append('Press the button again to retry.');
  }
  box.scrollIntoView({ block: 'nearest' });
}

async function submit(form: HTMLFormElement, submitter: HTMLElement | null, action: string) {
  if (form.dataset.saving) return;
  let fd: FormData;
  try {
    fd = new FormData(form, submitter);
  } catch {
    // Older browsers: no submitter argument.
    fd = new FormData(form);
    const s = submitter as HTMLButtonElement | null;
    if (s?.name) fd.append(s.name, s.value);
  }
  const hasFile = [...fd.values()].some((v) => typeof v !== 'string' && v.size > 0);
  const buttons = [...form.querySelectorAll<HTMLButtonElement>('button, input[type="submit"]')].filter((b) => !b.disabled);
  form.dataset.saving = '1';
  buttons.forEach((b) => (b.disabled = true));
  const box = form.querySelector<HTMLElement>(':scope > .save-msg');
  if (box) {
    box.className = 'save-msg';
    box.textContent = 'Saving…';
  }
  try {
    const out = await postSave<{ location?: string }>(action, fd, { timeout: hasFile ? 120000 : 30000 });
    dirty = false;
    // Where the endpoint would have sent the browser; endpoints that answer JSON directly leave it to the form's "return".
    const back = fd.get('return');
    const target = typeof out.location === 'string' ? out.location : typeof back === 'string' && back.startsWith('/') && !back.startsWith('//') ? back : '';
    const next = afterSave(target || location.pathname + location.search, location);
    if (next.reload) {
      const hash = next.href.includes('#') ? next.href.slice(next.href.indexOf('#')) : '';
      if (hash && hash !== location.hash) history.replaceState(null, '', next.href);
      location.reload();
    } else {
      location.assign(next.href);
    }
    // The buttons stay disabled: the page is on its way out.
  } catch (x) {
    delete form.dataset.saving;
    buttons.forEach((b) => (b.disabled = false));
    showFailure(form, x instanceof SaveError ? x : new SaveError('server', String((x as Error)?.message || x)));
  }
}

/** Something was typed into a form on this page and not saved yet. */
let dirty = false;

export function enhanceForms() {
  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (e.defaultPrevented || !(form instanceof HTMLFormElement)) return;
    const submitter = (e as SubmitEvent).submitter;
    const action = submitter?.getAttribute('formaction') || form.getAttribute('action');
    const wants = wantsBackgroundSave(
      {
        method: submitter?.getAttribute('formmethod') || form.getAttribute('method') || 'get',
        action,
        native: form.hasAttribute('data-native'),
        target: form.getAttribute('target'),
      },
      location.origin,
      location.href,
    );
    if (!wants) return;
    e.preventDefault();
    void submit(form, submitter, action || location.href);
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    if ((t instanceof HTMLTextAreaElement || t instanceof HTMLInputElement) && t.form?.getAttribute('method')?.toLowerCase() === 'post') dirty = true;
  });

  // Back / forward can show a remembered copy of a page from before a save
  // (it looks as if the change went away). On pages that list saved things,
  // re-read it from the rig, unless something typed here would be lost.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted || dirty) return;
    if (document.querySelector('form[method="post" i][action^="/api/"]:not([data-native])')) location.reload();
  });
}
