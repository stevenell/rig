import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BACKUPS, RESTORE, backupById, backupHref } from '../src/data/backups.ts';
import { BANKS, RC505_SEL, onPress } from '../src/data/mc8.ts';
import { calHtml } from '../src/data/rc505-calibration.ts';
import {
  MEM_BACKUP_ID,
  MEM_FIELDS,
  MEM_FILE_NAMES,
  MEM_FORM,
  MEM_LIST,
  MEM_MC8_ROWS,
  MEM_MEMORIES,
  MEM_PAGE,
  MEM_SECTIONS,
  MEM_STEPS,
  MEM_TICK_IDS,
  MEM_UPLOAD,
  MEM_ZIP,
  memNoteField,
  memStrings,
} from '../src/data/rc505-memories.ts';
import { CHECK_LISTS, LEGACY_KEYS, isCheckItem, isCheckList } from '../src/lib/checks.ts';
import { uploadKey } from '../src/lib/form-files.ts';
import { fieldSpec, formSpec } from '../src/lib/form-specs.ts';
import { isFieldId, isFormId } from '../src/lib/form-values.ts';
import { memProblems, memReport, memUnanswered } from '../src/lib/rc505-mem-report.ts';
import { checkLink, readPage } from './learn-links.ts';

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const fixture = JSON.parse(read('./fixtures/rc505-memories-zip-2026-11-15.json')) as {
  zip: string;
  bytes: number;
  sha256: string;
  files: { path: string; bytes: number; sha256: string; count: string; memory: number; name: string }[];
};

// ───────────── ids ─────────────

test('tick ids are pinned: mem-01 … mem-22, unique, valid rig_checks ids in their own list', () => {
  assert.deepEqual(MEM_TICK_IDS, Array.from({ length: 22 }, (_, i) => `mem-${String(i + 1).padStart(2, '0')}`));
  assert.deepEqual(MEM_STEPS.map((s) => s.n), Array.from({ length: 22 }, (_, i) => i + 1));
  assert.equal(new Set(MEM_TICK_IDS).size, MEM_TICK_IDS.length);
  for (const id of MEM_TICK_IDS) assert.ok(isCheckItem(id), id);
  assert.equal(MEM_LIST, 'rc505-mem');
  assert.ok(isCheckList(MEM_LIST));
  assert.ok((CHECK_LISTS as readonly string[]).includes(MEM_LIST));
  assert.equal(LEGACY_KEYS['rc505-mem'], 'rig:rc505-mem-done');
});

test('section ids are pinned and unique; labels B–G and J (A, H and I are the page’s own blocks)', () => {
  assert.deepEqual(
    MEM_SECTIONS.map((s) => [s.id, s.label]),
    [
      ['sec-before', 'B'],
      ['sec-backup', 'C'],
      ['sec-copy', 'D'],
      ['sec-restart', 'E'],
      ['sec-prefs', 'F'],
      ['sec-verify', 'G'],
      ['sec-open', 'J'],
    ],
  );
  const page = readPage('gear/rc505/memories.astro');
  for (const id of ['sec-what', 'sec-mc8', 'sec-rollback']) assert.ok(page.includes(`id="${id}"`), id);
});

