/**
 * Laptop editing: which app edits, backs up or updates each MIDI device, how it
 * connects, and how the MC8 Pro relays the computer's MIDI to the pedals.
 * Page: /editors. Sources are vendor pages and manuals (retrieved 2026-11-01).
 */
import type { Source } from './gear.ts';
import { chOf } from './mc8.ts';
import { BUILD_TARGETS, type BuildTarget } from './mc8-build.ts';
import { APP_FOLDER, KNOBS, LIBRARY_DIR, NOON, OWN_TAG, RIG_FOLDER, rigPresets } from './kernom.ts';
import type { ThruPort } from '../lib/mc8.ts';
import { bankButtonText, buttonShort } from '../lib/mc8-keys.ts';

/** How the laptop reaches the device: through the MC8 Pro's USB port, its own USB port, or not at all. */
export type Link = 'mc8' | 'usb' | 'none';

export const LINK_LABEL: Record<Link, string> = {
  mc8: 'USB to the MC8, MIDI out an Omniport',
  usb: 'Own USB cable to the laptop',
  none: 'No computer connection',
};

export interface Editor {
  /** Gear id (gear.ts). */
  device: string;
  /** Official app, or 'None'. */
  app: string;
  /** Official download or app page. */
  url?: string;
  platform: string;
  link: Link;
  /** Cable and port, laptop end to device end. */
  connection: string;
  backup: boolean;
  backupHow: string;
  firmware: boolean;
  firmwareHow: string;
  /** Folder under exports/ for backup files (committed to the rig repo). */
  exportsDir?: string;
  /** Where the master copy of the presets lives, and the routine that keeps it that way. */
  truth: string;
  caveats: string[];
  sources: Source[];
}

const SRC = {
  msEditor: { label: 'Morningstar Editor (desktop layout)', url: 'https://editor.morningstar.io/mcgen2' },
  msManual: { label: 'MC8 PRO User Manual (MIDI Thru Settings Matrix, USB Virtual MIDI Ports, Omniports and SysEx)', url: 'https://help.morningstar.io/en/article/mc8-pro-user-manual-1yqqr1r/' },
  msVirtual: { label: 'Morningstar: USB Virtual MIDI Ports (port 1 is the editor\u2019s)', url: 'https://help.morningstar.io/en/article/usb-virtual-midi-ports-1ayaxmo/' },
  msVirtualWin: { label: 'Morningstar helpdesk: on Windows one app per port, so connect the other app on port 2 first', url: 'https://helpdesk.morningstar.io/support/solutions/articles/43000682703-usb-virtual-midi-ports' },
  msInterface: { label: 'Morningstar: using the MC as a MIDI interface for an editor (Meris prEditor)', url: 'https://help.morningstar.io/en/article/using-the-mc-as-an-interface-for-the-meris-lvxmercury-and-preditor-1qwz826/' },
  msThruFaq: { label: 'Morningstar: USB → DIN and Omniport pass-through; Omniports do not send SysEx', url: 'https://manuals.morningstar.io/mc-midi-controller/does-the-mcx-pass-midi-messages-through-from-midi-' },
  msFirmware: { label: 'MC8 PRO firmware page', url: 'https://firmware.morningstar.io/mc8-pro' },
  kps: { label: 'Kernom Preset Studio (free, v1.0.2 beta: Windows x86, macOS)', url: 'https://kernom.com/pages/kernom-preset-studio' },
  kpsForum: { label: 'Morningstar forum: Preset Studio via an MC6 on Windows did nothing for one user; works on Mac; presets are JSON', url: 'https://forum.morningstar.io/t/how-to-send-a-midi-channel-kernom-ridge/6668?page=2' },
  ehxport: { label: 'EHX POG3 page (EHXport downloads for Windows 10/11 and macOS 12.4+)', url: 'https://www.ehx.com/products/pog3/' },
  rpEditors: { label: 'Red Panda web editors (Chrome or Firefox 144+; Chrome 152 broke Web MIDI, fixed in 153)', url: 'https://www.redpandalab.com/editor/' },
  rpTensor: { label: 'Tensor web editor', url: 'https://www.redpandalab.com/content/apps/tensor-editor/index.html' },
  rpDownloads: { label: 'Red Panda downloads (Tensor firmware 1.2.5; 1.2.7 for S/N 158000+)', url: 'https://www.redpandalab.com/downloads' },
  preditor: { label: 'Meris prEDITOR editor/librarian (free, Mac/PC)', url: 'https://meris.us/product/preditor-editor-librarian/' },
  lvxManual: { label: 'Meris LVX manual v1.5.1 (GLOBALS, USB-C MIDI on firmware 1.5+, DIN preferred for lowest noise)', url: 'https://meris.us/wp-content/uploads/2026/07/LVX_v1.5.1.pdf' },
  nixie: { label: 'Strymon Nixie 2 support (supported pedals list: no NightSky)', url: 'https://www.strymon.net/support/nixie-2/' },
  strymonUpdate: { label: 'Strymon Update 2 (Windows 11 / macOS; NightSky over its USB-mini)', url: 'https://www.strymon.net/support/strymon-update-2/' },
  nightskyFw: { label: 'NightSky firmware release notes (v1.07 is current)', url: 'https://www.strymon.net/faq/nightsky-firmware-revision-release-notes/' },
  walrusIo: { label: 'walrusaudio.io (firmware + IR Manager, Chrome-based browser, free account)', url: 'https://walrusaudio.io' },
  walrusHelp: { label: 'walrusaudio.io troubleshooting (Windows DFU driver for firmware updates)', url: 'https://www.walrusaudio.com/pages/walrusaudio-io-troubleshooting' },
  walrusFaq: { label: 'Walrus: ACS1 FAQ (IR format 24-bit 48 kHz mono WAV, data cable)', url: 'https://www.walrusaudio.com/blogs/news/the-acs1-you-a-quick-guide-to-mastering-your-amp-cab-sim' },
  bossDl: { label: 'BOSS RC-505mkII updates & drivers (System Program 1.50, BOSS TONE STUDIO for RC 1.5.0)', url: 'https://www.boss.info/global/support/by_product/rc-505mk2/updates_drivers/' },
  bossWav: { label: 'Roland: RC-505mkII WAV import/export via BOSS TONE STUDIO for RC', url: 'https://support.roland.com/hc/en-us/articles/4410019229595-RC-505mkII-Can-I-import-or-export-WAV-files' },
  arturiaDl: { label: 'Arturia KeyStep 37 mk2 downloads (MIDI Control Center 1.23.0.134, firmware 1.0.4)', url: 'https://www.arturia.com/support/downloads-manuals/product/keystep-37-mk2' },
  arturiaFw: { label: 'Arturia: MIDI Control Center firmware update (connect directly, not via a hub)', url: 'https://support.arturia.com/hc/en-us/articles/4405748009362-MIDI-Control-Center-MCC-Firmware-Update' },
  u2midi: { label: 'CME U2MIDI Pro (US$19.99, class compliant, passes SysEx)', url: 'https://www.cme-pro.com/product/u2midi-pro/' },
  korgBassUpd: { label: 'Korg: volca bass System Updater 1.02 (audio file, stereo mini-jack cable)', url: 'https://www.korg.com/us/support/download/software/0/140/4365/' },
  korgBassDl: { label: 'Korg: volca bass downloads', url: 'https://www.korg.com/us/support/download/product/0/140/' },
  korgDrumUpd: { label: 'Korg: volca drum System Updater 1.14 (release notes, audio update)', url: 'https://www.korg.com/us/support/download/software/0/809/4244/' },
  korgDrumDl: { label: 'Korg: volca drum downloads', url: 'https://www.korg.com/us/support/download/product/0/809/' },
  cmeThru5: { label: 'CME: MIDI Thru5 WC (specs, WIDI Core option)', url: 'https://www.cme-pro.com/midi-thru5-wc-midi-split-thru-box/' },
} satisfies Record<string, Source>;

