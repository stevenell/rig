/**
 * Starter MC8 plan: channel map, port/cabling plan, banks with the exact
 * messages each preset sends, and expression presets.
 *
 * src/lib/mc8-export.ts turns this into Morningstar bank files
 * (`npm run mc8:export`, or "Download for MC8" on /mc8). Once real backups
 * are imported (MC8 → History) those become the record of what is actually
 * on the controller.
 *
 * Preset names are what the MC8 displays: ASCII only, 10 characters max.
 */
import { gearById } from './gear.ts';

export type Action =
  | 'Press'
  | 'Release'
  | 'Long Press'
  | 'On Bank Enter'
  | 'Pos 1'
  | 'Pos 2';

export interface PlanMsg {
  action: Action;
  /** 'PC' | 'CC' | 'Bank Jump' | 'MIDI Clock' | 'Real Time' | 'MIDI Clock Tap' */
  type: string;
  device?: string;
  n?: number;
  v?: number | string;
  note?: string;
  /** Messages sharing a group render as one collapsible line. */
  group?: string;
}

export interface PlanPreset {
  key: string;
  name: string;
  toggle?: boolean;
  purpose: string;
  msgs: PlanMsg[];
}

export interface PlanExp {
  slot: number;
  port: string;
  pedal: string;
  name: string;
  targets: { device: string; cc: number; min: number; max: number; curve?: string; note?: string }[];
}

export interface PlanBank {
  n: number | string;
  name: string;
  purpose: string;
  onEnter?: PlanMsg[];
  presets: PlanPreset[];
  exp?: PlanExp[];
}

export const chOf = (device: string) => gearById(device)?.midi?.plannedChannel;
export const nameOf = (device: string) => gearById(device)?.name ?? device;

export function msgText(m: PlanMsg): string {
  const target = m.device ? ` → ${nameOf(m.device)} (ch ${chOf(m.device)})` : '';
  if (m.type === 'CC') return `CC ${m.n} = ${m.v}${target}`;
  if (m.type === 'PC') return `PC ${m.n}${target}`;
  return `${m.type}${m.v != null ? ` ${m.v}` : ''}${target}`;
}

const cc = (action: Action, device: string, n: number, v: number | string, note?: string): PlanMsg => ({
  action,
  type: 'CC',
  device,
  n,
  v,
  note,
});
const pc = (action: Action, device: string, n: number, note?: string): PlanMsg => ({
  action,
  type: 'PC',
  device,
  n,
  note,
});

/** Turn every on/off pedal off; scenes add back what they need. */
const allOff = (a: Action = 'Press'): PlanMsg[] =>
  [cc(a, 'ridge', 28, 0), cc(a, 'moho', 28, 0), cc(a, 'elipse', 28, 0), cc(a, 'pog3', 79, 0), cc(a, 'tensor', 88, 0)].map(
    (m) => ({ ...m, group: 'all off' }),
  );

const stomp = (key: string, device: string, n: number, name: string, on = 127, off = 0): PlanPreset => ({
  key,
  name,
  toggle: true,
  purpose: `Toggle ${nameOf(device)} on/off.`,
  msgs: [cc('Pos 1', device, n, on, 'engage'), cc('Pos 2', device, n, off, 'bypass')],
});

const gated = (key: string, device: string, n: number, name: string, purpose: string): PlanPreset => ({
  key,
  name,
  purpose,
  msgs: [cc('Press', device, n, 127), cc('Release', device, n, 0)],
});

const jumpHome = (key: string): PlanPreset => ({
  key,
  name: 'HOME<',
  purpose: 'Jump back to bank 1.',
  msgs: [{ action: 'Press', type: 'Bank Jump', v: 'Bank 1' }],
});

// ───────────────────────────── Channels & ports ─────────────────────────────

