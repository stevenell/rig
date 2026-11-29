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
import { ACS1, ELIPSE, GATE, LVX, MOHO, NIGHTSKY, PITCH_FORK, POG3, RIDGE, TENSOR, acs1Slot, pog3Load } from './pedal-presets.ts';
import { PF_EXTRA } from './pitchfork.ts';
import { LF_BANK, LF_BASE_SENDS, LF_CC, LF_CHANNEL, LF_GLUE_ON, LF_ID, LF_ROUTING_CC, LF_SCENES, lfSceneSends, lfSummary, type LfScene, type LfSend } from './lost-found.ts';
import { keysShort } from '../lib/mc8-keys.ts';

/**
 * The ready-made plan file that is current: MC8_All_Banks_Plan_<PLAN_VERSION>.json,
 * the entry marked "(current)" in docs/backups/manifest.json (a test keeps the two
 * in step). Lab notes record it as the plan they were written against.
 */
export const PLAN_VERSION = 'v13';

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
  /** Exported into the MC8 file as the message info (48 ASCII chars): changing it changes the file. */
  note?: string;
  /**
   * What the site shows instead of `note`, when the exported note names a button
   * by its plan key. Never exported (see noteText).
   */
  show?: string;
  /** Messages sharing a group render as one collapsible line. */
  group?: string;
  /** Set Toggle: preset letters in this bank whose toggle position `v` ('Pos 1' | 'Pos 2') is set. */
  keys?: string;
}

