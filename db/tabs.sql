-- /tabs library. Additive only; safe to re-run.
--   npx wrangler d1 execute dustandstars --remote --file db/tabs.sql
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
