/**
 * POG3 preset numbers and "settings to try" recipes.
 *
 * Rule (Steven): anything the POG3 can do comes from the POG3, because the MC8
 * recalls it over MIDI (ch 4, CC81 = load preset + on). The Pitch Fork+ (no MIDI)
 * keeps only what the POG3 cannot do: semitone tunings, intervals other than
 * octaves and the fifth, unison detune doubles, and expression bends/dives/glides.
 *
 * POG3 facts used here (manual, see docs/manuals/research): voices DRY, −2 oct,
 * −1 oct, +5th, +1 oct, +2 oct, each with level (CC111–116) and pan; ATTACK
 * (volume swell), FILTER (+ Q, ENV), DETUNE (moves +1/+2 only, plus DRY with DRY
 * DETUNE on), FOCUS, SPREAD; 100 presets, 1–10 factory.
 */
import type { PfUse } from './pitchfork.ts';

/** POG3 presets in the manual's 1-based numbering. CC81 value = preset − 1. */
export const POG3 = {
  organ: 1,
  octUp: 90,
  sub: 91,
  warp: 92,
  fakeBass: 93,
  harm5: 94,
  shim: 95,
  twelve: 96,
  organPad: 97,
  wash: 98,
} as const;
export const pog3Load = (preset: number) => preset - 1;

/** Presets this list adds (the rest already exist in the plan). */
export const POG3_NEW: number[] = [POG3.harm5, POG3.shim, POG3.twelve, POG3.organPad, POG3.wash];

export interface Pog3Setup {
  /** Slider levels, % of travel. */
  dry: number;
  sub2: number;
  sub1: number;
  fifth: number;
  up1: number;
  up2: number;
  attack: number;
  filter: number;
  detune: number;
  /** Buttons that are on (everything else off). */
  on: string[];
}

export interface Pog3Recipe {
  id: string;
  preset: number;
  /** A reused preset: the scene sends these CCs after loading it (e.g. a lower voice level). */
  overrides?: string;
  name: string;
  title: string;
  uses: PfUse[];
  genres: string[];
  guitars: string[];
  /** Only for presets this list defines; reused presets keep the settings on /genres. */
  setup?: Pog3Setup;
  /** The Pitch Fork+ recipe it replaces (the old slot number, for the report and the page). */
  replaces: string;
  play: string;
  why: string;
  tweak: string;
  chain: string;
  mc8: { bank: number | string; key: string; note: string }[];
  /** Where the Pitch Fork+ version still differs (before the drives). */
  preDriveAlt?: string;
  unverified?: string[];
}

const FIFTH_REGISTER = 'Which octave the +5th voice sits in (a fifth above the dry, or above +1 oct) is not spelled out in the manual: check by ear.';

