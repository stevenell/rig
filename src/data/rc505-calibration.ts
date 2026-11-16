/**
 * /gear/rc505/calibration: the RC-505mkII calibration pass (memory 98) and the
 * MC8 test (memory 97), for working through on a laptop next to the unit.
 *
 * Source: RC505_calibration_procedure.md (Nov 2026), copied unchanged into
 * tests/fixtures/rc505-calibration-procedure-2026-11.md. Every step keeps the
 * source wording and every value; tests/rc505-calibration.test.ts compares the
 * two and names the few steps that were reworded on purpose (REWORDED below).
 *
 * The source was written from the manuals without the unit in hand, and its
 * navigation was too thin to follow at the unit. What to press is kept apart
 * from the source's words: CAL_NAV and CAL_WRITE (top of the page), a section's
 * `nav` ("Finding your way around") and a step's `how` ("Where to press").
 * These come from the Owner's Manual and Parameter Guide (docs/manuals/rc505,
 * both eng04, the current downloads); each block names its pages. They never
 * carry a value to set: the values stay in the step bodies and the tables.
 *
 * Text may use **bold** (a value to set) and `code` (a name to type); calHtml()
 * turns those into tags, calPlain() removes them.
 *
 * Ids are permanent. Ticks are saved in rig_checks (list CAL_LIST) under the
 * step id, answers in rig_form_values (form CAL_FORM) under the field id, and
 * the uploaded backups in rig_form_files (form CAL_FORM) under the slot id.
 */
import { MC8_PAGES_LINE, buttonText, keyRangeShort, keyShort, keyWhere } from '../lib/mc8-keys.ts';
import { openFields, resolveNeed, type Getter, type NeedItem, type StepStatus } from '../lib/step-need.ts';

export const CAL_PAGE = '/gear/rc505/calibration';
/** rig_checks.list */
export const CAL_LIST = 'rc505-cal';
/** rig_form_values.form and rig_form_files.form */
export const CAL_FORM = 'rc505-cal';

// ───────────────────────────── types ─────────────────────────────

/** A bullet, or a bullet with bullets under it (ordered: numbered presses, done in that order). */
export type CalItem = string | { text: string; sub: string[]; ordered?: boolean };
export type CalTableId = 'tracks' | 'assign' | 'mc8-bank2' | 'mc8-bank2-mem02' | 'fallback-cc';
/** A paragraph, a bullet list, or one of CAL_TABLES (ticks: show the row tick boxes). */
export type CalBlock = string | { list: CalItem[] } | { table: CalTableId; ticks?: boolean };

export type CalField =
  | { id: string; kind: 'number'; label: string; min: number; max: number }
  | { id: string; kind: 'choice'; label: string; options: [value: string, label: string][] }
  | { id: string; kind: 'text'; label: string; max: number; rows?: number; placeholder?: string };

export type CalSlot = 'pre-calibration' | 'calibration';

/** What to press and what the display shows. Not in the source: written from the manual pages in `ref`. */
export interface CalNavBlock {
  title: string;
  ref: string;
  blocks: CalBlock[];
}

export interface CalStep {
  /** Step number in the source, 1–45. */
  n: number;
  /** Tick id, cal-01 … cal-45. Never changes. */
  id: string;
  /** Short name for the tick line (not in the source). */
  title: string;
  /** The step, in the source's words. */
  body: CalBlock[];
  /** This step ends in a WRITE: the destination to check before [ENTER]. */
  write?: 97 | 98;
  /** Where to press for this step (not in the source; never a value to set). */
  how?: string[];
  /** Things to type in or choose on this step. */
  fields?: CalField[];
  /** Fields from an earlier step, shown again here (step 33 shows the step 3 MIXER values). */
  recall?: string[];
  /** The step itself asks for a note: shown open, with this label. */
  noteAsk?: string;
  /** The backup upload that belongs to this step. */
  upload?: CalSlot;
  /** A hint that is not in the source (kept apart so it can be told from it). */
  added?: string;
  /** Text and tables that follow the step in the source. */
  after?: CalBlock[];
}

export interface CalSection {
  id: string;
  /** "0" … "12", or "Fallback". */
  label: string;
  title: string;
  /** The bracket in the source heading: where the settings are on the unit. */
  where?: string;
  /** Minutes, where the source gives them (only section 0 does). */
  minutes?: number;
  /** calibration = sections 0–11 (enough to build the memories); mc8 = section 12 and the fallback test. */
  part: 'calibration' | 'mc8';
  /** "Finding your way around": shown first in the section. */
  nav?: CalNavBlock;
  intro?: CalBlock[];
  /** A hint that is not in the source. */
  added?: string;
  /** One note box for the section's table (sections 4 and 8 have a table instead of numbered steps). */
  noteField?: CalField;
  fields?: CalField[];
  steps: CalStep[];
}

export interface CalTable {
  head: string[];
  rows: string[][];
  /** One tick id per row, for tables whose rows are work to do. */
  ticks?: string[];
  /** Column whose cell is a list joined with LIST_SEP (shown one per line). */
  listCol?: number;
}

/** The source separates the settings of one track with " · ". */
export const LIST_SEP = ' · ';

// ───────────────────────────── text helpers ─────────────────────────────

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Escaped HTML with **bold** → <strong> and `code` → <code>. */
export const calHtml = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
/** The same text without the markers. */
export const calPlain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');

// ───────────────────────────── MC8 bank 2 as the pedal shows it ─────────────────────────────

/**
 * The names on the MC8 screen in bank 2 (LOOPER) on the current plan, by plan key. The test of
 * 2026-11-15 ran on plan v11 (CAL_V11_NAMES). At the pedal the plan keys
 * I–O are page 2, switches A–G, so the page never shows those letters: b2() writes a button the
 * way it is found there. tests/mc8-display.test.ts checks the names against the plan.
 */
export const CAL_MC8_NAMES: Record<string, string> = {
  A: 'TRK1',
  B: 'TRK2',
  C: 'TRK3',
  D: 'TRK4',
  E: 'TRK5',
  F: 'ALL PLAY',
  G: 'UNDO',
  H: 'TAP',
  I: 'CLEAR',
  J: 'PLAY/STOP',
  K: 'MARK',
  L: 'BACK',
  M: 'REVERSE',
  N: 'FX HOLD',
  O: 'RHYTHM',
};
/** The names plan v11 had on page 1, switch H to page 2, switch F during the test of 2026-11-15. */
export const CAL_V11_NAMES = 'TAP, CLR1, CLR2, CLR3, CLR4, CLR5, STOP';
/** 'I' → 'page 2, switch A (CLEAR)' */
export const b2 = (key: string): string => buttonText(key, CAL_MC8_NAMES[key]);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ───────────────────────────── top of the page ─────────────────────────────

export const CAL_INTRO: string[] = [
  'You set a list of known values by hand on scratch memory **98** (a copy of memory 01) and back the unit up before and after. The two backups are then compared file by file, which shows exactly how the RC-505 stores each setting.',
  'With that, the five new memories (template, guitar loop, band layer, karaoke, practice) and the “Option A” ASSIGN map can be generated as files and written to the unit, instead of being entered knob by knob.',
  `Section 12 is a separate test on scratch memory **97**: you press the MC8 bank 2 buttons from ${b2('H')} to ${b2('O')} and note how each new ASSIGN target behaves.`,
  'Memories 97 and 98 are empty in the 2026-11-08 backup (no audio, factory settings).',
];

/** Not in the source: put together from what the steps use. */
export const CAL_NEEDS: string[] = [
  'The RC-505mkII, switched on, with nothing playing.',
  'This laptop, signed in to the rig site, and the USB cable that goes to the RC-505 (USB-B).',
  'Kali monitors and headphones turned down (step 1).',
  'For section 12 only: the guitar through the board, and the MC8 on bank 2.',
];

export const CAL_WARNINGS: string[] = [
  'Turn the Kali monitors and the headphones **DOWN** first. The PREFERENCE switch in step 9 can change output levels.',
  'Before every WRITE, read the destination number: it must say **98** (**97** in step 34). **Never WRITE to 01.**',
  'Never power off during “EXECUTING...”.',
  'Switching memory or powering off before WRITE loses all edits.',
  'Since 2026-11-15 the MC8 test runs in memory **02** and is never written: nothing left on this page needs a WRITE.',
];

/**
 * "Navigation used below" in the source: its five lines as written (`text`), each
 * with what to press and what the display shows (`sub`, from the manual), and two
 * lines the source does not have (`more`). WRITE in full is CAL_WRITE.
 */
export const CAL_NAV: { ref: string; items: { text: string; sub?: string[] }[]; more: string[] } = {
  ref: 'Owner’s Manual p.4, p.13-17',
  items: [
    {
      text: 'Menus: press the knob under a name to open it, turn the knob to change the value above it, [◀]/[▶] change page, [EXIT] goes back.',
      sub: [
        'The four knobs under the display are [1] to [4], left to right. Each belongs to the name the display shows above it.',
        'Hold a knob pressed while you turn it to change the value in bigger steps.',
        '[◀] and [▶] are below [EXIT] and [ENTER], right of the display. A small arrow at the top right of the display means there are more pages.',
        '[EXIT] a few times always gets you back to the play screen.',
      ],
    },
    { text: 'Track settings: press that track’s [TRACK] button (Parameter Guide p.2-3).' },
    {
      text: 'Memory settings: [LOOP] → TRACK / REC / PLAY / INPUT FX / TRACK FX / RHYTHM / NAME.',
      sub: [
        '[LOOP] is left of the display, under [MENU]. The first page shows TRACK, REC, PLAY on knobs [1] to [3].',
        'Press [▶] for the second page: INPUT and TRACK joined by a small “FX” line (INPUT FX on knob [1], TRACK FX on knob [2]), then RHYTHM on knob [3] and NAME on knob [4].',
      ],
    },
    {
      text: 'WRITE: [EXIT] + [ENTER] together → knob [1] (WRITE) → turn [1]-[4] to the destination number → [ENTER]. Never power off during “EXECUTING...”.',
      sub: ['Every press, and what the display shows each time: “How to WRITE” below.'],
    },
    { text: 'Switching memory or powering off before WRITE loses all edits.' },
  ],
  more: [
    'System settings: [MENU]. The first page shows INPUT, OUTPUT, MIXER; [▶] for the pages with CTL FUNC, ASSIGN, USB, MIDI and SETUP.',
    'There are three [EDIT] buttons: INPUT FX (top left, above its [A]-[D]), RHYTHM (right of the display, above [START/STOP]) and TRACK FX (top right, above its [A]-[D]).',
  ],
};

