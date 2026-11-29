/**
 * Device setup checklist (/setup): everything after the MC8's own configuration,
 * in the order it has to happen. Channels, BUILD keys, preset numbers and the
 * RC-505 ASSIGN table are read from the plan so the list cannot drift from it;
 * tests/setup.test.ts checks ids, links and channels.
 *
 * Ticks are stored on the server (rig_checks, list "setup"), keyed by step id.
 * Ids are permanent: change a title freely, but never rename an id without
 * adding old → new to CHECK_ALIASES in src/lib/checks.ts, or that step
 * un-ticks (tests/checks.test.ts enforces it).
 */
import { editorFor } from './editors.ts';
import { gearById } from './gear.ts';
import { rigPresets } from './kernom.ts';
import { LVX, LVX_GLOBALS, LVX_SLOTS } from './lvx.ts';
import { BANKS, PLAN_VERSION, RC505_ASSIGNS, RC505_MEMORY_ASSIGNS, RC505_SEL, chOf, nameOf, onPress } from './mc8.ts';
import { BUILD_BANKS, BUILD_TARGETS } from './mc8-build.ts';
import { MONITOR_FEED, MONITOR_ROOM } from './monitors.ts';
import { LED_LABEL, NS_FIRMWARE, NS_GLOBALS, NS_GLOBALS_STEPS, NS_RESET, NS_VERIFY } from './nightsky.ts';
import { ACS1_PRESETS, ELIPSE, GATE, PITCH_FORK } from './pedal-presets.ts';
import { pfRecipeAt } from './pitchfork.ts';
import { POG3_NEW } from './pog3.ts';
import { MC8_PAGE_UP, bankButtonText, buttonShort, keyRangeShort, keyShort, keySwitch, keyWhere } from '../lib/mc8-keys.ts';

export interface SetupLink {
  href: string;
  label: string;
}

/** A line of the step, or a heading with its own sub-list. */
export type SetupItem = string | { title: string; items: string[] };

export interface SetupStep {
  id: string;
  title: string;
  /** Gear the step needs (gear.ts ids). Any of them still "incoming" = "when it arrives". */
  gear?: string[];
  /** MIDI channel the step sets on that device; must match the channel plan. */
  channel?: { device: string; ch: number };
  items: SetupItem[];
  table?: { head: string[]; rows: string[][] };
  links?: SetupLink[];
}

export interface SetupSection {
  id: string;
  title: string;
  intro?: string;
  links?: SetupLink[];
  steps: SetupStep[];
}

const ch = (device: string) => chOf(device)!;
const chStep = (device: string) => ({ device, ch: ch(device) });

/** "bank 37, p1 A to p2 C": the BUILD buttons for these pedals (they sit together on one bank). */
function keys(...devices: string[]): string {
  const ts = BUILD_TARGETS.filter((t) => devices.includes(t.device));
  const [a, b] = [ts[0], ts[ts.length - 1]];
  if (a.bank !== b.bank) throw new Error(`BUILD buttons for ${devices.join(', ')} span banks ${a.bank} and ${b.bank}`);
  return `bank ${a.bank}, ${a.key === b.key ? keyShort(a.key) : keyRangeShort(a.key, b.key)}`;
}
const targets = (device: string, status?: string) => BUILD_TARGETS.filter((t) => t.device === device && (!status || t.status === status));
const keyList = (ts: { bank: number; key: string }[]) =>
  `Bank ${ts[0].bank}, ${ts.length === 1 ? keyShort(ts[0].key) : keyRangeShort(ts[0].key, ts[ts.length - 1].key)}`;

const preset = (bank: number, key: string) => BANKS.find((b) => b.n === bank)!.presets.find((p) => p.key === key)!;
const presetName = (bank: number, key: string) => preset(bank, key).name;
/** "bank 30, page 1, switch C (CLK 90)": a plan button as the site writes it. */
const button = (bank: number, key: string) => bankButtonText(bank, key, presetName(bank, key));
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

const NS_LEARN = { bank: 30, key: 'G' };
const pf = (n: number) => `${n} ${pfRecipeAt(n)!.name}`;
const acsNew = ACS1_PRESETS.filter((p) => p.status === 'new').map((p) => p.pc);
const kernomFiles = rigPresets();
const pog3New = targets('pog3', 'new');
const pog3Old = targets('pog3', 'existing');
const nsTargets = targets('nightsky');
const lvxFirst = LVX_SLOTS[0].slot;
const lvxLast = LVX_SLOTS[LVX_SLOTS.length - 1].slot;
const LVX_MIDI_GLOBALS = ['MIDI CHANNEL', 'MIDI OUT', 'MIDI CLOCK', 'TEMPO SELECT'];

/** Banks whose EX-P #1 (Omniport 3) preset drives this device. */
const expBanks = (device: string) =>
  BANKS.filter((b) => b.exp?.some((e) => e.port === 'Omniport 3' && e.targets.some((t) => t.device === device))).map((b) => b.n);
/** "bank 2 p1 A · bank 36 p1 E": the MC8 buttons (and EX-P presets) that send this RC-505 CC. */
const rcButtons = (n: number) =>
  BANKS.flatMap((b) => [
    ...b.presets.filter((p) => p.msgs.some((m) => onPress(m) && m.type === 'CC' && m.device === 'rc505' && m.n === n)).map((p) => buttonShort(p.key, undefined, b.n)),
    ...(b.exp ?? []).filter((e) => e.targets.some((t) => t.device === 'rc505' && t.cc === n)).map((e) => `bank ${b.n} ${e.pedal}`),
  ]).join(' · ');
const bankList = (ns: (number | string)[]) => {
  const out: string[] = [];
  for (let i = 0; i < ns.length; i++) {
    let j = i;
    while (j + 1 < ns.length && Number(ns[j + 1]) === Number(ns[j]) + 1) j++;
    out.push(j > i + 1 ? `${ns[i]}–${ns[j]}` : j === i + 1 ? `${ns[i]}, ${ns[j]}` : String(ns[i]));
    i = j;
  }
  return out.join(', ');
};

