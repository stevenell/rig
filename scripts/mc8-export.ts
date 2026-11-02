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
import { ALL_BANKS_FILE, EXPORT_BANKS, MANUAL_SETTINGS, bankFile, exportFileName, hashMatches, mergeIntoBackup } from '../src/lib/mc8-export.ts';
import { parseBackup, usbPassThrough } from '../src/lib/mc8.ts';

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
  const text = JSON.stringify(merged);
  const back = parseBackup(text);
  if (!hashMatches(JSON.parse(text)) || back.banks.length !== template.data.bankArray.length) throw new Error('self-check failed for the all-banks file');
  const path = join(out, ALL_BANKS_FILE);
  writeFileSync(path, text);
  console.log(`all banks (template ${templatePath}, banks ${EXPORT_BANKS.map((b) => b.index + 1).join(', ')} replaced) → ${path}`);
  const thru = usbPassThrough(template);
  if (thru.found) {
    const on = Object.entries(thru.to).filter(([, v]) => v).map(([k]) => k);
    console.log(`laptop pass-through kept from the template: USB Device → ${on.length ? on.join(', ') : 'nothing'}; USB Virtual MIDI Ports ${thru.virtualPorts ?? '?'} (see /editors)`);
  }
}

console.log('\nNot in these files — set by hand in Controller Settings:');
for (const s of MANUAL_SETTINGS) console.log(`  - ${s}`);
console.log(`\nRestore at https://editor.morningstar.io/mcgen2 (desktop editor, not /mcgen2-mobile): Controller Backup → Restore your data → Choose backup file → ${ALL_BANKS_FILE} → Ready to upload. Single-bank alternative: select the bank first, then restore its file the same way (Proceed with Upload on the "Backup Data Changed" warning).`);
