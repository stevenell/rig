/**
 * The one-week Lost + Found trial (/gear/lost-found/trial): where it goes, the
 * cables and power, the MIDI port it borrows, the channel learn, the first
 * checks, the decision rule and how to put things back.
 *
 * Pedal facts and the scene recipes are in lost-found.ts; the bank is bank 45 in
 * mc8.ts; the ticks and saved answers are on /mc8/v13 (mc8-v13.ts), which uses
 * the same lines. Nothing here has been tried on Steven's unit.
 */
// ".ts" in the paths so the read script and the tests can load this file in plain Node.
import { bankButtonText, buttonText } from '../lib/mc8-keys.ts';
import { GATE } from './pedal-presets.ts';
import { LF_BANK, LF_CC, LF_CHANNEL, LF_DEFAULT_CHANNEL, LF_SCENES, LF_TRIAL, type LfScene } from './lost-found.ts';
import { BANKS } from './mc8.ts';

export const TRIAL_PAGE = '/gear/lost-found/trial';
export const TRIAL_LAB = `/mc8/lab/${LF_BANK}`;
export const TRIAL_LOAD = '/mc8/v13';

const presetName = (bank: number, key: string) => BANKS.find((b) => b.n === bank)!.presets.find((p) => p.key === key)!.name;
/** (45, 'B') → 'bank 45, page 1, switch B (RESON)' */
export const lfBtn = (bank: number, key: string) => bankButtonText(bank, key, presetName(bank, key));
/** Bank 45 without the bank: 'B' → 'page 1, switch B (RESON)' */
export const lfKey = (key: string) => buttonText(key, presetName(LF_BANK, key));
export const lfSceneBtn = (s: LfScene) => lfKey(s.key);

export const TRIAL_LEDE = `One week, ${LF_TRIAL.start} to ${LF_TRIAL.end}: the pedal on the board beside the Tensor, before the amp sim, driven from MC8 bank ${LF_BANK} on channel ${LF_CHANNEL}. The question is whether it does something the rig cannot, now that the MC8 can set it up for you.`;

/** The whole trial in order; each line points at its section. */
export const TRIAL_ORDER: { text: string; href: string }[] = [
  { text: 'Load MC8 plan v13 (bank 45, and two new keys on banks 1 and 30).', href: TRIAL_LOAD },
  { text: 'Set Omniport 4 to MIDI Out – Ring Active and move the Hotone’s cable to the pedal.', href: '#midi' },
  { text: 'Plug the pedal in before the Tensor and give it power.', href: '#hookup' },
  { text: `Teach it channel ${LF_CHANNEL}.`, href: '#learn' },
  { text: 'Four first checks, about ten minutes.', href: '#checks' },
  { text: 'Play the ten scenes; write a note per scene from your phone.', href: '#scenes' },
  { text: 'Decide.', href: '#decide' },
];

// ───────────────────────────── Hookup ─────────────────────────────

export interface TrialCable {
  item: string;
  /** owned = on the board or in the box today; spare = owned only if one is lying around; buy = not owned. */
  have: 'owned' | 'spare' | 'buy';
  note: string;
}

export interface TrialPosition {
  id: 'before-tensor' | 'after-tensor';
  title: string;
  start: boolean;
  signal: 'mono' | 'stereo';
  path: string;
  steps: string[];
  cables: TrialCable[];
  dips: string;
  get: string[];
  lose: string[];
}

export const TRIAL_PLACE =
  'On the back row beside the Tensor, where you said it fits. The drawing on /board is not changed for the trial: on paper that row has 9 mm to spare at 31", so trust the board, not the drawing.';

