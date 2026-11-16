/**
 * /mc8/v13: loading MC8 plan v13 (v12 unchanged, plus the Lost + Found trial:
 * bank 45 and one new key on banks 1 and 30), then getting the pedal onto
 * Omniport 4 and channel 14, then four first checks.
 *
 * The file is in R2, listed in docs/backups/manifest.json (V13_PLAN_ID) and
 * served by /api/backups/<id> behind Access. The trial itself (cables, scenes,
 * the decision) is on /gear/lost-found/trial (lost-found-trial.ts); the port,
 * learn and check lines here are the same ones.
 *
 * Same blocks and markup as /mc8/v12. Ids are permanent. Ticks are saved in
 * rig_checks (list V13_LIST) under the step id, answers in rig_form_values
 * (form V13_FORM) under the field id.
 */
// ".ts" in the paths so the read script and the tests can load this file in plain Node.
import { MANUAL_SETTINGS } from '../lib/mc8-export.ts';
import type { NeedItem, StepStatus } from '../lib/step-need.ts';
import { LF_BANK, LF_CHANNEL, LF_TRIAL } from './lost-found.ts';
import { TRIAL_AFTER, TRIAL_LEARN_NOTES, TRIAL_PAGE, TRIAL_PORT_NOTES, TRIAL_PORT_STEPS, TRIAL_POSITIONS, TRIAL_POWER, lfBtn, lfKey, trialChecks, trialLearnSteps } from './lost-found-trial.ts';
import type { CalBlock, CalField } from './rc505-calibration.ts';

/** This page is about one plan version, whatever PLAN_VERSION says later. */
export const V13 = 'v13';
export const V13_PAGE = '/mc8/v13';
/** rig_checks.list */
export const V13_LIST = 'mc8-v13';
/** rig_form_values.form */
export const V13_FORM = 'mc8-v13';
/** Id in docs/backups/manifest.json. */
export const V13_PLAN_ID = 'mc8-plan-v13';

export interface V13Step {
  /** Tick id, v13-01 …. Never changes. */
  id: string;
  n: number;
  title: string;
  body: CalBlock[];
  fields?: CalField[];
  /** Download buttons for these backup ids. */
  download?: string[];
  /** Links under the step. */
  links?: { href: string; label: string }[];
  /** The note box opens by itself with this label. */
  noteAsk?: string;
}

export interface V13Section {
  id: string;
  label: string;
  title: string;
  intro?: CalBlock[];
  steps: V13Step[];
}

const NOTE_MAX = 2000;
const OTHER: [string, string] = ['other', 'Something else (type what in the note)'];
const start = TRIAL_POSITIONS.find((p) => p.start)!;
const stereo = TRIAL_POSITIONS.find((p) => !p.start)!;
const check = (id: ReturnType<typeof trialChecks>[number]['id']) => trialChecks().find((c) => c.id === id)!;
const checkBody = (id: Parameters<typeof check>[0]): CalBlock[] => {
  const c = check(id);
  return [{ list: c.do }, `Expected: ${c.expect}`, c.ifNot];
};

export const V13_WARNINGS: string[] = [
  'The MC8 plan file changes only the plan banks: every other bank stays as your backup has it. Bank 2 is exactly as on v12; the track-pick fix is not in this version.',
  `Teach the pedal channel ${LF_CHANNEL} (step 6) before you press any scene: out of the box it is on the Moho’s channel.`,
  'Turn the Kali monitors and the headphones **DOWN** before the checks, and bring them up slowly: a resonator or a held pad can ring loudly.',
];

export const V13_INTRO: string[] = [
  `Plan **${V13}** is v12 with the Lost + Found trial added (${LF_TRIAL.start} to ${LF_TRIAL.end}): new bank ${LF_BANK} LAB LOST+FOUND, **${lfBtn(1, 'W')}** to jump to it, and **${lfBtn(30, 'W')}** for the channel learn. Nothing else changed: banks 2 to 4, 29 and 31 to 39 are message for message what v12 had.`,
  `The RC-505 needs nothing: memory 01 MC8 TEMPLATE from the v12 page stays. Cables, scenes and the decision are on the trial page (${TRIAL_PAGE}).`,
];

