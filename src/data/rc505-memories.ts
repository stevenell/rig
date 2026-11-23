/**
 * /gear/rc505/memories: loading the five generated RC-505mkII memories
 * (02 TEMPLATE … 06 PRACTICE) from the laptop, after the calibration pass.
 *
 * The files were generated on the desktop PC from the pre-calibration memory 01
 * and the encoding the calibration diff confirmed (2026-11-15). They are one ZIP
 * in R2, listed in docs/backups/manifest.json as MEM_BACKUP_ID and served by
 * /api/backups/<id> behind Access. MEM_ZIP is what that ZIP holds;
 * tests/fixtures/rc505-memories-zip-2026-11-15.json is the listing read back
 * from the ZIP itself, and the tests compare the two.
 *
 * Text uses the calibration page's markup (calHtml: **bold**, `code`) and its
 * corrected navigation (src/data/rc505-calibration.ts, firmware 1.50).
 *
 * Ids are permanent. Ticks are saved in rig_checks (list MEM_LIST) under the
 * step id, answers in rig_form_values (form MEM_FORM) under the field id, and
 * the optional backup upload in rig_form_files (form MEM_FORM) under the slot.
 */
import { buttonText, keyShort } from '../lib/mc8-keys.ts';
import { RC505_SEL } from './mc8.ts';
import type { NeedItem, StepStatus } from '../lib/step-need.ts';
import type { CalBlock, CalField } from './rc505-calibration.ts';

export const MEM_PAGE = '/gear/rc505/memories';
/** rig_checks.list */
export const MEM_LIST = 'rc505-mem';
/** rig_form_values.form and rig_form_files.form */
export const MEM_FORM = 'rc505-mem';
/** The ZIP's id in docs/backups/manifest.json. */
export const MEM_BACKUP_ID = 'rc505-memories-02-06-20261115';

export interface MemZipFile {
  file: string;
  bytes: number;
  sha256: string;
  /** The <count> at the end of the file, hex. */
  count: string;
}

/**
 * The published ZIP: exactly ten files under ROLAND/DATA/, A and B of memories
 * 02-06, identical apart from the count. Counts 0020 (A) and 0021 (B): the unit
 * loads the file with the higher count and saves to the other one, adding 1.
 * Slots 02-06 were at 0001/0002 in the backup, so even after a few WRITEs the
 * old counts are far below; and both files are replaced anyway.
 */
export const MEM_ZIP = {
  file: 'RC505_memories_02-06_20261115.zip',
  bytes: 171271,
  sha256: 'b43521db735de90e55ffd271d329bbfdbae4ed6c7991f0b0d5e346ee7578f997',
  folder: 'ROLAND/DATA/',
  files: [
    { file: 'MEMORY002A.RC0', bytes: 287794, sha256: '3baa799c87520c03e2bb0af8da7c6b4194c3e3565668b8083f53c481e2d33cb7', count: '0020' },
    { file: 'MEMORY002B.RC0', bytes: 287794, sha256: '31f08e82d4d614127f57d901aedc23e2ef10c1e33542cc0d032d43519aed2717', count: '0021' },
    { file: 'MEMORY003A.RC0', bytes: 287795, sha256: 'f6b8b071a9c1e116e71a9e97cdb66f01cfcaa5afeee9fb5a18ce4a1cd9d3082b', count: '0020' },
    { file: 'MEMORY003B.RC0', bytes: 287795, sha256: '46d71a0d0245ad066814ac691419b8b801542a895174256730c3e65506ffb9b6', count: '0021' },
    { file: 'MEMORY004A.RC0', bytes: 287794, sha256: 'b5258d812ea7cce5fb74559f20073ee0f4e865e9ab8786c8f5fd34802921c709', count: '0020' },
    { file: 'MEMORY004B.RC0', bytes: 287794, sha256: '6e6a917b81f9ce28cb00b46694dfd7836000309ecdaf6c2a7eac090938ffce34', count: '0021' },
    { file: 'MEMORY005A.RC0', bytes: 287796, sha256: 'a986ab3cfb2e1da3a01a5d7d3f38e6544c7d7709e94090c58f0a5c77c4652908', count: '0020' },
    { file: 'MEMORY005B.RC0', bytes: 287796, sha256: '938db085260d25bfe61304ebab3c6821fa68547809b9d88531473f3194b0c6be', count: '0021' },
    { file: 'MEMORY006A.RC0', bytes: 287792, sha256: 'b0042b9a231f16556e26e8272ce6232539857a9130e333062dd298123ca93cf1', count: '0020' },
    { file: 'MEMORY006B.RC0', bytes: 287792, sha256: 'f133eff134d25469ee9f92e341e8d0ef9c5031561675f7738d57d11b47ee2b6f', count: '0021' },
  ] as MemZipFile[],
};

