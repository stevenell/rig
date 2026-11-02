/**
 * Bass routes for /bass. RC-505mkII menu paths and values are from the Owner's
 * Manual and the Parameter Guide (v04, firmware 1.3); page numbers refer to the
 * Parameter Guide.
 */
import { ACS1, POG3, pog3Load } from './pedal-presets.ts';

export interface Route {
  id: string;
  name: string;
  lede: string;
  path: string[];
  mc8?: string;
  steps: { title: string; items: string[] }[];
  unverified?: string[];
}

export const RC505_INPUT_NOTES = [
  'INST 1 and INST 2 each have L/MONO and R jacks. A mono source goes in L/MONO.',
  'MENU → INPUT → SETUP (p. 9): INST1/INST2 GAIN = INST (guitar/bass) or LINE (line-level gear); STEREO LINK INST1/INST2 ON = one setting for both jacks; PREFERENCE = SYSTEM or MEMORY (MEMORY needs WRITE).',
  'MENU → INPUT → EQ (p. 9), separate for INST1 L/R and INST2 L/R: LO/HI GAIN, LO-MID and HI-MID (freq, Q, gain), LEVEL, LO CUT (flat, 20–800 Hz), HI CUT (630 Hz–12.5 kHz, flat).',
  'MENU → INPUT → DYNAMICS (p. 10): INST 1 NS and INST 2 NS (noise suppressor during loop recording), 0–100, default 40.',
  'MENU → OUTPUT → ROUTING → INPUT/RHYTHM (p. 12): which outputs (MAIN, SUB 1, SUB 2, PHONES) hear each input live. INPUT THRU OFF mutes all live inputs.',
  'Per track, TRACK button → INPUT (p. 3): MIC 1/2, INST1 L/R, INST2 L/R, RHYTHM on/off for what that track records. Also PAN, PLAY LEVEL (0–200), FX on/off.',
  'Track FX (p. 6): 4 banks × FX A–D, INSERT = ALL or TRACK1–5. LPF, EQ and OCTAVE are available as both input and track FX (p. 34–39).',
];

