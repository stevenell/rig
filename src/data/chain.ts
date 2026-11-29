/**
 * Diagram data. Each lane renders as a vertical flow (phone-first); `link` is
 * the cable/connection *into* that node.
 */

import { MONITOR_RUNS } from './monitors.ts';

export type Signal = 'mono' | 'stereo' | 'midi' | 'exp' | 'clock' | 'usb';

export interface FlowNode {
  label: string;
  sub?: string;
  gear?: string;
  link?: string;
  signal?: Signal;
}

export interface Lane {
  title: string;
  note?: string;
  /** Nodes after the first are parallel outputs of it, not a series chain. */
  fanout?: boolean;
  nodes: FlowNode[];
}

export const AUDIO_LANES: Lane[] = [
  {
    title: 'Guitar',
    note: 'Mono until the Tensor\u2019s TRS output; stereo from there to the RC-505. The NightSky is the last stage, on the synth desk beside the RC-505. Trial only (from 2026-11-16): the Chase Bliss Lost + Found sits between the POG3 and the Tensor, mono (/gear/lost-found/trial).',
    nodes: [
      { label: 'Schecter Avenger FR-S', gear: 'schecter-avenger' },
      { label: 'On-Stage GTP7000', sub: 'tuner · true bypass', gear: 'tuner', link: '1/4" TS', signal: 'mono' },
      { label: 'EHX Pitch Fork+', sub: 'pitch / retune / harmony · manual footswitch, no MIDI · MAIN out', gear: 'pitch-fork-plus', link: 'TS', signal: 'mono' },
      { label: 'Behringer HM300', sub: 'HM-2 distortion · manual footswitch, no MIDI', gear: 'hm300', link: 'TS (Pitch Fork+ MAIN out)', signal: 'mono' },
      { label: 'Kernom Ridge', sub: 'overdrive', gear: 'ridge', link: 'TS', signal: 'mono' },
      { label: 'Kernom Moho', sub: 'fuzz', gear: 'moho', link: 'TS', signal: 'mono' },
      { label: 'Kernom Elipse', sub: 'modulation', gear: 'elipse', link: 'TS', signal: 'mono' },
      { label: 'EHX POG3', sub: 'octaves + fifth · use LEFT out (mono) for now', gear: 'pog3', link: 'TS', signal: 'mono' },
      { label: 'Red Panda Tensor', sub: 'mono in → stereo TRS out', gear: 'tensor', link: 'TS (POG3 L out)', signal: 'mono' },
      { label: 'Walrus ACS1', sub: 'stereo amp/cab', gear: 'acs1', link: 'TRS → 2× TS Y-cable (L/R)', signal: 'stereo' },
      { label: 'Meris LVX', sub: 'stereo delay · trem / pan · last on the board', gear: 'lvx', link: '2× TS (L/R)', signal: 'stereo' },
      { label: 'Strymon NightSky', sub: 'on the synth desk · stereo in/out · INPUT switch INST (LINE if it clips)', gear: 'nightsky', link: '2× TS via MOD 2 B/C + 3 m leads', signal: 'stereo' },
      { label: 'Boss RC-505mkII', sub: 'INST 1 L/MONO + R', gear: 'rc505', link: '2× short TS (L/R)', signal: 'stereo' },
    ],
  },
  {
    title: 'RC-505 outputs',
    note: 'The RC-505 is the rig mixer: guitar, vocals and synths all leave from here. These run in parallel.',
    fanout: true,
    nodes: [
      { label: 'Boss RC-505mkII', gear: 'rc505' },
      { label: 'Headphones', sub: 'PHONES — best stereo', gear: 'headphones', link: '1/4" TRS stereo', signal: 'stereo' },
      { label: 'ART CleanBox → Mackie Mix5 → Kali LP-8 pair', sub: 'MAIN L/MONO + R · see "Room monitors" below', gear: 'cleanbox', link: '2× 1/4" TS → RCA (short)', signal: 'stereo' },
    ],
  },
  {
    title: 'Room monitors (speaker shelf)',
    note: `The Kalis stand on a shelf across the room with the turntable, so the RC-505\u2019s unbalanced MAIN outputs go into an ART CleanBox beside it, balanced XLR makes the long runs (about ${MONITOR_RUNS.leftFt} ft left, ${MONITOR_RUNS.rightFt} ft right), and the Mackie Mix5 on the shelf combines the rig with the Sonos Port + turntable into the Kalis\u2019 balanced TRS inputs.`,
    nodes: [
      { label: 'Boss RC-505mkII', sub: 'MAIN L/MONO + R · unbalanced, −10 dBu nominal', gear: 'rc505' },
      { label: 'ART CleanBox', sub: 'UNBALANCED INPUT 1 + 2 (RCA) → BALANCED OUTPUT 1 + 2 (XLR) · one level knob · model to confirm', gear: 'cleanbox', link: '2× 1/4" TS → RCA (0.5–1 m)', signal: 'stereo' },
      { label: 'Mackie Mix5', sub: 'LINE IN 2/3 L/R (balanced TRS) · BAL centred · LEVEL & MAIN MIX at U (noon) · on the shelf', gear: 'mackie-mix5', link: `2× XLR (${MONITOR_RUNS.cableFt} ft assumed) + 2× XLR (F) → TRS (M) + 1–2 TRS extenders`, signal: 'stereo' },
      { label: 'Kali LP-8 pair', sub: '1/4" TRS inputs · nothing in XLR · DIP 8 down (RCA off) · volume at 0 dB detent (right about 2–3 dB up)', gear: 'kali-lp8', link: '2× 1/4" TRS–TRS balanced (3–6 ft)', signal: 'stereo' },
    ],
  },
  {
    title: 'Shelf audio (Turntable + Sonos → Mackie)',
    note: 'Replaces the two Sonos Fives: Sonos and vinyl play straight through the Kalis without repatching.',
    nodes: [
      { label: 'Turntable', sub: 'built-in preamp switch on LINE' },
      { label: 'Sonos Port', sub: 'Line-Out = Variable · Autoplay = this room', gear: 'sonos-port', link: '2× RCA', signal: 'stereo' },
      { label: 'Mackie Mix5', sub: 'TAPE IN L/R · press TO MAIN down · leave TO CR/PHONES up · leave TAPE OUT empty', gear: 'mackie-mix5', link: '2× RCA', signal: 'stereo' },
    ],
  },
  {
    title: 'Synths into the Volca Mix (+ Kinotone Ghosts)',
    note: 'Three Volcas into one small mixer (which powers them), plus Kinotone Ghosts on the Volca Mix SEND → AUX IN loop (also playable standalone via contact mic or KeyStep ch 14; lifts off the table for visitors, /gear/ghosts/play).',
    fanout: true,
    nodes: [
      { label: 'Korg Volca Mix', sub: 'powers all three Volcas · SEND/AUX loop', gear: 'volca-mix' },
      { label: 'Volca Keys → mono 1', gear: 'volca-keys', link: '3.5 mm (included cable)', signal: 'mono' },
      { label: 'Volca Bass → mono 2', gear: 'volca-bass', link: '3.5 mm (included cable)', signal: 'mono' },
      { label: 'Volca Drum → stereo 3', gear: 'volca-drum', link: '3.5 mm stereo (included cable)', signal: 'stereo' },
      { label: 'Kinotone Ghosts ↔ SEND / AUX IN', sub: 'Mono In → Stereo Out · 4th voice or resonator FX', gear: 'ghosts', link: '3.5 mm → 1/4" TS send · 1/4" TRS → 3.5 mm TRS return', signal: 'stereo' },
    ],
  },
  {
    title: 'Volca Mix → RC-505 INST 2',
    note: 'Direct into INST 2. Laptop/PC audio reaches the RC-505 digitally over USB-B (or Volca Mix AUX IN).',
    nodes: [
      { label: 'Korg Volca Mix', sub: 'LINE OUT L/R (RCA)', gear: 'volca-mix' },
      { label: 'RC-505 INST 2 L/MONO + R', sub: 'GAIN = LINE · STEREO LINK INST2 on · NS 0', gear: 'rc505', link: '2× RCA → 2× 1/4" TS (owned)', signal: 'stereo' },
    ],
  },
  {
    title: 'Drums (shelf Mackie Mix5 or standalone Tribit)',
    note: 'The Alesis kit sits near the left Kali: MAIN L/R goes straight into Mackie Mix5 CH 4/5 on the shelf, or PHONES → Tribit standalone.',
    nodes: [
      { label: 'Alesis Command X Mesh SE', sub: 'MAIN L/R (1/4") · or PHONES → Tribit', gear: 'alesis-kit' },
      { label: 'Mackie Mix5 CH 4/5', sub: 'LINE IN 4/5 L/R on the shelf (→ Kalis)', gear: 'mackie-mix5', link: '2× 1/4" TS', signal: 'stereo' },
    ],
  },
];