export const SETUP_SECTIONS: SetupSection[] = [
  {
    id: 'midi',
    title: 'MIDI setup, in chain order',
    intro:
      'Work down the list. On the 5-pin chain the POG3, LVX, NightSky and RC-505 each pass the MC8\u2019s MIDI on to the next device only once their Thru is set, so set them in this order. On Omniport 1 the Ridge, Moho and Elipse pass it on to the ACS1 the same way (Thru is their default).',
    links: [{ href: '/mc8#channels', label: 'Channel map' }, { href: '/chain#midi', label: 'MIDI diagram' }],
    steps: [
      {
        // The id keys the tick box and stays as it was written (plan v8 at the time); the title follows the current plan.
        id: 'mc8-plan-v8',
        title: `MC8 on plan ${PLAN_VERSION}`,
        gear: ['mc8'],
        items: [
          'Back up All Banks (Controller Backup) and import it under MC8 → History.',
          '/mc8 → Download for MC8: upload that backup → Build → restore the file it gives you. Your controller settings stay as they are; only the plan banks change.',
          `Check bank ${NS_LEARN.bank} shows ${presetName(NS_LEARN.bank, NS_LEARN.key)} on ${keyWhere(NS_LEARN.key)}: the NightSky step needs it.`,
        ],
        links: [
          { href: '/mc8#download', label: 'Download for MC8' },
          { href: '/mc8/v13', label: `Load plan ${PLAN_VERSION} step by step` },
        ],
      },
      {
        id: 'ridge-midi',
        title: `Ridge · ch ${ch('ridge')}`,
        gear: ['ridge'],
        channel: chStep('ridge'),
        items: [
          'It ships on ch 1: only Thru needs checking.',
          'Unplug the DC. Hold PRESET while plugging it back in (both LEDs blink blue), release.',
          'DRIVE in zone 1 (ch 1). VOLUME green = Thru (red = Out, and the Moho, Elipse and ACS1 would get nothing).',
          'Hold both footswitches to confirm.',
        ],
      },
      {
        id: 'moho-midi',
        title: `Moho · ch ${ch('moho')}`,
        gear: ['moho'],
        channel: chStep('moho'),
        items: [
          'Unplug the DC. Hold PRESET while plugging it back in (LEDs blink blue).',
          `FUZZ to zone ${ch('moho')} (ch ${ch('moho')}). VOLUME green = Thru.`,
          'Hold both footswitches to confirm.',
        ],
      },
      {
        id: 'elipse-midi',
        title: `Elipse · ch ${ch('elipse')}`,
        gear: ['elipse'],
        channel: chStep('elipse'),
        items: [
          'Unplug the DC. Hold PRESET while plugging it back in (LEDs blink blue).',
          `SWIRL to zone ${ch('elipse')} (ch ${ch('elipse')}). SPEED green = Thru: not red (Out), or the ACS1 gets no MIDI.`,
          'Hold both footswitches to confirm.',
          'Leave the clock in tap mode (the default; it is the other power-up menu, under ON/OFF).',
        ],
      },
      {
        id: 'pog3-midi',
        title: `POG3 · ch ${ch('pog3')}`,
        gear: ['pog3'],
        channel: chStep('pog3'),
        items: [
          'Back up first: laptop USB → POG3 USB-C, EHXport → save the presets to exports/pog3/.',
          {
            title: 'NavCoder up → Global Settings → MIDI:',
            items: [
              `MIDI Channel ${ch('pog3')} (ships OMNI: it would answer every pedal\u2019s PCs)`,
              'MIDI Thru ON (ships Off: the NightSky, RC-505 and KeyStep get nothing without it)',
              'MIDI Keyboard Off (the default)',
            ],
          },
        ],
        links: [{ href: '/editors#ed-pog3', label: 'EHXport' }],
      },
      {
        id: 'tensor-midi',
        title: `Tensor · ch ${ch('tensor')}`,
        gear: ['tensor'],
        channel: chStep('tensor'),
        items: [
          'Board powered first, then laptop USB → Tensor mini-USB.',
          'Open the Red Panda Tensor web editor in Chrome 153+ or Firefox 144+.',
          `Config tab: Ctrl Port = MIDI In (TRS) → Save (LED blinks green). MIDI channel ${ch('tensor')} → Save. It ships on 1; unsaved changes are lost at power-off.`,
          'Config tab: Input/Output Configuration = Mono In / Stereo Out, Bypass Mode = Auto → Save. A used unit may arrive on a stereo-input mode, which drops the right side with the mono feed.',
          'No MIDI clock on the Tensor: nothing to set.',
          'Firmware: serial 075309 takes 1.2.5 (1.2.7 is only for S/N 158000+). Update only if it shows something older.',
        ],
        links: [
          { href: editorFor('tensor')!.url!, label: 'Tensor web editor ↗' },
          { href: '/editors#ed-tensor', label: 'Editor notes' },
        ],
      },
      {
        id: 'lvx-backup',
        title: 'LVX · 1. Back up in prEDITOR (on laptop via USB-C)',
        gear: ['lvx'],
        items: [
          'Where: ON YOUR LAPTOP in Meris prEDITOR v4 (USB-C cable to the LVX rear USB-C jack, with the pedal powered from XP5 output 2 first).',
          'Before connecting prEDITOR, check two things on the LVX pedal (see next step for how to open GLOBALS): MIDI CHANNEL = 9 (match this channel in prEDITOR), and MIDI OUT = MIDI Out while syncing with prEDITOR (prEDITOR cannot sync if MIDI OUT is on Thru, and will try to force MIDI Out).',
          'Open prEDITOR, choose LVX, and confirm it shows the pedal connected as Live Device.',
          'Before changing anything: click RECEIVE ALL (pulls all 99 presets + favourites), then SAVE TO LIBRARY as "LVX factory <date>" and export the .json backup.',
          'Never press SEND ALL: it overwrites every preset on the pedal. When finished in prEDITOR, unplug USB-C and do the next two steps ON THE PEDAL ITSELF (especially flipping MIDI OUT back to THRU!).',
        ],
        links: [
          { href: 'https://meris.us/product/preditor-editor-librarian/', label: 'prEDITOR ↗' },
          { href: '/editors#ed-lvx', label: 'Editor notes' },
        ],
      },
      {
        id: 'lvx-midi',
        title: `LVX · 2. MIDI & Thru in GLOBALS (on the pedal) · ch ${ch('lvx')}`,
        gear: ['lvx'],
        channel: chStep('lvx'),
        items: [
          'Where: ON THE LVX PEDAL ITSELF (do this AFTER closing prEDITOR so MIDI OUT stays on THRU!).',
          'Which knobs are C1, C2, C3: C1 = small knob under the LEFT of the screen · C2 = small knob under the RIGHT of the screen · C3 = push-knob to the RIGHT of the screen.',
          'Step 1 — Enter Edit level: From the home Preset Page (big preset number 1–99), SHORT-PRESS (click) C3 once. (Do not hold C3 — holding opens SAVE AS; turning C3 without clicking first just scrolls presets 1–99!)',
          'Step 2 — Scroll to GLOBALS: Now turn C3 either COUNTER-CLOCKWISE (left) 2–3 clicks past TACTILE and SYSTEM INFO (the shortcut) OR CLOCKWISE (right) past all effect categories until the screen says GLOBALS (solid gold bubble in Graphic View).',
          `Step 3 — Change values: In factory Graphic View, turn C1 (under screen, left) to select a setting and turn C2 (under screen, right) to change its value. Set MIDI CHANNEL = ${ch('lvx')}, MIDI OUT = THRU (critical so NightSky, RC-505 & KeyStep downstream hear the MC8!), MIDI CLOCK = LISTEN, and TEMPO SELECT = Preset.`,
          'Step 4 — Exit: Short-press (click) C3 once to return to the Preset Page. Globals apply immediately (no Save As needed). Note: anytime you reconnect prEDITOR later, flip MIDI OUT back to THRU on the pedal when you unplug!',
        ],
        table: {
          head: ['Global', 'Set to', 'Why'],
          rows: LVX_GLOBALS.filter((g) => LVX_MIDI_GLOBALS.includes(g.setting)).map((g) => [g.setting, g.target, g.why]),
        },
        links: [
          { href: '/gear/lvx/presets#globals', label: 'LVX knobs & globals' },
          { href: '/gear/lvx', label: 'LVX MIDI' },
        ],
      },
      {
        id: 'lvx-globals',
        title: 'LVX · 3. Audio & view globals (on the pedal, same GLOBALS menu)',
        gear: ['lvx'],
        items: [
          'Where: ON THE LVX PEDAL ITSELF, in the exact same GLOBALS menu (click C3 from Preset Page → turn C3 left 2–3 clicks to GLOBALS).',
          'Tip — switch to TEXT VIEW first: In GLOBALS, turn C1 to EDIT PAGE and turn C2 from GRAPHIC VIEW to TEXT VIEW. Once in TEXT VIEW, turning C3 steps cleanly through GLOBALS pages (6 items per screen) and the 6 knobs around the screen adjust the 6 boxes directly!',
          'INPUT LEVEL = Instrument (switch to Line/Synth if it clips — the rear LINE/SYNTH LED lights; it sits after the ACS1, which is hotter than a guitar).',
          'RELAY BYPASS = Buffered (relay is mono-only; stereo L/R in & out from ACS1 → MOD 2 B/C requires buffered).',
          'DELAY TRAILS = On (echoes ring out on CC14 = 0) · SPILLOVER = Off · KILL DRY = Off · NOISE GATE = Off (0). Click C3 once when done to return to the Preset Page.',
        ],
        table: {
          head: ['Global', 'Set to', 'Why'],
          rows: LVX_GLOBALS.filter((g) => !LVX_MIDI_GLOBALS.includes(g.setting)).map((g) => [g.setting, g.target, g.why]),
        },
      },
      {
        id: 'nightsky-desk',
        title: 'NightSky · move to the synth desk',
        gear: ['lvx', 'nightsky', 'rockboard-mod2'],
        items: [
          'The LVX takes its board spot; the NightSky goes on the desk next to the RC-505.',
          'Audio: patch bay MOD 2 B/C (LVX L/R) → 3 m leads → NightSky LEFT IN + RIGHT IN. LEFT OUT + RIGHT OUT → 2 short TS → RC-505 INST 1 L/R.',
          'INPUT switch (rear): INST. LINE if it clips: the ACS1 and LVX feed it hotter than a guitar.',
          'Power: its own Strymon 9 V adapter (9 V center-negative, 660 mA, owned) on One Beat strip B AC 2 on the desk. Never a higher-voltage supply.',
          'MIDI: patch bay MIDI 1 → 3 m DIN → NightSky MIDI IN; NightSky MIDI OUT → short DIN → RC-505 MIDI IN. PRESET 6 red (Through, next steps), or the RC-505 and KeyStep get nothing.',
          'EXP jack: empty. The Hotone is on MC8 Omniport 4 (Expression pedals below).',
        ],
      },
      {
        id: 'nightsky-used',
        title: 'NightSky · used unit: firmware + factory reset (optional)',
        gear: ['nightsky'],
        items: [
          { title: 'Firmware (optional):', items: NS_FIRMWARE },
          { title: 'Factory reset (recommended: clears the last owner\u2019s globals; presets come back as Strymon\u2019s):', items: NS_RESET },
        ],
        links: [{ href: '/gear/nightsky#used-reset', label: 'What a reset clears' }],
      },
      {
        id: 'nightsky-midi',
        title: `NightSky · ch ${ch('nightsky')}`,
        gear: ['nightsky'],
        channel: chStep('nightsky'),
        items: [
          ...NS_GLOBALS_STEPS,
          `Not a BUILD button for the learn: those send an ACS1 PC on ch ${ch('acs1')} first, and the NightSky would learn ${ch('acs1')}.`,
        ],
        table: {
          head: ['Press / turn', 'Setting', 'Set to'],
          rows: NS_GLOBALS.map((g) => [
            `${g.control.replace(/^(Press|Turn) /, '')} → ${g.shows.replace(' footswitch LED', ' LED')}`,
            g.setting,
            `${LED_LABEL[g.target]}: ${g.options.find((o) => o.led === g.target)!.means}`,
          ]),
        },
        links: [{ href: '/gear/nightsky#used-pedal', label: 'All NightSky globals + colours' }],
      },
      {
        id: 'acs1-midi',
        title: `ACS1 MkII · ch ${ch('acs1')}`,
        gear: ['acs1'],
        channel: chStep('acs1'),
        items: [
          `Press Middle + Right encoders (Global Preferences) → MIDI → Chnl ${ch('acs1')} → Middle + Right again to exit.`,
          `Nothing else global: every scene sends the gate (CC${GATE.cc}) itself.`,
        ],
      },
      {
        id: 'rc505-midi',
        title: `RC-505mkII A · MIDI · ch ${ch('rc505')}`,
        gear: ['rc505'],
        channel: chStep('rc505'),
        items: [
          'Firmware (optional): hold [MENU] while switching [POWER] on; the screen shows the version, then switch off. These steps follow Boss\u2019s Parameter Guide for Ver 1.3 and later; the current version is 1.50. Below 1.40, update from boss.info first (1.40 made MIDI sync more stable).',
          'How the MENU works: press [MENU]. Each screen shows up to four names, one above each knob [1]–[4]: press the knob under a name to open it, turn it to change the value above it (press and turn for big steps). ◀ ▶ next to the screen turn the page; [EXIT] goes back one screen. These are system settings: they apply to every memory and need no WRITE.',
          {
            title: `[MENU] → ◀ ▶ to the page that shows MIDI → press the knob under MIDI. Page through with ◀ ▶:`,
            items: [
              `RX CH CTL: 1 → ${ch('rc505')}. The channel the MC8 talks to it on (PCs pick memories, CCs drive the ASSIGNs).`,
              'RX CH RHYTHM 10, RX CH VOICE 1, TX CH RX CTL: leave as is (factory). Nothing sends it notes, and it transmits nothing.',
              'SYNC CLOCK: AUTO → MIDI. Tempo follows the MC8 clock on MIDI IN, never the laptop on USB.',
              'SYNC OUT: ON → OFF. Otherwise it sends its own clock to the KeyStep on top of the MC8\u2019s.',
              `SYNC START: ALL → OFF. Otherwise every MIDI Start from the MC8 (a long press on ${button(1, 'H')}, or ${button(36, 'C')}) starts all loops and the rhythm.`,
              'PC OUT: ON → OFF. Otherwise every memory change sends a PC down the chain.',
              'THRU MIDI IN: OFF → MIDI OUT. Passes the MC8\u2019s MIDI on to the KeyStep; at OFF the KeyStep gets nothing.',
              'THRU USB IN: OFF. Leave as is (factory).',
            ],
          },
          '[EXIT] until the play screen.',
        ],
      },
      {
        id: 'rc505-inputs',
        title: 'RC-505mkII B · inputs + auto off',
        gear: ['rc505'],
        items: [
          {
            title: '[MENU] → press the knob under INPUT → press the knob under SETUP:',
            items: [
              'PHANTOM MIC1: OFF. Leave as is (factory). The Echo Master on MIC 1 needs no power, and +48 V would go into its output. The play screen shows a phantom icon when it is on.',
              'INST1 GAIN: INST. Leave as is (factory) for the desk NightSky (fed by the board). Switch to LINE only if the INST 1 meter peaks on the mixer screen ([ENTER] on the play screen) with the loudest preset.',
              'INST2 GAIN: INST → LINE. The Korg Volca Mix is line level and would distort at INST. Back to INST for a bass plugged straight in (/bass).',
              'STEREO LINK INST1 and INST2: ON, MIC: OFF. Leave as is (factory). ON = L and R share one setting, so each pair shows as one input (INST1, INST2) on the screens below.',
              'PREFERENCE MIC / INST1 / INST2: SYSTEM. Leave as is (factory). The input settings stay the same in every memory.',
            ],
          },
          {
            title: '[EXIT] → press the knob under DYNAMICS:',
            items: [
              'INST 1 NS: 40 → 0. This is the noise suppressor while loop recording; there is no on/off switch, 0 is off. At 40 it chops the NightSky and Tensor tails off recorded loops; the ACS1 gate already cleans up the hiss in the gated scenes.',
              'INST 2 NS: 40 → 0. Same for synth pad tails and drum decays.',
              'MIC1 COMP OFF, MIC1 NS 40: leave as is (factory) for the vocal.',
            ],
          },
          {
            title: '[EXIT] [EXIT] → ◀ ▶ to the page that shows SETUP (the top-level one, not INPUT → SETUP) → press the knob under it:',
            items: [
              'AUTO OFF: 20MIN → OFF. Firmware 1.50 made 20 minutes the default; it would switch off during a break and lose unsaved loops. On older firmware it reads OFF/ON (ON = 10 hours): set OFF.',
            ],
          },
          `[EXIT] until the play screen. Power off and on once: [MENU] → MIDI should still show RX CH CTL ${ch('rc505')}.`,
        ],
      },
      {
        id: 'rc505-assign',
        title: 'RC-505mkII C · ASSIGN template in memory 01',
        gear: ['rc505'],
        items: [
          'Unlike the MENU settings above, ASSIGN is stored in the memory. Since plan v12 memory 01 arrives with the template as files (01 MC8 TEMPLATE, copied in storage mode on /mc8/v12), so there is nothing to enter: go straight to E. The by-hand steps below are for a memory that does not have it.',
          {
            title: 'Which memories hold which ASSIGN map, as the files on the unit have them:',
            items: RC505_MEMORY_ASSIGNS.map((m) => `${m.memories}: ${m.assigns}`),
          },
          'By hand: play screen, turn knob [1] to memory 01. It must be empty (every TRACK button unlit). If 01 holds a recording you want to keep, use the next empty memory instead and use that number in D and E.',
          '[MENU] → ◀ ▶ to the page that shows ASSIGN → press the knob under ASSIGN → pick ASSIGN1.',
          {
            title: 'On each ASSIGN, page through with ◀ ▶ and set:',
            items: [
              'SW: OFF → ON. Off = the slot does nothing.',
              'SOURCE: the MIDI CC# from the table (ASSIGN1 = MIDI CC#01). The CC number the MC8 button sends.',
              'SOURCE MODE: MOMENT. The MC8 sends 127 on press and 0 on release; MOMENT acts once per press (Roland\u2019s own MIDI example uses it).',
              'SOURCE ACT. LO 0, SOURCE ACT. HI 127: the full CC range, as Boss recommends. It matters on ASSIGN16: with LO 64 the heel half of the EX-P would do nothing.',
              'TARGET: from the table, as it reads on the screen.',
              'TARGET MIN / MAX: leave as shown, except ASSIGN8 and ASSIGN16 (see the table).',
            ],
          },
          '[EXIT] once, pick the next ASSIGN, repeat to ASSIGN16. Do not change memory before step D: unwritten ASSIGNs are lost.',
        ],
        table: {
          head: ['ASSIGN', 'SOURCE', 'TARGET', 'MC8 button'],
          rows: RC505_ASSIGNS.map((a) => [String(a.n), a.source, a.range ? `${a.target}; ${a.range}` : a.target, rcButtons(a.n)]),
        },
        links: [{ href: '/mc8#rc505', label: 'ASSIGN template on /mc8' }, { href: '/mc8#bank-2', label: 'Bank 2 LOOPER' }],
      },
      {
        id: 'rc505-write',
        title: 'RC-505mkII D · WRITE memory 01',
        gear: ['rc505'],
        items: [
          'Only after building the template by hand in C. The MC8 TEMPLATE files need no WRITE.',
          '[EXIT] until the play screen.',
          'Press [EXIT] and [ENTER] together: the WRITE screen opens.',
          'Press knob [1] (WRITE). The destination shows 01: leave it.',
          'Press [ENTER]. Do not power off while it shows EXECUTING...',
          'Check: knob [1] to 02 and back to 01, then [MENU] → ASSIGN → ASSIGN1 still reads SW ON. Without WRITE, a memory change or power-off loses everything you set in C.',
        ],
      },
      {
        id: 'rc505-copy',
        title: 'RC-505mkII E · copy to the song memories',
        gear: ['rc505'],
        items: [
          'The mk2 has no separate memory copy: you copy by writing memory 01 to another number. With 01 loaded and unchanged: [EXIT] + [ENTER] → knob [1] (WRITE) → turn the knobs to the destination number → [ENTER]. Then check which memory the play screen shows and turn knob [1] back to 01 before the next copy.',
          'The copy takes everything in 01 (ASSIGNs, tempo, rhythm, FX, name), so keep 01 plain.',
          'Only onto an empty memory: one with a recording refuses with NOT EMPTY. Copy before you record into a song memory (CLEAR would erase the recording).',
          `Which memories: none yet. Banks ${BANKS.filter((b) => b.onEnter?.some((m) => m.device === 'rc505' && m.type === 'PC')).map((b) => b.n).join(', ')} send the song\u2019s RC-505 memory on enter (PC = memory − 1), but no song bank is filled in and no song on /songs has a memory set. Banks 2 and 36 send no PC: they work in whatever memory is loaded, so loop in 01 outside a song.`,
          'For each new song: pick its memory (suggested: the MC8 bank number, so bank 5 = memory 05 = PC 4), write 01 into it, then put that PC in the bank\u2019s On Bank Enter and the memory on the song\u2019s page.',
        ],
        links: [{ href: '/songs', label: 'Songs' }],
      },
      {
        id: 'kali-cleanbox',
        title: 'Room monitors · CleanBox → Mackie Mix5 → Kalis',
        gear: ['rc505', 'cleanbox', 'mackie-mix5', 'kali-lp8'],
        items: [
          MONITOR_FEED.lede,
          { title: 'Speakers on the shelf:', items: MONITOR_ROOM.shelf },
          { title: 'Boundary EQ (a starting point):', items: MONITOR_ROOM.eq },
          { title: 'Hookup:', items: MONITOR_FEED.hookup },
          { title: 'Set the level:', items: MONITOR_FEED.level },
          { title: 'Cable routing:', items: MONITOR_FEED.routing },
          'If a speaker hums, follow the steps at /gear/kali-lp8#monitor-hum. Never lift a mains ground pin.',
          'With other players in the room, or a vocal mic near the right speaker: read "Other players" and the feedback note on the Kali page first.',
        ],
        links: [
          { href: '/hookup', label: 'Full room hookup map' },
          { href: '/gear/mackie-mix5', label: 'Mackie Mix5' },
          { href: '/gear/kali-lp8#monitor-room', label: 'Shelf, EQ and balance' },
          { href: '/gear/kali-lp8#monitor-players', label: 'Other players and the vocal mic' },
          { href: '/gear/kali-lp8#monitor-feed', label: 'Hookup, level and hum' },
          { href: '/gear/cleanbox', label: 'ART CleanBox' },
        ],
      },
      {
        id: 'keystep-midi',
        title: `KeyStep 37 mk2 · out ch ${ch('keystep37')}`,
        gear: ['keystep37'],
        channel: chStep('keystep37'),
        items: [
          {
            title: 'Encoder → MIDI:',
            items: [
              `Output Channel ${ch('keystep37')} (Volca Keys; Shift + Stop to switch to ${ch('volca-bass')}, ${ch('volca-drum')}, or 14 for Kinotone Ghosts)`,
              'Input Channel 16 · Keyboard Play Channel Auto · MIDI Thru Off',
            ],
          },
          {
            title: 'Encoder → Sync:',
            items: ['Clock Receive Auto', 'Clock Send On · Transport Send On · Transport Receive On'],
          },
          `Each pattern: Send Program Change Off (on ch ${ch('volca-drum')} a PC changes the Volca Drum program).`,
          'Laptop USB → KeyStep (moved from strip B), MIDI Control Center → save the device settings (.keystep_ds) to exports/keystep/.',
        ],
        links: [{ href: '/editors#ed-keystep37', label: 'MIDI Control Center' }],
      },
      {
        id: 'volca-drum-fw',
        title: 'Volca Drum firmware 1.14',
        gear: ['volca-drum'],
        items: [
          'With EDIT/STEP lit, SELECT becomes PARAM: if it offers QPI, it is on 1.14. Done.',
          'If not, run Korg\u2019s System Updater 1.14 before setting the channel: play the file from the laptop\u2019s headphone out into the Volca with a stereo mini-jack cable, as Korg\u2019s PDF says. Never through speakers or headphones.',
        ],
        links: [{ href: '/editors#ed-volca-drum', label: 'Updater notes' }],
      },
      {
        id: 'volca-keys-midi',
        title: `Volca Keys · ch ${ch('volca-keys')}`,
        gear: ['volca-keys'],
        channel: chStep('volca-keys'),
        items: [`Hold MEMORY while powering on → key ${ch('volca-keys')}.`],
      },
      {
        id: 'volca-bass-midi',
        title: `Volca Bass · ch ${ch('volca-bass')}`,
        gear: ['volca-bass'],
        channel: chStep('volca-bass'),
        items: [`Hold MEMORY while powering on → step ${ch('volca-bass')} (its LED lights; it restarts on that channel).`],
      },
      {
        id: 'volca-drum-midi',
        title: `Volca Drum · ch ${ch('volca-drum')}`,
        gear: ['volca-drum'],
        channel: chStep('volca-drum'),
        items: [
          `Hold REC while powering on → step ${ch('volca-drum')}: single-channel mode, all six parts on ${ch('volca-drum')}.`,
          'Tapping the lit step instead would return it to split mode (parts on ch 1–6, the pedals\u2019 channels).',
        ],
      },
      {
        id: 'volca-globals',
        title: 'Each Volca: clock and notes',
        gear: ['volca-keys', 'volca-bass', 'volca-drum'],
        items: [
          'Hold FUNC while powering on.',
          '6 (MIDI Clock Src Auto) and 7 (MIDI RX ShortMessage On) lit: keys on the Keys, steps on the Bass and Drum.',
          'REC saves and restarts. Do all three.',
          'No sync cables between them: the MIDI clock from the Thru5 does it, and clock plus Sync In confuses them.',
        ],
      },
      {
        id: 'thru5',
        title: 'CME Thru5 WC',
        gear: ['midi-thru5'],
        items: [
          'Nothing to set. It needs USB power: its LED shows it is on.',
          'IN ← KeyStep MIDI OUT. THRU 1 → Volca Keys, THRU 2 → Volca Bass, THRU 3 → Volca Drum, THRU 4 → Kinotone Ghosts (5-pin DIN → 1/4" TRS Type A).',
        ],
      },
      {
        id: 'ghosts-desk',
        title: 'Kinotone Ghosts · synth desk + visitor playbook',
        gear: ['ghosts'],
        items: [
          'Power: dedicated 9 V center-negative adapter (≥ 220 mA) on Strip B AC 6 — never the center-positive Volca or Alesis bricks.',
          'Boot 1 (Mixing / Level): hold TOUCH while powering on → tap LAYER to Option 2 (middle MIC green = Mono In / Stereo Out, Instrument Level) → tap TOUCH.',
          'Boot 2 (Bypass): hold BYPASS while powering on → tap LAYER to Option 3 (right LAYER = Buffered Bypass with Trails) → tap TOUCH.',
          'Boot 3 (MIDI ch 14): unplug CV/EXP, hold BYPASS + TOUCH while powering on → tap LAYER to white LED group, middle MIC LED (ch 14) → tap TOUCH.',
          'Home wiring: Volca Mix SEND OUT → 1/4" TS into Ghosts IN; Ghosts OUT (1/4" TRS stereo) → 3.5 mm TRS stereo into Volca Mix AUX IN; Thru5 THRU 4 → Ghosts MIDI.',
        ],
        links: [{ href: '/gear/ghosts/play', label: 'Table & visitor playbook' }],
      },
      {
        id: 'pitch-fork-aux',
        title: 'Pitch Fork+',
        gear: ['pitch-fork-plus'],
        items: [`No MIDI, no channel (ch ${ch('lvx')} is the LVX).`, 'AUX mode on ALL: anything else moves voices off MAIN, the only output wired.'],
      },
      {
        id: 'hm300',
        title: 'HM300',
        gear: ['hm300'],
        items: [
          'No MIDI, no presets. Power it from the 9 V supply (plugging into IN switches it on).',
          'Start with every knob at max, then back LOW and MID off; LOW around 1–2 o\u2019clock with the C-7 in drop A.',
        ],
        links: [{ href: '/gear/hm300', label: 'HM300 settings' }],
      },
      {
        id: 'lost-found-midi',
        title: `Lost + Found (one-week trial) · ch ${ch('lost-found')}`,
        gear: ['lost-found', 'mc8'],
        channel: chStep('lost-found'),
        items: [
          'Trial only, from 2026-11-16: skip it when the pedal is not on the board. Hookup, power and the first checks are on /gear/lost-found/trial.',
          `First: MC8 on plan ${PLAN_VERSION} (/mc8/v13), Omniport 4 = MIDI Out – Ring Active (set by hand in the editor, then restart the MC8), and the Hotone\u2019s TRS cable moved from the Hotone to the pedal\u2019s MIDI jack.`,
          `It ships on ch 2, the Moho\u2019s. Put the MC8 on bank 30, page 3 and touch no other switch. Unplug the pedal\u2019s power, hold both of its footswitches, plug the power back in, let go of them.`,
          `Press ${button(30, 'W')} once. It sends only PC 0 on ch ${ch('lost-found')}; PC 0 is Live, so no stored preset is recalled.`,
          `Check: ${button(45, 'A')}, then ${button(45, 'B')}: the right LED on the pedal should light. If nothing happens, see the trial page (Ring Active is unverified with this pedal).`,
        ],
        links: [
          { href: '/gear/lost-found/trial', label: 'Trial page' },
          { href: '/mc8/v13', label: `Load plan ${PLAN_VERSION}` },
        ],
      },
    ],
  },
  {
    id: 'expression',
    title: 'Expression pedals',
    links: [{ href: '/expression', label: 'Expression plan' }],
    steps: [
      {
        id: 'exp-1',
        title: 'EX-P #1 → MC8 Omniport 3',
        gear: ['ex-p', 'mc8'],
        items: [
          'Bottom switch on M-Audio (wiper on tip). Side range knob fully counter-clockwise.',
          'MC8: E+H → Edit Expression Preset → Calibrate → Voltage Divider → heel → Next → toe → Next.',
          'Expression Sensitivity High; Medium if the values jitter.',
        ],
      },
      {
        id: 'exp-2',
        title: 'EX-P #2 → Pitch Fork+ EXP',
        gear: ['ex-p-2', 'pitch-fork-plus'],
        items: [
          'Bottom switch on M-Audio, range knob fully counter-clockwise.',
          'Plug the hardwired cable straight into the Pitch Fork+ EXP jack. Nothing to calibrate.',
          `Only Pitch Fork+ preset ${pf(PITCH_FORK.bend)} uses it (heel = unison, toe = +1 octave).`,
        ],
      },
      {
        id: 'exp-ampero',
        title: 'Ampero Press 25K → MC8 Omniport 4',
        gear: ['ampero-press-25k', 'mc8', 'nightsky'],
        items: [
          'EXP OUT → MC8 Omniport 4 with a TRS cable (Omniport 4 is already Expression in the Nov 8 backup).',
          'MC8 Controller Settings → calibrate Omniport 4 (Voltage Divider): heel → Next → toe → Next. Sensitivity High; Medium if the values jitter (25k is above the MC8\u2019s ideal 10k).',
          `Every bank\u2019s expression slot 4 sends CC100 0–127 to the NightSky on ch ${ch('nightsky')} over DIN. The NightSky preset needs MIDI expression (CC60) on: bank enter sends CC60 = 127, and the BUILD step saves it into onboard 1–${nsTargets.length}.`,
          `Per preset, onboard 1–${nsTargets.length}: load it → hold PRESET 1 + 8 for 1 s (all eight flash green) → rock to heel, set the heel knobs → rock to toe, set the toe knobs → press the lit PRESET.`,
          'Save each one: hold FAVORITE until it flashes blue, release, press FAVORITE again.',
          'If the pedal is here before the NightSky presets step below, do both in the same save.',
          'Test the sweep: MIDI is 128 steps, so a slow morph may step audibly. Fallback: a long TRS from the Hotone straight to the desk NightSky EXP jack (EXP mode stays Expression).',
          'During the Lost + Found trial (from 2026-11-16) the Hotone is unplugged and Omniport 4 carries MIDI to that pedal. Putting it back is on /gear/lost-found/trial#after: Omniport 4 = Expression, restart, plug the Hotone in, calibrate again.',
        ],
        links: [{ href: '/gear/nightsky#exp-setup', label: 'Heel/toe per preset' }],
      },
    ],
  },
  {
    id: 'presets',
    title: 'Presets to build',
    intro: `On the MC8: bank 30 SETUP page 2, O = bank ${BUILD_BANKS[0].n} ${BUILD_BANKS[0].name}, P = bank ${BUILD_BANKS[1].n} ${BUILD_BANKS[1].name}, U = bank ${BUILD_BANKS[2].n} ${BUILD_BANKS[2].name}. Each button loads one slot with the rest of the board as it is played. Targets and per-button steps are on Build presets (its ticks are separate from these).`,
    links: [{ href: '/mc8/build', label: 'Build presets' }],
    steps: [
      {
        id: 'build-acs1',
        title: `ACS1 · ${keys('acs1')}`,
        gear: ['acs1'],
        items: [
          `${keyList(targets('acs1', 'existing'))}: re-save PC 0 CLEAN and PC 1 DRIVEN with the gate at ${GATE.display}.`,
          `Create PC ${acsNew.join(', ')} (amp settings on /genres).`,
          'Save: hold Bypass + Boost until the preset LED blinks.',
        ],
        links: [{ href: `/mc8/build#bank-${BUILD_BANKS[0].n}`, label: `Bank ${BUILD_BANKS[0].n}` }, { href: '/genres#presets', label: 'ACS1 settings' }],
      },
      {
        id: 'build-kernom',
        title: `Kernom · ${keys('ridge', 'moho', 'elipse')} (Preset Studio)`,
        gear: ['ridge', 'moho'],
        items: [
          'Slot-100 test first: it shows whether the app counts slots from 0 or 1.',
          `My Presets → Rig Plan, send: ${kernomFiles.filter((r) => r.kind === 'new').map((r) => `${nameOf(r.pedal)} ${r.title.replace(/^(RIG \d+).*/, '$1')} → PC ${r.pc}`).join(', ')}.`,
          `The "(plan)" files (${kernomFiles.filter((r) => r.kind === 'plan-version').map((r) => `${nameOf(r.pedal)} ${r.title.replace(/ \(plan\)$/, '')}`).join(', ')}) are slots already saved by hand: copy the pedal\u2019s sound into the file first, or the send replaces it.`,
          `Elipse ${Object.values(ELIPSE).join(' and ')} are factory presets: nothing to send.`,
          'Then run npm run kernom:export and commit.',
        ],
        links: [{ href: '/mc8/build#preset-studio', label: 'Preset Studio steps' }],
      },
      {
        id: 'build-pog3',
        title: `POG3 · ${keys('pog3')}`,
        gear: ['pog3'],
        items: [
          ...pog3Old.map((t) => `${cap(bankButtonText(t.bank, t.key, t.button))}: check preset ${t.slot} ${t.name}.`),
          `${keyList(pog3New)}: create presets ${pog3New[0].slot}–${pog3New[pog3New.length - 1].slot} (${POG3_NEW[0]}–${POG3_NEW[POG3_NEW.length - 1]} on POG3 settings, the rest on /genres).`,
          'Save: hold the NavCoder about 1 s → Save (Save As → the number if you built it in LIVE).',
          'Back up with EHXport to exports/pog3/.',
        ],
        links: [{ href: '/gear/pog3/settings', label: 'POG3 settings' }, { href: '/genres#presets', label: 'Presets to store' }],
      },
      {
        id: 'build-tensor',
        title: `Tensor · ${keys('tensor')}`,
        gear: ['tensor'],
        items: [
          `Check ${targets('tensor').map((t) => `preset ${t.slot + 1} ${t.name}`).join(' and ')}.`,
          'If you tweak: hold HOLD + ON for several seconds, then press the button again (its PC saves the slot).',
        ],
      },
      {
        id: 'build-lvx',
        title: `LVX · ${keys('lvx')}`,
        gear: ['lvx'],
        items: [
          `Slot map: presets ${lvxFirst}–${lvxLast}, past the 81 factory presets, so no factory sound is overwritten. Recipes and starting points: /gear/lvx/presets.`,
          `Each button sends PC n + CC14 = 127 (preset ${LVX.home} = PC ${LVX.home}; PC 0 is BYPASS and is never sent).`,
          `prEDITOR: import the preset files into the library, drag a preset (or the factory one the slot map names) onto its slot ${lvxFirst}–${lvxLast} in the Live Device column and choose REPLACE.`,
          'Or on the pedal: dial the recipe in TEXT VIEW, then hold C3 → SAVE AS (name, number) → hold C3 again. Quick save: hold the lit footswitch.',
          'Patchstorage presets: only ones that download without a login. Never create an account.',
          'Never SEND ALL. Afterwards RECEIVE ALL → SAVE TO LIBRARY "LVX rig <date>" → export the .json.',
        ],
        links: [{ href: '/gear/lvx/presets', label: 'LVX slot map + recipes' }, { href: `/mc8/build#bank-${BUILD_BANKS[2].n}`, label: `Bank ${BUILD_BANKS[2].n}` }],
      },
      {
        id: 'build-nightsky',
        title: `NightSky · ${keys('nightsky')}`,
        gear: ['nightsky'],
        items: [
          `Press each button (onboard 1–${nsTargets.length}) and re-save it: the button turns MIDI expression (CC60) and clock follow (CC63) on, so the save stores them, plus heel/toe if set.`,
          'Save: hold FAVORITE until it flashes blue, release, press FAVORITE again.',
        ],
      },
      {
        id: 'build-pitch-fork',
        title: 'Pitch Fork+ (by hand, no button)',
        gear: ['pitch-fork-plus'],
        items: [
          `Presets ${Object.values(PITCH_FORK).map(pf).join(', ')}.`,
          ...gearById('pitch-fork-plus')!.quick!.save!.slice(0, 2).reverse(),
        ],
        links: [{ href: '/gear/pitch-fork-plus/settings', label: 'Recipes + full save steps' }],
      },
    ],
  },
  {
    id: 'test',
    title: 'Test pass',
    steps: [
      {
        id: 'test-stomps',
        title: 'Stomp toggles',
        gear: ['mc8'],
        items: [
          `Bank 1, page 2 (press ${MC8_PAGE_UP} together): ${['I', 'J', 'K', 'L', 'M', 'N'].map((k) => `switch ${keySwitch(k)} (${presetName(1, k)})`).join(', ')}. Each toggles only its own pedal.`,
        ],
      },
      {
        id: 'test-scenes',
        title: 'Scenes',
        gear: ['mc8'],
        items: [
          'Step through bank 1 (page 1, switches A–G, then page 3, switches A–D), then banks 31–35 (page 1, switches A–D).',
          `After ${button(1, 'A')} the ACS1 Gate menu reads ${GATE.display}; after a heavy scene such as ${button(31, 'A')} it reads ${GATE.heavyDisplay}; after ${button(1, 'F')}, 0.`,
        ],
      },
      {
        id: 'test-clock',
        title: 'Clock',
        gear: ['mc8', 'nightsky', 'keystep37', 'rc505'],
        items: [
          `Start the clock: ${button(30, 'C')}, or tap ${button(1, 'H')}.`,
          `The NightSky sequencer on ${button(3, 'H')}, the KeyStep and the RC-505 follow the tempo.`,
        ],
      },
      {
        id: 'test-nightsky',
        title: 'NightSky globals',
        gear: ['mc8', 'nightsky'],
        items: NS_VERIFY.filter((s) => !s.startsWith('Expression')),
        links: [{ href: '/gear/nightsky#used-verify', label: 'NightSky checks' }],
      },
      {
        id: 'test-lvx',
        title: 'LVX · bank 29 STEREO',
        gear: ['mc8', 'lvx'],
        items: [
          `${cap(button(29, 'A'))}: LVX preset ${LVX.pingPong} loads and engages (PC ${LVX.pingPong} + CC14 = 127); echoes on both sides at the RC-505. Page 1, switches B–E and page 2, switches A–E the same for their presets.`,
          `${cap(button(29, 'F'))} toggles CC14: 0 = bypass (the echoes ring out with DELAY TRAILS on), 127 = engage.`,
          `Clock: with ${button(30, 'C')} running, the repeats of ${button(29, 'A')} sit on the tempo.`,
          `Thru: the NightSky, RC-505 and KeyStep still react to the MC8 with the LVX in the chain. If not, MIDI OUT is not THRU.`,
          `EX-P #1 in bank ${bankList(expBanks('lvx'))} sends LVX CC4 (each preset\u2019s EXP assignments); the LVX EXP jack stays empty.`,
        ],
        links: [{ href: '/mc8#bank-29', label: 'Bank 29 STEREO' }],
      },
      {
        id: 'test-volcas',
        title: 'Volcas',
        gear: ['keystep37', 'volca-keys', 'volca-bass', 'volca-drum'],
        items: [`${cap(button(36, 'C'))} starts the KeyStep and all three Volcas; ${button(36, 'D')} stops them.`],
      },
      {
        id: 'test-expression',
        title: 'Expression',
        gear: ['ex-p'],
        items: [
          `EX-P #1: banks ${bankList(expBanks('acs1'))} = ACS1 volume; bank ${bankList(expBanks('rc505'))} = RC-505 track level; bank ${bankList(expBanks('tensor'))} = Tensor morph.`,
        ],
      },
      {
        id: 'test-rc505',
        title: 'RC-505',
        gear: ['rc505'],
        items: [
          'In memory 01 MC8 TEMPLATE, bank 2: page 1, switches A–E record tracks 1–5, F is all play, G is undo, H taps the MC8 tempo; page 2, switches A–F act on the current track (clear, play/stop, mark, back to the mark, reverse, FX while held), G is the rhythm; page 3, switches A–E pick track 1–5, F latches the FX. EX-P = current track level (toe = normal). The quick checks are on /mc8/v12.',
          `Once a song memory has the copy: enter that song bank, then ${button(2, 'A')} still records track 1.`,
        ],
      },
      {
        id: 'final-backup',
        title: 'Final All Banks backup',
        gear: ['mc8'],
        items: ['Controller Backup → All Banks. Import it under MC8 → History and save the file to exports/mc8/backups/ (overwrite the old one).'],
        links: [{ href: '/mc8/history', label: 'MC8 history' }],
      },
    ],
  },
];

