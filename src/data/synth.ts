/**
 * /learn/synth content: synth basics on the Volca Keys, patch recipes, KeyStep 37
 * how-tos, rig integration and gear ideas. Original writing; facts checked
 * against the KeyStep 37 manual v1.1 and the Volca Keys owner's manual + MIDI
 * implementation in the manuals library (docs/manuals/keystep37, volca-keys).
 */
import type { GenreTag, Recipe, Role } from '../lib/synth';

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
    volca: 'Use the KeyStep for both: Seq/Arp switch on the left. The Volca has its own 16-step loop sequencer too (REC/PLAY, FLUX, motion), but the KeyStep\u2019s is easier and follows the MC8.',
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
  { term: 'step sequencer basics', means: 'How to program steps, rests, ties and length. Search "KeyStep 37 sequencer tutorial".' },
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
    tips: ['Into the RC-505, cut below 30–40 Hz (INST 2 EQ LO CUT) so the FRFR is not wasting power on rumble.'],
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
      'Swing 54–57% (Shift + a SWING key) makes it groove.',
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
      'Volca out → the board\u2019s patch-bay input (in place of the guitar). The whole chain is then yours: tuner → Pitch Fork+ → … → Moho → Elipse → POG3 → Tensor → NightSky → ACS1 → RC-505.',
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
    func: ['LFO wave: FUNC + TRI. LFO PITCH INT stays at min: map the KeyStep Mod strip to CC 47 for vibrato on demand (see KeyStep → MIDI Control Center).'],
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
    play: ['KeyStep Arp: Up or Walk, Time Div 1/16, Gate around 50%, Hold on. Hold a three-note chord, then let go.'],
    why: 'OCTAVE mode adds a voice an octave up, so each single arp note has a sparkle. The short filter envelope makes each note a distinct "pip", and the tempo-locked delay fills the gaps in time.',
    search: ['synth arpeggio pluck', 'KeyStep 37 arpeggiator'],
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
      'Transpose it with one finger (KeyStep transpose mode) every 4 or 8 bars.',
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
    play: ['Short three-note chord stabs on the off-beat, or long chords with the KeyStep Strum knob slightly right of center.'],
    why: 'A slightly slow attack plus a strong filter envelope gives the "bwaah" of 80s brass, and DETUNE makes three voices sound like more.',
    search: ['synthwave brass', '80s synth stab'],
  },
];

// ───────────────────────────── KeyStep 37 ─────────────────────────────

export interface Howto {
  id: string;
  title: string;
  lede?: string;
  steps: string[];
  notes?: string[];
}

export const ARP_MODES: { name: string; display: string; does: string; use: string }[] = [
  { name: 'Up', display: 'Up', does: 'Lowest held note to highest, then starts again.', use: 'Rising, driving arps; the classic.' },
  { name: 'Down', display: 'Dwn', does: 'Highest to lowest.', use: 'Falling, melancholy figures.' },
  { name: 'Inclusive', display: 'Inc', does: 'Up then down, playing the top and bottom notes twice.', use: 'Rolling figures; the doubled ends give a lilt.' },
  { name: 'Exclusive', display: 'Exc', does: 'Up then down without repeating the ends.', use: 'Smooth back-and-forth, like fingerpicking.' },
  { name: 'Random', display: 'Rand', does: 'Held notes in random order (MCC: Arp Random type).', use: 'Ambient sparkle; bells.' },
  { name: 'Walk', display: 'Walk', does: 'Each step: usually the next note, sometimes the same or the previous one.', use: 'Wandering lines that still feel connected.' },
  { name: 'Pattern', display: 'Ptrn', does: 'Makes a random pattern from your notes that repeats. Every new key press makes a new one. Pattern length: hold Rec + channel keys.', use: 'Instant riff ideas. Like one? Press Hold and stop touching the keys.' },
  { name: 'Order', display: 'Ord', does: 'Notes in the order you pressed them.', use: 'Your own melody, looped.' },
];

