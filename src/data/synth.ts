/**
 * /learn/synth content: synth basics on the Volca Keys, patch recipes, KeyStep 37 mk2
 * how-tos, rig integration and gear ideas. Original writing; facts checked
 * against the KeyStep 37 mk2 manual 1.1.0 + Arturia's mk2 FAQ and the Volca Keys
 * owner's manual + MIDI implementation in the manuals library (docs/manuals/keystep37, volca-keys).
 * Volca Bass and Drum content: ./volca.ts.
 */
import type { GenreTag, PatchRole, Recipe, Role } from '../lib/synth';

// ───────────────────────────── Basics ─────────────────────────────

export interface Concept {
  id: string;
  name: string;
  plain: string;
  hear: string;
  /** Which Volca Keys control does it (or "not on the Volca"). */
  volca: string;
  try?: string;
}

export const CONCEPTS: Concept[] = [
  {
    id: 'oscillator',
    name: 'Oscillator (VCO)',
    plain: 'The part that makes the raw tone, like a string vibrating. Everything after it only shapes that tone.',
    hear: 'On its own: a steady, buzzy note with no character yet.',
    volca: 'Three VCOs. The VOICE knob decides how the three are used; OCTAVE picks the register (32′ is lowest, 1′ highest, 8′ is "normal").',
    try: 'Hold one key and turn OCTAVE: same note, six registers.',
  },
  {
    id: 'waveform',
    name: 'Waveform',
    plain: 'The shape of the vibration. A saw wave is bright and buzzy (lots of harmonics, like a bowed string); a square wave is hollow (like a clarinet).',
    hear: 'Saw = brassy and full. Square = hollow, woody.',
    volca: 'Not a separate knob: POLY, UNISON, OCTAVE and FIFTH use saw waves; the two RING modes use square waves ring-modulated together.',
  },
  {
    id: 'filter',
    name: 'Filter cutoff',
    plain: 'A low-pass filter is a tone knob that removes highs. Cutoff is where it starts cutting. It is the single most important knob on most synths.',
    hear: 'Turn it down: dark, muffled, "under a blanket". Up: bright and open.',
    volca: 'CUTOFF in the VCF section (a 12 dB/oct low-pass).',
    try: 'Play a chord and sweep CUTOFF slowly from min to max. That sweep is half of all synth music.',
  },
  {
    id: 'resonance',
    name: 'Resonance',
    plain: 'Boosts a narrow band right at the cutoff point, so the filter "sings" or whistles as it moves.',
    hear: 'Low: smooth. High: nasal, squelchy, vowel-like ("wow"). This plus a cutoff sweep is the acid sound.',
    volca: 'PEAK (VCF section). It is the one sound knob with no MIDI CC, so only your hand can move it.',
  },
  {
    id: 'envelope',
    name: 'Envelope (ADSR)',
    plain: 'How a note changes over time after you press a key: Attack (fade-in time), Decay (fall to the hold level), Sustain (hold level while the key is down), Release (fade-out after you let go).',
    hear: 'Fast attack + short decay + zero sustain = pluck. Slow attack + high sustain = swell/pad. Like picking a string vs. a volume-pedal swell.',
    volca: 'One envelope (EG): ATTACK, DECAY/RELEASE (one knob sets both), SUSTAIN. It always shapes the volume; VCF EG INT sends it to the filter and the VCO section\u2019s EG INT sends it to pitch.',
    try: 'Set SUSTAIN to min and DECAY/RELEASE to 9:00, then raise VCF EG INT: every note gets a "pew" of brightness.',
  },
  {
    id: 'lfo',
    name: 'LFO',
    plain: 'Low Frequency Oscillator: a slow, invisible wobble that moves another knob for you, over and over.',
    hear: 'On pitch: vibrato or seasick warble. On the filter: a slow "breathing" or a rhythmic wah.',
    volca: 'RATE (speed), PITCH INT (amount on pitch), CUTOFF INT (amount on the filter). Shape: FUNC + SAW / TRI / SQR. FUNC + TRIGGER SYNC restarts it on each note.',
  },
  {
    id: 'vca',
    name: 'VCA (amplifier)',
    plain: 'The volume stage at the end. On most synths the envelope drives it, which is why a note fades in and out.',
    hear: 'You hear it as the note\u2019s volume shape, not as a tone.',
    volca: 'No knob of its own: the EG drives it. VOLUME is the output level; MIDI CC 11 (Expression) is a MIDI-only level control.',
  },
  {
    id: 'glide',
    name: 'Portamento / glide',
    plain: 'The pitch slides from the last note to the next instead of jumping, like a slide guitar.',
    hear: 'Short: a subtle "scoop" into notes. Long: big swoops between notes.',
    volca: 'PORTAMENTO (VCO section). In POLY, chords smear into each other, which is lovely for shoegaze.',
  },
  {
    id: 'detune',
    name: 'Detune',
    plain: 'Pushes the oscillators slightly out of tune with each other. Two near-identical pitches beat against each other like a 12-string or a chorus pedal.',
    hear: 'A little: wide and lush. A lot: sour and seasick. At max on the Volca, the outer voices are about a semitone apart.',
    volca: 'DETUNE (VCO section). In the RING modes it changes the metallic overtones instead.',
  },
  {
    id: 'voicing',
    name: 'Mono, unison, poly',
    plain: 'Poly plays chords (each note gets a voice). Mono plays one note at a time. Unison stacks every voice on one note for a huge single line.',
    hear: 'Poly = chords. Unison = one fat note, like doubling a riff three times.',
    volca: 'VOICE knob: POLY (3-note chords), UNISON (all 3 on one note), OCTAVE (2 + one an octave up), FIFTH (2 + one a fifth up, a power chord from one key), UNISON RING and POLY RING (metallic). The Volca has one shared filter and envelope, so it is "paraphonic": a new note restarts the envelope for all of them.',
  },
  {
    id: 'ringmod',
    name: 'Ring modulation',
    plain: 'Multiplies two tones together, which produces new, out-of-tune overtones. Think bells, gongs, robots.',
    hear: 'Clangy and metallic; sounds out of key on purpose.',
    volca: 'VOICE = UNISON RING or POLY RING. DETUNE then sets how clangy it is.',
  },
  {
    id: 'delay',
    name: 'Delay',
    plain: 'Echo. Time is the gap between repeats; feedback is how many repeats.',
    hear: 'Short time = slapback or metallic flutter. Long = rhythmic echoes.',
    volca: 'DELAY TIME and FEEDBACK. FEEDBACK also sets how loud the echo is, so fully left = no delay. FUNC + TEMPO DELAY locks the time to the tempo (the MC8 clock).',
  },
  {
    id: 'arp-vs-seq',
    name: 'Arpeggiator vs. sequencer',
    plain: 'An arpeggiator plays the notes you are holding one at a time in a pattern (like fingerpicking a held chord). A sequencer plays back a line you recorded, step by step, on a loop.',
    hear: 'Arp = changes as soon as you change the chord. Sequence = the same line every time until you transpose it.',
    volca: 'Use the KeyStep for both: the Seq and Arp buttons, top left. The Volca has its own 16-step loop sequencer too (REC/PLAY, FLUX, motion), but the KeyStep\u2019s is easier and follows the MC8.',
  },
];

export const GLOSSARY: { term: string; means: string }[] = [
  { term: 'acid bass', means: 'Squelchy resonant bass from a TB-303 (or clone): high resonance, filter swept by hand, slides between notes.' },
  { term: 'supersaw', means: 'Many detuned saw waves stacked: the giant trance/synthwave lead or pad. On the Volca: UNISON + DETUNE.' },
  { term: 'PWM pad', means: 'Pulse-width modulation: a square wave whose shape is wobbled by an LFO, giving a chorused, string-like pad. The Volca cannot do PWM; DETUNE + slow LFO gets close.' },
  { term: 'sidechain pump', means: 'A pad or bass that ducks in volume on every kick, so it "breathes" in time. Usually a compressor keyed from the kick.' },
  { term: 'Berlin school sequence', means: '1970s Tangerine Dream / Klaus Schulze style: a hypnotic 8th- or 16th-note sequence with the filter slowly opened and closed by hand.' },
  { term: 'drone', means: 'One sustained note or chord that barely changes, with slow movement in tone. Core of ambient and doom.' },
  { term: 'patch notes', means: 'Written-down knob settings for a sound, so you can rebuild it on a synth without memory (like the Volca).' },
  { term: 'init patch', means: 'A neutral starting sound with every effect off. Recipes here start from one (see the top of Recipes).' },
  { term: 'paraphonic', means: 'Several pitches at once, but sharing one filter and one envelope (the Volca Keys). Chords swell and close together.' },
  { term: 'filter envelope', means: 'An envelope that moves the cutoff on each note: the "pew" or "bwow" of plucks and basses.' },
  { term: 'self-oscillation', means: 'Resonance so high the filter whistles on its own. Searchable for weird sci-fi tones.' },
  { term: 'ring mod bell', means: 'Ring modulation with a fast decay: tuned-percussion and gamelan sounds.' },
  { term: 'arpeggiator patterns', means: 'Up, down, up-down, random, order played. Search "arp ideas" with your synth\u2019s name.' },
  { term: 'step sequencer basics', means: 'How to program steps, rests, ties and length. Search "KeyStep 37 mk2 sequencer tutorial".' },
  { term: 'motion sequencing', means: 'Recording knob moves into a loop (the Volca\u2019s own sequencer can do this).' },
  { term: 'CV/Gate', means: 'Analog control: a voltage for pitch (1 V/oct) plus an on/off gate. How the KeyStep plays modular and semi-modular synths.' },
  { term: 'MIDI clock sync', means: 'Keeping every box at one tempo. Here the MC8 sends it and everything follows.' },
  { term: 'Volca Keys patches', means: 'Search this for other players\u2019 knob photos and ideas.' },
  { term: 'shoegaze synth pad', means: 'Wide detuned pad drowned in reverb and modulation, often under fuzz guitars.' },
  { term: 'synthwave bass', means: '80s-style driving 8th-note bass, usually a plucky saw with a filter envelope.' },
  { term: 'post-rock synth swell', means: 'Slow-attack pads and drones that build under tremolo-picked guitars.' },
  { term: 'industrial synth', means: 'Distorted, metallic, percussive synth parts (ring mod, noise, short decays) over heavy riffs.' },
  { term: 'hoketus', means: 'One repeated note whose tone you change by hand (cutoff, decay). Arturia\u2019s own arp tip.' },
  { term: 'sound design for beginners', means: 'General video lessons on building patches from scratch; pick one using a subtractive synth.' },
];

