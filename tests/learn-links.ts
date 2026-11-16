/** Link and MC8-button checks shared by the /learn/rig and /learn/looper tests. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { editorFor } from '../src/data/editors.ts';
import { exerciseById } from '../src/data/exercises.ts';
import { gearById } from '../src/data/gear.ts';
import { BACKUPS } from '../src/data/backups.ts';
import { LOOPER_SECTIONS, LOOPER_TROUBLE } from '../src/data/looper.ts';
import { CAL_SECTIONS, CAL_TICK_IDS } from '../src/data/rc505-calibration.ts';
import { MEM_SECTIONS, MEM_TICK_IDS } from '../src/data/rc505-memories.ts';
import { BANKS } from '../src/data/mc8.ts';
import { BUILD_BANKS, BUILD_TARGETS } from '../src/data/mc8-build.ts';
import { ACS1_PRESETS, PEDAL_PRESETS } from '../src/data/pedal-presets.ts';
import { LVX_SLOTS } from '../src/data/lvx.ts';
import { POG3_NEW } from '../src/data/pog3.ts';
import { PF_RECIPES } from '../src/data/pitchfork.ts';
import { LESSONS, MC8_OVERVIEW } from '../src/data/rig-course.ts';
import { SETUP_SECTIONS, SETUP_STEPS } from '../src/data/setup.ts';

const ALL_BANKS = [...BANKS, ...BUILD_BANKS];

const PAGES = new URL('../src/pages/', import.meta.url);
export const readPage = (f: string) => readFileSync(new URL(f, PAGES), 'utf8');

/** The .astro file that serves a site path, or null. */
export function pageFile(path: string): string | null {
  const gear = path.match(/^\/gear\/([\w-]+)$/);
  if (gear && !existsSync(new URL(`gear/${gear[1]}.astro`, PAGES))) return gearById(gear[1]) ? 'gear/[id].astro' : null;
  const ex = path.match(/^\/learn\/exercises\/([\w-]+)$/);
  if (ex) return exerciseById(ex[1]) ? 'learn/exercises/[id].astro' : null;
  const p = path === '/' ? '/index' : path.replace(/\/$/, '');
  for (const f of [`${p.slice(1)}.astro`, `${p.slice(1)}/index.astro`]) if (existsSync(new URL(f, PAGES))) return f;
  return null;
}

/** Anchors rendered from data rather than written out in the page. */
const DYNAMIC: Record<string, (a: string) => boolean> = {
  'editors.astro': (a) => /^ed-/.test(a) && !!editorFor(a.slice(3)),
  'mc8/build.astro': (a) => BUILD_BANKS.some((b) => a === `bank-${b.n}`) || BUILD_TARGETS.some((t) => t.id === a),
  'mc8/index.astro': (a) => BANKS.some((b) => a === `bank-${b.n}`),
  'gear/pog3/settings.astro': (a) => POG3_NEW.some((n) => a === `preset-${n}`),
  'gear/lvx/presets.astro': (a) => LVX_SLOTS.some((s) => a === `slot-${s.slot}`),
  'gear/pitch-fork-plus/settings.astro': (a) => PF_RECIPES.some((r) => (!r.shares && a === `slot-${r.slot}`) || a === r.id),
  'genres.astro': (a) => ACS1_PRESETS.some((p) => a === `acs1-${p.pc}`) || PEDAL_PRESETS.some((p) => a === `preset-${p.gear}-${p.n}`),
  'gear/[id].astro': (a) => /^used-/.test(a) && readFileSync(new URL('../src/components/NightSkyUsed.astro', import.meta.url), 'utf8').includes(`id="${a}"`),
  'setup.astro': (a) => SETUP_SECTIONS.some((s) => s.id === a) || SETUP_STEPS.some((s) => s.id === a),
  'learn/exercises/[id].astro': (a) => /^s-/.test(a),
  'learn/looper.astro': (a) => LOOPER_SECTIONS.some((s) => s.id === a) || LOOPER_TROUBLE.some((t) => t.id === a),
  'backups.astro': (a) => BACKUPS.some((b) => b.device === a || b.id === a),
  'gear/rc505/calibration.astro': (a) => CAL_SECTIONS.some((s) => s.id === a) || CAL_TICK_IDS.includes(a),
  'gear/rc505/memories.astro': (a) => MEM_SECTIONS.some((s) => s.id === a) || MEM_TICK_IDS.includes(a),
  'learn/rig.astro': (a) => LESSONS.some((l) => a === `l-${l.id}`) || MC8_OVERVIEW.some((o) => o.id === a),
};

export function checkLink(href: string, where: string) {
  if (/^https?:/.test(href)) return assert.match(href, /^https:\/\//, `${where}: ${href}`);
  const [pathq, anchor] = href.split('#');
  const path = pathq.split('?')[0];
  const file = pageFile(path);
  assert.ok(file, `${where}: no page for ${path}`);
  if (!anchor) return;
  const ok = readPage(file!).includes(`id="${anchor}"`) || DYNAMIC[file!]?.(anchor);
  assert.ok(ok, `${where}: ${file} has no #${anchor}`);
  if (/^used-/.test(anchor)) assert.equal(path, '/gear/nightsky', `${where}: #${anchor} only renders on the NightSky page`);
}

/** Site paths written into prose ("see /setup#rc505-assign"). */
export const pathsIn = (s: string) => [...s.matchAll(/(?:^|[\s(])(\/[a-z][\w\-/]*(?:#[\w-]+)?)/g)].map((m) => m[1].replace(/\/$/, '') || '/');

/** Every string inside a value, however deeply nested. */
export const strings = (v: unknown): string[] =>
  typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];

const NOT_A_BANK = /(?:track|Track|tracks|INST|MIC|slot|Slot|slots|preset|Preset|presets|PC|CC|memory|ASSIGN|knob|onboard|Onboard|session|bank \d+–)\s$/;

/**
 * Every "31 A RHYTHM"-style reference must be a real button whose name follows
 * the key, and every "bank 36 C" must exist. Returns how many were checked.
 */
export function checkButtons(text: string, where: string): number {
  let n = 0;
  for (const m of text.matchAll(/(?<![\w./–-])(\d{1,2}) ([A-X])(?= [A-Z0-9])/g)) {
    if (NOT_A_BANK.test(text.slice(Math.max(0, m.index! - 12), m.index!))) continue;
    const bank = ALL_BANKS.find((b) => b.n === Number(m[1]));
    const p = bank?.presets.find((x) => x.key === m[2]);
    assert.ok(p, `${where}: no MC8 button ${m[1]} ${m[2]} (in "${text.slice(m.index!, m.index! + 40)}")`);
    assert.ok(text.slice(m.index! + m[0].length + 1).startsWith(p!.name), `${where}: ${m[1]} ${m[2]} is ${p!.name} (in "${text.slice(m.index!, m.index! + 40)}")`);
    n++;
  }
  for (const m of text.matchAll(/\bbank (\d{1,2}) ([A-X])\b/g)) {
    assert.ok(ALL_BANKS.find((b) => b.n === Number(m[1]))?.presets.some((x) => x.key === m[2]), `${where}: no MC8 button bank ${m[1]} ${m[2]}`);
    n++;
  }
  return n;
}
