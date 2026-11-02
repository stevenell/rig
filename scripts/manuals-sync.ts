/**
 * Manuals library maintenance.
 *
 *   npm run manuals:sync            merge any docs/manuals/_parts/*.json fragments into
 *                                   manifest.json, re-measuring file sizes from disk
 *   npm run manuals:sync -- --upload   also upload every file to R2 (manuals/<file>)
 *
 * PDFs stay out of git (see .gitignore); R2 is the store the site serves from.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', 'docs', 'manuals');
const BUCKET = 'dustandstars-rig';
const upload = process.argv.includes('--upload');

interface Entry {
  device: string;
  title: string;
  kind: string;
  file?: string | null;
  sourceUrl?: string;
  retrieved?: string;
  version?: string | null;
  bytes?: number | null;
  reason?: string;
}

const manifestPath = join(ROOT, 'manifest.json');
const current: { entries: Entry[] } = JSON.parse(readFileSync(manifestPath, 'utf8'));
const partsDir = join(ROOT, '_parts');
const parts: Entry[] = existsSync(partsDir)
  ? readdirSync(partsDir)
      .filter((f) => f.endsWith('.json'))
      .flatMap((f) => JSON.parse(readFileSync(join(partsDir, f), 'utf8')) as Entry[])
  : [];

const byKey = new Map<string, Entry>();
const keyOf = (e: Entry) => (e.file ? `f:${e.file}` : `u:${e.device}:${e.kind}:${e.sourceUrl ?? e.title}`);
for (const e of [...current.entries, ...parts]) byKey.set(keyOf(e), { ...byKey.get(keyOf(e)), ...e });

const entries = [...byKey.values()]
  .map((e) => {
    if (!e.file) return { ...e, file: null, bytes: null };
    const p = join(ROOT, e.file);
    if (!existsSync(p)) {
      if (upload) throw new Error(`not on disk, cannot upload: ${e.file}`);
      console.warn(`not on disk (kept as listed): ${e.file}`);
      return e;
    }
    return { ...e, bytes: statSync(p).size };
  })
  .sort((a, b) => a.device.localeCompare(b.device) || (a.kind === 'missing' ? 1 : 0) - (b.kind === 'missing' ? 1 : 0));

const total = entries.reduce((s, e) => s + (e.bytes ?? 0), 0);
writeFileSync(
  manifestPath,
  JSON.stringify({ generated: new Date().toISOString().slice(0, 10), storage: `r2://${BUCKET}/manuals/`, totalBytes: total, entries }, null, 2) + '\n',
);
console.log(`${entries.length} entries, ${entries.filter((e) => e.file).length} files, ${(total / 1048576).toFixed(1)} MB`);

if (upload) {
  const TYPES: Record<string, string> = { pdf: 'application/pdf', html: 'text/html; charset=utf-8', txt: 'text/plain; charset=utf-8' };
  const win = process.platform === 'win32';
  for (const e of entries.filter((x) => x.file)) {
    const ext = e.file!.split('.').pop()!.toLowerCase();
    const args = ['wrangler', 'r2', 'object', 'put', `${BUCKET}/manuals/${e.file}`, '--file', join(ROOT, e.file!), '--content-type', TYPES[ext] ?? 'application/octet-stream', '--remote'];
    // npx.cmd needs a shell on Windows, which splits unquoted args at spaces and semicolons
    execFileSync(win ? 'npx.cmd' : 'npx', win ? args.map((a) => `"${a}"`) : args, {
      stdio: ['ignore', 'ignore', 'inherit'],
      shell: win,
    });
    console.log(`uploaded manuals/${e.file}`);
  }
}
