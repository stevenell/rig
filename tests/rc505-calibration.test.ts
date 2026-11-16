import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { BANKS } from '../src/data/mc8.ts';
import {
  CAL_FIELDS,
  CAL_FORM,
  CAL_INTRO,
  CAL_LIST,
  CAL_NAV,
  CAL_NEEDS,
  CAL_PAGE,
  CAL_REPORT,
  CAL_SECTIONS,
  CAL_SECTION_NOW,
  CAL_SKIP_RULE,
  CAL_STEPS,
  CAL_STEP_IDS,
  CAL_TABLES,
  CAL_TICK_IDS,
  CAL_UPLOAD,
  CAL_WARNINGS,
  CAL_WRITE,
  GENERAL_NOTES,
  LIST_SEP,
  MIXER_FIELDS,
  REWORDED,
  blockText,
  calHtml,
  calPlain,
  calStrings,
  noteFieldId,
  sectionTicks,
  stepNoteField,
  writeReminder,
  type CalField,
} from '../src/data/rc505-calibration.ts';
import { CHECK_LISTS, isCheckItem, isCheckList } from '../src/lib/checks.ts';
import {
  checkZipUpload,
  downloadName,
  fileSummary,
  fmtMB,
  isFileId,
  judgeRc505Zip,
  keyStamp,
  looksLikeZip,
  rc505DataSummary,
  summaryLine,
  uploadKey,
  zipEntries,
  type FormFile,
} from '../src/lib/form-files.ts';
import { FORMS, MAX_UPLOAD_BYTES, fieldSpec, formSpec } from '../src/lib/form-specs.ts';
import {
  FORM_LIMITS,
  applyPendingValues,
  isFieldId,
  isFormId,
  parseFieldValue,
  parseFormChange,
  pendingValuesKey,
  readPendingValues,
  rowsToValues,
  settlePendingValues,
} from '../src/lib/form-values.ts';
import { findFormFile, insertFormFile, listFormFiles, listFormValues, loadFormFiles, loadFormValues, setFormValues } from '../src/lib/forms-db.ts';
import { answerLine, calReport, unanswered } from '../src/lib/rc505-cal-report.ts';
import { checkLink, readPage } from './learn-links.ts';

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const value = <T>(r: { ok: true; value: T } | { ok: false; error: string }): T => {
  assert.ok(r.ok, r.ok ? '' : r.error);
  return r.value;
};
const error = (r: { ok: true; value: unknown } | { ok: false; error: string }): string => {
  assert.ok(!r.ok, 'expected a refusal');
  return r.error;
};

// ───────────── the source procedure, as Steven's file has it ─────────────

const FIXTURE = './fixtures/rc505-calibration-procedure-2026-11.md';
const ORIGINAL = 'C:\\Users\\Steven\\Documents\\RC-505 Backups\\calibration\\RC505_calibration_procedure.md';
const SRC = read(FIXTURE).replace(/\r\n/g, '\n');