export const KEYSTEP_HOWTOS: Howto[] = [
  {
    id: 'arp',
    title: 'Start the arpeggiator',
    steps: [
      'Seq/Arp switch (top left) to Arp.',
      'Turn the Seq/Arp Mode encoder to pick a mode (table below).',
      'Time Div: 1/8 or 1/16 to start. Triplet values (T) give a rolling feel.',
      'Press Play, then hold a chord. With the clock DIP on MIDI it runs on the MC8 tempo (see Sync).',
      'Arp range: Shift + Oct + adds octaves above, Shift + Oct − below (the button flashes faster for each extra octave).',
    ],
    notes: ['It will not run if the rear clock switches are not on Internal and no clock is arriving.'],
  },
  {
    id: 'hold',
    title: 'Hold',
    steps: [
      'Press Hold (lit): the arp keeps going after you let go.',
      'Playing a new chord replaces it; keep at least one key down to keep adding notes (up to 32), including in other octaves with Oct −/+.',
      'Press Hold again to clear. Stop also stops the arp.',
    ],
  },
  {
    id: 'step-record',
    title: 'Step-record a sequence',
    lede: '8 sequences, up to 64 steps, up to 8 notes per step (the Volca plays 3).',
    steps: [
      'Seq/Arp switch to Seq. Pick a slot with the Mode encoder (1–8). Stop if anything is running.',
      'Press Record. (This replaces the sequence in that slot.)',
      'Play a note or chord, lift every finger: that is one step. Repeat.',
      'Rest: press Tap (Rest/Tie). Press it again for a longer rest.',
      'Tie (hold into the next step): keep the key down and press Tap once per extra step.',
      'Legato (no re-pluck between notes): hold Tap down while you enter the run, release at the end.',
      'Press Stop when done, then Play to hear it.',
    ],
    notes: ['Time Div is ignored while step recording; it only sets playback speed.'],
  },
  {
    id: 'length',
    title: 'Set the length',
    steps: [
      'Hold Record and tap the channel keys (labelled 1–16 above the keys): the numbers add up. Rec + 16 = 16 steps; Rec + 16 + 16 + 8 + 2 = 42.',
      'An empty sequence of a set length: press and release Record, then hold Record and tap the lengths.',
      'MIDI Control Center → Sequence Length Update decides whether steps beyond a shortened length are kept or cleared.',
    ],
  },
  {
    id: 'realtime',
    title: 'Record in real time, overdub, append',
    steps: [
      'Real time (stopped): hold Record and press Play; play along. Notes snap to the nearest step. Real-time recording never makes a sequence longer, so set the length first.',
      'Real time (already playing): just press Record.',
      'Overdub: Shift + the OVERDUB key adds notes instead of replacing them.',
      'Append (add steps at the end): while it plays, Shift + Record, then play notes, Tap for rests, or hold Tap + key for ties.',
      'Clear last step: Shift + Stop. Restart from step 1: Shift + Play.',
    ],
  },
  {
    id: 'chain',
    title: 'Switch and "chain" sequences',
    lede: 'The KeyStep 37 has no song mode. Instead:',
    steps: [
      'While one plays, hold Shift and turn the Mode encoder to the next sequence; it starts when you release Shift.',
      'MIDI Control Center → Next Seq = End makes every change wait for the end of the current sequence, so switches land on the bar.',
      'For a verse-chorus line in one go, make one long sequence (up to 64 steps) or loop each part on its own RC-505 track.',
    ],
  },
  {
    id: 'save',
    title: 'Saving sequences',
    steps: [
      'The 8 sequences stay in the KeyStep; there is no save button on the unit.',
      'Back up and build a library on the computer: MIDI Control Center → Recall From (pulls the sequences, not the user chord) → Save As.',
      'Sending a template from MIDI Control Center overwrites the unit\u2019s sequences.',
    ],
  },
  {
    id: 'chord',
    title: 'Chord mode (chord memory)',
    lede: 'One key plays a whole chord. The Volca only sounds 3 notes, so keep chords small.',
    steps: [
      'Shift + Hold turns chord mode on (Chord button bright orange). Turning the Type knob also turns it on.',
      'Type: USr (yours), Oct, 5th, sus, min, m7, m9, m11, M, M7, M9, M11.',
      'Notes: how many notes are stacked. Turn it down for the Volca; anything past 3 is lost.',
      'Vel>Notes: fully left so every chord is the same size (the Volca ignores velocity anyway).',
      'Strum: center = all at once; right = low-to-high strum; left = high-to-low. Past 3 o\u2019clock / 9 o\u2019clock the strum locks to tempo.',
      'Your own chord: hold the Chord button and play the chord; it becomes USr.',
      'Shift + Hold again turns it off. Pressing Chord alone only swaps the knobs between chord and CC duty.',
    ],
    notes: ['Chords work on the arp and on sequences too: each arp or sequence note becomes the root of a chord.'],
  },
  {
    id: 'scale',
    title: 'Scale lock (no wrong notes)',
    steps: [
      'Shift + a SCALE key (above the keyboard): Chromatic, Major, Minor, Blues, or User.',
      'Root: Shift, hold the Scale key, then press the root in the lowest octave.',
      'Everything you play, the arp and the sequence are forced into that scale. Changing scale while a sequence runs re-harmonises it on the fly.',
    ],
  },
  {
    id: 'swing-gate',
    title: 'Swing and gate',
    steps: [
      'Gate (note length): Shift + a GATE key, 10% (staccato) to 90% (nearly legato).',
      'Swing: Shift + a SWING key: Off, 52, 54, 57, 60, 63, 67, 71, 75%. 54–57% is a gentle shuffle.',
      'Each sequence keeps its own gate and swing; the arp has its own too.',
    ],
  },
  {
    id: 'transpose',
    title: 'The transpose trick',
    lede: 'Record a line once in C, then play it in any key with one finger.',
    steps: [
      'Seq mode, sequence playing. Shift + Oct − = Transpose mode (Oct − lights).',
      'Press a key: the whole sequence moves to start from that note, relative to middle C. Lit white = the current transposition.',
      'MIDI Control Center → Transposition Latch = On keeps it there after you let go (best with guitar in your hands).',
      'Kbd Play instead (Shift + Oct +): the keys play over the sequence. Shift + Oct + + a channel key sends your keys on a different channel.',
    ],
    notes: ['Notes arriving on channel 16 also transpose the sequence, which is why nothing in the rig uses channel 16.'],
  },
  {
    id: 'channel',
    title: 'KeyStep and Volca on channel 11',
    steps: [
      'KeyStep: Shift + key 11 (the "Keyboard MIDI CH" labels). This also resets the Kbd Play channel to 11.',
      'Volca: hold MEMORY while switching it on, press key 11, then switch off and on.',
      'If the Volca ignores notes and knobs over MIDI: hold FUNC while switching on, key 7 (MIDI RX ShortMessage) must be on, REC to save.',
    ],
  },
  {
    id: 'sync',
    title: 'Sync to the MC8 clock',
    steps: [
      'Rear recessed switches (pen tip) = MIDI. Switch the KeyStep off and on after any clock-source change.',
      'Volca: MIDI Clock Src = Auto (default; FUNC power-up setting 6).',
      'MC8: tempo from TAP, a song bank or a SETUP clock preset. Bank 36 BASS → C SYNTH GO sends MIDI Start; D SYNTH STOP stops.',
      'While slaved, the Rate knob and Tap do nothing; the MC8 sets the tempo. Transport buttons still work.',
      'MIDI Control Center → Arm to Start: Off (default) = the sequence starts on the MC8\u2019s Start. On = it waits for you to press Play, then joins in time at the right step.',
      'To jam without the MC8: switches to Internal (and reboot), otherwise nothing plays.',
    ],
    notes: [
      'MIDI Start also starts the Volca\u2019s own sequencer. Keep one Volca memory (e.g. M8) empty and load it, or clear the current sequence, so it does not play along.',
      'Feed the Volca MIDI clock or a Sync In pulse, not both.',
    ],
  },
  {
    id: 'cv',
    title: 'CV / Gate out (for future gear)',
    steps: [
      'Three 3.5 mm jacks on the back: Pitch (which note), Gate (key down/up), Mod (Mod strip, velocity or aftertouch). They play one note at a time.',
      'Most modern gear (Eurorack, Behringer, Moog, Make Noise, Arturia): Pitch = 1 V/oct, Gate = V-trig 5 V. These are the defaults to check in MIDI Control Center → CV/Gate.',
      'Older Korg and Yamaha: Hz/V pitch and S-trig gate.',
      'Use plain 3.5 mm mono (TS) patch cables. Note Priority (Low/High/Last) decides which note wins when you play a chord.',
      'Kbd Play mode sends the running sequence to CV while your keys play MIDI: e.g. a CV bass synth sequenced while you play the Volca.',
    ],
  },
  {
    id: 'cc-knobs',
    title: 'Use the KeyStep knobs on the Volca',
    lede: 'The four Chord/CC knobs can turn Volca knobs over MIDI, in four banks.',
    steps: [
      'Press Chord so it goes white = CC mode. Shift + Chord repeatedly cycles banks (white, blue, purple, green).',
      'To change a knob\u2019s CC on the unit: on that bank hold Shift and hold Chord for two seconds (it blinks), turn the knob to pick the CC, press Chord to finish. MIDI Control Center is easier, and sets the channel (11) and a min/max range.',
      'Suggested white bank: 44 CUTOFF, 45 VCF EG INT, 49 ATTACK, 50 DECAY/RELEASE. Blue: 46 LFO RATE, 48 LFO CUTOFF INT, 52 DELAY TIME, 53 DELAY FEEDBACK.',
    ],
    notes: ['PEAK and VOLUME have no CC on the Volca. Its own knobs jump to the MIDI value when you send one.'],
  },
];

