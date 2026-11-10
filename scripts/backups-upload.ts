/**
 * Upload a device backup to R2 and list it on /backups.
 *
 *   npm run backups:upload -- <file or folder> --device mc8 --what "..." [options]
 *
 * Options:
 *   --device <id>     mc8 | rc505 | kernom (R2 key backups/<device>/<file>)
 *   --what <text>     one line: what the file is
 *   --restore <id>    restore steps on /backups (see RESTORE in src/data/backups.ts);
 *                     default mc8-all-banks / rc505-full / kernom-presets by device
 *   --date <date>     when the backup was taken, YYYY-MM-DD (default: file date)
 *   --name <text>     display name (default: file name)
 *   --as <file>       stored file name (default: the file's name; folders: <folder>.zip)
 *   --id <id>         manifest id (default: <device>-<file name without extension>)
 *   --dry-run         zip and hash, print the entry, upload and write nothing
 *
 * A folder is zipped first (Windows tar.exe, `zip` elsewhere). The original is
 * only read. Uploading the same id again replaces the file and its entry.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { RESTORE, type BackupEntry, type RestoreId } from '../src/data/backups.ts';

const BUCKET = 'dustandstars-rig';
const MANIFEST = join(import.meta.dirname, '..', 'docs', 'backups', 'manifest.json');
const DEFAULT_RESTORE: Record<string, RestoreId> = { mc8: 'mc8-all-banks', rc505: 'rc505-full', kernom: 'kernom-presets' };
const TYPES: Record<string, string> = { '.json': 'application/json', '.zip': 'application/zip', '.txt': 'text/plain; charset=utf-8' };

const args = process.argv.slice(2);
const opt = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const flags = new Set(['--device', '--what', '--restore', '--date', '--name', '--as', '--id']);
const positional = args.filter((a, i) => !a.startsWith('--') && !flags.has(args[i - 1]));
const src = positional[0] && resolve(positional[0]);
const device = opt('--device');
const what = opt('--what');
if (!src || !device || !what) {
  console.error('usage: npm run backups:upload -- <file or folder> --device <mc8|rc505|kernom> --what "<what it is>" [--restore id] [--date YYYY-MM-DD] [--name ..] [--as file] [--id ..] [--dry-run]');
  process.exit(1);
}
if (!/^[a-z0-9-]+$/.test(device)) throw new Error(`--device "${device}": lower-case letters, digits and - only`);
const restore = (opt('--restore') ?? DEFAULT_RESTORE[device]) as RestoreId;
if (!restore || !(restore in RESTORE)) throw new Error(`--restore "${restore}" is not one of ${Object.keys(RESTORE).join(', ')}`);

const win = process.platform === 'win32';
const srcStat = statSync(src);
let file = src;
if (srcStat.isDirectory()) {
  const zip = join(mkdtempSync(join(tmpdir(), 'rig-backup-')), opt('--as') ?? `${basename(src)}.zip`);
  if (win) execFileSync('tar.exe', ['-a', '-c', '-f', zip, '-C', dirname(src), basename(src)], { stdio: 'inherit' });
  else execFileSync('zip', ['-r', '-q', zip, basename(src)], { cwd: dirname(src), stdio: 'inherit' });
  file = zip;
}
const name = opt('--as') ?? basename(file);
if (!/^[\w .()+-]+$/.test(name)) throw new Error(`file name "${name}": letters, digits, space and . _ - ( ) + only`);

const sha256 = await new Promise<string>((ok, fail) => {
  const h = createHash('sha256');
  createReadStream(file).on('data', (c) => h.update(c)).on('end', () => ok(h.digest('hex'))).on('error', fail);
});
const bytes = statSync(file).size;
const ext = extname(name).toLowerCase();
const entry: BackupEntry = {
  id: opt('--id') ?? `${device}-${basename(name, extname(name)).toLowerCase().replace(new RegExp(`^${device}[^a-z0-9]*`), '')}`.replace(/[^a-z0-9]+/g, '-').replace(/-+$/, ''),
  device,
  name: opt('--name') ?? name,
  file: name,
  key: `backups/${device}/${name}`,
  date: opt('--date') ?? srcStat.mtime.toISOString().slice(0, 10),
  what,
  restore,
  bytes,
  sha256,
  uploaded: new Date().toISOString(),
};
if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) throw new Error(`--date "${entry.date}" is not YYYY-MM-DD`);

console.log(`${entry.id}: ${entry.key} (${(bytes / 1048576).toFixed(1)} MB, sha256 ${sha256.slice(0, 12)}…)`);
if (args.includes('--dry-run')) {
  console.log(JSON.stringify(entry, null, 2));
  process.exit(0);
}

const put = ['wrangler', 'r2', 'object', 'put', `${BUCKET}/${entry.key}`, '--file', file, '--content-type', TYPES[ext] ?? 'application/octet-stream', '--remote'];
// npx.cmd needs a shell on Windows, which splits unquoted args at spaces and semicolons
execFileSync(win ? 'npx.cmd' : 'npx', win ? put.map((a) => `"${a}"`) : put, { stdio: ['ignore', 'ignore', 'inherit'], shell: win });

const m: { storage: string; entries: BackupEntry[] } = JSON.parse(readFileSync(MANIFEST, 'utf8'));
m.entries = [...m.entries.filter((e) => e.id !== entry.id), entry].sort(
  (a, b) => a.device.localeCompare(b.device) || b.date.localeCompare(a.date) || a.name.localeCompare(b.name),
);
writeFileSync(MANIFEST, JSON.stringify(m, null, 2) + '\n');
console.log(`uploaded; ${MANIFEST} has ${m.entries.length} entries. Commit it and deploy to list the file on /backups.`);