// ───────────────────────────── Recipes ─────────────────────────────

export const RECIPES: Recipe[] = [
  {
    id: 'sub-bass',
    name: 'Sub / mono bass',
    roles: ['bass'],
    genres: ['ambient', 'shoegaze', 'post-rock', 'heavy', 'industrial'],
    voice: 'UNISON',
    octave: "16'",
    knobs: { detune: 7.5, cutoff: 9, peak: 7.5, vcfEg: 8, decay: 11, sustain: 3, delayFeedback: 7 },
    play: [
      'Single notes only: the root of each guitar chord, low on the KeyStep (Oct − once).',
      'Hold notes for the full bar; let the guitar carry the movement.',
      'For a deeper sub, set OCTAVE to 32′ and keep CUTOFF under 9:00.',
    ],
    why: 'UNISON stacks all three oscillators on one note, so even a single key is thick. A low cutoff removes the buzz, leaving the part you feel rather than hear. No delay keeps the low end tight under fuzz.',
    tips: ['Into the RC-505, cut below 30–40 Hz (INST 2 EQ LO CUT) so the Kali monitors are not wasting power on rumble.'],
    search: ['sub bass synth basics', 'Volca Keys bass'],
  },
  {
    id: 'pluck-bass',
    name: 'Plucky bass',
    roles: ['bass'],
    genres: ['synthwave', 'post-rock', 'industrial'],
    voice: 'UNISON',
    octave: "16'",
    knobs: { detune: 8, cutoff: 8, peak: 10, vcfEg: 1, decay: 9, sustain: 7 },
    play: [
      'Straight 8th notes on the root ("chug" like palm-muted guitar), or a KeyStep sequence at 1/8 with Gate 30–50%.',
      'Lower DECAY/RELEASE for tighter plucks, raise it for longer "bwow" notes.',
    ],
    why: 'With SUSTAIN at zero every note dies away on its own, and VCF EG INT opens the filter for just a moment at the start of each note. That short burst of brightness is the "pluck".',
    search: ['synthwave bass tutorial', 'filter envelope pluck bass'],
  },
  {
    id: 'acid',
    name: 'Acid-ish bass',
    roles: ['bass'],
    genres: ['industrial', 'synthwave'],
    voice: 'UNISON',
    octave: "16'",
    knobs: { portamento: 8.5, cutoff: 8, peak: 2, vcfEg: 12.5, decay: 10, sustain: 8 },
    func: ['Optional: FUNC + STEP TRIGGER off so tied notes slide without re-plucking.'],
    play: [
      'A 16-step KeyStep sequence at 1/16 with a few rests and octave jumps (step-record it; see KeyStep).',
      'While it loops, slowly ride CUTOFF and DECAY/RELEASE by hand. That hand movement is the actual acid technique.',
      'Swing 54–57% on the KeyStep (long-press Tempo → Swing) makes it groove.',
    ],
    why: 'High PEAK makes the filter squelch, VCF EG INT gives every note a "wow", and a little PORTAMENTO adds the slide. It is "acid-ish": the Volca has a gentler 12 dB filter and no accent, so a real TD-3 or TB-03 gets closer.',
    search: ['acid bass 303', 'acid house bassline programming'],
  },
  {
    id: 'warm-pad',
    name: 'Warm pad',
    roles: ['pad'],
    genres: ['ambient', 'shoegaze', 'post-rock', 'synthwave'],
    voice: 'POLY',
    octave: "8'",
    knobs: { detune: 9, cutoff: 11, peak: 8, vcfEg: 9, lfoRate: 9, lfoCutoff: 9, attack: 1, decay: 2, sustain: 4, delayTime: 1, delayFeedback: 11 },
    func: ['LFO wave: FUNC + TRI.'],
    play: [
      'Three-note chords (the Volca has three voices). Press all three at once: adding a note later restarts the envelope for the whole chord.',
      'Change chords slowly, once a bar or less. Lift your hand fully between chords so the swell restarts.',
      'Hands-free: step-record the chord tied across 16 steps on the KeyStep, or loop it on the RC-505.',
    ],
    why: 'Slow ATTACK fades each chord in like a volume swell, high SUSTAIN holds it, and long DECAY/RELEASE lets it fade out gently. Light DETUNE and a slow LFO on the filter give it movement, and the delay smears the edges.',
    tips: ['The Volca ignores sustain-pedal messages (not in its MIDI chart), so the KeyStep sustain input will not hold it.'],
    search: ['warm analog pad', 'Volca Keys pad'],
  },
  {
    id: 'shoegaze-wash',
    name: 'Shoegaze / ambient wash (through the pedals)',
    roles: ['pad', 'fx'],
    genres: ['shoegaze', 'ambient', 'post-rock'],
    voice: 'POLY',
    octave: "8'",
    knobs: { detune: 10.5, portamento: 9, cutoff: 1, lfoRate: 8, lfoPitch: 8, attack: 11, decay: 3, sustain: 5, volume: 10 },
    func: ['LFO wave: FUNC + TRI (a slow pitch warble like a worn tape).'],
    route: [
      'Volca out → the board\u2019s patch-bay input (in place of the guitar). The whole chain is then yours: tuner → Pitch Fork+ → … → Moho → Elipse → POG3 → Tensor → ACS1 → LVX → NightSky → RC-505.',
      'Start with Volca VOLUME around 10:00: it is hotter than a guitar.',
      'Moho fuzz at low gain (or off), Elipse on a slow chorus or vibrato, Tensor on reverse or hold, NightSky long and bright. Leave the Volca delay off and let the NightSky do the space.',
      'ACS1 on a clean preset; its cab simulation darkens the synth, which often suits shoegaze.',
    ],
    play: ['Slow, open chords (add a 9th or a 4th instead of a 3rd). Glide between them; PORTAMENTO smears each change.'],
    why: 'Wide DETUNE and a slow pitch LFO make the chord seasick and blurry before any pedal touches it. Then the fuzz adds grit and the modulation and reverb turn it into a wall.',
    tips: ['See Rig for levels and the "into the pedals" cautions.'],
    search: ['shoegaze synth pad', 'synth through guitar pedals'],
  },
  {
    id: 'lead',
    name: 'Fat glide lead',
    roles: ['lead'],
    genres: ['synthwave', 'post-rock', 'shoegaze', 'heavy'],
    voice: 'UNISON',
    octave: "8'",
    knobs: { detune: 9, portamento: 10, cutoff: 12, peak: 10, vcfEg: 10, lfoRate: 1.5, decay: 1, sustain: 3, delayTime: 12, delayFeedback: 10 },
    func: ['LFO wave: FUNC + TRI. LFO PITCH INT stays at min: map the KeyStep Mod strip to CC 47 for vibrato on demand (KeyStep: encoder → MIDI → ModWheel CC).'],
    play: [
      'Single-note melodies, played legato (next key down before you lift the last) so PORTAMENTO glides.',
      'Use the KeyStep pitch strip for bends, like a guitar bend.',
    ],
    why: 'UNISON with some DETUNE is a mini supersaw, PORTAMENTO makes it sing between notes, and a little delay gives it a tail. Vibrato on the Mod strip means it is only there when you ask for it.',
    search: ['supersaw lead', 'synth lead with glide'],
  },
  {
    id: 'arp-pluck',
    name: 'Pluck for arps',
    roles: ['arp'],
    genres: ['synthwave', 'ambient', 'post-rock'],
    voice: 'OCTAVE',
    octave: "8'",
    knobs: { detune: 8, cutoff: 10, peak: 11, vcfEg: 12, decay: 9, sustain: 7, delayTime: 12, delayFeedback: 12 },
    func: ['FUNC + TEMPO DELAY on: the echoes lock to the MC8 tempo.'],
    play: ['KeyStep Arp: Up (Shift + Arp Mode 1), Time Division 1/16, Gate around 50%, Hold on. Hold a three-note chord, then let go.'],
    why: 'OCTAVE mode adds a voice an octave up, so each single arp note has a sparkle. The short filter envelope makes each note a distinct "pip", and the tempo-locked delay fills the gaps in time.',
    search: ['synth arpeggio pluck', 'KeyStep 37 mk2 arpeggiator'],
  },
  {
    id: 'berlin',
    name: 'Berlin school sequence',
    roles: ['arp', 'bass'],
    genres: ['ambient', 'synthwave', 'post-rock'],
    voice: 'UNISON',
    octave: "16'",
    knobs: { cutoff: 9, peak: 12, vcfEg: 11, lfoRate: 7.5, lfoCutoff: 9, decay: 9.5, sustain: 7, delayTime: 1, delayFeedback: 10 },
    func: ['LFO wave: FUNC + TRI.', 'FUNC + TEMPO DELAY on.'],
    play: [
      'A 16-step KeyStep sequence at 1/16: root, root, octave, fifth, root, flat seven, … mostly the same note.',
      'Transpose it with one finger every 4 or 8 bars (KeyStep Hold on, tap a new root; see the transpose trick).',
      'Open CUTOFF very slowly over a minute, then close it again.',
    ],
    why: 'A fast, repetitive line becomes hypnotic when its tone, not its notes, changes. The slow LFO on the filter does some of the sweeping for you.',
    search: ['Berlin school sequence', 'Tangerine Dream sequencer technique'],
  },
  {
    id: 'drone',
    name: 'Drone',
    roles: ['pad', 'fx'],
    genres: ['ambient', 'heavy', 'post-rock'],
    voice: 'FIFTH',
    octave: "16'",
    knobs: { detune: 10, cutoff: 10, peak: 11, lfoRate: 7.5, lfoCutoff: 10, attack: 1, decay: 3, sustain: 5, delayTime: 3, delayFeedback: 1 },
    func: ['LFO wave: FUNC + TRI.'],
    play: [
      'One key, held forever. Easiest: lay something light on a KeyStep key (real keys, unlike the Volca\u2019s touch strip). Or step-record one note tied across all 64 steps.',
      'Play the song\u2019s root; play guitar over it. Move CUTOFF, DETUNE and PEAK slowly by hand.',
    ],
    why: 'FIFTH gives root + fifth from one key, DETUNE makes the voices beat slowly against each other, and a very slow LFO breathes the filter. High delay feedback blurs it into one sustained mass.',
    tips: ['FEEDBACK past about 1:00 can build up on its own: keep a hand near it.'],
    search: ['ambient drone synth', 'doom drone'],
  },
  {
    id: 'fifth-power',
    name: '"Fifth" power-synth',
    roles: ['bass', 'lead'],
    genres: ['heavy', 'industrial', 'synthwave', 'post-rock'],
    voice: 'FIFTH',
    octave: "16'",
    knobs: { detune: 8, cutoff: 12, peak: 9, vcfEg: 11, decay: 12, sustain: 3 },
    play: [
      'Play the guitar riff\u2019s root notes: each key sounds a power chord.',
      'Double a palm-muted HM300 or Ridge riff an octave down, or play it alone as a synth riff.',
    ],
    why: 'FIFTH mode is a power chord from one finger, so it locks with distorted guitar. The filter envelope adds a bite on each note without turning it to mush.',
    search: ['synth doubling guitar riff', 'industrial synth riff'],
  },
  {
    id: 'noise-hit',
    name: 'Percussive / noise hit',
    roles: ['fx'],
    genres: ['industrial', 'heavy', 'ambient'],
    voice: 'UNISON RING',
    octave: "4'",
    knobs: { detune: 5, vcoEg: 2, cutoff: 1, peak: 1, vcfEg: 2, lfoRate: 5, lfoPitch: 12, decay: 8, sustain: 7, delayTime: 8.5, delayFeedback: 11 },
    func: ['LFO wave: FUNC + SQR (fastest rate adds grit).'],
    play: ['KeyStep sequence with lots of rests: hits on 2 and 4, or off-beats under a riff. Try Swing 57%.'],
    why: 'The Volca has no noise generator, so this fakes one: ring modulation at max DETUNE is already clangy, the EG sweeps the pitch down for a "zap", a fast square LFO scrambles the pitch, and a very short decay makes it a hit instead of a note.',
    tips: ['Different keys give different metals: try the same sequence transposed.'],
    search: ['synth percussion sound design', 'industrial metallic percussion synth'],
  },
  {
    id: 'ring-bell',
    name: 'Ring-mod bell',
    roles: ['lead', 'fx'],
    genres: ['ambient', 'post-rock', 'shoegaze'],
    voice: 'UNISON RING',
    octave: "8'",
    knobs: { detune: 11, cutoff: 1, peak: 8, vcfEg: 9, decay: 2, sustain: 7, delayTime: 1, delayFeedback: 12 },
    play: [
      'Sparse single notes high up (Oct + once or twice), or the KeyStep arp on Random at 1/8.',
      'Sweep DETUNE slowly to change the bell from glass to gong.',
    ],
    why: 'Ring mod adds inharmonic overtones like a struck bell; zero SUSTAIN with a long DECAY/RELEASE means each note rings and fades like one. In the RING modes DETUNE is the "which bell" knob.',
    tips: ['Lovely through the NightSky; see the wash recipe for routing.'],
    search: ['ring modulation bell', 'gamelan synth'],
  },
  {
    id: 'brass-stab',
    name: '80s poly stab',
    roles: ['pad', 'lead'],
    genres: ['synthwave', 'post-rock'],
    voice: 'POLY',
    octave: "8'",
    knobs: { detune: 10, cutoff: 9, peak: 9, vcfEg: 2, attack: 8, decay: 11, sustain: 1, delayTime: 11, delayFeedback: 9 },
    play: ['Short three-note chord stabs on the off-beat, or long chords with a light KeyStep chord strum (Strum around 60 ms, type Up).'],
    why: 'A slightly slow attack plus a strong filter envelope gives the "bwaah" of 80s brass, and DETUNE makes three voices sound like more.',
    search: ['synthwave brass', '80s synth stab'],
  },
];