export const MCC_SETTINGS: { setting: string; set: string; why: string }[] = [
  { setting: 'Transposition Latch', set: 'On', why: 'One tap transposes and it stays, so a hand can go back to the guitar.' },
  { setting: 'Next Seq', set: 'End', why: 'Sequence changes land on the bar line.' },
  { setting: 'Arm to Start', set: 'Off (or On)', why: 'Off: the MC8 starts everything. On: the KeyStep passes the clock on but waits for your Play.' },
  { setting: 'Transpose Input channel', set: 'Leave 16', why: 'The rig keeps ch 16 empty; anything there would transpose the sequence.' },
  { setting: 'MIDI Thru', set: 'Off (leave)', why: 'On would also forward the MC8 chain\u2019s messages to the Volca, and incoming notes would stop transposing. Untested: it may double the clock.' },
  { setting: 'Mod strip CC', set: '47 (vibrato) or 11 (swell)', why: 'The Volca ignores CC 1. CC 47 = LFO PITCH INT gives vibrato on the strip; CC 11 = Expression gives a level swell.' },
  { setting: 'CC banks', set: 'Volca CCs on ch 11', why: 'See "Use the KeyStep knobs on the Volca".' },
  { setting: 'Velocity', set: 'Fixed (optional)', why: 'The Volca ignores it; fixed velocity keeps a future CV or MIDI synth consistent.' },
  { setting: 'Sync Clock In/Out', set: '1 pulse (Korg) if you use Sync Out', why: 'Only for driving a Volca or similar from the 3.5 mm Sync Out; MIDI clock needs nothing here.' },
  { setting: 'Device Settings → Export', set: 'Do it once', why: 'A file to restore all of the above after a factory reset.' },
];

