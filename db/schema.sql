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
