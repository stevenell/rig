/**
 * Strymon NightSky bought used: firmware, factory reset, every power-up
 * (global) setting with its LED colours, and the checks afterwards. From the
 * NightSky manual Rev F (pp. 15, 26–27, 29–31, 40–41), the Quick Start Rev A
 * and Strymon's firmware notes. Rendered on /gear/nightsky#used-pedal and
 * read by the /setup NightSky steps, so the two cannot disagree.
 */
import { BANKS, chOf } from './mc8.ts';
import { NIGHTSKY } from './pedal-presets.ts';
import { bankButtonText } from '../lib/mc8-keys.ts';

export type Led = 'green' | 'amber' | 'red' | 'blue' | 'white';

export const LED_LABEL: Record<Led, string> = { green: 'green', amber: 'amber', red: 'red', blue: 'blue', white: 'white' };

export interface NsOption {
  led: Led;
  means: string;
  factory?: boolean;
}

export interface NsGlobal {
  id: string;
  setting: string;
  /** What to press or turn inside the power-up menu. */
  control: string;
  /** The LED that shows the value. */
  shows: string;
  options: NsOption[];
  target: Led;
  why: string;
  /** Manual Rev F page. */
  page: number;
}

const CH = chOf('nightsky')!;

/** A button on an MC8 bank ("bank 30, page 1, switch G (NS CH6)"), found by what it sends, so the text follows the plan. */
function keyWhere(bank: number, ok: (m: { type: string; device?: string; n?: number }) => boolean): string {
  const p = BANKS.find((b) => b.n === bank)?.presets.find((x) => x.msgs.some(ok));
  if (!p) throw new Error(`no bank ${bank} preset matches`);
  return bankButtonText(bank, p.key, p.name);
}
const nsPc = (n: number) => (m: { type: string; device?: string; n?: number }) => m.type === 'PC' && m.device === 'nightsky' && m.n === n;
const nsCc = (n: number) => (m: { type: string; device?: string; n?: number }) => m.type === 'CC' && m.device === 'nightsky' && m.n === n;

export const NS_LEARN_KEY = keyWhere(30, nsPc(NIGHTSKY.room));
const LEAD_KEY = keyWhere(1, nsPc(NIGHTSKY.plate));
const PAD_KEY = keyWhere(1, nsPc(NIGHTSKY.pad));
const STOMP_KEY = (() => {
  const p = BANKS.find((b) => b.n === 1)!.presets.find((x) => x.name === 'NSKY' && x.msgs.some(nsCc(102)));
  if (!p) throw new Error('no bank 1 NSKY stomp');
  return bankButtonText(1, p.key, p.name);
})();
const SEQ_KEY = keyWhere(3, nsCc(41));
const CLOCK_KEY = (() => {
  const p = BANKS.find((b) => b.n === 30)!.presets.find((x) => x.msgs.some((m) => m.type === 'MIDI Clock'));
  if (!p) throw new Error('no bank 30 clock preset');
  return bankButtonText(30, p.key, p.name);
})();
const RC_KEY = (() => {
  const p = BANKS.find((b) => b.n === 2)!.presets.find((x) => x.name === 'TRK1');
  if (!p) throw new Error('no bank 2 TRK1');
  return bankButtonText(2, p.key, p.name);
})();