export interface PlanPreset {
  key: string;
  name: string;
  /** Long name (24 chars max); defaults to name. */
  longName?: string;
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

/** A message's note as the site shows it (`show` when set, else the exported `note`). */
export const noteText = (m: Pick<PlanMsg, 'note' | 'show'>): string => m.show ?? m.note ?? '';

export const chOf = (device: string) => gearById(device)?.midi?.plannedChannel;
export const nameOf = (device: string) => gearById(device)?.name ?? device;

/** A message sent when the switch goes down: Press, or a toggle's first press (Pos 1). */
export const onPress = (m: PlanMsg): boolean => m.action === 'Press' || m.action === 'Pos 1';

export function msgText(m: PlanMsg): string {
  const target = m.device ? ` → ${nameOf(m.device)} (ch ${chOf(m.device)})` : '';
  if (m.type === 'CC') return `CC ${m.n} = ${m.v}${target}`;
  if (m.type === 'PC') return `PC ${m.n}${target}`;
  if (m.type === 'Set Toggle') return `Set Toggle ${keysShort([...(m.keys ?? '')], ', ')} → ${m.v}`;
  return `${m.type}${m.v != null ? ` ${m.v}` : ''}${target}`;
}

export const cc = (action: Action, device: string, n: number, v: number | string, note?: string): PlanMsg => ({
  action,
  type: 'CC',
  device,
  n,
  v,
  note,
});
export const pc = (action: Action, device: string, n: number, note?: string): PlanMsg => ({
  action,
  type: 'PC',
  device,
  n,
  note,
});

export const KERNOM_DEVICES = ['ridge', 'moho', 'elipse'] as const;

/**
 * Kernom slot + explicit engage. A PC only turns the pedal on when it loads a
 * different slot: after allOff (CC28 = 0) a PC for the slot already loaded
 * leaves it bypassed (seen on the Moho, bank 1 D after A).
 */
export const kernom = (action: Action, device: (typeof KERNOM_DEVICES)[number], n: number, note?: string): PlanMsg[] => [
  pc(action, device, n, note),
  cc(action, device, 28, 127, 'engage'),
];

/** Turn every on/off pedal off; scenes add back what they need. */
export const allOff = (a: Action = 'Press'): PlanMsg[] =>
  [cc(a, 'ridge', 28, 0), cc(a, 'moho', 28, 0), cc(a, 'elipse', 28, 0), cc(a, 'pog3', 79, 0), cc(a, 'tensor', 88, 0), cc(a, 'lvx', 14, 0)].map(
    (m) => ({ ...m, group: 'all off' }),
  );

/**
 * LVX preset + engage. Never PC 0: on the LVX that is BYPASS, not a preset.
 * CC14 = 127 after the PC because a PC is not documented to engage it.
 */
const dly = (n: number, note?: string): PlanMsg[] => [pc('Press', 'lvx', n, note), cc('Press', 'lvx', 14, 127, 'LVX on')];

/** LVX one-shot CC (looper transport, hold): the manual gives "press = 127". */
const lvxPress = (key: string, name: string, n: number, purpose: string): PlanPreset => ({ key, name, purpose, msgs: [cc('Press', 'lvx', n, 127)] });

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

export const jumpHome = (key: string): PlanPreset => ({
  key,
  name: 'HOME<',
  purpose: 'Jump back to bank 1.',
  msgs: [{ action: 'Press', type: 'Bank Jump', v: 'Bank 1' }],
});

export const jump = (key: string, name: string, bank: number): PlanPreset => ({
  key,
  name,
  purpose: `Jump to bank ${bank}.`,
  msgs: [{ action: 'Press', type: 'Bank Jump', v: `Bank ${bank}` }],
});

const toggle = (key: string, name: string, purpose: string, on: PlanMsg[], off: PlanMsg[]): PlanPreset => ({
  key,
  name,
  toggle: true,
  purpose,
  msgs: [...on.map((m) => ({ ...m, action: 'Pos 1' as Action })), ...off.map((m) => ({ ...m, action: 'Pos 2' as Action }))],
});

const tap = (key: string): PlanPreset => ({
  key,
  name: 'TAP',
  purpose: 'Tap tempo for the MC8 clock.',
  msgs: [{ action: 'Press', type: 'MIDI Clock Tap', note: 'MC8 averages 3 taps' }],
});

/**
 * Gate per scene: 'on' = threshold 7.3 (the default), 'heavy' = 10.0 (METAL,
 * HARDCORE, SWEDEATH), 'off' = threshold 0 for scenes built on Tensor holds or
 * slow swells. The Tensor sits before the ACS1, so a gate chops its holds when
 * the strings stop; the LVX and NightSky come after it and are never cut.
 */
export type Gate = 'on' | 'heavy' | 'off';

const gateMsg = (g: Gate, action: Action = 'Press'): PlanMsg =>
  g === 'off'
    ? cc(action, 'acs1', GATE.cc, GATE.off, 'gate off (threshold 0)')
    : cc(action, 'acs1', GATE.cc, g === 'heavy' ? GATE.heavy : GATE.on, `gate on (threshold ${g === 'heavy' ? GATE.heavyDisplay : GATE.display})`);

/**
 * ACS1 preset, then boost and gate sent explicitly: the manual does not say
 * whether the gate is stored per preset. CC30 = 127 last: bank 36 L ACS BYPASS
 * can leave the ACS1 bypassed, and a PC is not known to engage it.
 */
const amp = (n: number, gate: Gate, boost = false, note = acs1Slot(n)): PlanMsg[] => [
  pc('Press', 'acs1', n, note),
  cc('Press', 'acs1', 31, boost ? 127 : 0, boost ? 'boost on' : 'boost off'),
  gateMsg(gate),
  cc('Press', 'acs1', 30, 127, 'ACS1 on'),
];

/** NightSky onboard preset + on, or bypassed (null). */
const verb = (n: number | null, note?: string): PlanMsg[] =>
  n == null ? [cc('Press', 'nightsky', 102, 0, 'reverb off')] : [pc('Press', 'nightsky', n, note), cc('Press', 'nightsky', 102, 127)];

/** Open the gate; the second press restores the bank's default threshold (`back`). */
const gateOff = (key: string, back: Exclude<Gate, 'off'> = 'on'): PlanPreset =>
  toggle(
    key,
    'GATE OFF',
    `Open the ACS1 gate (threshold 0) so Tensor holds, loops and swells ring through (LVX and NightSky tails come after the gate and are never cut); press again for threshold ${back === 'heavy' ? GATE.heavyDisplay : GATE.display}.`,
    [gateMsg('off')],
    [gateMsg(back)],
  );

/** The Pitch Fork+ has no MIDI: scenes that use it say which preset to pick and stomp. */
const byHand = (preset: number, what: string) =>
  `Pitch Fork+ (no MIDI): pick preset ${preset} (${what}) and step on it by hand; step off before the next scene, since no scene can turn it off.`;

const nsEnter = [cc('On Bank Enter', 'nightsky', 60, 127, 'allow CC100 expression'), cc('On Bank Enter', 'nightsky', 63, 127, 'follow clock')];

/** Hotone Ampero Press 25K on Omniport 4 → NightSky CC100 over DIN (the NightSky is on the desk). */
const hotone: PlanExp = {
  slot: 4,
  port: 'Omniport 4',
  pedal: 'Hotone',
  name: 'NS exp',
  targets: [{ device: 'nightsky', cc: 100, min: 0, max: 127, note: 'NightSky heel/toe morph (needs MIDI expression CC60 on in the preset)' }],
};

const swell: PlanExp = {
  slot: 3,
  port: 'Omniport 3',
  pedal: 'EX-P',
  name: 'Swell',
  targets: [
    { device: 'acs1', cc: 22, min: 0, max: 105, curve: 'Custom +6 (log-ish)', note: 'ACS1 volume L' },
    { device: 'acs1', cc: 23, min: 0, max: 105, curve: 'Custom +6 (log-ish)', note: 'ACS1 volume R (same range, keeps stereo balanced)' },
  ],
};

// ───────────────────────────── Channels & ports ─────────────────────────────

export const CHANNEL_PLAN: { ch: number; device: string; how: string }[] = [
  { ch: 1, device: 'ridge', how: 'Factory default — nothing to do.' },
  { ch: 2, device: 'moho', how: 'Power-up menu, FUZZ knob zone 2.' },
  { ch: 3, device: 'elipse', how: 'Power-up menu, SWIRL knob zone 3.' },
  { ch: 4, device: 'pog3', how: 'Global Settings → MIDI → Channel 4 (leave OMNI and it hears everything). Thru ON.' },
  { ch: 5, device: 'tensor', how: 'Web editor Config tab over USB.' },
  { ch: 6, device: 'nightsky', how: 'Globals: SPEED knob → blue (learn), then MC8 bank 30, page 1, switch G (NS CH6), which sends only PC 0 on ch 6.' },
  { ch: 7, device: 'acs1', how: 'Global Preferences (press Middle + Right encoders) → MIDI → Chnl 7.' },
  { ch: 8, device: 'rc505', how: 'MENU → MIDI → RX CH CTL 8 (rhythm stays on 10).' },
  { ch: 9, device: 'lvx', how: 'On pedal: short-press C3 from Preset Page → turn C3 left 2–3 clicks to GLOBALS → C1 selects MIDI CHANNEL, C2 sets 9; same menu MIDI OUT = THRU (re-set after prEDITOR!), MIDI CLOCK = LISTEN.' },
  { ch: 11, device: 'keystep37', how: 'KeyStep 37 mk2: encoder → MIDI → Output Channel 11 (Input Channel 16); Volca Keys receives on 11 (hold MEMORY at power-on, key 11).' },
  { ch: 12, device: 'volca-bass', how: 'Hold MEMORY while powering on → step 12. The KeyStep plays it when its Output Channel is 12.' },
  { ch: 13, device: 'volca-drum', how: 'Hold REC while powering on → step 13 (single-channel mode: all six parts on 13, notes 60/62/64/65/67/69).' },
  {
    ch: LF_CHANNEL,
    device: LF_ID,
    how: 'Trial only (from 2026-11-16). Power the pedal up with both of its footswitches held, let go, then MC8 bank 30, page 3, switch G (LF CH14), which sends only PC 0 on ch 14. It ships on ch 2, the Moho\u2019s, so learn the channel before it shares a cable with anything.',
  },
  { ch: 15, device: 'mc8', how: 'MC8 receive channel (Controller Settings).' },
];

/** Channels only the KeyStep sends on; no MC8 message may target them. */
export const SYNTH_CHANNELS = [11, 12, 13] as const;

export const CHANNEL_NOTES = [
  'Ch 9 is the Meris LVX. The EHX Pitch Fork+ has no MIDI (no DIN, TRS or USB MIDI), so it gets no channel and no cable; like the HM300 it is stomped by hand.',
  'Ch 10 is the RC-505 rhythm default; leave it alone. That is why the Volca Drum is on 13, not the usual drum channel 10.',
  'Ch 11–13 are the synth corner Volcas (Keys, Bass, Drum), and Kinotone Ghosts listens on ch 14 over CME Thru5 THRU 4. Only the KeyStep sends on that Thru5 bus; with its MIDI Thru Off, nothing the MC8 sends reaches the Volcas or Ghosts except the re-sent clock and Start/Stop.',
  'Ch 14 is lent to the Chase Bliss Lost + Found for its one-week trial (from 2026-11-16, /gear/lost-found/trial). Only bank 45 and the channel-learn key on bank 30 send on it. Because KeyStep MIDI Thru is Off, Kinotone Ghosts on Thru5 THRU 4 also uses ch 14 with zero overlap (Ghosts only hears the KeyStep; the trial pedal only hears the MC8). The TD-3 is only a gear idea (/learn/synth): if it is ever bought while the pedal stays, it takes a new channel or shares 14, since the TD-3 would only hear the KeyStep through the Thru5 and the pedal only hears the MC8.',
  'Ch 16 is unused on purpose: the POG3 treats CC122/124/125 on ch 16 as system commands, and the KeyStep\u2019s MIDI Input Channel (notes there drive its sequencer) is parked on 16.',
];

export const PORTS: { port: string; mode: string; feeds: string; cable: string }[] = [
  {
    port: 'MIDI Out (5-pin)',
    mode: 'DIN',
    feeds: 'POG3 → LVX (MIDI OUT = THRU) → patch bay MIDI 1 → NightSky on the desk → RC-505 → KeyStep 37 mk2 (daisy chain through each Thru). The KeyStep re-sends the clock from its MIDI Out into a CME Thru5 WC, which feeds the Volca Keys, Bass and Drum.',
    cable: '5-pin DIN: MC8 → POG3, POG3 → LVX, LVX → MOD MIDI 1, MOD → NightSky (3 m), NightSky → RC-505 (short), RC-505 → KeyStep; 1 KeyStep → Thru5, 3 short Thru5 → Volcas',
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
    feeds: 'M-Audio EX-P #1 (polarity switch "M-Audio" = wiper on tip, as the MC8 needs; range knob fully CCW). Calibrate heel/toe. EX-P #2 is not on the MC8: it lives in the Pitch Fork+ EXP jack.',
    cable: '1/4" TRS–TRS',
  },
  {
    port: 'Omniport 4',
    mode: 'Expression (already set in the Nov 8 backup, same mode as Omniport 3). Lost + Found trial only: MIDI Out – Ring Active, set by hand',
    feeds: 'Hotone Ampero Press 25K. The NightSky is on the desk, so the MC8 sends the sweep as CC100 on ch 6 (every bank\u2019s exp slot 4; bank 3 also sweeps the Tensor blend, POG3 and LVX). Calibrate heel/toe once. Test the sweep: MIDI is 128 steps; if it steps audibly, fallback = a long TRS straight to the NightSky EXP jack. During the Lost + Found trial (from 2026-11-16, /gear/lost-found/trial) the Hotone is unplugged and this port feeds the pedal\u2019s MIDI jack instead: exp slot 4 does nothing until the port is back on Expression.',
    cable: '1/4" TRS–TRS (the same cable serves the trial)',
  },
  {
    port: 'Relay A / B (Pro)',
    mode: 'Unused',
    feeds:
      'Could press the Pitch Fork+ EXT jack (MODE tip / UP ring / DOWN tip+ring), but EXT only steps modes and values from wherever the pedal is and cannot bypass it, so scenes could not rely on it. Left free.',
    cable: '—',
  },
  {
    port: 'MIDI In (5-pin)',
    mode: '—',
    feeds: 'Unused. The MC8 is the clock master, so nothing feeds it.',
    cable: '—',
  },
];

// ───────────────────────────── Banks ─────────────────────────────

/**
 * Banks for the BUILD presets (src/data/mc8-build.ts), past everything the
 * plan uses or reserves (1–4, 5–28 songs, 30–36). SETUP page 2 G/H and page 3 E jump to them.
 */
export const BUILD_BANK_NUMBERS = [37, 38, 39] as const;

export const setToggle = (pos: 'Pos 1' | 'Pos 2', keys: string, note?: string): PlanMsg => ({
  action: 'Press',
  type: 'Set Toggle',
  v: pos,
  keys,
  note,
  group: 'stomp sync',
});

/**
 * The state a scene leaves the pedals in: `device:cc` → last value, `device:pc` → last PC.
 * A Release message counts too: a held switch (Press 127, Release 0) leaves 0.
 * POG3 CC81 (load + on) also means CC79 = 127; CC82 (load + bypass) CC79 = 0.
 */
export function sceneState(msgs: PlanMsg[]): Map<string, number> {
  const s = new Map<string, number>();
  for (const m of msgs) {
    if (!m.device || (m.action !== 'Press' && m.action !== 'Release')) continue;
    const v = Number(m.v);
    if (m.type === 'PC') s.set(`${m.device}:pc`, m.n!);
    if (m.type !== 'CC') continue;
    s.set(`${m.device}:${m.n}`, v);
    if (m.device === 'pog3' && m.n === 81) s.set('pog3:79', 127);
    if (m.device === 'pog3' && m.n === 82) s.set('pog3:79', 0);
  }
  return s;
}

const stateKey = (m: PlanMsg) => `${m.device}:${m.type === 'PC' ? 'pc' : m.n}`;

/**
 * Where a scene leaves a toggle preset: 'Pos 2' when the state already holds
 * everything its Pos 1 press would send (so the next press sends Pos 2), 'Pos 1'
 * otherwise, or null when the scene touches none of what the toggle controls.
 */
export function togglePosAfter(scene: Map<string, number>, t: PlanPreset): 'Pos 1' | 'Pos 2' | null {
  const own = t.msgs.filter((m) => m.device && (m.type === 'CC' || m.type === 'PC'));
  if (!own.some((m) => m.type === 'CC' && scene.has(stateKey(m)))) return null;
  const pos1 = own.filter((m) => m.action === 'Pos 1');
  return pos1.length && pos1.every((m) => scene.get(stateKey(m)) === (m.type === 'PC' ? m.n : Number(m.v))) ? 'Pos 2' : 'Pos 1';
}

/**
 * Scenes set the toggle position of the stomp toggles in their bank (MC8 Set
 * Toggle), so the first stomp press after a scene flips the pedal instead of
 * re-sending the state the scene already set.
 */
function syncToggles(bank: PlanBank): PlanBank {
  const toggles = bank.presets.filter((p) => p.toggle);
  if (!toggles.length) return bank;
  return {
    ...bank,
    presets: bank.presets.map((p) => {
      if (p.toggle) return p;
      const state = sceneState(p.msgs);
      const at = { 'Pos 1': '', 'Pos 2': '' };
      for (const t of toggles) {
        const pos = togglePosAfter(state, t);
        if (pos) at[pos] += t.key;
      }
      const sync = (['Pos 2', 'Pos 1'] as const).filter((pos) => at[pos]).map((pos) => setToggle(pos, at[pos], `stomp sync: next press sends ${pos}`));
      if (!sync.length) return p;
      // A Bank Jump leaves the bank, so the sync goes before it (bank 45 HOME<), not after.
      const jumpAt = p.msgs.findIndex((m) => m.type === 'Bank Jump');
      return { ...p, msgs: jumpAt < 0 ? [...p.msgs, ...sync] : [...p.msgs.slice(0, jumpAt), ...sync, ...p.msgs.slice(jumpAt)] };
    }),
  };
}

const homeScene: PlanMsg[] = [
  ...allOff(),
  ...amp(ACS1.clean, 'on', false, 'Bank A Red = clean amp'),
  pc('Press', 'nightsky', 0, 'onboard 1 = "room" verb'),
  cc('Press', 'nightsky', 102, 127),
];

const clean = (elipse?: number): PlanPreset => ({
  key: 'D',
  name: 'CLEAN',
  purpose: `Clean amp (ACS1 PC 0), gate ${GATE.display}, LVX ${LVX.home} HOME DLY, room verb${elipse ? ', Elipse factory preset ' + elipse : ''}.`,
  msgs: [
    ...allOff(),
    ...(elipse ? [...kernom('Press', 'elipse', elipse)] : []),
    ...amp(ACS1.clean, 'on'),
    ...dly(LVX.home, 'HOME DLY'),
    ...verb(NIGHTSKY.room),
  ],
});

/** Bank 29 scene: clean amp (or given), gate on (7.3), one LVX preset, room verb. */
const stereo = (key: string, name: string, slot: number, purpose: string, acs = ACS1.clean, ns: number | null = NIGHTSKY.room, gate: Gate = 'on'): PlanPreset => ({
  key,
  name,
  purpose,
  msgs: [...allOff(), ...amp(acs, gate), ...dly(slot, name), ...verb(ns)],
});

// Lost + Found (bank 45, trial). Everything it is sent is a CC from src/data/lost-found.ts, plus PC 0.
const lfCc = (s: LfSend, action: Action = 'Press'): PlanMsg => cc(action, LF_ID, s.cc, s.v, s.note);
/**
 * PC 0 = Live: drops any stored preset, so the CCs after it are the whole sound. It is the only
 * PC the plan ever sends on this channel: PC 1–122 would recall a slot, or save to it while both
 * footswitches are held.
 */
const lfLive = (): PlanMsg => pc('Press', LF_ID, 0, 'Live: no stored preset under the recipe');
/** A scene key: PC 0, then the full recipe. Only the Lost + Found is touched. */
const lfScenePreset = (s: LfScene): PlanPreset => ({
  key: s.key,
  name: s.name,
  purpose: `${s.title}${s.factory ? ` (the manual\u2019s ${s.factory} combination)` : ''}: ${lfSummary(s)}. ${s.why} Sends only to the Lost + Found.`,
  msgs: [lfLive(), ...lfSceneSends(s).map((m) => lfCc(m))],
});

/**
 * CC 8 values for bank 2, page 3 SEL TRK1–5 (ASSIGN 8 = CUR.TRK NUM, TARGET MIN TRACK1, MAX TRACK5).
 *
 * Calibration step 36 (2026-11-15, memory 02): value 127 picked track 1 and value 0 picked track 5,
 * the reverse of 127 = MAX. The file is not swapped: memory 02 holds MIN 0 / MAX 4 in the same
 * fields (I, J) as memory 98, where the values were set by hand on the panel, and ASSIGN 16 keeps
 * its MAX 100 in J. So the reversal is how the unit maps the value, and the MC8 values follow it.
 *
 * Values between 0 and 127 were not tested (the fallback test was skipped). Each middle value picks
 * the right track under both likely mappings, in the observed direction, whether the unit reverses
 * the value first or the track index after:
 *   equal bands  track index = floor(x × 5 / 128)  (bands of 25.6)
 *   rounding     track index = round(x × 4 / 127)
 * Track 2 needs 80–101 under both, track 3 52–75, track 4 26–47: 90, 64 and 37 sit in the middle
 * of each window (symmetric, so the same set works if the direction turns out the other way round,
 * with the names reversed). The ends are the two tested values. Plain truncation
 * (floor(x × 4 / 127)) would put 64 on track 2: the loading page's first check would show it.
 */
export const RC505_SEL = [127, 90, 64, 37, 0] as const;

const PLAN_BANKS: PlanBank[] = [
  {
    n: 1,
    name: 'HOME',
    purpose:
      `Scenes + recall. Page 1, switch A (HOME) is the "reset to known-good" button that the old board never had. Page 2 (press B+C together) is per-pedal stomp toggles; page 3 holds four POG3 scenes. ACS1 gate ${GATE.display} in every scene except AMBIENT and GLITCH (page 1, switches F and G) and SHIMMER and ORGAN (page 3, switches A and C): Tensor holds and slow swells, gate off. Page 3, switch F (GATE OFF) opens it for a hold and puts ${GATE.display} back. HOME resets everything MIDI; the Pitch Fork+ and HM300 have no MIDI, so check their LEDs are off (Pitch Fork+ off = standard tuning).`,
    onEnter: nsEnter,
    presets: [
      { key: 'A', name: 'HOME', purpose: `Clean amp + room verb, everything MIDI off. ACS1 gate ${GATE.display}. Step off the Pitch Fork+ and HM300 if lit.`, msgs: homeScene },
      {
        key: 'B',
        name: 'CRUNCH',
        purpose: 'Ridge on a saved crunch, driven amp channel.',
        msgs: [
          ...allOff(),
          ...kernom('Press', 'ridge', RIDGE.crunch, 'slot 1 = crunch'),
          ...amp(ACS1.driven, 'on', false, 'Bank A Green = driven amp'),
          ...verb(0),
        ],
      },
      {
        key: 'C',
        name: 'LEAD',
        purpose: `Ridge lead preset + ACS1 boost + LVX ${LVX.lead} LEAD DLY + lead verb.`,
        msgs: [
          ...allOff(),
          ...kernom('Press', 'ridge', RIDGE.lead, 'slot 2 = lead'),
          ...amp(ACS1.driven, 'on', true),
          ...dly(LVX.lead, 'LEAD DLY'),
          ...verb(1, 'onboard 2 = lead plate'),
        ],
      },
      {
        key: 'D',
        name: 'FUZZ',
        purpose: 'Moho fuzz over the driven amp.',
        msgs: [...allOff(), ...kernom('Press', 'moho', MOHO.fuzz, 'slot 1 = fuzz'), ...amp(ACS1.driven, 'on'), ...verb(0)],
      },
      {
        key: 'E',
        name: 'OCTAVE',
        purpose: 'POG3 organ/12-string + chorus + shimmer.',
        msgs: [
          ...allOff(),
          cc('Press', 'pog3', 81, pog3Load(POG3.organ), 'load preset 1 + ON'),
          ...kernom('Press', 'elipse', ELIPSE.chorus, 'factory Classic Chorus'),
          ...amp(ACS1.clean, 'on'),
          ...verb(2, 'onboard 3 = shimmer'),
        ],
      },
      {
        key: 'F',
        name: 'AMBIENT',
        purpose: `Big NightSky pad, slow vibe, Tensor ready for holds, LVX ${LVX.tape} TAPE ECHO into the pad. Gate off: the Tensor is before the ACS1, so a gate would chop its holds. Hotone (Omniport 4) → NightSky morph.`,
        msgs: [
          ...allOff(),
          ...kernom('Press', 'elipse', ELIPSE.vibe, 'factory 60s Vibe'),
          pc('Press', 'tensor', TENSOR.stretch, 'preset 1 = gentle stretch'),
          cc('Press', 'tensor', 88, 127),
          ...amp(ACS1.clean, 'off'),
          ...dly(LVX.tape, 'TAPE ECHO'),
          ...verb(3, 'onboard 4 = huge pad'),
        ],
      },
      {
        key: 'G',
        name: 'GLITCH',
        purpose: `Tensor random/reverse preset → LVX ${LVX.glitch} GLITCH (grain repeats) into a dark NightSky. Gate off, so the Tensor\u2019s reversed and held fragments are not chopped between notes.`,
        msgs: [
          ...allOff(),
          pc('Press', 'tensor', TENSOR.random, 'preset 2 = random'),
          cc('Press', 'tensor', 88, 127),
          ...amp(ACS1.clean, 'off'),
          ...dly(LVX.glitch, 'GLITCH'),
          ...verb(4),
        ],
      },
      {
        key: 'H',
        name: 'TAP',
        purpose:
          'Tap tempo for the MC8 clock (everything synced follows). Long press: MIDI Start for the KeyStep and the Volcas. The RC-505 rhythm ignores it (SYNC START OFF): start that with bank 2, page 2, switch G (RHYTHM).',
        msgs: [
          { action: 'Press', type: 'MIDI Clock Tap', note: 'MC8 averages 3 taps' },
          { action: 'Long Press', type: 'Real Time', v: 'Start', note: 'starts KeyStep + Volcas; RC-505 rhythm: bank 2 O', show: 'starts KeyStep + Volcas; RC-505 rhythm: bank 2, page 2, switch G (RHYTHM)' },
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
      {
        key: 'Q',
        name: 'SHIMMER',
        purpose: `POG3 SHIMMER (preset ${POG3.shim}: +1 and +2 octaves with a slow attack) → LVX ${LVX.shimmer} SHIMMER DLY into the huge pad, 60s Vibe before it. Gate off: the octaves swell in slowly and a gate would cut them as the note fades. Was a Pitch Fork+ shimmer slot.`,
        msgs: [
          ...allOff(),
          ...kernom('Press', 'elipse', ELIPSE.vibe, 'factory 60s Vibe'),
          cc('Press', 'pog3', 81, pog3Load(POG3.shim), `load preset ${POG3.shim} SHIMMER + ON`),
          ...amp(ACS1.clean, 'off'),
          ...dly(LVX.shimmer, 'SHIMMER DLY'),
          ...verb(NIGHTSKY.pad, 'onboard 4 = huge pad'),
        ],
      },
      {
        key: 'R',
        name: '12 STRING',
        purpose: `POG3 12 STRING (preset ${POG3.twelve}: dry + a quieter, slightly detuned octave up) with Classic Chorus and a room. Was a Pitch Fork+ 12-string slot.`,
        msgs: [
          ...allOff(),
          ...kernom('Press', 'elipse', ELIPSE.chorus, 'factory Classic Chorus'),
          cc('Press', 'pog3', 81, pog3Load(POG3.twelve), `load preset ${POG3.twelve} 12 STRING + ON`),
          ...amp(ACS1.clean, 'on'),
          ...verb(NIGHTSKY.room),
        ],
      },
      {
        key: 'S',
        name: 'ORGAN',
        purpose: `POG3 ORGAN PAD (preset ${POG3.organPad}: fifth + octaves, slow attack, filtered) with vibe and the huge pad. Gate off: DRY ATTACK swells every note in from silence, which a gate would cut. Was a Pitch Fork+ organ slot.`,
        msgs: [
          ...allOff(),
          ...kernom('Press', 'elipse', ELIPSE.vibe, 'factory 60s Vibe'),
          cc('Press', 'pog3', 81, pog3Load(POG3.organPad), `load preset ${POG3.organPad} ORGAN PAD + ON`),
          ...amp(ACS1.clean, 'off'),
          ...verb(NIGHTSKY.pad),
        ],
      },
      {
        key: 'T',
        name: 'WASH',
        purpose: `Moho fuzz → POG3 WASH (preset ${POG3.wash}: detuned dry + octave up) → driven amp → huge pad. Shoegaze wall; was a Pitch Fork+ wash slot.`,
        msgs: [
          ...allOff(),
          ...kernom('Press', 'moho', MOHO.fuzz, 'slot 1 = fuzz'),
          cc('Press', 'pog3', 81, pog3Load(POG3.wash), `load preset ${POG3.wash} WASH + ON`),
          ...amp(ACS1.driven, 'on'),
          ...verb(NIGHTSKY.pad),
        ],
      },
      { ...stomp('U', 'lvx', 14, 'LVX'), purpose: 'Toggle the LVX on/off on whatever preset the last scene (or bank 29) loaded.' },
      gateOff('V'),
      {
        ...jump('W', 'LOST+FOUND', LF_BANK),
        purpose: `Jump to bank ${LF_BANK}, the Lost + Found lab (one-week trial from 2026-11-16, /gear/lost-found/trial). Sends nothing else: the sound stays as it is until a key in that bank is pressed.`,
      },
    ],
    exp: [swell, hotone],
  },
  {
    n: 2,
    name: 'LOOPER',
    purpose:
      'RC-505mkII transport for the memories with the MC8 template (01 MC8 TEMPLATE, 02–06; the ASSIGN table below, stored per memory: WRITE-copy memory 01 into each song memory, see /setup). This bank sends no PC, so it acts on whatever memory is loaded. Page 1: record tracks 1–5, all play, undo, and the MC8 tap tempo. Page 2 acts on the current track: clear, play/stop, mark, back to the mark, reverse, FX while held, then the rhythm and HOME. Page 3 picks the current track (SEL TRK1–5) and latches the FX. Recording a track makes it the current track, so the page 3 picks are only needed to reach a track you did not just record. Track buttons fire on Press for tight timing; the clear is on page 2 so it cannot be hit by accident.',
    presets: [
      ...[1, 2, 3, 4, 5].map((t) => ({
        key: 'ABCDE'[t - 1],
        name: `TRK${t}`,
        purpose: `Track ${t} rec → play → overdub. Recording a track also makes it the current track (tested 2026-11-15).`,
        msgs: [cc('Press', 'rc505', t, 127), cc('Release', 'rc505', t, 0)],
      })),
      gated('F', 'rc505', 6, 'ALL PLAY', 'All tracks start/stop.'),
      gated('G', 'rc505', 7, 'UNDO', 'Undo/redo on the current track.'),
      {
        ...tap('H'),
        purpose:
          'MC8 tap tempo, the same as bank 1, page 1, switch H (TAP). The RC-505 follows the MC8 clock, so this sets the loop tempo: tap it before the first recording, since changing the tempo under recorded loops stretches or drifts them. Since plan v12 this switch sends no CC: ASSIGN 8 is CUR.TRK NUM now (page 3), not the RC-505’s own TAP TEMPO.',
      },
      gated('I', 'rc505', 9, 'CLEAR', 'Clear the current track (ASSIGN 9 = CUR.TRK CLEAR): the track you recorded last, or the one picked on page 3.'),
      gated('J', 'rc505', 10, 'PLAY/STOP', 'Stop the current track; press again to restart it at once (ASSIGN 10 = CUR.TRK PLY/STP, tested 2026-11-15).'),
      gated('K', 'rc505', 11, 'MARK', 'Set a mark on the current track (ASSIGN 11 = CUR.TRK M.SET).'),
      gated('L', 'rc505', 12, 'BACK', 'Back to the mark: the current track returns to how it was when you pressed MARK (ASSIGN 12 = CUR.TRK M.BACK, tested 2026-11-15).'),
      gated('M', 'rc505', 13, 'REVERSE', 'Reverse the current track; it stays reversed until the next press (ASSIGN 13 = CUR.TRK REVERSE, tested 2026-11-15).'),
      gated(
        'N',
        'rc505',
        14,
        'FX HOLD',
        'Track FX A (BEAT REPEAT stutter) on while held, off on release (ASSIGN 14 follows the CC level: 127 on, 0 off, whatever the slot’s SW MODE, tested 2026-11-15). In 05 KARAOKE ASSIGN 14 is the MIC2 reverb instead, which is on at load: releasing this switch turns it off.',
      ),
      gated('O', 'rc505', 15, 'RHYTHM', 'Rhythm start/stop (ASSIGN 15 = RHYTHM ST/STP).'),
      jumpHome('P'),
      ...RC505_SEL.map((v, i) => ({
        key: 'QRSTU'[i],
        name: `SEL TRK${i + 1}`,
        purpose: `Make track ${i + 1} the current track: CC 8 = ${v} (ASSIGN 8 = CUR.TRK NUM). Press only; the value picks the track, see RC505_SEL.`,
        msgs: [cc('Press', 'rc505', 8, v, `track ${i + 1}`)],
      })),
      toggle(
        'V',
        'FX LATCH',
        'Latch the FX on ASSIGN 14: first press on (127), second press off (0). Track FX A (BEAT REPEAT) in 01–04 and 06; in 05 KARAOKE the MIC2 reverb, which loads on, so there the first press keeps it on and the second turns it off. Page 2, switch F (FX HOLD) sends the same CC and leaves the FX off, so it also sets this switch back to “next press on” (Set Toggle).',
        [cc('Press', 'rc505', 14, 127, 'FX on')],
        [cc('Press', 'rc505', 14, 0, 'FX off')],
      ),
    ],
    exp: [
      {
        slot: 3,
        port: 'Omniport 3',
        pedal: 'EX-P',
        name: 'Trk level',
        targets: [{ device: 'rc505', cc: 16, min: 0, max: 127, note: 'ASSIGN 16: CC#16 → CUR.TRK LEVEL' }],
      },
      hotone,
    ],
  },
  {
    n: 3,
    name: 'TEXTURE',
    purpose: `Hands-on Tensor + NightSky performance controls, plus LVX hold and half speed (page 3, switches A and B). This bank keeps the last scene\u2019s ACS1 gate (${GATE.display}, ${GATE.heavyDisplay} after METAL/HARDCORE), which chops Tensor holds and loops when the strings stop: page 3, switch C (GATE OFF) opens it (press again for ${GATE.display}).`,
    onEnter: nsEnter,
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
      lvxPress('Q', 'LVX HOLD', 118, 'LVX hold modifier (CC118): triggers whatever the preset\u2019s HOLD modifier does (e.g. ramps feedback, half speed).'),
      {
        key: 'R',
        name: 'HALF SPD',
        toggle: true,
        purpose: 'LVX delay half speed on (5.08 s max, an octave down) / off (CC119).',
        msgs: [cc('Pos 1', 'lvx', 119, 127, 'half speed'), cc('Pos 2', 'lvx', 119, 0, 'normal')],
      },
      gateOff('S'),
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
        pedal: 'Hotone',
        name: 'Big swell',
        targets: [
          { device: 'nightsky', cc: 100, min: 0, max: 127, note: 'NightSky heel/toe morph' },
          { device: 'tensor', cc: 23, min: 0, max: 90, note: 'Tensor blend' },
          { device: 'pog3', cc: 4, min: 0, max: 127, note: 'POG3 exp (Warp/Filter per preset)' },
          { device: 'lvx', cc: 4, min: 0, max: 127, note: 'LVX EXP assignments (per preset)' },
        ],
      },
    ],
  },
  {
    n: '4–28',
    name: 'SONG: <title>',
    purpose:
      `One bank per song. On enter: set tempo, recall the RC-505 memory and the song\u2019s base sounds. Page 1: switches A–D are song sections, E–H the few stomps that song actually uses. Page 2, switch A (GATE OFF) opens the ACS1 gate for a Tensor hold (HOLD is page 1, switch H). Copy bank 4 as a template. Tuning: the default is STANDARD (Pitch Fork+ off). The Pitch Fork+ has no MIDI, so the MC8 cannot send a tuning: for a half-step-down song put "-1/2" in the bank name (it shows on the MC8 screen on enter) and engage Pitch Fork+ preset ${PITCH_FORK.halfDown} by hand (${PITCH_FORK.wholeDown} for a whole step).`,
    onEnter: [
      { action: 'On Bank Enter', type: '…', note: `tuning: STD = Pitch Fork+ off (default); "-1/2" in the bank name = Pitch Fork+ preset ${PITCH_FORK.halfDown} on, by hand (not a MIDI message)` },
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
      gateOff('I'),
    ],
    exp: [swell, hotone],
  },
  {
    n: 29,
    name: 'STEREO',
    purpose:
      `Meris LVX bank: stereo delays, tremolo, auto-pan, glitch and the LVX looper, each over the clean amp (gate ${GATE.display}; off in SWELL) and a room verb. The LVX is after the gate, so its repeats and loops are never cut. Page 1: switches A–E are scenes, switch F is LVX on/off, switch G is half speed. Page 2: switches A–E are more scenes (switch E is LOOPER: press it first, it switches the preset to the looper), switches F–H are the LVX looper transport. Page 3: switch A the last looper control (L-FX2), B hold modifier, C tap, D GATE OFF. EX-P #1 (Omniport 3) sends LVX CC4 (each preset\u2019s EXP assignments), the Hotone (Omniport 4) the NightSky morph. Presets and recipes: /gear/lvx/presets.`,
    onEnter: nsEnter,
    presets: [
      stereo('A', 'PINGPONG', LVX.pingPong, `LVX ${LVX.pingPong} PING PONG: dotted-eighth echoes bouncing L/R on the clock.`),
      stereo('B', 'TREM', LVX.trem, `LVX ${LVX.trem} STEREO TREM: volume-pedal element under an LFO, quarter notes on the clock, opposite phase L/R.`),
      stereo('C', 'AUTO PAN', LVX.pan, `LVX ${LVX.pan} AUTO PAN: the tremolo preset with the LFO on balance, so the guitar sweeps L ↔ R.`),
      clean(),
      stereo('E', 'WIDE TAPE', LVX.wideTape, `LVX ${LVX.wideTape} WIDE TAPE: multitap tape heads spread across L/R.`),
      stomp('F', 'lvx', 14, 'LVX'),
      {
        key: 'G',
        name: 'HALF SPD',
        toggle: true,
        purpose: 'LVX delay half speed on (an octave down, twice the time) / off (CC119).',
        msgs: [cc('Pos 1', 'lvx', 119, 127, 'half speed'), cc('Pos 2', 'lvx', 119, 0, 'normal')],
      },
      jumpHome('H'),
      stereo('I', 'GLITCH', LVX.glitch, `LVX ${LVX.glitch} GLITCH: grain repeats (factory GLITCH_GRAIN start).`),
      stereo('J', 'REVERSE', LVX.reverse, `LVX ${LVX.reverse} REVERSE: reverse delay (factory REWIND start).`),
      stereo('K', 'CRUSH', LVX.crush, `LVX ${LVX.crush} BIT CRUSH: sample-rate / bit crush on the repeats, over the driven amp.`, ACS1.driven),
      stereo(
        'L',
        'SWELL',
        LVX.swell,
        `LVX ${LVX.swell} SWELL PAD: auto-swell into long, washed repeats and the huge pad. Gate off: the swell is played softly and needs the whole note, which a gate would cut as it fades.`,
        ACS1.clean,
        NIGHTSKY.pad,
        'off',
      ),
      stereo('M', 'LOOPER', LVX.looper, `LVX ${LVX.looper} LVX LOOPER: the 60 s stereo looper preset (looper inside the delay). Hold TAP on the pedal also enters looper mode. Then page 2, switches F–H and page 3, switch A.`),
      lvxPress('N', 'L-REC', 100, 'LVX looper record / overdub (CC100).'),
      lvxPress('O', 'L-PLAY', 101, 'LVX looper play / stop (CC101).'),
      lvxPress('P', 'L-FX1', 102, 'LVX looper FX1 (CC102: play once / retrigger / exp warp, per preset).'),
      lvxPress('Q', 'L-FX2', 103, 'LVX looper FX2 (CC103: reverse / half speed, per preset).'),
      lvxPress('R', 'LVX HOLD', 118, 'LVX hold modifier (CC118).'),
      tap('S'),
      gateOff('T'),
    ],
    exp: [
      {
        slot: 3,
        port: 'Omniport 3',
        pedal: 'EX-P',
        name: 'LVX exp',
        targets: [{ device: 'lvx', cc: 4, min: 0, max: 127, note: 'LVX EXP A–F assignments stored in each preset (most: EXP A = mix)' }],
      },
      hotone,
    ],
  },
  {
    n: 30,
    name: 'SETUP',
    purpose:
      'One-off utility presets for getting pedals into a known state (page 1, switch G = the NightSky channel learn, /setup). Page 2: switches A–F jump to the genre banks, G and H to BUILD 1 and 2; page 3, switch E jumps to BUILD 3 (banks 37–39: one button per pedal preset to create, checklist on /mc8/build). Page 3, switch G = the Lost + Found channel learn (trial, /gear/lost-found/trial). No TUNE STD / TUNE -1/2 buttons: the Pitch Fork+ has no MIDI, so the MC8 cannot bypass it or load a preset. Tune STD = Pitch Fork+ LED off; -1/2 = its preset 11 on (by hand).',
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
        purpose: 'MIDI Start (KeyStep and, through it, all three Volcas; RC-505 rhythm if SYNC START = RHYTHM/ALL).',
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
      {
        key: 'G',
        name: 'NS CH6',
        purpose:
          'NightSky channel learn: its only message is PC 0 on ch 6. In the NightSky globals (SPEED on blue = learn), press this. Other presets send a PC on another channel first (e.g. the ACS1 on 7), and the NightSky would learn that one.',
        msgs: [pc('Press', 'nightsky', NIGHTSKY.room, 'learn ch 6 (also loads onboard 1)')],
      },
      jumpHome('H'),
      jump('I', 'METAL', 31),
      jump('J', 'HARDCORE', 32),
      jump('K', 'GRUNGE', 33),
      jump('L', 'DOOM', 34),
      jump('M', 'PUNK', 35),
      jump('N', 'BASS', 36),
      jump('O', 'BUILD 1', BUILD_BANK_NUMBERS[0]),
      jump('P', 'BUILD 2', BUILD_BANK_NUMBERS[1]),
      jump('U', 'BUILD 3', BUILD_BANK_NUMBERS[2]),
      jump('V', 'STEREO', 29),
      ...(
        [
          ['Q', 'ridge', RIDGE.tight, 'Ridge tight boost'],
          ['R', 'ridge', RIDGE.grunge, 'Ridge grunge'],
          ['S', 'ridge', RIDGE.punk, 'Ridge punk'],
          ['T', 'moho', MOHO.doom, 'Moho doom fuzz'],
        ] as const
      ).map(([key, device, n, what]) => ({
        key,
        name: `${device === 'ridge' ? 'RDG' : 'MOHO'} SLOT${n}`,
        purpose: `Save helper: sends only PC ${n} to the ${nameOf(device)}. Put the pedal in MIDI-slot save mode (preset LED off, hold ON/OFF until slow blue blink), then press this to store "${what}".`,
        msgs: [pc('Press', device, n)],
      })),
      {
        key: 'W',
        name: 'LF CH14',
        purpose: `Lost + Found channel learn (trial): its only message is PC 0 on ch ${LF_CHANNEL}. Power the pedal up with both of its footswitches held, let go of them, then press this once. PC 0 is Live, so no stored preset is recalled. A PC saves a preset only while both footswitches are still down, and the manual gives slots 1–122, so PC 0 should have nowhere to save to (not tested): let go first all the same. Any other key first would send a PC on another channel, and the pedal would learn that one.`,
        msgs: [pc('Press', LF_ID, 0, `learn ch ${LF_CHANNEL} (PC 0 = Live, stores nothing)`)],
      },
    ],
  },

