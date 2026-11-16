/**
 * Browser side of src/lib/step-need.ts: recounts the "What is left" box
 * (src/components/WhatLeft.astro), the section counts and the top counter
 * whenever a tick or an answer changes. Browser only.
 */
import { NEED_LABEL, itemDone, itemName, leftLine, progress, resolveNeed, type Getter, type Has, type NeedItem, type Progress } from './step-need';

export function readNeedItems(): { items: NeedItem[]; rawLabel: string } {
  try {
    const d = JSON.parse(document.getElementById('need-data')?.textContent || '{}');
    return { items: Array.isArray(d.items) ? d.items : [], rawLabel: String(d.rawLabel ?? 'ticks') };
  } catch {
    return { items: [], rawLabel: 'ticks' };
  }
}

const text = (sel: string, s: string, show = true) => {
  const el = document.querySelector<HTMLElement>(sel);
  if (!el) return;
  el.textContent = s;
  el.hidden = !show;
};

export function renderNeed(items: NeedItem[], rawLabel: string, has: Has, get: Getter): Progress {
  const p = progress(items, has, get);
  text('[data-left-line]', leftLine(p));
  const list = document.querySelector('[data-left-list]');
  list?.replaceChildren(
    ...p.left.map((it) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${it.id}`;
      a.textContent = itemName(it);
      li.append(a);
      return li;
    }),
  );
  text('[data-optional-line]', `${NEED_LABEL.optional}, not counted: ${p.optional.map(itemName).join(' · ')}`, p.optional.length > 0);
  text('[data-not-needed-line]', `${NEED_LABEL['not-needed']} now: ${p.notNeeded.map(itemName).join(' · ')}`, p.notNeeded.length > 0);
  text('[data-raw-line]', `${p.ticked} / ${p.total} ${rawLabel} ticked.`);

  for (const [id, c] of Object.entries(p.sections)) {
    for (const n of document.querySelectorAll<HTMLElement>(`[data-sec-count="${id}"]`)) {
      n.textContent = c.needed ? (c.left ? `${c.left} left` : 'done') : '—';
      n.classList.toggle('full', c.left === 0);
    }
    const bar = document.querySelector<HTMLElement>(`[data-sec-bar="${id}"]`);
    if (bar) bar.style.width = c.needed ? `${(100 * (c.needed - c.left)) / c.needed}%` : '100%';
  }
  for (const it of items) {
    const el = document.querySelector<HTMLElement>(`[data-id="${it.id}"]`);
    if (!el) continue;
    el.dataset.needNow = resolveNeed(it.status, get);
    el.classList.toggle('is-answered', !has(it.id) && itemDone(it, has, get));
  }
  const count = document.getElementById('left-count');
  if (count) count.textContent = String(p.left.length);
  const bar = document.getElementById('done-bar');
  if (bar) bar.style.width = p.needed ? `${(100 * p.neededDone) / p.needed}%` : '100%';
  return p;
}
