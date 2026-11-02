/**
 * Diagram data. Each lane renders as a vertical flow (phone-first); `link` is
 * the cable/connection *into* that node.
 */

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
    note: 'Mono until the Tensor\u2019s TRS output; stereo from there to the RC-505.',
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
      { label: 'Strymon NightSky', sub: 'stereo in/out', gear: 'nightsky', link: 'TRS → 2× TS Y-cable (L/R)', signal: 'stereo' },
      { label: 'Walrus ACS1', sub: 'stereo amp/cab', gear: 'acs1', link: '2× TS (L/R)', signal: 'stereo' },
      { label: 'Boss RC-505mkII', sub: 'INST 1 L/MONO + R', gear: 'rc505', link: '2× TS (L/R)', signal: 'stereo' },
    ],
  },
  {
    title: 'RC-505 outputs',
    note: 'The RC-505 is the mixer: everything is heard from here. These run in parallel.',
    fanout: true,
    nodes: [
      { label: 'Boss RC-505mkII', gear: 'rc505' },
      { label: 'Headphones', sub: 'PHONES — best stereo', gear: 'headphones', link: '1/4" TRS stereo', signal: 'stereo' },
      { label: 'HeadRush FRFR-GO', sub: 'MAIN L/MONO → 1/4" in (or L/R → 1/8" aux)', gear: 'frfr-go', link: 'TS (mono)', signal: 'mono' },
      { label: 'Tribit ×2', sub: 'SUB 1 L → A, SUB 1 R → B', gear: 'tribit', link: 'TS → 3.5 mm', signal: 'stereo' },
    ],
  },
  {
    title: 'Synth',
    nodes: [
      { label: 'Arturia KeyStep 37 mk2', gear: 'keystep37' },
      { label: 'Korg Volca Keys', gear: 'volca-keys', link: '5-pin MIDI (notes + clock)', signal: 'midi' },
      { label: 'RC-505 INST 2 L/MONO', gear: 'rc505', link: '3.5 mm → 1/4" TS', signal: 'mono' },
    ],
  },
  {
    title: 'Drums (standalone)',
    note: 'Not part of the rig: the kit plays straight into one Tribit.',
    nodes: [
      { label: 'Alesis Command X Mesh SE', sub: 'Command module · PHONES (3.5 mm)', gear: 'alesis-kit' },
      { label: 'Tribit StormBox Blast 2', sub: 'AUX in', gear: 'tribit', link: '3.5 mm TRS–TRS aux', signal: 'stereo' },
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
      { label: 'Strymon NightSky', sub: 'ch 6 · 5-pin "Through" (red)', gear: 'nightsky', link: '5-pin DIN', signal: 'midi' },
      { label: 'Boss RC-505mkII', sub: 'ch 8 · THRU MIDI IN → MIDI OUT', gear: 'rc505', link: '5-pin DIN', signal: 'midi' },
      { label: 'Arturia KeyStep 37 mk2', sub: 'ch 11 · Clock Receive Auto · Thru Off', gear: 'keystep37', link: '5-pin DIN', signal: 'midi' },
      { label: 'Korg Volca Keys', sub: 'ch 11 · clock src Auto', gear: 'volca-keys', link: '5-pin DIN', signal: 'midi' },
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
    note: 'The Pitch Fork+ has no MIDI, so it has its own pedal, always plugged in. Bends on preset 15 (FREQ = SHF1); the momentary dive is preset 16 (hold BYPASS).',
    nodes: [
      { label: 'M-Audio EX-P #2', sub: 'polarity "M-Audio", range fully CCW', gear: 'ex-p-2' },
      { label: 'Pitch Fork+ EXP', sub: 'FREQ = SHF1 in preset 15', gear: 'pitch-fork-plus', link: '1/4" TRS (hard-wired)', signal: 'exp' },
    ],
  },
  {
    title: 'Expression 3 (Hotone → NightSky EXP)',
    nodes: [
      { label: 'Hotone Ampero Press 25K', sub: 'EXP OUT (25k)', gear: 'ampero-press-25k' },
      { label: 'Strymon NightSky EXP', sub: 'native heel/toe sweep, saved per preset', gear: 'nightsky', link: '1/4" TRS', signal: 'exp' },
    ],
  },
  {
    title: 'Clock (MC8 is master)',
    note: 'One source, one direction. Tap on MC8 bank 1 → H.',
    nodes: [
      { label: 'MC8 clock', sub: 'Persist ON · BPM per song bank · tap', gear: 'mc8' },
      { label: 'NightSky sequencer', sub: 'CC63 ON per preset', gear: 'nightsky', link: 'DIN', signal: 'clock' },
      { label: 'RC-505mkII', sub: 'SYNC CLOCK = MIDI · SYNC START = OFF', gear: 'rc505', link: 'DIN', signal: 'clock' },
      { label: 'KeyStep 37 mk2 → Volca Keys', sub: 'follow MIDI · KeyStep re-sends it', gear: 'keystep37', link: 'DIN', signal: 'clock' },
    ],
  },
];