/** WRITE, spelled out once (Owner's Manual p.12). Every step that WRITEs shows writeReminder() and links here. */
export const CAL_WRITE: { id: string; title: string; ref: string; steps: string[]; notes: string[] } = {
  id: 'write-how',
  title: 'How to WRITE (save the memory)',
  ref: 'Owner’s Manual p.12',
  steps: [
    'Press [EXIT] and [ENTER] **at the same time**: the two buttons right of the display, with “WRITE” printed between them. The display says WRITE at the top and shows two pictures: **WRITE** on the left, **CLEAR** on the right.',
    'Press knob [1] (the one under the WRITE picture). **Never knob [3] or [4]**: they are under CLEAR, which erases a memory.',
    'The display now says “WRITE:ENTER” at the top right, with a memory number and its name below (for example `01 Memory01`). Turn any of the knobs [1]-[4] until the number is the destination.',
    'Read the number once more, then press [ENTER]. “EXECUTING...” shows while it saves: do not power off.',
  ],
  notes: [
    'If the screen only went back one step, [EXIT] landed first; if the MIXER screen appeared, [ENTER] landed first (press [EXIT]). Press both together again.',
    'To back out before [ENTER]: press [EXIT]. Nothing is written.',
    'Before a long pause, WRITE to 98 first. The unit can switch itself off when nobody touches it (AUTO OFF; from firmware 1.50 the default is 20 minutes), and edits that were not written are lost.',
  ],
};

/** The one-line reminder on each step that WRITEs. */
export const writeReminder = (dest: number) =>
  `[EXIT] + [ENTER] together → press knob [1] (WRITE; never [3] or [4], that is CLEAR) → turn a knob until the number says **${dest}** → [ENTER].`;

/** Source: "…skip it and note what the screen offered (write it in notes.txt next to the backup)". The notes are on the page instead. */
export const CAL_SKIP_RULE =
  'If an option below does not exist or will not take the value, skip it and note what the screen offered: open “Skipped / looked different” on that step and type it there.';

// ───────────────────────────── tables ─────────────────────────────

/**
 * Not in the source: MC8 bank 2 in memory 02 TEMPLATE, where the test runs since 2026-11-15,
 * by plan key (the tests compare these with the plan). Read from the generated MEMORY002A.RC0
 * (ASSIGN n = CC n; 8–14 are Option A, 1–7, 15 and 16 as in memory 01; track FX bank A slot A
 * loads off, TOGGLE, INSERT ALL). The page shows each row by page, switch and screen name.
 */
export const CAL_MEM02_ROWS: [keys: string, cc: string, target: string][] = [
  ['A-E', '1-5', 'TRK1-5 REC/PLY (unchanged). Track 1 and 2 record the guitar (INST1); track 3 only the MX28 (INST2)'],
  ['F', '6', 'ALL ST/STP'],
  ['G', '7', 'CUR.TRK UN/RED'],
  ['H', '8', '**CUR.TRK NUM** (TRACK1-TRACK5)'],
  ['I', '9', '**CUR.TRK CLEAR**: clears the current track, whichever it is (on plan v11 the switch was still named CLR1)'],
  ['J', '10', '**CUR.TRK PLY/STP**'],
  ['K', '11', '**CUR.TRK M.SET**'],
  ['L', '12', '**CUR.TRK M.BACK**'],
  ['M', '13', '**CUR.TRK REVERSE**'],
  ['N', '14', '**T FX A** (track FX bank A slot A = BEAT REPEAT, off at load, SW MODE TOGGLE, INSERT ALL)'],
  ['O', '15', 'RHYTHM ST/STP (unchanged from memory 01; not IN FX A here)'],
  ['EX-P', '16', 'CUR.TRK LEVEL'],
];
/** 'I' → ['p2 A', 'CLEAR']; the two rows that are not one button are written out. */
const mem02Where = (keys: string): [string, string] =>
  keys === 'A-E' ? [keyRangeShort('A', 'E'), 'TRK1 to TRK5'] : keys === 'EX-P' ? ['EX-P pedal', '—'] : [keyShort(keys), CAL_MC8_NAMES[keys]];