  // ───────────── Genre banks (31–36). Scenes A–D, stomps E–G, H = HOME, extras on page 2. ─────────────
  {
    n: 31,
    name: 'METAL',
    purpose:
      `C-7 Pro in drop A. Ridge as a tight boost into the Red/Tread amps, ACS1 gate at the heavy threshold ${GATE.heavyDisplay} in every metal scene (CLEAN gets the general ${GATE.display}); page 2, switch A (GATE OFF) opens it, press again for ${GATE.heavyDisplay}. POG3 for octave leads (OCT UP on page 1, switch F), the harmony fifth (HARMONY) and the SWEDEATH sub layer (SWE SUB). EX-P #1 (MC8) = ACS1 volume swell, the same foot motion as HARDCORE. Bends come from EX-P #2, which is always plugged into the Pitch Fork+ EXP jack (preset ${PITCH_FORK.bend}, by hand: the Pitch Fork+ has no MIDI); hold its BYPASS on preset ${PITCH_FORK.dive} for a momentary dive. Page 2, switch E (SWEDEATH): step on the HM300 (manual) for Swedish death metal. Page 2, switch F (HARMONY): POG3 fifth (preset ${POG3.harm5}). Page 2, switch G (SWE SUB): POG3 sub under SWEDEATH.`,
    onEnter: nsEnter,
    presets: [
      {
        key: 'A',
        name: 'RHYTHM',
        purpose: `Ridge tight boost → ACS1 METAL RHY (Red), gate ${GATE.heavyDisplay}, reverb off.`,
        msgs: [...allOff(), ...kernom('Press', 'ridge', RIDGE.tight, 'slot 3 = tight boost'), ...amp(ACS1.metal, 'heavy'), ...verb(null)],
      },
      {
        key: 'B',
        name: 'TIGHT',
        purpose: `Ridge tight boost → ACS1 METAL TGT (Tread), gate ${GATE.heavyDisplay}, reverb off.`,
        msgs: [...allOff(), ...kernom('Press', 'ridge', RIDGE.tight), ...amp(ACS1.metalTight, 'heavy'), ...verb(null)],
      },
      {
        key: 'C',
        name: 'LEAD',
        purpose: `Rhythm sound + ACS1 boost + LVX ${LVX.lead} LEAD DLY + lead plate. Gate stays on (the delay comes after it).`,
        msgs: [
          ...allOff(),
          ...kernom('Press', 'ridge', RIDGE.tight),
          ...amp(ACS1.metal, 'heavy', true),
          ...dly(LVX.lead, 'LEAD DLY'),
          ...verb(NIGHTSKY.plate, 'onboard 2 = lead plate'),
        ],
      },
      clean(),
      stomp('E', 'ridge', 28, 'RIDGE'),
      toggle(
        'F',
        'OCT UP',
        'POG3 OCT UP (90) on for octave leads and doubled riffs; press again to bypass. Whammy bends are on EX-P #2 → Pitch Fork+.',
        [cc('Press', 'pog3', 81, pog3Load(POG3.octUp), 'load preset 90 OCT UP + ON')],
        [cc('Press', 'pog3', 79, 0, 'bypass')],
      ),
      stomp('G', 'acs1', 31, 'BOOST'),
      jumpHome('H'),
      gateOff('I', 'heavy'),
      stomp('J', 'nightsky', 102, 'NSKY'),
      stomp('K', 'nightsky', 35, 'FREEZE'),
      tap('L'),
      {
        key: 'M',
        name: 'SWEDEATH',
        purpose: `Swedish death metal: step on the HM300 (manual, no MIDI). Ridge, Moho, Elipse, POG3 and Tensor off; NightSky off (dry); ACS1 SWEDEATH (PC ${ACS1.swedeath}, ${acs1Slot(ACS1.swedeath)}, London low gain) with the heavy gate like the rest of METAL: CC${GATE.cc} = ${GATE.heavy} (threshold ${GATE.heavyDisplay}), because full DIST hisses. The Ridge stays off because it sits after the HM300, so it cannot tighten its input. Step off the HM300 before pressing another scene. For extra weight press page 2, switch G (SWE SUB), the POG3 sub; the Pitch Fork+ alternative (octave into the HM300) is its preset ${PF_EXTRA.swedeAlt}, by hand.`,
        msgs: [...allOff(), ...amp(ACS1.swedeath, 'heavy'), ...verb(null)],
      },
      {
        key: 'N',
        name: 'HARMONY',
        purpose: `Harmony lead: the LEAD sound (tight boost, METAL RHY, boost, gate on, lead plate) + POG3 HARM 5 (preset ${POG3.harm5}: a fifth under the dry). For a third instead, Pitch Fork+ preset ${PF_EXTRA.thirds} by hand.`,
        msgs: [
          ...allOff(),
          ...kernom('Press', 'ridge', RIDGE.tight),
          cc('Press', 'pog3', 81, pog3Load(POG3.harm5), `load preset ${POG3.harm5} HARM 5 + ON`),
          ...amp(ACS1.metal, 'heavy', true),
          ...dly(LVX.lead, 'LEAD DLY'),
          ...verb(NIGHTSKY.plate, 'onboard 2 = lead plate'),
        ],
      },
      toggle(
        'O',
        'SWE SUB',
        `POG3 SUB (${POG3.sub}) with the dry full and the −1 voice at about 30%, under SWEDEATH (after the HM300). Press again to bypass.`,
        [
          cc('Press', 'pog3', 81, pog3Load(POG3.sub), `load preset ${POG3.sub} SUB + ON`),
          cc('Press', 'pog3', 111, 127, 'dry full'),
          cc('Press', 'pog3', 113, 40, '-1 oct ~30%'),
        ],
        [cc('Press', 'pog3', 79, 0, 'bypass')],
      ),
    ],
    exp: [swell, hotone],
  },
  {
    n: 32,
    name: 'HARDCORE',
    purpose:
      `C-7 Pro in drop A. Less gain, more mids than METAL; gate at the heavy ${GATE.heavyDisplay} (CLEAN ${GATE.display}). The NightSky and LVX sit after the gate, so FREEZE (page 2, switch A) and delay tails ring without opening it. Page 1, switch F (LEAD DLY) turns the lead delay on/off. Page 2, switch B (GATE OFF) opens it for a Tensor hold, press again for ${GATE.heavyDisplay}.`,
    onEnter: nsEnter,
    presets: [
      {
        key: 'A',
        name: 'RHYTHM',
        purpose: `Ridge tight boost → ACS1 HC RHY (mid-forward Red), gate ${GATE.heavyDisplay}, room verb (NightSky on so FREEZE is ready).`,
        msgs: [...allOff(), ...kernom('Press', 'ridge', RIDGE.tight), ...amp(ACS1.hardcore, 'heavy'), ...verb(NIGHTSKY.room)],
      },
      {
        key: 'B',
        name: 'BREAKDOWN',
        purpose: `ACS1 HC BRKDWN (Tread, more low end), gate ${GATE.heavyDisplay}, NightSky huge pad loaded for FREEZE.`,
        msgs: [...allOff(), ...kernom('Press', 'ridge', RIDGE.tight), ...amp(ACS1.breakdown, 'heavy'), ...verb(NIGHTSKY.pad, 'onboard 4 = huge pad')],
      },
      {
        key: 'C',
        name: 'LEAD',
        purpose: `Rhythm sound + ACS1 boost + LVX ${LVX.lead} LEAD DLY + lead plate.`,
        msgs: [...allOff(), ...kernom('Press', 'ridge', RIDGE.tight), ...amp(ACS1.hardcore, 'heavy', true), ...dly(LVX.lead, 'LEAD DLY'), ...verb(NIGHTSKY.plate)],
      },
      clean(),
      stomp('E', 'ridge', 28, 'RIDGE'),
      toggle('F', 'LEAD DLY', `LVX ${LVX.lead} LEAD DLY on for a riff or fill; press again to bypass the LVX.`, dly(LVX.lead, 'LEAD DLY'), [cc('Press', 'lvx', 14, 0, 'LVX off')]),
      stomp('G', 'acs1', 31, 'BOOST'),
      jumpHome('H'),
      stomp('I', 'nightsky', 35, 'FREEZE'),
      gateOff('J', 'heavy'),
      stomp('K', 'nightsky', 102, 'NSKY'),
      tap('L'),
      {
        key: 'M',
        name: 'HARMONY',
        purpose: `Metalcore harmony lead: HC RHY + boost + lead plate, gate on, + POG3 HARM 5 (preset ${POG3.harm5}: a fifth under the dry).`,
        msgs: [
          ...allOff(),
          ...kernom('Press', 'ridge', RIDGE.tight),
          cc('Press', 'pog3', 81, pog3Load(POG3.harm5), `load preset ${POG3.harm5} HARM 5 + ON`),
          ...amp(ACS1.hardcore, 'heavy', true),
          ...dly(LVX.lead, 'LEAD DLY'),
          ...verb(NIGHTSKY.plate),
        ],
      },
    ],
    exp: [swell, hotone],
  },
  {
    n: 33,
    name: 'GRUNGE',
    purpose: `Avenger in standard. Ridge mid-gain or Moho fuzz into the London crunch, Elipse chorus, POG3 octave up for leads. Gate ${GATE.display}; page 2, switch F (GATE OFF) opens it for feedback or a Tensor hold.`,
    onEnter: nsEnter,
    presets: [
      {
        key: 'A',
        name: 'CRUNCH',
        purpose: `Ridge grunge slot → ACS1 GRUNGE (London), gate ${GATE.display}, room verb.`,
        msgs: [...allOff(), ...kernom('Press', 'ridge', RIDGE.grunge, 'slot 4 = grunge'), ...amp(ACS1.grunge, 'on'), ...verb(NIGHTSKY.room)],
      },
      {
        key: 'B',
        name: 'FUZZ',
        purpose: `Moho fuzz → ACS1 GRUNGE, gate ${GATE.display}.`,
        msgs: [...allOff(), ...kernom('Press', 'moho', MOHO.fuzz, 'slot 1 = fuzz'), ...amp(ACS1.grunge, 'on'), ...verb(NIGHTSKY.room)],
      },
      {
        key: 'C',
        name: 'LEAD',
        purpose: `Ridge grunge + POG3 OCT UP (90) + ACS1 boost + LVX ${LVX.lead} LEAD DLY + lead plate.`,
        msgs: [
          ...allOff(),
          ...kernom('Press', 'ridge', RIDGE.grunge),
          cc('Press', 'pog3', 81, pog3Load(POG3.octUp), 'load preset 90 OCT UP + ON'),
          ...amp(ACS1.grunge, 'on', true),
          ...dly(LVX.lead, 'LEAD DLY'),
          ...verb(NIGHTSKY.plate),
        ],
      },
      clean(ELIPSE.chorus),
      stomp('E', 'ridge', 28, 'RIDGE'),
      stomp('F', 'moho', 28, 'MOHO'),
      toggle('G', 'CHORUS', 'Elipse factory Classic Chorus on / off.', [...kernom('Press', 'elipse', ELIPSE.chorus, 'factory Classic Chorus')], [cc('Press', 'elipse', 28, 0)]),
      jumpHome('H'),
      toggle('I', 'OCT UP', 'POG3 OCT UP (90) on / bypass.', [cc('Press', 'pog3', 81, pog3Load(POG3.octUp))], [cc('Press', 'pog3', 79, 0)]),
      stomp('J', 'acs1', 31, 'BOOST'),
      stomp('K', 'nightsky', 102, 'NSKY'),
      tap('L'),
      {
        key: 'M',
        name: 'DOUBLE',
        purpose: `Tight double-tracked crunch: Ridge grunge → ACS1 GRUNGE, gate ${GATE.display}, room verb. ${byHand(PITCH_FORK.double, 'detune double, ±8 cents')} For a half-step-down song use preset ${PITCH_FORK.halfDown} instead.`,
        msgs: [...allOff(), ...kernom('Press', 'ridge', RIDGE.grunge), ...amp(ACS1.grunge, 'on'), ...verb(NIGHTSKY.room)],
      },
      gateOff('N'),
    ],
    exp: [swell, hotone],
  },
  {
    n: 34,
    name: 'DOOM',
    purpose: `Avenger in standard (POG3 sub adds the weight). Moho into the dark Citrus crunch, big slow NightSky pad. Gate at the general ${GATE.display}, not the heavy ${GATE.heavyDisplay}: slow riffs let chords ring and decay, and the pad is after the gate so its tails survive. Page 2, switch C (GATE OFF) opens it for feedback or a Tensor drone.`,
    onEnter: nsEnter,
    presets: [
      {
        key: 'A',
        name: 'RIFF',
        purpose: `Moho doom fuzz → ACS1 DOOM (Citrus), gate ${GATE.display}, huge pad.`,
        msgs: [...allOff(), ...kernom('Press', 'moho', MOHO.doom, 'slot 2 = doom fuzz'), ...amp(ACS1.doom, 'on'), ...verb(NIGHTSKY.pad, 'onboard 4 = huge pad')],
      },
      {
        key: 'B',
        name: 'SUB RIFF',
        purpose: `RIFF + POG3 SUB (91) for the extra octave down. For the full doom spread add Pitch Fork+ preset ${PF_EXTRA.doom4} (a fourth below), by hand.`,
        msgs: [
          ...allOff(),
          ...kernom('Press', 'moho', MOHO.doom),
          cc('Press', 'pog3', 81, pog3Load(POG3.sub), 'load preset 91 SUB + ON'),
          ...amp(ACS1.doom, 'on'),
          ...verb(NIGHTSKY.pad),
        ],
      },
      {
        key: 'C',
        name: 'LEAD',
        purpose: `Doom fuzz + ACS1 boost + LVX ${LVX.doom} DOOM ECHO (dark tape spools) + huge pad.`,
        msgs: [...allOff(), ...kernom('Press', 'moho', MOHO.doom), ...amp(ACS1.doom, 'on', true), ...dly(LVX.doom, 'DOOM ECHO'), ...verb(NIGHTSKY.pad)],
      },
      {
        key: 'D',
        name: 'CLEAN',
        purpose: 'Clean amp, slow Elipse vibe, huge pad.',
        msgs: [...allOff(), ...kernom('Press', 'elipse', ELIPSE.vibe, 'factory 60s Vibe'), ...amp(ACS1.clean, 'on'), ...verb(NIGHTSKY.pad)],
      },
      stomp('E', 'moho', 28, 'MOHO'),
      toggle('F', 'SUB', 'POG3 SUB (91) on / bypass.', [cc('Press', 'pog3', 81, pog3Load(POG3.sub))], [cc('Press', 'pog3', 79, 0)]),
      stomp('G', 'nightsky', 35, 'FREEZE'),
      jumpHome('H'),
      toggle('I', 'VIBE', 'Elipse factory 60s Vibe on / off.', [...kernom('Press', 'elipse', ELIPSE.vibe)], [cc('Press', 'elipse', 28, 0)]),
      stomp('J', 'acs1', 31, 'BOOST'),
      gateOff('K'),
      tap('L'),
    ],
    exp: [swell, hotone],
  },
  {
    n: 35,
    name: 'PUNK',
    purpose: `Avenger in standard. Ridge push into a mid-heavy Tread at moderate gain, dry and loud. Gate at the general ${GATE.display}, not the heavy ${GATE.heavyDisplay}: moderate gain, and a higher threshold would clip short chord stabs. Page 2, switch A (GATE OFF) opens it.`,
    onEnter: nsEnter,
    presets: [
      {
        key: 'A',
        name: 'RHYTHM',
        purpose: `Ridge punk slot → ACS1 PUNK (Tread), gate ${GATE.display}, reverb off.`,
        msgs: [...allOff(), ...kernom('Press', 'ridge', RIDGE.punk, 'slot 5 = punk'), ...amp(ACS1.punk, 'on'), ...verb(null)],
      },
      {
        key: 'B',
        name: 'AMP ONLY',
        purpose: 'ACS1 PUNK without the Ridge: looser, for verses.',
        msgs: [...allOff(), ...amp(ACS1.punk, 'on'), ...verb(null)],
      },
      {
        key: 'C',
        name: 'LEAD',
        purpose: `Ridge punk + ACS1 boost + LVX ${LVX.slap} SLAPBACK + room verb.`,
        msgs: [...allOff(), ...kernom('Press', 'ridge', RIDGE.punk), ...amp(ACS1.punk, 'on', true), ...dly(LVX.slap, 'SLAPBACK'), ...verb(NIGHTSKY.room)],
      },
      clean(),
      stomp('E', 'ridge', 28, 'RIDGE'),
      stomp('F', 'acs1', 31, 'BOOST'),
      stomp('G', 'moho', 28, 'MOHO'),
      jumpHome('H'),
      gateOff('I'),
      stomp('J', 'nightsky', 102, 'NSKY'),
      tap('K'),
    ],
    exp: [swell, hotone],
  },
  {
    n: 36,
    name: 'BASS',
    purpose:
      `Fake bass from the guitar (page 1, switch A: POG3 sub only, dry off), a real bass through the board (page 2, switch E: REAL BASS), a GUITAR return (page 1, switch B), MC8 clock start/stop for the KeyStep and the three Volcas, and RC-505 track controls (same ASSIGNs as the LOOPER bank). Gate: off in FAKE BASS and REAL BASS (bass notes decay slowly and the gate would chop them), ${GATE.display} in GUITAR. Page 2, switch G (GATE OFF) toggles between 0 and ${GATE.display}; after FAKE BASS or REAL BASS its first press sets ${GATE.display}. Steven\u2019s own bass goes through the main rig (see /bass#main); the bass corner never touches the MC8.`,
    presets: [
      {
        key: 'A',
        name: 'FAKE BASS',
        purpose: 'Drives/mod/Tensor off, POG3 FAKE BASS (93) with dry 0 and −1 oct full, ACS1 BASS preset, gate off, no reverb. Neck pickup, tone rolled off.',
        msgs: [
          ...allOff(),
          cc('Press', 'pog3', 81, pog3Load(POG3.fakeBass), 'load preset 93 FAKE BASS + ON'),
          cc('Press', 'pog3', 111, 0, 'dry 0'),
          cc('Press', 'pog3', 113, 127, '-1 oct full'),
          cc('Press', 'pog3', 112, 0, '-2 oct 0'),
          cc('Press', 'pog3', 114, 0, '+5th 0'),
          cc('Press', 'pog3', 115, 0, '+1 oct 0'),
          cc('Press', 'pog3', 116, 0, '+2 oct 0'),
          ...amp(ACS1.bass, 'off'),
          ...verb(null),
        ],
      },
      {
        key: 'B',
        name: 'GUITAR',
        purpose: `Back to guitar: POG3 bypassed, ACS1 on and clean, gate ${GATE.display}, room verb.`,
        msgs: [...allOff(), ...amp(ACS1.clean, 'on'), ...verb(NIGHTSKY.room)],
      },
      {
        key: 'C',
        name: 'SYNTH GO',
        purpose: 'MIDI Start: the KeyStep and the Volca Keys, Bass and Drum start together on the MC8 clock (set the tempo with TAP or a SETUP clock preset).',
        msgs: [{ action: 'Press', type: 'Real Time', v: 'Start' }],
      },
      {
        key: 'D',
        name: 'SYNTH STOP',
        purpose: 'MIDI Stop.',
        msgs: [{ action: 'Press', type: 'Real Time', v: 'Stop' }],
      },
      { key: 'E', name: 'TRK1', purpose: 'RC-505 track 1 rec → play → overdub (ASSIGN 1).', msgs: [cc('Press', 'rc505', 1, 127), cc('Release', 'rc505', 1, 0)] },
      { key: 'F', name: 'TRK2', purpose: 'RC-505 track 2 rec → play → overdub (ASSIGN 2).', msgs: [cc('Press', 'rc505', 2, 127), cc('Release', 'rc505', 2, 0)] },
      tap('G'),
      jumpHome('H'),
      gated('I', 'rc505', 6, 'ALL PLAY', 'All tracks start/stop.'),
      gated('J', 'rc505', 7, 'UNDO', 'Undo/redo on the current track.'),
      gated('K', 'rc505', 10, 'PLAY/STOP', 'Stop the current track; press again to restart it (ASSIGN 10, the same as bank 2, page 2, switch B).'),
      toggle(
        'L',
        'ACS BYPASS',
        'ACS1 bypassed / on. Try it if the fake bass sounds thin: guitar cab IRs roll off the bass fundamental.',
        [cc('Press', 'acs1', 30, 0, 'ACS1 bypass')],
        [cc('Press', 'acs1', 30, 127, 'ACS1 on')],
      ),
      {
        key: 'M',
        name: 'REAL BASS',
        purpose: `An actual bass through the board (miKro or Stiletto into the patch bay): Ridge, Moho, Elipse, POG3 and Tensor off, ACS1 on with BASS (PC ${ACS1.bass}), boost off, gate off, NightSky off. Pitch Fork+ and HM300 off (by hand). Page 2, switch F (BASS OCT+) adds a POG3 octave-up course. For a fuzz-bass part, bank 1, page 2, switch B (MOHO). GUITAR (page 1, switch B) returns.`,
        msgs: [...allOff(), ...amp(ACS1.bass, 'off'), ...verb(null)],
      },
      toggle(
        'N',
        'BASS OCT+',
        `With REAL BASS: POG3 OCT UP (${POG3.octUp}) as a bass octave-up course (dry full, +1 at about 35%, other voices off), like an 8-string bass. Press again to bypass.`,
        [
          cc('Press', 'pog3', 81, pog3Load(POG3.octUp), `load preset ${POG3.octUp} OCT UP + ON`),
          cc('Press', 'pog3', 111, 127, 'dry full'),
          cc('Press', 'pog3', 115, 45, '+1 oct ~35%'),
          cc('Press', 'pog3', 112, 0, '-2 oct off'),
          cc('Press', 'pog3', 113, 0, '-1 oct off'),
          cc('Press', 'pog3', 114, 0, '+5th off'),
          cc('Press', 'pog3', 116, 0, '+2 oct off'),
        ],
        [cc('Press', 'pog3', 79, 0, 'bypass')],
      ),
      gateOff('O'),
    ],
    exp: [swell, hotone],
  },