export const POG3_RECIPES: Pog3Recipe[] = [
  {
    id: 'harm5',
    preset: POG3.harm5,
    name: 'HARM 5',
    title: 'Fifth harmony lead (+5th voice under the dry)',
    uses: ['harmony', 'heavy'],
    genres: ['metal', 'hardcore', 'swedeath'],
    guitars: ['schecter-c7-pro', 'schecter-avenger'],
    setup: { dry: 100, sub2: 0, sub1: 0, fifth: 60, up1: 0, up2: 0, attack: 0, filter: 100, detune: 0, on: ['FOCUS'] },
    replaces: 'Pitch Fork+ 13 HARM 5 (fifth up)',
    play: 'Melodic leads and twin-guitar lines. Avoid sitting on the 7th of a major key (2nd of a minor key): its fifth is a semitone off.',
    why: 'The POG3 has a dedicated fifth voice, so the harmony comes back with the scene instead of a stomp. A fixed fifth is in key on six of seven scale notes.',
    tweak: '+5th level first (just under the dry). Add −1 oct at 30% for a thicker, octave-down double.',
    chain: 'After the Ridge tight boost, before the ACS1 amp (boost + lead plate).',
    mc8: [
      { bank: 31, key: 'N', note: 'METAL HARMONY loads it.' },
      { bank: 32, key: 'M', note: 'HARDCORE HARMONY loads it.' },
    ],
    preDriveAlt: 'The Pitch Fork+ sits before the Ridge, so its fifth is shifted clean and tracks tighter; the POG3 shifts the boosted signal. The Ridge here is a low-gain boost, so the difference should be small.',
    unverified: [FIFTH_REGISTER],
  },
  {
    id: 'shimmer',
    preset: POG3.shim,
    name: 'SHIMMER',
    title: 'Octave-up shimmer source into the LVX and NightSky',
    uses: ['octave', 'ambient'],
    genres: ['ambient', 'shoegaze', 'experimental'],
    guitars: ['schecter-avenger', 'gretsch-g5191'],
    setup: { dry: 100, sub2: 0, sub1: 0, fifth: 0, up1: 55, up2: 30, attack: 45, filter: 100, detune: 15, on: ['FOCUS'] },
    replaces: 'Pitch Fork+ 18 SHIMR',
    play: 'Slow open chords and single notes above the 5th fret, let them ring; Sustainiac on for endless notes.',
    why: 'Octaves before a big reverb give it a bright, pitched layer to smear. ATTACK swells the octaves in behind the pick, which replaces the old pedal swell.',
    tweak: '+2 oct level first (glassy and fizzy if high), then ATTACK.',
    chain: 'Elipse vibe → POG3 → Tensor → LVX 93 SHIMMER DLY (octave-up repeats) → NightSky huge pad. Gate off.',
    mc8: [{ bank: 1, key: 'Q', note: 'HOME SHIMMER: POG3 95, Elipse vibe, LVX 93 SHIMMER DLY, NightSky huge pad.' }],
  },
  {
    id: 'twelve',
    preset: POG3.twelve,
    name: '12 STRING',
    title: '12-string-ish: a quiet, slightly detuned octave up',
    uses: ['octave'],
    genres: ['shoegaze', 'experimental', 'punk'],
    guitars: ['schecter-avenger', 'gretsch-g5191', 'taylor-gs-mini'],
    setup: { dry: 100, sub2: 0, sub1: 0, fifth: 0, up1: 35, up2: 0, attack: 0, filter: 100, detune: 12, on: ['FOCUS'] },
    replaces: 'Pitch Fork+ 19 12STR and 27 GS 12 (GS Mini)',
    play: 'Open chords, arpeggios, jangly strumming on the neck/middle pickup; the Gretsch on both pickups. GS Mini through the board\u2019s patch bay works the same.',
    why: 'A 12-string pairs low strings with thin octave strings that are never quite in tune. A quiet octave with a little DETUNE (which only moves +1/+2) imitates that.',
    tweak: '+1 oct level: stop just before it sounds like a separate note. On the GS Mini pull it down a notch (piezo octaves get brittle).',
    chain: 'Elipse Classic Chorus → POG3 → NightSky room.',
    mc8: [{ bank: 1, key: 'R', note: 'HOME 12 STRING: POG3 96, Elipse chorus, room. For the GS Mini, also try bank 36, page 2, switch D (ACS BYPASS).' }],
  },
  {
    id: 'organ',
    preset: POG3.organPad,
    name: 'ORGAN',
    title: 'Fifth-plus-octave organ pad, pick-less',
    uses: ['harmony', 'ambient', 'octave'],
    genres: ['ambient', 'experimental', 'doom'],
    guitars: ['schecter-avenger', 'gretsch-g5191'],
    setup: { dry: 60, sub2: 0, sub1: 0, fifth: 40, up1: 65, up2: 20, attack: 55, filter: 75, detune: 0, on: ['FOCUS', 'DRY ATTACK'] },
    replaces: 'Pitch Fork+ 20 ORGAN',
    play: 'Single notes and two-note shapes, slow. ATTACK hides the pick, so it plays like an organ swell.',
    why: 'Octaves and a fifth are organ drawbars, consonant over any root. DRY ATTACK swells the dry too, so there is no pick click at all. Into the vibe it gets close to a rotary speaker.',
    tweak: '+5th level first (whistly if high), then ATTACK. Preset 1 (the HOME OCTAVE scene) stays as your existing organ/12-string sound; if it already sounds like this, use it and skip 97.',
    chain: 'Elipse 60s Vibe → POG3 → NightSky pad. Gate off.',
    mc8: [{ bank: 1, key: 'S', note: 'HOME ORGAN: POG3 97, Elipse vibe, NightSky huge pad.' }],
    unverified: [FIFTH_REGISTER],
  },
  {
    id: 'wash',
    preset: POG3.wash,
    name: 'WASH',
    title: 'Shoegaze wash: detuned dry plus a detuned octave, swelling in',
    uses: ['ambient', 'octave'],
    genres: ['shoegaze', 'ambient'],
    guitars: ['schecter-avenger'],
    setup: { dry: 100, sub2: 0, sub1: 0, fifth: 0, up1: 40, up2: 0, attack: 30, filter: 80, detune: 55, on: ['FOCUS', 'DRY DETUNE'] },
    replaces: 'Pitch Fork+ 21 WASH',
    play: 'Fuzzed open chords, then bend the whole chord with the Floyd for the "glide" sound.',
    why: 'DRY DETUNE puts the detune on the dry as well as the octave, so the chord loses its edges; ATTACK softens the pick.',
    tweak: 'DETUNE first, then +1 oct level. For the old two-voice unison spread, add Pitch Fork+ 13 DOUBLE (it is the only unison double in the rig).',
    chain: 'Moho fuzz → POG3 (the octave is made from the fuzzed signal: messier, more ring-mod-like) → NightSky pad.',
    mc8: [{ bank: 1, key: 'T', note: 'HOME WASH: Moho fuzz, POG3 98, driven amp, NightSky huge pad.' }],
    preDriveAlt: 'The old Pitch Fork+ wash shifted before the fuzz: cleaner octave, and a second unison voice at −14 cents the POG3 cannot make.',
  },
  {
    id: 'bari',
    preset: POG3.sub,
    name: 'SUB / BASS',
    title: 'Octave down: baritone thickness (91 SUB) or fake bass (93)',
    uses: ['octave', 'heavy'],
    genres: ['doom', 'experimental', 'shoegaze'],
    guitars: ['schecter-avenger', 'gretsch-g5191'],
    replaces: 'Pitch Fork+ 17 BARI',
    play: 'Riffs that need more body (SUB), or bass lines on the low strings with the neck pickup and tone down (FAKE BASS). Avenger, not the C-7: an octave under low A is 27.5 Hz.',
    why: 'These presets already exist in the plan and load with the scene. The −1 voice is consonant under any note.',
    tweak: 'SUB: −1 oct level. FAKE BASS: the scene sends DRY 0 and −1 full, so tweak FILTER instead.',
    chain: 'After the drives: the octave comes from the distorted signal (91 in DOOM is after the Moho).',
    mc8: [
      { bank: 34, key: 'F', note: 'DOOM SUB toggles 91 over any scene.' },
      { bank: 36, key: 'A', note: 'BASS FAKE BASS loads 93.' },
    ],
    preDriveAlt: 'The Pitch Fork+ version blended dry → octave on EX-P #2 (heel guitar, toe bass) and shifted before the drives. The POG3 has no pedal on it in these banks.',
  },
  {
    id: 'doom-sub',
    preset: POG3.sub,
    name: 'DOOM SUB',
    title: 'Doom drone octave: the POG3 sub under the Moho riff',
    uses: ['heavy', 'octave'],
    genres: ['doom'],
    guitars: ['schecter-avenger', 'schecter-c7-pro'],
    replaces: 'Pitch Fork+ 24 DOOM (its −1 oct part)',
    play: 'Slow riffs on the A, D and G strings, open low strings droning. Add Pitch Fork+ 20 (a fourth below) for the low fifth.',
    why: 'DOOM SUB RIFF already loads 91 SUB. The fourth below is the only part the POG3 cannot make, so only that stays on the Pitch Fork+.',
    tweak: '−1 oct level. On the C-7 the ACS1 DOOM HPF (35 Hz) trims the 27.5 Hz under the low A.',
    chain: 'Pitch Fork+ 20 (optional) → Moho doom fuzz → POG3 91 → ACS1 DOOM → NightSky pad.',
    mc8: [{ bank: 34, key: 'B', note: 'DOOM SUB RIFF.' }],
    preDriveAlt: 'Old slot 24 shifted the octave clean, before the Moho: a tighter sub. The POG3 sub is made from the fuzz: rougher.',
  },
  {
    id: 'swede-sub',
    preset: POG3.sub,
    overrides: 'CC111 DRY 127 · CC113 −1 oct 40 (about 30%)',
    name: 'SWE SUB',
    title: 'Octave-down layer for Swedish death heft (POG3 after the HM300)',
    uses: ['heavy', 'octave'],
    genres: ['swedeath', 'metal'],
    guitars: ['schecter-c7-pro', 'schecter-avenger'],
    replaces: 'Pitch Fork+ 25 SWEDE',
    play: 'Tremolo-picked riffs and d-beat chords with the HM300 on.',
    why: 'Reuses 91 SUB and pulls the −1 voice down to about 30%, so it adds weight under the chainsaw without mush.',
    tweak: 'The −1 level in the button (CC113 40). Higher for more weight on the Avenger; on the C-7 in drop A keep it low, since the octave under low A is 27.5 Hz.',
    chain: 'HM300 → POG3 (sub of the distorted signal) → ACS1 SWEDEATH.',
    mc8: [{ bank: 31, key: 'O', note: 'METAL SWE SUB toggles it on top of SWEDEATH (page 2, switch E).' }],
    preDriveAlt: 'Pitch Fork+ 21 SWEDE (alt, pre-drive) puts the octave into the HM300 instead: the HM300 distorts both voices together, which is a different, grindier sound.',
  },
  {
    id: 'bass8',
    preset: POG3.octUp,
    overrides: 'CC111 DRY 127 · CC115 +1 oct 45 (about 35%) · other voices 0',
    name: 'BASS OCT+',
    title: 'Bass with an octave course (8-string bass sheen)',
    uses: ['octave'],
    genres: ['grunge', 'punk', 'experimental'],
    guitars: ['ibanez-gsrm20', 'schecter-stiletto-extreme-4'],
    replaces: 'Pitch Fork+ 28 BASS 8',
    play: 'Root-note lines in the upper half of the neck, into the RC-505 as a bass track. The miKro is the natural board bass.',
    why: 'Reuses 90 OCT UP with the +1 voice turned down to about 35% and the dry full; no new preset. Octave up tracks far better on bass than octave down.',
    tweak: 'The +1 level (CC115 45).',
    chain: 'Bass → tuner → POG3 → ACS1 BASS → RC-505 INST 1.',
    mc8: [{ bank: 36, key: 'N', note: 'BASS OCT+ toggles it on top of REAL BASS (page 2, switch E).' }],
    unverified: ['EHX gives no low-note tracking range: test the low E/A strings.'],
  },
];

