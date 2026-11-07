/**
 * Device setup checklist (/setup): everything after the MC8's own configuration,
 * in the order it has to happen. Channels, BUILD keys, preset numbers and the
 * RC-505 ASSIGN table are read from the plan so the list cannot drift from it;
 * tests/setup.test.ts checks ids, links and channels.
 *
 * Ticks are stored in the browser (localStorage), keyed by step id: renaming an
 * id un-ticks that step.
 */
import { editorFor } from './editors.ts';
import { gearById } from './gear.ts';
import { rigPresets } from './kernom.ts';
import { BANKS, RC505_ASSIGNS, chOf, nameOf } from './mc8.ts';
import { BUILD_BANKS, BUILD_TARGETS } from './mc8-build.ts';
import { LED_LABEL, NS_FIRMWARE, NS_GLOBALS, NS_GLOBALS_STEPS, NS_RESET, NS_VERIFY } from './nightsky.ts';
import { ACS1_PRESETS, ELIPSE, GATE, PITCH_FORK } from './pedal-presets.ts';
import { pfRecipeAt } from './pitchfork.ts';
import { POG3_NEW } from './pog3.ts';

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

/** "37 A–K": the BUILD buttons for these pedals (they sit together on one bank). */
function keys(...devices: string[]): string {
  const ts = BUILD_TARGETS.filter((t) => devices.includes(t.device));
  const [a, b] = [ts[0], ts[ts.length - 1]];
  if (a.bank !== b.bank) throw new Error(`BUILD buttons for ${devices.join(', ')} span banks ${a.bank} and ${b.bank}`);
  return a.key === b.key ? `${a.bank} ${a.key}` : `${a.bank} ${a.key}–${b.key}`;
}
const targets = (device: string, status?: string) => BUILD_TARGETS.filter((t) => t.device === device && (!status || t.status === status));
const keyList = (ts: { bank: number; key: string }[]) =>
  ts.length === 1 ? `${ts[0].bank} ${ts[0].key}` : `${ts[0].bank} ${ts[0].key}–${ts[ts.length - 1].key}`;

const preset = (bank: number, key: string) => BANKS.find((b) => b.n === bank)!.presets.find((p) => p.key === key)!;
const presetName = (bank: number, key: string) => preset(bank, key).name;

const NS_LEARN = { bank: 30, key: 'G' };
const pf = (n: number) => `${n} ${pfRecipeAt(n)!.name}`;
const acsNew = ACS1_PRESETS.filter((p) => p.status === 'new').map((p) => p.pc);
const kernomFiles = rigPresets();
const pog3New = targets('pog3', 'new');
const pog3Old = targets('pog3', 'existing');
const nsTargets = targets('nightsky');