// ───────────────────────────── KeyStep 37 mk2 ─────────────────────────────

export interface Howto {
  id: string;
  title: string;
  lede?: string;
  steps: string[];
  notes?: string[];
}

/** Manual 1.1.0 numbering: Shift + the 16 keys labelled Arp Mode, or knob 1 with Control lit. */
export const ARP_MODES: { name: string; display: string; does: string; use: string }[] = [
  { name: 'Up', display: 'Mode 1', does: 'Lowest held note to highest, then starts again.', use: 'Rising, driving arps; the classic.' },
  { name: 'Down', display: 'Mode 2', does: 'Highest to lowest.', use: 'Falling, melancholy figures.' },
  { name: 'UpDown', display: 'Mode 3', does: 'Up, then back down, on a loop.', use: 'Rolling back-and-forth, like fingerpicking.' },
  { name: 'Random', display: 'Mode 4', does: 'Held notes in random order.', use: 'Ambient sparkle; bells.' },
  { name: 'Order', display: 'Mode 5', does: 'Notes in the order you pressed them.', use: 'Your own melody, looped.' },
  { name: 'Poly', display: 'Mode 6', does: 'Every held note at once, repeated as a chord.', use: 'Pulsing chords under guitar (three notes on the Volca).' },
  { name: 'Short 1–2', display: 'Modes 7–8', does: 'Generative: single short notes. 7 hits every step; 8 leaves gaps.', use: 'Busy sequencer-style lines from a held chord.' },
  { name: 'Long 1–3', display: 'Modes 9–11', does: 'Generative: 9 is sparse; 10 dense and mostly short; 11 dense with long notes.', use: 'Melodies that wander but stay in your chord.' },
  { name: 'Poly 1–4', display: 'Modes 12–15', does: 'Generative with chords: from single notes plus short stabs (12) to long chords with tails (15).', use: 'Rhythmic chord parts; keep the Volca\u2019s three voices in mind.' },
  { name: 'User Sequence', display: 'Mode 16', does: 'Plays the last pattern you used as an arp shape over whatever you hold.', use: 'Turn a saved bass line into an arp that follows your chords.' },
];

