/**
 * /learn/rig: a pedal-by-pedal course over the MC8 plan. The prose is written
 * here; every preset table, MC8 button list and expression table is computed
 * from the plan (mc8.ts, mc8-build.ts, pedal-presets.ts, pitchfork.ts, lvx.ts), so it
 * cannot drift from what the controller actually sends.
 */
import { editorFor } from './editors.ts';
import { gearById } from './gear.ts';
import { BANKS, BANK_LAYOUT, CHANNEL_PLAN, RC505_ASSIGNS, allOff, chOf, msgText, nameOf, noteText, onPress, type PlanMsg, type PlanPreset } from './mc8.ts';
import { BUILD_TARGETS, recallOf } from './mc8-build.ts';
import { PLAN_VERSIONS } from './kernom.ts';
import { lvxBySlot } from './lvx.ts';
import { ACS1_PRESETS, GATE } from './pedal-presets.ts';
import { PF_RECIPES, PF_TWEAK_STEPS, pfSummary } from './pitchfork.ts';
import { PITCH_RULE } from './pog3.ts';
import { MC8_EDITOR_LETTERS, MC8_PAGES_HOW, bankButtonText, buttonText, keyRangeWhere, keyWhere } from '../lib/mc8-keys.ts';

export interface CourseLink {
  href: string;
  label: string;
}

// ───────────────────────────── MC8 buttons ─────────────────────────────

/** The plan preset on a button, or undefined. */
export const presetAt = (bank: number, key: string): PlanPreset | undefined => BANKS.find((b) => b.n === bank)?.presets.find((p) => p.key === key);

const planPreset = (bank: number, key: string): PlanPreset => {
  const p = presetAt(bank, key);
  if (!p) throw new Error(`MC8 plan has no button ${bank} ${key}`);
  return p;
};

/**
 * "bank 31, page 1, switch A (RHYTHM)": a button as the site writes it, the way
 * it is found at the pedal (page, the switch letter printed on the MC8, the name
 * on its screen). The key is the plan key A–X; it is never shown (src/lib/mc8-keys.ts).
 * Throws when the plan has no such button, so a renamed or moved preset breaks
 * the build instead of the page.
 */
export function btn(bank: number, key: string): string {
  return bankButtonText(bank, key, planPreset(bank, key).name);
}

/** The same without the bank, for a sentence that has just named it: "page 2, switch A (CLR1)". */
export function btnHere(bank: number, key: string): string {
  return buttonText(key, planPreset(bank, key).name);
}

/** Any plan preset as a button. */
export const btnOf = (bank: number | string, p: Pick<PlanPreset, 'key' | 'name'>): string => bankButtonText(bank, p.key, p.name);

const bankName = (n: number) => {
  const b = BANKS.find((x) => x.n === n);
  if (!b) throw new Error(`MC8 plan has no bank ${n}`);
  return `${n} ${b.name}`;
};

// ───────────────────────────── Overview ─────────────────────────────

export interface OverviewPart {
  id: string;
  title: string;
  body: string[];
  table?: { head: string[]; rows: string[][] };
}

const genreBanks = BANKS.filter((b) => typeof b.n === 'number' && b.n >= 31 && b.n <= 36);

/** A scene (bank 1 CRUNCH) broken into the lines the MC8 sends, the all-off group as one line. */
function sceneLines(bank: number, key: string): string[][] {
  const p = presetAt(bank, key)!;
  const rows: string[][] = [];
  const off = p.msgs.filter((m) => m.group === 'all off');
  if (off.length) rows.push(['all off', off.map((m) => `${nameOf(m.device!)} CC ${m.n} = ${m.v}`).join(' · '), 'every on/off pedal off first']);
  for (const m of p.msgs.filter((x) => x.group !== 'all off')) rows.push([m.action, msgText(m), noteText(m)]);
  return rows;
}

export const MC8_OVERVIEW: OverviewPart[] = [
  {
    id: 'ov-banks',
    title: 'Bank numbers',
    body: [
      'The three banks you use every time sit at the bottom: 1 HOME (play), 2 LOOPER (RC-505 transport) and 3 TEXTURE (Tensor and NightSky by foot, plus LVX hold and half speed). Bank down from 2 or 3 is one step back to HOME, and every other bank has a HOME< button.',
      'Songs get one bank each from 5 to 28, copied from the bank 4 template. On enter a song bank sets the tempo, loads an RC-505 memory and plays the HOME sound. The convention is song bank number = RC-505 memory number: when you copy bank 4 into bank 7, set its RC-505 PC to 6 (memory − 1) so it loads memory 07.',
      'Bank 29 STEREO is the LVX bank: ping-pong, tremolo, auto-pan, tape, glitch, reverse and the LVX looper, each over the clean amp.',
      `Bank 30 SETUP holds the utilities and jumps to the genre banks on page 2: ${genreBanks.map((b) => `${b.n} ${b.name}`).join(', ')}. Bank 36 is called BASS in the plan: fake bass, real bass, synth start/stop and a few RC-505 track buttons.`,
      'Banks 37–39 are BUILD: one button per preset slot, used only when you build or edit a pedal preset. They sit past everything so you never land on them by accident.',
    ],
    table: { head: ['Banks', 'Use'], rows: BANK_LAYOUT.map((r) => [r.banks, r.use]) },
  },
  {
    id: 'ov-pages',
    title: 'Pages and switches',
    body: [
      ...MC8_PAGES_HOW,
      'Page 1 holds the scenes you hit most; page 2 holds per-pedal stomps and extras, so a missed stomp cannot change the whole sound. In HOME, page 3 (switches A–D) holds four POG3 scenes.',
      'On the MC8 Pro: A+B is bank down, C+D bank up, E+F page down, G+H (or B+C) page up, E+H opens the menu. These are Morningstar’s defaults; check them on the controller if one does not respond.',
      'The genre banks follow HOME’s shape: on page 1, switches A–D are the main scenes (rhythm, an alternative, lead, clean), E–G are stomps and H is HOME<; page 2 holds extras such as GATE OFF, NSKY and TAP.',
      MC8_EDITOR_LETTERS,
    ],
  },
  {
    id: 'ov-messages',
    title: 'How a scene talks to the pedals',
    body: [
      'Every MIDI pedal listens on its own channel. A scene is a list of messages the MC8 fires in order when you press it. PC (program change) loads a preset; CC (control change) sets one control, such as on/off.',
      'The Pitch Fork+, HM300 and tuner have no MIDI. No scene can turn them on or off, so they are always a stomp by hand.',
      `Here is ${btn(1, 'B')} as the MC8 sends it:`,
    ],
    table: { head: ['When', 'Message', 'Why'], rows: sceneLines(1, 'B') },
  },
  {
    id: 'ov-all-off',
    title: 'The “all off” pattern',
    body: [
      `Almost every scene starts with the same ${allOff().length} messages: ${allOff().map((m) => `${nameOf(m.device!)} CC ${m.n} = 0`).join(', ')}. Then it turns on only what it needs, sends the ACS1 preset with boost and gate set explicitly, loads an LVX preset if the scene has a delay, and finally loads a NightSky preset or switches the reverb off.`,
      `The result: a scene sounds the same no matter what you pressed before. If a stomp was left on, the next scene switches it off. That is why ${btn(1, 'A')} is the reset button.`,
      'What all-off does not cover: the pedals without MIDI (Pitch Fork+, HM300), NightSky FREEZE and INFINITE, a Tensor loop, and an LVX looper loop. Glance at those LEDs when a scene sounds wrong.',
      `Channels: ${CHANNEL_PLAN.filter((c) => c.device !== 'mc8').map((c) => `${c.ch} ${nameOf(c.device)}`).join(' · ')}.`,
    ],
  },
  {
    id: 'ov-exp',
    title: 'Expression per bank',
    body: [
      'EX-P #1 on Omniport 3 changes its job with the bank (in 29 STEREO it sends LVX CC4). EX-P #2 never touches the MC8: it lives in the Pitch Fork+ EXP jack. The Hotone 25K is on Omniport 4: the MC8 sends it to the desk NightSky as CC100 (heel/toe saved per NightSky preset).',
    ],
    table: {
      head: ['Bank', 'EXP', 'Sends'],
      rows: BANKS.filter((b) => b.exp?.length).flatMap((b) =>
        b.exp!.map((e) => [`${b.n} ${b.name}`, `${e.pedal} · ${e.name}`, e.targets.map((t) => `${nameOf(t.device)} CC ${t.cc} ${t.min}–${t.max}`).join(' + ')]),
      ),
    },
  },
];