/** Everything the power-up menu holds (manual pp. 15, 29–31). PRESET 3, 7 and 8 have no power-up function. */
export const NS_GLOBALS: NsGlobal[] = [
  {
    id: 'bypass',
    setting: 'Bypass mode',
    control: 'Press PRESET 1',
    shows: 'PRESET 1',
    options: [
      { led: 'green', means: 'True Bypass', factory: true },
      { led: 'red', means: 'Buffered Bypass' },
    ],
    target: 'red',
    why: 'Persist (PRESET 2) needs Buffered and switches to it by itself. The Pitch Fork+ already buffers the front of the chain, so one more buffer changes nothing.',
    page: 29,
  },
  {
    id: 'persist',
    setting: 'Persist (spillover / trails)',
    control: 'Press PRESET 2',
    shows: 'PRESET 2',
    options: [
      { led: 'green', means: 'On: the tail keeps ringing when bypassed or when a new preset loads' },
      { led: 'red', means: 'Off: the tail stops at bypass or a preset change', factory: true },
    ],
    target: 'green',
    why: `Most MC8 scenes change the NightSky preset or turn it off with CC102 = 0, as ${STOMP_KEY} does. With Persist off, every one of those presses would cut the reverb dead. The ACS1 gate is before it now (the NightSky is on the desk after the LVX), so the gate never cuts its tail.`,
    page: 29,
  },
  {
    id: 'send-cc',
    setting: 'Send MIDI CC',
    control: 'Press PRESET 4',
    shows: 'PRESET 4',
    options: [
      { led: 'green', means: 'On: knob moves are sent as CCs' },
      { led: 'red', means: 'Off', factory: true },
    ],
    target: 'red',
    why: 'The NightSky only receives. Nothing should come out of it except the MC8\u2019s own messages.',
    page: 31,
  },
  {
    id: 'send-pc',
    setting: 'Send MIDI Program Change',
    control: 'Press PRESET 5',
    shows: 'PRESET 5',
    options: [
      { led: 'green', means: 'On: preset changes are sent as PCs' },
      { led: 'red', means: 'Off', factory: true },
    ],
    target: 'red',
    why: 'Same reason: a PC from the NightSky would reach the RC-505 and KeyStep down the chain.',
    page: 31,
  },
  {
    id: 'din-thru',
    setting: '5-pin DIN MIDI Through',
    control: 'Press PRESET 6',
    shows: 'PRESET 6',
    options: [
      { led: 'green', means: 'On: the 5-pin OUT sends only the NightSky\u2019s own messages', factory: true },
      { led: 'red', means: 'Through: everything arriving at MIDI IN is echoed to MIDI OUT' },
    ],
    target: 'red',
    why: 'The 5-pin OUT feeds the RC-505 (short DIN on the desk) and, through it, the KeyStep. On green they get nothing from the MC8: no PCs, CCs or clock.',
    page: 31,
  },
  {
    id: 'midi-channel',
    setting: 'MIDI channel',
    control: 'Turn SPEED',
    shows: 'ON footswitch LED',
    options: [
      { led: 'green', means: 'ch 1', factory: true },
      { led: 'amber', means: 'ch 2' },
      { led: 'red', means: 'ch 3' },
      { led: 'blue', means: 'ch 4–16: takes the channel of the next Program Change it receives' },
    ],
    target: 'blue',
    why: `The rig plays it on ch ${CH}. Blue covers every channel from 4 to 16, so a used pedal that shows blue could be on any of them: always re-learn with ${NS_LEARN_KEY}, which sends PC 0 on ch ${CH} and nothing else.`,
    page: 30,
  },
  {
    id: 'trs-out',
    setting: 'TRS MIDI output (EXP jack)',
    control: 'Turn LENGTH',
    shows: 'FAVORITE footswitch LED',
    options: [
      { led: 'green', means: 'On: the NightSky\u2019s own messages only (for a MultiSwitch Plus)' },
      { led: 'amber', means: 'Through' },
      { led: 'red', means: 'Off: nothing sent (p. 30 calls this the default; p. 41 says On)', factory: true },
    ],
    target: 'red',
    why: 'Only the 5-pin jacks carry MIDI here, and the EXP jack is kept for expression (empty: the Hotone is on MC8 Omniport 4; a long TRS here is the fallback). Strymon: if the pedal only receives MIDI, this must be Off. Set it, because the two factory defaults in the manual disagree.',
    page: 30,
  },
  {
    id: 'exp-mode',
    setting: 'EXP jack mode',
    control: 'Turn REVERB',
    shows: 'INFINITE footswitch LED',
    options: [
      { led: 'green', means: 'Expression pedal', factory: true },
      { led: 'blue', means: 'TRS MIDI / MultiSwitch Plus presets' },
      { led: 'red', means: 'Preset up/down (MultiSwitch Plus)' },
      { led: 'white', means: 'MOD / TONE / VOICE bypass (MultiSwitch Plus)' },
    ],
    target: 'green',
    why: 'The jack is empty: the Hotone Ampero Press 25K is on MC8 Omniport 4 and arrives as CC100. Keep Expression for the fallback (a long TRS from the Hotone straight to this jack). On red or white, a previous owner\u2019s MultiSwitch setting would turn the pedal into preset or section switches.',
    page: 15,
  },
];

