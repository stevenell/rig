-- /learn/songs lesson queue. Additive only; safe to re-run.
-- Back up first: npx wrangler d1 export dustandstars --remote --output recovery\dustandstars-<timestamp>-pre-songlessons.sql
-- Apply:        npx wrangler d1 execute dustandstars --remote --file db/song-lessons.sql
CREATE TABLE IF NOT EXISTS rig_song_lessons (
  id               TEXT PRIMARY KEY,
  title            TEXT NOT NULL,
  artist           TEXT NOT NULL DEFAULT '',
  album            TEXT NOT NULL DEFAULT '',
  release_date     TEXT NOT NULL DEFAULT '',
  spotify_id       TEXT,                          -- 22-char Spotify track id
  match_key        TEXT NOT NULL,                 -- normalized "artist|title" for duplicate checks (src/lib/song-lessons.ts matchKey)
  why              TEXT NOT NULL DEFAULT '',      -- "why I liked it"
  status           TEXT NOT NULL DEFAULT 'queued', -- queued | researched | learning | can_play
  pick             INTEGER NOT NULL DEFAULT 0,    -- 1 = research this next (manual adds, "suggest next 10")
  source           TEXT NOT NULL DEFAULT 'manual', -- spotify | manual | exportify | seed
  genres           TEXT NOT NULL DEFAULT '',      -- Spotify artist genres (Exportify)
  spotify_key      TEXT NOT NULL DEFAULT '',      -- "A major" from Exportify key + mode
  tempo            REAL,
  energy           REAL,
  danceability     REAL,
  acousticness     REAL,
  instrumentalness REAL,
  speechiness      REAL,
  valence          REAL,
  loudness         REAL,
  popularity       INTEGER,
  duration_ms      INTEGER,
  liked_at         TEXT NOT NULL DEFAULT '',      -- Exportify "Added At"
  lesson           TEXT,                          -- researched lesson JSON (docs/song-lesson.schema.json)
  researched_at    TEXT,
  tab_id           TEXT,                          -- rig_tabs.id created from this lesson
  song_id          TEXT,                          -- rig_songs.id created from this lesson
  created_at       TEXT NOT NULL,
  updated_at       TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS rig_song_lessons_spotify ON rig_song_lessons (spotify_id) WHERE spotify_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS rig_song_lessons_match ON rig_song_lessons (match_key);
CREATE INDEX IF NOT EXISTS rig_song_lessons_status ON rig_song_lessons (status, pick);