export const TRIAL_POSITIONS: TrialPosition[] = [
  {
    id: 'before-tensor',
    title: 'Start here: before the Tensor, mono',
    start: true,
    signal: 'mono',
    path: 'POG3 LEFT out → Lost + Found IN · Lost + Found OUT → Tensor in',
    steps: [
      'Pull the patch cable out of the Tensor’s input (it comes from the POG3 LEFT out) and plug it into the Lost + Found IN.',
      'One more TS patch cable from the Lost + Found OUT to the Tensor’s input.',
      'DIP switches on the pedal: all sixteen off (MISO and SPREAD too).',
    ],
    cables: [
      { item: 'Flat TS patch, 20 cm (POG3 LEFT out → Lost + Found IN)', have: 'owned', note: 'The one already between the POG3 and the Tensor. If the pedal stands on the far side of the Tensor it may not reach: check.' },
      { item: 'TS patch or instrument cable, 15 cm or longer (Lost + Found OUT → Tensor in)', have: 'spare', note: 'Any spare TS cable does it tonight, even a long guitar cable. Nothing spare: one flat TS patch, 15–30 cm, about $8–12.' },
    ],
    dips: 'All off. A TS cable in the pedal’s jacks is mono in, mono out (manual).',
    get: [
      'Nothing after it changes: the Tensor still makes the stereo and its Y-cable to the ACS1 stays where it is.',
      'The Tensor comes after it, so it can hold, reverse and stretch the resonator or the synth pad.',
      'Before the amp, as you wanted: the ACS1 drives and compresses whatever the pedal makes.',
    ],
    lose: ['The pedal’s own stereo (SPREAD): it runs mono here.'],
  },
  {
    id: 'after-tensor',
    title: 'Then, if it stays interesting: after the Tensor, stereo',
    start: false,
    signal: 'stereo',
    path: 'Tensor out (TRS) → Lost + Found IN (TRS) · Lost + Found OUT (TRS) → the Y-cable → ACS1 L/R',
    steps: [
      'Move the TRS end of the Y-cable from the Tensor’s output to the Lost + Found OUT. Its two TS ends stay in the ACS1 L/R inputs.',
      'A TRS–TRS cable from the Tensor’s output to the Lost + Found IN.',
      'DIP switches on the pedal: SPREAD on, everything else off. MISO stays off: the input is already stereo.',
    ],
    cables: [
      { item: 'TRS → 2× TS Y-cable, 1 m (Lost + Found OUT → ACS1 L/R)', have: 'owned', note: 'The one between the Tensor and the ACS1 today.' },
      { item: '1/4" TRS–TRS patch, 15–30 cm (Tensor out → Lost + Found IN)', have: 'buy', note: 'About $8–14. The two TRS–TRS cables you own are busy: one is the Tensor’s MIDI (Omniport 2), the other is the Hotone’s, which carries the pedal’s MIDI during the trial.' },
    ],
    dips: 'SPREAD on (stereo processing, each mode in its own way). Set it by hand: BASE does not send MISO or SPREAD.',
    get: ['Each mode’s stereo image, still before the amp sim.', 'The Tensor’s stereo output goes through it untouched when both channels are off (true bypass is “mode dependent”: unverified).'],
    lose: ['The Tensor is now in front of it, so it can no longer catch what the pedal makes.', 'Unverified: that tip = left and ring = right on both pedals’ TRS jacks.'],
  },
];

export const TRIAL_START_WHY =
  'Start before the Tensor: it needs at most one ordinary patch cable, it leaves the stereo wiring alone, and it is the position where the Tensor can play with the pedal’s sound. Go stereo only once the TRS–TRS patch is in hand and the mono week has shown something worth widening.';

export const TRIAL_TONIGHT =
  'To start tonight without buying anything: the mono position, with any spare TS cable from the pedal to the Tensor, and the spare DC18 for power if it reaches.';

// ───────────────────────────── Power ─────────────────────────────