const KERNOM = (device: 'ridge' | 'moho' | 'elipse'): Editor => ({
  device,
  app: 'Kernom Preset Studio',
  url: SRC.kps.url,
  platform: 'Desktop app: Windows x86 or macOS (v1.0.2, beta)',
  link: 'mc8',
  connection: `Laptop USB → MC8 Pro USB Device port → Omniport 1 → Ridge → Moho → Elipse (each pedal's 3.5 mm Thru). Preset Studio set to channel ${chOf(device)}.`,
  backup: false,
  backupHow:
    'Send only: Preset Studio cannot read presets back from the pedal. Its library (Documents\\Kernom\\Kernom Preset Studio, one JSON file per preset) is the backup: npm run kernom:export copies the My Presets files into exports/kernom/<pedal>/MyPresets/.',
  firmware: false,
  firmwareHow: 'No Kernom firmware updater is published.',
  exportsDir: 'kernom',
  truth:
    'Preset Studio is the master. Build and change sounds in the app and send them to their slots. The app only sends, so a tweak saved on the pedal is lost the next time the app sends that slot: tweak on the pedal, then copy the settings back into the app preset and save it there. Then npm run kernom:export backs the library up into exports/kernom/.',
  caveats: [
    'Sending overwrites the slot with no undo.',
    `The plan's presets are generated into My Presets → ${RIG_FOLDER} (npm run kernom:export -- --install). Restart Preset Studio if the folder does not show up.`,
    'Kernom warns the Roland UM-ONE garbles Preset Studio\u2019s bursts of messages. The MC8 relays them through its own processor; whether it keeps up is untested. If a sent preset comes out wrong, raise MIDI Send Delay or use the CME interface below.',
    'Which messages Preset Studio sends is not documented. Omniports cannot send SysEx, so if it relies on SysEx, nothing reaches the pedal through the MC8 (see the fallback below).',
    'The Ridge and Moho must stay in MIDI THRU mode (the default) for the messages to reach the pedals after them.',
    'Its slot numbering (0- or 1-based) is not documented: test with a spare slot first (see /mc8/build).',
  ],
  sources: [SRC.kps, SRC.kpsForum, SRC.msThruFaq],
});