  // ───────────── Lab bank 45: Chase Bliss Lost + Found, one-week trial (src/data/lost-found.ts) ─────────────
  {
    n: LF_BANK,
    name: 'LAB LOST+FOUND',
    purpose:
      `Lab bank for the Lost + Found trial (from 2026-11-16, /gear/lost-found/trial); the pedal sits before the amp sim, next to the Tensor. Start with page 1, switch A (BASE): everything else off, clean amp, gate off, NightSky off, the pedal in Live and bypassed. Ten scene keys (page 1, switches B–G and page 3, switches A–D) each send a whole recipe to the pedal on ch ${LF_CHANNEL} and touch nothing else, so the amp, the gate and the other pedals stay as you left them. Page 2 is the variation keys, the same in every scene: left and right channel on/off, left and right hold, GLUE, routing and random modes. Page 3, switches E–H: driven or clean amp and the three gate settings (0, ${GATE.display}, ${GATE.heavyDisplay}), because the pedal\u2019s tails and swells pass through the ACS1 gate. EX-P #1 is the pedal\u2019s MIX in this bank. Nothing here sends CC 56 (factory reset) or CC 111 (save), and the only PC is PC 0 (Live). Notes per scene: /mc8/lab/${LF_BANK}.`,
    onEnter: nsEnter,
    presets: [
      {
        key: 'A',
        name: 'BASE',
        purpose: `The known start, and the way out of a mess: Ridge, Moho, Elipse, POG3, Tensor and LVX off, clean amp (ACS1 PC ${ACS1.clean}) with boost off and the gate off, amp volume full (in this bank the EX-P is the pedal\u2019s MIX, not the volume), NightSky off so every tail you hear is the Lost + Found\u2019s. The pedal: PC 0 (Live), both holds released, both channels off, ramping off, MIDI clock ignored, dry kill off, LATCH and TRAILS off, GLUE none. MISO and SPREAD are not sent: set them on the pedal\u2019s DIP switches to suit the hookup. Step off the Pitch Fork+ and HM300 if lit.`,
        msgs: [
          ...allOff(),
          ...amp(ACS1.clean, 'off'),
          ...swell.targets.map((t) => cc('Press', t.device, t.cc, t.max, `${t.note?.replace(/ \(.*/, '')} full (EX-P is MIX here)`)),
          ...verb(null),
          lfLive(),
          ...LF_BASE_SENDS.map((s) => lfCc(s)),
        ],
      },
      ...LF_SCENES.filter((s) => s.key < 'H').map(lfScenePreset),
      {
        key: 'H',
        name: 'HOME<',
        purpose: 'Release both holds, switch both Lost + Found channels off, then jump back to bank 1. Bank 1 itself never sends to the pedal, so this is what bypasses it on the way out.',
        msgs: [
          lfCc({ cc: LF_CC.lHold, v: 0, note: 'left hold off' }),
          lfCc({ cc: LF_CC.rHold, v: 0, note: 'right hold off' }),
          lfCc({ cc: LF_CC.lFoot, v: 0, note: 'left channel off' }),
          lfCc({ cc: LF_CC.rFoot, v: 0, note: 'right channel off' }),
          { action: 'Press', type: 'Bank Jump', v: 'Bank 1' },
        ],
      },
      toggle(
        'I',
        'LEFT ON',
        `Left channel on/off (CC ${LF_CC.lFoot}; the MIDI manual prints the left footswitch as ${LF_CC.lFoot} and the right as ${LF_CC.rFoot}: check which LED moves). The same in every scene: it switches whatever the scene put in the left channel.`,
        [lfCc({ cc: LF_CC.lFoot, v: 127, note: 'left channel on' })],
        [lfCc({ cc: LF_CC.lFoot, v: 0, note: 'left channel off' })],
      ),
      toggle(
        'J',
        'RIGHT ON',
        `Right channel on/off (CC ${LF_CC.rFoot}). The same in every scene.`,
        [lfCc({ cc: LF_CC.rFoot, v: 127, note: 'right channel on' })],
        [lfCc({ cc: LF_CC.rFoot, v: 0, note: 'right channel off' })],
      ),
      toggle(
        'K',
        'LEFT HOLD',
        `The left channel\u2019s hold function (CC ${LF_CC.lHold}): freeze, pause or infinite, depending on the mode there. It latches on the MC8: press again to let go. Every scene key and BASE let go of it.`,
        [lfCc({ cc: LF_CC.lHold, v: 127, note: 'left hold on' })],
        [lfCc({ cc: LF_CC.lHold, v: 0, note: 'left hold off' })],
      ),
      toggle(
        'L',
        'RIGHT HOLD',
        `The right channel\u2019s hold function (CC ${LF_CC.rHold}): infinite, pitch freeze, random or tape stop, depending on the mode there. It latches on the MC8: press again to let go.`,
        [lfCc({ cc: LF_CC.rHold, v: 127, note: 'right hold on' })],
        [lfCc({ cc: LF_CC.rHold, v: 0, note: 'right hold off' })],
      ),
      toggle(
        'M',
        'GLUE',
        `GLUE (CC ${LF_CC.glue}) at ${LF_GLUE_ON}, about halfway: the end-of-chain compressor before it turns into a saturator. Press again for none. Every scene starts with none.`,
        [lfCc({ cc: LF_CC.glue, v: LF_GLUE_ON, note: 'glue about half' })],
        [lfCc({ cc: LF_CC.glue, v: 0, note: 'glue none' })],
      ),
      {
        key: 'N',
        name: 'SERIES',
        purpose: `Routing (CC ${LF_CC.routing}): press for series, left into right; long press for series the other way, right into left. BLEND is then how much of the second effect you hear.`,
        msgs: [
          lfCc({ cc: LF_CC.routing, v: LF_ROUTING_CC.series, note: 'routing: series, left into right' }),
          lfCc({ cc: LF_CC.routing, v: LF_ROUTING_CC.reverse, note: 'routing: series, right into left' }, 'Long Press'),
        ],
      },
      {
        key: 'O',
        name: 'PARALLEL',
        purpose: `Routing (CC ${LF_CC.routing}): parallel, the two channels side by side. BLEND is then the balance between them.`,
        msgs: [lfCc({ cc: LF_CC.routing, v: LF_ROUTING_CC.parallel, note: 'routing: parallel' })],
      },
      {
        key: 'P',
        name: 'RANDOM',
        purpose: `Random modes in both channels (CC ${LF_CC.randomBoth}). The MIDI manual lists it without saying what it changes: expect new effect types, knobs unchanged (unverified). Nothing is saved; any scene key puts the recipe back. The way to reach Pitch Repeater and Gen Lite, which have no scene.`,
        msgs: [lfCc({ cc: LF_CC.randomBoth, v: 127, note: 'random both modes' })],
      },
      ...LF_SCENES.filter((s) => s.key > 'H').map(lfScenePreset),
      {
        key: 'U',
        name: 'AMP DRV',
        purpose: `Driven amp (ACS1 PC ${ACS1.driven}), boost off, gate off: what the pedal sounds like before a distorted amp, which is where it differs most from the NightSky and LVX. Long press: back to the clean amp (PC ${ACS1.clean}). Touches only the ACS1.`,
        msgs: [...amp(ACS1.driven, 'off'), ...amp(ACS1.clean, 'off').map((m) => ({ ...m, action: 'Long Press' as Action }))],
      },
      { key: 'V', name: 'GATE 0', purpose: 'ACS1 gate off (threshold 0): the setting for tails, swells, pads and anything held. BASE and AMP DRV set this.', msgs: [gateMsg('off')] },
      { key: 'W', name: `GATE ${GATE.display}`, purpose: `ACS1 gate at threshold ${GATE.display}, the rig\u2019s normal setting: hear what it does to the pedal\u2019s tails.`, msgs: [gateMsg('on')] },
      { key: 'X', name: `GATE ${GATE.heavyDisplay}`, purpose: `ACS1 gate at threshold ${GATE.heavyDisplay}, the metal setting: the pedal\u2019s tails will be cut hard between notes.`, msgs: [gateMsg('heavy')] },
    ],
    exp: [
      {
        slot: 3,
        port: 'Omniport 3',
        pedal: 'EX-P',
        name: 'LF mix',
        targets: [{ device: LF_ID, cc: LF_CC.mix, min: 0, max: 127, note: 'Lost + Found MIX: heel = dry guitar only, toe = all effect' }],
      },
      hotone,
    ],
  },
];