export const CHANNEL_PLAN: { ch: number; device: string; how: string }[] = [
  { ch: 1, device: 'ridge', how: 'Factory default — nothing to do.' },
  { ch: 2, device: 'moho', how: 'Power-up menu, FUZZ knob zone 2.' },
  { ch: 3, device: 'elipse', how: 'Power-up menu, SWIRL knob zone 3.' },
  { ch: 4, device: 'pog3', how: 'Global Settings → MIDI → Channel 4 (leave OMNI and it hears everything). Thru ON.' },
  { ch: 5, device: 'tensor', how: 'Web editor Config tab over USB.' },
  { ch: 6, device: 'nightsky', how: 'Globals: SPEED knob → blue (learn), then send a PC on ch 6.' },
  { ch: 7, device: 'acs1', how: 'Global Preferences (press Middle + Right encoders) → MIDI → Chnl 7.' },
  { ch: 8, device: 'rc505', how: 'MENU → MIDI → RX CH CTL 8 (rhythm stays on 10).' },
  { ch: 11, device: 'keystep37', how: 'Shift + key 11; Volca Keys receives on 11 (hold MEMORY at power-on, key 11).' },
  { ch: 15, device: 'mc8', how: 'MC8 receive channel (Controller Settings).' },
];

export const CHANNEL_NOTES = [
  'Ch 10 is the RC-505 rhythm default; leave it alone.',
  'Ch 16 is unused on purpose: the POG3 treats CC122/124/125 on ch 16 as system commands, and the KeyStep transposes from ch 16.',
];

export const PORTS: { port: string; mode: string; feeds: string; cable: string }[] = [
  {
    port: 'MIDI Out (5-pin)',
    mode: 'DIN',
    feeds: 'POG3 → NightSky → RC-505 → KeyStep 37 → Volca Keys (daisy chain through each Thru)',
    cable: '5-pin DIN cables ×5',
  },
  {
    port: 'Omniport 1',
    mode: 'TRS MIDI Out – Standard (Type A)',
    feeds: 'Ridge → Moho → Elipse → ACS1 (each pedal\u2019s 3.5 mm Thru)',
    cable: '1/4" TRS → 3.5 mm TRS (straight) + 3× short 3.5 mm TRS–TRS',
  },
  {
    port: 'Omniport 2',
    mode: 'TRS MIDI Out – Tip Active',
    feeds: 'Tensor CTRL jack (set to "MIDI In (TRS)" + Save in the Tensor web editor)',
    cable: '1/4" TRS–TRS',
  },
  {
    port: 'Omniport 3',
    mode: 'Expression (Voltage Divider)',
    feeds: 'M-Audio EX-P (polarity "M-Audio", range knob fully CCW). Calibrate heel/toe.',
    cable: '1/4" TRS–TRS',
  },
  {
    port: 'Omniport 4',
    mode: 'Spare — Expression or Aux switch',
    feeds: 'Hotone 25K if you want it multi-targeted; otherwise free for an aux switch (tap / bank) later.',
    cable: '1/4" TRS–TRS',
  },
  {
    port: 'MIDI In (5-pin)',
    mode: '—',
    feeds: 'Unused. The MC8 is the clock master, so nothing feeds it.',
    cable: '—',
  },
];

// ───────────────────────────── Banks ─────────────────────────────

const homeScene: PlanMsg[] = [
  ...allOff(),
  pc('Press', 'acs1', 0, 'Bank A Red = clean amp'),
  pc('Press', 'nightsky', 0, 'onboard 1 = "room" verb'),
  cc('Press', 'nightsky', 102, 127),
];