export const EDITORS: Editor[] = [
  {
    device: 'mc8',
    app: 'Morningstar Editor',
    url: SRC.msEditor.url,
    platform: 'Web app in Chrome or Edge (Brave froze here), or the downloadable offline app',
    link: 'usb',
    connection: 'Laptop USB → MOD 2 USB-A thru → MC8 Pro USB Device port (USB-C). Not the USB Host port.',
    backup: true,
    backupHow: 'Controller Backup → All Banks (.json, including controller settings). Import it under /mc8/history too.',
    firmware: true,
    firmwareHow: 'Editor → Firmware Update tab. v3.13.6 is the stable release; v3.14.0 is a pre-release. Back up All Banks first.',
    exportsDir: 'mc8/backups',
    truth:
      'The MC8 is the master for what is actually loaded; src/data/mc8.ts is the plan the bank files are generated from. After every editor session back up All Banks, import it under /mc8/history, and keep the current known-good file in exports/mc8/backups/.',
    caveats: [
      'Restoring an All Banks file restores its controller settings too, including the thru matrix and the virtual port count. The ready-made MC8_All_Banks_Plan_v8.json (built from the Nov 1 backup) has pass-through off and one port: build from a fresh backup on /mc8 instead.',
      'Run one editor instance only (Morningstar: two can break a backup or restore).',
      'USB port 1 is the editor\u2019s. Other apps go on port 2 (see the MC8 settings below).',
    ],
    sources: [SRC.msEditor, SRC.msManual, SRC.msFirmware],
  },
  KERNOM('ridge'),
  KERNOM('moho'),
  KERNOM('elipse'),
  {
    device: 'pog3',
    app: 'EHXport',
    url: SRC.ehxport.url,
    platform: 'Desktop app: Windows 10/11, macOS 12.4+',
    link: 'usb',
    connection: 'Laptop USB → POG3 USB-C (rear).',
    backup: true,
    backupHow: 'Preset transfer to and from the computer, plus rearranging presets on the pedal.',
    firmware: true,
    firmwareHow: 'EHXport offers updates when it finds the pedal.',
    exportsDir: 'pog3',
    truth:
      'The pedal is the master; EHXport keeps the copy. After saving presets on the pedal (the scenes use 1 and 90–98), pull a backup with EHXport into exports/pog3/.',
    caveats: [
      'Factory Settings → All settings erases presets for good: back up first.',
      'Editing goes over USB, not through the MC8: the POG3 is on the MC8\u2019s 5-pin chain, which this setup leaves off.',
    ],
    sources: [SRC.ehxport],
  },
  {
    device: 'tensor',
    app: 'Red Panda Tensor web editor',
    url: SRC.rpTensor.url,
    platform: 'Web app: Chrome (153 or later) or Firefox 144+, over https',
    link: 'usb',
    connection: 'Laptop USB → Tensor mini-USB. Over the MC8 (Omniport 2 → CTRL jack) the editor can send but not read, and its SysEx cannot leave an Omniport.',
    backup: false,
    backupHow: 'None to a file: the Preset tab loads (PC) and saves to the pedal\u2019s 31 slots only.',
    firmware: true,
    firmwareHow: 'Drag and drop: hold the left footswitch while powering up (USB mass storage), drag the .bin onto the TENSOR drive, eject. 1.2.7 is for S/N 158000+; otherwise 1.2.5.',
    truth: 'The pedal is the master. The written settings on /genres and the gear page are the only copy, so update them when a preset changes.',
    caveats: [
      'Chrome 152 broke Red Panda\u2019s Web MIDI (fixed in 153): use current Chrome or Firefox.',
      'Check the serial number before picking a firmware file.',
      'The Config tab is where channel 5 and Ctrl Port = MIDI In (TRS) are set; Save after each change.',
    ],
    sources: [SRC.rpEditors, SRC.rpTensor, SRC.rpDownloads],
  },
  {
    device: 'lvx',
    app: 'Meris prEDITOR',
    platform: 'Desktop app: Mac / PC (free, no account)',
    link: 'usb',
    connection: 'Laptop USB → LVX USB-C (rear; MIDI over USB needs firmware 1.5+). Meris prefers DIN for the lowest noise: if the USB lead hums, the MC8 Pro can be the interface (Morningstar guide), untested here.',
    backup: true,
    backupHow: 'RECEIVE ALL pulls all 99 presets (and favourites) into prEDITOR → SAVE TO LIBRARY → export the library .json.',
    firmware: true,
    firmwareHow: 'Over USB-C (manual v1.5.1). Which app does the update is unverified: check meris.us before updating.',
    truth:
      'The pedal is the master for what is loaded; the prEDITOR library is the copy, and /gear/lvx/presets is the plan slots 82–96 are built from. After every session: RECEIVE ALL → SAVE TO LIBRARY "LVX rig <date>" → export the .json.',
    caveats: [
      'Back up first: RECEIVE ALL + SAVE TO LIBRARY before any change.',
      'Never press SEND ALL: it writes the whole library over every preset on the pedal. Load one slot at a time: drag a preset onto it and choose REPLACE.',
      'Plan slots are 82–96, past the 81 factory presets. PC 0 is BYPASS, not a preset.',
      'Patchstorage presets: only those that download without a login. No accounts.',
      'Library files are plain JSON, but the preset byte layout is undocumented (unverified).',
    ],
    sources: [SRC.preditor, SRC.lvxManual, SRC.msInterface],
  },
  {
    device: 'nightsky',
    app: 'None (Strymon Update 2 for firmware only)',
    url: SRC.strymonUpdate.url,
    platform: 'Strymon Update 2: Windows 11 or macOS',
    link: 'usb',
    connection: 'Laptop USB → NightSky USB-mini (rear), for firmware only. Presets are recalled by the MC8 over 5-pin as usual.',
    backup: false,
    backupHow: 'None. Nixie 2 does not support the NightSky, and Strymon offers no other preset backup.',
    firmware: true,
    firmwareHow: 'Strymon Update 2 detects it and shows installed vs available. v1.07 (March 2021) is current, so it is probably up to date.',
    truth: 'The pedal is the master. Keep the heel/toe and preset notes on /gear/nightsky current.',
    caveats: ['Do not unplug USB or power during an update.'],
    sources: [SRC.nixie, SRC.strymonUpdate, SRC.nightskyFw],
  },
  {
    device: 'acs1',
    app: 'walrusaudio.io',
    url: SRC.walrusIo.url,
    platform: 'Web app in a Chrome-based browser, with a free Walrus account',
    link: 'usb',
    connection: 'Laptop USB → ACS1 USB-C, with a data cable (charge-only cables are common).',
    backup: false,
    backupHow: 'No preset backup. IR Manager loads your own cab IRs into its 6 user slots; keep the WAV files.',
    firmware: true,
    firmwareHow: 'walrusaudio.io → the ACS1 → Firmware. On Windows the first update needs Walrus\u2019s DFU driver (from the site; a Device Manager step you do yourself).',
    exportsDir: 'acs1',
    truth:
      'Presets: the pedal is the master; the amp settings on /genres are the written copy. User IRs: the WAV files in exports/acs1/ are the master, with a note of which slot holds which.',
    caveats: [
      'IR format: 24-bit 48 kHz mono WAV, about 200 ms (the site converts other formats).',
      'Whether a factory reset erases user IRs is not stated: keep the files.',
      'Only commit IRs you are allowed to keep (bought IR packs have licences).',
    ],
    sources: [SRC.walrusIo, SRC.walrusHelp, SRC.walrusFaq],
  },
  {
    device: 'rc505',
    app: 'BOSS TONE STUDIO for RC (loops) + USB storage backup',
    url: SRC.bossDl.url,
    platform: 'Desktop app: Windows / macOS. The backup itself is plain file copying.',
    link: 'usb',
    connection: 'Laptop USB → RC-505mkII USB-B. MENU → USB → STORAGE = PREPARING… first (stopped, nothing unsaved).',
    backup: true,
    backupHow: 'Copy the whole ROLAND folder off the BOSS RC-505mkII drive. Restore = delete the drive\u2019s ROLAND folder and copy the backup in (replaces every memory). Loops come in and out as WAV through BOSS TONE STUDIO.',
    firmware: true,
    firmwareHow: 'System Program from the BOSS updates page (1.50 is current).',
    exportsDir: 'rc505',
    truth:
      'The looper is the master (memories, ASSIGN template, rhythm). Back up the ROLAND folder into exports/rc505/ after changing memories or the ASSIGN template.',
    caveats: [
      'Recorded loops make the ROLAND folder big: commit memories and system settings, and keep loop audio out of git if it grows.',
      'An unofficial third-party editor exists (rc600editor.com); Boss does not make a memory editor.',
    ],
    sources: [SRC.bossDl, SRC.bossWav],
  },
  {
    device: 'keystep37',
    app: 'Arturia MIDI Control Center',
    url: SRC.arturiaDl.url,
    platform: 'Desktop app: Windows / macOS (11+)',
    link: 'usb',
    connection: 'Laptop USB → KeyStep 37 mk2 USB-C. Move its cable from the One Beat strip (power only) to the laptop, which powers it while connected.',
    backup: true,
    backupHow: 'Recall From / Store To the device; templates save as .keystep, device settings as .keystep_ds.',
    firmware: true,
    firmwareHow: 'MIDI Control Center → Firmware Revision → Download Latest (1.0.4 is current). Connect directly, not through a hub.',
    exportsDir: 'keystep',
    truth: 'The KeyStep is the master; MIDI Control Center keeps the copy. Save templates and device settings into exports/keystep/ after changing patterns or MIDI settings.',
    caveats: ['MIDI Control Center may grab its port while open: close it before running a DAW on the KeyStep.'],
    sources: [SRC.arturiaDl, SRC.arturiaFw],
  },
  {
    device: 'volca-keys',
    app: 'None',
    platform: '—',
    link: 'none',
    connection: 'No USB: MIDI IN only, fed by the 5-pin chain (KeyStep MIDI Out). A computer reaches it only through that chain.',
    backup: false,
    backupHow: 'None. There is no sound memory to back up; the sound is the knobs.',
    firmware: false,
    firmwareHow: 'No update path.',
    truth: 'The sound recipes on /learn/synth/recipes are the record. Its MIDI CC list is in the manuals library if you want to drive it from a DAW.',
    caveats: ['To play the Volcas from a laptop, plug a USB MIDI interface into the Thru5 WC IN instead of the KeyStep (the Thru5 has no merge). Routing USB Device → DIN5 on the MC8 would not reach them: the KeyStep\u2019s MIDI Thru is Off.'],
    sources: [],
  },
  {
    device: 'volca-bass',
    app: 'None (Korg System Updater 1.02 for firmware)',
    url: SRC.korgBassUpd.url,
    platform: 'Any audio player: the update is a sound file',
    link: 'none',
    connection: 'No USB. The updater plays from a laptop or phone headphone out into the Volca through a stereo mini-jack cable; Korg\u2019s PDF in the zip names the jack and the power-on buttons.',
    backup: false,
    backupHow: 'None. Its 8 sequence memories cannot be exported, and the knobs are not stored: write sounds in My patches (/learn/synth/patches).',
    firmware: true,
    firmwareHow: 'Download volcabass_updater_0102.zip, follow volca_bass_firmware_update_EN_0102.pdf. 1.02 adds the sync-unit global (step 8) and fixes Song Position. If global 8 exists on yours, it is already on 1.02.',
    truth: 'Bass recipes on /learn/synth/bass and your own patches are the record. Sequences live only on the unit.',
    caveats: [
      'Never play the update file through speakers or headphones: Korg warns it can damage equipment and hearing.',
      'Use fresh batteries or the adapter, set the player volume as the PDF says, and turn off other sounds on the computer.',
    ],
    sources: [SRC.korgBassUpd, SRC.korgBassDl],
  },
  {
    device: 'volca-drum',
    app: 'None (Korg System Updater 1.14 for firmware)',
    url: SRC.korgDrumUpd.url,
    platform: 'Any audio player: the update is a sound file',
    link: 'none',
    connection: 'No USB. The updater plays from a laptop or phone headphone out into the Volca through a stereo mini-jack cable; Korg\u2019s PDF in the zip names the jack and the power-on buttons.',
    backup: false,
    backupHow: 'None official: Korg has no librarian for kits or programs. Keep sounds in My patches and save your own kits/programs to slots 11–16 so the presets in 1–10 survive.',
    firmware: true,
    firmwareHow: 'Download volca_drum_updater_1_14.zip, follow volca_drum_firmware_update_EN_0114.pdf. 1.14 fixes single-channel note handling (the rig uses single-channel mode on 13), Song Position, adds clock-synced delay and the QPI parameter. If PARAM shows QPI, it is already on 1.14.',
    truth: 'Kits and programs live only on the unit. Kit recipes and beat grids on /learn/synth/drum are the written copy; note which slot holds which kit in My patches.',
    caveats: [
      'Never play the update file through speakers or headphones: Korg warns it can damage equipment and hearing.',
      'A factory reset (FUNC + PLAY at power-on, REC) erases your kits and programs in 11–16 too.',
    ],
    sources: [SRC.korgDrumUpd, SRC.korgDrumDl],
  },
  {
    device: 'midi-thru5',
    app: 'None (CME WIDI App only with the optional WIDI Core module)',
    url: SRC.cmeThru5.url,
    platform: 'WIDI App: iOS / Android over Bluetooth, and only once a WIDI Core is fitted',
    link: 'none',
    connection: 'No computer link. Its USB-C is power only (not USB MIDI), and there are no settings to edit.',
    backup: false,
    backupHow: 'Nothing to back up: it has no settings.',
    firmware: false,
    firmwareHow: 'The box itself has no update path. A WIDI Core module updates over Bluetooth from the WIDI App.',
    truth: 'Nothing to keep: the wiring on /chain#midi is the whole configuration.',
    caveats: ['CME UxMIDI Tools is for CME\u2019s U-series USB interfaces; it does not see the Thru5 WC.'],
    sources: [SRC.cmeThru5],
  },
  {
    // On a one-week trial from 2026-11-16 (/gear/lost-found/trial); in the channel plan while it lasts.
    device: 'lost-found',
    app: 'None for presets (Chase Bliss\u2019s Bliss Programmer web page for firmware only)',
    platform: 'Bliss Programmer: Chrome or Edge',
    link: 'usb',
    connection: 'Laptop USB → the pedal\u2019s micro-USB port with a data cable, for firmware only. Chase Bliss says to connect USB first, then power. Where the port sits on this pedal is unverified.',
    backup: false,
    backupHow: 'None found. Nothing on the pedal needs one during the trial: its sounds are CC recipes in MC8 bank 45, kept in the plan.',
    firmware: true,
    firmwareHow: 'Bliss Programmer in Chrome or Edge. 2.0 (dated 30 Jul 2026 by FW Radar) adds an overdriven voicing for the Sympathetic Resonator. Which version this unit has is unverified, and the trial does not need the update.',
    truth: 'During the trial the recipes in MC8 bank 45 are the master (src/data/lost-found.ts). The pedal\u2019s own presets are not used.',
    caveats: ['Update the firmware only if the pedal stays: an update is one more thing that can go wrong in a one-week trial.'],
    sources: [
      { label: 'Bliss Programmer (Chase Bliss firmware updates)', url: 'https://firmware.chasebliss.com/' },
      { label: 'FW Radar: Lost + Found firmware 2.0', url: 'https://fwradar.com/p/chase-bliss-audio-lost-and-found' },
    ],
  },
];