/** "What colour should each button be", in the order they sit on the pedal. */
export const NS_MENU_BUTTONS: { label: string; led: Led | null; note: string }[] = Array.from({ length: 8 }, (_, i) => {
  const g = NS_GLOBALS.find((x) => x.shows === `PRESET ${i + 1}`);
  return g
    ? { label: `PRESET ${i + 1}`, led: g.target, note: `${g.setting.replace(/ \(.*\)$/, '')}: ${g.options.find((o) => o.led === g.target)!.means.split(':')[0]}` }
    : { label: `PRESET ${i + 1}`, led: null, note: 'no power-up function' };
});
export const NS_MENU_FOOTSWITCHES: { label: string; led: Led; note: string }[] = ['ON footswitch LED', 'FAVORITE footswitch LED', 'INFINITE footswitch LED'].map((shows) => {
  const g = NS_GLOBALS.find((x) => x.shows === shows)!;
  return { label: shows.replace(' footswitch LED', ''), led: g.target, note: `${g.control.replace('Turn ', '')}: ${g.setting}` };
});

export const ledOf = (id: string) => NS_GLOBALS.find((g) => g.id === id)!.target;

/** Not in the power-up menu, but asked about: where each one lives instead. */
export const NS_NOT_GLOBAL: { setting: string; where: string; target: string }[] = [
  {
    setting: 'Stereo / mono in and out',
    where: 'No setting: the jacks decide. LEFT IN alone = mono in; both inputs = stereo. Both outputs = stereo (mono in can still go to stereo out).',
    target: 'On the synth desk: LVX L/R → patch bay MOD 2 B/C → 3 m leads → LEFT IN + RIGHT IN; LEFT OUT + RIGHT OUT → 2 short TS → RC-505 INST 1 L/R.',
  },
  {
    setting: 'Input level',
    where: 'INST / LINE switch on the back (hardware, not a menu). LINE adds 10 dB of headroom.',
    target: 'INST first: it is fed by the ACS1 through the LVX, hotter than a guitar. LINE if the input clips on the loudest preset.',
  },
  {
    setting: 'Kill dry',
    where: 'No global. The DRY knob is per preset: off at minimum, unity at 12 o\u2019clock, +3 dB at max.',
    target: 'DRY around 12 o\u2019clock in every preset: the NightSky is in line, not in a parallel loop.',
  },
  {
    setting: 'Respond to MIDI clock',
    where: 'Live Edit, saved per preset: hold PRESET 1 + 4 and turn SPEED. ON LED red = Off (factory), green = On. Same as CC63.',
    target: 'On in onboard 1–5. The MC8 sends CC63 = 127 on bank enter; the BUILD step saves it into each preset.',
  },
  {
    setting: 'MIDI expression (CC100)',
    where: 'Live Edit, saved per preset: hold PRESET 1 + 4 and turn LOW CUT. ON LED red = Off (factory), green = On. Same as CC60.',
    target: 'On in onboard 1–5 (MC8 CC60 = 127 on bank enter, saved at the BUILD step). Required: the Hotone is on MC8 Omniport 4 and reaches the NightSky only as CC100.',
  },
  {
    setting: 'Infinite input',
    where: 'Live Edit, saved per preset: hold TARGET and turn REVERB. PRESET 1 green = new audio still feeds a frozen sound, red = it does not.',
    target: 'Green (factory) so you can play over a FREEZE.',
  },
  {
    setting: 'Preset / bank behaviour',
    where: 'No setting. It always powers up in MIDI bank 0; PC 0–15 = onboard 1–16 (green 1–8, amber 9–16); PC 127 = Manual (live knobs).',
    target: 'Nothing to set. The MC8 sends PC 0–4 for onboard 1–5.',
  },
  {
    setting: 'Tempo',
    where: 'No global tempo: clock only drives the sequencer, per preset (above). FAVORITE taps the sequencer tempo.',
    target: `Clock from the MC8: ${CLOCK_KEY}, or the song bank.`,
  },
];