test('field ids are pinned, unique and valid; the form spec lists exactly them', () => {
  const ids = MEM_FIELDS.map((f) => f.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.ok(isFieldId(id), id);
  const answers = ids.filter((id) => !id.startsWith('note-'));
  assert.deepEqual(answers, [
    'm01-written',
    'folder-preload',
    'm08-prefs',
    'm09-names',
    'm10-assign8',
    'm11-trk3',
    'm12-tfx',
    'm13-ifx',
    'm14-sound',
    'm15-sound',
    'm16-sound',
    'm17-sound',
    'm18-sound',
    'm-beat-repeat-length',
    'm19-elevel',
    'm20-voice',
    'm20-voice-other',
    'm21-phones-monitor',
    'm22-trk2',
    'notes-general',
  ]);
  assert.deepEqual(
    ids.filter((id) => id.startsWith('note-')),
    MEM_TICK_IDS.map((id) => id.replace('mem-', 'note-')),
  );
  for (const st of MEM_STEPS) assert.equal(memNoteField(st).id, st.id.replace('mem-', 'note-'));

  assert.ok(isFormId(MEM_FORM));
  const spec = formSpec(MEM_FORM)!;
  assert.deepEqual(Object.keys(spec.fields), ids);
  for (const f of MEM_FIELDS) assert.deepEqual(spec.fields[f.id], fieldSpec(f), f.id);
  assert.deepEqual(spec.fields['m14-sound'], { kind: 'choice', options: ['works', 'not-as-expected'] });
  assert.deepEqual(spec.files, { prefix: 'rc505-memories/', slots: ['pre-load'], maxBytes: 50 * 1024 * 1024, expects: 'rc505-data' });
  assert.equal(spec.files!.prefix, MEM_UPLOAD.prefix);
  assert.equal(
    uploadKey(spec.files!, 'pre-load', '0123abcd00004000', new Date('2026-11-16T19:30:05Z')),
    'rc505-memories/20261116T193005Z_pre-load_0123abcd.zip',
  );
  assert.throws(() => uploadKey(spec.files!, 'calibration', '0123abcd00004000', new Date()));
});

test('every screen check and sound check has its answer; the open points in J are all asked', () => {
  const fieldsOf = (id: string) => MEM_STEPS.find((s) => s.id === id)!.fields?.map((f) => f.id) ?? [];
  assert.deepEqual(fieldsOf('mem-10'), ['m10-assign8']);
  for (const n of [14, 15, 16, 17, 18]) assert.deepEqual(fieldsOf(`mem-${n}`), [`m${n}-sound`]);
  const open = MEM_SECTIONS.find((s) => s.id === 'sec-open')!;
  assert.deepEqual(open.fields?.map((f) => f.id), ['m-beat-repeat-length']);
  assert.equal(MEM_STEPS.filter((s) => s.upload).map((s) => s.upload).join(), 'pre-load');
  assert.equal(MEM_STEPS.filter((s) => s.download).length, 1);
  assert.equal(MEM_STEPS.filter((s) => s.fileList).length, 1);
});

// ───────────── the ZIP ─────────────

test('the file list matches the ZIP read back from disk, the manifest entry and the backup route', () => {
  assert.deepEqual(MEM_FILE_NAMES, ['002', '003', '004', '005', '006'].flatMap((n) => [`MEMORY${n}A.RC0`, `MEMORY${n}B.RC0`]));
  assert.equal(fixture.zip, MEM_ZIP.file);
  assert.equal(fixture.bytes, MEM_ZIP.bytes);
  assert.equal(fixture.sha256, MEM_ZIP.sha256);
  assert.deepEqual(
    fixture.files.map((f) => f.path),
    MEM_FILE_NAMES.map((n) => `${MEM_ZIP.folder}${n}`),
    'exactly ten entries, all under ROLAND/DATA/, no SYSTEM files',
  );
  assert.deepEqual(
    fixture.files.map((f) => ({ file: f.path.slice(MEM_ZIP.folder.length), bytes: f.bytes, sha256: f.sha256, count: f.count })),
    MEM_ZIP.files,
  );
  // A loses to B by one, and both are far above the unit's own counts (0001/0002 in the backup).
  for (let i = 0; i < MEM_ZIP.files.length; i += 2) {
    assert.equal(MEM_ZIP.files[i].count, '0020');
    assert.equal(MEM_ZIP.files[i + 1].count, '0021');
  }

  const b = backupById(MEM_BACKUP_ID)!;
  assert.ok(b, 'listed in docs/backups/manifest.json');
  assert.equal(BACKUPS.filter((x) => x.id === MEM_BACKUP_ID).length, 1);
  assert.equal(b.file, MEM_ZIP.file);
  assert.equal(b.bytes, MEM_ZIP.bytes);
  assert.equal(b.sha256, MEM_ZIP.sha256);
  assert.equal(b.device, 'rc505');
  assert.equal(b.restore, 'rc505-memories');
  assert.equal(b.key, `backups/rc505/${MEM_ZIP.file}`);
  assert.ok(RESTORE['rc505-memories'].steps.some((s) => s.includes(MEM_PAGE)));
  assert.equal(backupHref(b), `/api/backups/${MEM_BACKUP_ID}`);
});

// ───────────── content ─────────────

test('the memories table: slots 02–06 with the names the files carry', () => {
  assert.deepEqual(
    MEM_MEMORIES.map((m) => [m.slot, m.name]),
    [
      [2, 'TEMPLATE'],
      [3, 'GUITAR LOOP'],
      [4, 'BAND LAYER'],
      [5, 'KARAOKE'],
      [6, 'PRACTICE'],
    ],
  );
  assert.deepEqual(
    fixture.files.map((f) => [f.memory, f.name]),
    MEM_MEMORIES.flatMap((m) => [[m.slot, m.name], [m.slot, m.name]]),
    'the names written into the files',
  );
  const names = MEM_STEPS.find((s) => s.id === 'mem-09')!.body.join(' ');
  for (const m of MEM_MEMORIES) assert.ok(names.includes(`0${m.slot} ${m.name}`), m.name);
});

test('the bank 2 table agrees with the MC8 plan: each label is that button today, each CC is what it sends', () => {
  const bank = BANKS.find((b) => b.n === 2)!;
  assert.deepEqual(
    MEM_MC8_ROWS.map((r) => r.key),
    ['H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'Q', 'R', 'S', 'T', 'U', 'V'],
  );
  for (const r of MEM_MC8_ROWS) {
    const p = bank.presets.find((x) => x.key === r.key)!;
    assert.ok(p, r.key);
    assert.equal(p.name, r.label, r.key);
    assert.equal(p.msgs.find((m) => m.device === 'rc505' && onPress(m))?.n, r.cc, r.key);
  }
  assert.match(MEM_MC8_ROWS.find((r) => r.key === 'I')!.now, /CLEAR/);
  // The picks send CC 8 with the values in RC505_SEL, track 1 first.
  for (const [i, k] of ['Q', 'R', 'S', 'T', 'U'].entries()) {
    const m = bank.presets.find((x) => x.key === k)!.msgs.find((x) => x.device === 'rc505')!;
    assert.deepEqual([m.action, m.n, m.v], ['Press', 8, RC505_SEL[i]], k);
  }
  assert.deepEqual(RC505_SEL, [127, 90, 64, 37, 0]);
});

test('the decisions are on the page: memory 01 untouched, PREFERENCEs stay MEMORY, SYSTEM files not copied', () => {
  const all = memStrings().join('\n');
  assert.match(all, /Memory \*\*01\*\* and memories \*\*07–99\*\* are not touched/);
  assert.match(all, /MC8 plan v12/);
  assert.match(all, /No SYSTEM files/);
  assert.match(all, /Replace the files in the destination/);
  assert.match(all, /MAIN = \*\*MEMORY\*\*, PHONES = \*\*MEMORY\*\*, RHYTHM = \*\*MEMORY\*\*/);
  assert.match(all, /100 instead of 192/);
  assert.doesNotMatch(all, /[A-Z]:\\/, 'no fixed drive letters');
  for (const s of memStrings()) assert.doesNotMatch(calHtml(s).replace(/<\/?(strong|code)>/g, ''), /[<>]/, s.slice(0, 50));
});

// ───────────── wiring ─────────────

test('the page uses the calibration page’s components and saves through the shared routes', () => {
  const page = readPage('gear/rc505/memories.astro');
  assert.match(page, /<ChecksData list="rc505-mem"/);
  assert.match(page, /connectChecks\('rc505-mem'/);
  assert.match(page, /connectFormValues\(/);
  assert.match(page, /loadChecks\(env\.DB, MEM_LIST\)/);
  assert.match(page, /loadFormValues\(env\.DB, MEM_FORM\)/);
  assert.match(page, /loadFormFiles\(env\.DB, MEM_FORM\)/);
  assert.match(page, /'\/api\/form-files'/);
  assert.match(page, /backupHref\(zip\)/);
  assert.match(page, /<CalField /);
  assert.match(page, /<CalBlocks /);
  assert.match(page, /id="form-values-data"/);
  assert.match(page, /id="form-files-data"/);
});

test('the page is linked from the calibration page, the RC-505 gear page, /backups and the home Now line', () => {
  assert.ok(readPage('gear/rc505/calibration.astro').includes(`href="${MEM_PAGE}"`));
  assert.ok(readPage('gear/[id].astro').includes(`g.id === 'rc505' && <a class="btn" style="flex:none" href="${MEM_PAGE}">`));
  assert.ok(readPage('backups.astro').includes(`href="${MEM_PAGE}"`));
  const home = readPage('index.astro');
  assert.match(home, /<a href=\{MEM_PAGE\}><strong>Now: load RC-505 memories 02–06 →<\/strong><\/a>/);
  assert.match(home, /loadChecks\(env\.DB, MEM_LIST\)/);
  for (const href of [MEM_PAGE, `${MEM_PAGE}#sec-verify`, `${MEM_PAGE}#mem-06`, `/backups#${MEM_BACKUP_ID}`]) checkLink(href, 'memories');
  const page = readPage('gear/rc505/memories.astro');
  for (const m of page.matchAll(/href="(\/[^"{]*)"/g)) checkLink(m[1], 'memories page');
});

test('npm run rc505:mem reads production without changing anything', () => {
  assert.equal(JSON.parse(read('../package.json')).scripts['rc505:mem'], 'node --experimental-strip-types scripts/rc505-mem.ts');
  const script = read('../scripts/rc505-mem.ts');
  for (const table of ['rig_checks', 'rig_form_values', 'rig_form_files']) assert.match(script, new RegExp(`FROM ${table} WHERE`));
  assert.match(script, /--download/);
  const code = script.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  assert.doesNotMatch(code, /\b(INSERT|UPDATE|DELETE|DROP|ALTER)\b/, 'SELECT only');
  assert.doesNotMatch(code, /'object', '(put|delete)'|db\.exec\(/, 'no writes to R2 or D1');
  assert.deepEqual((code.match(/\bFROM\s+rig_\w+/g) ?? []).sort(), ['FROM rig_checks', 'FROM rig_form_files', 'FROM rig_form_values']);
});

test('the report shows ticks, answers, notes, problems and what is still open', () => {
  const values = { 'm09-names': 'yes', 'm14-sound': 'works', 'm15-sound': 'not-as-expected', 'note-15': 'stayed red', 'm19-elevel': '64', 'notes-general': 'ok' };
  const text = memReport({ checks: { 'mem-01': true, 'mem-09': true }, values, files: [] });
  assert.match(text, /^RC-505 memories 02–06: 2 \/ 22 steps ticked/);
  assert.match(text, /pre-load: nothing uploaded \(optional\)/);
  assert.match(text, /\[x\]  9  Memories 02–06 show their names\n {8}All five names as listed\? = Yes \[yes\]/);
  assert.match(text, /Sound check = Not as expected \[not-as-expected\]\n {8}note: stayed red/);
  assert.match(text, /E\.LEVEL shows = 64/);
  assert.match(text, /General notes\n  ok\n$/);
  assert.deepEqual(memProblems(values), ['m15-sound']);
  assert.deepEqual(memProblems({ 'm10-assign8': 'no', 'm20-voice': 'no' }), ['m10-assign8']);
  const open = memUnanswered(values);
  assert.ok(!open.includes('m09-names') && open.includes('m10-assign8') && open.includes('m22-trk2'));
});