export const KEYSTEP_RECIPES: Howto[] = [
  {
    id: 'arp-pad',
    title: 'Arpeggiated pad under guitar',
    lede: 'Volca on the warm pad or the arp pluck recipe.',
    steps: [
      'KeyStep: Arp, mode Walk (or Up), Time Div 1/8, Gate 90% for a smooth bed or 50% for pulses.',
      'Scale lock to the song\u2019s key (Shift + Minor, set the root) so every key you touch fits.',
      'Hold on. MC8 → SYNTH GO (or Play). Hold a three-note chord, add a note an octave up (Oct +) while still holding one key, then let go.',
      'Change the chord once every two or four bars with one hand; the arp keeps the time.',
      'Optional: record 4 bars into an RC-505 track, Stop the KeyStep, and the bed is free.',
    ],
  },
  {
    id: 'one-finger-bass',
    title: 'One-finger bass while looping on the RC-505',
    lede: 'Volca on the sub bass or plucky bass recipe.',
    steps: [
      'Step-record a one-bar bass rhythm on C: e.g. 8 steps at 1/8 with a rest or two and maybe an octave jump.',
      'MIDI Control Center: Transposition Latch = On. On the KeyStep: Shift + Oct − (Transpose).',
      'MC8 → SYNTH GO. Record the guitar chords on RC-505 track 1 (INPUT = INST1).',
      'At each chord change, tap the chord\u2019s root on the KeyStep with one finger; the bass line follows and stays there.',
      'When it works, record the bass onto track 2 (INPUT = INST2 only) and step away from the keys.',
    ],
  },
  {
    id: 'seq-then-guitar',
    title: 'Sequence a bass line, then play guitar over it',
    steps: [
      'Seq slot 1, Record, step in the line: notes, Tap for rests, hold + Tap for long notes. Stop.',
      'Set length (Rec + channel keys), Gate 50–70%, Swing 54% for a little push.',
      'MC8 tempo (TAP), then SYNTH GO: the sequence and the RC-505 rhythm/loops start together.',
      'Guitar on top. For a second section, put a variation in slot 2 and switch with Shift + Mode (Next Seq = End).',
    ],
  },
  {
    id: 'strum',
    title: 'Strummed chords from single keys',
    steps: [
      'Shift + Hold (chord mode). Type min or M, Notes down to three notes, Vel>Notes fully left.',
      'Strum knob a little right of center: low-to-high, like a slow downstroke.',
      'Play the root of each chord; with the warm pad or the 80s stab it sounds like a keyboard player strumming.',
    ],
  },
];