export const V13_SECTIONS: V13Section[] = [
  {
    id: 'sec-mc8',
    label: 'A',
    title: 'MC8: back up, load v13',
    steps: [
      {
        id: 'v13-01',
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
        id: 'v13-02',
        n: 2,
        title: `Load plan ${V13}`,
        body: [
          {
            list: [
              'Better: /mc8 → Download for MC8 (link below) → choose the backup from step 1 → **Build**. The file it gives you (MC8_All_Banks_Plan.json) keeps your controller settings and every other bank; only the plan banks change.',
              'Or: the ready-made file below. It was built from the Nov 8 backup, so it also puts the controller settings back to Nov 8 (then do step 3).',
              'Editor → **Controller Backup** → **Restore your data** → **Choose backup file** → the file → **Ready to upload**. Stay on the page until it finishes.',
            ],
          },
          `Check: **${lfBtn(1, 'W')}** is there and jumps to bank ${LF_BANK}, whose first switch reads **BASE**; and **${lfBtn(30, 'W')}** is there. Do not press that one yet.`,
        ],
        download: [V13_PLAN_ID],
        links: [{ href: '/mc8#download', label: '/mc8 → Download for MC8 (Build)' }],
        fields: [{ id: 'v13-path', kind: 'choice', label: 'Which file did you restore?', options: [['built', 'Built from my backup on /mc8'], ['ready-made', 'The ready-made v13 file']] }],
      },
      {
        id: 'v13-03',
        n: 3,
        title: 'Controller settings (ready-made file only)',
        body: [
          'Editor → **Controller Settings**. Check each line and set what differs (these are saved on the MC8 at once). Omniport 4 is step 4:',
          { list: [...MANUAL_SETTINGS] },
        ],
        fields: [{ id: 'v13-settings', kind: 'choice', label: 'Controller settings', options: [['same', 'All as listed'], ['fixed', 'I had to change some (note which)']] }],
      },
    ],
  },
  {
    id: 'sec-pedal',
    label: 'B',
    title: 'Lost + Found: port, cables, channel',
    intro: [`The long version, with both positions and what each cable is for, is on the trial page (${TRIAL_PAGE}).`],
    steps: [
      {
        id: 'v13-04',
        n: 4,
        title: 'Omniport 4 = MIDI Out – Ring Active (the Hotone’s port, for the week)',
        body: [{ list: [...TRIAL_PORT_STEPS] }, TRIAL_PORT_NOTES[3], TRIAL_PORT_NOTES[2]],
        links: [{ href: `${TRIAL_PAGE}#midi`, label: 'Trial page → MIDI port' }],
        fields: [
          {
            id: 'v13-port',
            kind: 'choice',
            label: 'How is the pedal’s MIDI connected?',
            options: [['ring', 'Omniport 4 on Ring Active, plain TRS cable'], ['breakout', 'Insert cable, ring leg, Tip Active'], OTHER],
          },
        ],
      },
      {
        id: 'v13-05',
        n: 5,
        title: 'Plug it in and power it',
        body: [
          `**${start.title}.** ${start.path}.`,
          { list: [...start.steps] },
          `Power: ${TRIAL_POWER.needs}. ${TRIAL_POWER.lines[0]} ${TRIAL_POWER.lines[1]}`,
          `The stereo position (${stereo.path}) needs a TRS–TRS patch you do not own yet: it is on the trial page.`,
        ],
        links: [{ href: `${TRIAL_PAGE}#hookup`, label: 'Trial page → hookup, both positions' }],
        fields: [
          {
            id: 'v13-position',
            kind: 'choice',
            label: 'Where is it?',
            options: [['before-tensor', 'Before the Tensor, mono'], ['after-tensor', 'After the Tensor, stereo'], OTHER],
          },
        ],
        noteAsk: 'Which power output and cable; anything that did not reach',
      },
      {
        id: 'v13-06',
        n: 6,
        title: `Teach it channel ${LF_CHANNEL}`,
        body: [{ list: trialLearnSteps() }, TRIAL_LEARN_NOTES[0], TRIAL_LEARN_NOTES[1]],
        links: [{ href: `${TRIAL_PAGE}#learn`, label: 'Trial page → channel learn' }],
      },
    ],
  },
  {
    id: 'sec-checks',
    label: 'C',
    title: 'Four first checks',
    intro: [
      `MC8 on **bank ${LF_BANK}**, the guitar through the board, monitors low. None of this has been tried on your pedal: each answer tells the assistant whether the scenes do what the page says.`,
    ],
    steps: [
      {
        id: 'v13-07',
        n: 7,
        title: check('midi').title,
        body: checkBody('midi'),
        fields: [{ id: 'v13-midi', kind: 'choice', label: 'The pedal answers the MC8?', options: [['yes', 'Yes'], ['no', 'No (type what you tried in the note)']] }],
      },
      {
        id: 'v13-08',
        n: 8,
        title: check('foot').title,
        body: checkBody('foot'),
        fields: [
          {
            id: 'v13-foot',
            kind: 'choice',
            label: `${lfKey('I')} lit which LED?`,
            options: [['left', 'The left one (as printed)'], ['right', 'The right one (swapped)'], OTHER],
          },
        ],
      },
      {
        id: 'v13-09',
        n: 9,
        title: check('recipe').title,
        body: checkBody('recipe'),
        fields: [{ id: 'v13-recipe', kind: 'choice', label: 'Scene against panel', options: [['recipe', 'The scene wins each time it is pressed'], ['panel', 'The panel wins'], OTHER] }],
        noteAsk: 'If not: which knobs or toggles stayed where the panel had them',
      },
      {
        id: 'v13-10',
        n: 10,
        title: check('holds').title,
        body: checkBody('holds'),
        fields: [{ id: 'v13-holds', kind: 'choice', label: lfKey('L'), options: [['latched', 'Held until the second press'], OTHER] }],
      },
    ],
  },
];