/** Banks whose EX-P #1 (Omniport 3) preset drives this device. */
const expBanks = (device: string) =>
  BANKS.filter((b) => b.exp?.some((e) => e.port === 'Omniport 3' && e.targets.some((t) => t.device === device))).map((b) => b.n);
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
      'Work down the list. On the 5-pin chain the POG3, NightSky and RC-505 each pass the MC8\u2019s MIDI on to the next device only once their Thru is set, so set them in this order. On Omniport 1 the Ridge, Moho and Elipse pass it on to the ACS1 the same way (Thru is their default).',
    links: [{ href: '/mc8#channels', label: 'Channel map' }, { href: '/chain#midi', label: 'MIDI diagram' }],
    steps: [
      {
        id: 'mc8-plan-v8',
        title: 'MC8 on plan v8',
        gear: ['mc8'],
        items: [
          'Back up All Banks (Controller Backup) and import it under MC8 → History.',
          '/mc8 → Download for MC8: upload that backup → Build → restore the file it gives you. Your controller settings stay as they are; only the plan banks change.',
          `Check bank ${NS_LEARN.bank} shows ${presetName(NS_LEARN.bank, NS_LEARN.key)} on ${NS_LEARN.key}: the NightSky step needs it.`,
        ],
        links: [{ href: '/mc8#download', label: 'Download for MC8' }],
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
          'No MIDI clock on the Tensor: nothing to set.',
          'Firmware: serial 075309 takes 1.2.5 (1.2.7 is only for S/N 158000+). Update only if it shows something older.',
        ],
        links: [
          { href: editorFor('tensor')!.url!, label: 'Tensor web editor ↗' },
          { href: '/editors#ed-tensor', label: 'Editor notes' },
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
        title: `RC-505mkII · ch ${ch('rc505')}`,
        gear: ['rc505'],
        channel: chStep('rc505'),
        items: [
          {
            title: 'MENU → MIDI:',
            items: [
              `RX CH CTL ${ch('rc505')} · TX CH = RX CTL · RX CH RHYTHM 10 (the default)`,
              'SYNC CLOCK MIDI · SYNC OUT OFF · SYNC START OFF · PC OUT OFF',
              'THRU MIDI IN → MIDI OUT · THRU USB IN OFF',
            ],
          },
          {
            title: 'MENU → INPUT:',
            items: [
              'INST 1 NS 0 (loops keep the NightSky and Tensor tails)',
              'INST2 GAIN LINE · STEREO LINK INST2 on · INST 2 NS 0',
              'MIC 1 phantom OFF (the Echo Master needs none)',
            ],
          },
          'MENU → ASSIGN 1–16 in one memory, as in the table: SW ON, SOURCE MODE MOMENT, ACT LO 64 / HI 127.',
          'WRITE ([EXIT] + [ENTER]), then copy the template to every memory a song bank recalls (the MC8 sends PC = memory − 1).',
        ],
        table: {
          head: ['ASSIGN', 'Source', 'Target'],
          rows: RC505_ASSIGNS.map((a) => [String(a.n), `CC${a.n}`, a.target]),
        },
        links: [{ href: '/mc8#rc505', label: 'ASSIGN template on /mc8' }],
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
              `Output Channel ${ch('keystep37')} (Volca Keys; Shift + Stop to switch to ${ch('volca-bass')} or ${ch('volca-drum')})`,
              'Input Channel 16 · Keyboard Play Channel Auto · MIDI Thru Off',
            ],
          },
          {
            title: 'Encoder → Sync:',
            items: ['Clock Receive Auto', 'Clock Send On · Transport Send On · Transport Receive On'],
          },
          `Each pattern: Send Program Change Off (on ch ${ch('volca-drum')} a PC changes the Volca Drum program).`,
          'Laptop USB → KeyStep (moved from the strip), MIDI Control Center → save the device settings (.keystep_ds) to exports/keystep/.',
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
          'IN ← KeyStep MIDI OUT. THRU 1 → Volca Keys, THRU 2 → Volca Bass, THRU 3 → Volca Drum.',
        ],
      },
      {
        id: 'pitch-fork-aux',
        title: 'Pitch Fork+',
        gear: ['pitch-fork-plus'],
        items: ['No MIDI, no channel (ch 9 stays free).', 'AUX mode on ALL: anything else moves voices off MAIN, the only output wired.'],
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
        title: 'Ampero Press 25K → NightSky EXP',
        gear: ['ampero-press-25k', 'nightsky'],
        items: [
          'EXP OUT → NightSky EXP jack with a TRS cable.',
          `Per preset, onboard 1–${nsTargets.length}: load it → hold PRESET 1 + 8 for 1 s (all eight flash green) → rock to heel, set the heel knobs → rock to toe, set the toe knobs → press the lit PRESET.`,
          'Save each one: hold FAVORITE until it flashes blue, release, press FAVORITE again.',
          'If the pedal is here before the NightSky presets step below, do both in the same save.',
        ],
        links: [{ href: '/gear/nightsky#exp-setup', label: 'Heel/toe per preset' }],
      },
    ],
  },
  {
    id: 'presets',
    title: 'Presets to build',
    intro: `On the MC8: bank 30 SETUP page 2, O = bank ${BUILD_BANKS[0].n} ${BUILD_BANKS[0].name}, P = bank ${BUILD_BANKS[1].n} ${BUILD_BANKS[1].name}. Each button loads one slot with the rest of the board as it is played. Targets and per-button steps are on Build presets (its ticks are separate from these).`,
    links: [{ href: '/mc8/build', label: 'Build presets' }],
    steps: [
      {
        id: 'build-acs1',
        title: `ACS1 · ${keys('acs1')}`,
        gear: ['acs1'],
        items: [
          `${keyList(targets('acs1', 'existing'))}: re-save PC 0 CLEAN and PC 1 DRIVEN with the gate at 0.`,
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
          ...pog3Old.map((t) => `${t.bank} ${t.key}: check preset ${t.slot} ${t.name}.`),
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
          `Bank 1 page 2 (B+C): ${['I', 'J', 'K', 'L', 'M', 'N'].map((k) => `${k} ${presetName(1, k)}`).join(', ')}. Each toggles only its own pedal.`,
        ],
      },
      {
        id: 'test-scenes',
        title: 'Scenes',
        gear: ['mc8'],
        items: [
          'Step through bank 1 A–G and Q–T, then banks 31–35 A–D.',
          `After a heavy scene (e.g. 31 A), the ACS1 Gate menu reads ${GATE.display}.`,
        ],
      },
      {
        id: 'test-clock',
        title: 'Clock',
        gear: ['mc8', 'nightsky', 'keystep37', 'rc505'],
        items: [
          `Start the clock: bank 30 C ${presetName(30, 'C')}, or tap bank 1 H.`,
          `The NightSky sequencer (bank 3 H ${presetName(3, 'H')}), the KeyStep and the RC-505 follow the tempo.`,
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
        id: 'test-volcas',
        title: 'Volcas',
        gear: ['keystep37', 'volca-keys', 'volca-bass', 'volca-drum'],
        items: [`Bank 36 C ${presetName(36, 'C')} starts the KeyStep and all three Volcas; D ${presetName(36, 'D')} stops them.`],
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
        items: ['Bank 2: A–E record tracks 1–5, F all play, G undo, I–M clear, N stop the current track, O rhythm.'],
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
  'RC-505 clock: its manual says clock "is output at all times", which contradicts SYNC OUT OFF. Check the KeyStep follows the MC8 tempo, not the RC-505.',
  'Bank 1 H long press sends MIDI Start, but with SYNC START OFF the RC-505 rhythm ignores it: start the rhythm with bank 2 O. Plan v8 fixed the label.',
  `ACS1 gate scale (CC${GATE.cc} = ${GATE.on} for ${GATE.display} assumes a 0.0–10.0 screen) and CC30 bypass polarity are inferred.`,
  'Tensor PC numbering (0- or 1-based), the Kernom CC28 on/off values and the Volca Drum single-channel note numbers are unconfirmed.',
];

export const SETUP_STEPS: SetupStep[] = SETUP_SECTIONS.flatMap((s) => s.steps);

/** Names of the gear a step is waiting for (status "incoming" in gear.ts). */
export const waitingFor = (step: SetupStep): string[] =>
  (step.gear ?? []).filter((id) => gearById(id)?.status === 'incoming').map((id) => gearById(id)!.name);
