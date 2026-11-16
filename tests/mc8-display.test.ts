/**
 * How MC8 buttons are shown: by page, by the switch letter printed on the MC8 (A–H)
 * and by the name on its screen. The plan, the editor and every stored ref keep the
 * preset letter A–X; nothing the reader sees names a button by a bare letter I–X.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as bass from '../src/data/bass.ts';
import * as backups from '../src/data/backups.ts';
import * as chain from '../src/data/chain.ts';
import * as editors from '../src/data/editors.ts';
import * as exercises from '../src/data/exercises.ts';
import * as expression from '../src/data/expression.ts';
import * as gear from '../src/data/gear.ts';
import * as genres from '../src/data/genres.ts';
import * as looper from '../src/data/looper.ts';
import * as lostFound from '../src/data/lost-found.ts';
import * as lfTrial from '../src/data/lost-found-trial.ts';
import * as lvx from '../src/data/lvx.ts';
import * as plan from '../src/data/mc8.ts';
import * as build from '../src/data/mc8-build.ts';
import * as nightsky from '../src/data/nightsky.ts';
import * as overrides from '../src/data/overrides.ts';
import * as pedalPresets from '../src/data/pedal-presets.ts';
import * as pitchfork from '../src/data/pitchfork.ts';
import * as pog3 from '../src/data/pog3.ts';
import * as course from '../src/data/rig-course.ts';
import * as setup from '../src/data/setup.ts';
import { BANKS, noteText, msgText, type PlanBank } from '../src/data/mc8.ts';
import { BUILD_BANKS } from '../src/data/mc8-build.ts';
import { CAL_INTRO, CAL_MC8_NAMES, CAL_NEEDS, CAL_NOTES, CAL_SECTIONS, CAL_SECTION_NOW, CAL_STATUS, CAL_STEPS, CAL_TABLES, CAL_WARNINGS, b2, calStrings } from '../src/data/rc505-calibration.ts';
import { MEM_INTRO, MEM_MC8_ROWS, MEM_MEMORIES, MEM_SECTIONS, MEM_WARNINGS, memButton, memWhere } from '../src/data/rc505-memories.ts';
import { v12Strings } from '../src/data/mc8-v12.ts';
import { v13Strings } from '../src/data/mc8-v13.ts';
import { labFacts, labNotesMarkdown, normalizeCombo, type LabNote } from '../src/lib/lab-notes.ts';
import { EXPORT_BANKS, bankFile } from '../src/lib/mc8-export.ts';
import {
  MC8_EDITOR_LETTERS,
  MC8_KEYS,
  MC8_PAGES_HOW,
  MC8_PAGES_LINE,
  MC8_PAGE_UP,
  bankButtonText,
  buttonShort,
  buttonText,
  comboShort,
  keyAt,
  keyPage,
  keyRangeShort,
  keyRangeWhere,
  keyShort,
  keySwitch,
  keyWhere,
  keysShort,
  parseKeys,
  slotShort,
} from '../src/lib/mc8-keys.ts';
import { describe, parseBackup } from '../src/lib/mc8.ts';
import { sceneLabel } from '../src/lib/song-lessons.ts';
import { checkButtons, readPage, strings } from './learn-links.ts';

const ALL: PlanBank[] = [...BANKS, ...BUILD_BANKS];
const DATE = new Date('2026-11-15T00:00:00.000Z');
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const component = (f: string) => readFileSync(new URL(`../src/components/${f}`, import.meta.url), 'utf8');

// ───────────────────────────── the formatter ─────────────────────────────

test('keys map to page and switch: A–H page 1, I–P page 2, Q–X page 3', () => {
  assert.equal(MC8_KEYS.length, 24);
  assert.deepEqual([...MC8_KEYS].map(keyPage), [...Array(8).fill(1), ...Array(8).fill(2), ...Array(8).fill(3)]);
  assert.equal([...MC8_KEYS].map(keySwitch).join(''), 'ABCDEFGH'.repeat(3));
  for (const k of MC8_KEYS) {
    assert.equal(keyAt(keyPage(k), keySwitch(k)), k);
    assert.equal(keyShort(k), `p${keyPage(k)} ${keySwitch(k)}`);
    assert.equal(keyWhere(k), `page ${keyPage(k)}, switch ${keySwitch(k)}`);
  }
  // Steven's words: "page 2 A".
  assert.equal(keyShort('I'), 'p2 A');
  assert.equal(keyWhere('I'), 'page 2, switch A');
  assert.equal(keyShort('X'), 'p3 H');
});

test('one form everywhere: page, switch, then the name on the MC8 screen', () => {
  assert.equal(buttonText('I', 'CLR1'), 'page 2, switch A (CLR1)');
  assert.equal(buttonText('H', 'TAP'), 'page 1, switch H (TAP)');
  assert.equal(bankButtonText(2, 'M', 'CLR5'), 'bank 2, page 2, switch E (CLR5)');
  assert.equal(bankButtonText(2, 'N', 'STOP'), 'bank 2, page 2, switch F (STOP)');
  assert.equal(bankButtonText(1, 'B', 'CRUNCH'), 'bank 1, page 1, switch B (CRUNCH)');
  assert.equal(bankButtonText(41, 'B'), 'bank 41, page 1, switch B');
  // Short forms for key columns and chips.
  assert.equal(buttonShort('I'), 'p2 A');
  assert.equal(buttonShort('N', undefined, 37), 'bank 37 p2 F');
  assert.equal(buttonShort('I', 'CLR1', 2), 'bank 2 p2 A CLR1');
  assert.equal(keyRangeShort('I', 'M'), 'p2 A–E');
  assert.equal(keyRangeShort('A', 'K'), 'p1 A to p2 C');
  assert.equal(keyRangeWhere('I', 'M'), 'page 2, switches A–E');
  assert.equal(keyRangeWhere('H', 'O'), 'page 1, switch H to page 2, switch G');
  assert.equal(keysShort('IJO'), 'p2 A, p2 B, p2 G');
  assert.equal(slotShort('Q'), 'p3 A');
  assert.equal(slotShort('EXP1'), 'EXP1');
  assert.equal(comboShort('A C F R'), 'p1 A · p1 C · p1 F · p3 B');
});

test('no formatted button carries a bare I–X: every plan preset, every form', () => {
  let n = 0;
  for (const b of ALL) {
    for (const p of b.presets) {
      const forms = [keyShort(p.key), keyWhere(p.key), buttonText(p.key, p.name), bankButtonText(b.n, p.key, p.name), buttonShort(p.key, p.name, b.n), slotShort(p.key)];
      for (const f of forms) {
        // Outside the on-screen name, the only single capital letter is the switch, A–H.
        const bare = f.replace(p.name, '').match(/\b[A-Z]\b/g) ?? [];
        assert.deepEqual(bare, [keySwitch(p.key)], `${b.n} ${p.key}: "${f}"`);
        assert.match(keySwitch(p.key), /^[A-H]$/);
      }
      if (typeof b.n === 'number' && BANKS.includes(b)) {
        assert.equal(course.btn(b.n, p.key), `bank ${b.n}, page ${keyPage(p.key)}, switch ${keySwitch(p.key)} (${p.name})`);
        assert.equal(course.btnHere(b.n, p.key), `page ${keyPage(p.key)}, switch ${keySwitch(p.key)} (${p.name})`);
        n++;
      }
    }
  }
  assert.ok(n > 150, `${n} plan presets`);
  assert.throws(() => course.btn(1, 'Z'), /no button/);
});

test('what the reader types comes back as plan keys; stored combos do not change', () => {
  assert.deepEqual(parseKeys('p2 A, p1 C · page 3 B'), ['I', 'C', 'R']);
  assert.deepEqual(parseKeys('page 2, switch A'), ['I']);
  assert.deepEqual(parseKeys('p2a p3h'), ['I', 'X']);
  assert.deepEqual(parseKeys('A C F R'), ['A', 'C', 'F', 'R']);
  assert.deepEqual(parseKeys(''), []);
  for (const bad of ['p4 A', 'p2 I', 'AB', 'A Z', 'page 2']) assert.equal(parseKeys(bad), null, bad);
  for (const k of MC8_KEYS) assert.deepEqual(parseKeys(keyShort(k)), [k]);
  assert.equal(normalizeCombo(comboShort('A C F R', ', ')), 'A C F R');
  assert.equal(normalizeCombo('p3 B, p1 A'), 'A R');
});

// ───────────────────────────── everything the site writes ─────────────────────────────

/** The one sentence that names the editor's letters on purpose, and Morningstar's own MIDI implementation table. */
const ALLOWED = [MC8_EDITOR_LETTERS, 'Incoming: engage preset A–X (plain MC8: 10–31 = A–V)', '127 all / 0–23 preset A–X'];
const strip = (s: string) => ALLOWED.reduce((t, a) => t.split(a).join(' '), s);