export const editorFor = (device: string) => EDITORS.find((e) => e.device === device);

// ───────────────────────────── MC8 as the laptop's MIDI interface ─────────────────────────────

export const MC8_LINK = {
  answer: 'Yes, for apps that send ordinary MIDI (CC, PC, notes): the MC8 Pro can relay USB MIDI from the laptop out its Omniports and 5-pin port.',
  setting: 'Controller Settings → General Configuration → MIDI Thru Settings Matrix: USB Device → Omniport. Both it and USB Virtual MIDI Ports ship off.',
  catches: [
    'Omniports cannot send SysEx (Morningstar manual), and the Kernoms are on Omniport 1. Ordinary CC/PC traffic gets through. If Preset Studio turns out to need SysEx, the MC8 cannot carry it to the Kernoms.',
    'Windows lets one app open a MIDI port at a time. The MC8 has 4 USB ports for this: the editor keeps port 1, and Preset Studio uses port 2.',
    'Restoring an All Banks file brings back that file\u2019s thru and port settings. The ready-made v8 has them off; a file built on /mc8 from a fresh backup keeps yours.',
  ],
};

/** The cells to tick, in the backup's own names (tests check they exist in a real MC8 Pro backup). */
export const PASS_THROUGH: { from: ThruPort; to: ThruPort[]; virtualPorts: number } = { from: 'usbDevice', to: ['omniport'], virtualPorts: 2 };