// ───────────────────────────── Rig integration ─────────────────────────────

export const ROUTES: { id: string; title: string; path: string[]; good: string; watch: string[] }[] = [
  {
    id: 'rc505',
    title: 'Dry into the RC-505 (the default)',
    path: ['KeyStep 37', 'Volca Keys (3.5 mm out)', 'RC-505 INST 2 L/MONO', 'MAIN → FRFR-GO / PHONES'],
    good: 'Clean and separate from the guitar: its own input EQ, its own loop tracks, nothing to repatch. The Volca\u2019s delay is its only effect.',
    watch: ['MENU → INPUT → SETUP: INST2 GAIN = LINE. INST 2 NS = 0 (the noise gate shortens pads).', 'Synth tracks INPUT = INST2 only; guitar tracks INST1 only.', 'INST 2 EQ: LO CUT 30–40 Hz; HI CUT 6–8 kHz takes the edge off the saw.'],
  },
  {
    id: 'pedals',
    title: 'Through the pedal chain',
    path: ['Volca Keys', 'board patch-bay input (instead of the guitar)', 'tuner → Pitch Fork+ → HM300 → Ridge → Moho → Elipse → POG3 → Tensor → NightSky → ACS1', 'RC-505 INST 1'],
    good: 'Every MC8 scene, the NightSky, Tensor and Elipse all work on the synth. Best for the shoegaze/ambient wash.',
    watch: [
      'You lose the guitar on INST 1 until you swap cables back. For both at once, loop one first.',
      'Start the Volca VOLUME at 9–10:00 and raise it: it is far hotter than a pickup and will slam the drives and the HM300.',
      'Fuzz reacts to what feeds it; the Pitch Fork+ buffer sits first, so the fuzz sees a buffered signal either way. Start with Moho gain low.',
      'The ACS1 adds an amp and cabinet: pick a clean preset, or enjoy the darker tone.',
    ],
  },
  {
    id: 'rc505-fx',
    title: 'Dry in, then loop and process on the RC-505',
    path: ['Volca Keys', 'RC-505 INST 2', 'track FX / reverse on the synth track'],
    good: 'Keeps the board for the guitar; the RC-505\u2019s own input and track effects (filters, reverse, delay-type effects) can treat the synth loop.',
    watch: ['Check which RC-505 effects are on the INPUT FX vs TRACK FX banks in its manual before relying on them live.'],
  },
];