// ───────────────────────────── Preset tables ─────────────────────────────

export interface PresetRow {
  name: string;
  slot: string;
  /** Buttons that recall it, as btn() writes them. */
  mc8: string[];
  /** BUILD-bank button for editing it. */
  build?: string;
  sound: string;
  settings: string;
  href?: string;
}

/** What each slot is meant to sound like (ACS1 rows use ACS1_PRESETS.use). Keyed by BUILD target id. */
export const SOUND: Record<string, string> = {
  'ridge-1': 'Transparent crunch: the amp pushed, not changed.',
  'ridge-2': 'Singing lead drive with more mids.',
  'ridge-3': 'Barely any drive, lots of level, thin lows: tightens a high-gain amp.',
  'ridge-4': 'Raw, mid-heavy grunge drive.',
  'ridge-5': 'Open, bright punk drive.',
  'moho-1': 'Thick fuzz, not too dark.',
  'moho-2': 'Huge, dark doom fuzz.',
  'elipse-4': 'Classic analog chorus (factory).',
  'elipse-8': '60s vibe, slow and watery (factory).',
  'pog3-1': 'Organ: octaves around the note.',
  'pog3-90': 'Octave up on top of the dry signal: the lead doubler.',
  'pog3-91': 'Octave down under the riff.',
  'pog3-92': 'Warped, detuned octaves.',
  'pog3-93': 'Fake bass: one octave down, no dry.',
  'pog3-94': 'Parallel fifth: power-chord harmony from single notes.',
  'pog3-95': 'Shimmer: octaves up with a slow attack.',
  'pog3-96': '12-string: quiet, slightly detuned octave up.',
  'pog3-97': 'Organ pad: fifth plus octaves, slow and filtered.',
  'pog3-98': 'Wash: detuned dry plus octave up for shoegaze walls.',
  'tensor-0': 'Gentle time-stretch for ambient holds.',
  'tensor-1': 'Random glitch, reverse and stutter.',
  'nightsky-0': 'Small room: always-on space.',
  'nightsky-1': 'Lead plate.',
  'nightsky-2': 'Shimmer.',
  'nightsky-3': 'Huge pad.',
  'nightsky-4': 'Dark, low ambience.',
};

function buildRows(device: string): PresetRow[] {
  return BUILD_TARGETS.filter((t) => t.device === device).map((t) => {
    const acs = device === 'acs1' ? ACS1_PRESETS.find((p) => p.pc === t.slot) : undefined;
    const pv = PLAN_VERSIONS[t.id];
    const settings = pv ? `As saved by hand. Starting point in Preset Studio: ${pv.settings} Based on ${pv.basis}.` : t.settings;
    const gate = acs ? ` Gate ${acs.gate ? `on ${acs.gate}` : 'off'}.` : '';
    return {
      name: t.name,
      slot: t.slotLabel,
      mc8: t.usedIn,
      build: bankButtonText(t.bank, t.key, t.button),
      sound: acs?.use ?? SOUND[t.id] ?? (device === 'lvx' ? lvxBySlot(t.slot as number)?.job : undefined) ?? '',
      settings: settings + gate,
      href: t.settingsHref,
    };
  });
}

const pfButtons = (r: (typeof PF_RECIPES)[number]) =>
  r.mc8.map((m) => (m.key ? btn(m.bank as number, m.key) : typeof m.bank === 'number' ? `bank ${bankName(m.bank)}` : `song banks ${m.bank}`));

function pitchForkRows(): PresetRow[] {
  return PF_RECIPES.filter((r) => !r.shares).map((r) => ({
    name: r.name,
    slot: `Slot ${r.slot}`,
    mc8: pfButtons(r),
    sound: r.title,
    settings: pfSummary(r),
    href: `/gear/pitch-fork-plus/settings#slot-${r.slot}`,
  }));
}

function rc505Rows(): PresetRow[] {
  return RC505_ASSIGNS.map((a) => {
    const on = BANKS.flatMap((b) =>
      b.presets.filter((p) => p.msgs.some((m) => m.device === 'rc505' && m.type === 'CC' && m.n === a.n && onPress(m))).map((p) => btnOf(b.n, p)),
    );
    const exp = BANKS.filter((b) => b.exp?.some((e) => e.targets.some((t) => t.device === 'rc505' && t.cc === a.n))).map((b) => `${b.n} EX-P`);
    return { name: a.target, slot: `ASSIGN ${a.n} · ${a.source}`, mc8: [...on, ...exp], sound: '', settings: a.range ?? 'SOURCE MODE MOMENT, ACT. LO 0 / HI 127' };
  });
}

/** The preset/scene table for a lesson, computed from the plan. */
export function presetRows(lesson: string): PresetRow[] {
  switch (lesson) {
    case 'acs1':
    case 'ridge':
    case 'moho':
    case 'elipse':
    case 'pog3':
    case 'tensor':
    case 'lvx':
    case 'nightsky':
      return buildRows(lesson);
    case 'pitch-fork-plus':
      return pitchForkRows();
    case 'rc505':
      return rc505Rows();
    case 'hm300':
      return [
        {
          name: 'Knobs only',
          slot: 'No presets, no MIDI',
          mc8: [btn(31, 'M'), btn(31, 'O')],
          sound: 'HM-2 chainsaw into a barely-crunchy amp (Swedish death metal).',
          settings: gearById('hm300')?.settings?.join(' ') ?? '',
          href: '/genres#acs1-5',
        },
      ];
    default:
      return [];
  }
}

// ───────────────────────────── Other buttons ─────────────────────────────

export interface SwitchRow {
  button: string;
  what: string;
}

const isSwitch = (p: PlanPreset) => !!p.toggle || p.msgs.some((m) => m.action === 'Release' || m.action === 'Long Press');
const mine = (p: PlanPreset, device: string) => p.msgs.filter((m: PlanMsg) => m.device === device && m.group !== 'all off');
const recalls = (p: PlanPreset, device: string) => mine(p, device).some((m) => recallOf(m)?.device === device);

/** Stomps and gated switches that act on the device without recalling one of its presets. */
export function switchesFor(device: string): SwitchRow[] {
  return BANKS.flatMap((b) =>
    b.presets.filter((p) => mine(p, device).length && isSwitch(p) && !recalls(p, device)).map((p) => ({ button: btnOf(b.n, p), what: p.purpose })),
  );
}

/** Other scenes that send the device a control without loading a preset (e.g. the NightSky reverb-off scenes). */
export function alsoTouchedBy(device: string): string[] {
  return BANKS.flatMap((b) => b.presets.filter((p) => mine(p, device).length && !isSwitch(p) && !recalls(p, device)).map((p) => btnOf(b.n, p)));
}

// ───────────────────────────── Lessons ─────────────────────────────

export interface Lesson {
  /** Anchor is l-<id>; also the mastery tick id. */
  id: string;
  gear: string[];
  title: string;
  /** One line for the lesson chips and the order list. */
  short: string;
  role: string[];
  controls: { name: string; what: string }[];
  /** Shown above the computed preset table. */
  presetNote?: string;
  /** Repeat an overview table in the lesson (by OverviewPart id). */
  overviewTable?: string;
  practice: { minutes: number; steps: string[] };
  save: { master: string; steps: string[]; backup: string };
  pitfalls: string[];
  mastery: string[];
  links: CourseLink[];
  /** Waiting for gear that has not arrived. */
  waiting?: string;
}

