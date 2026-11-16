import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { editorFor } from '../src/data/editors.ts';
import { GEAR, gearById } from '../src/data/gear.ts';
import { BANKS, CHANNEL_PLAN, RC505_ASSIGNS, chOf } from '../src/data/mc8.ts';
import { BUILD_BANKS, BUILD_TARGETS } from '../src/data/mc8-build.ts';
import { LVX_SLOTS } from '../src/data/lvx.ts';
import { POG3_NEW } from '../src/data/pog3.ts';
import { SETUP_SECTIONS, SETUP_STEPS, STILL_TO_VERIFY, waitingFor, type SetupItem } from '../src/data/setup.ts';
import { keyRangeShort, keyShort } from '../src/lib/mc8-keys.ts';

const PAGES = new URL('../src/pages/', import.meta.url);
const read = (f: string) => readFileSync(new URL(f, PAGES), 'utf8');
const preset = (bank: number, key: string) => BANKS.find((b) => b.n === bank)!.presets.find((p) => p.key === key)!;

/** The .astro file that serves a site path, or null. */
function pageFile(path: string): string | null {
  const gear = path.match(/^\/gear\/([\w-]+)$/);
  if (gear && !existsSync(new URL(`gear/${gear[1]}.astro`, PAGES))) return gearById(gear[1]) ? 'gear/[id].astro' : null;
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
  'gear/[id].astro': (a) => /^used-/.test(a) && readFileSync(new URL('../src/components/NightSkyUsed.astro', import.meta.url), 'utf8').includes(`id="${a}"`),
};