/** Text as compared: no **bold** or `code` marks, straight quotes, single spaces. */
const norm = (s: string) =>
  calPlain(s)
    .replace(/[“”]/g, '"')
    .replace(/[’]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
const bolds = (s: string) => [...s.matchAll(/\*\*(.+?)\*\*/g)].map((m) => m[1]);

interface Source {
  title: string;
  headings: string[];
  /** Step number → its text, list dashes removed, tables left out. */
  steps: Map<number, string>;
  /** Tables in file order: rows of cells (header first, the |---| row dropped). */
  tables: string[][][];
  /** Paragraphs and bullets outside the numbered steps. */
  loose: string[];
}

function parseSource(md: string): Source {
  const out: Source = { title: '', headings: [], steps: new Map(), tables: [], loose: [] };
  let step = 0;
  let inTable = false;
  let para: string[] | null = null;
  const endPara = () => {
    if (para?.length) out.loose.push(para.join(' '));
    para = null;
  };
  for (const line of md.split('\n')) {
    const table = /^\s*\|/.test(line);
    if (table) {
      endPara();
      if (!inTable) out.tables.push([]);
      inTable = true;
      if (!/^\s*\|[\s|:-]+\|\s*$/.test(line)) out.tables.at(-1)!.push(line.trim().slice(1, -1).split('|').map((c) => c.trim()));
      continue;
    }
    inTable = false;
    const h = /^(#{1,3}) (.*)$/.exec(line);
    if (h) {
      endPara();
      step = 0;
      if (h[1] === '#') out.title = h[2];
      else out.headings.push(h[2]);
      continue;
    }
    if (line.trim() === '---') {
      endPara();
      step = 0;
      continue;
    }
    const s = /^(\d+)\. (.*)$/.exec(line);
    if (s) {
      endPara();
      step = Number(s[1]);
      out.steps.set(step, s[2]);
      continue;
    }
    if (line.trim() === '') {
      endPara();
      continue;
    }
    if (step && /^\s/.test(line)) {
      out.steps.set(step, `${out.steps.get(step)} ${line.trim().replace(/^- /, '')}`);
      continue;
    }
    // Outside the steps: a bullet starts a new paragraph, an indented line continues one.
    step = 0;
    if (/^- /.test(line)) endPara();
    (para ??= []).push(line.trim().replace(/^- /, ''));
  }
  endPara();
  return out;
}

const SOURCE = parseSource(SRC);
const ALL = norm(calStrings().join(' '));

test('the fixture is Steven\u2019s procedure file, unchanged', { skip: !existsSync(ORIGINAL) && 'the original is on the desktop PC only' }, () => {
  assert.equal(readFileSync(ORIGINAL, 'utf8').replace(/\r\n/g, '\n'), SRC);
});

test('the source parses as expected: 45 numbered steps, 13 sections and the fallback test, 4 tables', () => {
  assert.equal(SOURCE.title, 'RC-505mkII calibration pass (memory 98) + MC8 test (memory 97)');
  assert.deepEqual([...SOURCE.steps.keys()], Array.from({ length: 45 }, (_, i) => i + 1));
  assert.equal(SOURCE.headings.length, 14);
  assert.equal(SOURCE.tables.length, 4);
  assert.match(SOURCE.steps.get(45)!, /^Delete that bank afterwards/);
  assert.match(SOURCE.steps.get(15)!, /VAR\.CHANGE \*\*LOOP END\*\*$/);
});

// ───────────── steps: all 45, same numbers, same words ─────────────

test('every step of the source is on the page: 45 steps, in order, under stable ids cal-01 … cal-45', () => {
  assert.equal(CAL_STEPS.length, 45);
  assert.deepEqual(CAL_STEPS.map((s) => s.n), [...SOURCE.steps.keys()]);
  assert.deepEqual(CAL_STEP_IDS, Array.from({ length: 45 }, (_, i) => `cal-${String(i + 1).padStart(2, '0')}`));
  for (const s of CAL_STEPS) {
    assert.equal(s.id, `cal-${String(s.n).padStart(2, '0')}`, `step ${s.n}`);
    assert.ok(s.title.length > 3 && s.body.length > 0, s.id);
  }
});

test('tick ids are permanent: ticks saved under them must keep finding their step', () => {
  // Saved in rig_checks (list rc505-cal). Add ids at will; never rename or reuse one.
  assert.deepEqual(CAL_TICK_IDS, [
    'cal-01', 'cal-02', 'cal-03', 'cal-04', 'cal-05', 'cal-06', 'cal-07', 'cal-08', 'cal-09', 'cal-10', 'cal-11', 'cal-12', 'cal-13',
    'cal-trk-1', 'cal-trk-2', 'cal-trk-3', 'cal-trk-4', 'cal-trk-5', 'cal-14', 'cal-15', 'cal-16', 'cal-17', 'cal-18', 'cal-19', 'cal-20',
    'cal-21', 'cal-22', 'cal-23', 'cal-24', 'cal-25', 'cal-26', 'cal-asg-08', 'cal-asg-09', 'cal-asg-10', 'cal-asg-11', 'cal-asg-12',
    'cal-asg-13', 'cal-asg-14', 'cal-asg-15', 'cal-27', 'cal-28', 'cal-29', 'cal-30', 'cal-31', 'cal-32', 'cal-33', 'cal-34', 'cal-35',
    'cal-36', 'cal-37', 'cal-38', 'cal-39', 'cal-40', 'cal-41', 'cal-42', 'cal-43', 'cal-44', 'cal-45',
  ]);
  assert.equal(new Set(CAL_TICK_IDS).size, CAL_TICK_IDS.length, 'duplicate tick id');
  for (const id of CAL_TICK_IDS) assert.ok(isCheckItem(id), id);
  assert.equal(CAL_LIST, 'rc505-cal');
  assert.ok(isCheckList(CAL_LIST) && (CHECK_LISTS as readonly string[]).includes(CAL_LIST));
  assert.deepEqual(CAL_SECTIONS.flatMap(sectionTicks), CAL_TICK_IDS);
});

test('each step says what the source says, word for word (six steps are reworded on purpose)', () => {
  assert.deepEqual(Object.keys(REWORDED).map(Number), [3, 4, 6, 22, 31, 34]);
  for (const s of CAL_STEPS) {
    const src = SOURCE.steps.get(s.n)!;
    const mine = norm(blockText(s.body));
    // No value may go missing, reworded or not.
    for (const b of bolds(src)) assert.ok(mine.includes(norm(b)), `step ${s.n} lost the value "${b}"`);
    if (!(s.n in REWORDED)) assert.equal(mine, norm(src), `step ${s.n}`);
  }
});

test('the reworded steps: laptop folders instead of desktop paths, the page instead of notes.txt, section 8 instead of "step 8"', () => {
  const step = (n: number) => norm(blockText(CAL_STEPS[n - 1].body));
  const src = (n: number) => norm(SOURCE.steps.get(n)!);

  // 3: only "Write down" changed (the values are typed into the page).
  assert.equal(step(3).replace('Type the MIXER screen values into the boxes below', 'Write down the MIXER screen values'), src(3));

  // 4: the same actions in the same order, with a folder on the laptop instead of the desktop path.
  assert.match(src(4), /C:\\Users\\Steven\\Documents\\RC-505 Backups\\RC505mk2_<YYYYMMDD_HHMM>_pre-calibration\\ROLAND/);
  const four = step(4);
  const order = [
    'Pre-calibration backup:',
    '[MENU] → [▶] to the page with USB → knob [2] (USB) → turn knob [1] STORAGE to "PREPARING..."',
    'USB cable to the laptop',
    'Copy the whole ROLAND folder from the "BOSS RC-505mkII" drive',
    'RC505mk2_<YYYYMMDD_HHMM>_pre-calibration\\ROLAND',
    'Eject the drive in Windows → [EXIT] on the unit (STORAGE back to OFF).',
  ];
  let at = -1;
  for (const part of order) {
    const i = four.indexOf(part, at + 1);
    assert.ok(i > at, `step 4: "${part}" missing or out of order`);
    at = i;
  }
  for (const part of order.filter((p) => !/laptop|pre-calibration\\/.test(p))) assert.ok(src(4).toLowerCase().includes(part.toLowerCase()), `step 4 source has "${part}"`);

  // 6: the first WRITE says which presses are "together" and that knob [1] is pressed; the rest is as written.
  assert.equal(step(6).replace('press [EXIT] and [ENTER] together → press knob [1] (under WRITE on the display)', '[EXIT] + [ENTER] → knob [1] (WRITE)'), src(6));

  // 22: only the remark in brackets changed. In MULTI the beat FX are limited to FX A (Parameter Guide p.43); they do not "need" MULTI.
  assert.equal(step(22).replace('(in MULTI the beat FX can only go on slot A)', '(beat FX need MULTI)'), src(22));

  // 31: same, and the notes.txt file is replaced by the notes on the page.
  assert.match(src(31), /Put a notes\.txt beside it listing anything skipped or shown differently\./);
  const cal = step(31);
  assert.ok(cal.startsWith('Storage mode as in step 4. Copy the whole ROLAND folder'));
  assert.ok(cal.includes('RC505mk2_<YYYYMMDD_HHMM>_calibration\\ROLAND'));
  assert.match(cal, /Anything skipped or shown differently goes in the step notes on this page/);
  assert.ok(cal.endsWith('Eject, [EXIT].'));

  // 34: "step 8 (table above)" in the source means the ASSIGN table of section 8 (step 8 is a WRITE).
  assert.equal(step(34).replace('section 8 (the ASSIGN table, shown again here)', 'step 8 (table above)'), src(34));
  assert.match(norm(blockText(CAL_STEPS[7].body)), /^WRITE again to 98/);
  assert.ok(CAL_STEPS[33].body.some((b) => typeof b === 'object' && 'table' in b && b.table === 'assign' && !b.ticks), 'step 34 shows the ASSIGN table again, without a second set of ticks');

  // Nothing on the page points at the desktop PC.
  for (const s of calStrings()) assert.doesNotMatch(s, /C:\\|Documents\\RC-505|[A-Z]:\\ROLAND/, s.slice(0, 60));
  assert.doesNotMatch(CAL_UPLOAD.howTo.join(' ') + CAL_UPLOAD.notes.join(' '), /C:\\/);
});

test('section headings match the source; only section 0 has a time', () => {
  const heading = (s: (typeof CAL_SECTIONS)[number]) =>
    norm(`${s.label === 'Fallback' ? '' : `${s.label}. `}${s.title}${s.minutes ? ` (${s.minutes} min)` : ''}${s.where ? ` (${s.where})` : ''}`);
  assert.deepEqual(CAL_SECTIONS.map(heading), SOURCE.headings.map(norm));
  assert.deepEqual(CAL_SECTIONS.map((s) => s.id), ['sec-0', 'sec-1', 'sec-2', 'sec-3', 'sec-4', 'sec-5', 'sec-6', 'sec-7', 'sec-8', 'sec-9', 'sec-10', 'sec-11', 'sec-12', 'sec-fallback']);
  assert.deepEqual(CAL_SECTIONS.filter((s) => s.minutes).map((s) => [s.id, s.minutes]), [['sec-0', 5]]);
  // Which steps sit in which section, as in the source.
  assert.deepEqual(CAL_SECTIONS.map((s) => s.steps.map((st) => st.n)), [
    [1, 2, 3, 4], [5, 6, 7, 8], [9], [10, 11, 12, 13], [14], [15, 16], [17, 18, 19, 20, 21], [22, 23, 24, 25, 26], [], [27, 28, 29, 30], [31], [32, 33],
    [34, 35, 36, 37, 38, 39, 40, 41, 42], [43, 44, 45],
  ]);
  // Sections 0–11 are the calibration; the MC8 test and its fallback can wait.
  assert.deepEqual(CAL_SECTIONS.filter((s) => s.part === 'mc8').map((s) => s.id), ['sec-12', 'sec-fallback']);
});

test('the four tables are intact, cell for cell: tracks, ASSIGN targets, MC8 bank 2 map, fallback CC values', () => {
  const [tracks, assign, bank2, fallback] = SOURCE.tables;
  for (const [id, src] of [['tracks', tracks], ['assign', assign], ['mc8-bank2', bank2], ['fallback-cc', fallback]] as const) {
    const t = CAL_TABLES[id];
    assert.deepEqual(t.head, src[0], `${id} header`);
    assert.deepEqual(t.rows, src.slice(1), `${id} rows`);
  }
  assert.equal(CAL_TABLES.tracks.rows.length, 5);
  assert.equal(CAL_TABLES.assign.rows.length, 8);
  assert.equal(CAL_TABLES['mc8-bank2'].rows.length, 12);
  assert.deepEqual(CAL_TABLES['fallback-cc'].rows, [['CC 8 value', '0', '32', '64', '96', '127', '1', '2', '3', '4']]);

  // The settings of a track are separated by " · " in the source and shown one per line.
  assert.equal(CAL_TABLES.tracks.listCol, 1);
  assert.deepEqual(CAL_TABLES.tracks.rows.map((r) => r[1].split(LIST_SEP).length), [8, 7, 7, 3, 3]);
  // One tick per row of work (tracks 1–5, ASSIGN 8–15).
  assert.deepEqual(CAL_TABLES.tracks.ticks, CAL_TABLES.tracks.rows.map((r) => `cal-trk-${r[0]}`));
  assert.deepEqual(CAL_TABLES.assign.ticks, CAL_TABLES.assign.rows.map((r) => `cal-asg-${r[0].padStart(2, '0')}`));
  // Each table is on the page where the source has it.
  const where = (id: string) =>
    CAL_SECTIONS.flatMap((s) => [
      ...(s.intro ?? []).filter((b) => typeof b === 'object' && 'table' in b && b.table === id).map(() => s.id),
      ...s.steps.flatMap((st) => [...st.body, ...(st.after ?? [])].filter((b) => typeof b === 'object' && 'table' in b && b.table === id).map(() => st.id)),
    ]);
  assert.deepEqual(where('tracks'), ['sec-4']);
  assert.deepEqual(where('assign'), ['sec-8', 'cal-34']);
  assert.deepEqual(where('mc8-bank2'), ['cal-34']);
  assert.deepEqual(where('fallback-cc'), ['cal-43']);
});

test('the MC8 bank 2 table agrees with the plan: each button sends that CC on the RC-505 channel', () => {
  const bank = BANKS.find((b) => b.n === 2)!;
  const ccOf = (key: string) => bank.presets.find((p) => p.key === key)?.msgs.find((m) => m.device === 'rc505' && m.action === 'Press')?.n;
  for (const [button, cc] of CAL_TABLES['mc8-bank2'].rows) {
    // Since v12, p1 H is the MC8 tap; CC 8 (the source table's H) comes from p3 A–E.
    if (button === 'H') assert.deepEqual([ccOf('H'), ...['Q', 'R', 'S', 'T', 'U'].map(ccOf)], [undefined, 8, 8, 8, 8, 8]);
    else if (button === 'A-E') assert.deepEqual(['A', 'B', 'C', 'D', 'E'].map(ccOf), [1, 2, 3, 4, 5]);
    else if (button === 'EX-P') assert.ok(bank.exp?.some((e) => e.targets.some((t) => t.device === 'rc505' && t.cc === Number(cc))));
    else assert.equal(ccOf(button), Number(cc), `bank 2 ${button}`);
  }
});

test('everything outside the steps is there too: notes between steps verbatim, five paragraphs reworded', () => {
  const reworded = [/^Purpose:/, /^Navigation used below/, /^If an option below does not exist/, /^Bank-level settings are on the BANK page/, /^Report back:/];
  const changed: string[] = [];
  for (const p of SOURCE.loose) {
    if (ALL.includes(norm(p))) continue;
    assert.ok(reworded.some((r) => r.test(p)), `not on the page: "${p.slice(0, 80)}"`);
    changed.push(p);
  }
  assert.equal(changed.length, reworded.length, 'exactly the five expected paragraphs differ');
  for (const b of bolds(SRC)) assert.ok(ALL.includes(norm(b)), `value "${b}" is nowhere on the page`);

  // Purpose → "What this is and why".
  const intro = norm(CAL_INTRO.join(' '));
  for (const q of [/scratch memory 98/, /copy of memory 01/, /back the unit up before and after/, /template, guitar loop, band layer, karaoke, practice/, /Option A/, /memory 97/, /from page 1, switch H \(TAP\) to page 2, switch G \(RHYTHM\)/]) assert.match(intro, q);
  assert.ok(intro.includes('Memories 97 and 98 are empty in the 2026-11-08 backup (no audio, factory settings).'));
  // Navigation: the manual pages, then the five lines as written (what to press is added under them).
  assert.match(norm(CAL_NAV.ref), /Owner's Manual p\.4, p\.13-17/);
  assert.equal(CAL_NAV.items.length, 5);
  for (const p of SOURCE.loose.slice(SOURCE.loose.findIndex((x) => /^Navigation used below/.test(x)) + 1).slice(0, 5)) {
    assert.ok(CAL_NAV.items.some((i) => norm(i.text) === norm(p)), `navigation line changed: "${p.slice(0, 50)}"`);
  }
  // Section 6's three lines (the "BANK page", per slot, change bank) became "Finding your way around":
  // every setting they name is still named, and the bank switch is as the manual has it.
  const nav6 = norm(blockText(CAL_SECTIONS[6].nav!.blocks));
  for (const name of ['BANK', 'SW', 'MODE', 'FX TARGET', 'FX A', 'SW MODE', 'INSERT', 'FX TYPE']) assert.ok(nav6.includes(name), `section 6 help names ${name}`);
  assert.match(nav6, /Hold \[EDIT\] until one of \[A\]-\[D\] lights blue/);
  assert.match(nav6, /Press the letter of the bank you want/);
  assert.match(nav6, /Press \[EDIT\] once, briefly, to finish/);
  // Skipped options go into the step note instead of notes.txt.
  assert.ok(CAL_SKIP_RULE.startsWith('If an option below does not exist or will not take the value, skip it and note what the screen offered'));
  // Report back: folder names, notes, steps 36–44, all on the page.
  const report = CAL_REPORT.join(' ');
  for (const q of [/two backup folder names/, /36–44/, /notes/, /Keep both full folder copies on the laptop/]) assert.match(report, q);
  assert.ok(CAL_NEEDS.length >= 3);
});

// ───────────── warnings ─────────────

test('warnings stay prominent: destination 98 (or 97), never 01, never power off during EXECUTING, monitors down first', () => {
  const w = norm(CAL_WARNINGS.join(' | '));
  assert.match(w, /^Turn the Kali monitors and the headphones DOWN first/);
  assert.match(w, /it must say 98 \(97 in step 34\)/);
  assert.match(w, /Never WRITE to 01/);
  assert.match(w, /Never power off during "EXECUTING\.\.\."/);
  assert.match(w, /before WRITE loses all edits/);

  // Every step that WRITEs carries the destination to check; nothing else does.
  const writes = CAL_STEPS.filter((s) => /\bWRITE\b/.test(blockText(s.body)) && !/without writing|no WRITE|do NOT write/.test(blockText(s.body)));
  assert.deepEqual(writes.map((s) => s.n), [6, 8, 13, 14, 16, 21, 26, 30, 34]);
  assert.deepEqual(CAL_STEPS.filter((s) => s.write).map((s) => [s.n, s.write]), [[6, 98], [8, 98], [13, 98], [14, 98], [16, 98], [21, 98], [26, 98], [30, 98], [34, 97]]);
  assert.match(blockText(CAL_STEPS[33].body), /never WRITE to 01 here/);
  for (const s of CAL_STEPS) assert.notEqual(s.write, 1);

  const page = readPage('gear/rc505/calibration.astro');
  assert.match(page, /class="flag danger" id="warnings"/);
  assert.match(page, /the destination must say <strong>\{st\.write\}<\/strong>\. Never 01\./);
  assert.ok(page.indexOf('id="warnings"') < page.indexOf('CAL_SECTIONS.map((s) => ('), 'the warnings come before the steps');
});

// ───────────── what to press (from the manuals, kept apart from the source's words) ─────────────

test('WRITE is spelled out once, and every step that WRITEs carries the short reminder with its own destination', () => {
  assert.equal(CAL_WRITE.steps.length, 4);
  assert.match(CAL_WRITE.ref, /Owner’s Manual p\.12/);
  const how = norm(CAL_WRITE.steps.join(' '));
  assert.match(how, /^Press \[EXIT\] and \[ENTER\] at the same time/);
  assert.match(how, /WRITE on the left, CLEAR on the right/);
  assert.match(how, /Press knob \[1\]/);
  assert.match(how, /Never knob \[3\] or \[4\]: they are under CLEAR, which erases a memory/);
  assert.match(how, /Turn any of the knobs \[1\]-\[4\] until the number is the destination/);
  assert.match(how, /then press \[ENTER\]\. "EXECUTING\.\.\." shows while it saves: do not power off/);
  assert.match(norm(CAL_WRITE.notes.join(' ')), /To back out before \[ENTER\]: press \[EXIT\]/);

  for (const dest of [98, 97]) {
    const r = norm(writeReminder(dest));
    assert.match(r, /^\[EXIT\] \+ \[ENTER\] together → press knob \[1\]/);
    assert.ok(r.includes(`until the number says ${dest} → [ENTER]`), r);
    assert.doesNotMatch(r, /\b01\b/);
  }
  const page = readPage('gear/rc505/calibration.astro');
  assert.equal(CAL_WRITE.id, 'write-how');
  assert.match(page, /<div class="nav-help" id="write-how">/);
  assert.match(page, /calHtml\(writeReminder\(st\.write\)\)/, 'the reminder names the step’s own destination');
  assert.match(page, /href=\{`#\$\{CAL_WRITE\.id\}`\}/);
  assert.ok(page.indexOf('id="write-how"') < page.indexOf('CAL_SECTIONS.map((s) => ('), 'the full WRITE steps come before the sections');
  checkLink(`${CAL_PAGE}#${CAL_WRITE.id}`, 'WRITE reminder');
});

test('sections 6, 7 and 8 open with "Finding your way around"; steps say where to press without touching a value', () => {
  assert.deepEqual(CAL_SECTIONS.filter((s) => s.nav).map((s) => s.id), ['sec-6', 'sec-7', 'sec-8']);
  for (const s of CAL_SECTIONS.filter((x) => x.nav)) {
    assert.equal(s.nav!.title, 'Finding your way around');
    assert.match(s.nav!.ref, /Owner’s Manual p\.[\d, p.]+ · Parameter Guide p\.\d/, s.id);
    // Help only: the values to set live in the step bodies and the tables.
    assert.doesNotMatch(blockText(s.nav!.blocks), /\*\*/, `${s.id} help sets no value`);
  }
  const [input, track] = [6, 7].map((i) => norm(blockText(CAL_SECTIONS[i].nav!.blocks)));
  // The label on the display is bank first, then the effect: the A-B / B-A mix-up.
  assert.match(input, /"INPUT FX:FX A-B" is bank A, effect B; "B-A" is bank B, effect A/);
  assert.match(track, /"TRACK FX:FX A-B" is bank A, effect B/);
  // The bank settings: [LOOP], second page, the knob under INPUT / TRACK.
  assert.match(input, /\[LOOP\] \(left of the display, under \[MENU\]\)/);
  assert.match(input, /Press \[▶\] once\. It now shows INPUT and TRACK joined by a small "FX" line/);
  assert.match(input, /Press knob \[1\], the one under INPUT\./);
  assert.match(track, /Press knob \[2\], the one under TRACK\./);
  // One effect: [EDIT] held and the letter at once; a letter on its own switches the effect.
  for (const t of [input, track]) {
    assert.match(t, /Hold \[EDIT\] down and at once press the effect's letter/);
    assert.match(t, /lit red or pink is on, unlit is off/);
    assert.match(t, /The manuals name the bank settings but print no picture of that screen/);
  }
  // Parameter Guide p.43: in MULTI the beat FX are limited to effect A (Track FX only).
  assert.match(track, /while MODE is MULTI they can only be chosen on effect A/);
  assert.doesNotMatch(input, /BEAT REPEAT, BEAT SHIFT/);

  // Section 8: the plain "T FX A" / "IN FX A", not the look-alikes.
  const assign = norm(blockText(CAL_SECTIONS[8].nav!.blocks));
  assert.match(assign, /SW, SOURCE, SOURCE MODE, SOURCE ACT\. LO, SOURCE ACT\. HI, TARGET, TARGET MIN, TARGET MAX/);
  assert.match(assign, /Not T FX AA \/ IN FX AA/);

  // "Where to press" hints: on existing steps only, never a value in bold, never a WRITE of their own.
  const hinted = CAL_STEPS.filter((s) => s.how);
  assert.deepEqual(hinted.map((s) => s.n), [7, 15, 17, 19, 20, 22, 23, 24, 25, 27, 28, 29, 41]);
  for (const s of hinted) {
    for (const h of s.how!) {
      assert.doesNotMatch(h, /\*\*/, `step ${s.n} hint sets no value`);
      assert.doesNotMatch(h, /\bWRITE\b/, `step ${s.n} hint`);
    }
  }
  const page = readPage('gear/rc505/calibration.astro');
  assert.match(page, /<CalBlocks blocks=\{s\.nav\.blocks\} \/>/);
  assert.ok(page.indexOf('s.nav.blocks') < page.indexOf('s.steps.map((st) =>'), 'the help is above the section’s steps');
  assert.match(page, /st\.how\.map\(\(h\) => <li set:html=\{calHtml\(h\)\} \/>\)/);
  assert.ok(page.indexOf('<CalBlocks blocks={st.body} />') < page.indexOf('st.how.map'), 'the step’s own words come first');
});

test('section 12: the MC8 link is confirmed, so the old "never confirmed" note is gone; the link question stays', () => {
  for (const s of calStrings()) assert.doesNotMatch(s, /never confirmed after the cable reseat/, s.slice(0, 60));
  const page = readPage('gear/rc505/calibration.astro');
  assert.doesNotMatch(page, /id="mc8-link"|CAL_MC8_NOTE/);
  const s12 = CAL_SECTIONS.find((s) => s.id === 'sec-12')!;
  assert.deepEqual(s12.fields!.map((f) => f.id), ['s12-mc8', 's12-mc8-note']);
  assert.match(CAL_SECTION_NOW['sec-12'].why, /confirmed/);
});

// ───────────── what Steven types in ─────────────

test('field ids are permanent and valid: answers are saved under them', () => {
  // Saved in rig_form_values (form rc505-cal). Add fields at will; never rename or reuse one.
  assert.deepEqual(CAL_FIELDS.map((f) => f.id), [
    'note-01', 'note-02', 'mix-mic1-in', 'mix-mic2-in', 'mix-inst1-in', 'mix-inst2-in', 'mix-main-out', 'mix-loop-out', 'mix-rhythm-out',
    'mix-phones-out', 'mix-master-out', 'note-03', 'folder-pre', 'note-04', 'note-05', 'note-06', 'note-07', 'note-08', 'note-09', 'note-10',
    'note-11', 'note-12', 'note-13', 'note-tracks', 'note-14', 'note-15', 'note-16', 'note-17', 'note-18', 'note-19', 's20-bank-sw', 'note-20',
    'note-21', 'note-22', 'note-23', 'note-24', 'note-25', 'note-26', 'note-assign', 'note-27', 'note-28', 'note-29', 'note-30', 'folder-cal',
    'note-31', 'note-32', 'note-33', 's12-mc8', 's12-mc8-note', 'note-34', 'note-35', 's36-num', 'note-36', 's37-rec-current', 's37-cleared',
    'note-37', 's38-stops', 's38-restarts', 'note-38', 's39-back', 'note-39', 's40-reverse', 'note-40', 's41-n-moment', 's41-n-toggle',
    's41-o-moment', 's41-o-toggle', 'note-41', 'note-42', 'note-43', 's44-a', 's44-b', 's44-c', 's44-d', 's44-e', 's44-f', 's44-g', 's44-h',
    's44-i', 'note-44', 'note-45', 'notes-general',
  ]);
  assert.equal(new Set(CAL_FIELDS.map((f) => f.id)).size, CAL_FIELDS.length, 'duplicate field id');
  for (const f of CAL_FIELDS) {
    assert.ok(isFieldId(f.id), f.id);
    assert.ok(f.label.length > 0, f.id);
    if (f.kind === 'choice') {
      assert.ok(f.options.length >= 2, f.id);
      assert.equal(new Set(f.options.map((o) => o[0])).size, f.options.length, f.id);
      for (const [v] of f.options) assert.match(v, /^[a-z0-9][a-z0-9-]*$/, `${f.id}: ${v}`);
    }
  }
  assert.equal(CAL_FORM, 'rc505-cal');
});

test('step 3 MIXER values are numbers, in the source order, and step 33 shows them again', () => {
  assert.deepEqual(MIXER_FIELDS.map((f) => f.label), ['MIC1 IN', 'MIC2 IN', 'INST1 IN', 'INST2 IN', 'MAIN OUT', 'LOOP OUT', 'RHYTHM OUT', 'PHONES OUT', 'MASTER OUT']);
  assert.ok(norm(SOURCE.steps.get(3)!).includes(MIXER_FIELDS.map((f) => f.label).join(', ')));
  for (const f of MIXER_FIELDS) assert.equal(f.kind, 'number', f.id);
  assert.deepEqual(CAL_STEPS[2].fields, MIXER_FIELDS);
  assert.deepEqual(CAL_STEPS[32].recall, MIXER_FIELDS.map((f) => f.id));
  assert.match(readPage('gear/rc505/calibration.astro'), /data-recall=\{f\.id\}/);
});

test('every step has its own "skipped / looked different" note; the notes replace notes.txt', () => {
  for (const s of CAL_STEPS) {
    const f = stepNoteField(s);
    assert.equal(f.id, noteFieldId(s.id));
    assert.equal(f.id, `note-${String(s.n).padStart(2, '0')}`);
    assert.ok(CAL_FIELDS.some((x) => x.id === f.id), f.id);
    assert.equal(f.kind, 'text');
    if (!s.noteAsk) assert.equal(f.label, 'Skipped / looked different');
  }
  // Where the source itself asks for a note, the box is open and says what to type.
  assert.deepEqual(CAL_STEPS.filter((s) => s.noteAsk).map((s) => s.n), [15, 25, 36, 37, 38, 39, 40, 41, 44]);
  assert.match(CAL_STEPS[14].noteAsk!, /BEAT/);
  assert.match(CAL_STEPS[24].noteAsk!, /SINGLE is refused/);
  // The two tables without numbered steps get one note each, and there is one general box.
  assert.deepEqual(CAL_SECTIONS.filter((s) => s.noteField).map((s) => [s.id, s.noteField!.id]), [['sec-4', 'note-tracks'], ['sec-8', 'note-assign']]);
  assert.equal(GENERAL_NOTES.id, 'notes-general');
  assert.equal(CAL_FIELDS.at(-1), GENERAL_NOTES);
});

test('the observations are quick choices: step 20, section 12 (36–41) and the fallback test (44)', () => {
  const field = (id: string) => CAL_FIELDS.find((f) => f.id === id) as Extract<CalField, { kind: 'choice' }>;
  const opts = (id: string) => field(id).options.map((o) => o[0]);
  const stepOf = (id: string) => CAL_STEPS.find((s) => s.fields?.some((f) => f.id === id))?.n;

  assert.deepEqual(opts('s20-bank-sw'), ['on', 'off', 'other']);
  assert.equal(stepOf('s20-bank-sw'), 20);

  assert.deepEqual(opts('s36-num'), ['5-then-1', 'no-change', 'steps-by-one', 'stays-on-5', 'other']);
  assert.deepEqual(opts('s37-cleared'), ['yes', 'no']);
  assert.deepEqual(opts('s37-rec-current'), ['yes', 'no']);
  assert.deepEqual(opts('s38-stops'), ['yes', 'no']);
  assert.deepEqual(opts('s38-restarts'), ['at-once', 'on-the-bar', 'no']);
  assert.deepEqual(opts('s39-back'), ['yes', 'no']);
  assert.deepEqual(opts('s40-reverse'), ['level', 'edge', 'nothing']);
  for (const id of ['s41-n-moment', 's41-n-toggle', 's41-o-moment', 's41-o-toggle']) {
    assert.deepEqual(opts(id), ['held', 'stays-on', 'nothing'], id);
    assert.equal(stepOf(id), 41);
    assert.match(field(id).label, id.includes('-n-') ? /^N / : /^O /);
    assert.match(field(id).label, id.endsWith('moment') ? /MOMENT$/ : /TOGGLE$/);
  }
  for (const [id, n] of [['s36-num', 36], ['s37-cleared', 37], ['s38-stops', 38], ['s39-back', 39], ['s40-reverse', 40]] as const) assert.equal(stepOf(id), n);

  // Step 44: the current track after each of the nine presets, labelled with the CC value from the table.
  const presets = CAL_TABLES['fallback-cc'].head.slice(1);
  const values = CAL_TABLES['fallback-cc'].rows[0].slice(1);
  assert.deepEqual(CAL_STEPS[43].fields!.map((f) => f.id), presets.map((p) => `s44-${p.toLowerCase()}`));
  CAL_STEPS[43].fields!.forEach((f, i) => {
    assert.equal(f.label, `After ${presets[i]} (CC 8 = ${values[i]})`);
    assert.deepEqual(opts(f.id), ['1', '2', '3', '4', '5', 'other']);
  });

  // The two backup folder names, on the steps that make the folders.
  assert.equal(stepOf('folder-pre'), 4);
  assert.equal(stepOf('folder-cal'), 31);
  assert.equal(CAL_STEPS[3].upload, 'pre-calibration');
  assert.equal(CAL_STEPS[30].upload, 'calibration');
});

test('calHtml escapes everything and only adds <strong> and <code>', () => {
  assert.equal(calHtml('REC ACTION = **REC->DUB** <b> & "x"'), 'REC ACTION = <strong>REC-&gt;DUB</strong> &lt;b&gt; &amp; &quot;x&quot;');
  assert.equal(calHtml('name `CAL98` and `ROLAND`'), 'name <code>CAL98</code> and <code>ROLAND</code>');
  assert.equal(calHtml('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
  assert.equal(calPlain('**Bank A:** MODE **SINGLE**, `CAL98`'), 'Bank A: MODE SINGLE, CAL98');
  for (const s of calStrings()) assert.doesNotMatch(calHtml(s).replace(/<\/?(strong|code)>/g, ''), /[<>]/, s.slice(0, 50));
});

// ───────────── saving answers: validation (POST /api/form-values) ─────────────

test('form specs: the calibration form lists exactly its fields, each with its kind', () => {
  assert.deepEqual(Object.keys(FORMS), ['rc505-cal', 'rc505-mem', 'mc8-v12', 'mc8-v13']);
  const spec = formSpec('rc505-cal')!;
  assert.deepEqual(Object.keys(spec.fields), CAL_FIELDS.map((f) => f.id));
  assert.deepEqual(spec.fields['mix-mic1-in'], { kind: 'number', min: 0, max: 999 });
  assert.deepEqual(spec.fields['s36-num'], { kind: 'choice', options: ['5-then-1', 'no-change', 'steps-by-one', 'stays-on-5', 'other'] });
  assert.deepEqual(spec.fields['note-07'], { kind: 'text', max: 2000 });
  assert.deepEqual(fieldSpec(GENERAL_NOTES), { kind: 'text', max: 8000 });
  for (const bad of ['', 'rig_notes', 'constructor', '__proto__', 'toString', 'RC505-CAL']) assert.equal(formSpec(bad), null, bad);
  assert.ok(isFormId('rc505-cal'));
  for (const bad of ['', 'Rc505', 'a b', '-a', "a'b", 'a;b', 'x'.repeat(FORM_LIMITS.id + 1), null, 5, {}]) assert.ok(!isFormId(bad), String(bad));
});

test('parseFieldValue: numbers, choices and text, each as its field allows', () => {
  const num = { kind: 'number', min: 0, max: 999 } as const;
  assert.equal(value(parseFieldValue(num, '100')), '100');
  assert.equal(value(parseFieldValue(num, 77)), '77');
  assert.equal(value(parseFieldValue(num, ' 063 ')), '63');
  assert.equal(value(parseFieldValue(num, '')), '', 'an empty box clears the answer');
  assert.equal(value(parseFieldValue(num, null)), '');
  for (const bad of ['1000', '-1', '12.5', 'abc', '1e3', '7 7', NaN, Infinity]) assert.match(error(parseFieldValue(num, bad, 'mix-mic1-in')), /mix-mic1-in/, String(bad));
  assert.match(error(parseFieldValue(num, '1000')), /between 0 and 999/);
  assert.match(error(parseFieldValue(num, '12.5')), /whole number/);
  for (const bad of [true, {}, [], () => 1]) assert.match(error(parseFieldValue(num, bad)), /text or a number/);

  const choice = { kind: 'choice', options: ['yes', 'no'] } as const;
  assert.equal(value(parseFieldValue(choice, 'yes')), 'yes');
  assert.equal(value(parseFieldValue(choice, '')), '');
  for (const bad of ['maybe', 'Yes', 'yes; DROP TABLE rig_notes', '1']) assert.match(error(parseFieldValue(choice, bad)), /one of: yes, no/);

  const text = { kind: 'text', max: 10 } as const;
  assert.equal(value(parseFieldValue(text, '  hello \r\n x ')), 'hello \n x');
  assert.equal(value(parseFieldValue(text, 'x'.repeat(10))), 'x'.repeat(10));
  assert.match(error(parseFieldValue(text, 'x'.repeat(11))), /too long \(11 characters, 10 at most\)/, 'refused, never cut short');
  // Text is stored as typed: quotes and SQL words are just characters (values are bound, never pasted into SQL).
  assert.equal(value(parseFieldValue({ kind: 'text', max: 100 }, "it's <b>'; DROP")), "it's <b>'; DROP");
});

test('parseFormChange: one answer or several, only for fields the form has', () => {
  assert.deepEqual(value(parseFormChange({ form: 'rc505-cal', field: 'mix-mic1-in', value: '100' }, formSpec)), { form: 'rc505-cal', values: { 'mix-mic1-in': '100' } });
  assert.deepEqual(
    value(parseFormChange({ form: 'rc505-cal', values: { 'mix-main-out': 120, 's36-num': '5-then-1', 'note-07': ' typed CAL98 ', 'folder-pre': '' } }, formSpec)),
    { form: 'rc505-cal', values: { 'mix-main-out': '120', 's36-num': '5-then-1', 'note-07': 'typed CAL98', 'folder-pre': '' } },
  );

  for (const raw of [null, undefined, 'x', 3, [], [{ form: 'rc505-cal' }]]) assert.match(error(parseFormChange(raw, formSpec)), /JSON object/);
  assert.match(error(parseFormChange({ field: 'note-01', value: 'x' }, formSpec)), /form is missing/);
  assert.match(error(parseFormChange({ form: 'rig_notes', field: 'note-01', value: 'x' }, formSpec)), /form is missing or not a form id/);
  assert.match(error(parseFormChange({ form: 'setup', field: 'note-01', value: 'x' }, formSpec)), /No form called setup/);
  assert.match(error(parseFormChange({ form: 'constructor', field: 'note-01', value: 'x' }, formSpec)), /No form called/);
  assert.match(error(parseFormChange({ form: 'rc505-cal' }, formSpec)), /missing/);
  assert.match(error(parseFormChange({ form: 'rc505-cal', values: {} }, formSpec)), /empty/);
  assert.match(error(parseFormChange({ form: 'rc505-cal', values: ['note-01'] }, formSpec)), /values must be an object/);
  assert.match(error(parseFormChange({ form: 'rc505-cal', field: 'note-01', value: 'x', values: { 'note-02': 'y' } }, formSpec)), /not both/);
  assert.match(error(parseFormChange({ form: 'rc505-cal', field: 7, value: 'x' }, formSpec)), /field must be text/);
  for (const bad of ['note-99', 'mix-sub1-out', 'constructor', '__proto__', 'hasOwnProperty', "note-01'; --", 'NOTE-01', '']) {
    assert.match(error(parseFormChange({ form: 'rc505-cal', values: { [bad]: 'x' } }, formSpec)), /Not a field of rc505-cal/, bad);
  }
  // One bad value refuses the request and names the field.
  assert.match(error(parseFormChange({ form: 'rc505-cal', values: { 'mix-mic1-in': '100', 'mix-mic2-in': 'loud' } }, formSpec)), /mix-mic2-in must be a whole number/);
  assert.match(error(parseFormChange({ form: 'rc505-cal', field: 's40-reverse', value: 'sideways' }, formSpec)), /s40-reverse must be one of: level, edge, nothing/);
  assert.match(error(parseFormChange({ form: 'rc505-cal', field: 'note-07', value: 'x'.repeat(2001) }, formSpec)), /note-07 is too long/);

  const many = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`f${i}`, 'x']));
  assert.match(error(parseFormChange({ form: 'rc505-cal', values: many(FORM_LIMITS.bulk + 1) }, formSpec)), /at most/);
  // Every field of the form in one request is fine.
  const all = Object.fromEntries(CAL_FIELDS.map((f) => [f.id, f.kind === 'number' ? '1' : f.kind === 'choice' ? f.options[0][0] : 'x']));
  assert.equal(Object.keys(value(parseFormChange({ form: 'rc505-cal', values: all }, formSpec)).values).length, CAL_FIELDS.length);
});

test('unsent answers: shown on top of the rig\u2019s values, dropped only once confirmed', () => {
  assert.equal(pendingValuesKey('rc505-cal'), 'rig:form:pending:rc505-cal');
  assert.deepEqual(readPendingValues('{"note-07":{"v":"x","t":5},"s36-num":{"v":"","t":6}}'), { 'note-07': { v: 'x', t: 5 }, 's36-num': { v: '', t: 6 } });
  for (const junk of [null, '', 'x', '[]', '{"a":"x"}', '{"a":{"v":3}}', '{"Bad Id":{"v":"x","t":1}}']) assert.deepEqual(readPendingValues(junk), {}, String(junk));

  const server = { a: '1', b: '2' };
  assert.deepEqual(applyPendingValues(server, {}), { a: '1', b: '2' });
  assert.deepEqual(applyPendingValues(server, { b: { v: '', t: 1 }, c: { v: '3', t: 2 } }), { a: '1', c: '3' });
  assert.deepEqual(server, { a: '1', b: '2' }, 'the rig\u2019s values are not changed in place');

  // b was typed again while the first request was out: it stays queued.
  const sent = { a: { v: 'x', t: 1 }, b: { v: 'y', t: 2 } };
  const now = { a: { v: 'x', t: 1 }, b: { v: 'yz', t: 9 }, c: { v: 'q', t: 10 } };
  assert.deepEqual(settlePendingValues(now, sent), { b: { v: 'yz', t: 9 }, c: { v: 'q', t: 10 } });
  assert.deepEqual(settlePendingValues(sent, {}), sent, 'a failed save keeps everything queued');
  assert.deepEqual(rowsToValues([{ field: 'a', value: '1' }, { field: 'b', value: '' }, { field: 3, value: 'x' }, { field: 'c', value: null }]), { a: '1' });
});

// ───────────── database helpers (fake D1) ─────────────

function fakeDb(valueRows: { form: string; field: string; value: string }[] = [], fileRows: FormFile[] = []) {
  const calls: { sql: string; args: unknown[] }[] = [];
  const db = {
    prepare(sql: string) {
      const st = {
        sql,
        args: [] as unknown[],
        bind(...args: unknown[]) {
          st.args = args;
          return st;
        },
        async all() {
          calls.push({ sql, args: st.args });
          if (/FROM rig_form_values/.test(sql)) return { results: valueRows.filter((r) => r.form === st.args[0]) };
          return { results: fileRows.filter((r) => r.form === st.args[0]) };
        },
        async first() {
          calls.push({ sql, args: st.args });
          return fileRows.find((r) => r.form === st.args[0] && r.slot === st.args[1] && r.sha256 === st.args[2] && r.bytes === st.args[3]) ?? null;
        },
        async run() {
          calls.push({ sql, args: st.args });
          return {};
        },
      };
      return st;
    },
    async batch(statements: { sql: string; args: unknown[] }[]) {
      for (const s of statements) calls.push({ sql: s.sql, args: s.args });
      return [];
    },
  };
  return { db: db as unknown as D1Database, calls };
}

test('setFormValues: upserts in statements of at most 100 bound values and never deletes', async () => {
  const { db, calls } = fakeDb();
  await setFormValues(db, 'rc505-cal', {});
  assert.equal(calls.length, 0, 'nothing to do, nothing sent');

  const values = Object.fromEntries(CAL_FIELDS.map((f) => [f.id, 'x']));
  await setFormValues(db, 'rc505-cal', values);
  assert.equal(calls.length, Math.ceil(CAL_FIELDS.length / 25));
  assert.equal(calls.reduce((n, c) => n + c.args.length, 0), CAL_FIELDS.length * 4);
  for (const c of calls) {
    assert.ok(c.args.length <= 100, 'D1 allows 100 bound values per statement');
    assert.match(c.sql, /^INSERT INTO rig_form_values \(form, field, value, updated_at\) VALUES/);
    assert.match(c.sql, /ON CONFLICT \(form, field\) DO UPDATE/);
    assert.doesNotMatch(c.sql, /DELETE|DROP|REPLACE/i);
  }
  // form, field, value, timestamp: values are bound, never pasted into the SQL.
  assert.deepEqual(calls[0].args.slice(0, 3), ['rc505-cal', 'note-01', 'x']);
  assert.match(String(calls[0].args[3]), /^\d{4}-\d{2}-\d{2}T/);

  const quote = fakeDb();
  await setFormValues(quote.db, 'rc505-cal', { 'note-07': "it's '); DROP TABLE rig_notes; --" });
  assert.doesNotMatch(quote.calls[0].sql, /DROP|it's/);
  assert.equal(quote.calls[0].args[2], "it's '); DROP TABLE rig_notes; --");
});

test('listFormValues / loadFormValues / file rows', async () => {
  const file: FormFile = { id: 'a'.repeat(16), form: 'rc505-cal', slot: 'calibration', r2_key: 'rc505-calibration/x.zip', filename: 'DATA.zip', bytes: 10, sha256: 'ab', detail: '', created_at: '2026-11-16T02:00:00.000Z' };
  const { db, calls } = fakeDb(
    [
      { form: 'rc505-cal', field: 'mix-mic1-in', value: '100' },
      { form: 'rc505-cal', field: 'note-07', value: '' },
      { form: 'other-form', field: 'x', value: 'y' },
    ],
    [file],
  );
  assert.deepEqual(await listFormValues(db, 'rc505-cal'), { 'mix-mic1-in': '100' });
  assert.deepEqual(await loadFormValues(db, 'rc505-cal'), { 'mix-mic1-in': '100' });
  assert.deepEqual(await listFormFiles(db, 'rc505-cal'), [file]);
  assert.deepEqual(await findFormFile(db, 'rc505-cal', 'calibration', 'ab', 10), file);
  assert.equal(await findFormFile(db, 'rc505-cal', 'pre-calibration', 'ab', 10), null);
  await insertFormFile(db, file);
  const insert = calls.at(-1)!;
  assert.match(insert.sql, /^INSERT INTO rig_form_files \(id, form, slot, r2_key, filename, bytes, sha256, detail, created_at\) VALUES \(\?, \?, \?, \?, \?, \?, \?, \?, \?\)$/);
  assert.deepEqual(insert.args, [file.id, 'rc505-cal', 'calibration', file.r2_key, 'DATA.zip', 10, 'ab', '', file.created_at]);

  const broken = { prepare: () => { throw new Error('no such table: rig_form_values'); } } as unknown as D1Database;
  assert.equal(await loadFormValues(broken, 'rc505-cal'), null, 'the page then shows what this browser kept instead of failing');
  assert.equal(await loadFormFiles(broken, 'rc505-cal'), null);
});

// ───────────── the backup upload ─────────────

/** A ZIP with stored (uncompressed) entries, as small as the format allows. */
function makeZip(files: { name: string; data?: Uint8Array }[], comment = ''): Uint8Array {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = f.data ?? new Uint8Array(0);
    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true);
    local.set(name, 30);
    const dir = new Uint8Array(46 + name.length);
    const dv = new DataView(dir.buffer);
    dv.setUint32(0, 0x02014b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 20, true);
    dv.setUint32(20, data.length, true);
    dv.setUint32(24, data.length, true);
    dv.setUint16(28, name.length, true);
    dv.setUint32(42, offset, true);
    dir.set(name, 46);
    parts.push(local, data);
    central.push(dir);
    offset += local.length + data.length;
  }
  const dirSize = central.reduce((n, c) => n + c.length, 0);
  const note = enc.encode(comment);
  const end = new Uint8Array(22 + note.length);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, dirSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, note.length, true);
  end.set(note, 22);
  const all = [...parts, ...central, end];
  const out = new Uint8Array(all.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of all) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

/** The names in a real ROLAND\DATA folder: 99 memories × A/B, RHYTHM, SYSTEM1/2 = 201 files. */
const dataFolder = (prefix = 'DATA/') => [
  ...Array.from({ length: 99 }, (_, i) => ['A', 'B'].map((ab) => `${prefix}MEMORY${String(i + 1).padStart(3, '0')}${ab}.RC0`)).flat(),
  `${prefix}RHYTHM.RC0`,
  `${prefix}SYSTEM1.RC0`,
  `${prefix}SYSTEM2.RC0`,
];
const FILES = formSpec('rc505-cal')!.files!;

test('upload spec: two slots, 50 MB at most, stored under rc505-calibration/', () => {
  assert.deepEqual(FILES, { prefix: 'rc505-calibration/', slots: ['pre-calibration', 'calibration'], maxBytes: 50 * 1024 * 1024, expects: 'rc505-data' });
  assert.equal(MAX_UPLOAD_BYTES, FILES.maxBytes);
  assert.ok(FILES.maxBytes < 100 * 1024 * 1024, 'a Worker request is cut off at 100 MB');
  assert.deepEqual(Object.keys(CAL_UPLOAD.slotLabel), CAL_UPLOAD.slots);
  // The instructions name the exact folder and the Windows menu, and say what not to zip.
  const how = norm(CAL_UPLOAD.howTo.join(' '));
  assert.match(how, /Right-click DATA → Compress to → ZIP File/);
  assert.match(how, /Send to → Compressed \(zipped\) folder/);
  assert.match(how, /DATA\.zip/);
  const notes = norm(CAL_UPLOAD.notes.join(' '));
  assert.match(notes, /Zip only DATA/);
  assert.match(notes, /Not WAVE and not the whole ROLAND folder/);
  assert.match(notes, /Keep the full folder copy on the laptop/);
});

test('checkZipUpload: the slot, an empty file, a file that is too big, a file that is not a .zip', () => {
  assert.deepEqual(checkZipUpload(FILES, 'pre-calibration', { size: 3_353_158, name: 'DATA.zip' }), { ok: true });
  assert.deepEqual(checkZipUpload(FILES, 'calibration', { size: 1, name: 'data.ZIP' }), { ok: true });
  assert.deepEqual(checkZipUpload(FILES, 'calibration', { size: FILES.maxBytes, name: 'DATA.zip' }), { ok: true });

  for (const slot of ['', 'post', 'Calibration', null, undefined, 3, '../x']) {
    const r = checkZipUpload(FILES, slot, { size: 10, name: 'DATA.zip' });
    assert.ok(!r.ok && r.status === 400 && /slot must be one of: pre-calibration, calibration/.test(r.error), String(slot));
  }
  for (const file of [null, { size: 0, name: 'DATA.zip' }]) {
    const r = checkZipUpload(FILES, 'calibration', file);
    assert.ok(!r.ok && r.status === 400 && /no file arrived/.test(r.error));
  }
  // The whole ROLAND folder zips to about 105 MB: refused, saying what to zip instead.
  const big = checkZipUpload(FILES, 'calibration', { size: 104_730_112, name: 'ROLAND.zip' });
  assert.ok(!big.ok);
  assert.equal(big.status, 413);
  assert.match(big.error, /the file is 99\.9 MB, and the rig takes 50\.0 MB at most/);
  assert.match(big.error, /Zip only the DATA folder inside ROLAND \(about 3–4 MB\), not WAVE and not the whole ROLAND folder/);
  assert.ok(!checkZipUpload(FILES, 'calibration', { size: FILES.maxBytes + 1, name: 'DATA.zip' }).ok);

  for (const name of ['MEMORY098A.RC0', 'DATA', 'DATA.7z', 'notes.txt', 'DATA.zip.exe']) {
    const r = checkZipUpload(FILES, 'calibration', { size: 10, name });
    assert.ok(!r.ok && r.status === 415 && /not a \.zip file/.test(r.error), name);
  }
  assert.equal(fmtMB(3_353_158), '3.2 MB');
  assert.equal(fmtMB(2048), '2 KB');
});

test('zipEntries reads the file list without unpacking; folders are not counted', () => {
  const zip = makeZip([{ name: 'DATA/' }, { name: 'DATA/MEMORY001A.RC0', data: new Uint8Array(300) }, { name: 'DATA\\SYSTEM1.RC0', data: new Uint8Array(7) }]);
  assert.ok(looksLikeZip(zip));
  assert.deepEqual(zipEntries(zip), [
    { name: 'DATA/MEMORY001A.RC0', size: 300 },
    { name: 'DATA/SYSTEM1.RC0', size: 7 },
  ]);
  // A ZIP comment moves the end record away from the last 22 bytes.
  assert.equal(zipEntries(makeZip([{ name: 'a.RC0' }], 'made on the laptop'))!.length, 1);
  assert.deepEqual(zipEntries(makeZip([])), []);

  const text = new TextEncoder().encode('MEMORY001A.RC0 is not a zip, however long this text may be');
  assert.ok(!looksLikeZip(text));
  assert.equal(zipEntries(text), null);
  assert.equal(zipEntries(new Uint8Array(0)), null);
  // Cut short (an upload that broke off): the directory is gone.
  assert.equal(zipEntries(zip.subarray(0, zip.length - 30)), null);
  // The directory claims more entries than it holds.
  const lying = makeZip([{ name: 'a.RC0' }]);
  new DataView(lying.buffer).setUint16(lying.length - 22 + 10, 5, true);
  assert.equal(zipEntries(lying), null);
});

test('judgeRc505Zip: the DATA folder is accepted, the wrong folder is refused, a partial one is saved with a warning', () => {
  const full = judgeRc505Zip(makeZip(dataFolder().map((name) => ({ name }))));
  assert.equal(full.error, undefined);
  assert.deepEqual(full.warnings, []);
  assert.equal(full.summary!.entries, 201);
  assert.equal(full.summary!.memoryFiles, 198);
  assert.ok(full.summary!.system && full.summary!.rhythm);
  assert.deepEqual(full.summary!.memories, Array.from({ length: 99 }, (_, i) => i + 1));
  assert.equal(summaryLine(full.summary), '201 files · 198 memory files · SYSTEM files included');

  // Zipped from inside the folder, or the whole ROLAND folder without audio: the same files, other paths.
  assert.deepEqual(judgeRc505Zip(makeZip(dataFolder('').map((name) => ({ name })))).warnings, []);
  assert.deepEqual(judgeRc505Zip(makeZip(dataFolder('ROLAND/DATA/').map((name) => ({ name })))).warnings, []);

  // The WAVE folder instead of DATA.
  const wave = judgeRc505Zip(makeZip([{ name: 'WAVE/TEMP/__TEMPSP.BIN' }, { name: 'WAVE/001_1/001_1.WAV' }]));
  assert.match(wave.error!, /looks like the WAVE folder\. Zip the DATA folder inside ROLAND instead/);
  // Some other ZIP.
  assert.match(judgeRc505Zip(makeZip([{ name: 'holiday.jpg' }])).error!, /holds no MEMORY….RC0 settings files\. Zip the DATA folder inside ROLAND/);
  // Not a ZIP at all (a renamed file).
  assert.match(judgeRc505Zip(new TextEncoder().encode('<?xml version="1.0"?><database name="RC-505MK2">')).error!, /not a ZIP file/);

  // Only two memory files: saved (better than nothing), and it says what is missing.
  const partial = judgeRc505Zip(makeZip([{ name: 'MEMORY001A.RC0' }, { name: 'MEMORY001B.RC0' }]));
  assert.equal(partial.error, undefined);
  assert.equal(partial.warnings.length, 3);
  assert.match(partial.warnings[0], /SYSTEM1\.RC0 and SYSTEM2\.RC0 are not both in this ZIP/);
  assert.match(partial.warnings[1], /No files for memory 97 and 98/);
  assert.match(partial.warnings[2], /2 of the 198 memory files/);
  assert.equal(summaryLine(partial.summary), '2 files · 2 memory files · SYSTEM files missing');

  // Audio came along (the whole ROLAND folder, small enough): saved, with a remark.
  const withWave = judgeRc505Zip(makeZip([...dataFolder('ROLAND/DATA/'), 'ROLAND/WAVE/001_1/001_1.WAV'].map((name) => ({ name }))));
  assert.equal(withWave.error, undefined);
  assert.equal(withWave.warnings.length, 1);
  assert.match(withWave.warnings[0], /1 audio or work file came along/);

  // A ZIP whose list cannot be read is kept as it came, and says so.
  const cut = makeZip(dataFolder().map((name) => ({ name })));
  const unreadable = judgeRc505Zip(cut.subarray(0, cut.length - 40));
  assert.equal(unreadable.error, undefined);
  assert.equal(unreadable.summary, null);
  assert.match(unreadable.warnings[0], /could not be read/);
  assert.equal(summaryLine(null), 'contents not checked');
  assert.equal(rc505DataSummary([{ name: 'data/memory098a.rc0', size: 5 }]).memoryFiles, 1, 'file names are compared without case');
});

test('uploadKey: rc505-calibration/<UTC time>_<slot>_<id>.zip, never the same key twice', () => {
  const when = new Date('2026-11-16T02:31:05.123Z');
  assert.equal(keyStamp(when), '20261116T023105Z');
  assert.equal(uploadKey(FILES, 'pre-calibration', '0123456789abcdef', when), 'rc505-calibration/20261116T023105Z_pre-calibration_01234567.zip');
  assert.equal(uploadKey(FILES, 'calibration', 'fedcba9876543210', when), 'rc505-calibration/20261116T023105Z_calibration_fedcba98.zip');
  assert.notEqual(uploadKey(FILES, 'calibration', 'fedcba9876543210', when), uploadKey(FILES, 'calibration', '0123456789abcdef', when));
  assert.throws(() => uploadKey(FILES, '../recordings', '0123456789abcdef', when), /no slot/);
  assert.throws(() => uploadKey(FILES, 'calibration', '../../x', when), /not a file id/);
  assert.ok(isFileId('0123456789abcdef'));
  for (const bad of ['', '0123456789ABCDEF', '0123456789abcde', '../x', null, 5]) assert.ok(!isFileId(bad), String(bad));
  assert.equal(downloadName({ r2_key: 'rc505-calibration/20261116T023105Z_calibration_fedcba98.zip' }), '20261116T023105Z_calibration_fedcba98.zip');
  assert.equal(fileSummary({ detail: '{"entries":201,"memoryFiles":198,"system":true}' })!.entries, 201);
  for (const junk of ['', 'x', '[]', '{"a":1}', 'null']) assert.equal(fileSummary({ detail: junk }), null, junk);
});

// ───────────── the read script's report ─────────────

test('calReport: progress, every value and note under its step, and the uploads', () => {
  const file: FormFile = {
    id: '0123456789abcdef',
    form: 'rc505-cal',
    slot: 'pre-calibration',
    r2_key: 'rc505-calibration/20261116T023105Z_pre-calibration_01234567.zip',
    filename: 'DATA.zip',
    bytes: 3_353_158,
    sha256: 'ab'.repeat(32),
    detail: JSON.stringify({ entries: 201, memoryFiles: 198, system: true }),
    created_at: '2026-11-16T02:31:05.000Z',
  };
  const text = calReport({
    checks: { 'cal-01': true, 'cal-03': true, 'cal-trk-2': true, 'cal-asg-08': true },
    values: {
      'mix-mic1-in': '100',
      'mix-master-out': '90',
      'folder-pre': 'RC505mk2_20261116_1930_pre-calibration',
      'note-15': 'BEAT stayed at 4/4\nfor this pattern',
      'note-tracks': 'no BOUNCE IN on track 3',
      's36-num': 'steps-by-one',
      's12-mc8': 'works',
      'notes-general': 'did it in two sittings',
    },
    files: [file],
  });
  assert.match(text, /^RC-505 calibration pass: 2 \/ 45 steps ticked, 2 \/ 13 table rows ticked\n/);
  assert.match(text, /  pre-calibration: DATA\.zip · 3\.2 MB · 2026-11-16T02:31:05\.000Z · 201 files · 198 memory files · SYSTEM files included\n    rc505-calibration\/20261116T023105Z_pre-calibration_01234567\.zip\n    sha256 (ab){32}/);
  assert.match(text, /  calibration: nothing uploaded yet/);
  assert.match(text, /  pre-calibration: RC505mk2_20261116_1930_pre-calibration\n  calibration: \(not typed in\)/);
  assert.match(text, /\n0\. Before you start \(2\/4\)\n  \[x\]  1  Monitors and headphones down\n  \[ \]  2  /);
  assert.match(text, /  \[x\]  3  MIXER values as they are now\n        MIC1 IN = 100\n        MASTER OUT = 90\n/);
  assert.match(text, /\n4\. Tracks \(1\/6\)\n  \[ \] Track 1\n  \[x\] Track 2\n/);
  assert.match(text, /  note: no BOUNCE IN on track 3/);
  assert.match(text, /  \[x\] ASSIGN 8 → CUR\.TRK NUM\n  \[ \] ASSIGN 9 → CUR\.TRK CLEAR/);
  assert.match(text, /  \[ \] 15  REC, PLAY and RHYTHM settings\n        note: BEAT stayed at 4\/4\n              for this pattern/);
  assert.match(text, /\n12\. MC8 test \(0\/9\)\n  Does the RC-505 answer the MC8\?.* = Yes, it records \[works\]/);
  assert.match(text, /        Current track while holding page 1, switch H \(TAP\), then after releasing = Steps by one \[steps-by-one\]/);
  assert.match(text, /\nFallback NUM test \(0\/3\)\n/);
  assert.match(text, /\nGeneral notes\n  did it in two sittings\n$/);
  // Every step is listed, ticked or not.
  for (const s of CAL_STEPS) assert.ok(text.includes(`${String(s.n).padStart(2)}  ${s.title}`), `step ${s.n}`);

  assert.equal(answerLine(MIXER_FIELDS[0], {}), null);
  // Since 2026-11-15 only the needed steps' questions are open: not 38–39 (optional), not O in 41, and never the fallback (not needed).
  assert.deepEqual(unanswered({ 's36-num': 'other' }), ['s37-rec-current', 's37-cleared', 's40-reverse', 's41-n-moment', 's41-n-toggle']);
  assert.deepEqual(unanswered({ 's36-num': '5-then-1' }), ['s37-rec-current', 's37-cleared', 's40-reverse', 's41-n-moment', 's41-n-toggle']);
  assert.deepEqual(unanswered({}), ['s36-num', 's37-rec-current', 's37-cleared', 's40-reverse', 's41-n-moment', 's41-n-toggle']);
  assert.match(calReport({ checks: {}, values: {}, files: [] }), /General notes\n  \(none\)\n$/);
});

// ───────────── wiring ─────────────

test('db/forms.sql is additive, touches only the two rig_form_ tables, and is in the main schema too', () => {
  const sql = read('../db/forms.sql').replace(/--.*$/gm, '');
  assert.match(sql, /CREATE TABLE IF NOT EXISTS rig_form_values/);
  assert.match(sql, /PRIMARY KEY \(form, field\)/);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS rig_form_files/);
  assert.doesNotMatch(sql, /\b(DROP|DELETE|ALTER|UPDATE|INSERT|REPLACE|TRUNCATE)\b/i);
  const tables = [...sql.matchAll(/\b(?:TABLE|INDEX)\s+(?:IF NOT EXISTS\s+)?(\w+)/gi)].map((m) => m[1]);
  assert.deepEqual(tables, ['rig_form_values', 'rig_form_files', 'rig_form_files_form']);
  for (const t of tables) assert.match(t, /^rig_/);
  assert.equal([...sql.matchAll(/CREATE (?:TABLE|INDEX)(?! IF NOT EXISTS)/g)].length, 0, 'safe to re-run');
  const schema = read('../db/schema.sql');
  assert.match(schema, /CREATE TABLE IF NOT EXISTS rig_form_values/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS rig_form_files/);
  // Both files describe the same columns.
  const cols = (s: string, table: string) => [...new RegExp(`CREATE TABLE IF NOT EXISTS ${table} \\(([\\s\\S]*?)\\n\\);`).exec(s.replace(/--.*$/gm, ''))![1].matchAll(/^\s*(\w+)\s+(TEXT|INTEGER)/gm)].map((m) => m[1]);
  for (const t of ['rig_form_values', 'rig_form_files']) assert.deepEqual(cols(schema.replace(/\r\n/g, '\n'), t), cols(read('../db/forms.sql').replace(/\r\n/g, '\n'), t), t);
});

test('/api/form-values and /api/form-files: validated input only; auth and the origin check stay in the middleware', () => {
  const values = read('../src/pages/api/form-values.ts');
  assert.match(values, /parseFormChange\(raw, formSpec\)/);
  assert.match(values, /startsWith\('application\/json'\)/);
  assert.match(values, /415/);
  assert.match(values, /FORM_LIMITS\.body/);
  assert.doesNotMatch(values, /Access-Control|whoami|export const DELETE/);

  const files = read('../src/pages/api/form-files/index.ts');
  assert.match(files, /checkZipUpload\(spec, slot, file\)/);
  assert.match(files, /judgeRc505Zip\(/);
  assert.match(files, /uploadKey\(spec, slot, id, when\)/);
  assert.match(files, /stored\.size !== buf\.byteLength/, 'saved is only said when R2 kept the whole file');
  assert.match(files, /const row = await getFormFile\(env\.DB, id\);/, 'and its row was read back');
  assert.match(files, /MAX_UPLOAD_BYTES/);
  assert.doesNotMatch(files, /Access-Control|whoami|export const DELETE|RIG\.delete/);
  const one = read('../src/pages/api/form-files/[id].ts');
  assert.match(one, /isFileId\(id\)/);
  assert.match(one, /getFormFile\(env\.DB, id\)/, 'only files with a row can be downloaded');
  assert.doesNotMatch(one, /RIG\.delete|RIG\.put/);

  const dbFile = read('../src/lib/forms-db.ts').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  assert.doesNotMatch(dbFile, /\b(DELETE|DROP)\b/);
  const tables = dbFile.match(/\b(?:FROM|INTO)\s+\w+/g) ?? [];
  assert.ok(tables.length >= 5);
  for (const t of tables) assert.match(t, /rig_form_(values|files)$/, 'no other table is read or written');

  const middleware = read('../src/middleware.ts');
  assert.match(middleware, /if \(!who\) return forbiddenPage/);
  assert.match(middleware, /origin !== ctx\.url\.origin/);
  assert.doesNotMatch(middleware, /pathname/, 'no path is exempt from auth');
});

test('the page renders saved ticks, answers and uploads, and saves through the checked path', () => {
  const page = readPage('gear/rc505/calibration.astro');
  assert.equal(CAL_PAGE, '/gear/rc505/calibration');
  assert.ok(page.includes('loadChecks(env.DB, CAL_LIST)'), 'ticks are read on the server');
  assert.ok(page.includes('loadFormValues(env.DB, CAL_FORM)'), 'answers are read on the server');
  assert.ok(page.includes('loadFormFiles(env.DB, CAL_FORM)'), 'uploads are read on the server');
  assert.ok(page.includes('<ChecksData list="rc505-cal" checks={checks} />'));
  assert.ok(page.includes("connectChecks('rc505-cal'"), 'ticks save through checks-client');
  assert.ok(page.includes('connectFormValues(filesData.form'), 'answers save through form-values-client');
  assert.ok(page.includes('id="sync-status"') && page.includes('id="values-status"'), 'there is a place to say a save failed');
  assert.match(page, /postSave<[^>]*>\('\/api\/form-files', fd/);
  assert.match(page, /Not saved: \$\{err\.message\}/);
  assert.match(page, /checkZipUpload\(filesData\.spec, slot, file\)/, 'a file that is too big is refused before it is sent');
  assert.doesNotMatch(page, /define:vars/);
  assert.doesNotMatch(page, /localStorage/, 'nothing is kept only in this browser by the page itself');
  // Every tick and every answer on the page comes from the data file.
  assert.match(page, /data-id=\{st\.id\}/);
  assert.match(page, /data-field=\{note\.id\}/);
  assert.match(page, /<CalField field=\{f\} value=\{val\(f\.id\)\} \/>/);
  assert.match(read('../src/components/CalBlocks.astro'), /data-id=\{ticks\?\.\[i\]\}/);
  assert.match(read('../src/components/CalField.astro'), /data-field=\{f\.id\}/);

  // No unchecked fetch anywhere on the saving path.
  for (const f of ['../src/pages/gear/rc505/calibration.astro', '../src/lib/form-values-client.ts']) {
    const src = read(f);
    assert.match(src, /postSave/, f);
    assert.doesNotMatch(src, /\bfetch\(/, `${f} has no unchecked fetch`);
    assert.doesNotMatch(src, /res\.redirected/, f);
  }
  const client = read('../src/lib/form-values-client.ts');
  assert.match(client, /'\/api\/form-values'/);
  assert.match(client, /Kept on this device/);
  assert.match(client, /store\.set\(pendingValuesKey\(form\), JSON\.stringify\(pending\)\)/, 'unsent answers survive a reload');
  assert.doesNotMatch(client, /removeItem/);

  // Printable: a print button, and print rules that drop the site chrome.
  assert.match(page, /id="print"/);
  assert.match(page, /window\.print\(\)/);
  assert.match(read('../src/styles/rig.css'), /@media print \{[\s\S]*\.top, \.tabbar, \.no-print/);
  assert.match(read('../src/styles/calibration.css'), /@media print/);
});

test('the page is linked from the RC-505 gear page, the looper guide, /backups and the home page; /calibration is the short address', () => {
  assert.ok(readPage('gear/[id].astro').includes(`g.id === 'rc505' && <a class="btn" style="flex:none" href="${CAL_PAGE}">`));
  assert.ok(readPage('learn/looper.astro').includes(`href="${CAL_PAGE}"`));
  assert.ok(readPage('backups.astro').includes(`href="${CAL_PAGE}"`));
  const home = readPage('index.astro');
  // Since Nov 15 2026 the Now line leads to /gear/rc505/memories; the calibration pass stays linked for section 12.
  assert.match(home, /<a href=\{CAL_PAGE\}>calibration pass<\/a>/);
  assert.match(readPage('calibration.astro'), /Astro\.redirect\(CAL_PAGE, 302\)/);
  for (const href of [CAL_PAGE, '/calibration', '/gear/rc505', '/learn/looper', '/backups#rc505', `${CAL_PAGE}#sec-12`, `${CAL_PAGE}#cal-07`]) checkLink(href, 'calibration');
  const page = readPage('gear/rc505/calibration.astro');
  for (const m of page.matchAll(/href="(\/[^"{]*)"/g)) checkLink(m[1], 'calibration page');
});

test('npm run rc505:cal reads production without changing anything', () => {
  assert.equal(JSON.parse(read('../package.json')).scripts['rc505:cal'], 'node --experimental-strip-types scripts/rc505-cal.ts');
  const script = read('../scripts/rc505-cal.ts');
  for (const table of ['rig_checks', 'rig_form_values', 'rig_form_files']) assert.match(script, new RegExp(`FROM ${table} WHERE`));
  assert.match(script, /--download/);
  assert.match(script, /'r2', 'object', 'get'/);
  const code = script.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  assert.doesNotMatch(code, /\b(INSERT|UPDATE|DELETE|DROP|ALTER)\b/, 'SELECT only');
  assert.doesNotMatch(code, /'object', '(put|delete)'|db\.exec\(/, 'no writes to R2 or D1');
  assert.deepEqual((code.match(/\b(?:FROM)\s+rig_\w+/g) ?? []).sort(), ['FROM rig_checks', 'FROM rig_form_files', 'FROM rig_form_values']);
});