export const LEVEL_CAUTIONS: string[] = [
  'The Volca\u2019s output is a headphone jack: a strong, low-impedance signal, much louder than a guitar. LINE gain on the RC-505; turned well down into pedals.',
  'Use a cable with a stereo (TRS) 3.5 mm plug on the Volca end. A mono (TS) 3.5 mm plug shorts the right channel to ground; most headphone outputs tolerate it, but TRS is cleaner.',
  'Plugging into the headphone jack mutes the Volca\u2019s speaker. Turn VOLUME down before plugging or unplugging: it pops.',
  'Hum or whine: the KeyStep on the oraimo GaN USB port is the usual suspect (see the KeyStep gear page). The Volca on batteries is the quietest option.',
  'Power: the Volca is center-positive. Never a straight board-supply cable; see /power.',
  'Volca delay FEEDBACK past about 1:00, plus NightSky or Tensor feedback, can run away. Keep the RC-505 master low while experimenting.',
  'MC8 CCs do not reach the Volca: the KeyStep does not forward the chain\u2019s messages with MIDI Thru Off (the setting the rig uses). Control the Volca from the KeyStep knobs instead.',
];

export const LOOPING: string[] = [
  'The RC-505 follows the MC8 clock, so loops and KeyStep sequences share one tempo. Set the tempo before the first loop; the first loop sets the bar length.',
  'Record the synth in whole bars (2, 4 or 8). Start recording on a downbeat, and let the KeyStep run through the loop point so the end and start join.',
  'One synth part per track: bass on one, pad on another, so each has its own level and can be muted.',
  'Record a synth loop, stop the KeyStep (SYNTH STOP), and both hands are free for guitar.',
  'Volca on its own sequencer (REC/PLAY) is another source: with Clock Src Auto it runs from the same MC8 Start.',
];

export const TEMPO_DELAY: string[] = [
  'Volca: FUNC + TEMPO DELAY locks its delay time to the incoming MC8 clock; the TIME knob then works against the tempo. FEEDBACK under noon for clean repeats.',
  'KeyStep arp and sequence: always on the MC8 tempo with the DIP on MIDI.',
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
  { title: 'Pattern-mode accidents', genre: 'post-rock', idea: 'KeyStep Arp on Pattern: press keys until a pattern you like appears, Hold it, record 8 bars to the RC-505, then write guitar to it.' },
  { title: 'Reverse pad', genre: 'shoegaze', idea: 'Record 4 bars of pad, reverse that RC-505 track, and play forward guitar over the reversed swell.' },
  { title: 'Slow Berlin build', genre: 'ambient', idea: 'Berlin sequence with the filter nearly closed; open it over two minutes while the guitar adds one NightSky layer at a time.' },
];

// ───────────────────────────── Gear ideas ─────────────────────────────

export const PRICE_DATE = 'November 2026';