/** Optional first step: firmware. */
export const NS_FIRMWARE: string[] = [
  'Optional, and before the reset. NightSky powered (on its own Strymon 9 V adapter from strip B on the desk; USB does not power it). Laptop USB → NightSky mini-USB on the back.',
  'Install Strymon Update 2 (strymon.net/update) and open it: it finds the pedal. Click the device box at the top right to see the installed firmware.',
  'v1.07 (March 2021) is current. If it shows older, click INSTALL UPDATE and do not unplug USB or power until it finishes. 1.06 fixed saving presets by MIDI PC; 1.07 lets a preset store expression control of SHIMMER INTERVAL.',
];

/** Factory reset (manual p. 40, Quick Start). */
export const NS_RESET: string[] = [
  'Unplug the NightSky\u2019s DC. Turn LENGTH fully counter-clockwise.',
  'Hold ON while plugging the DC back in. Release when the ON LED starts flashing.',
  'Sweep LENGTH fully clockwise and back, twice (four sweeps in all). The FAVORITE LED changes colour at each end: amber, red, amber. On the fourth sweep all three footswitch LEDs flash red, and it resets and restarts.',
  `Afterwards it is a new pedal: ch 1, True Bypass, Persist off, 5-pin Through off (the RC-505 and KeyStep get no MIDI), EXP = Expression, MIDI clock and MIDI expression off. Do the globals next.`,
];

/** What a reset does, and whether to do it. */
export const NS_RESET_SCOPE: string[] = [
  'Power-up settings: all back to factory (manual p. 41: True Bypass, ch 1, Persist off, EXP = Expression, Send CC off, Send PC off, DIN Through On = not passing MIDI).',
  'Live Edit functions: back to factory (MIDI clock off, MIDI expression off, infinite input on, pre-delay min, glimmer and drive gain max).',
  'Presets: the Quick Start says it "will replace all presets with the factory defaults". So onboard 1–5 come back as Strymon\u2019s LOOK UP, NEW MOON, PULSAR, SOLAR WIND and RINGS OF SATURN, not empty slots. The full manual only mentions power-up modes and Live Edit, so it may leave presets alone: check by ear afterwards.',
  'Recommendation: do it. A used pedal can hide a blue channel (any of 4–16), Persist, a MultiSwitch EXP mode or a TRS MIDI mode, and the previous owner\u2019s presets. You have nothing on it to keep, and Strymon has no preset backup for the NightSky. If a factory sound is not what the plan calls room, lead plate, shimmer, huge pad or dark, dial that in at the BUILD step (it saves over the slot anyway).',
];