export const MC8_ENABLE = [
  'Back up All Banks first (Controller Backup). Restoring it undoes everything below.',
  'Open the desktop editor (editor.morningstar.io/mcgen2) in Chrome or Edge and connect.',
  'Controller Settings → General Configuration → USB Virtual MIDI Ports: 2 → Save.',
  'Same page → MIDI Thru Settings Matrix: on the USB Device row (the laptop), tick Omniport → Save. Leave DIN5 unticked: the Kernoms only need the Omniport, and DIN5 would also send everything to the POG3, LVX, NightSky, RC-505, KeyStep and Volca.',
  'Power the MC8 off and on (Morningstar says to restart after changing the port count).',
  'Back up All Banks again and import it under /mc8/history. Build future plan files from this backup so the setting survives a restore.',
];

export const MC8_UNDO = [
  'Controller Settings → General Configuration → MIDI Thru Settings Matrix: untick USB Device → Omniport (and DIN5 if you ticked it) → Save.',
  'USB Virtual MIDI Ports: 1 → Save → restart the MC8.',
  'Or restore the All Banks backup from before (this also puts the banks back as they were then).',
];

export const MC8_CHECKS = [
  'Pass-through works with the editor closed: it is stored on the MC8. The editor is only needed to change it.',
  'Any app that can open a class-compliant USB MIDI port can use it: Preset Studio, a DAW, MIDI-OX. Windows lists the MC8 as several MIDI ports; pick port 2 (often shown as MIDIOUT2 (…MC8…)) for Preset Studio.',
  'Channels: the MC8 relays every channel to every Omniport set to MIDI Out. Omniport 1 feeds Ridge (1) → Moho (2) → Elipse (3) → ACS1 (7), and Omniport 2 feeds the Tensor (5), so each pedal acts only on its own channel. Check the Tensor is really on 5 (it ships on 1, like the Ridge).',
  'SysEx: passes USB → 5-pin, but never out an Omniport. Editors that need SysEx (Tensor, EHXport, Walrus, Strymon) use their own USB port anyway.',
  'Clock: the MC8 is the clock master. Do not let a DAW send clock into the MC8 port while pass-through is on.',
  'Do not press MC8 buttons while Preset Studio is sending: the MC8\u2019s own messages would mix into the transfer.',
];

