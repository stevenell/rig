-- Rig hub tables in the shared `dustandstars` D1 database.
-- Every table is prefixed rig_ so it never collides with books/records.

CREATE TABLE IF NOT EXISTS rig_mc8_backups (
  id            TEXT PRIMARY KEY,
  created_at    TEXT NOT NULL,
  label         TEXT NOT NULL,
  note          TEXT NOT NULL DEFAULT '',
  filename      TEXT,
  dump_type     TEXT,
  device_model  INTEGER,
  download_date TEXT,
  hash          TEXT,
  bank_count    INTEGER NOT NULL DEFAULT 0,
  msg_count     INTEGER NOT NULL DEFAULT 0,
  r2_key        TEXT,
  snapshot      TEXT NOT NULL            -- normalized JSON (see src/lib/mc8.ts)
);
CREATE INDEX IF NOT EXISTS rig_mc8_backups_created ON rig_mc8_backups (created_at);

-- Free-form notes attached to anything via `ref`:
--   general | mc8:<bank><letter> (e.g. mc8:1A) | gear:<id> | song:<id> | backup:<id> | setting:<text>
CREATE TABLE IF NOT EXISTS rig_notes (
  id         TEXT PRIMARY KEY,
  ref        TEXT NOT NULL,
  title      TEXT NOT NULL DEFAULT '',
  body       TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rig_notes_ref ON rig_notes (ref);

CREATE TABLE IF NOT EXISTS rig_songs (
  id           TEXT PRIMARY KEY,
  title        TEXT NOT NULL,
  song_key     TEXT NOT NULL DEFAULT '',
  bpm          INTEGER,
  mc8_bank     INTEGER,
  rc505_memory INTEGER,
  notes        TEXT NOT NULL DEFAULT '',
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rig_recordings (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  notes       TEXT NOT NULL DEFAULT '',
  song_id     TEXT,
  ref         TEXT NOT NULL DEFAULT '',   -- optional preset/gear ref, same format as rig_notes.ref
  r2_key      TEXT NOT NULL,
  mime        TEXT NOT NULL,
  bytes       INTEGER NOT NULL DEFAULT 0,
  duration_ms INTEGER,
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rig_recordings_song ON rig_recordings (song_id);

-- /learn (also in db/learn.sql). Book notes live in rig_notes with ref = book:<slug>.
CREATE TABLE IF NOT EXISTS rig_practice_log (
  id           TEXT PRIMARY KEY,
  practiced_on TEXT NOT NULL,            -- YYYY-MM-DD (Steven's local date)
  minutes      INTEGER NOT NULL DEFAULT 0,
  what         TEXT NOT NULL,
  notes        TEXT NOT NULL DEFAULT '',
  ref          TEXT NOT NULL DEFAULT '',  -- optional learn ref: pickup:<id> | prog:<id> | key:<tonic>-<mode> | book:<slug>
  created_at   TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rig_practice_log_on ON rig_practice_log (practiced_on);

CREATE TABLE IF NOT EXISTS rig_pickup_lessons (
  id             TEXT PRIMARY KEY,
  title          TEXT NOT NULL,
  course         TEXT NOT NULL DEFAULT '',
  url            TEXT NOT NULL DEFAULT '',
  status         TEXT NOT NULL DEFAULT 'todo',  -- todo | doing | done
  notes          TEXT NOT NULL DEFAULT '',
  last_practiced TEXT,                          -- YYYY-MM-DD
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rig_pickup_lessons_status ON rig_pickup_lessons (status);

-- /tabs (also in db/tabs.sql).
CREATE TABLE IF NOT EXISTS rig_tabs (
  id            TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  artist        TEXT NOT NULL DEFAULT '',
  sources       TEXT NOT NULL DEFAULT '[]',  -- JSON [{url, label, preferred}], exactly one preferred
  tuning        TEXT NOT NULL DEFAULT 'Standard',
  capo          INTEGER NOT NULL DEFAULT 0,
  song_key      TEXT NOT NULL DEFAULT '',
  guitar        TEXT NOT NULL DEFAULT '',    -- gear id (src/data/gear.ts)
  difficulty    INTEGER,                     -- 1 beginner … 5 expert
  status        TEXT NOT NULL DEFAULT 'want', -- learning | can_play | want
  campfire      INTEGER NOT NULL DEFAULT 0,
  campfire_id   TEXT,                        -- seeded song id in src/data/campfire.ts
  genre         TEXT NOT NULL DEFAULT '',
  moods         TEXT NOT NULL DEFAULT '',    -- comma separated
  notes         TEXT NOT NULL DEFAULT '',
  mc8_bank      INTEGER,
  rc505_memory  INTEGER,
  song_id       TEXT,                        -- rig_songs.id
  file_key      TEXT,                        -- R2 tabs/<id>.<ext>
  file_name     TEXT,
  file_mime     TEXT,
  file_bytes    INTEGER,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rig_tabs_title ON rig_tabs (title);
CREATE INDEX IF NOT EXISTS rig_tabs_campfire_id ON rig_tabs (campfire_id);
-- /learn/songs lesson queue (db/song-lessons.sql)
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

-- Checklist ticks shared by every device (same as db/checks.sql; src/lib/checks.ts).
CREATE TABLE IF NOT EXISTS rig_checks (
  list       TEXT NOT NULL,               -- setup | build | learn-rig | looper | exercises
  item       TEXT NOT NULL,               -- step id, e.g. rc505-assign, acs1-0, slow-bass/tap
  checked    INTEGER NOT NULL DEFAULT 0,  -- 1 ticked, 0 un-ticked (rows are kept, never deleted)
  updated_at TEXT NOT NULL,
  PRIMARY KEY (list, item)
);

-- Answers and uploads of procedure pages (same as db/forms.sql; src/lib/form-values.ts, src/lib/form-files.ts).
CREATE TABLE IF NOT EXISTS rig_form_values (
  form       TEXT NOT NULL,             -- form id, e.g. rc505-cal
  field      TEXT NOT NULL,             -- field id, e.g. mix-mic1-in, s36-num, note-07
  value      TEXT NOT NULL DEFAULT '',  -- always text; '' = cleared (rows are kept, never deleted)
  updated_at TEXT NOT NULL,
  PRIMARY KEY (form, field)
);
CREATE TABLE IF NOT EXISTS rig_form_files (
  id         TEXT PRIMARY KEY,
  form       TEXT NOT NULL,
  slot       TEXT NOT NULL,             -- pre-calibration | calibration
  r2_key     TEXT NOT NULL,             -- rc505-calibration/<UTC time>_<slot>_<id>.zip
  filename   TEXT NOT NULL DEFAULT '',
  bytes      INTEGER NOT NULL DEFAULT 0,
  sha256     TEXT NOT NULL DEFAULT '',
  detail     TEXT NOT NULL DEFAULT '',  -- JSON: what the ZIP holds
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rig_form_files_form ON rig_form_files (form, created_at);
