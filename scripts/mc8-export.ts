/**
 * npm run mc8:export [-- --out <dir>] [-- --template <All Banks backup.json>]
 *
 * Writes one Morningstar bank file per planned bank (restore each into the
 * matching bank via Controller Backup). With --template, also writes a full
 * controller file built from that real backup, with only the planned banks
 * replaced.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { EXPORT_BANKS, MANUAL_SETTINGS, bankFile, exportFileName, hashMatches, mergeIntoBackup } from '../src/lib/mc8-export.ts';
import { parseBackup } from '../src/lib/mc8.ts';

const args = process.argv.slice(2);
const opt = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

const out = resolve(opt('--out') ?? 'exports/mc8');
mkdirSync(out, { recursive: true });
const date = new Date();

for (const b of EXPORT_BANKS) {
  const file = bankFile(b, date);
  const text = JSON.stringify(file, null, 2);
  const back = parseBackup(text);
  if (!hashMatches(JSON.parse(text)) || back.banks[0]?.index !== b.index) throw new Error(`self-check failed for ${b.name}`);
  const path = join(out, exportFileName(b));
  writeFileSync(path, text + '\n');
  const used = back.banks[0].presets.filter((p) => p.messages.length).length;
  console.log(`bank ${String(b.index + 1).padStart(2)} ${b.name.padEnd(14)} ${used} presets with messages → ${path}`);
}

const templatePath = opt('--template');
if (templatePath) {
  const template = JSON.parse(readFileSync(resolve(templatePath), 'utf8'));
  if (!hashMatches(template)) console.warn('warning: the template hash does not match its data (was it edited by hand?)');
  const merged = mergeIntoBackup(template, date);
  const path = join(out, 'MC8_Full_Backup_with_plan.json');
  writeFileSync(path, JSON.stringify(merged));
  console.log(`full backup (template ${templatePath}, banks ${EXPORT_BANKS.map((b) => b.index + 1).join(', ')} replaced) → ${path}`);
}

console.log('\nNot in these files — set by hand in Controller Settings:');
for (const s of MANUAL_SETTINGS) console.log(`  - ${s}`);
console.log('\nRestore: back up All Banks first. Then for each file: select that bank, Controller Backup → Restore your data → Choose backup file → Proceed with Upload → Ready to upload. (Controller Backup tab needs a browser window wider than 844 px.)');