export const SINGLE_CLIENT = [
  'Classic Windows MIDI lets one app open a port at a time. An app that finds its port busy shows nothing, or an error.',
  'With USB Virtual MIDI Ports = 1, Preset Studio and the Morningstar Editor cannot both be open. With 2, open Preset Studio on port 2 first, then the editor on port 1 (Morningstar\u2019s order).',
  'Browser editors (Morningstar, Tensor, walrusaudio.io) can hold ports while their tab is open. Close MIDI tabs you are not using, and close Brave entirely (it froze on the Morningstar editor here).',
  'One editor per device at a time: do not run MIDI Control Center and a DAW on the KeyStep together, or two Morningstar editor tabs.',
  'Newer Windows MIDI Services can share ports between apps, but do not count on it until it is installed and checked on this laptop.',
];

/** One laptop: what plugs in where. */
export const LAPTOP_SETUP = [
  { cable: 'Laptop USB → MOD 2 USB-A (outside) → MC8 Pro USB Device port (inside)', reaches: 'Morningstar Editor, plus Ridge, Moho, Elipse (Preset Studio) and the ACS1/Tensor MIDI channels through Omniports 1–2', when: 'Leave it in: the MOD 2 thru means nothing on the board is unplugged.' },
  { cable: 'Laptop USB → POG3 USB-C', reaches: 'EHXport', when: 'When editing or backing up POG3 presets' },
  { cable: 'Laptop USB → Tensor mini-USB', reaches: 'Tensor web editor, firmware', when: 'Setup, preset saves, firmware' },
  { cable: 'Laptop USB → ACS1 USB-C (data cable)', reaches: 'walrusaudio.io: firmware, IRs', when: 'Firmware and IR changes' },
  { cable: 'Laptop USB → LVX USB-C', reaches: 'prEDITOR: backup, presets', when: 'Backups and preset loads (RECEIVE ALL first, never SEND ALL)' },
  { cable: 'Laptop USB → NightSky USB-mini (on the desk)', reaches: 'Strymon Update 2', when: 'Firmware only' },
  { cable: 'Laptop USB → RC-505mkII USB-B', reaches: 'ROLAND folder backup, BOSS TONE STUDIO for RC, System Program', when: 'Backups, loop import/export, updates' },
  { cable: 'Laptop USB → KeyStep 37 mk2 USB-C (moved from strip B)', reaches: 'MIDI Control Center', when: 'Templates, settings, firmware' },
];