/** The vocal setup: on the mic stand, off the board, its own power. */
export const VOCAL_LANES: Lane[] = [
  {
    title: 'Vocal (mic stand)',
    note: 'Separate from the pedalboard: the Echo Master is mounted on the mic stand and moves with it, on its own DBA supply. Its output is near mic level, so it lands on a MIC input.',
    nodes: [
      { label: 'Pyle PDMIC58', sub: 'dynamic · needs no phantom', gear: 'pyle-mics' },
      { label: 'DBA Echo Master', sub: 'on the mic stand · own 9 V supply · XLR in/out', gear: 'echomaster', link: 'XLR', signal: 'mono' },
      { label: 'RC-505 MIC 1', sub: 'phantom power OFF · loopable, on every output', gear: 'rc505', link: 'XLR', signal: 'mono' },
    ],
  },
  {
    title: 'Vocal without the RC-505',
    note: 'Singing alone with a speaker: the Pyle\u2019s included XLR → 1/4" cable fits the Echo Master output.',
    nodes: [
      { label: 'DBA Echo Master', sub: 'XLR out', gear: 'echomaster' },
      { label: 'Tribit 1/4" mic input', sub: 'own level + reverb knobs (reverb low)', gear: 'tribit', link: 'XLR (F) → 1/4"', signal: 'mono' },
    ],
  },
];