export interface MemMemory {
  slot: number;
  name: string;
  does: string;
}

/** What is in the ZIP, one row per memory (the manifest's table). */
export const MEM_MEMORIES: MemMemory[] = [
  { slot: 2, name: 'TEMPLATE', does: 'Option A ASSIGNs: seven MC8 bank 2 buttons, from page 1, switch H to page 2, switch F, act on the current track. MIC2 and rhythm off on every track input: tracks 1–2 record the board (INST1), track 3 the Volca Mix (INST2), track 4 both, track 5 the vocal mic (MIC1). Track FX bank A: BEAT REPEAT, LPF, ISOLATOR, TRANSPOSE (all off).' },
  { slot: 3, name: 'GUITAR LOOP', does: 'Every track records the board only. Tracks 2–5 fit to track 1’s length (MEASURE AUTO). Tracks 4–5 fade in and out. REC goes to overdub on the second press instead of playback.' },
  { slot: 4, name: 'BAND LAYER', does: 'Tracks 1–3 record the Volca Mix (INST2), track 4 the board, track 5 the vocal mic. Tracks 3–4 take turns (PLAY MODE SINGLE) and switch at the end of the loop. LPF only on track 1, ISOLATOR only on track 2.' },
  { slot: 5, name: 'KARAOKE', does: 'Reverb on the karaoke mic (MIC2), ON as soon as the memory loads; harmonist ready on MIC1 (off). MIC2 compressor and 100 Hz low cut. MC8 bank 2, page 3, switch F (FX LATCH) sends on, then off: the reverb is already on at load, so the first press changes nothing and the second switches it off. Page 2, switch F (FX HOLD) switches it off on release.' },
  { slot: 6, name: 'PRACTICE', does: 'Track 1 for an imported WAV backing track (keeps its pitch when the tempo changes). Track 2 records the board and loops free of track 1. GUIDE click, heard in the headphones only, not on the Kali monitors.' },
];

/** The ten file names in the order the ZIP lists them. */
export const MEM_FILE_NAMES = MEM_MEMORIES.flatMap((m) => ['A', 'B'].map((ab) => `MEMORY${String(m.slot).padStart(3, '0')}${ab}.RC0`));

/**
 * MC8 bank 2 buttons that act on the Option A targets in memories 02–06 (and in memory 01 once
 * the v12 loading page has replaced it). `label` is the name on the MC8 screen on plan v12
 * (src/data/mc8.ts, checked by the tests); `before` is what plan v11 called it, when the labels
 * still matched the old memory 01. `cc` is the RC-505 CC it sends (none for the MC8 tap).
 * `key` is the plan key and is never shown: the page writes memWhere(key).
 */