export const LAPTOP_NOTES = [
  'The One Beat strip\u2019s USB ports are power only (they are chargers): nothing plugged into them is visible to the laptop. The KeyStep moves to the laptop for MIDI Control Center, and back afterwards.',
  'Only the MC8 cable stays connected. The others are plug-in-when-needed. If the laptop runs short of ports, a small powered USB hub works for everything except firmware updates. Arturia says to update directly, and doing all firmware updates on a direct port is the safe habit.',
  'The MC8\u2019s USB Host port can drive USB-MIDI pedals, but editors look for their own device by name, and firmware updaters use mass storage or DFU. So the Tensor, POG3 and ACS1 editors need direct USB, not the MC8.',
  'Power the board before connecting USB (Walrus, Strymon and Red Panda all say the pedal must be on its normal supply).',
];

/** Only if Preset Studio fails through the MC8. */
export const FALLBACK = {
  pick: 'CME U2MIDI Pro',
  price: 20,
  url: SRC.u2midi.url,
  why: 'Class compliant (no driver), 1 in / 1 out, passes SysEx and dense CC bursts, and costs about $20. It is not the UM-ONE that Kernom warns about.',
  hookup: [
    'Unplug the Omniport 1 cable from the Ridge\u2019s 3.5 mm MIDI In.',
    'U2MIDI Pro "TO MIDI IN" plug (black, the interface\u2019s output) → a 5-pin female to 3.5 mm TRS Type A adapter → Ridge MIDI In. The Ridge passes it on to the Moho and Elipse.',
    'Or, to keep the laptop off the board: interface → MOD 2 MIDI 2 (outside), and a 5-pin → 3.5 mm TRS Type A cable from MIDI 2 (inside) parked next to the Ridge, swapped in when needed.',
    'Swap the Omniport cable back when done.',
  ],
  alsoTry:
    'Free to try first: the MC8 Pro\u2019s 3.5 mm TRS MIDI Out is Type A, like the Kernoms. Tick USB Device → 3.5 mm in the matrix and move the Ridge cable there. Morningstar only says Omniports cannot send SysEx, so this port might pass it; that is untested.',
};

// ───────────────────────────── Kernom Preset Studio slots ─────────────────────────────

export const KERNOM_DEVICES = ['ridge', 'moho', 'elipse'] as const;
export type KernomDevice = (typeof KERNOM_DEVICES)[number];