function checkLink(href: string, where: string) {
  if (/^https?:/.test(href)) return assert.match(href, /^https:\/\//, `${where}: ${href}`);
  const [path, anchor] = href.split('#');
  const file = pageFile(path);
  assert.ok(file, `${where}: no page for ${path}`);
  if (!anchor) return;
  const src = read(file!);
  const ok = src.includes(`id="${anchor}"`) || DYNAMIC[file!]?.(anchor);
  assert.ok(ok, `${where}: ${file} has no #${anchor}`);
  if (path === '/gear/nightsky' && anchor === 'exp-setup') assert.ok(gearById('nightsky')?.expSetup, 'NightSky heel/toe section is conditional on expSetup');
  if (/^used-/.test(anchor)) {
    assert.equal(path, '/gear/nightsky', `${where}: #${anchor} only renders on the NightSky page`);
    assert.match(src, /g\.id === 'nightsky' && <NightSkyUsed \/>/);
  }
}

const texts = (items: SetupItem[]) => items.flatMap((i) => (typeof i === 'string' ? [i] : [i.title, ...i.items]));
const pathsIn = (s: string) => [...s.matchAll(/(?:^|[\s(])(\/[a-z][\w\-/]*(?:#[\w-]+)?)/g)].map((m) => m[1].replace(/\/$/, '') || '/');

test('step and section ids are unique, stable slugs', () => {
  const ids = [...SETUP_SECTIONS.map((s) => s.id), ...SETUP_STEPS.map((s) => s.id)];
  assert.equal(new Set(ids).size, ids.length, 'duplicate id');
  for (const id of ids) assert.match(id, /^[a-z0-9][a-z0-9-]*$/, id);
  assert.ok(SETUP_STEPS.length >= 30, `${SETUP_STEPS.length} steps`);
  for (const s of SETUP_STEPS) assert.ok(s.items.length > 0, `${s.id} has no items`);
});

test('every link, and every site path named in the text, resolves to a page (and anchor)', () => {
  for (const sec of SETUP_SECTIONS) {
    for (const l of sec.links ?? []) checkLink(l.href, sec.id);
    if (sec.intro) for (const p of pathsIn(sec.intro)) checkLink(p, `${sec.id} intro`);
    for (const st of sec.steps) {
      for (const l of st.links ?? []) checkLink(l.href, st.id);
      for (const t of texts(st.items)) for (const p of pathsIn(t)) checkLink(p, st.id);
    }
  }
  for (const v of STILL_TO_VERIFY) for (const p of pathsIn(v)) checkLink(p, 'still to verify');
  for (const p of ['/mc8', '/mc8/build', '/editors', '/']) assert.ok(read(pageFile(p)!).includes('href="/setup"'), `${p} links to /setup`);
});

test('channels match the channel plan, and every planned device except the MC8 has its channel step', () => {
  const plan = new Map(CHANNEL_PLAN.map((c) => [c.device, c.ch]));
  const withCh = SETUP_STEPS.filter((s) => s.channel);
  for (const s of withCh) {
    const { device, ch } = s.channel!;
    assert.equal(chOf(device), ch, `${s.id}: gear.ts plans ${device} on ${chOf(device)}`);
    if (plan.has(device)) assert.equal(plan.get(device), ch, `${s.id}: CHANNEL_PLAN has ${device} on ${plan.get(device)}`);
    assert.match(s.title, new RegExp(`ch ${ch}$`), `${s.id}: title shows the channel`);
    assert.ok(s.gear?.includes(device), `${s.id}: gear lists ${device}`);
  }
  for (const c of CHANNEL_PLAN.filter((x) => x.device !== 'mc8')) assert.ok(withCh.some((s) => s.channel!.device === c.device), `no channel step for ${c.device}`);
  assert.equal(new Set(withCh.map((s) => s.channel!.device)).size, withCh.length, 'one channel step per device');
});

test('the MIDI section follows the 5-pin Thru chain: POG3, then NightSky, then RC-505, then KeyStep', () => {
  const order = SETUP_SECTIONS[0].steps.map((s) => s.channel?.device);
  const at = (d: string) => order.indexOf(d);
  assert.ok(at('pog3') < at('nightsky') && at('nightsky') < at('rc505') && at('rc505') < at('keystep37'));
  assert.ok(at('ridge') < at('moho') && at('moho') < at('elipse') && at('elipse') < at('acs1'));
  assert.ok(SETUP_SECTIONS[0].steps.findIndex((s) => s.id === 'volca-drum-fw') < at('volca-drum'), 'firmware before single-channel mode');
});

test('gear ids are real; steps for incoming gear say "when it arrives", the rest do not', () => {
  for (const s of SETUP_STEPS) for (const id of s.gear ?? []) assert.ok(gearById(id), `${s.id}: unknown gear ${id}`);
  const incoming = GEAR.filter((g) => g.status === 'incoming').map((g) => g.id);
  assert.ok(incoming.length > 0);
  for (const id of incoming) assert.ok(SETUP_STEPS.some((s) => s.gear?.includes(id) && waitingFor(s).length), `${id} has no "when it arrives" step`);
  for (const s of SETUP_STEPS) assert.equal(waitingFor(s).length > 0, (s.gear ?? []).some((id) => incoming.includes(id)), s.id);
  for (const id of ['hm300', 'exp-2', 'exp-ampero']) assert.ok(waitingFor(SETUP_STEPS.find((s) => s.id === id)!).length, id);
});

test('NightSky learn uses bank 30 G, whose only message is a PC on the NightSky channel', () => {
  const g = preset(30, 'G');
  assert.equal(g.msgs.length, 1);
  assert.deepEqual([g.msgs[0].type, g.msgs[0].device, g.msgs[0].action], ['PC', 'nightsky', 'Press']);
  assert.ok(texts(SETUP_STEPS.find((s) => s.id === 'nightsky-midi')!.items).some((t) => t.includes(`bank 30, page 1, switch G (${g.name})`)));
  // Why not a BUILD button: they send a PC on another channel before the NightSky's.
  for (const t of BUILD_TARGETS.filter((x) => x.device === 'nightsky')) {
    const firstPc = t.msgs.find((m) => m.type === 'PC')!;
    assert.notEqual(firstPc.device, 'nightsky', `${t.bank} ${t.key}`);
  }
  assert.match(CHANNEL_PLAN.find((c) => c.device === 'nightsky')!.how, /bank 30, page 1, switch G \(NS CH6\)/);
});

test('bank 1 H long press no longer claims to start the RC-505 rhythm; bank 2 O does', () => {
  const long = preset(1, 'H').msgs.find((m) => m.action === 'Long Press')!;
  assert.doesNotMatch(long.note!, /RC-505 rhythm(?!: bank 2 O)/);
  assert.ok(long.note!.length <= 48, 'MC8 message notes are cut at 48 characters');
  assert.ok(preset(30, 'G').msgs[0].note!.length <= 48);
  assert.equal(preset(2, 'O').name, 'RHYTHM');
  assert.ok(preset(2, 'O').msgs.some((m) => m.device === 'rc505' && m.n === 15));
});

test('RC-505 steps A–E sit together, in order, before the KeyStep', () => {
  const ids = SETUP_SECTIONS[0].steps.map((s) => s.id);
  const rc = ['rc505-midi', 'rc505-inputs', 'rc505-assign', 'rc505-write', 'rc505-copy'];
  const at = ids.indexOf(rc[0]);
  assert.deepEqual(ids.slice(at, at + rc.length), rc);
  assert.ok(at + rc.length <= ids.indexOf('keystep-midi'));
  rc.forEach((id, i) => assert.match(SETUP_STEPS.find((s) => s.id === id)!.title, new RegExp(`^RC-505mkII ${'ABCDE'[i]} · `), id));
});

test('RC-505 steps use the Parameter Guide screen names and say which values are factory', () => {
  const all = (id: string) => texts(SETUP_STEPS.find((s) => s.id === id)!.items).join('\n');
  const inputs = all('rc505-inputs');
  // NS lives under INPUT → DYNAMICS, gain / stereo link / phantom under INPUT → SETUP.
  assert.ok(inputs.indexOf('SETUP:') < inputs.indexOf('INST2 GAIN: INST → LINE') && inputs.indexOf('INST2 GAIN') < inputs.indexOf('DYNAMICS:'));
  assert.ok(inputs.indexOf('DYNAMICS:') < inputs.indexOf('INST 1 NS: 40 → 0'));
  for (const s of ['PHANTOM MIC1: OFF. Leave as is (factory)', 'STEREO LINK INST1 and INST2: ON', 'PREFERENCE MIC / INST1 / INST2: SYSTEM', 'AUTO OFF: 20MIN → OFF']) assert.ok(inputs.includes(s), s);
  const midi = all('rc505-midi');
  for (const s of [`RX CH CTL: 1 → ${chOf('rc505')}`, 'SYNC CLOCK: AUTO → MIDI', 'SYNC OUT: ON → OFF', 'SYNC START: ALL → OFF', 'PC OUT: ON → OFF', 'THRU MIDI IN: OFF → MIDI OUT', 'hold [MENU] while switching [POWER] on'])
    assert.ok(midi.includes(s), s);
  const assign = all('rc505-assign');
  for (const s of ['SOURCE MODE: MOMENT', 'SOURCE ACT. LO 0, SOURCE ACT. HI 127', 'memory 01']) assert.ok(assign.includes(s), s);
  assert.match(all('rc505-write'), /\[EXIT\] and \[ENTER\] together[\s\S]*knob \[1\] \(WRITE\)[\s\S]*\[ENTER\]/);
  assert.match(all('rc505-copy'), /NOT EMPTY/);
  const everywhere = [...SETUP_STEPS.flatMap((s) => texts(s.items)), read('mc8/index.astro'), ...gearById('rc505')!.settings!].join('\n');
  assert.doesNotMatch(everywhere, /ACT LO 64|MENU → INPUT:|MIC 1 phantom/);
});

test('RC-505 table is the full ASSIGN 1–16 template; test-pass names match the plan', () => {
  const rc = SETUP_STEPS.find((s) => s.id === 'rc505-assign')!;
  assert.equal(rc.table!.rows.length, 16);
  assert.deepEqual(rc.table!.rows.map((r) => r[0]), RC505_ASSIGNS.map((a) => String(a.n)));
  assert.deepEqual(rc.table!.rows.map((r) => r[1]), RC505_ASSIGNS.map((a) => `MIDI CC#${String(a.n).padStart(2, '0')}`));
  // Every bank 2 button lands on the ASSIGN with its CC number; the EX-P on 16.
  const b2 = BANKS.find((b) => b.n === 2)!;
  for (const p of b2.presets) {
    const m = p.msgs.find((x) => x.device === 'rc505' && (x.action === 'Press' || x.action === 'Pos 1'));
    if (m) assert.ok(rc.table!.rows[m.n! - 1][3].split(' · ').includes(`bank 2 ${keyShort(p.key)}`), `2 ${p.key} → ASSIGN ${m.n}`);
  }
  // Page 2 buttons are written by page and switch: ASSIGN 9 is bank 2, page 2, switch A.
  assert.ok(rc.table!.rows[8][3].split(' · ').includes('bank 2 p2 A'));
  // Since v12: the five track picks on ASSIGN 8, the hold and the latch both on ASSIGN 14.
  assert.deepEqual(rc.table!.rows[7][3].split(' · '), ['bank 2 p3 A', 'bank 2 p3 B', 'bank 2 p3 C', 'bank 2 p3 D', 'bank 2 p3 E']);
  assert.deepEqual(rc.table!.rows[13][3].split(' · ').filter((x) => x.startsWith('bank 2 ')), ['bank 2 p2 F', 'bank 2 p3 F']);
  assert.ok(rc.table!.rows[15][3].includes('bank 2 EX-P'));
  assert.match(rc.table!.rows[15][2], /^CUR\.TRK LEVEL; TARGET MIN 0, MAX 100/);
  // Targets are names from the Parameter Guide's TARGET list (pp.24–27).
  const pgTargets = /^(TRK[1-5] (REC\/PLY|PLY\/STP|STOP|CLEAR|UN\/RED|LEVEL)|CUR\.TRK (REC\/PLY|PLY\/STP|STOP|CLEAR|UN\/RED|LEVEL|NUM|M\.SET|M\.BACK|REVERSE)|ALL ST\/STP|TAP TEMPO|RHYTHM ST\/STP|T FX A)$/;
  for (const a of RC505_ASSIGNS) assert.match(a.target, pgTargets, `ASSIGN ${a.n}`);
  assert.match(gearById('rc505')!.settings!.join(' '), /ASSIGN 1–16/);
  assert.doesNotMatch(gearById('rc505')!.settings!.join(' '), /ASSIGN 1–8\b/);
  const names = 'ABCDEFGHIJKLMNOQRSTUV'.split('').map((k) => preset(2, k).name);
  assert.deepEqual(names, ['TRK1', 'TRK2', 'TRK3', 'TRK4', 'TRK5', 'ALL PLAY', 'UNDO', 'TAP', 'CLEAR', 'PLAY/STOP', 'MARK', 'BACK', 'REVERSE', 'FX HOLD', 'RHYTHM', 'SEL TRK1', 'SEL TRK2', 'SEL TRK3', 'SEL TRK4', 'SEL TRK5', 'FX LATCH']);
  for (const n of names) assert.ok(n.length <= 10 && /^[ -~]+$/.test(n), n);
  assert.deepEqual(['C', 'D'].map((k) => preset(36, k).msgs[0].v), ['Start', 'Stop']);
});

test('preset build steps point at the BUILD buttons that exist', () => {
  for (const [id, device] of [['build-acs1', 'acs1'], ['build-pog3', 'pog3'], ['build-tensor', 'tensor'], ['build-nightsky', 'nightsky']] as const) {
    const ts = BUILD_TARGETS.filter((t) => t.device === device);
    const step = SETUP_STEPS.find((s) => s.id === id)!;
    assert.ok(step.title.includes(`bank ${ts[0].bank}, ${keyRangeShort(ts[0].key, ts[ts.length - 1].key)}`), `${id}: ${step.title}`);
  }
  assert.match(SETUP_STEPS.find((s) => s.id === 'build-kernom')!.title, /bank 37, p2 D to p3 D/);
});
