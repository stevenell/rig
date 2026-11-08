# Song lessons (`/learn/songs`)

Songs Steven hears and likes become lessons mapped to the rig: chords per section, which MC8 scene to press, by-hand moves (Pitch Fork+, HM300, guitar knobs), RC-505 ideas, tone notes, links to the best tab and videos, practice steps, and a proposed MC8 song bank.

## Pieces

| What | Where |
| --- | --- |
| Queue + lesson table | `rig_song_lessons` in D1 (`db/song-lessons.sql`, also in `db/schema.sql`) |
| Pages | `src/pages/learn/songs/index.astro`, `src/pages/learn/songs/[id].astro` |
| Form API | `src/pages/api/lessons/index.ts` (add, import_csv, status, pick/unpick, edit, delete, make_tab, make_song) |
| Spotify lookup | `src/pages/api/lessons/resolve.ts` → `src/lib/spotify.ts` |
| Exportify CSV | `src/lib/exportify.ts` |
| Schema, validator, suggestions | `src/lib/song-lessons.ts`; JSON Schema copy in `docs/song-lesson.schema.json` |
| Import planning | `src/lib/song-lessons-import.ts` |
| Scripts | `scripts/lessons-queue.ts`, `scripts/lessons-import.ts`, `scripts/d1.ts` |
| Researched lessons | `lessons/*.json` (the source of truth; D1 holds a copy) |

Statuses: `queued` → `researched` (set by the import) → `learning` → `can_play` (Steven sets these). `pick = 1` means "research this next": manual adds and "Suggest next 10" set it; Exportify imports land with `pick = 0` as the browsable library.

## Adding songs

- **Spotify link**: paste on `/learn/songs`. The page calls `/api/lessons/resolve`, which reads the public oEmbed endpoint (title) and the public track page's meta tags (artist, album, year). No OAuth, nothing logged in. `spotify.link` short links are followed one hop. If lookups fail, type the title and artist.
- **Typed**: `Artist – Title` in the link box, or the two fields.
- **Prefill**: `/learn/songs?url=<link>`.
- Duplicates (same Spotify id, or same normalized artist|title from `matchKey`) open the existing row instead.

## Liked Songs import (Exportify)