/** Trial only: not in LOADS, so the power table and its totals still show CS11 output 2 as free. */
export const TRIAL_POWER = {
  output: 'o2',
  needs: '9 V DC, centre-negative, at least 200 mA (manual)',
  lines: [
    'CS11 output 2: 9 V, 500 mA, free, and the nearest free output to the Tensor end of the board.',
    'Cable: the spare DC18 (46 cm, white). On paper the run from output 2 to a jack beside the Tensor is about 57 cm, so it may be about 11 cm short. The estimate carries 15 cm of allowance, so try it first, the straightest way.',
    'If it does not reach: one 5.5 × 2.1 mm centre-negative DC cable of 60 cm or more, to buy (a Truetone DC26 is 66 cm; both DC26s from the boxes are in use).',
    'Other free outputs: CS11 7 and 8 (250 mA, enough, but further right). Not 5 or 6: they are switchable to 12 V.',
    'Trial only: the power table still lists output 2 as free, and the pedal is not in the totals. Its real draw is not published; “at least 200 mA” is the supply rating.',
  ],
};

// ───────────────────────────── MIDI port ─────────────────────────────

export const TRIAL_PORT_STEPS: string[] = [
  'Unplug the Hotone’s TRS cable at the **Hotone** end. Leave the other end in MC8 **Omniport 4**.',
  'Desktop editor (editor.morningstar.io/mcgen2) → **Controller Settings** → **Configure Omniports** → Omniport 4 → **MIDI Out – Ring Active** → save.',
  'Restart the MC8 (pull its power, plug it back in).',
  'Plug the free end of the cable into the pedal’s **MIDI** jack (the 1/4" jack marked MIDI/AUX).',
];

export const TRIAL_PORT_NOTES: string[] = [
  'Do this **after** loading the ready-made v13 file: that file puts the controller settings back to the Nov 8 backup, where Omniport 4 is Expression. A file built on /mc8 from a fresh backup keeps whatever the MC8 has now.',
  'Why Ring Active: Chase Bliss pedals take MIDI on the ring of a TRS cable and want the tip left alone. Morningstar says this setting works with a plain TRS cable “in most cases”.',
  'If the pedal does not answer (first check): a TRS → 2× TS insert cable (to buy, about $8–12). TRS end in the pedal, the **ring** leg in Omniport 4, the tip leg left unplugged, and Omniport 4 set to **MIDI Out – Tip Active**. An owner on the Morningstar forum runs a Lost + Found this way.',
  'The Hotone does nothing during the trial: it is unplugged, so no bank’s expression slot 4 sends anything, and the NightSky’s CC100 stays wherever its preset left it.',
  'Every MC8 message leaves every MIDI output: the 5-pin jack and each Omniport set to MIDI Out. The plan file has no per-port setting. So the pedal sees all the rig’s traffic and acts only on its own channel.',
  `That is why the channel comes first: out of the box the pedal is on channel ${LF_DEFAULT_CHANNEL}, the Moho’s. On that channel a Moho scene’s PC would recall a Lost + Found preset, and the Moho’s on/off (CC 28) is the pedal’s GLUE. Once it is on ${LF_CHANNEL}, nothing else in the plan sends there.`,
  'No MIDI clock reaches it: the MC8 sends clock on the 5-pin output only.',
];

// ───────────────────────────── Channel learn ─────────────────────────────

export const trialLearnSteps = (): string[] => [
  `MC8 first: go to bank 30 and page up twice to page 3, so that **${lfBtn(30, 'W')}** is under your foot. Do this before the pedal is listening: changing banks can send PCs (the song banks do when you enter them), and it must not hear one yet.`,
  'Pull the pedal’s power plug. Hold down **both** of its footswitches, plug the power back in, then **let go** of both.',
  `Press **${lfBtn(30, 'W')}** once. It sends one message, PC 0 on channel ${LF_CHANNEL}: the pedal takes the channel from the first PC it sees.`,
  'Press nothing else on the MC8 between the power-up and that press: any other key with a PC in it would teach the pedal that key’s channel.',
];