export const CAL_TABLES: Record<CalTableId, CalTable> = {
  tracks: {
    head: ['Track', 'Set'],
    listCol: 1,
    ticks: ['cal-trk-1', 'cal-trk-2', 'cal-trk-3', 'cal-trk-4', 'cal-trk-5'],
    rows: [
      ['1', 'PAN **L30** · PLAY LEVEL **120** · START MODE **FADE** · STOP MODE **LOOP** · PLAY MODE **SINGLE** · MEASURE **AUTO** · LOOP SYNC MODE **IMMEDIATE** · INPUT: **INST1 ON**, everything else OFF'],
      ['2', '1SHOT **ON** · STOP MODE **FADE** · DUB MODE **REPLACE1** · PLAY MODE **SINGLE** · LOOP SYNC MODE **LOOP LENGTH** · TEMPO SYNC MODE **PITCH** · INPUT: **MIC2 ON**, everything else OFF'],
      ['3', 'REVERSE **ON** · DUB MODE **REPLACE2** · FX **OFF** · MEASURE **4** (four measures) · TEMPO SYNC SPEED **DOUBLE** · BOUNCE IN **ON** · INPUT: **MIC1 + RHYTHM ON**, everything else OFF'],
      ['4', 'LOOP SYNC SW **OFF** · TEMPO SYNC SPEED **HALF** · INPUT: **INST2 ON**, everything else OFF'],
      ['5', 'TEMPO SYNC SW **OFF** · MEASURE **2** · INPUT: leave all ON'],
    ],
  },
  assign: {
    head: ['ASSIGN', 'TARGET', 'Also'],
    ticks: ['cal-asg-08', 'cal-asg-09', 'cal-asg-10', 'cal-asg-11', 'cal-asg-12', 'cal-asg-13', 'cal-asg-14', 'cal-asg-15'],
    rows: [
      ['8', '**CUR.TRK NUM**', 'TARGET MIN = lowest offered (track 1), MAX = highest (track 5)'],
      ['9', '**CUR.TRK CLEAR**', ''],
      ['10', '**CUR.TRK PLY/STP**', ''],
      ['11', '**CUR.TRK M.SET**', ''],
      ['12', '**CUR.TRK M.BACK**', ''],
      ['13', '**CUR.TRK REVERSE**', ''],
      ['14', '**T FX A**', ''],
      ['15', '**IN FX A**', ''],
    ],
  },
  'mc8-bank2': {
    head: ['Button', 'CC', 'Target in memory 97'],
    rows: [
      ['A-E', '1-5', 'TRK1-5 REC/PLY (unchanged)'],
      ['F', '6', 'ALL ST/STP'],
      ['G', '7', 'CUR.TRK UN/RED'],
      ['H', '8', '**CUR.TRK NUM**'],
      ['I', '9', '**CUR.TRK CLEAR** (no longer CLR1!)'],
      ['J', '10', '**CUR.TRK PLY/STP**'],
      ['K', '11', '**CUR.TRK M.SET**'],
      ['L', '12', '**CUR.TRK M.BACK**'],
      ['M', '13', '**CUR.TRK REVERSE**'],
      ['N', '14', '**T FX A** (track FX bank A slot A = BEAT SCATTER, factory)'],
      ['O', '15', '**IN FX A** (input FX bank A slot A = LPF, factory)'],
      ['EX-P', '16', 'CUR.TRK LEVEL'],
    ],
  },
  /** Not in the source: CAL_MEM02_ROWS as the pedal shows the buttons (page and switch, then the name on its screen). */
  'mc8-bank2-mem02': {
    head: ['Page, switch', 'Name on the MC8', 'CC', 'What it does in memory 02'],
    rows: CAL_MEM02_ROWS.map(([keys, cc, target]) => [...mem02Where(keys), cc, target]),
  },
  'fallback-cc': {
    head: ['Preset', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
    rows: [['CC 8 value', '0', '32', '64', '96', '127', '1', '2', '3', '4']],
  },
};

// ───────────────────────────── fields ─────────────────────────────

const YES_NO: [string, string][] = [
  ['yes', 'Yes'],
  ['no', 'No'],
];
const FX_SEEN: [string, string][] = [
  ['held', 'On only while held'],
  ['stays-on', 'Turns on and stays on'],
  ['nothing', 'Nothing'],
];
const TRACK_SEEN: [string, string][] = [
  ['1', '1'],
  ['2', '2'],
  ['3', '3'],
  ['4', '4'],
  ['5', '5'],
  ['other', 'Other'],
];

const NOTE_MAX = 2000;

/** The nine MIXER screen values of step 3, in the source's order. */
export const MIXER_FIELDS: CalField[] = (
  [
    ['mix-mic1-in', 'MIC1 IN'],
    ['mix-mic2-in', 'MIC2 IN'],
    ['mix-inst1-in', 'INST1 IN'],
    ['mix-inst2-in', 'INST2 IN'],
    ['mix-main-out', 'MAIN OUT'],
    ['mix-loop-out', 'LOOP OUT'],
    ['mix-rhythm-out', 'RHYTHM OUT'],
    ['mix-phones-out', 'PHONES OUT'],
    ['mix-master-out', 'MASTER OUT'],
  ] as const
).map(([id, label]) => ({ id, kind: 'number' as const, label, min: 0, max: 999 }));

const FALLBACK_PRESETS = CAL_TABLES['fallback-cc'].head.slice(1);
const FALLBACK_VALUES = CAL_TABLES['fallback-cc'].rows[0].slice(1);

// ───────────────────────────── sections and steps ─────────────────────────────

const WRITE_98: CalBlock[] = ['WRITE to 98.'];

/**
 * "Finding your way around" for sections 6 (INPUT FX) and 7 (TRACK FX): the same
 * layout on the two FX corners of the panel.
 *
 * From the manuals: the panel presses (Owner's Manual p.4-5, p.11, p.16), the
 * LOOP screen (p.13) and the names of the settings (Parameter Guide p.5-6).
 * Not in the manuals: a picture of the bank settings screen, and which page of
 * an effect holds SW, SW MODE and INSERT. The text says so where it matters.
 */
const fxNav = (kind: 'INPUT' | 'TRACK'): CalNavBlock => {
  const fx = `${kind} FX`;
  const input = kind === 'INPUT';
  return {
    title: 'Finding your way around',
    ref: input ? 'Owner’s Manual p.4, p.11, p.13, p.16 · Parameter Guide p.5' : 'Owner’s Manual p.5, p.11, p.13, p.16 · Parameter Guide p.6, p.43',
    blocks: [
      `${fx} has four banks (A-D), and each bank has four effects (the slots A-D in the steps). The top line of the display says which one you are on, bank first: “${fx}:FX A-B” is bank A, effect B; “B-A” is bank B, effect A.`,
      input
        ? 'Use the INPUT FX corner (top left): its [EDIT] button, printed “FX BANK: HOLD”, and the [A] [B] [C] [D] buttons below it. The [EDIT] buttons by RHYTHM and TRACK FX are different buttons.'
        : 'Same layout as section 6, on the TRACK FX corner (top right): its own [EDIT] button, printed “FX BANK: HOLD”, and its own [A] [B] [C] [D]. The letters on the left belong to INPUT FX.',
      {
        list: [
          {
            text: 'Open one effect (its FX TYPE and values, SW MODE, INSERT, SW):',
            ordered: true,
            sub: [
              'Press [EDIT] once. The display shows the effect you were on last.',
              'Hold [EDIT] down and at once press the effect’s letter, then let both go. Do not wait before pressing the letter: if a letter turns blue, you are choosing banks instead (see “Change bank”).',
              `The top line shows the bank and then that letter, for example “${fx}:FX A-B”. The first page has FX TYPE on knob [1] and that type’s values on the other knobs.`,
              '[▶] and [◀] go through the effect’s other pages: more values, and SW, SW MODE and INSERT. The manuals do not show which page each is on.',
              'Another effect in the same bank: hold [EDIT] and press its letter.',
            ],
          },
          {
            text: 'Change bank:',
            ordered: true,
            sub: [
              'Hold [EDIT] until one of [A]-[D] lights blue. The blue one is the bank you are in, and the letters now choose the bank.',
              'Press the letter of the bank you want. It lights blue.',
              'Press [EDIT] once, briefly, to finish. The letters are effects again, and the top line starts with the new bank (for example “C-A”).',
            ],
          },
          {
            text: 'The bank settings (MODE, FX TARGET, SW, BANK, and FX A-D on/off):',
            ordered: true,
            sub: [
              '[EXIT] until the play screen, then [LOOP] (left of the display, under [MENU]). The display says LOOP and shows TRACK, REC, PLAY.',
              'Press [▶] once. It now shows INPUT and TRACK joined by a small “FX” line, then RHYTHM and NAME.',
              `Press knob ${input ? '[1], the one under INPUT' : '[2], the one under TRACK'}.`,
              'Find these names above the knobs, on this page and the next ([▶]): FX A, FX B, FX C, FX D (each OFF or ON), BANK, SW, MODE (SINGLE or MULTI) and FX TARGET. Turn the knob under a name to change it.',
              'If the display offers a choice first instead, press the knob under the one for the bank (the Parameter Guide calls this group “BANK A-D” and the single effects “FX A-D”).',
              'MODE, FX TARGET and SW are kept per bank: set BANK to the bank you are working on before you change them.',
            ],
          },
          {
            text: 'Turn an effect on or off:',
            sub: [
              'On the bank settings: the knob under FX A (or B, C, D). The same switch is called SW in the effect’s own pages.',
              'Or press its letter on its own: lit red or pink is on, unlit is off. With SW MODE = MOMENT it is on only while you hold the button.',
              'A letter pressed on its own always switches that effect. To look at an effect without switching it, use [EDIT] + letter.',
            ],
          },
        ],
      },
      'Where a step says TYPE for the effect itself (REVERB, LPF, BEAT REPEAT…), the display says FX TYPE.',
      ...(input
        ? []
        : [
            'BEAT SCATTER, BEAT REPEAT, BEAT SHIFT and VINYL FLICK are Track FX only, and while MODE is MULTI they can only be chosen on effect A. BEAT SCATTER, BEAT REPEAT and BEAT SHIFT each have a value of their own called TYPE, on the knob next to FX TYPE. INSERT offers ALL or TRACK1-5 here.',
          ]),
      'Showing “B-A” when you want “A-B”? You are in bank B. Change bank to A (hold [EDIT] until a letter is blue, press [A], press [EDIT]), then hold [EDIT] and at once press [B].',
      'The manuals name the bank settings but print no picture of that screen. If it looks different (other names, or something to choose first), type what the top line and the names say into the step’s note box.',
    ],
  };
};

export const CAL_SECTIONS: CalSection[] = [
  {
    id: 'sec-0',
    label: '0',
    title: 'Before you start',
    minutes: 5,
    part: 'calibration',
    steps: [
      {
        n: 1,
        id: 'cal-01',
        title: 'Monitors and headphones down',
        body: ['Turn the Kali monitors and the headphones DOWN (the PREFERENCE switch in step 9 can change output levels).'],
      },
      { n: 2, id: 'cal-02', title: 'Nothing playing, nothing unsaved', body: ['Make sure no tracks are playing and nothing is unsaved.'] },
      {
        n: 3,
        id: 'cal-03',
        title: 'MIXER values as they are now',
        body: [
          'Type the MIXER screen values into the boxes below ([ENTER] on the play screen, [◀]/[▶] pages): MIC1 IN, MIC2 IN, INST1 IN, INST2 IN, MAIN OUT, LOOP OUT, RHYTHM OUT, PHONES OUT, MASTER OUT. You restore these in step 33.',
        ],
        fields: MIXER_FIELDS,
      },
      {
        n: 4,
        id: 'cal-04',
        title: 'Pre-calibration backup',
        body: [
          '**Pre-calibration backup:**',
          {
            list: [
              '[MENU] → [▶] to the page with USB → knob [2] (USB) → turn knob [1] STORAGE to “PREPARING...”.',
              'USB cable to the laptop.',
              'Copy the whole `ROLAND` folder from the “BOSS RC-505mkII” drive into a new folder on the laptop named `RC505mk2_<YYYYMMDD_HHMM>_pre-calibration` (Documents is a good place), so the copy is `RC505mk2_<YYYYMMDD_HHMM>_pre-calibration\\ROLAND`.',
              'Eject the drive in Windows → [EXIT] on the unit (STORAGE back to OFF).',
            ],
          },
        ],
        fields: [{ id: 'folder-pre', kind: 'text', label: 'Name of the folder you made', max: 160, placeholder: 'RC505mk2_20261116_1930_pre-calibration' }],
        upload: 'pre-calibration',
      },
    ],
  },
  {
    id: 'sec-1',
    label: '1',
    title: 'Make memory 98 from memory 01',
    part: 'calibration',
    steps: [
      { n: 5, id: 'cal-05', title: 'Load memory 01', body: ['On the play screen turn knob [1] to memory **01**.'] },
      {
        n: 6,
        id: 'cal-06',
        title: 'WRITE memory 01 to 98',
        write: 98,
        body: [
          'WRITE: press [EXIT] and [ENTER] together → press knob [1] (under WRITE on the display) → turn the knobs until the destination shows **98** → [ENTER]. Check the play screen now shows **98**; if it still shows 01, turn knob [1] to 98.',
        ],
      },
      {
        n: 7,
        id: 'cal-07',
        title: 'Name it CAL98',
        how: ['[LOOP] → [▶] → knob [4], under NAME.'],
        body: ['[LOOP] → NAME: make the name `CAL98` (knob [4] moves the cursor, knob [3] picks the character, press knob [1] to delete the extra characters). [EXIT].'],
      },
      {
        n: 8,
        id: 'cal-08',
        title: 'WRITE to 98',
        write: 98,
        body: ['WRITE again to **98** (same as step 6; check the destination says 98, NOT 01). The procedure repeats this WRITE to 98 after each section.'],
      },
    ],
  },
  {
    id: 'sec-2',
    label: '2',
    title: 'System PREFERENCES',
    where: 'MENU, saved automatically, no WRITE',
    part: 'calibration',
    steps: [
      {
        n: 9,
        id: 'cal-09',
        title: 'PREFERENCE: MIC, MAIN, PHONES, RHYTHM to MEMORY',
        body: [
          {
            list: [
              { text: '[MENU] → INPUT → SETUP → [▶] to PREFERENCE:', sub: ['MIC = **MEMORY** (INST1 and INST2 stay SYSTEM).'] },
              { text: '[MENU] → OUTPUT → SETUP → [▶] to PREFERENCE:', sub: ['MAIN = **MEMORY**, PHONES = **MEMORY**, RHYTHM = **MEMORY** (SUB1, SUB2, MFX stay SYSTEM).'] },
            ],
          },
          'Leave CTL FUNC → PREFERENCE alone.',
        ],
      },
    ],
  },
  {
    id: 'sec-3',
    label: '3',
    title: 'Input, output and mixer settings in memory 98',
    where: 'now per memory',
    part: 'calibration',
    steps: [
      {
        n: 10,
        id: 'cal-10',
        title: 'MIC2 dynamics and EQ',
        body: [{ list: ['[MENU] → INPUT → DYNAMICS: MIC2 COMP = **25**, MIC2 NS = **15**.', '[MENU] → INPUT → EQ → MIC2: SW = **ON**, LO CUT = **100 Hz**.'] }],
      },
      {
        n: 11,
        id: 'cal-11',
        title: 'Output routing',
        body: [
          '[MENU] → OUTPUT → ROUTING:',
          {
            list: [
              'PHONES OUT → SW = **INDIVIDUAL**.',
              'PHONES MONITOR = **OFF**.',
              'TRACK → MAIN: track **5 OFF** (1-4 stay ON).',
              'TRACK → PHONES: tracks **1 and 3 ON**, tracks 2, 4, 5 **OFF**.',
              'INPUT/RHYTHM → MAIN: RHYTHM **OFF** (all inputs stay ON).',
              'INPUT/RHYTHM → PHONES: MIC2 **OFF**, RHYTHM **ON** (other inputs ON).',
            ],
          },
        ],
      },
      { n: 12, id: 'cal-12', title: 'Mixer levels', body: ['[MENU] → MIXER: RHYTHM OUT = **77**, PHONES OUT = **63**, MIC2 IN = **88**.'] },
      { n: 13, id: 'cal-13', title: 'WRITE to 98', write: 98, body: WRITE_98 },
    ],
  },
  {
    id: 'sec-4',
    label: '4',
    title: 'Tracks',
    where: 'press the track’s [TRACK] button; [◀]/[▶] for pages',
    part: 'calibration',
    intro: [
      'Change only what is listed; everything else stays as it is.',
      { table: 'tracks', ticks: true },
      'INPUT: turn knob [1] to pick the source, press knob [1] to toggle it.',
      'If track 4’s LOOP SYNC OFF hides the MEASURE/MODE lines, that is expected.',
    ],
    noteField: { id: 'note-tracks', kind: 'text', label: 'Skipped / looked different in the track table', max: NOTE_MAX, rows: 3 },
    steps: [{ n: 14, id: 'cal-14', title: 'WRITE to 98', write: 98, body: WRITE_98 }],
  },
  {
    id: 'sec-5',
    label: '5',
    title: 'REC, PLAY, RHYTHM',
    part: 'calibration',
    steps: [
      {
        n: 15,
        id: 'cal-15',
        title: 'REC, PLAY and RHYTHM settings',
        noteAsk: 'If BEAT cannot change for this pattern, type what it shows',
        how: [
          '[LOOP] opens on the page with TRACK, REC, PLAY: knob [2] is REC, knob [3] is PLAY. [◀]/[▶] for the pages inside each.',
          'RHYTHM [EDIT] is the button right of the display, above [START/STOP] (not the [EDIT] buttons in the two FX corners).',
        ],
        body: [
          {
            list: [
              '[LOOP] → REC: REC ACTION = **REC->DUB** (leave the rest).',
              {
                text: '[LOOP] → PLAY:',
                sub: [
                  'S.TRK CHANGE = **LOOP END**',
                  'FADE TIME IN = **4MEAS**, FADE TIME OUT = **1MEAS**',
                  'ALL START TRK: tracks **1, 2, 3 ON**, 4 and 5 **OFF**',
                  'ALL STOP TRK: tracks **4, 5 ON**, 1, 2, 3 **OFF**',
                  'LOOP LENGTH = **8**',
                  'SPEED CHANGE = **LOOP END**',
                  'SYNC ADJUST = **BEAT**',
                ],
              },
              {
                text: 'RHYTHM [EDIT] (do not start the rhythm):',
                sub: [
                  'GENRE **METAL**, PATTERN **2XBD2**, VARIATION **C**, KIT **JAZZ**',
                  'BEAT **3/4** (if BEAT cannot change for this pattern, note what it shows)',
                  'START TRIG **BEFORE LOOP**, STOP TRIG **REC END**',
                  'INTRO REC **ON**, INTRO PLAY **OFF**, ENDING **ON**, FILL **OFF**',
                  'VAR.CHANGE **LOOP END**',
                ],
              },
            ],
          },
        ],
      },
      { n: 16, id: 'cal-16', title: 'WRITE to 98', write: 98, body: WRITE_98 },
    ],
  },
  {
    id: 'sec-6',
    label: '6',
    title: 'Input FX',
    where: '[LOOP] → INPUT FX; slot pages via [EDIT] + [A]-[D]',
    part: 'calibration',
    // The source's three lines here (BANK page; per slot; change bank on the panel) are the nav block, corrected.
    nav: fxNav('INPUT'),
    steps: [
      {
        n: 17,
        id: 'cal-17',
        title: 'Input FX bank A',
        how: [
          'MODE and FX TARGET: the bank settings ([LOOP] → [▶] → knob [1]), with BANK showing A.',
          'Slots A-D: hold INPUT FX [EDIT] and at once press the letter. The top line must say A-A, A-B, A-C, A-D in turn.',
          'Slot A ON: the “bank page” in this step is the bank settings: turn the knob under FX A to ON there.',
          'INSERT and CARRIER list INST1-L, INST1-R, INST2-L, INST2-R only while STEREO LINK is off ([MENU] → INPUT → SETUP; Parameter Guide p.5, p.9). If yours shows just INST1 and INST2, that is why: leave STEREO LINK alone and note what the screen offered.',
        ],
        body: [
          '**Bank A:** MODE **SINGLE**, FX TARGET **C**.',
          {
            list: [
              'Slot A: TYPE **REVERB**, SW MODE **TOGGLE**, INSERT **MIC2**, TIME **6.0s**, E.LEVEL **70**, and slot A **ON** (FX A = ON on the bank page).',
              'Slot B: TYPE **HRM MANUAL**, SW MODE **MOMENT**, INSERT **MIC1**, VOICE **-3RD**, KEY **E (C#m)**.',
              'Slot C: TYPE **VOCODER**, INSERT **MIC1**, CARRIER **INST2-L**.',
              'Slot D: TYPE **ISOLATOR**, INSERT **INST2-R**, BAND **MIDDLE**.',
            ],
          },
        ],
      },
      { n: 18, id: 'cal-18', title: 'Input FX bank B', body: ['**Bank B:** change nothing (control).'] },
      {
        n: 19,
        id: 'cal-19',
        title: 'Input FX bank C',
        how: [
          'Change bank to C: hold INPUT FX [EDIT] until a letter lights blue, press [C], press [EDIT].',
          'Then hold [EDIT] and at once press [A]. The top line must say “INPUT FX:FX C-A”.',
        ],
        body: ['**Bank C:** slot A: TYPE **LPF**, SW MODE **MOMENT**, INSERT **INST1-L**, CUTOFF **20**, RESONANCE **80**.'],
      },
      {
        n: 20,
        id: 'cal-20',
        title: 'Input FX bank D',
        how: [
          'Change bank to D (hold INPUT FX [EDIT] until blue, [D], [EDIT]). For each slot hold [EDIT] + its letter (top line D-A … D-D) and change only FX TYPE, on knob [1].',
          'Bank SW is the setting called SW on the bank settings ([LOOP] → [▶] → knob [1]). Check that BANK there says D before you flip SW.',
        ],
        body: [
          '**Bank D:** slot A **TAPE ECHO2**, slot B **ROLL2**, slot C **FREEZE**, slot D **GRANULAR DELAY** (types only). Bank SW: flip it to the opposite of what it shows and note which way it was.',
        ],
        fields: [
          {
            id: 's20-bank-sw',
            kind: 'choice',
            label: 'Bank D SW before you flipped it',
            options: [
              ['on', 'It showed ON (now OFF)'],
              ['off', 'It showed OFF (now ON)'],
              ['other', 'Something else'],
            ],
          },
        ],
      },
      { n: 21, id: 'cal-21', title: 'WRITE to 98', write: 98, body: WRITE_98 },
    ],
  },
  {
    id: 'sec-7',
    label: '7',
    title: 'Track FX',
    where: '[LOOP] → TRACK FX; same layout',
    part: 'calibration',
    nav: fxNav('TRACK'),
    steps: [
      {
        n: 22,
        id: 'cal-22',
        title: 'Track FX bank A',
        added: 'Worth a note: which LENGTH value turned out to be the shortest.',
        how: [
          'MODE: the bank settings ([LOOP] → [▶] → knob [2], under TRACK), with BANK showing A.',
          'Slots: hold TRACK FX [EDIT] and at once press the letter (top line A-A … A-D). The effect name after “Slot” goes in FX TYPE on knob [1].',
          'Slot A’s second “TYPE” (MIX) is BEAT REPEAT’s own TYPE, on the knob next to FX TYPE; LENGTH is beside it.',
          'LENGTH: THRU, at the far left, is not a length; it means no repeat. The note lengths come after it, longest first, so the shortest is the last one: turn the knob all the way to the right (Parameter Guide p.43).',
        ],
        body: [
          '**Bank A:** MODE **MULTI** (in MULTI the beat FX can only go on slot A).',
          {
            list: [
              'Slot A: **BEAT REPEAT**, SW MODE **TOGGLE**, INSERT **TRACK1**, TYPE **MIX**, LENGTH = the shortest value.',
              'Slot B: **LPF**, INSERT **TRACK2**.',
              'Slot C: **ISOLATOR**, INSERT **TRACK3**, BAND **HIGH**.',
              'Slot D: **REVERB**, INSERT **TRACK5**.',
            ],
          },
        ],
      },
      {
        n: 23,
        id: 'cal-23',
        title: 'Track FX bank B',
        how: [
          'Change bank to B: hold TRACK FX [EDIT] until a letter lights blue, press [B], press [EDIT].',
          'MODE and FX TARGET: the bank settings ([LOOP] → [▶] → knob [2]), with BANK showing B.',
          'Slot A: hold TRACK FX [EDIT] + [A] (top line B-A). The “TYPE” (P3) is BEAT SCATTER’s own TYPE, on the knob next to FX TYPE.',
        ],
        body: ['**Bank B:** MODE MULTI, FX TARGET **D**. Slot A: **BEAT SCATTER**, SW MODE **MOMENT**, INSERT **ALL**, TYPE **P3**.'],
      },
      {
        n: 24,
        id: 'cal-24',
        title: 'Track FX bank C',
        how: ['Change bank to C (hold TRACK FX [EDIT] until blue, [C], [EDIT]), then hold [EDIT] + [A]: the top line must say “TRACK FX:FX C-A”.'],
        body: ['**Bank C:** slot A **VINYL FLICK**, FLICK **80**.'],
      },
      {
        n: 25,
        id: 'cal-25',
        title: 'Track FX bank D',
        noteAsk: 'If SINGLE is refused or slot A changes type, type what happened',
        how: [
          'Change bank to D (hold TRACK FX [EDIT] until blue, [D], [EDIT]), then hold [EDIT] + [A] (top line D-A) and set FX TYPE.',
          'MODE: the bank settings ([LOOP] → [▶] → knob [2]), with BANK showing D. Afterwards open D-A again and look at FX TYPE.',
        ],
        body: ['**Bank D:** slot A **BEAT SHIFT**, then MODE **SINGLE**. If SINGLE is refused or slot A changes type, note it.'],
      },
      { n: 26, id: 'cal-26', title: 'WRITE to 98', write: 98, body: WRITE_98 },
    ],
  },
  {
    id: 'sec-8',
    label: '8',
    title: 'ASSIGN',
    where: 'per memory; [MENU] → ASSIGN → ASSIGN n → TARGET page',
    part: 'calibration',
    nav: {
      title: 'Finding your way around',
      ref: 'Owner’s Manual p.4, p.17 · Parameter Guide p.24-28',
      blocks: [
        {
          list: [
            'Press [MENU], then [▶] until ASSIGN shows; press the knob under it and open the ASSIGN number you want (8 to 15). The manuals do not picture these screens: if the way in looks different, note it.',
            'Each ASSIGN has, in this order: SW, SOURCE, SOURCE MODE, SOURCE ACT. LO, SOURCE ACT. HI, TARGET, TARGET MIN, TARGET MAX. Press [▶] until TARGET shows and turn the knob under it.',
            'The TARGET list is long. Hold the knob pressed while you turn it to move in bigger steps. In the Parameter Guide’s list the CUR.TRK names come after the TRK1-5 ones, then IN FX, then T FX.',
            'T FX A and IN FX A: take the plain name with nothing after the A. Not T FX AA / IN FX AA (those are fixed to bank A, effect A), and not the ones ending in CTL, TYPE, SW MODE or PRM.',
          ],
        },
      ],
    },
    intro: [
      'Sources stay as copied from 01 (ASSIGN n = MIDI CC#n, SW ON, MOMENT, 0/127). Change only TARGET:',
      { table: 'assign', ticks: true },
      'ASSIGN 1-7 and 16 stay unchanged.',
    ],
    added: 'There is no WRITE in this section: step 30 saves these. Do not change memory before then.',
    noteField: { id: 'note-assign', kind: 'text', label: 'Skipped / looked different in the ASSIGN table', max: NOTE_MAX, rows: 3 },
    steps: [],
  },
  {
    id: 'sec-9',
    label: '9',
    title: 'Final state and WRITE',
    part: 'calibration',
    intro: ['Do these last, in this order, touching nothing else afterwards:'],
    steps: [
      {
        n: 27,
        id: 'cal-27',
        title: 'Input FX bank = C',
        how: [
          'On the screen: [LOOP] → [▶] → knob [1] (under INPUT) → turn the knob under BANK.',
          'Or on the panel, which does the same: hold INPUT FX [EDIT] until a letter lights blue, press the bank’s letter, press [EDIT]. The top line then starts with that bank (“INPUT FX:FX C-…”).',
        ],
        body: ['[LOOP] → INPUT FX → BANK = **C**.'],
      },
      {
        n: 28,
        id: 'cal-28',
        title: 'Track FX bank = B',
        how: [
          'On the screen: [LOOP] → [▶] → knob [2] (under TRACK) → turn the knob under BANK.',
          'Or on the panel: hold TRACK FX [EDIT] until a letter lights blue, press the bank’s letter, press [EDIT]. The top line then starts with that bank (“TRACK FX:FX B-…”).',
        ],
        body: ['[LOOP] → TRACK FX → BANK = **B**.'],
      },
      {
        n: 29,
        id: 'cal-29',
        title: 'Current track = TRACK4',
        how: [
          '[LOOP] → knob [3] (under PLAY) → find CURRENT TRACK ([▶] if it is not on the first page) → turn the knob under it.',
          'To check, read CURRENT TRACK on that same page. The manual’s other check does not work on this unit: [EXIT] on the play screen should make the stop button [■] of the current track blink green, but nothing blinked (firmware 1.50, tried 2026-11-15).',
        ],
        body: ['[LOOP] → PLAY → CURRENT TRACK = **TRACK4**.'],
      },
      { n: 30, id: 'cal-30', title: 'Final WRITE to 98', write: 98, body: ['WRITE to **98**. Check the destination says 98 before pressing [ENTER].'] },
    ],
  },
  {
    id: 'sec-10',
    label: '10',
    title: 'Calibration backup',
    part: 'calibration',
    steps: [
      {
        n: 31,
        id: 'cal-31',
        title: 'Calibration backup',
        body: [
          {
            list: [
              'Storage mode as in step 4.',
              'Copy the whole `ROLAND` folder into a new folder on the laptop named `RC505mk2_<YYYYMMDD_HHMM>_calibration`, so the copy is `RC505mk2_<YYYYMMDD_HHMM>_calibration\\ROLAND`.',
              'Anything skipped or shown differently goes in the step notes on this page; they take the place of the notes.txt file.',
              'Eject, [EXIT].',
            ],
          },
        ],
        fields: [{ id: 'folder-cal', kind: 'text', label: 'Name of the folder you made', max: 160, placeholder: 'RC505mk2_20261116_2015_calibration' }],
        upload: 'calibration',
      },
    ],
  },
  {
    id: 'sec-11',
    label: '11',
    title: 'Put the system back',
    part: 'calibration',
    added:
      'Decided 2026-11-15: the four PREFERENCEs (MIC, MAIN, PHONES, RHYTHM) stay at MEMORY, so the new memories 02–06 bring their own settings. Nothing in this section is needed: memory 01 shows its own values (PHONES OUT and MASTER OUT may say 100), nothing is fixed or written there, and memory 01 is replaced later together with MC8 plan v12.',
    steps: [
      {
        n: 32,
        id: 'cal-32',
        title: 'PREFERENCE back to SYSTEM',
        added: 'Not needed since 2026-11-15: leave the PREFERENCEs at MEMORY (see the note above). No tick needed.',
        body: [{ list: ['[MENU] → INPUT → SETUP → PREFERENCE: MIC = **SYSTEM**.', '[MENU] → OUTPUT → SETUP → PREFERENCE: MAIN, PHONES, RHYTHM = **SYSTEM**.'] }],
      },
      {
        n: 33,
        id: 'cal-33',
        title: 'Load memory 01 and check the system settings',
        recall: MIXER_FIELDS.map((f) => f.id),
        body: [
          'Load memory **01**. Check against your step-3 notes:',
          { list: ['MIXER values.', 'ROUTING → PHONES OUT = MAIN (not INDIVIDUAL).', 'MIC2 COMP OFF, MIC2 EQ SW OFF.'] },
          'Fix anything that changed (these are system settings, no WRITE).',
        ],
      },
    ],
  },
  {
    id: 'sec-12',
    label: '12',
    title: 'MC8 test',
    where: 'memory 97: factory tracks + the new targets',
    part: 'mc8',
    intro: ['Memory 98’s odd track settings would get in the way, so the test uses a second scratch memory with factory tracks.'],
    added: 'Added 2026-11-15: the answers here only change ASSIGN settings. Memories 02–06 are regenerated from them afterwards and loaded again the same way (/gear/rc505/memories).',
    fields: [
      {
        id: 's12-mc8',
        kind: 'choice',
        label: `Does the RC-505 answer the MC8? Step 35: bank 2, ${b2('A')} should start track 1 recording.`,
        options: [
          ['works', 'Yes, it records'],
          ['ignored', 'No, the RC-505 ignores the MC8'],
        ],
      },
      { id: 's12-mc8-note', kind: 'text', label: 'What you saw or tried (optional)', max: NOTE_MAX, rows: 2 },
    ],
    steps: [
      {
        n: 34,
        id: 'cal-34',
        title: 'Make memory 97 from memory 01',
        write: 97,
        body: [
          'Load memory **01**, set ASSIGN 8-15 targets exactly as in section 8 (the ASSIGN table, shown again here), then WRITE to **97** (check the destination says 97). Memory 01 itself stays untouched: never WRITE to 01 here.',
          { table: 'assign' },
        ],
        after: [
          'In memory 97, MC8 **bank 2** sends this (all on ch 8, Press = 127, Release = 0):',
          { table: 'mc8-bank2' },
          'The current track is marked in TRACK STATUS on the play screen (Owner’s Manual p.8). Write down what happens at each step.',
        ],
      },
      { n: 35, id: 'cal-35', title: 'Record three short loops', body: ['Record short guitar loops: **A** (track 1), **B** (track 2), **C** (track 3).'] },
      {
        n: 36,
        id: 'cal-36',
        title: 'NUM with 127/0 (button H)',
        noteAsk: 'Anything else you saw (optional)',
        body: [
          '**NUM with 127/0:** hold **H** and look at the current track, then release and look again.',
          { list: ['Press shows 5 and release shows 1: the value is mapped (127 = MAX, 0 = MIN).', 'Anything else (no change, step by one, stays on 5): note it.'] },
        ],
        fields: [
          {
            id: 's36-num',
            kind: 'choice',
            label: 'Current track while holding H, then after releasing',
            options: [
              ['5-then-1', '5, then 1'],
              ['no-change', 'No change'],
              ['steps-by-one', 'Steps by one'],
              ['stays-on-5', 'Stays on 5'],
              ['other', 'Other'],
            ],
          },
        ],
      },
      {
        n: 37,
        id: 'cal-37',
        title: 'CLEAR (button I)',
        noteAsk: 'Anything else you saw (optional)',
        body: [
          '**CLEAR:** make track 3 current by pressing its [TRACK] button, then press **I**.',
          { list: ['Track 3 clears: the target works.', 'Also: did recording on A/B/C already make that track current? Look before pressing [TRACK].'] },
        ],
        fields: [
          { id: 's37-rec-current', kind: 'choice', label: 'Before pressing [TRACK]: did recording on A/B/C already make that track current?', options: YES_NO },
          { id: 's37-cleared', kind: 'choice', label: 'Did track 3 clear when you pressed I?', options: YES_NO },
        ],
      },
      {
        n: 38,
        id: 'cal-38',
        title: 'PLY/STP (button J)',
        noteAsk: 'Anything else you saw (optional)',
        body: ['**PLY/STP:** with track 2 current, press **J** (stops?) and **J** again (restarts? at once or on the bar?).'],
        fields: [
          { id: 's38-stops', kind: 'choice', label: 'First press of J: did track 2 stop?', options: YES_NO },
          {
            id: 's38-restarts',
            kind: 'choice',
            label: 'Second press of J: did it restart?',
            options: [
              ['at-once', 'Yes, at once'],
              ['on-the-bar', 'Yes, on the bar'],
              ['no', 'No'],
            ],
          },
        ],
      },
      {
        n: 39,
        id: 'cal-39',
        title: 'MARK (buttons K and L)',
        noteAsk: 'Anything else you saw (optional)',
        body: ['**MARK:** on track 1 overdub once (**A**, play, **A**), press **K** (mark), overdub again, press **L**. Expected: back to the first-overdub state.'],
        fields: [{ id: 's39-back', kind: 'choice', label: 'After L: back to the first-overdub state?', options: YES_NO }],
      },
      {
        n: 40,
        id: 'cal-40',
        title: 'REVERSE (button M)',
        noteAsk: 'Anything else you saw (optional)',
        body: [
          '**REVERSE:** press and release **M**.',
          { list: ['Reverses on press and back on release: level-based.', 'Stays reversed until the next press: edge toggle.', 'Press **M** again to undo.'] },
        ],
        fields: [
          {
            id: 's40-reverse',
            kind: 'choice',
            label: 'What M did',
            options: [
              ['level', 'Reversed on press, back on release (level-based)'],
              ['edge', 'Stayed reversed until the next press (edge toggle)'],
              ['nothing', 'Nothing'],
            ],
          },
        ],
      },
      {
        n: 41,
        id: 'cal-41',
        title: 'FX behaviour (buttons N and O)',
        noteAsk: 'Anything else you saw (optional)',
        added: 'Read SW MODE on the screen before each try, so you know which line below you are answering.',
        how: [
          'Track FX A: hold TRACK FX [EDIT] and at once press its [A], then [▶] to the page with SW MODE. The top line should say “TRACK FX:FX A-A”.',
          'Input FX A: the same with INPUT FX [EDIT] and its [A] (“INPUT FX:FX A-A”).',
          'If a top line starts with another bank letter, note it: N and O work on effect A of whichever bank is selected (Parameter Guide p.25-26).',
        ],
        body: [
          '**FX behaviour:** with loops playing, hold **N** for 2 s, then release.',
          { list: ['On only while held: level-based (127 on / 0 off).', 'Turns on and stays on: edge toggle.'] },
          'Then change track FX bank A slot A SW MODE (MOMENT ↔ TOGGLE) on the panel (do NOT write) and repeat. Repeat the pair with **O** while playing guitar (IN FX A, LPF).',
        ],
        fields: [
          { id: 's41-n-moment', kind: 'choice', label: 'N (track FX A) with SW MODE = MOMENT', options: FX_SEEN },
          { id: 's41-n-toggle', kind: 'choice', label: 'N (track FX A) with SW MODE = TOGGLE', options: FX_SEEN },
          { id: 's41-o-moment', kind: 'choice', label: 'O (input FX A) with SW MODE = MOMENT', options: FX_SEEN },
          { id: 's41-o-toggle', kind: 'choice', label: 'O (input FX A) with SW MODE = TOGGLE', options: FX_SEEN },
        ],
      },
      {
        n: 42,
        id: 'cal-42',
        title: 'Leave memory 97 without writing',
        added: 'If step 36 was not “5 then 1”, do the fallback test below first (it runs in memory 97), or load 97 again afterwards: it was written in step 34.',
        body: ['Leave memory 97 without writing (turn knob [1] to 01). The loops are discarded.'],
      },
    ],
  },
  {
    id: 'sec-fallback',
    label: 'Fallback',
    title: 'Fallback NUM test',
    where: 'only if step 36 was not “5 then 1”',
    part: 'mc8',
    steps: [
      {
        n: 43,
        id: 'cal-43',
        title: 'Make nine test presets on the MC8',
        body: [
          'On the MC8, in a spare empty bank you do not use (e.g. bank 120; not part of the plan), make 9 presets, each with one message: **Press → Control Change, ch 8, CC 8**, values:',
          { table: 'fallback-cc' },
        ],
      },
      {
        n: 44,
        id: 'cal-44',
        title: 'Press A to I and note the current track',
        noteAsk: 'Anything else you saw (optional)',
        body: [
          'In memory 97 press A-I in turn and note the current track after each:',
          {
            list: [
              'A-E give 1..5: linear scaling, so use 0/32/64/96/127.',
              'F-I give 2..5: direct index, so use 0-4.',
              'Only 1 and 5 ever appear: binary. Then option A falls back to option B.',
            ],
          },
        ],
        fields: FALLBACK_PRESETS.map((p, i) => ({
          id: `s44-${p.toLowerCase()}`,
          kind: 'choice' as const,
          label: `After ${p} (CC 8 = ${FALLBACK_VALUES[i]})`,
          options: TRACK_SEEN,
        })),
      },
      { n: 45, id: 'cal-45', title: 'Delete the test bank', body: ['Delete that bank afterwards (or leave it; it is not in the plan files).'] },
    ],
  },
];

/** Source: "Report back: the two backup folder names, notes.txt, and your step 36-44 notes." All of it is on the page. */
export const CAL_REPORT: string[] = [
  'Nothing to send by hand: the ticks, the answers and the two uploads are saved on the rig, where the assistant reads them.',
  'What is needed back: the two backup folder names (steps 4 and 31), both DATA zips, the notes on any step that was skipped or looked different, and the answers to steps 36–44.',
  'Keep both full folder copies on the laptop as well.',
];

// ───────────────────────────── the backup uploads ─────────────────────────────

export const CAL_UPLOAD = {
  /** R2 key prefix: rc505-calibration/<UTC time>_<slot>_<id>.zip */
  prefix: 'rc505-calibration/',
  /** The most one upload may be. The Worker itself is cut off at 100 MB per request. */
  maxBytes: 50 * 1024 * 1024,
  slots: ['pre-calibration', 'calibration'] as CalSlot[],
  slotLabel: { 'pre-calibration': 'Pre-calibration backup (step 4)', calibration: 'Calibration backup (step 31)' } as Record<CalSlot, string>,
  /**
   * Measured on the 2026-11-08 backup: ROLAND\DATA holds 201 .RC0 files
   * (198 memory files, RHYTHM, SYSTEM1/2), 59 MB, which zips to 3.4 MB.
   * ROLAND\WAVE holds a 128 MB work file even with no loops recorded, so the
   * whole ROLAND folder zips to about 105 MB: too big to upload.
   */
  typical: 'about 3–4 MB',
  howTo: [
    'In File Explorer open the folder you just made, then `ROLAND`. You see two folders: `DATA` and `WAVE`.',
    'Right-click `DATA` → **Compress to** → **ZIP File** (Windows 10: **Send to** → **Compressed (zipped) folder**). That makes `DATA.zip` next to it, about 3–4 MB.',
    'Choose `DATA.zip` below and press Upload. Wait for “Saved”.',
  ],
  notes: [
    'Zip only `DATA` (the settings: 201 small files). Not `WAVE` and not the whole `ROLAND` folder: `WAVE` holds a 128 MB work file even with no loops recorded, so the whole folder zips to about 105 MB, which is more than the rig takes.',
    'Keep the full folder copy on the laptop too.',
  ],
};

// ───────────────────────────── derived lists ─────────────────────────────

export const CAL_STEPS: CalStep[] = CAL_SECTIONS.flatMap((s) => s.steps);

/** Tick ids of the table rows a block list shows with tick boxes. */
const rowTicks = (blocks: CalBlock[] = []) => blocks.flatMap((b) => (typeof b === 'object' && 'table' in b && b.ticks ? (CAL_TABLES[b.table].ticks ?? []) : []));

/** Every tick id of a section: its table rows, then its steps. */
export const sectionTicks = (s: CalSection): string[] => [...rowTicks(s.intro), ...s.steps.map((st) => st.id)];

/** Every tick id on the page, in page order: the 45 steps plus the 13 table rows of sections 4 and 8. */
export const CAL_TICK_IDS: string[] = CAL_SECTIONS.flatMap(sectionTicks);
export const CAL_STEP_IDS: string[] = CAL_STEPS.map((s) => s.id);

/** The note box of a step: note-07 for cal-07. */
export const noteFieldId = (stepId: string) => `note-${stepId.replace(/^cal-/, '')}`;
export const stepNoteField = (s: CalStep): CalField => ({
  id: noteFieldId(s.id),
  kind: 'text',
  label: s.noteAsk ?? 'Skipped / looked different',
  max: NOTE_MAX,
  rows: 2,
});

export const GENERAL_NOTES: CalField = { id: 'notes-general', kind: 'text', label: 'General notes', max: 8000, rows: 5 };

/** Every field the page saves, in page order. */
export const CAL_FIELDS: CalField[] = [
  ...CAL_SECTIONS.flatMap((s) => [...(s.fields ?? []), ...(s.noteField ? [s.noteField] : []), ...s.steps.flatMap((st) => [...(st.fields ?? []), stepNoteField(st)])]),
  GENERAL_NOTES,
];

/** Steps whose text was changed from the source on purpose, and why (tests/rc505-calibration.test.ts). */
export const REWORDED: Record<number, string> = {
  3: '"Write down" became "Type … into the boxes below": the values are saved on the page.',
  4: 'The desktop path became a folder on the laptop; the steps are a list; "USB cable to the PC" became "to the laptop".',
  6: 'The first WRITE says to press both buttons together and to press knob [1]: "[EXIT] + [ENTER] → knob [1] (WRITE)" was not enough to find the WRITE screen.',
  22: '"(beat FX need MULTI)" was wrong: Parameter Guide p.43 says that in MULTI the beat FX can only be used on FX A. The value (MULTI) is unchanged.',
  31: 'The desktop path became a folder on the laptop; notes.txt became the step notes on the page.',
  34: 'The source says "as in step 8 (table above)", which is the ASSIGN table of section 8; step 8 is a WRITE.',
};

/** Every string in the procedure, for tests and searches. */
export function calStrings(): string[] {
  const out: string[] = [];
  const blocks = (bs: CalBlock[] = []) => {
    for (const b of bs) {
      if (typeof b === 'string') out.push(b);
      else if ('list' in b) for (const it of b.list) out.push(...(typeof it === 'string' ? [it] : [it.text, ...it.sub]));
    }
  };
  out.push(...CAL_INTRO, ...CAL_WARNINGS, ...CAL_NAV.items.flatMap((i) => [i.text, ...(i.sub ?? [])]), ...CAL_NAV.more, CAL_SKIP_RULE, ...CAL_REPORT);
  out.push(CAL_WRITE.title, ...CAL_WRITE.steps, ...CAL_WRITE.notes, writeReminder(98), writeReminder(97));
  for (const t of Object.values(CAL_TABLES)) out.push(...t.head, ...t.rows.flat());
  for (const st of Object.values(CAL_STATUS)) {
    out.push(st.why ?? '', st.title ?? '', ...(st.how ?? []), ...Object.values(st.labels ?? {}), st.when?.label ?? '');
    blocks(st.now);
  }
  for (const s of Object.values(CAL_SECTION_NOW)) {
    out.push(s.where ?? '', s.why);
    blocks(s.intro);
  }
  for (const n of CAL_NOTES) out.push(n.title, ...n.body);
  for (const s of CAL_SECTIONS) {
    out.push(s.title, s.where ?? '', s.added ?? '', s.nav?.title ?? '');
    blocks(s.nav?.blocks);
    blocks(s.intro);
    for (const st of s.steps) {
      out.push(st.title, st.added ?? '', ...(st.how ?? []));
      blocks(st.body);
      blocks(st.after);
    }
  }
  return out.filter(Boolean);
}

/** The words of a block list in reading order, without tables (those are compared cell by cell). */
export function blockText(bs: CalBlock[] = []): string {
  const parts: string[] = [];
  for (const b of bs) {
    if (typeof b === 'string') parts.push(b);
    else if ('list' in b) for (const it of b.list) parts.push(...(typeof it === 'string' ? [it] : [it.text, ...it.sub]));
  }
  return parts.join(' ');
}

// ───────────────────────────── what is still needed (2026-11-15) ─────────────────────────────
//
// An overlay on the steps above: their text, ids and fields stay as the source has them.
// The page shows `now` as the current instruction and the source's step under "Original step".

const DECIDED = '2026-11-15';
const WHY_FALLBACK_DROPPED =
  'Not needed (decided 2026-11-15): step 36 gave track 1 for 127 and track 5 for 0, so ASSIGN 8 follows the value (reversed). The values in between are checked once plan v12 is loaded (/mc8/v12).';
const WHY_NAMED = 'Same step as written; the buttons are named by page, switch and the name on the MC8 screen.';
const WHY_OPTIONAL_38_39 = 'Only confirms the target works. What MC8 plan v12 needs (how press and release act) comes from steps 36, 40 and 41.';

/** Every step not listed here is needed as written. */
export const CAL_STATUS: Record<string, StepStatus> = {
  'cal-32': { need: 'not-needed', date: DECIDED, why: 'The PREFERENCEs stay at MEMORY (decided 2026-11-15).' },
  'cal-33': {
    need: 'not-needed',
    date: DECIDED,
    why: 'With the PREFERENCEs at MEMORY, memory 01 shows its own values; nothing is fixed or written there, and memory 01 is replaced together with MC8 plan v12.',
  },
  'cal-34': {
    need: 'needed',
    date: DECIDED,
    title: 'Load memory 02 (no WRITE)',
    why: 'Memory 02 TEMPLATE already has the Option A targets on ASSIGN 8–14, so the test runs there instead of in a new memory 97.',
    now: [
      { list: ['On the play screen turn knob [1] to memory **02** (the display says `02 TEMPLATE`).', 'Change nothing and do **not** WRITE: the loops of this test are thrown away at the end.'] },
      'In memory 02, MC8 **bank 2** sends this (all on ch 8, Press = 127, Release = 0):',
      { table: 'mc8-bank2-mem02' },
      'The Owner’s Manual (p.8) says the current track is marked in TRACK STATUS on the play screen. What that mark looks like on this unit is not confirmed yet (see the notes of 2026-11-15 at the top of the page). Write down what happens at each step.',
    ],
    minutes: 1,
  },
  'cal-35': {
    need: 'needed',
    date: DECIDED,
    title: 'Record two short loops',
    why: 'Track 3 in memory 02 records only INST2 (the MX28), so the guitar would not record there.',
    now: [
      `Record short guitar loops: **${b2('A')}** for track 1, then **${b2('B')}** for track 2. Each: press, play a bar or two, press again (it plays).`,
      `Skip **${b2('C')}**: track 3 in memory 02 records only the MX28.`,
      'Right after recording track 2, look at the play screen: is track 2 now the current track? That is the first question of step 37.',
    ],
    minutes: 3,
  },
  'cal-36': {
    need: 'needed',
    date: DECIDED,
    title: `NUM with 127/0: ${b2('H')}`,
    why: WHY_NAMED,
    now: [
      `**NUM with 127/0:** hold **${b2('H')}** and look at the current track, then release and look again.`,
      { list: ['Press shows 5 and release shows 1: the value is mapped (127 = MAX, 0 = MIN).', 'Anything else (no change, step by one, stays on 5): note it.'] },
    ],
    labels: { 's36-num': `Current track while holding ${b2('H')}, then after releasing` },
    minutes: 2,
  },
  'cal-37': {
    need: 'needed',
    date: DECIDED,
    title: `CLEAR: ${b2('I')}`,
    why: 'Track 2 instead of track 3 (no loop on track 3 in memory 02).',
    now: [
      `**CLEAR:** make **track 2** current by pressing its [TRACK] button, then press **${b2('I')}**. On plan v11 the MC8 called it CLR1; in memory 02 it clears the current track.`,
      { list: ['Track 2 clears: the target works.', `The other question is what you saw at the end of step 35: did recording with ${b2('B')} already make track 2 current?`] },
    ],
    labels: {
      's37-rec-current': `Right after recording with ${b2('B')} in step 35: was track 2 already the current track?`,
      's37-cleared': `Did track 2 clear when you pressed ${b2('I')}?`,
    },
    minutes: 2,
  },
  'cal-38': {
    need: 'optional',
    date: DECIDED,
    title: `PLY/STP: ${b2('J')}`,
    why: WHY_OPTIONAL_38_39,
    now: [`**PLY/STP:** make **track 1** current with its [TRACK] button (track 2 was just cleared). Press **${b2('J')}**: does track 1 stop? Press it again: does it restart, at once or on the bar?`],
    labels: { 's38-stops': `First press of ${b2('J')}: did track 1 stop?`, 's38-restarts': 'Second press: did it restart?' },
  },
  'cal-39': {
    need: 'optional',
    date: DECIDED,
    title: `MARK: ${b2('K')} and ${b2('L')}`,
    why: WHY_OPTIONAL_38_39,
    now: [
      `**MARK:** on track 1 overdub once: **${b2('A')}**, play, the same switch again. Press **${b2('K')}** to set the mark, overdub again, then press **${b2('L')}**. Expected: back to the first-overdub state.`,
    ],
    labels: { 's39-back': `After ${b2('L')}: back to the first-overdub state?` },
  },
  'cal-40': {
    need: 'needed',
    date: DECIDED,
    title: `REVERSE: ${b2('M')}`,
    why: 'Unchanged; on track 1, because track 2 was cleared in step 37.',
    now: [
      'Make **track 1** current with its [TRACK] button (if it is not already).',
      `**REVERSE:** press and release **${b2('M')}**.`,
      { list: ['Reverses on press and back on release: level-based.', 'Stays reversed until the next press: edge toggle.', 'Press it again to undo.'] },
    ],
    labels: { 's40-reverse': `What ${b2('M')} did` },
    minutes: 1,
  },
  'cal-41': {
    need: 'needed',
    date: DECIDED,
    title: `FX behaviour: ${b2('N')}`,
    why: `Only ${b2('N')} is needed. ${cap(b2('O'))} is not IN FX A in memory 02: it starts and stops the rhythm, as ASSIGN 15 does in memory 01. IN FX A would work the same way as T FX A.`,
    how: [
      'Track FX A: hold TRACK FX [EDIT] and at once press its [A], then [▶] to the page with SW MODE. The top line should say “TRACK FX:FX A-A”.',
      'If the top line starts with another bank letter, note it: the MC8 button works on effect A of whichever bank is selected (Parameter Guide p.25-26).',
    ],
    now: [
      'Memory 02 loads track FX bank A slot A as **BEAT REPEAT**, **off**, SW MODE **TOGGLE**, INSERT ALL. So the first try answers the TOGGLE line.',
      `**FX behaviour:** with track 1 playing, hold **${b2('N')}** for 2 s, then release.`,
      { list: ['On only while held: level-based (127 on / 0 off).', 'Turns on and stays on: edge toggle.'] },
      'If the effect stayed on, press the same switch again to switch it off. Then set track FX bank A slot A SW MODE to **MOMENT** on the panel (do NOT write) and repeat: that answers the MOMENT line.',
      `Skip **${b2('O')}**: in memory 02 it starts and stops the rhythm.`,
    ],
    fields: ['s41-n-toggle', 's41-n-moment'],
    doneWhen: ['s41-n-toggle', 's41-n-moment'],
    labels: {
      's41-n-toggle': `${cap(b2('N'))}, track FX A, with SW MODE = TOGGLE`,
      's41-n-moment': `${cap(b2('N'))}, track FX A, with SW MODE = MOMENT`,
    },
    minutes: 4,
  },
  'cal-42': {
    need: 'not-needed',
    date: DECIDED,
    title: 'Leave memory 02 without writing',
    why: 'Memory 02 was never written during the test, and the power-off on the v12 loading page (/mc8/v12) drops the test loops.',
    now: [
      'Leave memory 02 without writing: turn knob [1] to another memory (for example 03). The loops are discarded.',
      'Never WRITE in memory 02 during the test.',
    ],
    minutes: 1,
  },
  'cal-43': {
    need: 'not-needed',
    date: DECIDED,
    why: WHY_FALLBACK_DROPPED,
    now: [
      'On the MC8, in a spare empty bank you do not use (e.g. bank 120; not part of the plan), make 9 presets, each with one message: **Press → Control Change, ch 8, CC 8**. Eight go on page 1 and the ninth on page 2 (the Morningstar editor lists them as presets A to I):',
      { list: FALLBACK_PRESETS.map((p, i) => `${cap(keyWhere(p))}: CC 8 value **${FALLBACK_VALUES[i]}**`) },
    ],
    minutes: 5,
  },
  'cal-44': {
    need: 'not-needed',
    date: DECIDED,
    why: WHY_FALLBACK_DROPPED,
    title: 'Press the nine test presets and note the current track',
    now: [
      'In memory **02** press the nine test presets in turn (page 1, switches A to H, then page 2, switch A) and note the current track after each:',
      {
        list: [
          'The first five (page 1, switches A to E) give 1..5: linear scaling, so use 0/32/64/96/127.',
          'The last four (page 1, switches F to H, and page 2, switch A) give 2..5: direct index, so use 0-4.',
          'Only 1 and 5 ever appear: binary. Then option A falls back to option B.',
        ],
      },
    ],
    labels: Object.fromEntries(FALLBACK_PRESETS.map((p, i) => [`s44-${p.toLowerCase()}`, `After ${keyWhere(p)}: CC 8 = ${FALLBACK_VALUES[i]}`])),
    minutes: 3,
  },
  'cal-45': { need: 'not-needed', date: DECIDED, why: WHY_FALLBACK_DROPPED, minutes: 1 },
};

/** Section text as it is now (the source's `where` and intro stay, shown under "Original"). */
export const CAL_SECTION_NOW: Record<string, { where?: string; intro?: CalBlock[]; why: string }> = {
  'sec-12': {
    where: 'memory 02 TEMPLATE: loaded, never written',
    why: `Since 2026-11-15 the test runs in memory 02: it already has the Option A targets, so no memory 97 is made. The MC8 controls the RC-505: confirmed, bank 2, ${b2('A')} started track 1 recording.`,
    intro: [
      `Memory 02 TEMPLATE carries the Option A targets on ASSIGN 8–14: MC8 bank 2, from ${b2('H')} to ${b2('N')}. Tracks 1 and 2 record the guitar; track 3 records only the MX28. ${cap(b2('O'))} is unchanged from memory 01: RHYTHM ST/STP.`,
      MC8_PAGES_LINE,
      `The test of 2026-11-15 ran on MC8 plan v11, whose screens said ${CAL_V11_NAMES} on those switches. Plan v12 renamed them after what they do in memory 02, and this page uses the new names. On v12, page 1, switch H is the MC8 tap and sends nothing to the RC-505: the track picks moved to page 3, switches A–E. The table in step 34 gives the name and what it does.`,
    ],
  },
  'sec-fallback': {
    where: 'not needed (decided 2026-11-15)',
    why: WHY_FALLBACK_DROPPED,
  },
};

/** A dated note from a test at the unit. It records what was seen; it ticks and answers nothing. */
export interface CalNote {
  id: string;
  date: string;
  title: string;
  body: string[];
}

/** Shown on the page under id="cal-notes" (linked from /setup and the looping guide). */
export const CAL_NOTES: CalNote[] = [
  {
    id: 'note-exit-blink',
    date: '2026-11-15',
    title: 'The [EXIT] check for the current track does not work on this unit',
    body: [
      'The Owner’s Manual says that pressing [EXIT] on the play screen shows the current track: its stop button [■] blinks green. Tried on this unit: nothing is blinking green.',
      'The tip was in step 29 and in the looping guide. Both now say that it does not work on firmware 1.50. To read the current track, use [LOOP] → PLAY → CURRENT TRACK.',
    ],
  },
  {
    id: 'note-rec-current',
    date: '2026-11-15',
    title: 'Recording a track makes it the current track, and CUR.TRK CLEAR works',
    body: [
      `In memory 02, track 1 and then track 2 were recorded from the MC8: bank 2, ${b2('A')}, then ${b2('B')}. After that ${b2('I')}, which is CUR.TRK CLEAR in memory 02, cleared track 2.`,
      'So recording a track makes it the current track, and CUR.TRK CLEAR works.',
      'The play screen at that moment (photo): tracks 1 and 3 as filled shapes, track 2 as an outline with a dot in the centre, tracks 4 and 5 as flat dashes.',
      'Not confirmed yet: whether the dot marks the current track or a stopped track.',
      'Nothing on this page was ticked or answered from this test. Steps 35 and 37 and their questions are still to be filled in at the unit.',
    ],
  },
];

/** The status of a step: needed as written unless CAL_STATUS says otherwise. */
export const calStatus = (id: string): StepStatus => CAL_STATUS[id] ?? { need: 'needed' };

/** The choice questions of the MC8 test (section 12 and the fallback) that count while their step is needed. */
export function calQuestions(get: Getter): string[] {
  return CAL_SECTIONS.filter((s) => s.part === 'mc8').flatMap((s) =>
    s.steps.flatMap((st) => {
      const ss = calStatus(st.id);
      if (resolveNeed(ss, get) !== 'needed') return [];
      return openFields(
        ss,
        (st.fields ?? []).filter((f) => f.kind === 'choice').map((f) => f.id),
      );
    }),
  );
}

/** Every tick on the page (steps and table rows) with its status, in page order. */
export function calNeedItems(): NeedItem[] {
  return CAL_SECTIONS.flatMap((s) => [
    ...rowTicks(s.intro).map((id) => {
      const table = Object.values(CAL_TABLES).find((t) => t.ticks?.includes(id))!;
      const row = table.rows[table.ticks!.indexOf(id)];
      return { id, title: `${table.head[0]} ${calPlain(row[0])}`, sec: s.id, status: calStatus(id) };
    }),
    ...s.steps.map((st) => ({ id: st.id, n: st.n, title: st.title, sec: s.id, status: calStatus(st.id) })),
  ]);
}