/** The bass corner: across the room, mostly for other people, its own power. Nothing in it is on the pedalboard or its supply. */
export const BASS_LANES: Lane[] = [
  {
    title: 'Bass corner',
    note: 'Across the room, mostly for other people, with its own power. Nothing here is on the pedalboard or the board supply. When Steven plays bass himself he uses the main rig (see /bass#main).',
    nodes: [
      { label: 'Schecter Stiletto Extreme-4', sub: 'active', gear: 'schecter-stiletto-extreme-4' },
      { label: 'On-Stage GTP7000', sub: 'tuner · 9 V supply TBD', gear: 'tuner-bass', link: '1/4" TS', signal: 'mono' },
      { label: 'Stone Deaf Fig Fumb', sub: 'fuzz + para mid · 9 V supply TBD', gear: 'fig-fumb', link: '1/4" TS', signal: 'mono' },
      { label: 'Fender Rumble 25', sub: 'INPUT · phones out mutes the speaker', gear: 'fender-rumble-25', link: '1/4" TS', signal: 'mono' },
    ],
  },
];

export const MIDI_LANES: Lane[] = [
  {
    title: 'MC8 5-pin DIN out',
    note: 'Clock rides this chain. Every device in it must pass MIDI on (Thru / Through) to the next.',
    nodes: [
      { label: 'Morningstar MC8', sub: 'MIDI Out', gear: 'mc8' },
      { label: 'EHX POG3', sub: 'ch 4 · MIDI Thru ON', gear: 'pog3', link: '5-pin DIN', signal: 'midi' },
      { label: 'Meris LVX', sub: 'ch 9 · GLOBALS MIDI OUT = THRU', gear: 'lvx', link: '5-pin DIN', signal: 'midi' },
      { label: 'Strymon NightSky', sub: 'ch 6 · on the desk · PRESET 6 red = "Through"', gear: 'nightsky', link: '5-pin DIN via MOD 2 MIDI 1 + 3 m lead', signal: 'midi' },
      { label: 'Boss RC-505mkII', sub: 'ch 8 · THRU MIDI IN → MIDI OUT', gear: 'rc505', link: '5-pin DIN (short, on the desk)', signal: 'midi' },
      { label: 'Arturia KeyStep 37 mk2', sub: 'out ch 11/12/13 · Clock Receive Auto · Clock + Transport Send On · Thru Off', gear: 'keystep37', link: '5-pin DIN', signal: 'midi' },
      { label: 'CME MIDI Thru5 WC', sub: 'IN · copies everything to 5 outs · USB power', gear: 'midi-thru5', link: '5-pin DIN (KeyStep MIDI OUT)', signal: 'midi' },
    ],
  },
  {
    title: 'Thru5 WC outputs',
    note: 'The KeyStep\u2019s Out carries only what it makes: its notes plus the MC8 clock and Start/Stop it re-sends. Each Volca and Kinotone Ghosts pick their own channel out of it. THRU 5 is spare.',
    fanout: true,
    nodes: [
      { label: 'CME MIDI Thru5 WC', gear: 'midi-thru5' },
      { label: 'Korg Volca Keys', sub: 'ch 11 · clock src Auto', gear: 'volca-keys', link: 'THRU 1 · 5-pin DIN', signal: 'midi' },
      { label: 'Korg Volca Bass', sub: 'ch 12 · clock src Auto', gear: 'volca-bass', link: 'THRU 2 · 5-pin DIN', signal: 'midi' },
      { label: 'Korg Volca Drum', sub: 'ch 13 single-channel · clock src Auto', gear: 'volca-drum', link: 'THRU 3 · 5-pin DIN', signal: 'midi' },
      { label: 'Kinotone Ghosts', sub: 'ch 14 · 6-voice Strings / Tubes / Bars + clock', gear: 'ghosts', link: 'THRU 4 · 5-pin DIN → 1/4" TRS (Type A)', signal: 'midi' },
    ],
  },
  {
    title: 'Omniport 1 — TRS Type A',
    nodes: [
      { label: 'Morningstar MC8', sub: 'Omniport 1 = MIDI Out Standard (Type A)', gear: 'mc8' },
      { label: 'Kernom Ridge', sub: 'ch 1 · Thru', gear: 'ridge', link: '1/4" TRS → 3.5 mm TRS', signal: 'midi' },
      { label: 'Kernom Moho', sub: 'ch 2 · Thru', gear: 'moho', link: '3.5 mm TRS', signal: 'midi' },
      { label: 'Kernom Elipse', sub: 'ch 3 · Thru (not Out!)', gear: 'elipse', link: '3.5 mm TRS', signal: 'midi' },
      { label: 'Walrus ACS1', sub: 'ch 7', gear: 'acs1', link: '3.5 mm TRS', signal: 'midi' },
    ],
  },
  {
    title: 'Omniport 2 — Tip Active',
    nodes: [
      { label: 'Morningstar MC8', sub: 'Omniport 2 = MIDI Out Tip Active', gear: 'mc8' },
      { label: 'Red Panda Tensor', sub: 'ch 5 · CTRL = MIDI In (TRS) · end of line', gear: 'tensor', link: '1/4" TRS–TRS', signal: 'midi' },
    ],
  },
  {
    title: 'Omniport 4 — Ring Active (Lost + Found trial)',
    note: 'Trial only, from 2026-11-16: Omniport 4 is the Hotone\u2019s port, set to MIDI Out – Ring Active by hand for the week. Every MC8 message leaves this port too; the pedal acts only on ch 14. No clock: the MC8 sends clock on the 5-pin output only. Steps and how to put it back: /gear/lost-found/trial#midi.',
    nodes: [
      { label: 'Morningstar MC8', sub: 'Omniport 4 = MIDI Out Ring Active (trial only)', gear: 'mc8' },
      { label: 'Chase Bliss Lost + Found', sub: 'ch 14 · MIDI/AUX jack · end of line', gear: 'lost-found', link: '1/4" TRS–TRS (the Hotone\u2019s cable)', signal: 'midi' },
    ],
  },
];