export const KEYSTEP_HOWTOS: Howto[] = [
  {
    id: 'arp',
    title: 'Start the arpeggiator',
    steps: [
      'Press Arp (lit). Pick a mode: hold Shift and press one of the 16 keys labelled Arp Mode (table below), or turn knob 1 with Control lit.',
      'Rate: Shift + the Time Division ◀ ▶ keys halve or double it (start at 1/8 or 1/16). Shift + the 8th-note key steps through straight, triplet and dotted. Knob 2 does the same.',
      'Range: Shift + Arp Octave 1–4 (the four lowest keys), or knob 3.',
      'Hold a chord and it runs. With the MC8 clock arriving it follows the MC8 tempo (see Sync).',
      'Arp length 1–64 steps (knob 4, or long-press Arp). Retrigger On restarts the pattern at that length; Off lets it run on.',
    ],
    notes: [
      'It will not run if Clock Receive is set to MIDI, USB or Clock and nothing is arriving. Auto (the default) falls back to its own tempo.',
      'Arturia\u2019s product page also names Walk and Pattern types; manual 1.1.0 lists the 16 below. The screen shows the real names for your firmware.',
    ],
  },
  {
    id: 'hold',
    title: 'Hold',
    steps: [
      'Press Hold (lit): the arp or pattern keeps going after you let go.',
      'A new chord replaces it. Keep at least one key down to keep adding notes (up to 64), across octaves with Oct −/+.',
      'Stop ends it; Play/Pause pauses and carries on from the same place.',
    ],
    notes: ['While step recording, Hold does a different job: rests and ties (see Step-record).'],
  },
  {
    id: 'step-record',
    title: 'Step-record a pattern',
    lede: '64 pattern slots (4 banks × 16), up to 64 steps each, up to 8 notes per step (the Volca plays 3).',
    steps: [
      'Press Seq (lit). Pick a slot: hold Shift, press a Bank key (the four lowest keys), then a Pattern key (the next 16).',
      'Optional: set the length first with Shift + Length (the metronome button), turn the encoder, press. 1–64 steps.',
      'Press Record. Unless Overdub is on (Record lit blue), your first note replaces the pattern.',
      'Play a note or chord and lift every finger: that is one step. Repeat.',
      'Rest: tap Hold. Tie: keep the key down and tap Hold once per extra step. Legato (no re-trigger between notes): keep Hold pressed while you enter the run.',
      'Wrong note: Shift + Undo removes the last step.',
      'Press Stop, then Play to hear it. Save it (see Saving): until you do, the saved slot still holds the old version.',
    ],
    notes: ['Time Division is ignored while step recording; it only sets playback speed.', 'In Record mode the four knobs set Note Value, Velocity, Note Length and Shift.'],
  },
  {
    id: 'length',
    title: 'Length, double and octave',
    steps: [
      'Shift + Length, turn the encoder, press: 1–64 steps. Each extra Length press while holding Shift adds 16.',
      'Shift + Double copies the pattern onto its own end (16 → 32 steps): a quick start for a variation.',
      'Shift + the Seq Edit Octave ◀ ▶ keys move the whole pattern an octave; Shift + Nudge ◀ ▶ shifts it one step in time.',
    ],
  },
  {
    id: 'realtime',
    title: 'Record in real time, overdub, quantize',
    steps: [
      'Stopped: press Record, then Play, and play along. Already playing: press Record. Press Record again to stop recording but keep looping.',
      'Real-time recording does not make a pattern longer: set the length (or step-record it) first.',
      'Overdub: Shift + Record toggles it. Record lit blue = new notes are added and old ones kept.',
      'Long-press Seq for the settings: Rec Quantize (snap to the Time Division, strength 50% or 100%; Off records as played), Count-In and Record Automation (bends, Mod strip, gate, Spice).',
      'Shift + Undo removes the last loop\u2019s notes. Shift + Quantize tidies the timing afterwards.',
      'Any arp can become a pattern: long-press Record, or Shift + To Seq.',
    ],
  },
  {
    id: 'chain',
    title: 'Switch and chain patterns',
    lede: 'No song mode, but there is a chain.',
    steps: [
      'Switch: Shift + a Pattern key (or Bank, then Pattern). Long-press Seq → Wait to Load = At End lands the change at the end of the current pattern (1 Bar and Instant also exist).',
      'Chain: in Seq mode press Shift + Chain, then Shift + the Bank/Pattern keys for each pattern in order (repeats allowed). Back to finish. Shift + Chain again offers On/Off, Clear and Edit.',
      'Chains are not stored: they are gone after power-off. Note the order with the song.',
    ],
  },
  {
    id: 'save',
    title: 'Saving',
    steps: [
      'Save: Shift + Seq (Save), turn the encoder to a slot, press.',
      'Shift + Reload throws away edits and goes back to the slot\u2019s saved version. It also rescues an accidental Pattern Init.',
      'Chord memory is lost at power-off unless a saved pattern uses it; chains are always lost.',
      'Back up on the computer: MIDI Control Center → Recall From pulls all 64 patterns, then Save As. Store To sends them back and overwrites the unit (not while anything is playing).',
    ],
  },
  {
    id: 'chord',
    title: 'Chord mode',
    lede: 'One key plays a whole chord. The Volca only sounds 3 notes, so keep chords to three.',
    steps: [
      'Press Chord (lit): every key now plays a chord built on it. The default is a major triad.',
      'Pick a chord: long-press Chord → Preset (Octave, 5th, Major or Minor Triad, Sus 2, Sus 4, Major/Minor 7, 9, 11, or User), or knob 1 with Control lit.',
      'Your own: hold Chord, play the notes (the first one becomes the root), let go. It replaces User.',
      'Spread (knob 2): 3 for the Volca, so bigger chords drop notes instead of stealing voices. Velocity or Aftertouch makes the chord grow the harder you play.',
      'Strum (knob 3): 0 ms = all at once, up to 500 ms; Strum (sync) 1/64 to 1/4 locks it to tempo. Strum Type: Up, Alt Up, Down, Alt Down.',
      'Voicing (knob 4): re-voices each chord change like a keyboard player instead of sliding the shape. Skip Bass 1–3 on the Volca: the added bass note is a fourth voice.',
    ],
    notes: ['With the arp on, one key arpeggiates the whole chord.', 'Recorded into a pattern, each chord note becomes a real note on that step (8 per step at most).'],
  },
  {
    id: 'scale',
    title: 'Scale lock (no wrong notes)',
    steps: [
      'Quick: Shift + one of the top four keys picks a scale (Arturia\u2019s FAQ: Major, Minor, Blues, User). Shift + the top G♯ turns it off.',
      'Full list and the key: Shift + Chord/Scale → Global Scale (Major, Minor, the modes, Harmonic Minor, Blues, pentatonics and more) and Global Root (the song\u2019s key).',
      'Wrong notes are bent into the scale for the keys, the arp and the patterns. The key LEDs show white for in-scale notes and green for notes it moved.',
      'A pattern can carry its own scale and root (Pattern Scale); a User scale is made there.',
    ],
  },
  {
    id: 'swing-gate',
    title: 'Gate, swing and Spice',
    steps: [
      'Gate (note length): hold Shift and slide along the Pitch strip, 10% (staccato) to 90% (nearly legato).',
      'Swing: long-press Tempo, turn to Swing: 50% (straight) to 75%. 54–57% is a gentle shuffle; 67% is a full triplet swing.',
      'Spice: hold Shift and slide up the Mod strip for random gate lengths and ratchets (and silences on the arp). Slide back down to remove it. Shift + three taps on the Mod strip = Dice, a fresh random set.',
      'Each pattern keeps its own gate and swing; the arp has one of each for all its modes.',
    ],
  },
  {
    id: 'transpose',
    title: 'The transpose trick',
    lede: 'Record a line once in C, then play it in any key with one finger.',
    steps: [
      'Record the pattern starting on C (or remember which key it starts on).',
      'Seq on, Hold on, then Play (or SYNTH GO). Press a key and the whole pattern moves: its first note plays as recorded, any other key shifts it by that interval.',
      'With Hold lit, the new key stays after you let go, so a hand can go back to the guitar.',
      'Whole octaves: Shift + the Seq Edit Octave ◀ ▶ keys. The Oct −/+ buttons only shift the keyboard.',
      'Keyboard Play Channel (MIDI menu) sends your keys to a separate channel, e.g. a second synth, while the pattern stays on 11.',
    ],
    notes: [
      'The mk2 manual does not spell out whether a transpose snaps back without Hold. Try it once on your unit; the recipes here use Hold.',
      'Notes arriving on the KeyStep\u2019s MIDI Input Channel also feed its sequencer and arp. The rig sets Input Channel 16, which nothing sends on.',
    ],
  },
  {
    id: 'channel',
    title: 'Channels: Keys 11, Bass 12, Drum 13',
    lede: 'One KeyStep, three Volcas. Each Volca listens on its own channel, and the KeyStep plays whichever one its Output Channel points at.',
    steps: [
      'KeyStep: press the encoder → MIDI → Output Channel → 11, press to confirm, Back. Shortcut: Shift + Stop, then turn the encoder. 12 plays the Bass, 13 the Drum.',
      'Same menu: Input Channel = 16, Keyboard Play Channel = Auto, MIDI Thru = Off.',
      'Volca Keys: hold MEMORY while switching it on, press key 11.',
      'Volca Bass: hold MEMORY while switching it on, press step 12.',
      'Volca Drum: hold REC while switching it on, press step 13. That is single-channel mode: all six parts on 13. (Tapping the lit step again returns to the factory split mode, parts on 1–6: avoid it, those are pedal channels.)',
      'If a Volca ignores notes and knobs: hold FUNC while switching on, step 7 (MIDI RX ShortMessage) must be lit, REC to save. Step 6 (Clock Src) should be lit too (Auto).',
    ],
    notes: [
      'Nothing on 16, and 10 stays the RC-505 rhythm\u2019s. 9 and 14 are free for the next synth.',
      'Change the Output Channel while stopped: the manual does not say what happens to notes still sounding when you switch mid-pattern.',
    ],
  },
  {
    id: 'three-volcas',
    title: 'Play one Volca, let the other two run',
    lede: 'The KeyStep drives one Volca at a time; the others play their own sequences on the same clock.',
    steps: [
      'Record a beat on the Drum\u2019s own sequencer and a line on the Bass\u2019s (see /learn/synth/drum and /learn/synth/bass). Save them (Drum: FUNC + SAVE PRG.; Bass: FUNC + MEMORY + a step).',
      'KeyStep Output Channel 11: the keys and the KeyStep sequencer play the Volca Keys.',
      'MC8 bank 36 → C SYNTH GO (or bank 1, long-press H). The MC8 sends Start; the KeyStep re-sends it through the Thru5 WC and all three start on the same downbeat.',
      'Play the Keys live, or run a KeyStep pattern on it. The Drum and Bass loop underneath.',
      'To take over the Bass instead: Shift + Stop, encoder to 12. Load an empty Bass memory first (MEMORY + an empty step) so its own line does not play along.',
      'Keys live, KeyStep pattern on the Bass: Output Channel 12 (the pattern) and Keyboard Play Channel 11 (your hands). Two Volcas from one keyboard, the Drum on its own.',
      'D SYNTH STOP stops everything that follows the clock.',
    ],
    notes: [
      'Every Volca restarts from step 1 on MIDI Start, so they stay aligned. Pattern lengths can still differ on purpose (Active Step): see the polyrhythm tip on the Drum page.',
      'The Bass and Drum sequencers cannot be transposed from the KeyStep: only the KeyStep\u2019s own pattern transposes.',
    ],
  },
  {
    id: 'drum-keys',
    title: 'Play the Volca Drum from the keys',
    steps: [
      'Volca Drum in single-channel mode on 13 (above). KeyStep Output Channel 13.',
      'Middle C and up: C = part 1, D = 2, E = 3, F = 4, G = 5, A = 6 (notes 60, 62, 64, 65, 67, 69: from users, not in Korg\u2019s chart; test once). The KeyStep is velocity-sensitive, and the Drum responds to velocity.',
      'Finger drumming over a running Drum pattern: the live hits add to it.',
      'KeyStep sequencer as a drum sequencer: step-record with those keys, chords for two parts on one step. The Drum\u2019s own sequencer (probability, slices, accents, motion) is usually the better tool.',
    ],
    notes: ['Turn Send Program Change off in the pattern: on channel 13 a PC changes the Drum\u2019s program.'],
  },
  {
    id: 'sync',
    title: 'Sync to the MC8 clock',
    steps: [
      'KeyStep: encoder → Sync → Clock Receive = Auto (the default: follows a clock when one arrives, its own tempo when not). MIDI also works but then needs the MC8. The mk2 has no rear clock switches and needs no reboot.',
      'Same menu: Transport Receive = On (SYNTH GO starts it), Clock Send = On (it passes the MC8 clock on to the Volcas through the Thru5 WC), Transport Send = On.',
      'Every Volca: MIDI Clock Src = Auto (default; FUNC power-up setting 6). No 3.5 mm sync cables between them.',
      'MC8: tempo from TAP, a song bank or a SETUP clock preset. Bank 36 BASS → C SYNTH GO sends MIDI Start; D SYNTH STOP stops.',
      'While the MC8 clock runs, Tempo and tap do nothing; Play, Stop and Record still work, so you can start a pattern yourself and it lands in time.',
      'Without the MC8 (Auto): it runs on its own tempo. Tap Tempo three times or more, or tap once and turn the encoder.',
    ],
    notes: [
      'MIDI Start also starts each Volca\u2019s own sequencer. Keep one memory empty on the Keys and Bass (e.g. 8) and an empty program on the Drum, and load it on the Volca the KeyStep is playing.',
      'Feed each Volca MIDI clock or a Sync In pulse, not both.',
      'A pattern\u2019s saved tempo (Use Pattern Tempo) is ignored while an external clock runs.',
    ],
  },
  {
    id: 'cv',
    title: 'CV / Gate out (for future gear)',
    steps: [
      'Four 3.5 mm jacks on the back: Pitch, Gate, Mod 1, Mod 2. Pitch and Gate play one note at a time.',
      'Mod 1/2 sources: Velocity, Aftertouch, Mod strip, Random (a new value per note), Pulse (2 ms per note), LFO, Envelope or Cycling Envelope; maximum 1–10 V. Shift + CV Mod 1 or Mod 2 puts them on the knobs.',
      'Most modern gear (Eurorack, Behringer, Moog, Make Noise, Arturia): Pitch = Volt/Oct, Gate = V-trig 5 V. Older Korg and Yamaha: Hz/V and S-trig. V-trig 12 V is there for gear that needs it.',
      'Legato Retrig: Off (one long note), Retrig (every note re-triggers) or Slide (glides between overlapping notes).',
      'Use plain 3.5 mm mono (TS) patch cables.',
      'With Seq and Arp off, MIDI arriving at the KeyStep comes out as CV too: it doubles as a MIDI-to-CV box.',
    ],
    notes: ['Playing keys while a pattern drives the CV takes the CV over until you let go.'],
  },
  {
    id: 'mutate',
    title: 'Mutate and the mode knobs',
    lede: 'The mk2\u2019s idea machine. Try it on a pattern you have saved.',
    steps: [
      'Mutate: a short press changes a few notes; hold it and more change (watch the bar on the screen). Press again for another variation.',
      'Shift + Mutate = Reset, back to the original. Like a variation? Save it to a new slot.',
      'After a Mutate press the knobs set Probability, Randomness, Polyphony and Density. Keep Polyphony low for the 3-voice Volca.',
      'Control button: the four knobs follow the mode. Seq = ratchet, time division, randomization; Arp = type, rate, octaves, length; Chord = type, spread, strum, voicing. Control lit white = the knobs do nothing.',
    ],
  },
  {
    id: 'cc-knobs',
    title: 'Use the KeyStep knobs on the Volca',
    lede: 'The four knobs send MIDI CC in four banks (A–D): sixteen Volca knobs from the keyboard.',
    steps: [
      'Press MIDI CC (lit white): the knobs send CCs. Press it again for the next bank; the screen shows which. Control takes the knobs back to mode duty.',
      'Change a knob\u2019s CC: go to its bank, long-press MIDI CC, turn the encoder to the knob, press, turn to the CC number, press. Or encoder → MIDI → CC Bank A–D.',
      'Suggested bank A: 44 CUTOFF, 45 VCF EG INT, 49 ATTACK, 50 DECAY/RELEASE. Bank B: 46 LFO RATE, 48 LFO CUTOFF INT, 52 DELAY TIME, 53 DELAY FEEDBACK. Bank C: 42 DETUNE, 5 PORTAMENTO, 47 LFO PITCH INT, 11 EXPRESSION.',
    ],
    notes: [
      'They send on the KeyStep\u2019s Output Channel, so the same knobs reach the Bass on 12 and the Drum on 13. Suggested bank D for the Bass: 48 EG INT, 47 DECAY, 41 LFO RATE, 5 SLIDE TIME (the Bass has no CC for CUTOFF or PEAK).',
      'The manual lists no per-knob channel or range.',
      'PEAK and VOLUME have no CC on the Volca. Its own knobs jump to the MIDI value when you send one.',
      'Factory banks A and B are set up for Analog Lab; replacing them only matters if you also use Analog Lab.',
    ],
  },
];

