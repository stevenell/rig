/**
 * /mc8/v12: loading MC8 plan v12 and the RC-505 memory 01 that goes with it
 * (01 MC8 TEMPLATE, the same settings as 02 TEMPLATE), then five quick checks.
 *
 * Both files are in R2, listed in docs/backups/manifest.json (V12_PLAN_ID,
 * V12_MEM01_ID) and served by /api/backups/<id> behind Access. V12_MEM01_ZIP is
 * what the memory 01 ZIP holds; tests/fixtures/rc505-memory01-zip-2026-11-15.json
 * is the listing read back from the ZIP itself, and the tests compare the two.
 *
 * The page uses the memories page's blocks (CalBlocks, CalField, WhatLeft) and
 * the calibration page's markup (calHtml: **bold**, `code`).
 *
 * Ids are permanent. Ticks are saved in rig_checks (list V12_LIST) under the
 * step id, answers in rig_form_values (form V12_FORM) under the field id.
 */
// ".ts" in the paths so the read script and the tests can load this file in plain Node.
import { bankButtonText, buttonText, keyRangeWhere } from '../lib/mc8-keys.ts';
import { MANUAL_SETTINGS } from '../lib/mc8-export.ts';
import type { NeedItem, StepStatus } from '../lib/step-need.ts';
import { GATE } from './pedal-presets.ts';
import { BANKS, RC505_SEL } from './mc8.ts';
import type { CalBlock, CalField } from './rc505-calibration.ts';

/** This page is about one plan version, whatever PLAN_VERSION says now. */
export const V12 = 'v12';
export const V12_PAGE = '/mc8/v12';
/** rig_checks.list */
export const V12_LIST = 'mc8-v12';
/** rig_form_values.form */
export const V12_FORM = 'mc8-v12';
/** Ids in docs/backups/manifest.json. */
export const V12_PLAN_ID = 'mc8-plan-v12';
export const V12_MEM01_ID = 'rc505-memory01-mc8-template-20261115';
/** The memory 01 files as they were before (Nov 8, identical to the unit on 2026-11-15): the RC-505 rollback. */
export const V12_MEM01_OLD_IDS = ['rc505-memory001a', 'rc505-memory001b'];

/**
 * The published ZIP: exactly MEMORY001A/B under ROLAND/DATA/, equal apart from the count, and equal to
 * published 02 TEMPLATE apart from the name and the memory index. Counts 0020 (A) and 0021 (B): the unit
 * loads the file with the higher count; memory 01 was at A=0005, B=0004.
 */
export const V12_MEM01_ZIP = {
  file: 'RC505_memory01_MC8_TEMPLATE_20261115.zip',
  bytes: 34267,
  sha256: 'f4b5202ff9c5dfea479715c08b475175d902455259abfeec856244c7e451a8eb',
  name: 'MC8 TEMPLATE',
  folder: 'ROLAND/DATA/',
  files: [
    { file: 'MEMORY001A.RC0', bytes: 287794, sha256: '74d6b8bc5c9d8ca79ad004234540ed4055eaf2a6e9b15019f0c423bb1197384e', count: '0020' },
    { file: 'MEMORY001B.RC0', bytes: 287794, sha256: '18bfc9847ad4ac0d4095fa16654b5c8ef7ccc4531790e7ea66090952f7d95f22', count: '0021' },
  ],
};

const presetName = (bank: number, key: string) => BANKS.find((b) => b.n === bank)!.presets.find((p) => p.key === key)!.name;
/** (2, 'I') → 'bank 2, page 2, switch A (CLEAR)' */
const btn = (bank: number, key: string) => bankButtonText(bank, key, presetName(bank, key));
/** Bank 2 without the bank: 'I' → 'page 2, switch A (CLEAR)' */
const b2 = (key: string) => buttonText(key, presetName(2, key));

export interface V12Step {
  /** Tick id, v12-01 …. Never changes. */
  id: string;
  n: number;
  title: string;
  body: CalBlock[];
  how?: string[];
  fields?: CalField[];
  /** Download buttons for these backup ids. */
  download?: string[];
  /** Links under the step. */
  links?: { href: string; label: string }[];
  /** The note box opens by itself with this label. */
  noteAsk?: string;
}

export interface V12Section {
  id: string;
  label: string;
  title: string;
  intro?: CalBlock[];
  steps: V12Step[];
}