/** Plan text as shown: purposes, names and the notes the page prints (noteText), never the exported `note` when a `show` replaces it. */
const planShown = (): string[] =>
  ALL.flatMap((b) => [
    b.purpose,
    ...(b.onEnter ?? []).map(noteText),
    ...b.presets.flatMap((p) => [p.purpose, ...p.msgs.flatMap((m) => [noteText(m), msgText(m)])]),
    ...(b.exp ?? []).flatMap((e) => [e.name, ...e.targets.map((t) => t.note ?? '')]),
  ]);

const { BANKS: _banks, ...planRest } = plan;
const { BUILD_BANKS: _buildBanks, ...buildRest } = build;

const TEXT: Record<string, string[]> = {
  'rig-course': [
    ...strings(Object.values(course)),
    ...strings(course.LESSONS.map((l) => [course.presetRows(l.gear?.[0] ?? l.id), course.switchesFor(l.id), course.alsoTouchedBy(l.id)])),
    ...strings(gear.GEAR.map((g) => course.presetRows(g.id))),
  ],
  exercises: strings(Object.values(exercises)),
  looper: [...strings(Object.values(looper)), ...strings([looper.mc8Map(2), looper.mc8Map(36)])],
  setup: strings(Object.values(setup)),
  genres: strings(Object.values(genres)),
  gear: strings(Object.values(gear)),
  bass: strings(Object.values(bass)),
  pog3: strings(Object.values(pog3)),
  pitchfork: strings(Object.values(pitchfork)),
  'pedal-presets': strings(Object.values(pedalPresets)),
  lvx: strings(Object.values(lvx)),
  nightsky: strings(Object.values(nightsky)),
  editors: strings(Object.values(editors)),
  overrides: strings(Object.values(overrides)),
  backups: strings(Object.values(backups)),
  chain: strings(Object.values(chain)),
  expression: strings(Object.values(expression)),
  mc8: [...planShown(), ...strings(Object.values(planRest))],
  'mc8-build': [...strings(Object.values(buildRest)), ...BUILD_BANKS.flatMap((b) => [b.purpose, ...b.presets.map((p) => p.purpose)])],
  // The calibration page as it reads now: the overlay, not the source's step text (kept under "Original step").
  'rc505-calibration': [
    ...CAL_INTRO,
    ...CAL_NEEDS,
    ...CAL_WARNINGS,
    ...strings(Object.values(CAL_STATUS).map(({ now, how, title, why, labels }) => [now, how, title, why, labels])),
    ...strings(Object.values(CAL_SECTION_NOW)),
    ...strings(CAL_NOTES),
    ...strings(CAL_TABLES['mc8-bank2-mem02']),
    ...strings(CAL_SECTIONS.map((s) => s.fields)),
  ],
  'rc505-memories': [...MEM_WARNINGS, ...MEM_INTRO, ...MEM_MEMORIES.map((m) => m.does), ...MEM_MC8_ROWS.flatMap((r) => [memWhere(r.key), r.label, r.now]), ...strings(MEM_SECTIONS)],
  'mc8-v12': v12Strings(),
  'mc8-v13': v13Strings(),
  'lost-found': strings(Object.values(lostFound)),
  'lost-found-trial': [...strings(Object.values(lfTrial)), ...strings([lfTrial.trialChecks(), lfTrial.trialLearnSteps(), lfTrial.trialDecision()])],
};