export type GearGroup = 'bass' | 'drums' | 'cv' | 'ambient' | 'groovebox' | 'utility';
export const GEAR_GROUPS: { id: GearGroup; label: string; blurb: string }[] = [
  { id: 'bass', label: 'Bass synths', blurb: 'A dedicated bass voice so the Volca Keys is free for pads and leads.' },
  { id: 'cv', label: 'Mono / paraphonic with CV', blurb: 'Plays straight from the KeyStep\u2019s Pitch + Gate jacks: no MIDI thru box needed.' },
  { id: 'ambient', label: 'Small and good for ambient', blurb: 'Pads, textures and effects in a small footprint.' },
  { id: 'drums', label: 'Drums', blurb: 'Lower priority: the RC-505 rhythm and the Alesis kit already cover beats.' },
  { id: 'groovebox', label: 'Samplers / grooveboxes', blurb: 'Sample, resample and sequence loops.' },
  { id: 'utility', label: 'Utility', blurb: 'What you need to add a second MIDI synth.' },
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
  /** How it connects to the KeyStep 37 (and the rig). */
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
    id: 'volca-bass',
    name: 'Volca Bass',
    maker: 'Korg',
    group: 'bass',
    price: [130, 160],
    connects: '5-pin MIDI In (no thru) + Sync In/Out. Needs a MIDI thru box after the KeyStep, or clock-only from the Volca Keys Sync Out.',
    why: 'Same size, power and workflow as the Volca Keys, three oscillators and a slide function: the cheapest real acid/sub bass for the rig.',
    pick: true,
    url: 'https://www.sweetwater.com/store/detail/VolcaBass--korg-volca-bass-analog-bass-synth-module-and-sequencer',
  },
  {
    id: 'td-3',
    name: 'TD-3',
    maker: 'Behringer',
    group: 'bass',
    price: [149, 199],
    connects: '5-pin MIDI In and Out/Thru, USB, CV/Gate out (no CV in). Put it before the Volca: KeyStep → TD-3 IN, TD-3 THRU → Volca.',
    why: 'A 303 clone with the 303-style diode filter, accent and slide: proper acid bass. Its MIDI thru solves the "Volca has no thru" problem.',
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
    why: 'A Mother-32-style semi-modular with a Moog-type ladder filter: deep bass and squelch the Volca can\u2019t do. On CV it needs no thru box, and the Volca stays on MIDI.',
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
    why: 'Minimoog-style: three oscillators and the classic filter. Huge bass and singing leads; its MIDI thru can feed the Volca.',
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
    id: 'volca-drum',
    name: 'Volca Drum / Volca Beats',
    maker: 'Korg',
    group: 'drums',
    price: [120, 150],
    connects: '5-pin MIDI In + Sync. Clock-only from the Volca Keys Sync Out works with no thru box.',
    why: 'Drum is physical-modelling (metallic, weird, great for industrial/ambient); Beats is analog 808-ish.',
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
    id: 'midi-thru',
    name: 'MIDI thru box (1 in, 4–5 out)',
    maker: 'CME / MIDI Solutions / Kenton',
    group: 'utility',
    price: [40, 85],
    connects: 'KeyStep MIDI Out → box → Volca Keys + the new synth (each on its own channel).',
    why: 'The Volca Keys has no MIDI out or thru, so any second 5-pin MIDI synth needs one (unless that synth has its own thru and goes first).',
    url: 'https://www.sweetwater.com/store/search?s=midi+splitter',
  },
];

export const GEAR_NOTES: string[] = [
  `Prices are approximate new US street prices seen in ${PRICE_DATE} (Sweetwater, Guitar Center, Equipboard, makers\u2019 shops). They move; check before buying.`,
  'Nothing here is owned or planned: it is a list of ideas, not the gear list.',
  'The KeyStep\u2019s USB port is a device port. Two USB devices cannot talk to each other without a computer or a USB host box, so plan on 5-pin MIDI, TRS MIDI or CV.',
  'Channels: give a new synth a free channel (9, 10, 12, 13 or 14 are unused; never 16). Kbd Play mode can send your keys to one channel while the sequence plays another.',
  'Clock is already handled: anything downstream of the KeyStep or the Volca Sync Out follows the MC8.',
];

export const ROLES_FOR_PATCH: { role: Role | 'other'; hint: string }[] = [
  { role: 'bass', hint: 'subs, plucks, acid' },
  { role: 'pad', hint: 'pads, washes, drones' },
  { role: 'lead', hint: 'leads, bells' },
  { role: 'arp', hint: 'arp sounds, sequences' },
  { role: 'fx', hint: 'hits, noise, weird' },
  { role: 'other', hint: 'anything else' },
];