const NOTE_MAX = 2000;
const OTHER: [string, string] = ['other', 'Something else (type what in the note)'];
const STORAGE_ON = '[MENU] → [▶] to the page with USB → knob [2] (USB) → turn knob [1] STORAGE to “PREPARING...”.';

export const V12_WARNINGS: string[] = [
  'This page does not touch memories 02–99 on the RC-505, and the MC8 plan file changes only the plan banks: every other bank stays as your backup has it.',
  'Turn the Kali monitors and the headphones **DOWN** before the checks, and bring them up slowly.',
  'Never WRITE on the RC-505 during the checks: the test loops are dropped when you change memory.',
];

export const V12_INTRO: string[] = [
  `Plan **${V12}** renames MC8 bank 2 after what the buttons do in the Option A memories: page 2 acts on the current track, page 3 picks the track (SEL TRK1 to SEL TRK5) and latches the FX. It also carries everything changed since v11 (the ACS1 gate on in the guitar scenes, a GATE OFF toggle per bank).`,
  'Memory **01** is replaced with **01 MC8 TEMPLATE**: the same settings as 02 TEMPLATE, so bank 2 does the same in 01 as in 02–06. Memories 02–06 stay as they are; they need no reload.',
];

export const V12_SECTIONS: V12Section[] = [
  {
    id: 'sec-mc8',
    label: 'A',
    title: 'MC8: back up, load v12',
    steps: [
      {
        id: 'v12-01',
        n: 1,
        title: 'Back up All Banks and import it',
        body: [
          {
            list: [
              'Desktop editor (editor.morningstar.io/mcgen2, not the mobile one) → **Controller Backup** → Backup your controller → **All Banks**. The file lands in Downloads.',
              'On the rig: MC8 → History (link below) → import that file. It is the MC8 rollback (section D).',
            ],
          },
        ],
        links: [{ href: '/mc8/history', label: 'MC8 → History' }],
      },
      {
        id: 'v12-02',
        n: 2,
        title: `Load plan ${V12}`,
        body: [
          {
            list: [
              'Better: /mc8 → Download for MC8 (link below) → choose the backup from step 1 → **Build**. The file it gives you (MC8_All_Banks_Plan.json) keeps your controller settings and every other bank; only the plan banks change.',
              `Or: the ready-made file below. It was built from the Nov 8 backup, so it also puts the controller settings back to Nov 8 (then do step 3).`,
              'Editor → **Controller Backup** → **Restore your data** → **Choose backup file** → the file → **Ready to upload**. Stay on the page until it finishes.',
            ],
          },
          `Check: bank 2, page 2, switch A now reads **CLEAR**, and bank 2, page 3, switch A reads **SEL TRK1**.`,
        ],
        download: [V12_PLAN_ID],
        links: [{ href: '/mc8#download', label: '/mc8 → Download for MC8 (Build)' }],
        fields: [{ id: 'v12-path', kind: 'choice', label: 'Which file did you restore?', options: [['built', 'Built from my backup on /mc8'], ['ready-made', 'The ready-made v12 file']] }],
      },
      {
        id: 'v12-03',
        n: 3,
        title: 'Controller settings (ready-made file only)',
        body: ['Editor → **Controller Settings**. Check each line and set what differs (these are saved on the MC8 at once):', { list: [...MANUAL_SETTINGS] }],
        fields: [{ id: 'v12-settings', kind: 'choice', label: 'Controller settings', options: [['same', 'All as listed'], ['fixed', 'I had to change some (note which)']] }],
      },
    ],
  },
  {
    id: 'sec-rc505',
    label: 'B',
    title: 'RC-505: copy memory 01',
    steps: [
      {
        id: 'v12-04',
        n: 4,
        title: 'Copy MEMORY001A/B, eject, power-cycle',
        download: [V12_MEM01_ID],
        body: [
          {
            list: [
              'Download the ZIP below → right-click it → **Extract All…** → **Extract**. Inside: `ROLAND\\DATA` with **MEMORY001A.RC0** and **MEMORY001B.RC0**.',
              `${STORAGE_ON} USB cable to the laptop; the drive “BOSS RC-505mkII” shows in File Explorer.`,
              'Copy the two files into the drive’s `ROLAND\\DATA` → **Replace the files in the destination**. It must say **2** files. Nothing else: no SYSTEM files, nothing into WAVE.',
              'File Explorer → right-click the drive → **Eject**. [EXIT] on the unit. Switch it off with [POWER], wait 10 seconds, switch it on.',
              'Turn knob [1] to memory **01**.',
            ],
          },
          'Memory 01 had no recording; its old ASSIGN map is in the rollback files (section D).',
        ],
        fields: [{ id: 'v12-mem01', kind: 'choice', label: 'The display shows 01 MC8 TEMPLATE?', options: [['yes', 'Yes'], ['no', 'No (type what it shows in the note)']] }],
      },
    ],
  },
  {
    id: 'sec-checks',
    label: 'C',
    title: 'Five quick checks in memory 01',
    intro: [
      'MC8 on **bank 2**, RC-505 on memory **01**, the guitar through the board. Record a short loop: **' + b2('A') + '**, play a bar or two, the same switch again (it plays).',
    ],
    steps: [
      {
        id: 'v12-05',
        n: 5,
        title: `Track picks: ${keyRangeWhere('Q', 'U')}`,
        body: [
          `Press **${b2('Q')}**, then the next four switches up to **${b2('U')}**, one at a time, and look which track is current after each (it blinked in the calibration test).`,
          `They send CC 8 = ${RC505_SEL.join(', ')}. 127 and 0 were tested; the three in between were calculated.`,
        ],
        fields: [{ id: 'v12-sel', kind: 'choice', label: 'Which tracks did they pick?', options: [['1-2-3-4-5', 'Tracks 1, 2, 3, 4, 5 in order'], OTHER] }],
        noteAsk: 'If not 1 to 5: which track each switch picked',
      },
      {
        id: 'v12-06',
        n: 6,
        title: `Stutter while held: ${b2('N')}`,
        body: [`Press **${b2('Q')}** (track 1 current). Hold **${b2('N')}** for 2 seconds, then let go: the loop stutters (BEAT REPEAT) only while you hold it.`],
        fields: [{ id: 'v12-hold', kind: 'choice', label: 'FX HOLD', options: [['held', 'On only while held'], OTHER] }],
      },
      {
        id: 'v12-07',
        n: 7,
        title: `FX latch: ${b2('V')}`,
        body: [`Press **${b2('V')}** once and let go: the stutter stays on. Press it again: off.`],
        fields: [{ id: 'v12-latch', kind: 'choice', label: 'FX LATCH', options: [['latched', 'Stayed on until the second press'], OTHER] }],
      },
      {
        id: 'v12-08',
        n: 8,
        title: 'Reverse and clear act on the current track',
        body: [
          `Record a second loop with **${b2('B')}** (press, play, press): track 2 is now current.`,
          `Press **${b2('M')}**: track 2 plays backwards, track 1 does not. Press it again: forwards.`,
          `Press **${b2('I')}**: track 2 clears, track 1 keeps playing.`,
          'Then turn knob [1] to 02 and back to 01 without WRITE: the test loops are dropped.',
        ],
        fields: [{ id: 'v12-current', kind: 'choice', label: 'Reverse and clear', options: [['current', 'Both acted on track 2 only'], OTHER] }],
      },
      {
        id: 'v12-09',
        n: 9,
        title: 'One LVX scene and the gate (when the LVX is installed)',
        body: [
          {
            list: [
              `Press **${btn(1, 'A')}**, then open the ACS1 Gate menu (Global Sound: press the Left and Middle encoders → Gate): Threshold reads **${GATE.display}**.`,
              `Press **${btn(1, 'C')}**: the LVX loads preset 83 and is on (delay on the lead).`,
              `Press **${btn(31, 'A')}**: the ACS1 Gate Threshold reads **${GATE.heavyDisplay}**.`,
            ],
          },
          `Both gate values were calculated (CC 89 = ${GATE.on} and ${GATE.heavy}, on a 0.0–10.0 screen), not seen on the ACS1 yet.`,
        ],
        fields: [{ id: 'v12-lvx-gate', kind: 'choice', label: 'LVX and gate', options: [['as-listed', `LVX on, gate ${GATE.display} and ${GATE.heavyDisplay}`], OTHER] }],
      },
    ],
  },
];