/** Section D carries no ticks. */
export const V13_ROLLBACK: { mc8: CalBlock[]; after: CalBlock[] } = {
  mc8: [
    'Editor → **Controller Backup** → **Restore your data** → the All Banks file from step 1 (also on MC8 → History). That brings back every bank and the controller settings as they were before step 2.',
    'The v12 file is still on Backups, marked superseded; v13 holds everything it had.',
  ],
  after: [{ list: [...TRIAL_AFTER.sell.slice(0, 4)] }, `The whole list, and what changes if it stays, is on the trial page (${TRIAL_PAGE}#after).`],
};

// ───────────────────────────── derived lists ─────────────────────────────

export const V13_STEPS: V13Step[] = V13_SECTIONS.flatMap((s) => s.steps);
export const V13_TICK_IDS: string[] = V13_STEPS.map((s) => s.id);

export const v13NoteId = (stepId: string) => `note-${stepId.replace(/^v13-/, '')}`;
export const v13NoteField = (s: V13Step): CalField => ({ id: v13NoteId(s.id), kind: 'text', label: s.noteAsk ?? 'Note (anything unexpected)', max: NOTE_MAX, rows: 2 });

export const V13_GENERAL: CalField = { id: 'notes-general', kind: 'text', label: 'General notes', max: 8000, rows: 4 };

/** Every field the page saves, in page order. */
export const V13_FIELDS: CalField[] = [...V13_STEPS.flatMap((st) => [...(st.fields ?? []), v13NoteField(st)]), V13_GENERAL];

/** Every string on the page, for tests and searches. */
export function v13Strings(): string[] {
  const out: string[] = [...V13_WARNINGS, ...V13_INTRO];
  const blocks = (bs: CalBlock[] = []) => {
    for (const b of bs) {
      if (typeof b === 'string') out.push(b);
      else if ('list' in b) for (const it of b.list) out.push(...(typeof it === 'string' ? [it] : [it.text, ...it.sub]));
    }
  };
  blocks(V13_ROLLBACK.mc8);
  blocks(V13_ROLLBACK.after);
  for (const st of Object.values(V13_STATUS)) out.push(st.why ?? '', st.when?.label ?? '');
  for (const s of V13_SECTIONS) {
    out.push(s.title);
    blocks(s.intro);
    for (const st of s.steps) {
      out.push(st.title, st.noteAsk ?? '');
      blocks(st.body);
      for (const f of st.fields ?? []) out.push(f.label, ...(f.kind === 'choice' ? f.options.map((o) => o[1]) : []));
    }
  }
  return out.filter(Boolean);
}

// ───────────────────────────── what is still needed ─────────────────────────────

const DECIDED = '2026-11-16';

/** Every step not listed here is needed as written. An answered check counts as done (doneWhen). */
export const V13_STATUS: Record<string, StepStatus> = {
  'v13-02': { need: 'needed', minutes: 5 },
  'v13-03': {
    need: 'conditional',
    date: DECIDED,
    why: 'Only after the ready-made file: a file built from your own backup keeps your controller settings.',
    when: { field: 'v13-path', not: 'built', label: 'only after the ready-made file' },
    doneWhen: ['v13-settings'],
    minutes: 5,
  },
  'v13-04': { need: 'needed', doneWhen: ['v13-port'], minutes: 5 },
  'v13-05': { need: 'needed', doneWhen: ['v13-position'], minutes: 10 },
  'v13-06': { need: 'needed', minutes: 2 },
  'v13-07': { need: 'needed', doneWhen: ['v13-midi'], minutes: 1 },
  'v13-08': { need: 'needed', doneWhen: ['v13-foot'], minutes: 1 },
  'v13-09': { need: 'needed', doneWhen: ['v13-recipe'], minutes: 3 },
  'v13-10': { need: 'needed', doneWhen: ['v13-holds'], minutes: 2 },
};

export const v13Status = (id: string): StepStatus => V13_STATUS[id] ?? { need: 'needed' };

/** Every tick on the page with its status, in page order. */
export const v13NeedItems = (): NeedItem[] => V13_SECTIONS.flatMap((s) => s.steps.map((st) => ({ id: st.id, n: st.n, title: st.title, sec: s.id, status: v13Status(st.id) })));