export const ROUTES: Route[] = [
  {
    id: 'amp',
    name: 'Real bass → Fig Fumb → Rumble 25',
    lede: 'The bass rig: its own small chain into the Fender amp, away from the guitar board. The other real-bass route is RC-505 INST 2 (next), for looping and recording.',
    path: ['Schecter Stiletto Extreme-4', 'GTP7000 tuner', 'Stone Deaf Fig Fumb', 'Fender Rumble 25'],
    steps: [
      { title: 'Cables', items: ['Three 1/4" TS cables: bass → tuner IN, tuner OUT → Fig Fumb IN, Fig Fumb OUT → Rumble INPUT.'] },
      {
        title: 'Rumble 25',
        items: [
          'Start with VOLUME low, OVERDRIVE and CONTOUR off, BASS/MID/TREBLE at noon. The Fig Fumb does the dirt and the mid shaping.',
          'Fig Fumb starting point: Fuzz lower than on a passive bass (the Stiletto is active), Freq 500–800 Hz with some boost so the bass stays audible, Balance to match bypass.',
          'Headphones in the Rumble PHONES jack mute its speaker. AUX IN takes a phone for play-along.',
        ],
      },
      { title: 'Power', items: ['Tuner (9 V, 20 mA) and Fig Fumb (9 V, 55 mA), both center-negative: supply not decided, not on the CS11. Options on /power#bass-rig.'] },
    ],
    unverified: ['How the Stiletto\u2019s active output and the Fig Fumb settle together; the knob settings are starting points.'],
  },
  {
    id: 'real',
    name: 'Real bass → RC-505 INST 2',
    lede: 'Skips the pedalboard entirely; the RC-505 is the mixer, so the bass sits next to the guitar loops. The Fig Fumb can stay in line: run its OUT to INST 2 instead of the Rumble.',
    path: ['Bass', 'RC-505 INST 2 L/MONO', 'track (INPUT = INST2 only)', 'MAIN / PHONES'],
    steps: [
      { title: 'Cable', items: ['Bass → INST 2 L/MONO with a normal 1/4" TS cable. Leave INST 2 R empty (unplug the Volca for this).'] },
      {
        title: 'Input',
        items: [
          'MENU → INPUT → SETUP: INST2 GAIN = INST. STEREO LINK INST2 = ON.',
          'MENU → INPUT → EQ → INST2: SW ON, LO CUT 30–40 Hz, LO-MID 250 Hz −2 dB (Q 2), HI CUT ~5 kHz to taste.',
          'MENU → INPUT → DYNAMICS → INST 2 NS = 0–10 (the default 40 shortens sustain).',
          'MENU → OUTPUT → ROUTING → INPUT/RHYTHM: INST 2 ON for MAIN and PHONES (and SUB 1 if the Tribits are in use).',
        ],
      },
      {
        title: 'Track',
        items: [
          'Pick a bass track (e.g. 1). TRACK button → INPUT: INST2 L/R ON, INST1 and MICs OFF. The guitar tracks get the opposite (INST1 only).',
          'PAN center, PLAY LEVEL about 100–120. WRITE the memory.',
        ],
      },
    ],
    unverified: [
      'An active bass may clip the INST setting; switch to LINE if it distorts. (The spec lists 1 MΩ / 25 kΩ and +7 / +20 dBu as selectable; that INST and LINE map onto those pairs is inferred.)',
    ],
  },
  {
    id: 'fake',
    name: 'Fake bass from the guitar',
    lede: 'POG3 sub-octave only with the dry signal off, through the board into INST 1 like the guitar, and shaped on its own RC-505 track.',
    path: ['Avenger (neck, tone rolled off)', 'POG3 −1 oct only', 'ACS1 BASS preset (or bypassed)', 'RC-505 INST 1', 'bass track + Track FX'],
    mc8: 'Bank 36 BASS → A FAKE BASS (back with B GUITAR).',
    steps: [
      {
        title: 'Guitar',
        items: [
          'Avenger, neck pickup, tone rolled to about 2–3. Single notes; pick near the neck or thumb-pick for a rounder attack.',
          'Not on the C-7: −1 octave of low A is 27.5 Hz. On the Avenger, low E −1 = 41 Hz, a real bass E.',
        ],
      },
      {
        title: 'Board (the MC8 scene does this)',
        items: [
          'Ridge, Moho, Elipse and Tensor bypassed; NightSky off.',
          `POG3 preset ${POG3.fakeBass} loaded and on (CC81 = ${pog3Load(POG3.fakeBass)}), then DRY level 0 (CC111), −1 OCT 127 (CC113), −2 / +5th / +1 / +2 at 0 (CC112, 114–116). The explicit CCs make it work even before the preset is stored.`,
          `ACS1 BASS (PC ${ACS1.bass}): Fullerton clean, cab 2, LPF 3.5 kHz, gate off.`,
          'If it sounds thin, the guitar cab IR is cutting the lows: BASS → L ACS BYPASS takes the ACS1 out (B GUITAR turns it back on).',
        ],
      },
      {
        title: 'RC-505',
        items: [
          'Record on its own track with TRACK → INPUT = INST1 L/R only.',
          'Track FX bank A, MODE MULTI. FX A = EQ, INSERT = that track: LO +4 dB, LO-MID −3 dB at 250 Hz, HI-MID −6 dB, HIGH −10 dB.',
          'FX B = LPF, INSERT = that track: DEPTH 0 (no sweep), CUTOFF ~35, RESONANCE ~20.',
          'PLAY LEVEL about 120; the octave voice is quieter than the dry guitar.',
          'Alternative: the RC-505\u2019s own OCTAVE FX (−1OCT, MODE 2) on the guitar input, with the POG3 off.',
        ],
      },
    ],
    unverified: ['How convincing it sounds; single notes track best. EQ/LPF values are starting points.'],
  },
  {
    id: 'volca',
    name: 'Volca Keys synth bass',
    lede: 'Played or sequenced from the KeyStep, clocked by the MC8 like everything else, into INST 2.',
    path: ['MC8 clock (DIN)', 'POG3 → NightSky → RC-505 thru', 'KeyStep 37', 'Volca Keys', 'RC-505 INST 2 L/MONO'],
    mc8: 'Bank 36 BASS → C SYNTH GO (MIDI Start) / D SYNTH STOP. Tempo: TAP (G), a song bank, or SETUP C.',
    steps: [
      {
        title: 'Clock and notes',
        items: [
          'Already in the plan: KeyStep rear DIP clock = MIDI, channel 11; Volca Keys on channel 11, MIDI Clock Src = Auto.',
          'KeyStep sequencer or arp follows the MC8 clock and starts on SYNTH GO.',
          'Feed the Volca MIDI clock or a Sync In pulse, not both.',
        ],
      },
      {
        title: 'Volca sound (starting point)',
        items: ['VOICE = UNISON, OCTAVE 16\u2032, CUTOFF ~10 o\u2019clock, PEAK low, EG ATTACK 0, DECAY/RELEASE short, SUSTAIN mid, DELAY off. Volume about 75% (the output is a headphone jack).'],
      },
      {
        title: 'RC-505',
        items: [
          'Volca out (3.5 mm) → INST 2 L/MONO (3.5 mm → 1/4" TS cable).',
          'INST2 GAIN = LINE, INST 2 NS = 0, EQ LO CUT 30 Hz, HI CUT 5–8 kHz.',
          'Bass track INPUT = INST2 only, as for the real bass.',
        ],
      },
    ],
    unverified: [
      'Volca settings are a starting point.',
      'Both basses at once: STEREO LINK INST2 = OFF makes INST 2 L and R separate inputs (own EQ, own track INPUT switch), e.g. bass in L, Volca in R. A one-sided input may then sit on one side of the track; check and fix with track PAN.',
    ],
  },
];