export const CONTROL_LANES: Lane[] = [
  {
    title: 'Expression 1 (EX-P #1 → MC8 Omniport 3)',
    note: 'On the floor in front of the MC8. Per-bank targets: METAL, HARDCORE and the other genre banks = ACS1 volume swell.',
    nodes: [
      { label: 'M-Audio EX-P #1', sub: 'polarity "M-Audio", range fully CCW', gear: 'ex-p' },
      { label: 'MC8 Omniport 3', sub: 'Expression · per-bank targets (ACS1 vol, Tensor CC4, RC-505 level…)', gear: 'mc8', link: '1/4" TRS', signal: 'exp' },
    ],
  },
  {
    title: 'Expression 2 (EX-P #2 → Pitch Fork+ EXP)',
    note: 'The Pitch Fork+ has no MIDI, so it has its own pedal, always plugged in. Bends on preset 14 (FREQ = 1XS2); the momentary dive is preset 15 (hold BYPASS).',
    nodes: [
      { label: 'M-Audio EX-P #2', sub: 'polarity "M-Audio", range fully CCW', gear: 'ex-p-2' },
      { label: 'Pitch Fork+ EXP', sub: 'FREQ = 1XS2 in preset 14', gear: 'pitch-fork-plus', link: '1/4" TRS (hard-wired)', signal: 'exp' },
    ],
  },
  {
    title: 'Expression 3 (Hotone → MC8 Omniport 4)',
    note: 'Trial only (from 2026-11-16): the Hotone is unplugged and Omniport 4 carries the Lost + Found\u2019s MIDI (/gear/lost-found/trial#after puts it back). Normally: the NightSky is on the desk, so the Hotone stays on the floor and drives it over MIDI. If the 128-step sweep is audible, fallback: a 3 m TRS straight to the NightSky EXP.',
    nodes: [
      { label: 'Hotone Ampero Press 25K', sub: 'EXP OUT (25k)', gear: 'ampero-press-25k' },
      { label: 'MC8 Omniport 4', sub: 'Expression · calibrate heel/toe once', gear: 'mc8', link: '1/4" TRS', signal: 'exp' },
      { label: 'Strymon NightSky', sub: 'CC100 on ch 6 (CC60 ON at bank enter) · on the desk', gear: 'nightsky', link: 'DIN chain (POG3 → LVX → MOD 2)', signal: 'midi' },
    ],
  },
  {
    title: 'Clock (MC8 is master)',
    note: 'One source, one direction. Tap on MC8 bank 1, page 1, switch H (TAP).',
    nodes: [
      { label: 'MC8 clock', sub: 'Persist ON · BPM per song bank · tap', gear: 'mc8' },
      { label: 'LVX delay', sub: 'GLOBALS MIDI CLOCK = LISTEN', gear: 'lvx', link: 'DIN', signal: 'clock' },
      { label: 'NightSky sequencer', sub: 'CC63 ON per preset', gear: 'nightsky', link: 'DIN', signal: 'clock' },
      { label: 'RC-505mkII', sub: 'SYNC CLOCK = MIDI · SYNC START = OFF', gear: 'rc505', link: 'DIN', signal: 'clock' },
      { label: 'KeyStep 37 mk2', sub: 'follows MIDI · re-sends clock + Start/Stop', gear: 'keystep37', link: 'DIN', signal: 'clock' },
      { label: 'Thru5 WC → Volca Keys, Bass, Drum', sub: 'all three start on MIDI Start, in step', gear: 'midi-thru5', link: 'DIN', signal: 'clock' },
    ],
  },
];

