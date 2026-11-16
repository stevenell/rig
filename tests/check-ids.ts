/** The checklist item ids each page renders today, per rig_checks list (see src/lib/checks.ts). */
import { EXERCISES } from '../src/data/exercises.ts';
import { LOOPER_EXERCISES } from '../src/data/looper.ts';
import { BUILD_TARGETS, MANUAL_BUILDS } from '../src/data/mc8-build.ts';
import { CAL_TICK_IDS } from '../src/data/rc505-calibration.ts';
import { MEM_TICK_IDS } from '../src/data/rc505-memories.ts';
import { V12_TICK_IDS } from '../src/data/mc8-v12.ts';
import { V13_TICK_IDS } from '../src/data/mc8-v13.ts';
import { LESSONS } from '../src/data/rig-course.ts';
import { SETUP_STEPS } from '../src/data/setup.ts';
import type { CheckList } from '../src/lib/checks.ts';

export const currentIds = (): Record<CheckList, string[]> => ({
  setup: SETUP_STEPS.map((s) => s.id),
  build: [...BUILD_TARGETS.map((t) => t.id), ...MANUAL_BUILDS.map((p) => `${p.gear}-${p.n}`)],
  'learn-rig': ['overview', ...LESSONS.map((l) => l.id)],
  looper: LOOPER_EXERCISES.map((e) => e.id),
  exercises: EXERCISES.flatMap((e) => e.steps.map((s) => `${e.id}/${s.id}`)),
  'rc505-cal': [...CAL_TICK_IDS],
  'rc505-mem': [...MEM_TICK_IDS],
  'mc8-v12': [...V12_TICK_IDS],
  'mc8-v13': [...V13_TICK_IDS],
});