/** The power-up menu, in the order that cannot go wrong. */
export const NS_GLOBALS_STEPS: string[] = [
  `First put the MC8 on bank 30 SETUP and leave it there: the learn takes the channel of the next PC, and song banks send PCs for other pedals on enter.`,
  'Unplug the NightSky\u2019s DC. Hold INFINITE while plugging it back in; release when the three footswitch LEDs light. You are in the power-up menu.',
  `Press PRESET 2 until green (Persist on). PRESET 1 should go red by itself (Buffered); if not, press it until red.`,
  'Press PRESET 4, 5 and 6 until each is red (Send CC off, Send PC off, 5-pin Through).',
  'Turn LENGTH until the FAVORITE LED is red (TRS MIDI out off). Turn REVERB until the INFINITE LED is green (EXP = Expression). Watch the LED, not the knob: the manual does not say which way each colour lies.',
  `Last, turn SPEED until the ON LED is blue, then press MC8 ${NS_LEARN_KEY}: its only message is PC 0 on ch ${CH}.`,
  `Press INFINITE to save and exit (the manual says any footswitch). Then press ${NS_LEARN_KEY} once more: it is harmless (it loads onboard 1) and covers the case where the learn only happens after the menu closes. If the menu already closed on its own and INFINITE switched INFINITE on, press it again.`,
];

/** How to confirm each setting took (the pedal keeps them through power cycles). */
export const NS_VERIFY: string[] = [
  `Channel: ${NS_LEARN_KEY} lights PRESET 1 green; ${LEAD_KEY}, PC 1 on ch ${CH}, lights PRESET 2 green. A press that only changes other pedals must not change the NightSky preset. If it does, it learned the wrong channel: redo the SPEED step.`,
  `5-pin Through: ${RC_KEY} starts recording on the RC-505, and the KeyStep follows the MC8 clock. If neither reacts, PRESET 6 is not red.`,
  `Clock: start it with ${CLOCK_KEY}; ${SEQ_KEY} runs the NightSky sequencer in time (needs a preset with clock follow on, which the bank sends on enter).`,
  'Expression (when the Hotone arrives, on MC8 Omniport 4): in a preset with heel/toe stored, rocking the pedal sweeps the knobs over CC100. If nothing moves, MIDI expression (CC60) is off in that preset: re-save it at the BUILD step. On the TRS fallback, if it changes presets or turns sections off instead, the INFINITE LED was not green.',
  `Persist: ${PAD_KEY}, play a chord, then ${STOMP_KEY} off: the tail rings out instead of stopping. Changing scene keeps the tail too.`,
  'Stereo: on the RC-505 output the reverb spreads across both sides, and the LVX\u2019s left/right stays put with the NightSky off.',
  'Read-back: power up holding INFINITE again and look without touching anything: PRESET 1 red, 2 green, 4/5/6 red; FAVORITE red, INFINITE green, ON blue. Press INFINITE to leave. Do not turn SPEED here: blue cannot show which channel it is, and turning it means re-learning.',
];

/** Where the manual is unclear or contradicts itself. */
export const NS_AMBIGUOUS: string[] = [
  'Reset and presets: the Quick Start says a reset replaces all presets with factory defaults; the full manual (p. 40) only lists power-up modes and Live Edit functions.',
  'Reset sweep: the manual counts the FAVORITE LED as amber, red, amber; the Quick Start says amber at full left and red at full right. Either way, four sweeps, then the LEDs flash red.',
  'TRS MIDI output default: Off (red) on p. 30, On on p. 41. Set red explicitly.',
  'Channel learn: the manual does not say whether the learning PC must arrive while the menu is still open or after it closes. Newer Strymon manuals (e.g. Zelzah) say the LED blinks blue until a PC arrives and then exits. The steps above send it both ways.',
  'Which way the SPEED, LENGTH and REVERB colours run is only stated for fully counter-clockwise (green on SPEED and LENGTH, p. 34). Go by the LED.',
  'Whether the footswitch LEDs show the stored SPEED/LENGTH/REVERB values on entry is implied but not stated; the PRESET buttons do.',
  'Whether pressing PRESET 1 back to green with Persist on cancels Persist is not stated: set Persist and leave PRESET 1 red.',
  'Exit: "press any footswitch" (pp. 29–31) vs "press the INFINITE footswitch to store these settings" (p. 34). INFINITE satisfies both.',
  'Whether a firmware update keeps presets and globals is not documented: update first, then reset and set the globals.',
];