export const BANKS: PlanBank[] = PLAN_BANKS.map(syncToggles);

/** How the 128 MC8 Pro banks are used. */
export const BANK_LAYOUT: { banks: string; use: string }[] = [
  { banks: '1', use: 'HOME: scenes + stomps (the reset button)' },
  { banks: '2', use: 'LOOPER: RC-505 transport' },
  { banks: '3', use: 'TEXTURE: Tensor + NightSky performance (+ LVX hold, half speed)' },
  { banks: '4', use: 'SONG template' },
  { banks: '5–28', use: 'Reserved for songs (copy bank 4)' },
  { banks: '29', use: 'STEREO: Meris LVX delays, trem/pan, glitch, LVX looper' },
  { banks: '30', use: 'SETUP: utilities; page 2 jumps to the genre banks' },
  { banks: '31–35', use: 'Genres: METAL, HARDCORE, GRUNGE, DOOM, PUNK' },
  { banks: '36', use: 'BASS: fake bass, real bass through the board, synth clock, track controls' },
  { banks: '37–39', use: 'BUILD: one button per pedal preset slot the plan recalls (checklist on /mc8/build)' },
  { banks: '40–44', use: 'Free. Pencilled in: 40 for a 4th BUILD bank, 41–44 for lab banks (AMBIENT, GLITCH, FUZZ, SHIMMER)' },
  { banks: '45', use: 'LAB LOST+FOUND: Chase Bliss Lost + Found scenes and variation keys for the one-week trial (/gear/lost-found/trial)' },
  { banks: '46–128', use: 'Free' },
];

