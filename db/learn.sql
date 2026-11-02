-- /learn tables (additive only; also appended to schema.sql).
-- Apply: npx wrangler d1 execute dustandstars --remote --file db/learn.sql
-- Book notes reuse rig_notes with ref = book:<slug>.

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
