/**
 * npm run kernom:export [-- --install] [-- --flat] [-- --force] [-- --library <dir>] [-- --out <dir>]
 *
 * Writes a Kernom Preset Studio file for every Ridge/Moho slot the MC8 plan
 * recalls into exports/kernom/<pedal>/Rig Plan/, and backs up the app's
 * MyPresets files into exports/kernom/<pedal>/MyPresets/.
 *
 * --install  also writes them into the app library (Presets/<Pedal>/MyPresets/Rig Plan/),
 *            after copying the whole library to recovery/kernom-preset-studio-<timestamp>/.
 * --flat     install straight into MyPresets/ instead (if the app ignores the subfolder).
 * --force    in the library, update our own files that differ (they may have been edited in the app).
 *
 * Only adds files or changes files tagged "rig-plan"; never deletes anything.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { APP_FOLDER, KERNOM_PEDALS, LIBRARY_DIR, RIG_FOLDER, decideWrite, fileText, isOwn, rigPresets, type RigPreset } from '../src/data/kernom.ts';

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const opt = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

const out = resolve(opt('--out') ?? 'exports/kernom');
const library = resolve(opt('--library') ?? join(homedir(), LIBRARY_DIR));
const install = flag('--install');
const flat = flag('--flat');
const force = flag('--force');
const presets = rigPresets();

const read = (p: string) => (existsSync(p) ? readFileSync(p, 'utf8') : null);
const jsonFiles = (dir: string) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.json')) : []);

function writeAll(dir: string, list: RigPreset[], opts: { force: boolean; positionFrom?: number }) {
  mkdirSync(dir, { recursive: true });
  const names = new Set<string>();
  for (const [i, r] of list.entries()) {
    const file = opts.positionFrom === undefined ? r.file : { ...r.file, position: opts.positionFrom + i };
    const text = fileText(file);
    const path = join(dir, r.fileName);
    names.add(r.fileName);
    const d = decideWrite(read(path), text, opts);
    if (d === 'create' || d === 'update') writeFileSync(path, text);
    const note = { create: 'new', update: 'updated', unchanged: 'unchanged', 'skip-foreign': 'SKIPPED: a file of that name exists and is not ours', 'skip-changed': 'SKIPPED: differs (edited in the app?); --force to replace' }[d];
    console.log(`  ${r.title.padEnd(26)} ${note}`);
  }
  for (const f of jsonFiles(dir)) if (!names.has(f) && isOwn(readFileSync(join(dir, f), 'utf8'))) console.log(`  ${f}: ours but no longer in the plan (left in place)`);
}

console.log(`Kernom presets from the rig plan: ${presets.length}`);
for (const p of KERNOM_PEDALS) {
  const list = presets.filter((r) => r.pedal === p);
  if (!list.length) continue;
  const dir = join(out, p, RIG_FOLDER);
  console.log(`\n${APP_FOLDER[p]} → ${dir}`);
  writeAll(dir, list, { force: true });
}

if (existsSync(library)) {
  console.log(`\nBacking up MyPresets from ${library}`);
  for (const p of KERNOM_PEDALS) {
    const src = join(library, 'Presets', APP_FOLDER[p], 'MyPresets');
    const dest = join(out, p, 'MyPresets');
    for (const f of jsonFiles(src)) {
      const text = readFileSync(join(src, f), 'utf8');
      if (isOwn(text)) continue;
      if (read(join(dest, f)) === text) continue;
      mkdirSync(dest, { recursive: true });
      writeFileSync(join(dest, f), text);
      console.log(`  ${APP_FOLDER[p]}/MyPresets/${f} → ${dest}`);
    }
  }
} else {
  console.log(`\nNo Preset Studio library at ${library}: MyPresets backup skipped.`);
}

if (install) {
  if (!existsSync(join(library, 'Presets'))) throw new Error(`no Preset Studio library at ${library}`);
  const targets = KERNOM_PEDALS.map((p) => {
    const list = presets.filter((r) => r.pedal === p);
    const myPresets = join(library, 'Presets', APP_FOLDER[p], 'MyPresets');
    let positionFrom: number | undefined;
    if (flat) {
      const theirs = jsonFiles(myPresets).map((f) => readFileSync(join(myPresets, f), 'utf8')).filter((t) => !isOwn(t));
      positionFrom = Math.max(-1, ...theirs.map((t) => Number(JSON.parse(t).position) || 0)) + 1;
    }
    return { p, list, dir: flat ? myPresets : join(myPresets, RIG_FOLDER), positionFrom };
  }).filter((t) => t.list.length);
  const pending = targets.some((t) =>
    t.list.some((r, i) => {
      const file = t.positionFrom === undefined ? r.file : { ...r.file, position: t.positionFrom + i };
      return ['create', 'update'].includes(decideWrite(read(join(t.dir, r.fileName)), fileText(file), { force }));
    }),
  );
  if (pending) {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const snapshot = resolve('recovery', `kernom-preset-studio-${stamp}`);
    cpSync(library, snapshot, { recursive: true, errorOnExist: true });
    console.log(`\nLibrary copied to ${snapshot}`);
  } else {
    console.log('\nLibrary already up to date: no snapshot needed.');
  }
  for (const t of targets) {
    console.log(`\n${APP_FOLDER[t.p]} → ${t.dir}`);
    writeAll(t.dir, t.list, { force, positionFrom: t.positionFrom });
  }
  console.log(`\nRestart Kernom Preset Studio to see the "${flat ? 'RIG …' : RIG_FOLDER}" presets under My Presets.`);
}