export const memWhere = (key: string): string => keyShort(key);
/** 'I' → 'page 2, switch A (CLEAR)' */
export const memButton = (key: string): string => buttonText(key, MEM_MC8_ROWS.find((r) => r.key === key)?.label);
export const MEM_MC8_ROWS: { key: string; cc?: number; label: string; before: string; now: string }[] = [
  { key: 'H', label: 'TAP', before: 'TAP', now: 'MC8 tap tempo, no RC-505 message. On plan v11 it sent CC 8 (**CUR.TRK NUM**); the track picks are now page 3, switches A–E.' },
  { key: 'I', cc: 9, label: 'CLEAR', before: 'CLR1', now: '**CUR.TRK CLEAR**: clears the **current** track, whichever it is.' },
  { key: 'J', cc: 10, label: 'PLAY/STOP', before: 'CLR2', now: '**CUR.TRK PLY/STP**: stops the current track; the next press restarts it at once.' },
  { key: 'K', cc: 11, label: 'MARK', before: 'CLR3', now: '**CUR.TRK M.SET**: sets a mark on the current track.' },
  { key: 'L', cc: 12, label: 'BACK', before: 'CLR4', now: '**CUR.TRK M.BACK**: goes back to the mark.' },
  { key: 'M', cc: 13, label: 'REVERSE', before: 'CLR5', now: '**CUR.TRK REVERSE**: reverses the current track until the next press.' },
  { key: 'N', cc: 14, label: 'FX HOLD', before: 'STOP', now: '**T FX A**: track FX effect A (BEAT REPEAT) while held. In 05 KARAOKE: **IN FX A**, the MIC2 reverb.' },
  { key: 'O', cc: 15, label: 'RHYTHM', before: 'RHYTHM', now: 'RHYTHM ST/STP (unchanged).' },
  ...RC505_SEL.map((v, i) => ({
    key: 'QRSTU'[i],
    cc: 8,
    label: `SEL TRK${i + 1}`,
    before: '—',
    now: `**CUR.TRK NUM** value ${v}: makes track ${i + 1} the current track.`,
  })),
  { key: 'V', cc: 14, label: 'FX LATCH', before: '—', now: '**T FX A** latched: on with one press, off with the next. In 05 KARAOKE: **IN FX A**, the MIC2 reverb.' },
];

// ───────────────────────────── page structure ─────────────────────────────

export type MemSlot = 'pre-load';

export interface MemStep {
  /** Tick id, mem-01 …. Never changes. */
  id: string;
  n: number;
  title: string;
  body: CalBlock[];
  /** Where to press (from the calibration page's corrected navigation). */
  how?: string[];
  fields?: CalField[];
  /** The note box opens by itself with this label. */
  noteAsk?: string;
  /** Show the download button for the ZIP. */
  download?: boolean;
  /** Show the list of the ten file names. */
  fileList?: boolean;
  /** The optional backup upload. */
  upload?: MemSlot;
}

export interface MemSection {
  id: string;
  label: string;
  title: string;
  intro?: CalBlock[];
  fields?: CalField[];
  steps: MemStep[];
}

const NOTE_MAX = 2000;
const WORKS: [string, string][] = [
  ['works', 'Works'],
  ['not-as-expected', 'Not as expected'],
];
const SEEN: [string, string][] = [
  ['yes', 'Yes'],
  ['no', 'No (type what it shows in the note)'],
];
const look = (id: string, label: string): CalField => ({ id, kind: 'choice', label, options: SEEN });
const sound = (id: string): CalField => ({ id, kind: 'choice', label: 'Sound check', options: WORKS });

const STORAGE_ON = '[MENU] → [▶] to the page with USB → knob [2] (USB) → turn knob [1] STORAGE to “PREPARING...”.';
const LOAD = (m: string) => `On the play screen turn knob [1] to memory **${m}**.`;

export const MEM_WARNINGS: string[] = [
  'Do **not** WRITE anything to memories **02–06** on the unit before copying: the copy replaces them.',
  'Turn the Kali monitors and the headphones **DOWN** before you start, and bring them up slowly for the sound checks.',
  'Copy only the ten files below. **No SYSTEM files**, nothing into WAVE, and nothing for memory 01.',
  `In memories 02–06, MC8 bank 2 from **${memButton('I')}** to **${memButton('N')}** acts on the current track: table in section H. **${memButton('I').replace(/^p/, 'P')} clears the current track.**`,
];