/**
 * RC-505mkII ASSIGN table matching bank 2 since plan v12 (the "Option A" map), names as the
 * RC-505 screen shows them (Parameter Guide Ver 1.3+ pp.24–28). This is what the generated
 * memory files hold: 01 MC8 TEMPLATE and 02–06 (05 KARAOKE differs on ASSIGN 14, see
 * RC505_MEMORY_ASSIGNS). Every slot: SW ON, SOURCE MODE MOMENT, SOURCE ACT. LO 0 / HI 127
 * (Boss's recommended range; LO 64 would leave the heel half of the EX-P on ASSIGN16 dead).
 * `range` = TARGET MIN/MAX where it is not left as shown.
 */
export const RC505_ASSIGNS: { n: number; source: string; target: string; range?: string }[] = [
  ...[1, 2, 3, 4, 5].map((t) => ({ n: t, source: `MIDI CC#${String(t).padStart(2, '0')}`, target: `TRK${t} REC/PLY` })),
  { n: 6, source: 'MIDI CC#06', target: 'ALL ST/STP' },
  { n: 7, source: 'MIDI CC#07', target: 'CUR.TRK UN/RED' },
  { n: 8, source: 'MIDI CC#08', target: 'CUR.TRK NUM', range: 'TARGET MIN TRACK1, MAX TRACK5 (the MC8 sends one value per track: 127 = track 1 … 0 = track 5, as tested)' },
  { n: 9, source: 'MIDI CC#09', target: 'CUR.TRK CLEAR' },
  { n: 10, source: 'MIDI CC#10', target: 'CUR.TRK PLY/STP' },
  { n: 11, source: 'MIDI CC#11', target: 'CUR.TRK M.SET' },
  { n: 12, source: 'MIDI CC#12', target: 'CUR.TRK M.BACK' },
  { n: 13, source: 'MIDI CC#13', target: 'CUR.TRK REVERSE' },
  { n: 14, source: 'MIDI CC#14', target: 'T FX A', range: 'IN FX A in 05 KARAOKE (the MIC2 reverb)' },
  { n: 15, source: 'MIDI CC#15', target: 'RHYTHM ST/STP' },
  { n: 16, source: 'MIDI CC#16', target: 'CUR.TRK LEVEL', range: 'TARGET MIN 0, MAX 100 (toe = normal level; 200 would double it)' },
];

/** Which RC-505 memories hold which ASSIGN map, as the files on the unit have them (read from the generated and backed-up files). */
export const RC505_MEMORY_ASSIGNS: { memories: string; assigns: string }[] = [
  { memories: '01 MC8 TEMPLATE (after the v12 loading page)', assigns: 'The table above. Identical to 02 TEMPLATE apart from the name.' },
  { memories: '02 TEMPLATE, 03 GUITAR LOOP, 04 BAND LAYER, 06 PRACTICE', assigns: 'The table above.' },
  { memories: '05 KARAOKE', assigns: 'The table above, except ASSIGN 14 = IN FX A (the MIC2 reverb, on at load).' },
  { memories: '98 CAL98 (calibration scratch)', assigns: 'ASSIGN 8–14 as above, ASSIGN 15 = IN FX A (not the rhythm).' },
  { memories: '01 before the v12 loading page (Memory01)', assigns: 'The old map: ASSIGN 8 TAP TEMPO, 9–13 TRK1–5 CLEAR, 14 CUR.TRK STOP (1–7, 15, 16 as above).' },
  { memories: '07–97, 99 (factory)', assigns: 'No ASSIGNs: bank 2 does nothing there.' },
];