/** Global settings: on the unit (press the encoder) or in MIDI Control Center → Device Settings. */
export const MCC_SETTINGS: { setting: string; set: string; why: string }[] = [
  { setting: 'MIDI → Output Channel', set: '11 (12 Bass, 13 Drum)', why: 'Volca Keys on 11. Switch to 12 or 13 (Shift + Stop) to play or sequence the Bass or Drum.' },
  { setting: 'MIDI → Input Channel', set: '16', why: 'Notes on this channel feed the sequencer and arp. 16 is empty in the rig, so nothing from the MC8 chain lands there.' },
  { setting: 'MIDI → Keyboard Play Channel', set: 'Auto', why: 'Keys follow the Output Channel. Set 11 while a pattern runs on 12 to play the Keys over a KeyStep bass line.' },
  { setting: 'MIDI → MIDI Thru', set: 'Off (leave)', why: 'Off keeps MC8 pedal CCs and PCs (channels 1–8) off the Thru5 WC and the Volcas; the KeyStep still re-sends the clock. On would merge the whole chain in, and the clock may arrive twice (untested). If you try it, set Clock Send = Off and check the Volca tempos.' },
  { setting: 'MIDI → ModWheel CC', set: '47 (vibrato) or 11 (swell)', why: 'The Volca ignores CC 1. CC 47 = LFO PITCH INT gives vibrato on the strip; CC 11 = Expression gives a level swell.' },
  { setting: 'MIDI → CC Bank A–D', set: 'Volca CCs', why: 'See "Use the KeyStep knobs on the Volca". Banks A–C for the Keys, D for the Bass.' },
  { setting: 'Pattern → Send Program Change', set: 'Off', why: 'A stored PC is sent on the Output Channel when the pattern loads; on 13 it would switch the Drum\u2019s program.' },
  { setting: 'Sync → Clock Receive', set: 'Auto', why: 'Follows the MC8 when its clock runs, its own tempo when not.' },
  { setting: 'Sync → Clock Send / Transport Send / Transport Receive', set: 'On / On / On', why: 'Passes the MC8 clock and Start/Stop to all three Volcas; SYNTH GO starts the KeyStep.' },
  { setting: 'Sync → Sync Out type', set: 'Korg, only if you use Sync Out', why: 'For clocking a Volca-style box from the 3.5 mm Sync Out; MIDI clock needs nothing here.' },
  { setting: 'Seq settings (long-press Seq) → Wait to Load', set: 'At End', why: 'Pattern changes land on the bar line.' },
  { setting: 'Controls → Velocity Curve', set: 'Linear (or Fixed)', why: 'The Keys and Bass ignore velocity; the Drum uses it. Leave it dynamic if you finger-drum.' },
  { setting: 'Controls → Pedal Input', set: 'Sustain or Expression', why: 'Match the pedal you plug in. The Volca ignores sustain.' },
  { setting: 'Misc → Firmware Version', set: 'Latest', why: 'MIDI Control Center offers the update when you connect over USB.' },
  { setting: 'MIDI Control Center → Device Settings → Export', set: 'Do it once', why: 'A file that restores all of the above after a reset.' },
];

export const KEYSTEP_RECIPES: Howto[] = [
  {
    id: 'arp-pad',
    title: 'Arpeggiated pad under guitar',
    lede: 'Volca on the warm pad or the arp pluck recipe.',
    steps: [
      'KeyStep: Arp on, Shift + Arp Mode 1 (Up) or 3 (UpDown), Shift + Time Division to 1/8. Gate high (Shift + slide up the Pitch strip) for a smooth bed, middle for pulses.',
      'Scale lock to the song\u2019s key: Shift + the Minor scale key; set the root under Shift + Chord/Scale → Global Root.',
      'Hold on. MC8 → SYNTH GO (or Play). Hold a three-note chord, add a note an octave up (Oct +) while still holding one key, then let go.',
      'One-finger version: Chord on (Minor Triad, Spread 3) with the arp; one key per chord change.',
      'Change the chord every two or four bars with one hand; the arp keeps the time.',
      'Optional: record 4 bars into an RC-505 track, stop the KeyStep (SYNTH STOP), and the bed is free.',
    ],
  },
  {
    id: 'one-finger-bass',
    title: 'One-finger bass while looping on the RC-505',
    lede: 'Volca on the sub bass or plucky bass recipe.',
    steps: [
      'Seq on, Shift + Length → 8. Step-record a one-bar rhythm starting on C: notes, Hold taps for rests, maybe an octave jump. Shift + Time Division to 1/8. Save it.',
      'Hold on. MC8 → SYNTH GO. Record the guitar chords on RC-505 track 1 (INPUT = INST1).',
      'At each chord change, tap the chord\u2019s root once on the KeyStep; with Hold lit the bass line moves there and stays.',
      'When it works, record the bass onto track 2 (INPUT = INST2 only) and step away from the keys.',
    ],
  },
  {
    id: 'seq-then-guitar',
    title: 'Sequence a bass line, then play guitar over it',
    steps: [
      'Seq on, Bank 1 Pattern 1 (Shift + Bank key 1, Pattern key 1), Shift + Length → 16. Record, step in the line: notes, Hold for rests, a held key + Hold for long notes. Stop, then Shift + Seq (Save).',
      'Gate 50–70% (Shift + Pitch strip), Swing 54% (long-press Tempo → Swing).',
      'MC8 tempo (TAP), then SYNTH GO: the pattern and the RC-505 rhythm/loops start together.',
      'Guitar on top. For a second section save a variation to Pattern 2 (Shift + Double and edit, or a Mutate you like) and switch with Shift + Pattern key 2; Wait to Load = At End lands it on the bar.',
    ],
  },
  {
    id: 'strum',
    title: 'Strummed chords from single keys',
    steps: [
      'Chord on. Long-press Chord: Preset = Minor Triad or Major Triad, Spread = 3 (every chord the same size).',
      'Strum about 60–120 ms (knob 3), Strum Type = Up: low-to-high, like a slow downstroke. Or Strum (sync) 1/32 so it follows the tempo.',
      'Voicing on keeps the changes smooth; leave Bass 1–3 off.',
      'Play the root of each chord; with the warm pad or the 80s stab it sounds like a keyboard player strumming.',
    ],
  },
];