export const STILL_TO_VERIFY: string[] = [
  'Preset Studio through the MC8 is untested. The fallback is a CME U2MIDI Pro (/editors#fallback).',
  'RC-505 clock: the 2021 owner\u2019s manual says clock "is output at all times", but the Ver 1.3+ Parameter Guide has SYNC OUT. Check the KeyStep follows the MC8 tempo, not the RC-505.',
  'RC-505 screens: the menu and parameter names come from Boss\u2019s manuals (Parameter Guide Ver 1.3+, current firmware 1.50), which do not say which page or knob each value sits on. If a screen differs, look for the same name with ◀ ▶.',
  `RC-505 current track: ${button(2, 'G')}, page 2, switches A–F and the EX-P act on the current track. Tested 2026-11-15: recording a track from bank 2 makes it the current track. The manual\u2019s way to see it (the current track\u2019s stop button blinks green after [EXIT] on the play screen) did not work on firmware 1.50: nothing blinked. How the play screen marks the current track is still open (/gear/rc505/calibration#cal-notes).`,
  `RC-505 track picks: ${button(2, 'Q')} to page 3, switch E send CC 8 = ${RC505_SEL.join(', ')}. 127 (track 1) and 0 (track 5) were tested; the values in between were calculated. The first check on /mc8/v12 confirms them.`,
  `A long press on ${button(1, 'H')} sends MIDI Start, but with SYNC START OFF the RC-505 rhythm ignores it: start the rhythm with ${button(2, 'O')}. Plan v8 fixed the label.`,
  `ACS1 gate scale (CC${GATE.cc} = ${GATE.on} for ${GATE.display} and ${GATE.heavy} for ${GATE.heavyDisplay} assume a 0.0–10.0 screen) and CC30 bypass polarity are inferred.`,
  'Tensor PC numbering (0- or 1-based), the Kernom CC28 on/off values and the Volca Drum single-channel note numbers are unconfirmed.',
  'Desk NightSky: the Hotone sweep over MIDI (128 steps) is untested; the fallback is a long TRS to the NightSky EXP jack.',
  'Lost + Found trial: nothing about the pedal is confirmed on this unit yet (Ring Active on Omniport 4, which CC is which footswitch, whether a CC recipe overrides the panel, how the holds behave). The list and the checks are on /gear/lost-found/trial#unverified.',
  'Kali monitors on the CleanBox: the exact CleanBox model, the XLR cable lengths, the TS → RCA leads, whether both speakers share one outlet, and the shelf (distance from the wall, open or enclosed) are unconfirmed. The boundary EQ and the right speaker\u2019s extra 2–3 dB are starting points to set by ear, and no hum test has been done with the speakers on outlets across the room (/gear/kali-lp8#monitor-feed).',
];

export const SETUP_STEPS: SetupStep[] = SETUP_SECTIONS.flatMap((s) => s.steps);

/** Names of the gear a step is waiting for (status "incoming" in gear.ts). */
export const waitingFor = (step: SetupStep): string[] =>
  (step.gear ?? []).filter((id) => gearById(id)?.status === 'incoming').map((id) => gearById(id)!.name);