const truth = (device: string) => {
  const e = editorFor(device);
  if (!e) throw new Error(`no editor entry for ${device}`);
  return e.truth;
};

const buildKeys = (device: string) => {
  const ts = BUILD_TARGETS.filter((t) => t.device === device);
  return `bank ${ts[0].bank}, ${ts.length === 1 ? keyWhere(ts[0].key) : keyRangeWhere(ts[0].key, ts[ts.length - 1].key)}`;
};

const KERNOM_PITFALLS = [
  'A PC turns the pedal on. That is how scenes switch it on, so there is no separate “on” message.',
  'After a recall, a knob does nothing until you turn it past its stored value (the LED blinks purple, then goes solid purple when the knob is live). If a knob seems dead, keep turning.',
  'Hold ON/OFF to save into the recalled slot. Holding PRESET saves into the favorite (PC 0) instead, which the plan never uses.',
  'Preset Studio only sends. Saving on the pedal and later sending the same slot from the app overwrites your tweak: copy the tweak into the app file first.',
];

export const LESSONS: Lesson[] = [
  {
    id: 'mc8',
    gear: ['mc8'],
    title: 'MC8 Pro: the controller',
    short: 'Get around the banks',
    overviewTable: 'ov-banks',
    role: [
      'The MC8 holds no sound. It tells each pedal which of its own presets to load and which controls to set, and it is the clock master for everything that follows tempo (NightSky sequencer, RC-505, KeyStep and Volcas).',
      'Learn it first: every other lesson uses its buttons.',
    ],
    controls: [
      { name: 'Switches A–H', what: `Press fires the button shown on the screen. Some buttons also act on release (gated switches like the RC-505 track buttons) or long press (${btn(1, 'H')}: tap on press, MIDI Start on long press).` },
      { name: 'A+B / C+D', what: 'Bank down / bank up.' },
      { name: 'E+F / G+H', what: 'Page down / page up (B+C also pages up on the Pro).' },
      { name: 'E+H', what: 'Menu: expression calibration and controller settings.' },
      { name: 'Omniport 3', what: 'EX-P #1. Its job changes per bank (table above).' },
      { name: 'Omniport 4', what: 'The Hotone 25K: NightSky morph (CC100) in most banks.' },
    ],
    practice: {
      minutes: 10,
      steps: [
        `Press ${btn(1, 'A')}. Look along the board: the ACS1 is on, every other MIDI pedal (LVX included) is off; on the desk the NightSky is on.`,
        `Press ${btn(1, 'B')}, then ${btn(1, 'D')}. Watch the Ridge LED go out as the Moho lights: that is the all-off pattern at work.`,
        `Page up (B+C) and press ${btn(1, 'I')} twice: on, then off. Page down again (E+F).`,
        `Bank up to 30 SETUP (the screen shows each bank name as you pass). Page up and press ${btn(30, 'I')}: you jump to bank 31. Press ${btn(31, 'H')} to return to HOME.`,
        `Tap ${btn(1, 'H')} four times at a slow, steady tempo and watch the tempo on the screen follow you.`,
        `Finish on ${btn(1, 'A')}.`,
      ],
    },
    save: {
      master: truth('mc8'),
      steps: [
        'Plan banks (1–3, 29–39) come from the plan file. To change one, change the plan, download the new bank file from /mc8 and restore it in the Morningstar editor. An edit made only in the editor is overwritten by the next restore.',
        'Song banks 5–28 and banks 40–128 are yours: edit them freely in the editor.',
      ],
      backup: 'After every editor session: Editor → Controller Backup → All Banks, then import the file under /mc8/history.',
    },
    pitfalls: [
      `A long press also fires the press action first, so a long press on ${btn(1, 'H')} also counts as one tap (Morningstar behaviour; check on the controller).`,
      'Toggles remember their own state. If a scene turned a pedal on, the page 2 stomp still thinks it is off, so the first press may send “on” again: press twice.',
      'Restoring a full backup also restores controller settings. Use the bank files from /mc8 for plan updates.',
    ],
    mastery: ['Reach any bank and page without looking it up.', `Explain what ${btn(1, 'A')} sends and why it is the reset button.`, 'Back up All Banks and import it under /mc8/history.'],
    links: [
      { href: '/mc8#banks', label: 'All banks' },
      { href: '/mc8#channels', label: 'Channels' },
      { href: '/editors#ed-mc8', label: 'Editor + backup' },
    ],
  },
  {
    id: 'tuner',
    gear: ['tuner'],
    title: 'Tuner',
    short: 'Tune before anything shifts pitch',
    role: [
      'First in the chain, so it hears the guitar before the Pitch Fork+ changes the pitch. It always reads the strings as they really are.',
      'No MIDI and no presets: a stomp by hand.',
    ],
    controls: [
      { name: 'Footswitch', what: 'Tuner on (signal muted or passed, depending on the model) / bypass.' },
      { name: 'Reference', what: 'Keep A4 = 440 Hz.' },
      { name: 'Display mode', what: 'Leave in the normal (non-flat) mode; drop and flat modes make standard strings read wrong.' },
    ],
    practice: {
      minutes: 10,
      steps: [
        'Tune the Avenger to standard, then the C-7 to its drop tuning (the low string reads A).',
        'On each string compare the 12th-fret harmonic with the fretted 12th fret. If they differ, note it for an intonation check.',
        'Pick Pitch Fork+ slot 11 (−1/2 Eb) and step on it. Play the open low E: you hear Eb, but the tuner still reads E. That is the point of its place in the chain.',
        'Step off the Pitch Fork+.',
      ],
    },
    save: { master: 'Nothing is stored except the reference pitch.', steps: ['Check A4 still reads 440 after a long break.'], backup: 'Nothing to back up.' },
    pitfalls: ['Tuning with the Pitch Fork+ on still reads the real strings, which is correct: tune the strings, never the shifted sound.', 'A nudged reference (442, 438) makes everything read slightly off.'],
    mastery: ['Tune both guitars in under a minute each.', 'Explain why the tuner cannot see the Pitch Fork+ tuning.'],
    links: [{ href: '/gear/tuner', label: 'Tuner page' }],
  },
  {
    id: 'pitch-fork-plus',
    gear: ['pitch-fork-plus', 'ex-p-2'],
    title: 'Pitch Fork+',
    short: 'Virtual tunings, doubles, bends',
    role: [
      'Before every drive, so it shifts a clean signal: virtual Eb and D standard on the Floyd guitar, a detuned double, bends with EX-P #2, dive bombs.',
      'No MIDI. You pick the slot and stomp it by hand, and no scene turns it off.',
      ...PITCH_RULE.slice(0, 2),
    ],
    controls: [
      { name: 'BYPASS footswitch', what: 'On/off (the DIVE slot works momentarily).' },
      { name: 'PRESET + VALUE', what: 'PRESET, turn VALUE to the slot, press VALUE to load. Hold VALUE about 2 s to save.' },
      { name: 'DRY / SHIFT 1 / SHIFT 2 knobs', what: 'The mix. Tuning slots keep DRY at 0 so you hear only the shifted pitch.' },
      { name: 'SHIFT 1 / SHIFT 2 buttons', what: 'The interval of each voice, in semitones (or cents via D.).' },
      { name: 'EXP', what: 'What EX-P #2 does in this slot (frequency, glissando or volume).' },
      { name: 'USER footswitch, AUX', what: 'USER: a per-slot extra job. AUX stays on ALL, or voices leave the only wired output.' },
    ],
    presetNote: 'Slots are picked by hand. The MC8 column lists the scenes that say which slot to pick.',
    practice: {
      minutes: 15,
      steps: [
        `Press ${btn(1, 'A')}. Load slot 11, step on BYPASS and play an E chord: you hear Eb. Step on and off with a chord ringing; the level should match. If not, adjust the SHIFT 1 knob.`,
        `Press ${btn(33, 'M')}, load slot 13 (DOUBLE) and step on it over a crunch riff. Turn DRY against SHIFT 1 and listen for the point where it sounds like two guitars rather than a chorus.`,
        `Press ${btn(31, 'C')}, load slot 14 (BEND) and rock EX-P #2 slowly from heel (unison) to toe (one octave up).`,
        `Compare: ${btn(33, 'C')} uses the POG3 octave after the Ridge, while slot 14 at toe is the Pitch Fork+ octave before it. Listen for which one tracks chords more cleanly and which sounds rougher.`,
        'Step off. LED off = standard tuning.',
      ],
    },
    save: {
      master: 'By hand: the pedal holds the slots. The recipe and your “My tweaks” note on the Pitch Fork+ settings page are the written copy; there is no editor or backup tool.',
      steps: PF_TWEAK_STEPS,
      backup: 'Write every change in “My tweaks” on the settings page the same day: it is the only copy off the pedal.',
    },
    pitfalls: [
      'No scene turns it off. After changing scene or song, check its LED.',
      'POG3 or Pitch Fork+? Octaves and the fifth come from the POG3 by MIDI; semitone tunings, other intervals, doubles and anything on the expression pedal come from the Pitch Fork+.',
      'AUX must stay on ALL: anything else moves voices off MAIN, the only output that is wired.',
      'LIVE (the unsaved state) is lost at power-off. Save to a slot.',
    ],
    mastery: ['Load any slot without the manual.', 'Save a tweak and recall it.', 'Say which pitch pedal does what, and why each sits where it does.'],
    links: [
      { href: '/gear/pitch-fork-plus/settings#list', label: 'Slot recipes' },
      { href: '/gear/pitch-fork-plus', label: 'Gear page' },
      { href: '/mc8/build#pitch-fork', label: 'Build checklist' },
    ],
  },
  {
    id: 'hm300',
    gear: ['hm300'],
    title: 'HM300',
    short: 'The HM-2 chainsaw, by hand',
    role: [
      'An HM-2-style distortion for Swedish death metal. It is the distortion: it goes into the barely-crunchy SWEDEATH amp, not a metal amp.',
      'No MIDI and no presets. Step on it by hand after pressing the SWEDEATH scene, and step off before any other scene.',
    ],
    controls: [
      { name: 'DIST', what: 'Gain. The classic sound is at or near full.' },
      { name: 'LOW / MID', what: 'The two EQ knobs (MID does the job of the original’s HIGH). Full LOW and MID is the classic chainsaw.' },
      { name: 'LEVEL', what: 'Output. Match the bypassed level.' },
      { name: 'Footswitch', what: 'On/off. There is no power switch: a plugged input cable drains the battery.' },
    ],
    practice: {
      minutes: 10,
      steps: [
        `Press ${btn(31, 'M')} and step on the HM300. Start with everything full, then back LOW off to 1–2 o’clock on the C-7 and listen for the low string to stop farting out.`,
        'Mute the strings and chug: step on and off and set LEVEL so the volume does not jump.',
        `Press ${btn(31, 'O')} for the octave-down version, then back to ${btn(31, 'M')}.`,
        `Listen to the gate: ${btn(31, 'M')} sends the heavy threshold ${GATE.heavyDisplay}, like the other metal scenes, because full DIST hisses.`,
        'Step off before pressing any other scene.',
      ],
    },
    save: { master: 'The knob positions are the only settings.', steps: ['Photograph the knobs when you find a sound you like.'], backup: 'Note the knob positions on the HM300 gear page.' },
    pitfalls: [
      `Into a high-gain amp (${btn(31, 'A')} or ${btn(31, 'B')}) it turns to mush: it is meant for the SWEDEATH amp only.`,
      'No scene can turn it off: step off before leaving SWEDEATH.',
      'The bypass is electronic, so it stays in the chain when off.',
    ],
    mastery: ['Dial a chainsaw tone from all-full in under two minutes.', 'Explain why it goes into the SWEDEATH amp and not METAL RHY.'],
    links: [
      { href: '/gear/hm300', label: 'Gear page' },
      { href: '/genres#acs1-5', label: 'SWEDEATH amp' },
      { href: '/setup#hm300', label: 'Setup step' },
    ],
    waiting: 'hm300',
  },
  {
    id: 'ridge',
    gear: ['ridge'],
    title: 'Kernom Ridge',
    short: 'Overdrive and the metal boost',
    role: [
      'The first MIDI pedal, an overdrive with five plan slots. Two jobs: a tight boost into the metal amps (slot 3), and a drive of its own for crunch, lead, grunge and punk.',
      'Sits after the HM300 and before the Moho.',
    ],
    controls: [
      { name: 'DRIVE', what: 'Gain. Low for a boost, up for a drive.' },
      { name: 'VOLUME', what: 'Output. Well above unity when boosting an amp.' },
      { name: 'MID', what: 'Mid push; more cuts through a band.' },
      { name: 'PRE TONE', what: 'Before the clipping. Thinning the lows here tightens a high-gain amp.' },
      { name: 'POST TONE', what: 'Brightness after the clipping.' },
      { name: 'MOOD', what: 'Clipping character: the low end is the cleanest boost, toward noon and past it gets rawer.' },
      { name: 'ON/OFF, PRESET footswitches', what: 'On/off and save (hold ON/OFF for the recalled slot).' },
    ],
    practice: {
      minutes: 15,
      steps: [
        `Press ${btn(31, 'A')} and chug. Toggle ${btn(31, 'E')} off and on: with the Ridge the low end tightens and the attack gets sharper.`,
        'With the Ridge on, turn PRE TONE past its stored value (watch for solid purple) and sweep it: hear the lows tighten and loosen. Do not save.',
        `Press ${btn(31, 'A')} again: the stored sound comes back. Re-pressing the scene is how you undo a tweak.`,
        `Compare ${btn(1, 'B')}, slot 1 into the driven amp, with ${btn(33, 'A')}, slot 4 into the grunge amp: same pedal, two different jobs.`,
        `On ${btn(1, 'B')}, sweep MOOD and hear the clipping change from clean push to raw.`,
      ],
    },
    save: {
      master: truth('ridge'),
      steps: [
        'Tweak on the pedal, hold ON/OFF until it confirms: saved into the slot you recalled.',
        'Open the matching “RIG n …” file in Preset Studio (My Presets → Rig Plan), copy the knob positions in, save.',
        'Run npm run kernom:export to back up the library.',
        `To build or rebuild a slot from scratch, use its BUILD button: ${buildKeys('ridge')}.`,
      ],
      backup: 'npm run kernom:export copies the Preset Studio library into exports/kernom/. The pedal cannot be read back.',
    },
    pitfalls: [
      ...KERNOM_PITFALLS,
      'Slots 1 and 2 are your hand-saved sounds; the “(plan)” files in Preset Studio are only a starting point. Sending one overwrites the slot.',
    ],
    mastery: ['Explain what slot 3 does to a metal amp and why the drive is so low.', 'Tweak a slot, save it, and copy it into Preset Studio.'],
    links: [
      { href: '/gear/ridge', label: 'Gear page' },
      { href: '/editors#preset-studio', label: 'Preset Studio' },
      { href: '/mc8/build#ridge-3', label: 'Build TIGHT BOOST' },
    ],
  },
  {
    id: 'moho',
    gear: ['moho'],
    title: 'Kernom Moho',
    short: 'Fuzz, octaves, ring mod',
    role: ['Fuzz after the Ridge: slot 1 for fuzz scenes, slot 2 for doom. ELECTRICITY adds an octave up or down, and the last MOOD zone turns it into a ring modulator.'],
    controls: [
      { name: 'FUZZ', what: 'Gain.' },
      { name: 'VOLUME', what: 'Output.' },
      { name: 'PRE TONE / POST TONE', what: 'Before and after the fuzz: PRE shapes how it breaks up, POST is darkness to brightness.' },
      { name: 'ELECTRICITY', what: 'Left = octave down, centre = none, right = octave up. In the ring-mod zone it sets the ring frequency.' },
      { name: 'MOOD', what: 'Zones: gated and sputtery up to about 9 o’clock, then fuzz, then ring mod near the end.' },
    ],
    practice: {
      minutes: 15,
      steps: [
        `Press ${btn(1, 'D')}. Turn ELECTRICITY past its stored value, then go left (octave down) and right (octave up).`,
        'Sweep MOOD slowly: the first zone sounds broken (it is gated on purpose), the middle is fuzz, the end is ring mod.',
        `Press ${btn(1, 'D')} to get the stored sound back.`,
        `Compare ${btn(33, 'B')}, which is slot 1, with ${btn(34, 'A')}, which is slot 2: listen for the darker POST TONE and the extra gain in doom.`,
        `Try ${btn(1, 'T')}: the Moho into the POG3 wash makes a shoegaze wall.`,
      ],
    },
    save: {
      master: truth('moho'),
      steps: ['Tweak, hold ON/OFF to save into the recalled slot.', 'Copy the knobs into the matching RIG file in Preset Studio and save; npm run kernom:export.', `BUILD buttons: ${buildKeys('moho')}.`],
      backup: 'npm run kernom:export (exports/kernom/).',
    },
    pitfalls: [...KERNOM_PITFALLS, 'MOOD below about 9 o’clock sputters and gates: that is a zone, not a fault.'],
    mastery: ['Find octave down, octave up and ring mod on purpose.', 'Explain the difference between slot 1 and slot 2.'],
    links: [
      { href: '/gear/moho', label: 'Gear page' },
      { href: '/mc8/build#moho-2', label: 'Build DOOM FUZZ' },
    ],
  },
  {
    id: 'elipse',
    gear: ['elipse'],
    title: 'Kernom Elipse',
    short: 'Chorus and vibe',
    role: ['Modulation after the drives. The plan uses two factory presets: 4 (Classic Analog Chorus) and 8 (60s Vibe). Movement for cleans, ambient and grunge.'],
    controls: [
      { name: 'MOOD', what: 'Picks the kind of modulation (the factory presets span tremolo, rotary, chorus, flanger, phaser, vibe and vibrato). Check the exact zones on the pedal.' },
      { name: 'SPEED / DEPTH', what: 'Rate and amount.' },
      { name: 'MIX', what: 'In chorus/vibrato: noon = chorus, max = vibrato.' },
      { name: 'SHAPE', what: 'The wave; above noon in chorus adds a tri-chorus.' },
      { name: 'SWIRL', what: 'First half adds a slow phaser, second half adds drive.' },
    ],
    practice: {
      minutes: 10,
      steps: [
        `Press ${btn(33, 'A')}, then toggle ${btn(33, 'G')} on: chorus over crunch. Turn SPEED and DEPTH past their stored values and find the slowest setting that still moves.`,
        `Press ${btn(34, 'D')} then ${btn(34, 'I')}: the vibe on a clean doom part.`,
        `Compare ${btn(1, 'R')}, chorus plus POG3 12-string, with ${btn(33, 'D')}, chorus alone on clean.`,
      ],
    },
    save: {
      master: truth('elipse'),
      steps: [
        'Slots 4 and 8 are factory sounds. Saving a tweak (hold ON/OFF) overwrites them, and no single-preset factory restore is documented.',
        'Before saving, make a Preset Studio file of your version so it can be resent, then npm run kernom:export.',
      ],
      backup: 'npm run kernom:export (exports/kernom/).',
    },
    pitfalls: [
      `The subdivision setting (CC86) survives power cycles and is not saved in presets: if the speed is suddenly double or half, press ${btn(30, 'B')}.`,
      'With the expression pedal at toe the knobs seem dead (the pedal holds them at the toe preset).',
      'Footswitch “reactive” mode disables all preset saving.',
    ],
    mastery: [`Set a chorus you like on ${btn(33, 'A')} and know whether to save it over factory 4.`, `Fix a doubled speed with ${btn(30, 'B')}.`],
    links: [{ href: '/gear/elipse', label: 'Gear page' }],
  },
  {
    id: 'pog3',
    gear: ['pog3'],
    title: 'EHX POG3',
    short: 'Octaves, organ, fake bass',
    role: [
      'After the drives and mod: polyphonic octaves and the fifth, recalled by MIDI. One CC both loads a preset and turns it on.',
      'Organ, 12-string, shimmer, sub, fake bass, harmony: ten presets (1 and 90–98).',
      PITCH_RULE[2],
    ],
    controls: [
      { name: 'Voice sliders', what: 'DRY, −2 OCT, −1 OCT, +5th, +1 OCT, +2 OCT: the mix of voices.' },
      { name: 'ATTACK', what: 'Swell in: slow attack = pad.' },
      { name: 'FILTER', what: 'Darkens the octaves.' },
      { name: 'DETUNE', what: 'Detunes the upper voices (and the dry with DRY DETUNE).' },
      { name: 'FOCUS', what: 'Tighter tracking for single notes.' },
      { name: 'NavCoder', what: 'Menus and saving: hold about 1 s → Save.' },
    ],
    practice: {
      minutes: 15,
      steps: [
        `Press ${btn(1, 'R')}. Move the +1 OCT slider down and up: find where the octave stops sounding like a separate note and starts sounding like strings.`,
        `Press ${btn(1, 'Q')} and play a chord: move ATTACK and hear the swell change.`,
        `Press ${btn(36, 'A')} with the neck pickup and the tone rolled off. Turn FILTER: you want a round bass, not a growl.`,
        `Compare ${btn(33, 'C')} with ${btn(1, 'L')} turning the POG3 off: the octave over a driven lead.`,
        `Press ${btn(1, 'A')} to finish.`,
      ],
    },
    save: {
      master: truth('pog3'),
      steps: ['Tweak, then hold the NavCoder about 1 s → Save.', `BUILD buttons: ${buildKeys('pog3')}.`, 'Back up with EHXport into exports/pog3/.'],
      backup: 'EHXport: pull all presets into exports/pog3/ after every save session.',
    },
    pitfalls: [
      `Some buttons set voice levels after loading (${btn(36, 'A')}, ${btn(36, 'N')}, ${btn(31, 'O')}). Saving different levels in those presets changes nothing when you press the button.`,
      'Never send it anything on channel 16: CC122 there switches Local Off and freezes the panel.',
    ],
    mastery: ['Explain what CC81 does.', 'Save a tweak and back it up with EHXport.', 'Say which pitch pedal does what.'],
    links: [
      { href: '/gear/pog3/settings#list', label: 'Preset recipes' },
      { href: '/editors#ed-pog3', label: 'EHXport' },
    ],
  },
  {
    id: 'tensor',
    gear: ['tensor'],
    title: 'Red Panda Tensor',
    short: 'Reverse, stretch, hold',
    role: [
      'Time and pitch: tape stop, reverse, stretch, hold and loop. Feeds the ACS1, so its loops get the amp, the LVX echoes and the NightSky reverb, and it is the only time effect the ACS1 gate can cut.',
      'It does not follow the MIDI clock: play its loops by ear.',
    ],
    controls: [
      { name: 'SPEED', what: 'Reverse ← stop at centre → forward.' },
      { name: 'TIME', what: 'Stretch or compress (loops only).' },
      { name: 'PITCH', what: '±2 octaves.' },
      { name: 'BLEND', what: 'Dry to wet.' },
      { name: 'HOLD / ON footswitches', what: 'Capture a loop / on-off.' },
      { name: 'HOLD and DIR toggles', what: 'Hold mode and loop direction.' },
    ],
    practice: {
      minutes: 15,
      steps: [
        `Press ${btn(1, 'F')}: Tensor preset 1 comes on.`,
        `Bank up to 3 TEXTURE. Play a chord and hold ${btn(3, 'A')}: the chord is captured. Release it.`,
        `Try ${btn(3, 'K')}, then ${btn(3, 'L')} and ${btn(3, 'M')}. Clear with ${btn(3, 'J')}.`,
        'Rock EX-P #1: in bank 3 it morphs the Tensor between the preset’s heel and toe settings.',
        `Back in bank 1, press ${btn(1, 'G')} for the random preset.`,
      ],
    },
    save: {
      master: truth('tensor'),
      steps: [
        `Tweak, then hold HOLD + ON together for several seconds and press the scene that loads the slot (${btn(1, 'F')} for preset 1, ${btn(1, 'G')} for preset 2): its PC saves there.`,
        `BUILD buttons: ${buildKeys('tensor')}.`,
        'Update the written settings on its gear page.',
      ],
      backup: 'No file backup: the written settings are the only copy.',
    },
    pitfalls: [
      `Whether PC 0 is preset 1 is not confirmed in the manual: check that ${btn(1, 'F')} loads what you saved.`,
      'Hold time is about 9.4 s in the rig’s Mono In / Stereo Out mode; only Stereo In / Stereo Out halves it to about 4.7 s (per Red Panda; not measured).',
      `Most scenes gate at ${GATE.display} (${GATE.heavyDisplay} in METAL and HARDCORE), and that chops a quiet hold: open it with a GATE OFF button: ${btn(3, 'S')} on the TEXTURE bank, ${btn(31, 'I')} in METAL. ${btn(1, 'F')} and ${btn(1, 'G')} already send gate off.`,
      'Its CTRL jack does one job at a time. It is set to MIDI In for the MC8, so it cannot also take an expression pedal.',
    ],
    mastery: ['Capture, reverse and clear a hold from bank 3.', 'Save a tweak into preset 1.'],
    links: [
      { href: '/gear/tensor', label: 'Gear page' },
      { href: '/mc8#bank-3', label: 'Bank 3 TEXTURE' },
    ],
  },
  {
    id: 'acs1',
    gear: ['acs1'],
    title: 'Walrus ACS1',
    short: 'Amp, cab and the gate',
    role: [
      'The amp and cab: everything you hear goes through it, which is why the course starts with it after the MC8.',
      'It sits after the Tensor and before the LVX and the desk NightSky. Its gate cleans up heavy presets and can chop a Tensor hold, but delay and reverb tails come after it and always ring out.',
      'Every scene sends its preset, boost and gate explicitly, so a stored gate setting never surprises you.',
    ],
    controls: [
      { name: 'Amp / Cab', what: 'Six amp models and twelve cabs.' },
      { name: 'Gain, Volume', what: 'Drive and level.' },
      { name: 'Bass / Mid / Treble', what: 'EQ on the encoders (the plan gives them as % of the screen bar).' },
      { name: 'Room', what: 'Built-in room level (no MIDI control).' },
      { name: 'Boost stomp', what: 'Boost on/off (scenes send it too).' },
      { name: 'Bypass + Boost together', what: 'Tap: next preset in the bank (Red → Green → Blue). Hold: save.' },
      { name: 'Left + Middle encoders', what: 'Global Sound menu: Gate (threshold, release), Amp EQ (presence, resonance), Out EQ (HPF, LPF), Preset.' },
    ],
    practice: {
      minutes: 15,
      steps: [
        `Press ${btn(31, 'A')}. Open Global Sound → Gate and read the threshold: ${GATE.heavyDisplay}.`,
        `Press ${btn(33, 'A')} and read it again: ${GATE.display}. Then ${btn(1, 'F')}: 0. That is the gate rule: ${GATE.display} by default, ${GATE.heavyDisplay} for metal and hardcore, off where a Tensor hold or a slow swell is the point (and on any GATE OFF button).`,
        `Back on ${btn(31, 'A')}: in Out EQ raise the HPF from 45 to 60 Hz and hear the low A tighten. Compare with ${btn(31, 'B')}, which uses 60 Hz on purpose.`,
        `Toggle ${btn(31, 'G')} on a lead line.`,
        `Press ${btn(31, 'A')} to undo the tweaks.`,
      ],
    },
    save: {
      master: truth('acs1'),
      steps: [
        'Hold Bypass + Boost until the preset LED blinks (purple means the preset has unsaved changes).',
        'Boost and gate are re-sent by every scene, so saving them changes nothing in use.',
        `BUILD buttons: ${buildKeys('acs1')}.`,
      ],
      backup: 'No preset backup. Note any change on the ACS1 gear page; user IR files live in exports/acs1/.',
    },
    pitfalls: [
      'Gate on + a Tensor hold: the gate closes on a quiet hold. Every bank with amp scenes has a GATE OFF button for that (first press threshold 0, second press back to the bank\u2019s threshold). LVX and NightSky tails are after the gate and are never cut.',
      `${btn(36, 'L')} bypasses the amp, and HOME does not send “ACS1 on”. If the board sounds thin and fizzy after bank 36, press it again or ${btn(36, 'B')}.`,
      'Volume, gain and EQ are separate left/right CCs: anything sent by MIDI must go to both sides.',
      'A factory reset erases your presets.',
    ],
    mastery: ['Read the gate threshold and say why it differs per scene.', 'Change one preset’s EQ and save it.', 'Explain what the gate can cut (Tensor holds) and what it cannot (LVX and NightSky tails).'],
    links: [
      { href: '/genres#presets', label: 'ACS1 presets' },
      { href: '/gear/acs1', label: 'Gear page' },
    ],
  },
  {
    id: 'lvx',
    gear: ['lvx'],
    title: 'Meris LVX',
    short: 'Stereo delay, trem, pan, glitch',
    role: [
      'The delay, and the rig’s stereo effects: echoes, ping-pong, tremolo, auto-pan, glitch, reverse and a 60 s looper. After the ACS1 and before the desk NightSky, so its repeats are never gated and the reverb sits on top.',
      'Fifteen plan presets (slots 82–96), each recalled by PC and turned on with CC14. Bank 29 STEREO holds most of them; the HOME, LEAD, AMBIENT, GLITCH and SHIMMER scenes and the genre CLEAN and LEAD scenes load the rest.',
    ],
    controls: [
      { name: 'Footswitches 1–3', what: 'Pick a preset in the bank of three; 2+3 bank up, 1+2 bank down. Hold the lit one = quick save.' },
      { name: 'TAP', what: 'Tap tempo (the MC8 clock usually sets it). Hold: the footswitches become the looper (1 rec/dub, 2 play/stop, 3 FX1, 4 FX2).' },
      { name: 'C3', what: 'Preset knob: turn for 1–99, hold for SAVE AS.' },
      { name: 'MIX', what: 'Wet level; the dry stays at unity in the analog mix.' },
      { name: 'Six knobs in TEXT VIEW', what: 'The six parameters of the current page: DELAY, PREAMP, FILTER, MODULATE, PITCH, DYNAMICS, MODIFIERS, LOOPER. GLOBALS sit at the end.' },
    ],
    presetNote: 'Recipes for every slot: /gear/lvx/presets.',
    practice: {
      minutes: 15,
      steps: [
        `Bank up to 29 STEREO and press ${btn(29, 'A')}. Play a short phrase on headphones or both monitors: the echoes bounce left, right, left.`,
        `Press ${btn(29, 'B')}, then ${btn(29, 'C')}: the same volume element, first pulsing (tremolo), then sweeping left to right (auto-pan). Rock EX-P #1: in bank 29 it drives each preset’s EXP assignments (CC4).`,
        `Press ${btn(29, 'G')} while echoes ring: they drop an octave and slow down. Press it again.`,
        `In bank 1, press ${btn(1, 'C')} for the lead delay, then ${btn(1, 'U')} to bypass the LVX: with DELAY TRAILS on, the echoes ring out.`,
        `Press ${btn(32, 'A')}, which has the gate on, and toggle ${btn(32, 'F')}: the repeats ring through the gated scene, because the LVX is after the ACS1.`,
      ],
    },
    save: {
      master: 'The pedal holds the presets; prEDITOR (USB-C) is the librarian and the backup. The recipes on /gear/lvx/presets are the written plan.',
      steps: [
        'Hold C3 → SAVE AS (name, number, favourite, heart) → hold C3 again. Quick save into the same slot: hold the lit footswitch.',
        `BUILD buttons: ${buildKeys('lvx')}.`,
        'After a session: prEDITOR RECEIVE ALL → SAVE TO LIBRARY → export the .json.',
      ],
      backup: 'prEDITOR RECEIVE ALL + SAVE TO LIBRARY, exported as .json. Never SEND ALL: it overwrites every slot on the pedal.',
    },
    pitfalls: [
      'PC 0 is BYPASS, not a preset: the plan never sends it and bypasses with CC14 = 0.',
      'MIDI OUT must stay on THRU: on "MIDI Out" the NightSky, RC-505, KeyStep and Volcas lose the MC8 and its clock.',
      'Looper audio is lost at power-off; the RC-505 stays the main looper.',
      `On the pedal the hold modifier needs the preset switch held 500 ms; shorter toggles the preset on/off. From the MC8: ${btn(3, 'Q')} or ${btn(29, 'R')}.`,
      'Unverified until it arrives: that slots 82–96 are blank on a new unit, that CC4 works with no pedal in the EXP jack, and that one CC118 or looper press (127, no release) is one action.',
    ],
    mastery: ['Recall ping-pong, tremolo and auto-pan from bank 29 and say how each moves the sound.', 'Save a tweak into its slot and back up with prEDITOR.', 'Explain why its echoes survive a gated scene.'],
    links: [
      { href: '/gear/lvx/presets', label: 'Slot map + recipes' },
      { href: '/gear/lvx/presets#globals', label: 'Globals' },
      { href: '/gear/lvx', label: 'Gear page' },
      { href: '/mc8#bank-29', label: 'Bank 29 STEREO' },
    ],
    waiting: 'lvx',
  },
  {
    id: 'nightsky',
    gear: ['nightsky', 'ampero-press-25k'],
    title: 'Strymon NightSky',
    short: 'Reverb, freeze, morph',
    role: [
      'The space: a reverb synth, last in the guitar chain. It sits on the synth desk beside the RC-505 (patch bay → NightSky → RC-505 INST 1), so its knobs are at hand. Five onboard presets: room, lead plate, shimmer, huge pad, dark.',
      'It comes after the ACS1 gate and the LVX, so the gate never cuts its tails or freezes. FREEZE, MORPH and the sequencer are on bank 3; the sequencer follows the MC8 clock. The Hotone 25K on MC8 Omniport 4 morphs it by MIDI (CC100).',
    ],
    controls: [
      { name: 'MIX / DRY', what: 'Reverb level and dry level.' },
      { name: 'DECAY', what: 'Length.' },
      { name: 'SIZE/PITCH, LOW CUT, HIGH CUT, SHIMMER', what: 'Space size, tone and shimmer amount (the heel/toe table uses these names).' },
      { name: 'PRESET 1–8', what: 'Onboard presets; press again for 9–16.' },
      { name: 'FAVORITE', what: 'Preset vs the live knobs; hold to save.' },
      { name: 'INFINITE, ON', what: 'Endless sustain; on/off.' },
    ],
    practice: {
      minutes: 15,
      steps: [
        `Press ${btn(1, 'F')}, play a chord, press ${btn(1, 'P')}: the chord freezes. Play over it, then press ${btn(1, 'P')} again.`,
        `Turn DECAY and MIX on the pedal, then press ${btn(1, 'F')}: the stored sound returns.`,
        `Play a chord and press ${btn(1, 'N')} to switch the reverb off: the tail should ring out (Persist). If it cuts, Persist is off.`,
        `Press ${btn(32, 'A')}, which has the gate on, strum a chord and press ${btn(32, 'I')}: the frozen chord holds, because the NightSky is after the gate. Mute the strings: the gate still cleans up the guitar. Press ${btn(32, 'I')} again to release.`,
        `When the Hotone arrives: on ${btn(1, 'F')} rock it heel to toe and hear the pad change. If nothing moves, MIDI expression (CC60) is off in that preset.`,
      ],
    },
    save: {
      master: truth('nightsky'),
      steps: [
        'Hold FAVORITE until it flashes blue, release, press FAVORITE again: saved to the current preset.',
        `The BUILD buttons, ${buildKeys('nightsky')}, also set MIDI expression and clock-follow so they save with the preset.`,
        'Heel/toe: see the expression setup on the gear page.',
      ],
      backup: 'No backup tool exists. Write the knob positions and heel/toe settings on the NightSky gear page.',
    },
    pitfalls: [
      'Persist must be on (a global setting), or every scene change cuts the tail.',
      'INST/LINE switch: the ACS1 → LVX output is hotter than a guitar. If the input clips in the heavy scenes, switch to LINE.',
      'Loading a preset stops the sequencer.',
      'FAVORITE lit = the preset; unlit = the live knobs.',
    ],
    mastery: ['Freeze, play over it, and release.', 'Explain why a freeze survives a gated scene but a Tensor hold does not.', 'Save a tweak into a preset.'],
    links: [
      { href: '/gear/nightsky#exp-setup', label: 'Heel/toe setup' },
      { href: '/gear/nightsky#used-pedal', label: 'Globals' },
      { href: '/setup#nightsky-midi', label: 'MIDI setup' },
    ],
  },
  {
    id: 'rc505',
    gear: ['rc505', 'echomaster'],
    title: 'Boss RC-505mkII',
    short: 'Looper and mixer (full guide)',
    role: [
      'The end of the chain and the mixer: guitar on INST 1, the Volcas on INST 2, vocals on MIC 1 through the Echo Master. Five loop tracks.',
      'It follows the MC8 clock. Bank 2 drives it, and each song bank loads its memory.',
    ],
    controls: [
      { name: 'Track REC/PLAY, STOP, sliders', what: 'Per track: record → play → overdub; stop (hold 2 s = clear); volume.' },
      { name: 'ALL START/STOP, UNDO/REDO', what: 'Every track at once; undo the last pass.' },
      { name: 'INPUT FX / TRACK FX', what: 'Effects on what comes in vs on a track.' },
      { name: 'Knobs 1–4, MENU, LOOP, EXIT, ENTER', what: 'Screens and values; EXIT + ENTER = WRITE.' },
    ],
    presetNote: 'The ASSIGN template (stored per memory) maps the MC8 CCs to RC-505 actions:',
    practice: {
      minutes: 15,
      steps: [
        'Follow the first exercise in the looping guide: one loop by hand, one by foot from bank 2.',
        `Press ${btn(2, 'A')} at the start of a bar, play two bars of CRUNCH, press ${btn(2, 'A')} again on the next downbeat.`,
        `Overdub a second part, undo it with ${btn(2, 'G')}, clear with ${btn(2, 'I')} (it clears the current track: the one you just recorded).`,
      ],
    },
    save: {
      master: truth('rc505'),
      steps: ['EXIT + ENTER → WRITE → choose the memory → ENTER.', 'Copy the ASSIGN template from memory 01 into empty memories only.'],
      backup: 'MENU → USB → STORAGE, copy the ROLAND folder into exports/rc505/.',
    },
    pitfalls: ['Loops are lost on a memory change or power-off without WRITE.', 'ASSIGNs are per memory: bank 2 does nothing in a memory without the template.'],
    mastery: ['Record, overdub, undo and clear from bank 2.', 'Save a memory and back up the ROLAND folder.'],
    links: [
      { href: '/learn/looper', label: 'Looping guide' },
      { href: '/setup#rc505-assign', label: 'ASSIGN template' },
      { href: '/mc8#rc505', label: 'MC8 → RC-505' },
    ],
  },
  {
    id: 'expression',
    gear: ['ex-p', 'ex-p-2', 'ampero-press-25k'],
    title: 'Expression pedals',
    short: 'Three pedals, three jobs',
    overviewTable: 'ov-exp',
    role: [
      'EX-P #1 → MC8 Omniport 3 (its job changes per bank). EX-P #2 → Pitch Fork+ EXP (bends). Hotone 25K → MC8 Omniport 4, sent to the desk NightSky as CC100 (heel/toe per NightSky preset; in bank 3 it also moves the Tensor blend, POG3 and LVX).',
    ],
    controls: [
      { name: 'EX-P polarity switch', what: '“M-Audio” (wiper on tip), as the MC8 needs.' },
      { name: 'EX-P range knob', what: 'Fully counter-clockwise, so the whole sweep is used.' },
      { name: 'MC8 calibration', what: 'Menu → expression → calibrate heel and toe.' },
    ],
    practice: {
      minutes: 10,
      steps: [
        `In bank 1, press ${btn(1, 'A')}, play a chord and swell in with EX-P #1 from heel.`,
        `In bank 2, rock EX-P #1 during a loop: it sets the current track level.`,
        'In bank 3, rock it on a Tensor hold: the morph.',
        `In bank 29, press ${btn(29, 'A')} and rock it: LVX CC4 (each preset’s EXP assignments).`,
        `With Pitch Fork+ slot 14 on, rock EX-P #2.`,
      ],
    },
    save: {
      master: 'The MC8 expression settings are part of the plan; the Pitch Fork+ and NightSky store their expression setup per preset.',
      steps: ['MC8: change the plan, re-download the bank, restore.', 'Calibration is stored in the MC8 (both Omniports).', 'NightSky heel/toe and MIDI expression (CC60) save with the preset.'],
      backup: 'Covered by the MC8 All Banks backup.',
    },
    pitfalls: [
      'In the swell banks heel = silence (ACS1 volume 0). Park the pedal toe-down before you play.',
      'The swell tops out at 105, not 127, so toe is the preset level, not louder.',
      'If a sweep runs backwards, swap min and max in the MC8 rather than flipping the polarity switch.',
    ],
    mastery: ['Name the job of EX-P #1 in banks 1, 2 and 3.', 'Calibrate it.'],
    links: [
      { href: '/setup#expression', label: 'Setup steps' },
      { href: '/gear/ex-p', label: 'EX-P' },
      { href: '/gear/nightsky#exp-setup', label: 'NightSky heel/toe' },
    ],
  },
  {
    id: 'synth',
    gear: ['keystep37', 'volca-keys', 'volca-bass', 'volca-drum', 'midi-thru5', 'volca-mix'],
    title: 'KeyStep and Volcas',
    short: 'Synth desk on the MC8 clock',
    role: [
      'The KeyStep 37 plays the Volca Keys, Bass and Drum, all following the MC8 clock. Their audio goes into RC-505 INST 2 so you can loop them.',
      'The synth pages already cover the sounds and sequencing in depth; this lesson only connects them to the board.',
    ],
    controls: [
      { name: `${btn(36, 'C')} / ${btn(36, 'D')}`, what: 'MIDI Start / Stop for the KeyStep and Volcas.' },
      { name: btn(1, 'H'), what: 'Tap the tempo; long press = MIDI Start.' },
      { name: `${btn(30, 'C')}, ${btn(30, 'D')}, ${btn(30, 'E')}`, what: 'Set the clock to 90 BPM, start, stop.' },
    ],
    practice: {
      minutes: 15,
      steps: [
        'Do the walkthrough on the synth rig page first.',
        `Tap a tempo on ${btn(1, 'H')}, then press ${btn(36, 'C')}: the Volcas start together. ${btn(36, 'D')} stops them.`,
        'Loop a bar of Volca Drum on RC-505 track 3 (looping guide, worked example).',
      ],
    },
    save: {
      master: `${truth('keystep37')} Volcas: ${truth('volca-bass')}`,
      steps: ['KeyStep: save templates in MIDI Control Center.', 'Volcas: note patches in My patches.'],
      backup: 'KeyStep: exports/keystep/. Volcas: written recipes only.',
    },
    pitfalls: ['If the Volcas ignore Start, check the KeyStep re-sends the clock (its Thru is off on purpose).'],
    mastery: ['Start and stop the Volcas from the MC8 in time.'],
    links: [
      { href: '/learn/synth/rig#walkthrough', label: 'Synth rig walkthrough' },
      { href: '/learn/synth#start', label: 'Synth basics' },
      { href: '/learn/synth/rig#looping', label: 'Looping the synths' },
    ],
  },
];

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);