1. On a computer, [exportify.net](https://exportify.net) → Get Started → log in to Spotify (Exportify runs in the browser).
2. Optional: in its settings, include artist genres and audio features. Genres help suggestions; audio features (tempo, energy, key) are often empty because Spotify stopped serving them to new apps in late 2024.
3. Export **Liked Songs** → `liked_songs.csv`, upload it in the Import card. Re-imports add only new songs.

Old Exportify headers (`Spotify ID`, `Release Date`, `Genres`) and current ones (`Track URI`, `Album Release Date`, `Artist Genres`) both work.

**Later**: a Spotify developer app with OAuth (Authorization Code + PKCE, scope `user-library-read`) could sync Liked Songs directly. It needs a client id and a stored refresh token; not built.

## Suggestions

`rigScore` weights the rig's genres (Swedish death, shoegaze, noise/garage/punk, grunge, post-rock, ambient/drone, experimental, metal), a list of rig-adjacent artists, and, when audio features exist, guitar-forward songs (energy ≥ 0.6, speechiness < 0.15, danceability < 0.75) and instrumentals. `suggestNext` returns the top 10 unpicked queued songs with at most two per artist.

## Research workflow (agent session)

The site does not research songs itself. In a Cursor agent session in this repo:

1. `npm run lessons:queue` lists what's waiting (picked songs first, else top suggestions). `--json`, `--limit N`, `--all`, `--local`.
2. For each song, research from public pages only:
   - Tabs/chords: Songsterr, Ultimate Guitar, Chordify and similar. Read for structure, key, tuning; never copy the tab.
   - Lesson videos and playthroughs: YouTube. Check a video exists (oEmbed `https://www.youtube.com/oembed?url=…` works without a key) before marking `verified: true`; otherwise use a YouTube search link with `kind: "search"`.
   - Gear/tone: interviews (Premier Guitar, MusicRadar, Guitar World…), rig rundowns, reviews.
   - Key/tempo: Tunebat/songdata etc., cross-checked by ear or a second source. Analysis sites often double/halve tempo or give the relative key; say so in `uncertain`.
   - Song facts: label and length from Bandcamp/Discogs/the label, genre and feel from reviews. Fill the facts fields (see "Song facts" below).
3. Map sections to existing scenes in `src/data/mc8.ts` (`{ "bank": 1, "key": "D" }`). The validator rejects scenes that don't exist. Pitch Fork+ and HM300 have no MIDI: put them in `manual`.
4. Propose a song bank (5–28; 4 is the SONG template) with up to 8 scenes A–H, each copied from an existing scene plus changes. **Proposal only**: never edit `src/data/mc8.ts` or regenerate MC8 restore files for a lesson.
5. Write `lessons/<artist>-<title>.json` (schema below) and run `npm run lessons:import -- lessons/<file>.json --dry-run`, then without `--dry-run`. If the researched title differs from what was queued (e.g. "Thumb Buster" → "Toe Cutter - Thumb Buster"), the Spotify id usually matches; otherwise pass `--id <queue row id>` (shown on the lesson page).

Import matching: `--id`, then Spotify id, then `matchKey(artist, title)`; no match inserts a new row. Updates keep `learning`/`can_play`, move `queued` to `researched`, clear `pick`. Only `rig_song_lessons` is touched.

## Content rules

- No lyrics. No tab staff or full transcriptions. Chord names per section and short technique descriptions only; link out to tabs and videos.
- The validator enforces: `chords` must be chord names/separators (`E C#m G#m A`, `Eb5 G5 x3 → C5`, `N.C.`); no `e|--0--3--` lines anywhere; no string with 4+ line breaks.
- Don't scrape logged-in pages; don't bypass paywalls or access controls. Sites that block automated checks (Chordify, Tunebat) can be linked with `verified: false`.
- Mark anything not confirmed by two sources in `uncertain`.

## Lesson JSON

Full schema: `docs/song-lesson.schema.json` (`npm run lessons:import -- --schema` prints it). A test keeps it equal to `LESSON_JSON_SCHEMA`. Shape:

```json
{
  "schema": 1,
  "title": "Mama Said", "artist": "Cat Clyde", "album": "Ivory Castanets", "year": 2017,
  "label": "Cinematic Music Group", "length": "3:33",
  "spotify": "https://open.spotify.com/track/3eiTlfmClIHJS7Vq4IwkBZ",
  "summary": "…",
  "genre": "Blues-folk", "feel": "Lazy half-time swing",
  "key": "E major", "keyCenter": { "tonic": "E", "mode": "major" }, "relativeKey": "C# minor",
  "scales": [{ "label": "E major pentatonic", "root": "E", "scale": "majorPent", "note": "…" }],
  "tempo": 70, "tempoNote": "…", "timeSignature": "4/4 throughout",
  "tuning": "Standard", "labTuning": "standard", "capo": 0,
  "chordsUsed": ["E", "C#m", "G#m", "A"],
  "theory": ["I–vi–iii–IV: …"],
  "guitar": "taylor-gs-mini", "altGuitars": ["gretsch-g5191"],
  "difficulty": 2,
  "sections": [
    { "name": "Intro", "kind": "intro", "chords": "E C#m G#m A", "technique": "…",
      "scene": null, "manual": "…", "tweak": "…", "loop": "…" }
  ],
  "tone": { "artist": "…", "rig": "…" },
  "links": [{ "label": "UG chords", "url": "https://…", "kind": "chords", "verified": true, "note": "…" }],
  "practice": ["…"],
  "mc8": { "bank": 7, "name": "MAMA SAID", "bpm": 70, "tuning": "…", "rc505Memory": null,
           "scenes": [{ "key": "A", "name": "ACOUSTIC", "section": "…", "base": { "bank": 1, "key": "A" }, "changes": "…" }],
           "notes": "…" },
  "uncertain": ["…"],
  "sources": [{ "label": "…", "url": "https://…", "kind": "interview", "verified": true }],
  "researchedAt": "2026-11-07"
}
```

### Song facts

The "Song facts" card at the top of each lesson shows key, tempo, time and tuning/capo, then Basics (relative key, scales to solo in, tempo note, length), Release (album · year · label), Style (genre, feel), Playing (guitar, difficulty) and Theory (chord chips, theory notes), with buttons to the circle of fifths and the lab. The fields are optional so old lessons still import, but every researched lesson should have all of them (a test checks the files in `lessons/`).

| Field | Rule |
| --- | --- |
| `label`, `genre`, `feel`, `relativeKey`, `tempoNote` | Short text. Say when label differs by territory. |
| `length` | `m:ss` from Spotify/Bandcamp. |
| `keyCenter` | `{ tonic, mode: "major" \| "minor" }`, the parent major/minor key (a Mixolydian song uses its parent major). Drives `/learn/circle?key=Eb-major`. |
| `scales` | 1–4 of `{ label, root, scale, note? }`. `scale` is a lab id from `SCALES` in `src/lab/lib/theory.ts` (`major`, `minor`, `dorian`, `mixolydian`, `majorPent`, `minorPent`, `bluesMinor`…). Each becomes `/lab?key=<root>&scale=<id>&tuning=<labTuning>`; roots are respelled to the lab's key buttons (Db → C#, Eb stays Eb). |
| `labTuning` | One of `LAB_TUNINGS` (`standard`, `dropD`, `halfStep`, `dropC`, `dadgad`, `openG`, `openD`, `openE`, `openC`), mirroring `src/lab/lib/fretboard.ts`. |
| `chordsUsed` | ≤ 24 unique chord names. Must include every chord named in `sections[].chords` (the validator lists any missing); order of first appearance reads best. |
| `theory` | ≤ 6 short notes: progression in numerals, modes, borrowed chords, pedal points. |
| `timeSignature` | ≤ 60 chars, e.g. `4/4 throughout`, `4/4, half-time feel`. |

`guitar` ids come from `GUITARS` in `src/lib/tabs.ts`. MC8 names: scenes ≤ 10 ASCII characters, bank ≤ 24 (the MC8's limits). If a proposed bank is already claimed by a `/songs` entry or another lesson, the lesson page says so and shows the next free one.

## From a lesson to /tabs and /songs

"Create /tabs entry" copies tab/chord links, tuning (if it's one of the `/tabs` tunings), key, guitar, difficulty and per-section chords, and links back. "Create /songs entry" copies key and BPM and notes the proposed bank; set `mc8_bank` there once the bank is really on the MC8. Both show a "song lesson" badge linking back. Notes on the lesson page use ref `lesson:<id>`.

## Database

Additive only. Before changing remote D1:

```powershell
npx wrangler d1 export dustandstars --remote --output recovery\dustandstars-<timestamp>-pre-songlessons.sql
npx wrangler d1 execute dustandstars --remote --file db/song-lessons.sql
```

Local dev: same `execute` with `--local`.