// ───────────────────────────── Rig integration ─────────────────────────────

export const ROUTES: { id: string; title: string; path: string[]; good: string; watch: string[] }[] = [
  {
    id: 'rc505',
    title: 'Volca Mix → Rolls MX28 → RC-505',
    path: ['Volca Keys, Bass, Drum', 'Korg Volca Mix (mono 1, mono 2, stereo 3)', 'RCA L/R → Rolls MX28 CH1 (Alesis drums CH2, PC CH3)', 'MX28 OUT L/R → RC-505 INST 2 L/MONO + R', 'MAIN L/R → ART CleanBox → Mackie Mix5 → Kali LP-8 pair / PHONES'],
    good: 'All three synths on one stereo input, mixed with real faders and mutes, and separate from the guitar: its own input EQ and loop tracks, nothing to repatch. The Mix also powers the Volcas. The MX28 adds the Alesis kit and the PC on the same input, each on its own level knob.',
    watch: [
      'Two level stages: Volca Mix VOLUME, then MX28 CH1 and MASTER. Set the Mix for a healthy level first, MX28 channels around noon and MASTER around 2–3 o\u2019clock, then trim on the MX28 so the INST 2 meter peaks short of red.',
      'To record the Volcas alone, turn MX28 CH2 (Alesis) and CH3 (PC) down; for drums alone, the reverse.',
      'MENU → INPUT → SETUP: INST2 GAIN = LINE, STEREO LINK INST2 on (factory). MENU → INPUT → DYNAMICS: INST 2 NS = 0 (the noise suppressor chops pad tails and drum decays).',
      'Synth tracks INPUT = INST2 only; guitar tracks INST1 only.',
      'Mute two Volcas on the Mix to record the third on its own track.',
      'INST 2 EQ: LO CUT around 30 Hz (keep the Bass); a gentle HI CUT tames saw fizz.',
    ],
  },
  {
    id: 'no-mixer',
    title: 'Without the Mix: two straight in',
    path: ['Volca Keys → INST 2 L', 'Volca Bass → INST 2 R', 'STEREO LINK INST2 = OFF'],
    good: 'Two separate inputs with their own EQ and track INPUT switches. Record each onto its own track.',
    watch: [
      'Only two line inputs: the Drum waits its turn (swap a cable), or goes through the board patch-bay input like the guitar.',
      'A one-sided input may sit on one side of the track: check and fix with track PAN.',
    ],
  },
  {
    id: 'pedals',
    title: 'Through the pedal chain',
    path: ['Volca Keys (or the Mix send)', 'board patch-bay input (instead of the guitar)', 'tuner → Pitch Fork+ → HM300 → Ridge → Moho → Elipse → POG3 → Tensor → ACS1 → LVX', 'patch bay → desk NightSky', 'RC-505 INST 1'],
    good: 'Every MC8 scene, the NightSky, LVX, Tensor and Elipse all work on the synth (bank 29 STEREO for ping-pong, tremolo and auto-pan). Best for the shoegaze/ambient wash. The Volca Mix send gives a mono feed of whichever channels you turn up, so the pedals can treat one Volca while the dry mix goes to INST 2.',
    watch: [
      'You lose the guitar on INST 1 until you swap cables back. For both at once, loop one first.',
      'Start the Volca VOLUME (or the Mix send) at 9–10:00 and raise it: it is far hotter than a pickup and will slam the drives and the HM300.',
      'Fuzz reacts to what feeds it; the Pitch Fork+ buffer sits first, so the fuzz sees a buffered signal either way. Start with Moho gain low.',
      'The ACS1 adds an amp and cabinet: pick a clean preset, or enjoy the darker tone. A Volca Drum through the HM300 is very loud and very industrial.',
    ],
  },
  {
    id: 'rc505-fx',
    title: 'Dry in, then loop and process on the RC-505',
    path: ['Volca Mix', 'Rolls MX28', 'RC-505 INST 2', 'track FX / reverse on the synth track'],
    good: 'Keeps the board for the guitar; the RC-505\u2019s own input and track effects (filters, reverse, delay-type effects) can treat the synth loop.',
    watch: ['Check which RC-505 effects are on the INPUT FX vs TRACK FX banks in its manual before relying on them live.'],
  },
];

export const LEVEL_CAUTIONS: string[] = [
  'Every Volca output is a headphone jack: a strong, low-impedance signal, much louder than a guitar. Into the Volca Mix or the RC-505 at LINE gain; turned well down into pedals. Start each Volca VOLUME around noon and set the balance on the Mix faders.',
  'Use a cable with a stereo (TRS) 3.5 mm plug on the Volca end. A mono (TS) 3.5 mm plug shorts the right channel to ground; most headphone outputs tolerate it, but TRS is cleaner.',
  'Plugging into the headphone jack mutes the Volca\u2019s speaker. Turn VOLUME down before plugging or unplugging: it pops.',
  'Hum or whine: check the Volca Mix adapter and the RCA cable to the RC-505 first; the KeyStep on strip B\u2019s USB port is unlikely to cause it (MIDI is opto-isolated), but see the KeyStep gear page. The Volca on batteries is the quietest option.',
  'Power: the Volcas are center-positive. Never a straight board-supply cable; they run from the Volca Mix DC outputs (see /power#synth).',
  'The Volca Drum is stereo (panned parts) and hits much harder than the Keys: start its fader lower than the others.',
  'Volca delay FEEDBACK past about 1:00, plus NightSky, LVX or Tensor feedback, can run away. Keep the RC-505 master low while experimenting.',
  'MC8 CCs and PCs do not reach the Volcas: with MIDI Thru Off (the rig setting) the KeyStep forwards only its own notes, CCs and the re-sent clock. Control the Volcas from the KeyStep CC knobs instead. MIDI Thru On would forward the chain but is untested with the clock (see KeyStep settings).',
];

export const LOOPING: string[] = [
  'The RC-505 follows the MC8 clock, so loops and KeyStep sequences share one tempo. Set the tempo before the first loop; the first loop sets the bar length.',
  'Record the synth in whole bars (2, 4 or 8). Start recording on a downbeat, and let the KeyStep run through the loop point so the end and start join.',
  'One synth part per track: bass on one, pad on another, so each has its own level and can be muted.',
  'Record a synth loop, stop the KeyStep (SYNTH STOP), and both hands are free for guitar.',
  'Each Volca\u2019s own sequencer is another source: with Clock Src Auto they all run from the same MC8 Start.',
  'Building a loop from the three: Drum first (2 or 4 bars, INPUT = INST2, Bass and Keys muted on the Mix), then the Bass on the next track, then the Keys. Each part gets its own level and can drop out later.',
  'Or record all three together onto one track as a "synth bed" and keep the other tracks for guitar and voice.',
];

export const TEMPO_DELAY: string[] = [
  'Volca: FUNC + TEMPO DELAY locks its delay time to the incoming MC8 clock; the TIME knob then works against the tempo. FEEDBACK under noon for clean repeats.',
  'KeyStep arp and patterns: on the MC8 tempo whenever its clock runs (Clock Receive = Auto or MIDI).',
  'LVX: delay times follow the clock in presets on USE GLOBAL (global MIDI CLOCK = LISTEN); 95 SLAPBACK ignores it on purpose.',
  'NightSky: its sequencer follows the clock only in presets with CC 63 ON (see /chain).',
  'Elipse: only follows clock in its optional clock mode; otherwise tap it.',
  'Tensor: no clock; its loop length comes from your HOLD timing.',
  'Change tempo on the MC8 only. Nothing else should send clock.',
];

