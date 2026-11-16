/** Expression compatibility + placement plan. */

export interface ExpJack {
  device: string;
  jack: string;
  wiring: string;
  pot: string;
  exP: string;
  hotone: string;
  midiAlt: string;
}

export const EXP_JACKS: ExpJack[] = [
  {
    device: 'ridge',
    jack: 'Own EXP jack (TRS)',
    wiring: 'Not published (tip-wiper likely)',
    pot: 'Not published',
    exP: 'Likely OK (Kernom recommends standard TRS pedals)',
    hotone: 'Likely OK',
    midiAlt: 'No expression CC — MC8 can only send CC20–25 knob values, not trigger the morph',
  },
  {
    device: 'moho',
    jack: 'Own EXP jack (TRS)',
    wiring: 'Not published',
    pot: 'Not published',
    exP: 'Likely OK',
    hotone: 'Likely OK',
    midiAlt: 'Same as Ridge',
  },
  {
    device: 'elipse',
    jack: 'Own EXP jack (TRS)',
    wiring: 'Not published',
    pot: 'Not published',
    exP: 'Likely OK',
    hotone: 'Likely OK',
    midiAlt: 'Same as Ridge (e.g. CC22 SPEED sweep for rotary slow→fast)',
  },
  {
    device: 'pog3',
    jack: '1/4" EXP/CV',
    wiring: 'Tip = wiper',
    pot: '10k–100k',
    exP: 'Yes — EHX lists the EX-P as compatible',
    hotone: 'Yes (25k in range)',
    midiAlt: 'CC4 (+ CC36 fine) drives the same function',
  },
  {
    device: 'pitch-fork-plus',
    jack: '1/4" EXP (TRS), taken by EX-P #2',
    wiring: 'Wiper on TIP, toe-down on RING (EHX manual); or 0–5 V CV on TS',
    pot: '10k linear ideal',
    exP: 'Yes — EHX suggests the "M-Audio EX-P (set to M-Audio)". This is EX-P #2.',
    hotone: 'Probably (25k), untested',
    midiAlt: 'None: the Pitch Fork+ has no MIDI, so the MC8 cannot reach it',
  },
  {
    device: 'tensor',
    jack: 'Shared CTRL jack (used for MIDI in this rig)',
    wiring: 'Tip = wiper, ring = 3.3 V ref',
    pot: '5k–25k linear',
    exP: 'Yes (M-Audio position, range CCW) — but the jack is taken by MIDI',
    hotone: 'Yes (25k is the top of its range)',
    midiAlt: 'CC4 — this is how expression reaches it here',
  },
  {
    device: 'nightsky',
    jack: '1/4" EXP (mode: Expression, factory default), empty: the NightSky is on the desk; a long TRS from the Hotone is the fallback',
    wiring: 'TRS',
    pot: '≥ 25k (Strymon)',
    exP: 'Weak — 10k may not reach full range / calibrate',
    hotone: 'Best match (made for 25k Strymon inputs); only on the TRS fallback',
    midiAlt: 'CC100 from the Hotone on MC8 Omniport 4 (every bank\u2019s exp slot 4) — how expression reaches it here. Only when MIDI Expression (CC60) is ON in that preset',
  },
  {
    device: 'lvx',
    jack: '1/4" EXP (unused in this rig)',
    wiring: 'TRS (not checked: unverified)',
    pot: 'Not checked (unverified)',
    exP: 'Not wired',
    hotone: 'Not wired',
    midiAlt: 'CC4 drives each preset\u2019s EXP A–F assignments: EX-P #1 in bank 29 STEREO, the Hotone in bank 3 Big swell',
  },
  {
    device: 'acs1',
    jack: 'None',
    wiring: '—',
    pot: '—',
    exP: '—',
    hotone: '—',
    midiAlt: 'Via MC8: volume CC22 + CC23 (L/R), gain CC24 + CC25 (L/R) — target both of a pair',
  },
  {
    device: 'rc505',
    jack: '2× CTL/EXP (TRS)',
    wiring: 'Boss spec',
    pot: 'Boss lists only FV-500H/L, EV-30, EV-5',
    exP: 'At your own risk (Boss warns of malfunction)',
    hotone: 'At your own risk',
    midiAlt: 'ASSIGN a CC (e.g. CC16) → CUR.TRK LEVEL, TRKn FADER, FX params',
  },
  {
    device: 'mc8',
    jack: '4 Omniports (Voltage Divider for TRS): 3 = EX-P #1, 4 = Hotone (unplugged during the Lost + Found trial from 2026-11-16: Omniport 4 is then a MIDI output)',
    wiring: 'Tip = wiper',
    pot: '10k ideal, 10–25k fine; > 25k may jitter (lower Sensitivity)',
    exP: 'Ideal',
    hotone: 'Fine',
    midiAlt: 'Sends CC to many devices at once with min/max + curve (Custom Response −20…+20)',
  },
];