export const BANKS: PlanBank[] = [
  {
    n: 1,
    name: 'HOME',
    purpose:
      'Scenes + recall. A is the "reset to known-good" button that the old board never had. Page 2 (B+C) is per-pedal stomp toggles.',
    onEnter: [cc('On Bank Enter', 'nightsky', 60, 127, 'allow CC100 expression'), cc('On Bank Enter', 'nightsky', 63, 127, 'follow clock')],
    presets: [
      { key: 'A', name: 'HOME', purpose: 'Clean amp + room verb, everything else off.', msgs: homeScene },
      {
        key: 'B',
        name: 'CRUNCH',
        purpose: 'Ridge on a saved crunch, driven amp channel.',
        msgs: [...allOff(), pc('Press', 'ridge', 1, 'slot 1 = crunch (PC turns it on)'), pc('Press', 'acs1', 1, 'Bank A Green = driven amp'), pc('Press', 'nightsky', 0)],
      },
      {
        key: 'C',
        name: 'LEAD',
        purpose: 'Ridge lead preset + ACS1 boost + lead verb.',
        msgs: [
          ...allOff(),
          pc('Press', 'ridge', 2, 'slot 2 = lead'),
          pc('Press', 'acs1', 1),
          cc('Press', 'acs1', 31, 127, 'boost'),
          pc('Press', 'nightsky', 1, 'onboard 2 = lead plate'),
        ],
      },
      {
        key: 'D',
        name: 'FUZZ',
        purpose: 'Moho fuzz over the driven amp.',
        msgs: [...allOff(), pc('Press', 'moho', 1, 'slot 1 = fuzz'), pc('Press', 'acs1', 1), pc('Press', 'nightsky', 0)],
      },
      {
        key: 'E',
        name: 'OCTAVE',
        purpose: 'POG3 organ/12-string + chorus + shimmer.',
        msgs: [
          ...allOff(),
          cc('Press', 'pog3', 81, 0, 'load preset 1 + ON'),
          pc('Press', 'elipse', 4, 'factory Classic Chorus'),
          pc('Press', 'acs1', 0),
          pc('Press', 'nightsky', 2, 'onboard 3 = shimmer'),
        ],
      },
      {
        key: 'F',
        name: 'AMBIENT',
        purpose: 'Big NightSky pad, slow vibe, Tensor ready for holds. Expression → NightSky morph.',
        msgs: [
          ...allOff(),
          pc('Press', 'elipse', 8, 'factory 60s Vibe'),
          pc('Press', 'tensor', 0, 'preset 1 = gentle stretch'),
          cc('Press', 'tensor', 88, 127),
          pc('Press', 'acs1', 0),
          pc('Press', 'nightsky', 3, 'onboard 4 = huge pad'),
        ],
      },
      {
        key: 'G',
        name: 'GLITCH',
        purpose: 'Tensor random/reverse preset into a dark NightSky.',
        msgs: [...allOff(), pc('Press', 'tensor', 1, 'preset 2 = random'), cc('Press', 'tensor', 88, 127), pc('Press', 'acs1', 0), pc('Press', 'nightsky', 4)],
      },
      {
        key: 'H',
        name: 'TAP',
        purpose: 'Tap tempo for the MC8 clock (everything synced follows). Long press: start the clock.',
        msgs: [
          { action: 'Press', type: 'MIDI Clock Tap', note: 'MC8 averages 3 taps' },
          { action: 'Long Press', type: 'Real Time', v: 'Start', note: 'starts KeyStep/Volca/RC-505 rhythm' },
        ],
      },
      stomp('I', 'ridge', 28, 'RIDGE'),
      stomp('J', 'moho', 28, 'MOHO'),
      stomp('K', 'elipse', 28, 'ELIPSE'),
      stomp('L', 'pog3', 79, 'POG3', 127, 0),
      stomp('M', 'tensor', 88, 'TENSOR'),
      stomp('N', 'nightsky', 102, 'NSKY'),
      stomp('O', 'acs1', 31, 'BOOST'),
      stomp('P', 'nightsky', 35, 'FREEZE'),
    ],
    exp: [
      {
        slot: 3,
        port: 'Omniport 3',
        pedal: 'EX-P',
        name: 'Swell',
        targets: [
          { device: 'acs1', cc: 22, min: 0, max: 105, curve: 'Custom +6 (log-ish)', note: 'ACS1 volume L' },
          { device: 'acs1', cc: 23, min: 0, max: 105, curve: 'Custom +6 (log-ish)', note: 'ACS1 volume R (same range, keeps stereo balanced)' },
        ],
      },
    ],
  },
  {
    n: 2,
    name: 'LOOPER',
    purpose:
      'RC-505mkII transport. Needs ASSIGN 1–16 set up in an RC-505 memory (table below). Track buttons fire on Press for tight timing; clears live on page 2 so they cannot be hit by accident.',
    presets: [
      ...[1, 2, 3, 4, 5].map((t) => ({
        key: 'ABCDE'[t - 1],
        name: `TRK${t}`,
        purpose: `Track ${t} rec → play → overdub.`,
        msgs: [cc('Press', 'rc505', t, 127), cc('Release', 'rc505', t, 0)],
      })),
      gated('F', 'rc505', 6, 'ALL PLAY', 'All tracks start/stop.'),
      gated('G', 'rc505', 7, 'UNDO', 'Undo/redo on the current track.'),
      gated('H', 'rc505', 8, 'TAP', 'RC-505 tap tempo (only matters if the RC-505 is not following the MC8 clock).'),
      ...[1, 2, 3, 4, 5].map((t) => ({
        key: 'IJKLM'[t - 1],
        name: `CLR${t}`,
        purpose: `Clear track ${t}.`,
        msgs: [cc('Press', 'rc505', 8 + t, 127), cc('Release', 'rc505', 8 + t, 0)],
      })),
      gated('N', 'rc505', 14, 'STOP', 'Stop the current track.'),
      gated('O', 'rc505', 15, 'RHYTHM', 'Rhythm start/stop.'),
      jumpHome('P'),
    ],
    exp: [
      {
        slot: 3,
        port: 'Omniport 3',
        pedal: 'EX-P',
        name: 'Trk level',
        targets: [{ device: 'rc505', cc: 16, min: 0, max: 127, note: 'ASSIGN 16: CC#16 → CUR.TRK LEVEL' }],
      },
    ],
  },
  {
    n: 3,
    name: 'TEXTURE',
    purpose: 'Hands-on Tensor + NightSky performance controls.',
    onEnter: [cc('On Bank Enter', 'nightsky', 60, 127), cc('On Bank Enter', 'nightsky', 63, 127)],
    presets: [
      gated('A', 'tensor', 80, 'HOLD', 'Tensor HOLD footswitch (gated, like the real switch).'),
      gated('B', 'tensor', 112, 'T-REC', 'Tensor loop record.'),
      gated('C', 'tensor', 113, 'T-DUB', 'Tensor overdub.'),
      gated('D', 'tensor', 114, 'T-PLAY', 'Tensor play / retrigger.'),
      stomp('E', 'nightsky', 35, 'FREEZE'),
      gated('F', 'nightsky', 82, 'INFINITE', 'NightSky INFINITE footswitch.'),
      stomp('G', 'nightsky', 36, 'MORPH'),
      stomp('H', 'nightsky', 41, 'SEQ'),
      gated('I', 'tensor', 116, 'T-STOP', 'Tensor stop loop.'),
      gated('J', 'tensor', 117, 'T-CLEAR', 'Tensor clear loop, back to live.'),
      {
        key: 'K',
        name: 'REVERSE',
        toggle: true,
        purpose: 'Tensor speed full reverse / back to forward.',
        msgs: [cc('Pos 1', 'tensor', 20, 0, '−100% reverse'), cc('Pos 2', 'tensor', 20, 127, '+100% forward')],
      },
      {
        key: 'L',
        name: 'OCT-',
        toggle: true,
        purpose: 'Tensor transpose −1 octave / unison.',
        msgs: [cc('Pos 1', 'tensor', 30, 52, '−1 oct'), cc('Pos 2', 'tensor', 30, 64, 'unison')],
      },
      {
        key: 'M',
        name: 'OCT+',
        toggle: true,
        purpose: 'Tensor transpose +1 octave / unison.',
        msgs: [cc('Pos 1', 'tensor', 30, 76, '+1 oct'), cc('Pos 2', 'tensor', 30, 64, 'unison')],
      },
      gated('N', 'nightsky', 93, 'SEQ TAP', 'NightSky sequencer tap (when not on clock).'),
      {
        key: 'O',
        name: 'WARP',
        toggle: true,
        purpose: 'POG3 expression on/off (set its EXP mode to Warp in the preset for whammy-style bends).',
        msgs: [cc('Pos 1', 'pog3', 73, 127), cc('Pos 2', 'pog3', 73, 0)],
      },
      jumpHome('P'),
    ],
    exp: [
      {
        slot: 3,
        port: 'Omniport 3',
        pedal: 'EX-P',
        name: 'T morph',
        targets: [{ device: 'tensor', cc: 4, min: 0, max: 127, note: 'heel/toe stored in each Tensor preset' }],
      },
      {
        slot: 4,
        port: 'Omniport 4',
        pedal: 'Hotone (if on MC8)',
        name: 'Big swell',
        targets: [
          { device: 'nightsky', cc: 100, min: 0, max: 127, note: 'NightSky heel/toe morph' },
          { device: 'tensor', cc: 23, min: 0, max: 90, note: 'Tensor blend' },
          { device: 'pog3', cc: 4, min: 0, max: 127, note: 'POG3 exp (Warp/Filter per preset)' },
        ],
      },
    ],
  },
  {
    n: '4–28',
    name: 'SONG: <title>',
    purpose:
      'One bank per song. On enter: set tempo, recall the RC-505 memory and the song\u2019s base sounds. A–D are song sections, E–H the few stomps that song actually uses. Copy bank 4 as a template.',
    onEnter: [
      { action: 'On Bank Enter', type: 'MIDI Clock', v: '<song BPM>', note: 'Persist ON in Controller Settings' },
      pc('On Bank Enter', 'rc505', 0, '<song memory − 1>'),
      ...homeScene.map((m) => ({ ...m, action: 'On Bank Enter' as Action })),
    ],
    presets: [
      { key: 'A', name: 'INTRO', purpose: 'Scene for the intro (copy messages from bank 1).', msgs: [{ action: 'Press', type: '…', note: 'copy from bank 1 scenes' }] },
      { key: 'B', name: 'VERSE', purpose: 'Verse scene.', msgs: [{ action: 'Press', type: '…', note: 'copy from bank 1 scenes' }] },
      { key: 'C', name: 'CHORUS', purpose: 'Chorus scene.', msgs: [{ action: 'Press', type: '…', note: 'copy from bank 1 scenes' }] },
      { key: 'D', name: 'BRIDGE', purpose: 'Bridge / solo scene.', msgs: [{ action: 'Press', type: '…', note: 'copy from bank 1 scenes' }] },
      stomp('E', 'ridge', 28, 'RIDGE'),
      stomp('F', 'elipse', 28, 'ELIPSE'),
      stomp('G', 'nightsky', 35, 'FREEZE'),
      gated('H', 'tensor', 80, 'HOLD', 'Tensor hold.'),
    ],
  },
  {
    n: 30,
    name: 'SETUP',
    purpose: 'One-off utility presets for getting pedals into a known state.',
    presets: [
      {
        key: 'A',
        name: 'NS INIT',
        purpose: 'Turn on NightSky MIDI expression + clock in the current preset (then save it on the pedal).',
        msgs: [cc('Press', 'nightsky', 60, 127), cc('Press', 'nightsky', 63, 127)],
      },
      {
        key: 'B',
        name: 'EL 1:1',
        purpose: 'Reset Elipse subdivision to 1:1 (it survives power cycles).',
        msgs: [cc('Press', 'elipse', 86, 50)],
      },
      {
        key: 'C',
        name: 'CLK 90',
        purpose: 'Start MC8 clock at 90 BPM (change per taste).',
        msgs: [{ action: 'Press', type: 'MIDI Clock', v: '90 BPM' }],
      },
      {
        key: 'D',
        name: 'START',
        purpose: 'MIDI Start (KeyStep, Volca, RC-505 rhythm if SYNC START = RHYTHM/ALL).',
        msgs: [{ action: 'Press', type: 'Real Time', v: 'Start' }],
      },
      {
        key: 'E',
        name: 'STOP',
        purpose: 'MIDI Stop.',
        msgs: [{ action: 'Press', type: 'Real Time', v: 'Stop' }],
      },
      {
        key: 'F',
        name: 'ALL OFF',
        purpose: 'Bypass everything MIDI-controllable.',
        msgs: [...allOff(), cc('Press', 'nightsky', 102, 0)],
      },
      jumpHome('H'),
    ],
  },
];

/** RC-505mkII ASSIGN table matching bank 2. MODE = MOMENT, ACT LO 64 / HI 127. */
export const RC505_ASSIGNS: { n: number; source: string; target: string }[] = [
  ...[1, 2, 3, 4, 5].map((t) => ({ n: t, source: `MIDI CC#${String(t).padStart(2, '0')}`, target: `TRK${t} REC/PLY` })),
  { n: 6, source: 'MIDI CC#06', target: 'ALL ST/STP' },
  { n: 7, source: 'MIDI CC#07', target: 'CUR.TRK UN/RED' },
  { n: 8, source: 'MIDI CC#08', target: 'TAP TEMPO' },
  ...[1, 2, 3, 4, 5].map((t) => ({ n: 8 + t, source: `MIDI CC#${String(8 + t).padStart(2, '0')}`, target: `TRK${t} CLEAR` })),
  { n: 14, source: 'MIDI CC#14', target: 'CUR.TRK STOP' },
  { n: 15, source: 'MIDI CC#15', target: 'RHYTHM ST/STP' },
  { n: 16, source: 'MIDI CC#16', target: 'CUR.TRK LEVEL (expression; TARGET MIN/MAX = full range)' },
];