export const IDEAS: { title: string; genre: GenreTag; idea: string }[] = [
  { title: 'Sustainer + drone', genre: 'ambient', idea: 'Drone recipe on the song\u2019s root, looped on the RC-505. Then the Avenger\u2019s Sustainiac on long notes into the NightSky: guitar and synth blur into one sustained tone.' },
  { title: 'Fuzz wall with a pad underneath', genre: 'shoegaze', idea: 'Warm pad looped dry (INST 2), then Moho fuzz guitar chords over it. The pad fills the gaps the fuzz leaves between strums.' },
  { title: 'Swell answer', genre: 'post-rock', idea: 'Clean tremolo-picked guitar for 8 bars, then the pad with ATTACK at 2:00 swells in on the same chords; open CUTOFF over the next 8 bars as the build.' },
  { title: 'Octave-down riff double', genre: 'heavy', idea: 'Fifth power-synth doubling an HM300 riff an octave below. Sounds huge on the RC-505 at low level under the guitar.' },
  { title: 'Clank under the riff', genre: 'industrial', idea: 'Noise-hit sequence on off-beats with Swing 57% under a palm-muted Ridge riff. Transpose the hits with the riff\u2019s roots.' },
  { title: '1/16 arp + chorused clean guitar', genre: 'synthwave', idea: 'Arp pluck at 1/16 with tempo delay, plucky bass in 8ths, clean guitar with Elipse chorus playing a simple lead.' },
  { title: 'Bell call and response', genre: 'ambient', idea: 'Loop a guitar phrase; answer each phrase with two or three ring-bell notes. Leave space.' },
  { title: 'Volca rhythm section under a riff', genre: 'heavy', idea: 'Drum on the metal/d-beat grid, the Bass on the fifth-stack sound doubling the riff\u2019s roots. Loop both, then play the HM300 riff over them and let the Keys stay silent until the chorus.' },
  { title: 'Motorik bed', genre: 'post-rock', idea: 'Krautrock grid on the Drum and a one-note eighth-note Bass pulse. Keep it running for five minutes; the guitar does all the changing (Tensor, NightSky). Open the Bass CUTOFF by hand as it builds.' },
  { title: 'Waveguide drone under clean guitar', genre: 'ambient', idea: 'Drum part 5 hitting once a bar into the STRING waveguide with long DECAY, tuned to the song\u2019s root (QPI on), the Bass drone recipe underneath. Clean Avenger with the Sustainiac on top.' },
  { title: 'Gaze rhythm section', genre: 'shoegaze', idea: 'Shoegaze grid on the Drum, the Bass on the pluck sound playing roots in eighths, Keys on the shoegaze wash. Loop the three, then the Moho fuzz wall over everything.' },
  { title: 'Night drive', genre: 'synthwave', idea: 'Synthwave grid (gated snare via waveguide TUBE), the octave bass in sixteenths, the Keys arp pluck. Elipse chorus on a clean guitar lead.' },
  { title: 'Factory floor', genre: 'industrial', idea: 'Metal hit and clap on off-beats with probability, the Bass industrial grind sound on one note with slides. Ridge palm mutes, and ride the Bass PEAK by hand.' },
  { title: 'Mutate accidents', genre: 'post-rock', idea: 'KeyStep Arp on a generative mode (7–15), Hold a chord, press Mutate until a pattern you like appears, record 8 bars to the RC-505, then write guitar to it.' },
  { title: 'Reverse pad', genre: 'shoegaze', idea: 'Record 4 bars of pad, reverse that RC-505 track, and play forward guitar over the reversed swell.' },
  { title: 'Slow Berlin build', genre: 'ambient', idea: 'Berlin sequence with the filter nearly closed; open it over two minutes while the guitar adds one NightSky layer at a time.' },
];

// ───────────────────────────── Gear ideas ─────────────────────────────

export const PRICE_DATE = 'November 2026';

export type GearGroup = 'bass' | 'drums' | 'cv' | 'ambient' | 'groovebox' | 'utility';
export const GEAR_GROUPS: { id: GearGroup; label: string; blurb: string }[] = [
  { id: 'bass', label: 'Bass synths', blurb: 'The Volca Bass covers sub and acid now. These would add a real 303-style accent, or a second bass voice on a spare Thru5 output.' },
  { id: 'cv', label: 'Mono / paraphonic with CV', blurb: 'Plays straight from the KeyStep\u2019s Pitch + Gate jacks, alongside the three Volcas on MIDI.' },
  { id: 'ambient', label: 'Small and good for ambient', blurb: 'Pads, textures and effects in a small footprint.' },
  { id: 'drums', label: 'Drums', blurb: 'Low priority: the Volca Drum, the RC-505 rhythm and the Alesis kit already cover beats. These add classic analog machine sounds the digital Drum does not imitate.' },
  { id: 'groovebox', label: 'Samplers / grooveboxes', blurb: 'Sample, resample and sequence loops.' },
  { id: 'utility', label: 'Utility', blurb: 'For the synth desk: wireless MIDI for the three Volcas.' },
];

export type Budget = 'under-200' | '200-400' | '400-plus';
export const BUDGET_LABEL: Record<Budget, string> = { 'under-200': 'Under $200', '200-400': '$200–400', '400-plus': '$400+' };

export interface GearIdea {
  id: string;
  name: string;
  maker: string;
  group: GearGroup;
  /** Approximate new street price in USD, Nov 2026. */
  price: [number, number];
  /** How it connects to the KeyStep 37 mk2 (and the rig). */
  connects: string;
  why: string;
  watch?: string;
  /** One of the shortlist. */
  pick?: boolean;
  url: string;
}

export const budgetOf = (g: Pick<GearIdea, 'price'>): Budget => (g.price[0] < 200 ? 'under-200' : g.price[0] < 400 ? '200-400' : '400-plus');

