-- Answers and uploads of procedure pages (first: /gear/rc505/calibration, form "rc505-cal").
-- Additive only; safe to re-run. No other table is touched.
-- Back up first: npx wrangler d1 export dustandstars --remote --output recovery\dustandstars-<timestamp>-pre-forms.sql
-- Apply:        npx wrangler d1 execute dustandstars --remote --file db/forms.sql

-- One row per form + field (src/lib/form-values.ts). Generic, so a later procedure reuses it.
CREATE TABLE IF NOT EXISTS rig_form_values (
  form       TEXT NOT NULL,             -- form id, e.g. rc505-cal (src/lib/form-specs.ts)
  field      TEXT NOT NULL,             -- field id, e.g. mix-mic1-in, s36-num, note-07
  value      TEXT NOT NULL DEFAULT '',  -- always text; '' = cleared (rows are kept, never deleted)
  updated_at TEXT NOT NULL,
  PRIMARY KEY (form, field)
);

-- One row per uploaded file (src/lib/form-files.ts). The file itself is in R2 under r2_key.
CREATE TABLE IF NOT EXISTS rig_form_files (
  id         TEXT PRIMARY KEY,
  form       TEXT NOT NULL,             -- form id, e.g. rc505-cal
  slot       TEXT NOT NULL,             -- what the file is for: pre-calibration | calibration
  r2_key     TEXT NOT NULL,             -- rc505-calibration/<UTC time>_<slot>_<id>.zip
  filename   TEXT NOT NULL DEFAULT '',  -- the file's name on the computer it came from
  bytes      INTEGER NOT NULL DEFAULT 0,
  sha256     TEXT NOT NULL DEFAULT '',
  detail     TEXT NOT NULL DEFAULT '',  -- JSON: what the ZIP holds (files, memory files, SYSTEM files)
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rig_form_files_form ON rig_form_files (form, created_at);