export const pog3Recipe = (id: string) => POG3_RECIPES.find((r) => r.id === id);
export const pog3Href = (hash?: string) => `/gear/pog3/settings${hash ? `#${hash}` : ''}`;
export const pog3NoteRef = (preset: number) => `pog3:${preset}`;

const pct = (v: number) => `${v}%`;

/** One-line settings for the /genres preset table and the build checklist. */
export function pog3Summary(r: Pog3Recipe): string {
  const s = r.setup;
  if (!s) return `Reuses preset ${r.preset}${r.overrides ? `; the scene sends ${r.overrides}` : ''}.`;
  const voices = [
    ['DRY', s.dry],
    ['−2 OCT', s.sub2],
    ['−1 OCT', s.sub1],
    ['+5th', s.fifth],
    ['+1 OCT', s.up1],
    ['+2 OCT', s.up2],
  ] as const;
  const levels = voices.filter(([, v]) => v > 0).map(([k, v]) => `${k} ${pct(v)}`);
  const zero = voices.filter(([, v]) => v === 0).map(([k]) => k);
  return [
    levels.join(', '),
    zero.length ? `${zero.join(' / ')} 0` : null,
    `ATTACK ${pct(s.attack)}`,
    `FILTER ${pct(s.filter)} (low-pass)`,
    `DETUNE ${pct(s.detune)}`,
    `on: ${s.on.join(', ')}; other buttons off`,
    'pans centre',
  ]
    .filter(Boolean)
    .join(' · ') + '.';
}

/** Which pitch pedal: shown at the top of both settings pages. */
export const PITCH_RULE = [
  'POG3 (MIDI, recalled by the MC8): octaves up and down (−2, −1, +1, +2), the fifth, octave detune, attack swells and filtered octaves.',
  'Pitch Fork+ (by hand): semitone tunings (Eb, D standard), every other interval (thirds, fourths), a unison detune double, and anything on the expression pedal: bends, dives, glides.',
  'Position matters: the Pitch Fork+ sits before the HM300, Ridge and Moho (shifts a clean signal); the POG3 sits after them (shifts the driven signal, rougher). Where that changes the sound, the Pitch Fork+ version is listed as "alt (pre-drive)".',
];