export const STEREO_NOTES = [
  'Stereo starts at the Tensor output, with its Input/Output Configuration on Mono In / Stereo Out (the default; set in the web editor Config tab). Everything after it — ACS1, LVX, the desk NightSky, RC-505 — is run stereo.',
  'The ACS1 gate sits before the LVX and the NightSky, so it no longer cuts their tails; only Tensor holds are gated.',
  'Steven\u2019s Tensor is serial 075309 (above 067000), so its stereo output is there. The POG3 also has stereo outs; the plan keeps POG3 LEFT → Tensor mono in, one cable, and lets the Tensor make the stereo.',
  'The room is stereo: RC-505 MAIN L/R → ART CleanBox → balanced XLR → Mackie Mix5 LINE IN 2/3 L/R → balanced 1/4" TRS → the Kali LP-8 pair (CleanBox channel 1 = left, 2 = right), with the Sonos Port + turntable joining on Mix5 TAPE IN. Headphones on RC-505 PHONES are the other stereo listen. Check the RC-505 MAIN output is set to stereo (STEREO LINK MAIN on, L and R both routed) so the image is not folded to the left speaker.',
  'The EHX Pitch Fork+ (right after the tuner) and the Behringer HM300 have no MIDI: the MC8 cannot switch them, so step on them by hand. No MC8 scene turns them off. The Pitch Fork+ has buffered bypass, so it is the first buffer in the chain; only its MAIN output is wired (keep its AUX mode on ALL).',
  'Kernom Elipse, POG3 and Pitch Fork+ add digital latency (~1.2 ms Elipse; the Pitch Fork+ figure is not published). Not an issue in series; avoid parallel dry blends.',
];

