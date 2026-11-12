-- /mc8/lab findings written at the pedalboard. Additive only; safe to re-run. rig_notes is not touched.
-- Back up first: npx wrangler d1 export dustandstars --remote --output recovery\dustandstars-<timestamp>-pre-labnotes.sql
-- Apply:        npx wrangler d1 execute dustandstars --remote --file db/lab.sql
CREATE TABLE IF NOT EXISTS rig_lab_notes (
  id           TEXT PRIMARY KEY,
  ref          TEXT NOT NULL,                 -- mc8:41 | mc8:41F | gear:<id> | exp:<experiment>/<trial>
  bank         INTEGER,                       -- MC8 bank 1-128, NULL for gear: and exp: refs
  key          TEXT,                          -- main key A-X the note attaches to, NULL for a bank-level note
  gear         TEXT NOT NULL DEFAULT '',      -- pedal the finding is about (gear id), optional
  combo        TEXT NOT NULL DEFAULT '',      -- keys active when judged, e.g. 'A C F R'
  verdict      TEXT NOT NULL DEFAULT '',      -- keep | change | drop
  rating       INTEGER,                       -- 1-5
  body         TEXT NOT NULL DEFAULT '',
  ended_on     TEXT NOT NULL DEFAULT '{}',    -- JSON, e.g. {"moho.fuzz":"10 o'clock","acs1.gate":"7.3"}
  status       TEXT NOT NULL DEFAULT 'open',  -- open | applied | wontfix
  plan_seen    TEXT NOT NULL DEFAULT '',      -- plan version on the MC8 when written (PLAN_VERSION in src/data/mc8.ts)
  applied_in   TEXT NOT NULL DEFAULT '',      -- e.g. v13
  recording_id TEXT,                          -- rig_recordings.id, optional
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rig_lab_notes_open ON rig_lab_notes (status, bank);