export const MEM_INTRO: string[] = [
  'The five memories were generated as files from the calibration pass, so they do not have to be entered knob by knob. You copy them onto the RC-505 in storage mode, the same way as a backup restore.',
  'Slots **02–06** are empty factory memories today (“Memory02” … “Memory06”, no recordings). Memory **01** and memories **07–99** are not touched.',
  'Memory 01 kept its old ASSIGNs here. It is replaced with the new template (01 MC8 TEMPLATE) together with MC8 plan v12, on the v12 loading page (/mc8/v12).',
  'If the MC8 test (calibration section 12) changes how the ASSIGNs should be set, the memories are regenerated and you load them again the same way.',
];

export const MEM_SECTIONS: MemSection[] = [
  {
    id: 'sec-before',
    label: 'B',
    title: 'Before you start',
    steps: [
      {
        id: 'mem-01',
        n: 1,
        title: 'Nothing written to 02–06',
        body: ['Since the calibration, have you saved anything into memories 02–06 (WRITE with destination 02, 03, 04, 05 or 06)? It would be replaced. If yes, note which and stop here.'],
        fields: [{ id: 'm01-written', kind: 'choice', label: 'Anything written to 02–06?', options: [['no', 'No, they are empty'], ['yes', 'Yes (stop and note which)']] }],
      },
      { id: 'mem-02', n: 2, title: 'Monitors and headphones down', body: ['Turn the Kali monitors and the headphones **DOWN**. Make sure no tracks are playing.'] },
    ],
  },
  {
    id: 'sec-backup',
    label: 'C',
    title: 'Fresh backup',
    steps: [
      {
        id: 'mem-03',
        n: 3,
        title: 'Back up the whole ROLAND folder',
        body: [
          {
            list: [
              STORAGE_ON,
              'USB cable to the laptop. The drive “BOSS RC-505mkII” shows in File Explorer.',
              'Copy the whole `ROLAND` folder into a new folder on the laptop named `RC505mk2_<YYYYMMDD_HHMM>_pre-load` (Documents is a good place), so the copy is `RC505mk2_<YYYYMMDD_HHMM>_pre-load\\ROLAND`.',
              'Wait until the copy has finished. Leave the unit in storage mode for section D.',
            ],
          },
          'The full copy stays on the laptop. It holds the current MEMORY002A … MEMORY006B: they are what you would roll back to (section I).',
        ],
        fields: [{ id: 'folder-preload', kind: 'text', label: 'Name of the folder you made', max: 160, placeholder: 'RC505mk2_20261116_1930_pre-load' }],
      },
      {
        id: 'mem-04',
        n: 4,
        title: 'Optional: upload DATA.zip to the rig',
        body: ['Optional, for a copy off the laptop: zip the `DATA` folder of the copy you just made and upload it here.'],
        upload: 'pre-load',
      },
    ],
  },
  {
    id: 'sec-copy',
    label: 'D',
    title: 'Download and copy the ten files',
    steps: [
      {
        id: 'mem-05',
        n: 5,
        title: 'Download and extract the ZIP',
        download: true,
        body: [
          {
            list: [
              'Press the download button below. The file lands in Downloads.',
              'In File Explorer right-click it → **Extract All…** → **Extract**. A folder of the same name opens, with `ROLAND\\DATA` inside.',
              'Open `ROLAND`, then `DATA`: there are exactly the ten files listed in step 6.',
            ],
          },
        ],
      },
      {
        id: 'mem-06',
        n: 6,
        title: 'Copy the ten files onto the RC-505',
        fileList: true,
        body: [
          {
            list: [
              'In the extracted `DATA` folder select all ten files (Ctrl+A) → Ctrl+C.',
              'In File Explorer open the “BOSS RC-505mkII” drive → `ROLAND` → `DATA`, so the address bar reads `<RC-505 drive>:\\ROLAND\\DATA`. Click an empty spot → Ctrl+V.',
              'Windows asks “The destination already has 10 files with these names”: choose **Replace the files in the destination**. It must say **10**. Any other number, or a question about other files: choose **Skip**, then press the × and note what it said.',
              'Copy both the A and the B file of every memory, and nothing else: no SYSTEM files, nothing into WAVE.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sec-restart',
    label: 'E',
    title: 'Eject and restart',
    steps: [
      {
        id: 'mem-07',
        n: 7,
        title: 'Eject, leave storage mode, power-cycle',
        body: [
          {
            list: [
              'File Explorer → This PC → right-click “BOSS RC-505mkII” → **Eject**. Wait until the drive is gone from the list.',
              '[EXIT] on the unit (STORAGE back to OFF).',
              'Switch the RC-505 off with [POWER], wait 10 seconds, switch it on again.',
            ],
          },
          'It starts on the memory you used last (98, CAL98, after the calibration). That is expected.',
        ],
      },
    ],
  },
  {
    id: 'sec-prefs',
    label: 'F',
    title: 'PREFERENCEs stay at MEMORY',
    steps: [
      {
        id: 'mem-08',
        n: 8,
        title: 'MIC, MAIN, PHONES, RHYTHM = MEMORY',
        body: [
          'They are probably still at MEMORY from calibration step 9. Check, and set them where they are not (saved automatically, no WRITE):',
          {
            list: [
              { text: '[MENU] → INPUT → SETUP → [▶] to PREFERENCE:', sub: ['MIC = **MEMORY** (INST1 and INST2 stay SYSTEM).'] },
              { text: '[MENU] → OUTPUT → SETUP → [▶] to PREFERENCE:', sub: ['MAIN = **MEMORY**, PHONES = **MEMORY**, RHYTHM = **MEMORY** (SUB1, SUB2, MFX stay SYSTEM).'] },
            ],
          },
          'What that means: each memory now brings its own mic, main, phones and rhythm settings (the karaoke mic compressor, the phones-only click in PRACTICE). The new memories carry your levels (PHONES OUT and MASTER OUT 192).',
          'Memory 01 and the unused factory memories carry factory levels, so they may be quieter in the headphones (100 instead of 192) until memory 01 is replaced. Do not WRITE memory 01 to fix that.',
        ],
        fields: [{ id: 'm08-prefs', kind: 'choice', label: 'What they showed', options: [['all-memory', 'All four were already MEMORY'], ['changed', 'I had to change some (note which)']] }],
      },
    ],
  },
  {
    id: 'sec-verify',
    label: 'G',
    title: 'Check on screen, then a quick sound check',
    intro: ['Looking does not change anything. If you change a value by accident, turn knob [1] to another memory without WRITE: the change is dropped.'],
    steps: [
      {
        id: 'mem-09',
        n: 9,
        title: 'Memories 02–06 show their names',
        how: [LOAD('02'), 'Then turn knob [1] one step at a time to 06 and back to 02.'],
        body: ['The display shows `02 TEMPLATE`, `03 GUITAR LOOP`, `04 BAND LAYER`, `05 KARAOKE`, `06 PRACTICE`.'],
        fields: [look('m09-names', 'All five names as listed?')],
      },
      {
        id: 'mem-10',
        n: 10,
        title: '02: ASSIGN 8 = CUR.TRK NUM',
        how: [LOAD('02'), 'Press [MENU], then [▶] until ASSIGN shows; press the knob under it and open ASSIGN 8. Press [▶] until TARGET shows. Do not turn the knob under it.', '[EXIT] a few times back to the play screen.'],
        body: ['ASSIGN 8 TARGET reads **CUR.TRK NUM**.'],
        fields: [look('m10-assign8', 'TARGET reads CUR.TRK NUM?')],
      },
      {
        id: 'mem-11',
        n: 11,
        title: '02: track 3 input = INST2 only',
        how: ['Press track 3’s [TRACK] button; [◀]/[▶] to the INPUT page.', 'Turn knob [1] to go through the sources. Do not press knob [1]: that switches a source on or off.', '[EXIT] back to the play screen.'],
        body: ['Only **INST2** is ON. MIC1, MIC2, INST1 and RHYTHM are OFF.'],
        fields: [look('m11-trk3', 'Only INST2 ON?')],
      },
      {
        id: 'mem-12',
        n: 12,
        title: '02: track FX A = BEAT REPEAT',
        how: ['TRACK FX corner (top right): hold its [EDIT] and at once press its [A], then let both go. The top line says “TRACK FX:FX A-A”.', 'Do not press [A] on its own: that switches the effect.', '[EXIT] back to the play screen.'],
        body: ['FX TYPE (knob [1]) reads **BEAT REPEAT**.'],
        fields: [look('m12-tfx', 'FX TYPE reads BEAT REPEAT?')],
      },
      {
        id: 'mem-13',
        n: 13,
        title: '05: input FX A = REVERB, and ON',
        how: [LOAD('05'), 'INPUT FX corner (top left): its [A] is lit red or pink (ON).', 'Hold INPUT FX [EDIT] and at once press its [A]: the top line says “INPUT FX:FX A-A”. [EXIT] back.'],
        body: ['INPUT FX [A] is lit as soon as memory 05 loads, and FX TYPE reads **REVERB**.'],
        fields: [look('m13-ifx', 'REVERB, and lit?')],
      },
      {
        id: 'mem-14',
        n: 14,
        title: 'Sound check 02 TEMPLATE',
        how: [LOAD('02')],
        body: ['Press track 1’s REC/PLAY button, play a few bars on the guitar, press it again: you hear the guitar loop. Sing into MIC1: the voice is not on the loop. Turn knob [1] to 03 without WRITE (the loop is dropped).'],
        fields: [sound('m14-sound')],
      },
      {
        id: 'mem-15',
        n: 15,
        title: 'Sound check 03 GUITAR LOOP',
        body: ['In memory 03 press track 1’s REC/PLAY, play, press again: it keeps recording as an overdub (the button turns from red to yellow) instead of playing back. Press once more: it plays. Turn knob [1] to 04 without WRITE.'],
        fields: [sound('m15-sound')],
      },
      {
        id: 'mem-16',
        n: 16,
        title: 'Sound check 04 BAND LAYER',
        body: ['In memory 04 play the Volca Mix (synths) and press track 1’s REC/PLAY twice: track 1 loops INST 2, and the guitar is not on it. Turn knob [1] to 05 without WRITE.'],
        fields: [sound('m16-sound')],
      },
      {
        id: 'mem-17',
        n: 17,
        title: 'Sound check 05 KARAOKE',
        body: ['In memory 05 sing into the karaoke mic (MIC2): you hear reverb on it. Press INPUT FX [A]: the reverb stops; press again: it is back.'],
        fields: [sound('m17-sound')],
      },
      {
        id: 'mem-18',
        n: 18,
        title: 'Sound check 06 PRACTICE',
        how: [LOAD('06'), 'RHYTHM [START/STOP] is right of the display, under the RHYTHM [EDIT] button.'],
        body: ['Press RHYTHM [START/STOP]: the click is in the headphones and not on the Kali monitors. Press it again to stop.'],
        fields: [sound('m18-sound')],
      },
    ],
  },
  {
    id: 'sec-open',
    label: 'J',
    title: 'Four open checks in memory 98',
    intro: [
      LOAD('98') + ' Look only, and leave memory 98 without WRITE when done (turn knob [1] to 02).',
      'These settle the last open points of the calibration diff. Skip any you cannot find and say so in its note.',
    ],
    fields: [{ id: 'm-beat-repeat-length', kind: 'text', label: 'Optional: which BEAT REPEAT LENGTH should the memories start on? (today: the factory value)', max: 80 }],
    steps: [
      {
        id: 'mem-19',
        n: 19,
        title: 'Input FX A-A reverb: E.LEVEL',
        how: ['Input FX bank A: hold INPUT FX [EDIT] until a letter lights blue, press [A], press [EDIT]. Then hold [EDIT] and at once press [A]: the top line says “INPUT FX:FX A-A”.', '[▶] through its pages to E.LEVEL.'],
        body: ['What number does **E.LEVEL** show? (70 was set; the file holds something else.)'],
        fields: [{ id: 'm19-elevel', kind: 'text', label: 'E.LEVEL shows', max: 40 }],
      },
      {
        id: 'mem-20',
        n: 20,
        title: 'Input FX B-B harmonist: VOICE',
        how: ['Bank B: hold INPUT FX [EDIT] until a letter lights blue, press [B], press [EDIT]. Then hold [EDIT] and at once press [B]: the top line says “INPUT FX:FX B-B” (HRM MANUAL).'],
        body: ['Does **VOICE** read **-3RD**?'],
        fields: [
          { id: 'm20-voice', kind: 'choice', label: 'VOICE reads -3RD?', options: SEEN },
          { id: 'm20-voice-other', kind: 'text', label: 'If not: what it reads', max: 40 },
        ],
      },
      {
        id: 'mem-21',
        n: 21,
        title: 'Output routing: PHONES MONITOR',
        how: ['[MENU] → OUTPUT → ROUTING; [▶] through the pages until PHONES MONITOR shows.'],
        body: ['Is **PHONES MONITOR** OFF or ON? (OFF was set; no change showed in the file.)'],
        fields: [{ id: 'm21-phones-monitor', kind: 'choice', label: 'PHONES MONITOR', options: [['off', 'OFF'], ['on', 'ON'], ['not-found', 'Not found']] }],
      },
      {
        id: 'mem-22',
        n: 22,
        title: 'Track 2: a recorded phrase?',
        how: ['Look at TRACK STATUS on the play screen (Owner’s Manual p.8). Do not press track 2’s REC/PLAY button: on an empty track that starts recording.'],
        body: ['The file says track 2 of memory 98 holds a recording of about 7 minutes at 141.8 BPM. Does track 2 show a phrase, unlike tracks 1, 3, 4 and 5?'],
        fields: [{ id: 'm22-trk2', kind: 'choice', label: 'Track 2 holds a phrase?', options: [['yes', 'Yes'], ['no', 'No'], ['not-sure', 'Not sure']] }],
      },
    ],
  },
];

/** Section H (warning box) and I (rollback) carry no ticks. */
export const MEM_ROLLBACK: CalBlock[] = [
  'The originals of memories 02–06 are in the backup you made in step 3: `RC505mk2_<…>_pre-load\\ROLAND\\DATA` on the laptop. The same files are also in your pre-calibration copy (`RC505mk2_<…>_pre-calibration\\ROLAND\\DATA`): those slots had not changed since.',
  {
    list: [
      'Storage mode as in step 3, USB cable to the laptop.',
      'From that backup’s `ROLAND\\DATA` copy the A and the B file of each memory you want back (for all five: MEMORY002A.RC0 … MEMORY006B.RC0, ten files) into the RC-505 drive’s `ROLAND\\DATA` → **Replace the files in the destination**.',
      'Always as pairs: never one of A and B without the other.',
      'Eject, [EXIT], power-cycle as in step 7.',
    ],
  },
];

export const MEM_UPLOAD = {
  /** R2 key prefix: rc505-memories/<UTC time>_<slot>_<id>.zip */
  prefix: 'rc505-memories/',
  maxBytes: 50 * 1024 * 1024,
  slots: ['pre-load'] as MemSlot[],
  slotLabel: { 'pre-load': 'Backup before loading (step 4)' } as Record<MemSlot, string>,
  howTo: [
    'In File Explorer open the folder you made in step 3, then `ROLAND`. You see `DATA` and `WAVE`.',
    'Right-click `DATA` → **Compress to** → **ZIP File** (Windows 10: **Send to** → **Compressed (zipped) folder**). That makes `DATA.zip` next to it, about 3–4 MB.',
    'Choose `DATA.zip` below and press Upload. Wait for “Saved”.',
  ],
};

// ───────────────────────────── derived lists ─────────────────────────────

export const MEM_STEPS: MemStep[] = MEM_SECTIONS.flatMap((s) => s.steps);
export const MEM_TICK_IDS: string[] = MEM_STEPS.map((s) => s.id);

export const memNoteId = (stepId: string) => `note-${stepId.replace(/^mem-/, '')}`;
export const memNoteField = (s: MemStep): CalField => ({ id: memNoteId(s.id), kind: 'text', label: s.noteAsk ?? 'Note (anything unexpected)', max: NOTE_MAX, rows: 2 });

export const MEM_GENERAL: CalField = { id: 'notes-general', kind: 'text', label: 'General notes', max: 8000, rows: 4 };

/** Every field the page saves, in page order. */
export const MEM_FIELDS: CalField[] = [
  ...MEM_SECTIONS.flatMap((s) => [...(s.fields ?? []), ...s.steps.flatMap((st) => [...(st.fields ?? []), memNoteField(st)])]),
  MEM_GENERAL,
];

/** Every string on the page, for tests and searches. */
export function memStrings(): string[] {
  const out: string[] = [...MEM_WARNINGS, ...MEM_INTRO, ...MEM_MEMORIES.map((m) => m.does), ...MEM_MC8_ROWS.map((r) => r.now), ...MEM_UPLOAD.howTo];
  const blocks = (bs: CalBlock[] = []) => {
    for (const b of bs) {
      if (typeof b === 'string') out.push(b);
      else if ('list' in b) for (const it of b.list) out.push(...(typeof it === 'string' ? [it] : [it.text, ...it.sub]));
    }
  };
  blocks(MEM_ROLLBACK);
  for (const st of Object.values(MEM_STATUS)) out.push(st.why ?? '');
  for (const s of MEM_SECTIONS) {
    out.push(s.title);
    blocks(s.intro);
    for (const st of s.steps) {
      out.push(st.title, ...(st.how ?? []));
      blocks(st.body);
    }
  }
  return out.filter(Boolean);
}

// ───────────────────────────── what is still needed (2026-11-15) ─────────────────────────────

const DECIDED = '2026-11-15';
const WHY_FIRST_USE = 'Do it the first time you use that memory: it needs the Volca Mix, the karaoke mic or the headphones set up.';

/** Every step not listed here is needed as written. An answered check counts as done (doneWhen). */
export const MEM_STATUS: Record<string, StepStatus> = {
  'mem-09': { need: 'needed', doneWhen: ['m09-names'] },
  'mem-10': { need: 'needed', doneWhen: ['m10-assign8'] },
  'mem-11': { need: 'needed', doneWhen: ['m11-trk3'] },
  'mem-12': { need: 'needed', doneWhen: ['m12-tfx'] },
  'mem-13': { need: 'needed', doneWhen: ['m13-ifx'] },
  'mem-14': {
    need: 'not-needed',
    date: DECIDED,
    why: 'The MC8 test (calibration section 12, /gear/rc505/calibration#sec-12) records guitar loops in memory 02, which covers this.',
  },
  'mem-15': { need: 'optional', date: DECIDED, why: WHY_FIRST_USE },
  'mem-16': { need: 'optional', date: DECIDED, why: WHY_FIRST_USE },
  'mem-17': { need: 'optional', date: DECIDED, why: WHY_FIRST_USE },
  'mem-18': { need: 'optional', date: DECIDED, why: WHY_FIRST_USE },
  'mem-19': { need: 'needed', doneWhen: ['m19-elevel'] },
  'mem-20': { need: 'needed', doneWhen: ['m20-voice'] },
  'mem-21': { need: 'needed', doneWhen: ['m21-phones-monitor'] },
  'mem-22': { need: 'needed', doneWhen: ['m22-trk2'] },
};

export const memStatus = (id: string): StepStatus => MEM_STATUS[id] ?? { need: 'needed' };

/** Every tick on the page with its status, in page order. */
export const memNeedItems = (): NeedItem[] => MEM_SECTIONS.flatMap((s) => s.steps.map((st) => ({ id: st.id, n: st.n, title: st.title, sec: s.id, status: memStatus(st.id) })));