/** Which lesson a gear page links to. */
export function lessonForGear(gearId: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === gearId) ?? LESSONS.find((l) => l.gear.includes(gearId));
}

/** Chain order for the device lessons (as the brief lists them), then the extras. */
export const CHAIN_LESSONS = ['tuner', 'pitch-fork-plus', 'hm300', 'ridge', 'moho', 'elipse', 'pog3', 'tensor', 'acs1', 'lvx', 'nightsky', 'rc505'];
export const EXTRA_LESSONS = ['mc8', 'expression', 'synth'];

// ───────────────────────────── Order and pacing ─────────────────────────────

export const PACING = [
  'One lesson per session of 15–20 minutes, two or three sessions a week. That is about a month for the whole board.',
  'Tick the mastery box only when you can do every item without this page. If a lesson is not sticking, repeat it next session before moving on.',
  'Every few sessions, play ten minutes through HOME and one genre bank without stopping to tweak: that is where it all comes together.',
];

/** Recommended order: not chain order. */
export const LEARNING_ORDER: { session: number; lessons: string[]; why: string }[] = [
  { session: 1, lessons: ['mc8', 'tuner'], why: 'Get around the controller and know the board is in tune before judging any sound.' },
  { session: 2, lessons: ['acs1'], why: 'Everything is heard through the amp, and its gate explains half the surprises later.' },
  { session: 3, lessons: ['ridge'], why: 'The most-used pedal, and the clearest example of “recall, tweak, re-press to undo”.' },
  { session: 4, lessons: ['moho'], why: 'Same save routine as the Ridge, so you can focus on the sound.' },
  { session: 5, lessons: ['hm300'], why: 'Only once it arrives; skip until then.' },
  { session: 6, lessons: ['elipse'], why: 'Short lesson: two factory presets.' },
  { session: 7, lessons: ['nightsky'], why: 'After the amp lesson, so it is clear why the gate never cuts its tails.' },
  { session: 8, lessons: ['tensor'], why: 'Bank 3 controls both the Tensor and the NightSky, so learn them back to back.' },
  { session: 9, lessons: ['lvx'], why: 'Only once it arrives. After the Tensor: bank 3 holds its hold and half-speed buttons too, and bank 29 is all LVX.' },
  { session: 10, lessons: ['pog3'], why: 'The first pitch pedal, recalled by MIDI.' },
  { session: 11, lessons: ['pitch-fork-plus'], why: 'Right after the POG3, so the “which pitch pedal” rule clicks.' },
  { session: 12, lessons: ['expression'], why: 'Pulls the per-bank expression jobs together once every target is familiar.' },
  { session: 13, lessons: ['rc505'], why: 'Then work through the looping guide over several sessions.' },
  { session: 14, lessons: ['synth'], why: 'Last: the synth pages go deeper than this course.' },
];
