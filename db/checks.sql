-- Checklist ticks (/setup, /mc8/build, /learn/rig, /learn/looper, /learn/exercises), shared by
-- every device. Additive only; safe to re-run. No other table is touched.
-- Back up first: npx wrangler d1 export dustandstars --remote --output recovery\dustandstars-<timestamp>-pre-checks.sql
-- Apply:        npx wrangler d1 execute dustandstars --remote --file db/checks.sql
CREATE TABLE IF NOT EXISTS rig_checks (
  list       TEXT NOT NULL,               -- setup | build | learn-rig | looper | exercises | rc505-cal (src/lib/checks.ts)
  item       TEXT NOT NULL,               -- step id, e.g. rc505-assign, acs1-0, slow-bass/tap
  checked    INTEGER NOT NULL DEFAULT 0,  -- 1 ticked, 0 un-ticked (rows are kept, never deleted)
  updated_at TEXT NOT NULL,
  PRIMARY KEY (list, item)
);