const BANK_NAMES = [...new Set(ALL.map((b) => b.name))].map(esc).join('|');
const WORDS = ['press', 'presses', 'pressed', 'pressing', 'hold', 'holds', 'held', 'tap', 'hit', 'stomp', 'skip', 'button', 'buttons', 'switch', 'switches', 'key', 'keys', 'preset', 'presets', 'footswitch']
  .map((w) => `[${w[0]}${w[0].toUpperCase()}]${w.slice(1)}`)
  .join('|');

/** Ways a button used to be named by its plan letter. `all` patterns hold for A–X, the rest for I–X. */
const OLD: [what: string, re: RegExp][] = [
  ['"press I" / "button M"', new RegExp(`\\b(?:${WORDS}) \\*{0,2}[I-X]\\b(?![’'/-])`)],
  ['"bank 2 I" / "bank 36 C"', /\bbank \d{1,3} [A-X]\b/],
  ['a range into page 2 or 3 ("H–O", "I-N")', /(?<![\w/])[A-X][–-][I-X](?![\w/])/],
  ['"page 2: I–N"', /\bpage [23]: ?[I-X]\b/i],
  ['a bank name and a letter ("HOME F", "TEXTURE O")', new RegExp(`\\b(?:${BANK_NAMES}) [A-X]\\b(?![’'/-])`)],
  ['a letter in brackets ("(I)", "(Q, S)")', /(?<!TRS |TS |XLR |RCA |mm )\((?:[I-X])(?:, ?[A-X])*\)/],
  ['a note ref shown as a place ("on 1P")', /\b(?:on|at|bank|preset|scene|button|press|to) \d{1,3}[I-X](?![\w’'])/],
];

/** "O SWE SUB", "I GATE OFF", "V GATE OFF": a plan letter in front of the name it carries. */
const LETTER_NAME = new RegExp(
  `(?<!p[123] |[\\w/–-])(?:${[...new Set(ALL.flatMap((b) => b.presets.map((p) => `${p.key} ${esc(p.name)}`)))].sort((a, b) => b.length - a.length).join('|')})(?![\\w<])`,
);

test('nothing the site writes names a button by a bare I–X key, or by the old "31 A RHYTHM" form', () => {
  let chars = 0;
  let refs = 0;
  const bad = new Set<string>();
  const around = (t: string, m: RegExpExecArray) => `"${m[0]}" in "${t.slice(Math.max(0, m.index - 40), m.index + 60)}"`;
  for (const [where, list] of Object.entries(TEXT)) {
    for (const raw of list) {
      const t = strip(raw);
      chars += t.length;
      for (const [what, re] of OLD) {
        const m = re.exec(t);
        if (m) bad.add(`${where}: ${what}: ${around(t, m)}`);
      }
      const m = LETTER_NAME.exec(t);
      if (m) bad.add(`${where}: plan letter before a name: ${around(t, m)}`);
      // The old "31 A RHYTHM" and "bank 36 C" forms fail inside checkButtons; the new forms must name real buttons.
      try {
        refs += checkButtons(t, where);
      } catch (e) {
        bad.add((e as Error).message);
      }
    }
  }
  assert.deepEqual([...bad], []);
  assert.ok(chars > 200_000, `${chars} characters checked`);
  assert.ok(refs > 400, `${refs} button references checked against the plan`);
});

test('the patterns do catch the old forms (and leave the new ones alone)', () => {
  const hit = (s: string) => OLD.some(([, re]) => re.test(s)) || LETTER_NAME.test(s);
  for (const s of ['then press I.', 'press **M** again', 'button N switches', 'MC8 bank 2 buttons H–O', 'page 2: I-N', 'bank 2 O starts the rhythm', 'O SWE SUB toggles it', 'I GATE OFF', 'V GATE OFF', 'HOME F, G, Q, S', 'WARP (TEXTURE O)', 'Hold too loud on 1P', 'Skip **O**: it starts the rhythm', 'Hold N for 2 s']) {
    assert.ok(hit(s), s);
  }
  for (const s of [
    'bank 2, page 2, switch A (CLEAR)',
    'page 1, switch H (TAP)',
    'bank 37 p2 F',
    'p1 A to p2 C',
    'page 2, switches A–E',
    'press B+C together',
    'Em–C–G–D',
    'INST1 L/R',
    'EXP A–F',
    'the Hotone 25K',
    'FX A–D',
    'T FX A',
    'USB-C',
    'key of E minor',
    'p2 G RHYTHM',
  ]) {
    assert.ok(!hit(s), s);
  }
  assert.throws(() => checkButtons('Press 31 A RHYTHM.', 'x'), /plan key/);
  assert.throws(() => checkButtons('Press bank 36 C.', 'x'), /plan key/);
  assert.throws(() => checkButtons('bank 2, page 2, switch A (CLR1)', 'x'), /is CLEAR/);
  assert.throws(() => checkButtons('page 2, switch A (NOPE)', 'x'), /no bank has/);
  assert.equal(checkButtons('bank 2, page 2, switch A (CLEAR) then page 2, switch F (FX HOLD) and bank 36 p1 C', 'x'), 3);
});

test('messages shown on /mc8 and in backups name Set Toggle targets by page and switch', () => {
  const m = BANKS.find((b) => b.n === 31)!.presets.find((p) => p.key === 'M')!.msgs.find((x) => x.type === 'Set Toggle')!;
  assert.equal(msgText(m), 'Set Toggle p1 E, p1 F, p1 G, p2 A, p2 B, p2 G → Pos 1');
  // The same message read back from a generated file, as /mc8/backups shows it.
  const metal = EXPORT_BANKS.find((b) => b.plan.n === 31)!;
  const back = parseBackup(JSON.stringify(bankFile(metal, DATE))).banks[0].presets['M'.charCodeAt(0) - 65].messages.map(describe).filter((s) => s.startsWith('Set Toggle'));
  assert.deepEqual(back, ['Set Toggle p1 E, p1 F, p1 G, p2 A, p2 B, p2 G → Pos 1 (Dis-engage Toggle)']);
});

test('lab notes, song lessons and build targets show page and switch; the stored key stays', () => {
  const note = { id: 'a', ref: 'mc8:2I', bank: 2, key: 'I', combo: 'A I', verdict: 'keep', rating: null, body: '', ended_on: {}, gear: '', status: 'open', applied_in: '', plan_seen: 'v11', recording_id: '', created_at: '2026-11-15T10:00:00.000Z', updated_at: '2026-11-15T10:00:00.000Z' } as unknown as LabNote;
  assert.match(labFacts(note).join(' '), /with p1 A, p2 A/);
  const md = labNotesMarkdown([note], { names: { preset: () => 'CLR1' } });
  assert.match(md, /\*\*bank 2, page 2, switch A \(CLR1\)\*\* · keep · with p1 A, p2 A/);
  assert.equal(note.ref, 'mc8:2I');
  assert.equal(sceneLabel({ bank: 31, key: 'M' }), 'bank 31 METAL, page 2, switch E (SWEDEATH)');
  for (const t of build.BUILD_TARGETS) for (const u of t.usedIn) assert.match(u, /^bank [\d–]+(, page [123], switch [A-H] \(.+\)| on enter)$/, `${t.id}: ${u}`);
});

// ───────────────────────────── the pages ─────────────────────────────

test('no page prints a plan key as it is: key chips and columns go through the formatter', () => {
  // A stored key may sit in an attribute (data-key={key}) or a template (`${bank}${key}` refs and anchors), never as text.
  const plain = /(?<![$=])\{\s*(?:[\w.!?]+\.)?(?:key|letter)\s*\}/;
  const pages = ['mc8/index.astro', 'mc8/build.astro', 'mc8/diff.astro', 'mc8/history.astro', 'mc8/backups/[id].astro', 'mc8/lab/index.astro', 'mc8/lab/[bank].astro', 'mc8/lab/inbox.astro', 'learn/rig.astro', 'learn/looper.astro', 'learn/exercises/[id].astro', 'learn/songs/[id].astro', 'setup.astro', 'genres.astro', 'bass.astro', 'gear/[id].astro', 'gear/rc505/calibration.astro', 'gear/rc505/memories.astro', 'mc8/v12.astro', 'mc8/v13.astro', 'gear/lost-found/trial.astro', 'gear/lvx/presets.astro', 'gear/pog3/settings.astro', 'gear/pitch-fork-plus/settings.astro'];
  for (const f of pages.filter((p) => existsSync(new URL(`../src/pages/${p}`, import.meta.url)))) {
    const src = readPage(f).replace(/\{lesson\.key\}/g, '');
    assert.doesNotMatch(src, plain, f);
  }
  for (const f of ['PlanPreset.astro', 'LabNote.astro', 'MsgList.astro', 'ChangeList.astro', 'KeyText.astro']) assert.doesNotMatch(component(f), plain, f);
  assert.match(component('PlanPreset.astro'), /\{keyShort\(preset\.key\)\}/);
  assert.match(component('PlanPreset.astro'), /`p-\$\{bank\}\$\{preset\.key\}`/, 'the anchor id keeps the plan key');
  assert.match(readPage('mc8/backups/[id].astro'), /\{slotShort\(p\.letter\)\}/);
  assert.match(readPage('gear/rc505/memories.astro'), /\{memWhere\(r\.key\)\}/);
  assert.match(readPage('mc8/lab/[bank].astro'), /keySwitch\(/);
  assert.match(component('LabNote.astro'), /comboShort\(n\.combo/);
  assert.match(component('MsgList.astro'), /noteText\(/);
});

test('how pages work is said once where buttons are first used, with B+C as the manual has it', () => {
  assert.equal(MC8_PAGE_UP, 'B+C');
  assert.match(MC8_PAGES_HOW.join(' '), /eight footswitches, marked A to H/);
  assert.match(MC8_PAGES_HOW.join(' '), /Press B\+C together to go to the next page \(G\+H also pages up; E\+F pages down\)\./);
  assert.match(MC8_PAGES_HOW.join(' '), /“page 2, switch A \(CLEAR\)”.*“p2 A”/);
  assert.match(MC8_PAGES_LINE, /printed on the MC8; press B\+C together for the next page/);
  assert.match(MC8_EDITOR_LETTERS, /I to P are page 2, switches A to H, and Q to X are page 3/);
  // The MC8 Pro manual, when it is on this machine (docs/manuals is not in the repo).
  const manual = new URL('../docs/manuals/mc8/mc8-pro-user-manual.html', import.meta.url);
  if (existsSync(manual)) assert.match(readFileSync(manual, 'utf8').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), /Press G\+H to page up and E\+F to page down within a bank\. Pressing B\+C will also page up/);

  const mc8 = readPage('mc8/index.astro');
  assert.match(mc8, /id="pages"/);
  assert.match(mc8, /MC8_PAGES_HOW\.join\(' '\)/);
  assert.ok(mc8.indexOf('id="pages"') < mc8.indexOf('PlanPreset preset='), 'near the top, before the bank tables');
  for (const f of ['mc8/lab/index.astro', 'mc8/lab/inbox.astro', 'mc8/build.astro', 'learn/rig.astro', 'learn/looper.astro', 'learn/exercises/[id].astro', 'gear/rc505/memories.astro', 'mc8/v12.astro', 'mc8/v13.astro', 'gear/lost-found/trial.astro', 'mc8/backups/[id].astro']) assert.match(readPage(f), /\{MC8_PAGES_LINE\}/, f);
  assert.match(readPage('mc8/lab/[bank].astro'), /MC8_PAGE_UP/);
  assert.ok(course.MC8_OVERVIEW.find((o) => o.id === 'ov-pages')!.body.includes(MC8_PAGES_HOW[1]));
  assert.ok(strings(CAL_SECTION_NOW['sec-12']).includes(MC8_PAGES_LINE), 'calibration section 12');
});

// ───────────────────────────── RC-505 calibration and memories ─────────────────────────────

test('calibration section 12 reads by page, switch and the name on the MC8 screen', () => {
  const bank2 = BANKS.find((b) => b.n === 2)!;
  for (const [key, name] of Object.entries(CAL_MC8_NAMES)) assert.equal(bank2.presets.find((p) => p.key === key)?.name, name, key);
  assert.deepEqual(['H', 'I', 'M', 'N'].map(b2), ['page 1, switch H (TAP)', 'page 2, switch A (CLEAR)', 'page 2, switch E (REVERSE)', 'page 2, switch F (FX HOLD)']);
  const now = (id: string) => strings([CAL_STATUS[id].now, CAL_STATUS[id].title, CAL_STATUS[id].labels]).join(' ');
  assert.match(now('cal-35'), /\*\*page 1, switch A \(TRK1\)\*\* for track 1, then \*\*page 1, switch B \(TRK2\)\*\* for track 2/);
  assert.match(now('cal-36'), /hold \*\*page 1, switch H \(TAP\)\*\*/);
  assert.match(now('cal-37'), /press \*\*page 2, switch A \(CLEAR\)\*\*.*On plan v11 the MC8 called it CLR1; in memory 02 it clears the current track/);
  assert.match(now('cal-38'), /Press \*\*page 2, switch B \(PLAY\/STOP\)\*\*/);
  assert.match(now('cal-39'), /\*\*page 2, switch C \(MARK\)\*\* to set the mark.*\*\*page 2, switch D \(BACK\)\*\*/);
  assert.match(now('cal-40'), /press and release \*\*page 2, switch E \(REVERSE\)\*\*/);
  assert.match(now('cal-41'), /hold \*\*page 2, switch F \(FX HOLD\)\*\* for 2 s/);
  assert.match(now('cal-44'), /page 1, switches A to H, then page 2, switch A/);
  assert.equal(CAL_STATUS['cal-44'].labels!['s44-i'], 'After page 2, switch A: CC 8 = 4');
  // Titles the reader sees (the tick line and "What is left") carry no "button I".
  for (const st of CAL_STEPS.filter((s) => s.n >= 36 && s.n <= 41)) assert.match(CAL_STATUS[st.id].title!, /: page [12], switch [A-H] \([A-Z0-9 /]+\)/, st.id);
  // The source's own words stay where the source-comparison tests read them.
  const step = (n: number) => CAL_STEPS.find((s) => s.n === n)!;
  assert.equal(step(37).title, 'CLEAR (button I)');
  assert.match(strings(step(37).body).join(' '), /then press \*\*I\*\*/);
  assert.deepEqual(CAL_TABLES['mc8-bank2'].rows.map((r) => r[0]), ['A-E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'EX-P']);
  const page = readPage('gear/rc505/calibration.astro');
  assert.match(page, /'Original step'/);
  assert.match(page, /\{ss\.title \?\? st\.title\}/);
});

test('the two notes of 2026-11-15 are on the calibration page, and answer nothing', () => {
  assert.deepEqual(CAL_NOTES.map((n) => [n.id, n.date]), [['note-exit-blink', '2026-11-15'], ['note-rec-current', '2026-11-15']]);
  const [blink, rec] = CAL_NOTES.map((n) => [n.title, ...n.body].join(' '));
  assert.match(blink, /\[EXIT\].*stop button \[■\] blinks green.*nothing is blinking green/);
  assert.match(blink, /does not work on firmware 1\.50/);
  assert.match(rec, /track 1 and then track 2 were recorded from the MC8: bank 2, page 1, switch A \(TRK1\), then page 1, switch B \(TRK2\)/);
  assert.match(rec, /page 2, switch A \(CLEAR\), which is CUR\.TRK CLEAR in memory 02, cleared track 2/);
  assert.match(rec, /recording a track makes it the current track, and CUR\.TRK CLEAR works/);
  assert.match(rec, /tracks 1 and 3 as filled shapes, track 2 as an outline with a dot in the centre, tracks 4 and 5 as flat dashes/);
  assert.match(rec, /Not confirmed yet: whether the dot marks the current track or a stopped track\./);
  assert.match(rec, /Nothing on this page was ticked or answered from this test/);
  // The tip is gone from the step that used it: step 29 says it did not work, and offers the menu instead.
  const how = CAL_STEPS.find((s) => s.n === 29)!.how!.join(' ');
  assert.match(how, /read CURRENT TRACK/);
  assert.match(how, /does not work on this unit.*nothing blinked \(firmware 1\.50, tried 2026-11-15\)/);
  assert.doesNotMatch(how, /The stop button \[■\] of the current track blinks green\./);
  assert.match(strings(Object.values(looper)).join(' '), /nothing blinked/);
  // Rendered under #cal-notes, searchable with the rest, and no status marks a step done by itself.
  const page = readPage('gear/rc505/calibration.astro');
  assert.match(page, /<div class="card" id="cal-notes">/);
  assert.match(page, /CAL_NOTES\.map/);
  for (const n of CAL_NOTES) assert.ok(calStrings().includes(n.title));
  // Only step 41 counts as done by its answers (both FX lines were answered on 2026-11-15, never ticked).
  assert.deepEqual(Object.entries(CAL_STATUS).filter(([, s]) => s.doneWhen).map(([id, s]) => [id, s.doneWhen]), [['cal-41', ['s41-n-toggle', 's41-n-moment']]]);
  assert.ok(setup.STILL_TO_VERIFY.some((t) => t.includes('/gear/rc505/calibration#cal-notes')));
});

test('memories page: bank 2 by page and switch, with what each button does in memories 02–06', () => {
  assert.deepEqual(MEM_MC8_ROWS.map((r) => memWhere(r.key)), ['p1 H', 'p2 A', 'p2 B', 'p2 C', 'p2 D', 'p2 E', 'p2 F', 'p2 G', 'p3 A', 'p3 B', 'p3 C', 'p3 D', 'p3 E', 'p3 F']);
  assert.deepEqual(MEM_MC8_ROWS.map((r) => r.key).join(''), 'HIJKLMNOQRSTUV', 'the stored keys stay');
  assert.equal(memButton('I'), 'page 2, switch A (CLEAR)');
  assert.match(MEM_WARNINGS[3], /from \*\*page 2, switch A \(CLEAR\)\*\* to \*\*page 2, switch F \(FX HOLD\)\*\*.*\*\*Page 2, switch A \(CLEAR\) clears the current track\.\*\*/);
  assert.deepEqual(MEM_MC8_ROWS.map((r) => r.before), ['TAP', 'CLR1', 'CLR2', 'CLR3', 'CLR4', 'CLR5', 'STOP', 'RHYTHM', '—', '—', '—', '—', '—', '—']);
  assert.match(MEM_MC8_ROWS[1].now, /CUR\.TRK CLEAR.*clears the \*\*current\*\* track/);
  assert.match(MEM_MC8_ROWS[6].now, /T FX A/);
  const page = readPage('gear/rc505/memories.astro');
  assert.match(page, /<th>Page, switch<\/th><th>Name on the MC8<\/th><th>On v11<\/th><th>CC<\/th><th>In memories 02–06<\/th>/);
});

// ───────────────────────────── the files that go to the MC8 ─────────────────────────────

test('display wording never reaches an exported file: names, notes and messages are the plan’s own', () => {
  const tap = BANKS.find((b) => b.n === 1)!.presets.find((p) => p.key === 'H')!.msgs.find((m) => m.action === 'Long Press' && m.show)!;
  assert.equal(tap.note, 'starts KeyStep + Volcas; RC-505 rhythm: bank 2 O', 'the note in the file keeps its bytes');
  assert.match(noteText(tap), /bank 2, page 2, switch G \(RHYTHM\)$/);
  const files = EXPORT_BANKS.map((b) => JSON.stringify(bankFile(b, DATE)));
  const all = files.join('\n');
  assert.ok(all.includes('RC-505 rhythm: bank 2 O'));
  for (const s of ['switch G (RHYTHM)', 'page 2, switch', 'page 1, switch', ' p2 A', MC8_PAGE_UP + ' together']) assert.ok(!all.includes(s), s);
  // No purpose text is exported at all, so rewording purposes cannot change a file.
  for (const b of BANKS.filter((x) => x.purpose.length > 40).slice(0, 5)) assert.ok(!all.includes(b.purpose.slice(0, 40)), `bank ${b.n} purpose`);
});