export const STEREO_NOTES = [
  'Stereo starts at the Tensor output (mono in → stereo TRS out by default). Everything after it — NightSky, ACS1, RC-505 — is run stereo.',
  'The POG3 also has stereo outs, but the Tensor only takes stereo in on serial ≥ 067000 and after changing its I/O mode. Keep POG3 → Tensor mono until that is confirmed.',
  'The FRFR-GO 1/4" input is mono. For real stereo use headphones (RC-505 PHONES) or the two Tribits on SUB 1 L/R.',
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
      'No thru box needed — the DIN chain covers POG3 → NightSky → RC-505 → KeyStep → Volca.',
    ],
    settings: [
      'MC8: MIDI Clock Persist ON; MIDI Clock port = 5-pin DIN only (Omniport clock can jitter under expression traffic).',
      'MC8: Ignore MIDI Clock ON (nothing should clock it).',
      'RC-505: SYNC CLOCK = MIDI, SYNC → OUT = OFF, SYNC START = OFF (or RHYTHM if you want MIDI Start to kick the rhythm), PC OUT = OFF, THRU MIDI IN → MIDI OUT. Factory defaults are AUTO / OUT ON / START ALL / PC OUT ON / THRU OFF, so every one of these is a change.',
      'NightSky: "Respond to MIDI clock" (CC63) ON in each preset that uses the sequencer.',
      'Elipse: optional clock mode (power-up: hold ON/OFF, SWIRL max). Default tap mode ignores clock. Its MIDI comes from Omniport 1, so set Omniport clock ON only if you want this — or leave the Elipse on tap (CC85).',
      'KeyStep 37 mk2: Sync → Clock Receive = Auto (default) or MIDI, Clock Send On, Transport Receive On; MIDI Thru Off. Volca Keys: MIDI Clock Src = Auto (default).',
      'Tensor: cannot sync (no clock support). Tap it with HOLD, or let loops define length.',
    ],
  },
  /** Not part of the setup. Kept only so the trade-off is not re-researched. */
  rc505Note:
    'Not used: the RC-505 could be master for looper-led jams, but that needs an RC-505 OUT → MC8 IN return cable, a MIDI thru box for the KeyStep, and MC8 Thru/clock settings that are easy to get into a loop. Stay on the MC8.',
  pitfalls: [
    'Never have two clock sources. Keep RC-505 SYNC CLOCK OUT off; if it and the MC8 both send clock, tempo jitters or doubles.',
    'Feed the Volca either MIDI clock or a Sync In pulse, not both.',
    'NightSky clock setting is per preset — a preset without CC63 ON will not follow.',
    'Loading a NightSky preset stops its sequencer.',
  ],
};

export const SHOPPING: { item: string; qty: number; why: string; have?: boolean }[] = [
  { item: '1/4" TRS (M) → 3.5 mm TRS (M) straight cable', qty: 1, why: 'MC8 Omniport 1 → Ridge MIDI In' },
  { item: '3.5 mm TRS–TRS short patch (straight, "Type A to Type A")', qty: 3, why: 'Ridge → Moho → Elipse → ACS1 thru chain' },
  { item: '1/4" TRS–TRS cable', qty: 2, why: 'Omniport 2 → Tensor CTRL; Hotone → NightSky EXP (both EX-Ps have hard-wired cables)' },
  { item: '5-pin DIN MIDI cable', qty: 5, why: 'MC8 → POG3 → NightSky → RC-505 → KeyStep → Volca' },
  { item: '1/4" TRS (M) → 2× 1/4" TS (M) Y/insert cable', qty: 1, why: 'Tensor stereo out → NightSky L/R in' },
  { item: '1/4" TS patch cables', qty: 4, why: 'NightSky L/R → ACS1 L/R; ACS1 L/R → RC-505 INST 1 L/R' },
  { item: '1/4" TS short patch cable', qty: 1, why: 'GTP7000 → Pitch Fork+ (the old tuner → HM300 patch becomes Pitch Fork+ MAIN → HM300)' },
  { item: '3.5 mm (M) → 1/4" TS cable', qty: 1, why: 'Volca Keys out → RC-505 INST 2' },
  { item: '1/4" TS → 3.5 mm TRS (mono-bridged) cables', qty: 2, why: 'RC-505 SUB 1 L/R → Tribits' },
  { item: 'XLR cables (long enough to follow the mic stand)', qty: 2, why: 'Vocal: mic → Echo Master (on the stand) → RC-505 MIC 1' },
  { item: 'Second M-Audio EX-P (on the way)', qty: 1, why: 'EX-P #2 → Pitch Fork+ EXP jack for bends (preset 15); hard-wired cable, nothing else to buy', have: true },
  { item: '1/4" TS instrument cable + 2× 1/4" TS patch', qty: 1, why: 'Bass corner (separate): Stiletto → GTP7000 → Fig Fumb → Rumble 25' },
  { item: '9 V center-negative supply for 2 pedals (see /power#bass-rig)', qty: 1, why: 'Bass corner (separate, not the board supply): GTP7000 (20 mA) + Fig Fumb (55 mA)' },
  { item: '3.5 mm TRS–TRS stereo aux cable', qty: 1, why: 'Alesis module PHONES → Tribit AUX' },
  { item: 'Optional: isolated TRS MIDI adapter', qty: 1, why: 'Only if a tick/ground-loop shows up on the Tensor or NightSky TRS jacks' },
  { item: 'Optional: 1-in/4-out MIDI thru box', qty: 1, why: 'Only if the long DIN chain misbehaves' },
];
