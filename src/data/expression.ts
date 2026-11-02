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
    jack: '1/4" EXP (mode: Expression, factory default)',
    wiring: 'TRS',
    pot: '≥ 25k (Strymon)',
    exP: 'Weak — 10k may not reach full range / calibrate',
    hotone: 'Best match (made for 25k Strymon inputs)',
    midiAlt: 'CC100, only when MIDI Expression (CC60) is ON in that preset',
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
    jack: '4 Omniports (Voltage Divider for TRS)',
    wiring: 'Tip = wiper',
    pot: '10k ideal, 10–25k fine; > 25k may jitter (lower Sensitivity)',
    exP: 'Ideal',
    hotone: 'Fine',
    midiAlt: 'Sends CC to many devices at once with min/max + curve (Custom Response −20…+20)',
  },
];

export const PLACEMENTS = [
  {
    title: 'EX-P → MC8 Omniport 3 (recommended)',
    body: 'The 10k EX-P is exactly what the MC8 wants, and the Tensor can only get expression over MIDI (its CTRL jack is the MIDI input). Per-bank targets: HOME = ACS1 volume swell, LOOPER = RC-505 current-track level, TEXTURE = Tensor morph (CC4), METAL = POG3 warp/whammy (CC4, with WHAMMY on), HARDCORE / GRUNGE / DOOM / PUNK / BASS = ACS1 volume swell.',
    settings: [
      'EX-P bottom switch: "M-Audio"; side range knob fully counter-clockwise.',
      'MC8: Controller Settings → Configure Omniports → 3 = Expression → restart → E+H → Calibrate (Voltage Divider, heel → Next, toe → Next).',
      'Sensitivity: High (drop to Medium if values jitter).',
    ],
  },
  {
    title: 'Hotone 25K → NightSky EXP jack (recommended)',
    body: 'Impedance-matched to Strymon, zero MIDI setup, and the heel/toe morph is saved inside each NightSky preset. Classic ambient move: heel = dry-ish room, toe = huge shimmer with longer decay and higher mix.',
    settings: [
      'NightSky globals: EXP jack mode = Expression (green, factory default).',
      'Per preset: hold PRESET 1 + 8 → heel: set knobs → toe: set knobs → press any preset to save.',
      'Starter morph: heel MIX 25% / DECAY 30% / SHIMMER off → toe MIX 70% / DECAY 90% / SHIMMER level 60%.',
      'Optional: the Hotone\u2019s passive volume path (100k) can sit between the POG3 and the Tensor for swells into the ambience — but it moves together with the EXP, so try it before committing.',
    ],
  },
  {
    title: 'Alternative: Hotone → MC8 Omniport 4',
    body: 'Use when one pedal should sweep several things at once, e.g. the "Big swell" on bank 3: NightSky CC100 + Tensor blend CC23 (0–90) + POG3 CC4. Needs NightSky CC60 ON (sent on bank enter).',
    settings: ['Omniport 4 = Expression, calibrate.', 'In each bank, Exp preset 4 holds the targets.'],
  },
  {
    title: 'Alternative: EX-P straight into a Kernom (drive morph)',
    body: 'The Kernom full-knob morph (e.g. Ridge clean-boost heel → saturated lead toe) is only reachable with a pedal in its own EXP jack. Worth it if you find yourself wanting gain sweeps more than Tensor morphing.',
    settings: ['Set the heel/toe sounds per MIDI preset (hold both switches → PRESET = heel, ON/OFF = toe).'],
  },
];

export const CURVE_NOTES = [
  'MC8 "Expression CC (Linear Response)" = straight min→max.',
  'MC8 "Expression CC (Custom Response)" Scaling Factor −20…+20: negative = exponential (slow start), positive = logarithmic (fast start). Volume swells feel more natural around +4…+8.',
  'Use min/max to keep a sweep musical: e.g. Tensor blend 0–90 so it never goes fully wet, ACS1 volume 0–105 so toe is not louder than the preset level.',
  'CC51–54 sent to the MC8 engage expression presets 1–4; "Select Expression Message" swaps which messages are live (resets on power cycle).',
];
