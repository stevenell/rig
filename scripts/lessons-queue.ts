/**
 * npm run lessons:queue [-- --all] [-- --limit 20] [-- --json] [-- --local]
 *
 * Lists songs waiting for research from production D1 (rig_song_lessons):
 * first the picked ones (added by hand, or chosen with "suggest next 10"),
 * then, if none are picked, the top suggestions from the imported Liked Songs.
 * --all lists every queued song. See docs/song-lessons.md.
 */
import { suggestNext } from '../src/lib/song-lessons.ts';
import { d1 } from './d1.ts';

const args = process.argv.slice(2);
const has = (f: string) => args.includes(f);
const opt = (f: string) => {
  const i = args.indexOf(f);
  return i >= 0 ? args[i + 1] : undefined;
};
const limit = Number(opt('--limit') ?? 20);

const rows = (await d1(has('--local')).query(
  `SELECT id, title, artist, album, spotify_id, why, status, pick, source, genres, energy, speechiness, instrumentalness, acousticness, danceability, tempo, liked_at, created_at, (lesson IS NOT NULL) AS has_lesson
   FROM rig_song_lessons WHERE status = 'queued' ORDER BY pick DESC, created_at ASC`,
)) as any[];

const waiting = rows.filter((r) => !r.has_lesson);
const picked = waiting.filter((r) => r.pick);
let list: any[];
let heading: string;
if (has('--all')) {
  list = waiting.slice(0, has('--limit') ? limit : waiting.length);
  heading = `All queued songs without a lesson (${waiting.length})`;
} else if (picked.length) {
  list = picked.slice(0, limit);
  heading = `Picked for research (${picked.length})`;
} else {
  list = suggestNext(waiting, Math.min(limit, 10));
  heading = `Nothing picked; top suggestions from ${waiting.length} queued songs`;
}

if (has('--json')) {
  console.log(JSON.stringify(list.map(({ id, title, artist, album, spotify_id, why, source }) => ({ id, title, artist, album, spotify: spotify_id ? `https://open.spotify.com/track/${spotify_id}` : null, why, source })), null, 2));
} else {
  console.log(`${heading}:\n`);
  for (const r of list) {
    const bits = [r.album, r.genres && `genres: ${String(r.genres).slice(0, 60)}`, r.score != null && `score ${r.score}`].filter(Boolean).join(' · ');
    console.log(`- ${r.artist || '?'} — ${r.title}   [id ${r.id}]`);
    if (bits) console.log(`    ${bits}`);
    if (r.spotify_id) console.log(`    https://open.spotify.com/track/${r.spotify_id}`);
    if (r.why) console.log(`    why: ${r.why}`);
  }
  if (!list.length) console.log('(empty)');
  console.log(`\nResearch → write lessons/<slug>.json → npm run lessons:import -- lessons/<slug>.json [--id <queue id>]`);
}