/** Section D carries no ticks. */
export const V12_ROLLBACK: { mc8: CalBlock[]; rc505: CalBlock[] } = {
  mc8: [
    'Editor → **Controller Backup** → **Restore your data** → the All Banks file from step 1 (also on MC8 → History). That brings back every bank and the controller settings as they were before step 2.',
  ],
  rc505: [
    'The two files below are memory 01 as it was before step 4 (Nov 8; the same bytes as on the unit on 2026-11-15).',
    {
      list: [
        'Download both. Storage mode as in step 4, USB cable to the laptop.',
        'Copy **both** into the drive’s `ROLAND\\DATA` → **Replace the files in the destination** (2 files). Never one without the other.',
        'Eject, [EXIT], power-cycle. Memory 01 shows `01 Memory01` with the old ASSIGN map again.',
      ],
    },
  ],
};

// ───────────────────────────── derived lists ─────────────────────────────

export const V12_STEPS: V12Step[] = V12_SECTIONS.flatMap((s) => s.steps);
export const V12_TICK_IDS: string[] = V12_STEPS.map((s) => s.id);

export const v12NoteId = (stepId: string) => `note-${stepId.replace(/^v12-/, '')}`;
export const v12NoteField = (s: V12Step): CalField => ({ id: v12NoteId(s.id), kind: 'text', label: s.noteAsk ?? 'Note (anything unexpected)', max: NOTE_MAX, rows: 2 });