export const CLOCK_PLAN = {
  master: {
    title: 'The MC8 is the clock master',
    lede: 'One clock source for the whole rig. Everything that syncs follows the MC8; nothing else sends clock.',
    why: [
      'One tempo source on the floor: tap it, or set it per song bank.',
      'No MIDI loop: clock only flows outward along the DIN chain, so the MC8 MIDI In stays empty.',
      'The DIN chain covers POG3 → LVX → NightSky → RC-505 → KeyStep. The KeyStep re-sends the clock into a CME Thru5 WC, which gives each Volca its own copy, so all three start and stay in step.',
    ],
    settings: [
      'MC8: MIDI Clock Persist ON; MIDI Clock port = 5-pin DIN only (Omniport clock can jitter under expression traffic).',
      'MC8: Ignore MIDI Clock ON (nothing should clock it).',
      'RC-505: SYNC CLOCK = MIDI, SYNC → OUT = OFF, SYNC START = OFF (or RHYTHM if you want MIDI Start to kick the rhythm), PC OUT = OFF, THRU MIDI IN → MIDI OUT. Factory defaults are AUTO / OUT ON / START ALL / PC OUT ON / THRU OFF, so every one of these is a change.',
      'LVX: GLOBALS MIDI CLOCK = LISTEN and MIDI OUT = THRU (the NightSky, RC-505 and KeyStep are after it); per preset USE GLOBAL.',
      'NightSky: "Respond to MIDI clock" (CC63) ON in each preset that uses the sequencer.',
      'Elipse: optional clock mode (power-up: hold ON/OFF, SWIRL max). Default tap mode ignores clock. Its MIDI comes from Omniport 1, so set Omniport clock ON only if you want this — or leave the Elipse on tap (CC85).',
      'KeyStep 37 mk2: Sync → Clock Receive = Auto (default) or MIDI, Clock Send On, Transport Send On, Transport Receive On; MIDI Thru Off.',
      'Volca Keys, Bass and Drum: global 6 MIDI Clock Src = Auto (default) and 7 MIDI RX ShortMessage = On. No sync cables between them.',
      'CME Thru5 WC: nothing to set; it only needs USB power.',
      'Tensor: cannot sync (no clock support). Tap it with HOLD, or let loops define length.',
    ],
  },
  /** Not part of the setup. Kept only so the trade-off is not re-researched. */
  rc505Note:
    'Not used: the RC-505 could be master for looper-led jams, but that needs an RC-505 OUT → MC8 IN return cable, a MIDI thru box for the KeyStep, and MC8 Thru/clock settings that are easy to get into a loop. Stay on the MC8.',
  pitfalls: [
    'Never have two clock sources. Keep RC-505 SYNC CLOCK OUT off; if it and the MC8 both send clock, tempo jitters or doubles.',
    'Feed each Volca either MIDI clock or a Sync In pulse, not both: no 3.5 mm sync cables between the Volcas when MIDI is connected.',
    'A Volca whose sequencer has notes in it plays them on MIDI Start. If the KeyStep is playing that Volca, load an empty memory or program on it first.',
    'NightSky clock setting is per preset — a preset without CC63 ON will not follow.',
    'Loading a NightSky preset stops its sequencer.',
  ],
};