export interface StudioSend {
  device: KernomDevice;
  channel: number;
  /** Raw PC the plan uses for the slot (what the MC8 sends to recall it). */
  pc: number;
  name: string;
  status: BuildTarget['status'];
  settings: string;
  /** BUILD button that recalls the slot, e.g. "bank 37 p2 F". */
  button: string;
  usedIn: string[];
  /** Generated Preset Studio title (My Presets → Rig Plan), if there is one. */
  file?: string;
  /** What to do in Preset Studio. */
  action: string;
}

const RIG_PRESETS = rigPresets();
const fileFor = (t: BuildTarget) => RIG_PRESETS.find((r) => r.id === t.id)?.title;

const studioAction = (t: BuildTarget): string =>
  t.status === 'new'
    ? `Send "${fileFor(t)}" (My Presets → ${RIG_FOLDER}) to raw PC ${t.slot}.`
    : t.status === 'factory'
      ? `Nothing to send: the plan uses factory preset ${t.slot}. Sending here replaces the factory sound.`
      : `Already saved on the pedal. "${fileFor(t)}" is only a starting point: copy the pedal's sound into it first (by ear, from ${bankButtonText(t.bank, t.key, t.button)}), then send to raw PC ${t.slot}. Sending the plan version as is overwrites the real one.`;

/** Every Kernom slot the plan recalls, in build order. */
export const STUDIO_SENDS: StudioSend[] = BUILD_TARGETS.filter((t): t is BuildTarget & { device: KernomDevice } =>
  (KERNOM_DEVICES as readonly string[]).includes(t.device),
).map((t) => ({
  device: t.device,
  channel: chOf(t.device)!,
  pc: t.slot,
  name: t.name,
  status: t.status,
  settings: t.settings,
  button: buttonShort(t.key, undefined, t.bank),
  usedIn: t.usedIn,
  file: fileFor(t),
  action: studioAction(t),
}));

export const studioSendFor = (device: string, pc: number) => STUDIO_SENDS.find((s) => s.device === device && s.pc === pc);

/** First run: prove the slot numbering before sending anything the plan relies on. */
export const STUDIO_TEST = {
  device: 'ridge' as KernomDevice,
  pc: 100,
  steps: [
    'Make an obvious test sound in Preset Studio (e.g. Ridge with DRIVE and VOLUME at maximum) and send it to the slot the app calls 100.',
    'On the MC8 editor\u2019s Edit Preset tab, test-send a PC 100 on channel 1 (the Msg button sends it when pass-through is on). Or use any MC8 preset that sends Ridge PC 100.',
    'If the test sound comes back, the app\u2019s numbers are raw PCs: send planned presets to the numbers below as they are. If it only comes back on PC 99, the app counts from 1: add 1 to every number below.',
    'Write down which it was on /gear/ridge (notes).',
  ],
};

/** Where the generated files live and how to use them. */
export const STUDIO_FILES = {
  library: `${LIBRARY_DIR}\\Presets\\<${Object.values(APP_FOLDER).join('|')}>\\MyPresets\\${RIG_FOLDER}\\`,
  repo: `exports/kernom/<pedal>/${RIG_FOLDER}/`,
  command: 'npm run kernom:export -- --install',
  presets: RIG_PRESETS.map((r) => ({ device: r.pedal, pc: r.pc, title: r.title, kind: r.kind, knobs: r.knobs })),
  steps: [
    'Do the slot-100 test above first. Send nothing the plan relies on until you know whether the app counts slots from 0 or 1.',
    `Open Preset Studio → the Ridge (or Moho) tab → My Presets → ${RIG_FOLDER}.`,
    `If ${RIG_FOLDER} is not there, restart Preset Studio: it reads its library at start. If it still does not show, run npm run kernom:export -- --install --flat: the same files go straight into My Presets, where the "RIG" title prefix keeps them together.`,
    'Select a preset, check its knobs, and send it to its slot: the number after RIG is the raw PC (add 1 if the test showed the app counts from 1). Then press its BUILD button to check the slot recalls.',
    '"(plan)" presets are for slots already saved by hand. Copy the pedal\u2019s sound into the app preset first, or the send replaces it.',
    'Tweak on the pedal if needed, then copy the new knob settings back into the app preset and save it: the app is the master copy, and it cannot read the pedal.',
    'Afterwards run npm run kernom:export (backs My Presets up into exports/kernom/) and commit.',
  ],
};

export const STUDIO_FORMAT_NOTE = `Preset Studio files are plain JSON, one per preset: title, info, hashtags, and six knob values as strings 0–127 (Ridge ${KNOBS.ridge.map((k) => k.key).join(', ')}; Moho ${KNOBS.moho.map((k) => k.key).join(', ')}; Elipse ${KNOBS.elipse.map((k) => k.key).join(', ')}). The plan's clock positions convert as 7 o'clock = 0, noon = ${NOON}, 5 o'clock = 127. Generated files are tagged "${OWN_TAG}", and the exporter only ever changes files with that tag.`;