export const V12_GENERAL: CalField = { id: 'notes-general', kind: 'text', label: 'General notes', max: 8000, rows: 4 };

/** Every field the page saves, in page order. */
export const V12_FIELDS: CalField[] = [...V12_STEPS.flatMap((st) => [...(st.fields ?? []), v12NoteField(st)]), V12_GENERAL];

/** Every string on the page, for tests and searches. */
export function v12Strings(): string[] {
  const out: string[] = [...V12_WARNINGS, ...V12_INTRO];
  const blocks = (bs: CalBlock[] = []) => {
    for (const b of bs) {
      if (typeof b === 'string') out.push(b);
      else if ('list' in b) for (const it of b.list) out.push(...(typeof it === 'string' ? [it] : [it.text, ...it.sub]));
    }
  };
  blocks(V12_ROLLBACK.mc8);
  blocks(V12_ROLLBACK.rc505);
  for (const st of Object.values(V12_STATUS)) out.push(st.why ?? '', st.when?.label ?? '');
  for (const s of V12_SECTIONS) {
    out.push(s.title);
    blocks(s.intro);
    for (const st of s.steps) {
      out.push(st.title, ...(st.how ?? []));
      blocks(st.body);
      for (const f of st.fields ?? []) out.push(f.label, ...(f.kind === 'choice' ? f.options.map((o) => o[1]) : []));
    }
  }
  return out.filter(Boolean);
}

// ───────────────────────────── what is still needed ─────────────────────────────

const DECIDED = '2026-11-15';

/** Every step not listed here is needed as written. An answered check counts as done (doneWhen). */
export const V12_STATUS: Record<string, StepStatus> = {
  'v12-02': { need: 'needed', minutes: 5 },
  'v12-03': {
    need: 'conditional',
    date: DECIDED,
    why: 'Only after the ready-made file: a file built from your own backup keeps your controller settings.',
    when: { field: 'v12-path', not: 'built', label: 'only after the ready-made file' },
    doneWhen: ['v12-settings'],
    minutes: 5,
  },
  'v12-04': { need: 'needed', doneWhen: ['v12-mem01'], minutes: 5 },
  'v12-05': { need: 'needed', doneWhen: ['v12-sel'], minutes: 1 },
  'v12-06': { need: 'needed', doneWhen: ['v12-hold'], minutes: 1 },
  'v12-07': { need: 'needed', doneWhen: ['v12-latch'], minutes: 1 },
  'v12-08': { need: 'needed', doneWhen: ['v12-current'], minutes: 2 },
  'v12-09': { need: 'optional', date: DECIDED, why: 'When the LVX is installed; until then it does not count.', doneWhen: ['v12-lvx-gate'] },
};

export const v12Status = (id: string): StepStatus => V12_STATUS[id] ?? { need: 'needed' };

/** Every tick on the page with its status, in page order. */
export const v12NeedItems = (): NeedItem[] => V12_SECTIONS.flatMap((s) => s.steps.map((st) => ({ id: st.id, n: st.n, title: st.title, sec: s.id, status: v12Status(st.id) })));