export const SHOPPING: { item: string; qty: number; why: string; have?: boolean }[] = [
  { item: '1/4" TRS (M) → 3.5 mm TRS (M) straight cable', qty: 1, why: 'MC8 Omniport 1 → Ridge MIDI In', have: true },
  { item: '3.5 mm TRS–TRS short patch (straight, "Type A to Type A")', qty: 3, why: 'Ridge → Moho → Elipse → ACS1 thru chain', have: true },
  { item: '1/4" TRS–TRS cable', qty: 2, why: 'Omniport 2 → Tensor CTRL; Hotone → MC8 Omniport 4 (the old Hotone → NightSky EXP cable; both EX-Ps have hard-wired cables)', have: true },
  { item: '5-pin DIN MIDI cable', qty: 6, why: 'MC8 → POG3 → LVX → patch bay MIDI 1 → NightSky on the desk, RC-505 → KeyStep, and KeyStep → Thru5 WC (the old KeyStep → Volca Keys cable). The patch bay → NightSky one must be 3 m for the sit/stand desk (see /board#cables)', have: true },
  { item: 'Short 5-pin DIN MIDI cable (30–50 cm)', qty: 1, why: 'NightSky MIDI OUT (Through) → RC-505 MIDI IN, side by side on the desk', have: true },
  { item: 'Short 5-pin DIN MIDI cable (30–50 cm), one right-angle end', qty: 3, why: 'Thru5 WC THRU 1–3 → Volca Keys, Bass, Drum; the right-angle end goes on the Volca, whose top-rear jack sits under the tray above in the volca rack', have: true },
  { item: '1/4" TRS (M) → 2× 1/4" TS (M) Y/insert cable', qty: 1, why: 'Tensor stereo out → ACS1 L/R in', have: true },
  { item: '1/4" TS patch cables', qty: 4, why: 'ACS1 L/R → LVX L/R; LVX L/R → patch bay MOD 2 B/C (lengths on /board#cables)', have: true },
  { item: '1/4" TS short patch cables (about 50 cm)', qty: 2, why: 'NightSky L/R out → RC-505 INST 1 L/MONO + R, on the desk', have: true },
  { item: 'Strymon 9V DC Power Supply (owned, 660 mA)', qty: 1, why: 'NightSky on the desk: 9 V center-negative, 660 mA (NightSky needs 300 mA min), on One Beat strip B AC 2', have: true },
  { item: 'One Beat OB6W3C surge protector strips (Strip A near pedals + Strip B on desk, both owned)', qty: 2, why: 'Strip A on the floor near the pedals (CS11 + Spark LINK charging); Strip B on the synth desk (RC-505, NightSky, Volca Mix, CleanBox, laptop, KeyStep & Thru5); both into the same wall outlet, never daisy-chained', have: true },
  { item: 'Optional: 1/4" TRS–TRS cable, 3 m', qty: 1, why: 'Fallback only: Hotone straight into the NightSky EXP on the desk if the MC8 CC100 sweep steps audibly', have: true },
  { item: '1/4" TS short patch cable', qty: 1, why: 'GTP7000 → Pitch Fork+ (the old tuner → HM300 patch becomes Pitch Fork+ MAIN → HM300)', have: true },
  { item: '2× RCA (M) → 2× 1/4" TS (M) stereo cable', qty: 1, why: 'Volca Mix main out → RC-505 INST 2 L/MONO + R directly', have: true },
  { item: '1/4" TS instrument cables, 3 m', qty: 2, why: 'Patch bay MOD 2 B/C → NightSky L/R in on the sit/stand desk (1.5 m is too short at standing height)', have: true },
  { item: '1/4" TS cables (measure kit to shelf)', qty: 2, why: 'Alesis Command module MAIN L/R → Mackie Mix5 LINE IN 4/5 L/R on the speaker shelf (or skip if keeping drums standalone on Tribit)', have: true },
  { item: '3.5 mm (M) → 1/4" TS cable', qty: 1, why: 'Spare: one Volca straight into RC-505 INST 2 without the Mix (the Mix comes with its own 3.5 mm cables)', have: true },
  { item: 'ART CLEANBox Pro level converter (bought; exact model to confirm)', qty: 1, why: 'Beside the RC-505: unbalanced MAIN L/R in, balanced +4 dBu XLR out for the long runs to the Kalis. Its adapter is in the box', have: true },
  { item: `XLR microphone cables (bought; ${MONITOR_RUNS.cableFt} ft assumed, lengths to confirm)`, qty: 2, why: `CleanBox BALANCED OUTPUT 1 / 2 → Mackie Mix5 LINE IN 2/3 L/R on the shelf across the room (via XLR-to-TRS adapters + TRS extenders): about ${MONITOR_RUNS.leftFt} ft left, ${MONITOR_RUNS.rightFt} ft right`, have: true },
  { item: 'XLR (F) → 1/4" TRS (M) balanced barrel adapters (owned)', qty: 2, why: 'Adapt the arriving male ends of the 50 ft XLRs into 1/4" TRS for Mackie Mix5 LINE IN 2/3 L/R', have: true },
  { item: '1/4" TRS (F) → 1/4" TRS (M) extenders (owned)', qty: 2, why: 'Keep the wide XLR barrel adapters off the Mix5 top-panel jacks so L & R clear each other without straining the jacks (1 extender already clears them; 2 gets both off the top)', have: true },
  { item: 'Mackie Mix5 compact mixer (bought)', qty: 1, why: 'Speaker shelf across the room: combines the rig XLRs (CH 2/3) and Sonos Port + turntable (TAPE IN) into the two Kali LP-8s. 18 V AC adapter in the box', have: true },
  { item: '1/4" TRS (M) → 1/4" TRS (M) balanced cables, 3–6 ft', qty: 2, why: 'Shelf: Mackie Mix5 MAIN OUT L/R → left & right Kali LP-8 balanced 1/4" TRS inputs (1/4" TRS → male XLR into Kali XLR in works the same; plain TS works temporarily at −6 dB)', have: true },
  { item: 'Dual RCA (M) → dual RCA (M) stereo cables, short', qty: 2, why: 'Shelf: Turntable (LINE) → Sonos Port IN, and Sonos Port OUT → Mackie Mix5 TAPE IN (one RCA cable comes in the box with a new Port)', have: true },
  { item: 'Sonos Port (or Connect Gen 2, S2)', qty: 1, why: 'Shelf: brings Sonos streaming + vinyl multi-room playback to the Kali LP-8 pair (replacing the two Sonos Fives)', have: true },
  { item: '1/4" TS (M) → RCA (M) cables, short (0.5–1 m)', qty: 2, why: 'RC-505 MAIN L/MONO + R → CleanBox UNBALANCED INPUT 1 + 2 (second pair arriving). The CleanBox Pro\u2019s unbalanced inputs are RCA (ART manual), so plain TS–TS cables do not fit; one dual 1/4" TS → dual RCA cable does the same job. The RC-505 outputs are unbalanced, so keep these short', have: true },
  { item: 'XLR cables (long enough to follow the mic stand)', qty: 2, why: 'Vocal: mic → Echo Master (on the stand) → RC-505 MIC 1', have: true },
  { item: 'Second M-Audio EX-P', qty: 1, why: 'EX-P #2 → Pitch Fork+ EXP jack for bends (preset 14); hard-wired cable', have: true },
  { item: '1/4" TS instrument cable + 2× 1/4" TS patch', qty: 1, why: 'Bass corner (separate): Stiletto → GTP7000 → Fig Fumb → Rumble 25', have: true },
  { item: '9 V center-negative supply for 2 pedals (see /power#bass-rig)', qty: 1, why: 'Bass corner (separate, not the board supply): GTP7000 (20 mA) + Fig Fumb (55 mA)', have: true },
  { item: '3.5 mm TRS–TRS stereo aux cable', qty: 1, why: 'Alesis module PHONES → Tribit AUX', have: true },
  { item: 'Optional: isolated TRS MIDI adapter', qty: 1, why: 'Only if a tick/ground-loop shows up on the Tensor TRS MIDI jack', have: true },
  { item: 'CME MIDI Thru5 WC (owned)', qty: 1, why: 'KeyStep MIDI Out → three Volcas; its USB cable is in the box', have: true },
];
