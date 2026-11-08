/**
 * npm run lessons:import -- <lesson.json> [more.json …] [--id <queue id>] [--dry-run] [--local]
 * npm run lessons:import -- --schema        (print the lesson JSON Schema)
 *
 * Validates researched lesson JSON (docs/song-lesson.schema.json + rig rules)
 * and upserts it into rig_song_lessons on production D1. A lesson matches an
 * existing queue row by Spotify track id, then by artist + title; use --id
 * when the researched title differs from what was typed into the queue.
 * Queued rows become "researched"; learning / can play are left alone.
 */
import { readFileSync } from 'node:fs';
import { LESSON_JSON_SCHEMA } from '../src/lib/song-lessons.ts';
import { runImport } from '../src/lib/song-lessons-import.ts';
import { d1 } from './d1.ts';

const args = process.argv.slice(2);
if (args.includes('--schema')) {
  console.log(JSON.stringify(LESSON_JSON_SCHEMA, null, 2));
  process.exit(0);
}
const idAt = args.indexOf('--id');
const id = idAt >= 0 ? args[idAt + 1] : undefined;
const paths = args.filter((a, i) => !a.startsWith('--') && !(idAt >= 0 && i === idAt + 1));
if (!paths.length) {
  console.error('usage: npm run lessons:import -- <lesson.json> [--id <queue id>] [--dry-run] [--local]');
  process.exit(2);
}

const dryRun = args.includes('--dry-run');
const res = await runImport(
  paths.map((p) => ({ name: p, text: readFileSync(p, 'utf8') })),
  d1(args.includes('--local')),
  { id, dryRun },
);
if (!res.ok) {
  console.error('Not imported:');
  for (const e of res.errors) console.error(`  - ${e}`);
  process.exit(1);
}
for (const op of res.ops) {
  const how = op.kind === 'insert' ? 'new row' : `updated (matched by ${op.matchedBy})`;
  console.log(`${dryRun ? '[dry run] ' : ''}${op.artist} — ${op.title}: ${how}, status ${op.status}  → https://rig.dustandstars.space/learn/songs/${op.id}`);
}