export const TRIAL_LEARN_NOTES: string[] = [
  'Why PC 0: it is “Live”, the pedal as its knobs are set, not a preset slot (those are 1–122). So the learn cannot recall a preset.',
  'Why let go first: a PC that arrives while both footswitches are held **saves** a preset. With your feet off, nothing is saved. The manual gives slots 1–122, so PC 0 should have nowhere to save to even then (not tested).',
  'If the first check fails, do the learn again before changing cables: a pedal still waiting for its first PC looks the same as a dead cable.',
  'Unverified: that the channel survives a power cycle (expected).',
];

// ───────────────────────────── First checks ─────────────────────────────

export interface TrialCheck {
  id: 'midi' | 'foot' | 'recipe' | 'holds';
  title: string;
  do: string[];
  expect: string;
  ifNot: string;
}

export const trialChecks = (): TrialCheck[] => [
  {
    id: 'midi',
    title: 'Does Ring Active work?',
    do: [`Go to bank ${LF_BANK} (from bank 1: **${lfBtn(1, 'W')}**).`, `Press **${lfKey('A')}**, then **${lfKey('B')}**, and play.`],
    expect: 'One footswitch LED on the pedal comes on and you hear the resonator ring under the guitar.',
    ifNot: 'Repeat the channel learn once. Still nothing: the insert-cable fallback under “MIDI port”.',
  },
  {
    id: 'foot',
    title: 'Which CC is which footswitch?',
    do: [`Press **${lfKey('A')}** (both channels off), then **${lfKey('I')}**. Look at the pedal: which LED came on, left or right?`, 'Press it again: the LED should go out.'],
    expect: `The **left** LED. The MIDI manual prints CC ${LF_CC.lFoot} = left and CC ${LF_CC.rFoot} = right, and the plan follows it.`,
    ifNot: 'If the right LED lit, the two are swapped on your unit: say so in the answer. Until the plan is fixed, every scene’s “left” and “right” on/off are the other way round.',
  },
  {
    id: 'recipe',
    title: 'Does a recipe override the panel?',
    do: [
      'On the pedal, turn MIX fully counter-clockwise and move both effect toggles somewhere else.',
      `Press **${lfKey('B')}** and play: the resonator should be there at about half mix, whatever the panel says.`,
      'Now turn the pedal’s MIX knob: it should take over. Press the scene again: back to the recipe.',
    ],
    expect: 'The scene wins each time it is pressed; a knob wins from the moment you move it.',
    ifNot: 'If the panel wins, the scenes depend on where the knobs and toggles are: note what stayed.',
  },
  {
    id: 'holds',
    title: 'Do the holds stay on?',
    do: [`With **${lfKey('B')}** on, play a chord and press **${lfKey('L')}** once, feet off.`, 'Play something else: the pipes should stay on the first chord. Press it again: they follow you again.'],
    expect: 'Held until the second press. The MC8 key is a toggle (CC 127, then 0), so LATCH on the pedal stays off.',
    ifNot: 'If it only blips, or never lets go, note which: the hold CC may toggle instead of following the value.',
  },
];

// ───────────────────────────── Keys ─────────────────────────────

export const TRIAL_KEY_NOTES: string[] = [
  `Start every session with **${lfKey('A')}**. It is the only key in the bank that touches the other pedals: everything off, clean amp, gate off, NightSky off, amp volume full.`,
  'Scene keys send only to the Lost + Found: a full recipe each time, so nothing depends on presets stored in the pedal or on where its knobs are. Turn other pedals on by hand, or from their own banks, to hear them with it.',
  `Each scene starts with PC 0 (Live) and never sends another PC. Nothing in the bank sends CC ${LF_CC.factoryReset} (factory reset) or CC ${LF_CC.save} (save).`,
  'Page 2 is the same in every scene: it switches, holds or re-routes whatever the scene loaded.',
  'EX-P #1 is the pedal’s MIX here (heel = dry guitar, toe = all effect). It takes over the moment it moves; press the scene again for the recipe’s MIX.',
  `Leave with **${lfKey('H')}**: it lets go of both holds and switches both channels off before jumping to bank 1. Bank 1 itself never sends to the pedal, so paging away any other way leaves it on.`,
  `The gate keys are on page 3 because the pedal sits before the ACS1: 0 is off, ${GATE.display} is the rig’s normal setting, ${GATE.heavyDisplay} the metal one. Tails and swells need 0.`,
];