export const GEAR_IDEAS: GearIdea[] = [
  {
    id: 'td-3',
    name: 'TD-3',
    maker: 'Behringer',
    group: 'bass',
    price: [149, 199],
    connects: '5-pin MIDI In and Out/Thru, USB, CV/Gate out (no CV in). Thru5 WC THRU 4 → TD-3 MIDI IN, channel 14. That channel is lent to the Lost + Found trial on the MC8 side (from 2026-11-16); the two would never share a cable, so a TD-3 could still use 14, or take a new channel (channel notes on /mc8).',
    why: 'A 303 clone with the 303-style diode filter, accent and slide: the real acid squelch. The Volca Bass gets close but has a gentler 12 dB filter and no accent.',
    watch: 'The MO versions (≈ $199) add overdrive; the plain ones are ≈ $149.',
    url: 'https://www.guitarcenter.com/Behringer/TD-3-Analog-Bass-Line-Synthesizer-Red-1500000312948.gc',
  },
  {
    id: 'tb-03',
    name: 'TB-03 (Boutique)',
    maker: 'Roland',
    group: 'bass',
    price: [480, 480],
    connects: '5-pin MIDI In/Out, USB, CV/Gate out.',
    why: 'Roland\u2019s own 303 sound with a delay/overdrive built in.',
    watch: 'Three times the TD-3 for a similar sound; only if you want Roland build and its effects.',
    url: 'https://www.sweetwater.com/store/detail/TB03--roland-tb-03-bass-line-synthesizer',
  },
  {
    id: 'crave',
    name: 'Crave',
    maker: 'Behringer',
    group: 'cv',
    price: [189, 199],
    connects: 'KeyStep Pitch → 1V/oct in, Gate → gate in (3.5 mm). Also 5-pin MIDI In and USB.',
    why: 'A Mother-32-style semi-modular with a Moog-type ladder filter: deeper, rounder bass than the Volca Bass, and patchable. On CV it needs no MIDI port at all, so the three Volcas stay on MIDI.',
    pick: true,
    url: 'https://www.sweetwater.com/store/detail/CRAVE--behringer-crave-analog-synthesizer-with-sequencer',
  },
  {
    id: 'model-d',
    name: 'Model D',
    maker: 'Behringer',
    group: 'cv',
    price: [249, 299],
    connects: '5-pin MIDI In + Thru, USB, CV/gate inputs.',
    why: 'Minimoog-style: three oscillators and the classic filter. Huge bass and singing leads. On Thru5 THRU 4 or 5.',
    url: 'https://www.sweetwater.com/store/detail/BehringerD--behringer-model-d-analog-synthesizer',
  },
  {
    id: 'pro-1',
    name: 'Pro-1',
    maker: 'Behringer',
    group: 'cv',
    price: [249, 299],
    connects: '5-pin MIDI In + Thru, USB, CV/gate inputs.',
    why: 'Sequential Pro-One style: aggressive, buzzy leads and basses; good for industrial and heavy.',
    url: 'https://www.sweetwater.com/store/search?s=behringer+pro-1',
  },
  {
    id: 'mother-32',
    name: 'Mother-32',
    maker: 'Moog',
    group: 'cv',
    price: [599, 599],
    connects: '5-pin MIDI In, CV patch bay (1V/oct + gate).',
    why: 'The real Moog semi-modular, with its own sequencer. Rich, warm, endlessly patchable.',
    watch: 'Some retailers list it as discontinued; Moog still shows it. The Crave covers much of the same ground for a third of the price.',
    url: 'https://www.moogmusic.com/synthesizers/mother-32/',
  },
  {
    id: '0-coast',
    name: '0-Coast',
    maker: 'Make Noise',
    group: 'cv',
    price: [499, 499],
    connects: 'MIDI In on 3.5 mm TRS (adapter included), CV/gate in, MIDI clock and arp.',
    why: 'An unusual, expressive mono synth (wave-folding, low-pass gate): plucky, woody, alive. A favourite for experimental and ambient players.',
    url: 'https://www.makenoisemusic.com/synthesizers-and-controllers/0-coast/',
  },
  {
    id: 'strega',
    name: 'Strega',
    maker: 'Make Noise',
    group: 'cv',
    price: [599, 599],
    connects: '1V/oct CV in (no MIDI): KeyStep Pitch + Gate. Has an external audio input.',
    why: 'Built with Alessandro Cortini for drones, noisy delays and decaying textures, and it can process the guitar through its input. The most "Steven" synth on this list.',
    watch: 'Pre-order or limited stock at some shops; no MIDI at all.',
    url: 'https://www.perfectcircuit.com/make-noise-strega.html',
  },
  {
    id: 'microfreak',
    name: 'MicroFreak',
    maker: 'Arturia',
    group: 'ambient',
    price: [270, 349],
    connects: 'MIDI In/Out on 3.5 mm TRS (adapters included) from the KeyStep\u2019s 5-pin out. USB is a device port: it cannot be plugged into the KeyStep\u2019s USB.',
    why: 'Arturia\u2019s sibling: many digital engines (wavetable, granular-ish textures, noise) into an analog filter, 4-voice paraphonic. A huge range of weird ambient sounds for the price.',
    watch: 'Its own flat touch keyboard; the KeyStep is the nicer way to play it.',
    pick: true,
    url: 'https://equipboard.com/items/arturia-microfreak',
  },
  {
    id: 'minifreak',
    name: 'MiniFreak',
    maker: 'Arturia',
    group: 'ambient',
    price: [599, 599],
    connects: 'MIDI on TRS (adapters), USB, clock in/out.',
    why: '6-voice poly with big effects: real pads with more than three notes.',
    watch: 'Has its own 37 keys, so it overlaps the KeyStep; the MiniFreak 49 is ≈ $799.',
    url: 'https://www.sweetwater.com/store/detail/MiniFreak--arturia-minifreak-37-key-hybrid-synthesizer',
  },
  {
    id: 'nts-1',
    name: 'NTS-1 mkII',
    maker: 'Korg',
    group: 'ambient',
    price: [150, 170],
    connects: 'MIDI In/Out on 3.5 mm TRS (Type A), USB-C, Sync In/Out, audio input.',
    why: 'Palm-sized: a mono synth plus reverbs, delays and modulation that also work on an external input. Run the Volca (or a guitar loop) through its reverb.',
    watch: 'A build-it-yourself kit (no soldering). Korg\u2019s own shop has listed it on deep sale; check before buying elsewhere.',
    pick: true,
    url: 'https://www.sweetwater.com/store/detail/Nts1Mk2--korg-nutekt-nts-1-mkii-diy-digital-synthesizer-kit',
  },
  {
    id: 's-1',
    name: 'S-1 (AIRA Compact)',
    maker: 'Roland',
    group: 'ambient',
    price: [175, 270],
    connects: 'MIDI In/Out on 3.5 mm TRS (Type A), USB-C, Sync In/Out, built-in battery.',
    why: '4-voice poly with a supersaw and chord memory, tiny and battery powered: pads with one more voice than the Volca.',
    url: 'https://equipboard.com/items/roland-aira-compact-s-1-tweak-synth',
  },
  {
    id: 'monologue',
    name: 'Monologue',
    maker: 'Korg',
    group: 'ambient',
    price: [370, 370],
    connects: '5-pin MIDI In/Out, USB, Sync.',
    why: 'Mono analog with a sharp filter and a sequencer that records knob moves; strong bass and leads.',
    watch: 'Has its own 25 keys, overlapping the KeyStep.',
    url: 'https://www.sweetwater.com/korg-logue/series',
  },
  {
    id: 'minilogue-xd',
    name: 'minilogue xd',
    maker: 'Korg',
    group: 'ambient',
    price: [600, 680],
    connects: '5-pin MIDI In/Out, USB, Sync; the module version (≈ $600) adds CV inputs.',
    why: '4-voice analog poly with reverb and delay built in: the "real pad synth" step up from the Volca.',
    url: 'https://www.sweetwater.com/korg-logue/series',
  },
  {
    id: 'volca-beats',
    name: 'Volca Beats',
    maker: 'Korg',
    group: 'drums',
    price: [130, 160],
    connects: '5-pin MIDI In + Sync. Thru5 WC THRU 4, its own channel (14). Powers from a Volca Mix only if the Mix has a free DC out (it has three, all used).',
    why: 'Analog 808-ish kick, snare and toms plus PCM hats and claps: the classic drum-machine sound next to the Drum\u2019s synthetic, metallic one.',
    watch: 'Fourth Volca: it needs its own adapter or batteries, and a mixer input (the Volca Mix aux in).',
    url: 'https://www.sweetwater.com/korg-volca/series',
  },
  {
    id: 'rd-6',
    name: 'RD-6 / RD-8 MkII',
    maker: 'Behringer',
    group: 'drums',
    price: [120, 320],
    connects: '5-pin MIDI In/Out/Thru, USB, Sync.',
    why: 'RD-6 (≈ $120) is a 606 clone, RD-8 MkII (≈ $270–320) an 808. Real drum-machine sequencing.',
    url: 'https://audiofu.com/best/drum-machines/behringer',
  },
  {
    id: 'model-samples',
    name: 'Model:Samples',
    maker: 'Elektron',
    group: 'groovebox',
    price: [269, 349],
    connects: '5-pin MIDI In and Out/Thru, USB.',
    why: 'Six sample tracks with Elektron\u2019s sequencer (parameter locks): drums plus textural one-shots, MC8-clocked.',
    url: 'https://equipboard.com/items/elektron-model-samples',
  },
  {
    id: 't-8',
    name: 'T-8 (AIRA Compact)',
    maker: 'Roland',
    group: 'groovebox',
    price: [250, 270],
    connects: 'MIDI In/Out on 3.5 mm TRS, USB-C, Sync.',
    why: '808/909/606 drums plus a 303-style bass track in one tiny box.',
    url: 'https://www.sweetwater.com/store/detail/AiraComT8--roland-aira-compact-t-8-beat-machine',
  },
  {
    id: 'sp-404',
    name: 'SP-404MKII',
    maker: 'Roland',
    group: 'groovebox',
    price: [455, 520],
    connects: 'MIDI In/Out on 3.5 mm TRS (Type A), USB-C, line and guitar inputs.',
    why: 'Sampler with lo-fi, vinyl and tape effects: resample RC-505 loops or the Volca into textures.',
    url: 'https://equipboard.com/items/roland-sp-404mkii',
  },
  {
    id: 'polyend',
    name: 'Play+ / Tracker Mini',
    maker: 'Polyend',
    group: 'groovebox',
    price: [799, 999],
    connects: 'MIDI on 3.5 mm TRS, USB-C.',
    why: 'Full grooveboxes (sample + synth engines + sequencing of external gear).',
    watch: 'Big spend for a guitar-first rig.',
    url: 'https://www.sweetwater.com/store/detail/PlayPlus--polyend-play-standalone-synthesizer-sampler-and-midi-workstation',
  },
  {
    id: 'widi-core',
    name: 'WIDI Core (for the Thru5 WC)',
    maker: 'CME',
    group: 'utility',
    price: [35, 50],
    connects: 'Fits inside the Thru5 WC. Bluetooth MIDI to a phone, tablet or laptop; updated from the CME WIDI App.',
    why: 'Sequence or play the Volcas from an iPad or a DAW without a cable, or send the Thru5\u2019s feed to a Bluetooth synth.',
    watch: 'How Bluetooth input combines with the DIN input is in CME\u2019s signal-flow chart, not the Thru5 manual. Check it before relying on it next to the KeyStep clock.',
    url: 'https://www.cme-pro.com/midi-thru5-wc-midi-split-thru-box/',
  },
];

/** The synth corner as it is now (owned), for the gear-ideas page. */
export const SYNTH_OWNED: { id: string; note: string }[] = [
  { id: 'keystep37', note: 'Keyboard, sequencer and arp; re-sends the MC8 clock.' },
  { id: 'volca-keys', note: 'Pads, leads, chords. Channel 11.' },
  { id: 'volca-bass', note: 'Sub, acid, plucks, drones. Channel 12. Recipes on /learn/synth/bass.' },
  { id: 'volca-drum', note: 'Synth drums and metallic percussion. Channel 13 (single-channel mode). Kits and beats on /learn/synth/drum.' },
  { id: 'midi-thru5', note: 'KeyStep MIDI Out → three Volcas; two outputs spare.' },
  { id: 'volca-mix', note: 'Mixes the three Volcas and powers them from its DC OUT jacks; its RCA out feeds the Rolls MX28.' },
  { id: 'rolls-mx28', note: 'Submixer: Volca Mix, Alesis drums and PC into RC-505 INST 2.' },
  { id: 'volca-rack', note: 'Three-tier stand behind the KeyStep: Volcas, both mixers and the Thru5; top tier spare.' },
];

export const GEAR_NOTES: string[] = [
  `Prices are approximate new US street prices seen in ${PRICE_DATE} (Sweetwater, Guitar Center, Equipboard, makers\u2019 shops). They move; check before buying.`,
  'Nothing in the list is owned: it is ideas, not the gear list. What is owned is in the box at the top.',
  'The KeyStep\u2019s USB-C port is a device port. Two USB devices cannot talk to each other without a computer or a USB host box, so plan on 5-pin MIDI, TRS MIDI or CV.',
  'Channels: 11, 12 and 13 are the Volcas. Give a new synth 9 or 14 (10 is the RC-505 rhythm; never 16). The KeyStep\u2019s Keyboard Play Channel can send your keys to one channel while the pattern plays another.',
  'A new 5-pin MIDI synth goes on Thru5 WC THRU 4 or 5: no second thru box needed. CV synths use the KeyStep\u2019s Pitch + Gate jacks instead.',
  'Clock is already handled: anything on the Thru5 follows the MC8 through the KeyStep.',
];

export const ROLES_FOR_PATCH: { role: PatchRole; hint: string }[] = [
  { role: 'bass', hint: 'subs, plucks, acid' },
  { role: 'pad', hint: 'pads, washes, drones' },
  { role: 'lead', hint: 'leads, bells' },
  { role: 'arp', hint: 'arp sounds, sequences' },
  { role: 'fx', hint: 'hits, noise, weird' },
  { role: 'kick', hint: 'Volca Drum kicks' },
  { role: 'snare', hint: 'snares, claps' },
  { role: 'hats', hint: 'closed and open hats' },
  { role: 'perc', hint: 'toms, metal, waveguide hits' },
  { role: 'kit', hint: 'a whole Volca Drum kit' },
  { role: 'other', hint: 'anything else' },
];
