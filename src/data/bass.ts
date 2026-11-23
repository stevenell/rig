/**
 * Bass routes for /bass. RC-505mkII menu paths and values are from the Owner's
 * Manual and the Parameter Guide (v04, firmware 1.3); page numbers refer to the
 * Parameter Guide.
 */
import { ACS1, PITCH_FORK, POG3, pog3Load } from './pedal-presets.ts';
import { BANKS } from './mc8.ts';
import { bankButtonText, buttonText } from '../lib/mc8-keys.ts';

const planName = (bank: number, key: string): string => {
  const p = BANKS.find((b) => b.n === bank)?.presets.find((x) => x.key === key);
  if (!p) throw new Error(`MC8 plan has no button ${bank} ${key}`);
  return p.name;
};
/** "page 2, switch E (REAL BASS)": a button on bank 36 BASS, where the sentence names the bank. */
const sw = (key: string) => buttonText(key, planName(36, key));
/** "bank 1, page 2, switch B (MOHO)": a button on another bank. */
const bsw = (bank: number, key: string) => bankButtonText(bank, key, planName(bank, key));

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
    id: 'main',
    name: 'Bass through the main rig (Steven)',
    lede: `When Steven plays bass himself he uses the main rig, not the bass corner: the bass goes into the board like the guitar, lands on RC-505 INST 1 and gets looped there. MC8 bank 36 BASS, ${sw('M')} sets the board.`,
    path: ['Ibanez miKro (or the Stiletto)', 'patch bay → GTP7000', 'Pitch Fork+ / HM300 off', 'Ridge · Moho · Elipse · POG3 · Tensor off', 'ACS1 BASS (PC 18)', 'LVX off', 'desk NightSky off', 'RC-505 INST 1 → bass track'],
    mc8: `Bank 36 BASS, ${sw('M')}; back with ${sw('B')}. Use bank 36 for this: its FAKE BASS (page 1, switch A) is the guitar-only trick, REAL BASS is for an actual bass.`,
    steps: [
      {
        title: 'Which bass',
        items: [
          'Ibanez miKro GSRM20: passive, short-scale, so it hits the board at guitar level and needs no battery. The default for the main rig.',
          'Schecter Stiletto Extreme-4 works too, but it lives in the bass corner for other people and is active: start with its volume around 70% so it does not clip the ACS1 input. Bring it back to the corner afterwards.',
          'Tune with the board GTP7000 (chromatic, reads bass notes).',
        ],
      },
      {
        title: 'Board (REAL BASS does the MIDI part)',
        items: [
          `Pitch Fork+: OFF by default (step off it). Only for a half-step-down song (preset ${PITCH_FORK.halfDown}, same as the guitar); low-note tracking on a bass is not documented, so test before relying on it.`,
          'HM300: off (HM-2 lows on a bass are mud).',
          `Ridge and Moho: off. Optional fuzz bass: ${bsw(1, 'J')} for one part; fuzz thins the lows, so blend with a clean bass track on the RC-505 rather than playing it all fuzzed.`,
          `Elipse and Tensor: off. POG3: off by default (no sub on a real bass; 41 Hz is already the low E). For an octave-up course (8-string-bass sheen) press ${sw('N')}: preset ${POG3.octUp} with the dry full and +1 at about 35%; recipe on /gear/pog3/settings#bass8.`,
          `ACS1: on, BASS (PC ${ACS1.bass}): Fullerton clean, cab 2, LPF 3.5 kHz. If ${sw('L')} left it bypassed, REAL BASS turns it back on.`,
          `Gate: off. A bass rings and decays slowly, and threshold 7.3 (the guitar scenes\u2019 default) would chop the tail. ${bsw(36, 'O')} sets 7.3 if you want it.`,
          `LVX and NightSky: off (REAL BASS sends both off). A small room with ${bsw(1, 'N')}, or the LVX with ${bsw(1, 'U')}, is fine for ambient bass lines; long tails and echoes blur the low end.`,
        ],
      },
      {
        title: 'RC-505 looping',
        items: [
          'The bass arrives on INST 1 like the guitar. Pick a bass track (e.g. TRK1): TRACK → INPUT = INST1 L/R only, PAN center, PLAY LEVEL 100–120.',
          'Shape that track, not the shared INST 1 input: Track FX EQ (LO +2 dB, LO-MID −3 dB at 250 Hz), INSERT = that track. The input EQ on INST 1 would also change the guitar.',
          `Record the bass loop first, press ${sw('B')}, swap to the guitar and layer on top. On bank 36, ${sw('E')}, ${sw('F')}, ${sw('I')}, ${sw('J')} and ${sw('K')} are the same ASSIGNs as the LOOPER bank.`,
          'INST 1 NS stays at 0, as for the guitar.',
        ],
      },
    ],
    unverified: [
      'How the Pitch Fork+ tracks bass notes (EHX gives no low-range figure).',
      'ACS1 BASS was voiced for the fake bass (POG3 −1 octave of a guitar); a real bass may want the LPF higher or the Out EQ HPF at 30–40 Hz. Adjust on the pedal and save the slot.',
    ],
  },
  {
    id: 'amp',
    name: 'Bass corner: Stiletto → Fig Fumb → Rumble 25',
    lede: 'Across the room and mostly for other people: its own small chain into the Fender amp, with its own power. Nothing in it is on the pedalboard, the board supply or the MC8.',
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
      { title: 'Power', items: ['Its own power, never the board supply. Tuner (9 V, 20 mA) and Fig Fumb (9 V, 55 mA), both center-negative: which adapter is not decided yet. Options on /power#bass-rig.'] },
    ],
    unverified: ['How the Stiletto\u2019s active output and the Fig Fumb settle together; the knob settings are starting points.'],
  },
  {
    id: 'real',
    name: 'Real bass → RC-505 INST 2 (no board)',
    lede: 'The board-free alternative to the main-rig route: straight into the RC-505, which is the mixer, so the bass sits next to the guitar loops on its own input. Handy for bass and guitar loops in one take without re-plugging.',
    path: ['Bass', 'RC-505 INST 2 L/MONO', 'track (INPUT = INST2 only)', 'MAIN / PHONES'],
    steps: [
      { title: 'Cable', items: ['Bass → INST 2 L/MONO with a normal 1/4" TS cable. Leave INST 2 R empty: unplug the Volca Mix cables from INST 2 for this.'] },
      {
        title: 'Input',
        items: [
          'MENU → INPUT → SETUP: INST2 GAIN = INST. STEREO LINK INST2 = ON.',
          'MENU → INPUT → EQ → INST2: SW ON, LO CUT 30–40 Hz, LO-MID 250 Hz −2 dB (Q 2), HI CUT ~5 kHz to taste.',
          'MENU → INPUT → DYNAMICS → INST 2 NS = 0–10 (the default 40 shortens sustain).',
          'MENU → OUTPUT → ROUTING → INPUT/RHYTHM: INST 2 ON for MAIN (the Kalis) and PHONES.',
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
    mc8: `Bank 36 BASS, ${sw('A')}; back with ${sw('B')}.`,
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
          'Ridge, Moho, Elipse, Tensor and LVX bypassed; NightSky off.',
          `POG3 preset ${POG3.fakeBass} loaded and on (CC81 = ${pog3Load(POG3.fakeBass)}), then DRY level 0 (CC111), −1 OCT 127 (CC113), −2 / +5th / +1 / +2 at 0 (CC112, 114–116). The explicit CCs make it work even before the preset is stored.`,
          `ACS1 BASS (PC ${ACS1.bass}): Fullerton clean, cab 2, LPF 3.5 kHz, gate off.`,
          `If it sounds thin, the guitar cab IR is cutting the lows: on bank 36, ${sw('L')} takes the ACS1 out; ${sw('B')} turns it back on.`,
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
    name: 'Volca Bass synth bass',
    lede: 'The Volca Bass on its own sequencer or played from the KeyStep, clocked by the MC8 like everything else, through the Volca Mix into INST 2.',
    path: ['MC8 clock (DIN)', 'POG3 → LVX → NightSky → RC-505 thru', 'KeyStep 37 mk2', 'Thru5 WC THRU 2', 'Volca Bass (ch 12)', 'Volca Mix', 'RC-505 INST 2 L/R'],
    mc8: `Bank 36 BASS, ${sw('C')} for MIDI Start, ${sw('D')} to stop. Tempo: ${sw('G')}, a song bank, or ${bsw(30, 'C')}.`,
    steps: [
      {
        title: 'Clock and notes',
        items: [
          'Already in the plan: KeyStep Clock Receive = Auto, Clock and Transport Send On; Volca Bass on channel 12, MIDI Clock Src = Auto.',
          'Its own sequence starts on SYNTH GO. To play it from the KeyStep instead, set the KeyStep Output to 12 and load an empty Bass memory.',
          'Feed the Volca MIDI clock or a Sync In pulse, not both.',
        ],
      },
      {
        title: 'Volca sound (starting point)',
        items: ['Recipes on /learn/synth/bass: "Round sub" for under a real bass part, "Plucky eighths" or "Fifth stack" to double riffs. VOLUME around noon (the output is a headphone jack).'],
      },
      {
        title: 'RC-505',
        items: [
          'Volca Bass → Volca Mix mono 2 → RCA → RC-505 INST 2 L/MONO + R (owned 2× RCA → 2× 1/4" TS).',
          'INST2 GAIN = LINE, STEREO LINK INST2 on, INST 2 NS = 0, EQ LO CUT 30 Hz.',
          'Bass track INPUT = INST2 only, as for the real bass. Mute the Keys and Drum on the Mix while recording it.',
        ],
      },
    ],
    unverified: [
      'Recipe settings are a starting point.',
      'Real bass and Volca Bass at once: both want INST 2 unless the real bass goes through the board into INST 1 (/bass#main). Otherwise record them one after the other, or use STEREO LINK INST2 = OFF with the bass in L and the Volca Mix left plug in R (check track PAN).',
    ],
  },
];