export const PLACEMENTS = [
  {
    title: 'EX-P #1 → MC8 Omniport 3 (standard)',
    body: 'The 10k EX-P is exactly what the MC8 wants, and the Tensor can only get expression over MIDI (its CTRL jack is the MIDI input). On the floor in front of the MC8. Per-bank targets: HOME = ACS1 volume swell, LOOPER = RC-505 current-track level, TEXTURE = Tensor morph (CC4), STEREO (29) = LVX CC4 (each preset\u2019s EXP assignments; the LVX EXP jack stays empty), METAL / HARDCORE / GRUNGE / DOOM / PUNK / BASS = ACS1 volume swell.',
    settings: [
      'EX-P bottom switch: "M-Audio" (wiper on tip, which the MC8 Omniport needs); side range knob fully counter-clockwise.',
      'MC8: Controller Settings → Configure Omniports → 3 = Expression → restart → E+H → Calibrate (Voltage Divider, heel → Next, toe → Next).',
      'Sensitivity: High (drop to Medium if values jitter).',
    ],
  },
  {
    title: 'EX-P #2 → Pitch Fork+ EXP (standard)',
    body: 'The Pitch Fork+ has no MIDI, so it gets its own pedal, always plugged in, on the floor in front of it. Preset 14 BEND routes EXP to FREQ 1XS2 (SHIFT 1 = D. +1c, SHIFT 2 = 1OCT): heel = unison, toe = +1 octave, the direction EHX documents. Pick the preset by hand; the dive (preset 15) needs no pedal.',
    settings: [
      'EX-P #2 bottom switch: "M-Audio". EHX wants the wiper on TIP and toe-down on RING; "M-Audio" puts the wiper on the tip. "Other" moves it to the ring and the sweep will not work properly.',
      'Range knob fully counter-clockwise (full sweep).',
      'Per Pitch Fork+ preset: EXP mode FREQ (bends), GLIS (glide times) or VOL (levels, BLND dry-to-wet). No heel/toe programming: each slot\u2019s settings are the ends of the sweep. Recipes per slot: /gear/pitch-fork-plus/settings.',
    ],
  },
  {
    title: 'Hotone 25K → MC8 Omniport 4 (standard)',
    body: 'Trial only (from 2026-11-16): unplugged, because Omniport 4 carries the Lost + Found\u2019s MIDI for the week; /gear/lost-found/trial#after puts it back. Normally: the NightSky moved to the synth desk (the LVX took its board spot), so the Hotone stays on the floor and plugs into the MC8. Every bank\u2019s exp slot 4 sends CC100 0–127 to the NightSky on ch 6 over DIN; the heel/toe morph is still saved inside each NightSky preset. Bank 3 "Big swell" also sweeps the Tensor blend CC23 (0–90), POG3 CC4 and LVX CC4. Classic ambient move: heel = dry-ish room, toe = huge shimmer with longer decay and higher mix.',
    settings: [
      'MC8: Omniport 4 is already Expression in the Nov 8 backup. Controller Settings → calibrate Omniport 4 (Voltage Divider: heel → Next, toe → Next). Sensitivity High; Medium if it jitters (25k is above the MC8\u2019s ideal 10k).',
      'NightSky: MIDI expression (CC60) on in every preset. Bank enter sends CC60 = 127; the BUILD step saves it into onboard 1–5.',
      'Per preset: hold PRESET 1 + 8 → heel: set knobs → toe: set knobs → press any preset to save. Full steps and per-preset suggestions on the NightSky gear page.',
      'Starter morph: heel MIX 25% / DECAY 30% / SHIMMER off → toe MIX 70% / DECAY 90% / SHIMMER level 60%.',
      'Test the sweep: MIDI is 128 steps, so a slow morph may step audibly. If it does, use the fallback below.',
      'Optional: the Hotone\u2019s passive volume path (100k) can sit between the POG3 and the Tensor for swells into the ambience — but it moves together with the EXP, so try it before committing.',
    ],
  },
  {
    title: 'Fallback: Hotone → NightSky EXP jack (long TRS)',
    body: 'Only if the MIDI sweep steps audibly. Analog, so no steps, and the morph works without CC60. Needs a TRS long enough to reach the desk, and the Hotone then drives only the NightSky.',
    settings: ['NightSky globals: EXP jack mode = Expression (green, factory default and the target).', 'Unplug the Hotone from MC8 Omniport 4; exp slot 4 then sends nothing.'],
  },
  {
    title: 'Alternative: EX-P straight into a Kernom (drive morph)',
    body: 'The Kernom full-knob morph (e.g. Ridge clean-boost heel → saturated lead toe) is only reachable with a pedal in its own EXP jack. Both EX-Ps are now taken (MC8, Pitch Fork+), so this would need a fourth pedal.',
    settings: ['Set the heel/toe sounds per MIDI preset (hold both switches → PRESET = heel, ON/OFF = toe).'],
  },
];

export const CURVE_NOTES = [
  'MC8 "Expression CC (Linear Response)" = straight min→max.',
  'MC8 "Expression CC (Custom Response)" Scaling Factor −20…+20: negative = exponential (slow start), positive = logarithmic (fast start). Volume swells feel more natural around +4…+8.',
  'Use min/max to keep a sweep musical: e.g. Tensor blend 0–90 so it never goes fully wet, ACS1 volume 0–105 so toe is not louder than the preset level.',
  'CC51–54 sent to the MC8 engage expression presets 1–4; "Select Expression Message" swaps which messages are live (resets on power cycle).',
];