export const TRIAL_GROUPS: { id: LfScene['group']; title: string; lede: string }[] = [
  { id: 'unique', title: 'The four the rig cannot do', lede: 'One scene per unique mode, with a partner engine loaded but off so the left or right on/off key can add it.' },
  { id: 'combo', title: 'Two engines at once', lede: 'Combinations built on the unique modes. Three are the manual’s own combinations.' },
  { id: 'pre-amp', title: 'Redundant on paper, different before an amp', lede: 'The rig already has a reverb and a tape echo, but after the amp sim. These two are here for what the amp does to them.' },
];

export const trialScenes = (group: LfScene['group']) => LF_SCENES.filter((s) => s.group === group);

export const TRIAL_NOT_INCLUDED =
  'No scene for Pitch Repeater or Gen Lite: an LVX preset and the Tensor cover them, and neither changes much before an amp. The random-modes key reaches them.';

// ───────────────────────────── Decision ─────────────────────────────

export const trialDecision = (): { when: string; then: string }[] => [
  { when: `The resonator clicks (**${lfKey('B')}**, or a combination built on it)`, then: 'Keep it. Nothing else in the rig, or near its price, does that.' },
  { when: `Only the synth pad (**${lfKey('C')}**)`, then: 'Sell it and buy a used Boss SY-1 or Meris Enzo for the pad alone.' },
  { when: 'Neither', then: 'Sell it.' },
];

export const TRIAL_DECIDE_NOTES: string[] = [
  'Write a note per scene as you go (keep, change or drop, with the knob positions you ended on). The notes are what the decision is read from.',
  'Its page on /gear stays marked “selling” until you say otherwise.',
];

// ───────────────────────────── Notes on the other pages ─────────────────────────────

/** One flag per page whose plan the trial bends for the week (LfTrialNote.astro). */
export const TRIAL_FLAGS = {
  chain: 'The Lost + Found sits between the POG3 and the Tensor (mono), and its MIDI comes from MC8 Omniport 4, which the Hotone lends it. The guitar lane below shows the rig without it.',
  expression: 'The Hotone is unplugged: Omniport 4 carries the Lost + Found’s MIDI. EX-P #1 is the pedal’s MIX in bank 45 only; in every other bank it does what it did.',
  power: 'CS11 output 2 feeds the Lost + Found. It is not in the table or the totals below, which still show output 2 as free.',
  board: 'The Lost + Found is on the back row beside the Tensor, on CS11 output 2. The drawing, the output plan and the cable list below show the board without it.',
  mc8: 'Omniport 4 is set to MIDI Out – Ring Active by hand (the Hotone is unplugged), channel 14 is the Lost + Found’s, and bank 45 is its lab bank.',
} as const;

// ───────────────────────────── Afterwards ─────────────────────────────

export const TRIAL_AFTER: { keep: string[]; sell: string[] } = {
  sell: [
    'Audio: pull the pedal out and plug the POG3 patch cable back into the Tensor’s input.',
    'MIDI: unplug the TRS cable from the pedal. Editor → Controller Settings → Configure Omniports → Omniport 4 → **Expression** → save, restart the MC8.',
    'Plug the cable back into the Hotone, then Controller Settings → **Calibrate** heel and toe for Omniport 4.',
    'Power: unplug the DC cable from CS11 output 2.',
    `Bank ${LF_BANK} and the two extra keys can stay on the MC8: without the pedal they send to nobody.`,
    'Before it ships: the pedal’s own factory reset is in its manual. The MC8 never sends it.',
  ],
  keep: [
    'Tell the assistant. A permanent place needs its own MIDI port (the Hotone wants Omniport 4 back), a line in the power table, and the stereo position decided.',
    'Until then the trial wiring can stay as it is.',
  ],
};
