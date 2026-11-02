/**
 * /learn content. All progressions, riff ideas and warm-ups here are written
 * for the rig; nothing is copied from the books listed below.
 */
import type { Family } from '../lib/learn-voicings.ts';
import type { Mode } from '../lib/learn-theory.ts';

// ───────────────────────────── books ─────────────────────────────

export interface Book {
  slug: string;
  title: string;
  author: string;
  publisher: string;
  url: string;
  blurb: string;
  /** Companion page on the rig, if any. */
  companion?: { href: string; label: string };
}

export const BOOKS: Book[] = [
  {
    slug: 'progressions-classics',
    title: 'Progressions: Classics, Vols 1–3',
    author: 'The Guitar Institute',
    publisher: 'The Guitar Institute',
    url: 'https://theguitarinstitute.co/pages/pcl1',
    blurb:
      'Three volumes of classic progressions. Each progression is worked through in about ten voicings up the neck, in all 12 keys. Vol 1 sticks to progressions built around the I chord, Vol 2 brings in the ii, and Vol 3 the iii.',
    companion: { href: '/learn/voicings', label: 'Voicings up the neck: any classic progression, any key, every position' },
  },
];

/** rig_notes ref for "which page of the book covers this progression". */
export const bookRefNote = (progId: string, slug = 'progressions-classics') => `book:${slug}:${progId}`;

// ───────────────────────────── classic progressions by position (/learn/voicings) ─────────────────────────────

export interface ClassicProgression {
  id: string;
  name: string;
  /** Chords drawn in each position, as triads (or as written). */
  numerals: string[];
  /** Same progression with 7th chords: used by the 7ths toggle, drop-2 and shells. */
  sevenths: string[];
  mode: Mode;
  key: string;
  /** Full form when the drawn cycle is a summary (12-bar). */
  form?: string[];
  feel: string;
  /** Open with 7ths on (jazz cadences, blues). */
  seventhsDefault?: boolean;
  /** /lab scale id + starter preset for the "Practise in /lab" link. */
  labScale: string;
  labPreset?: string;
}

export const CLASSICS: ClassicProgression[] = [
  { id: 'I-V-vi-IV', name: 'I–V–vi–IV', numerals: ['I', 'V', 'vi', 'IV'], sevenths: ['Imaj7', 'V7', 'vi7', 'IVmaj7'], mode: 'major', key: 'G', labScale: 'major', labPreset: 'pop',
    feel: 'The pop loop. Four chords that never quite stop moving.' },
  { id: 'I-vi-IV-V', name: 'I–vi–IV–V (50s)', numerals: ['I', 'vi', 'IV', 'V'], sevenths: ['Imaj7', 'vi7', 'IVmaj7', 'V7'], mode: 'major', key: 'C', labScale: 'major', labPreset: '50s',
    feel: 'Fifties ballad changes; the V pulls straight back to the top.' },
  { id: 'doo-wop', name: 'I–vi–ii–V (doo-wop)', numerals: ['I', 'vi', 'ii', 'V'], sevenths: ['Imaj7', 'vi7', 'ii7', 'V7'], mode: 'major', key: 'C', labScale: 'major',
    feel: 'The 50s loop with ii in place of IV: smoother bass, more pull into V.' },
  { id: 'ii-V-I', name: 'ii–V–I (major)', numerals: ['ii', 'V', 'I'], sevenths: ['ii7', 'V7', 'Imaj7'], mode: 'major', key: 'C', seventhsDefault: true, labScale: 'major', labPreset: 'jazz251',
    feel: 'The jazz cadence. Each chord root is a 5th below the last.' },
  { id: 'ii-V-i', name: 'iiø–V–i (minor)', numerals: ['ii°', 'V', 'i'], sevenths: ['iiø7', 'V7', 'i7'], mode: 'minor', key: 'A', seventhsDefault: true, labScale: 'harmonicMinor',
    feel: 'Minor-key cadence: half-diminished ii, a major V borrowed from harmonic minor, home to minor i.' },
  { id: 'blues', name: 'I–IV–V (12-bar blues)', numerals: ['I', 'IV', 'V'], sevenths: ['I7', 'IV7', 'V7'], mode: 'major', key: 'A', seventhsDefault: true, labScale: 'mixolydian', labPreset: 'blues',
    form: ['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'],
    feel: 'Three dominant 7ths over twelve bars. Without the 7ths it is the plain three-chord workhorse.' },
  { id: 'vi-IV-I-V', name: 'vi–IV–I–V', numerals: ['vi', 'IV', 'I', 'V'], sevenths: ['vi7', 'IVmaj7', 'Imaj7', 'V7'], mode: 'major', key: 'C', labScale: 'major', labPreset: 'axis',
    feel: 'The pop loop started on the relative minor: same chords, darker colour.' },
  { id: 'andalusian', name: 'i–♭VII–♭VI–V (Andalusian)', numerals: ['i', 'VII', 'VI', 'V'], sevenths: ['i7', 'VII7', 'VImaj7', 'V7'], mode: 'minor', key: 'A', labScale: 'minor', labPreset: 'andalusian',
    feel: 'A stepwise fall in the bass, from flamenco to metal. The major V is the twist.' },
  { id: 'mixo-rock', name: 'I–♭VII–IV (mixolydian rock)', numerals: ['I', 'bVII', 'IV'], sevenths: ['I7', 'bVIImaj7', 'IVmaj7'], mode: 'major', key: 'D', labScale: 'mixolydian',
    feel: 'Classic-rock swagger: the ♭VII comes from the mixolydian mode.' },
  { id: 'i-bVI-bIII-bVII', name: 'i–♭VI–♭III–♭VII', numerals: ['i', 'VI', 'III', 'VII'], sevenths: ['i7', 'VImaj7', 'IIImaj7', 'VII7'], mode: 'minor', key: 'E', labScale: 'minor', labPreset: 'minorpop',
    feel: 'The anthemic minor loop; the relative-major cousin of I–V–vi–IV.' },
  { id: 'I-iii-IV-iv', name: 'I–iii–IV–iv', numerals: ['I', 'iii', 'IV', 'iv'], sevenths: ['Imaj7', 'iii7', 'IVmaj7', 'iv7'], mode: 'major', key: 'C', labScale: 'major',
    feel: 'Climbing to IV then softening it to minor. One note drops a half step and the mood turns bittersweet.' },
  { id: 'canon', name: 'Pachelbel / canon', numerals: ['I', 'V', 'vi', 'iii', 'IV', 'I', 'IV', 'V'], sevenths: ['Imaj7', 'V7', 'vi7', 'iii7', 'IVmaj7', 'Imaj7', 'IVmaj7', 'V7'], mode: 'major', key: 'D', labScale: 'major', labPreset: 'canon',
    feel: 'Eight chords, with the bass walking down and then back up to V.' },
  { id: 'circle', name: 'iii–vi–ii–V–I (circle)', numerals: ['iii', 'vi', 'ii', 'V', 'I'], sevenths: ['iii7', 'vi7', 'ii7', 'V7', 'Imaj7'], mode: 'major', key: 'C', labScale: 'major',
    feel: 'Roots fall by 5ths all the way home: the turnaround behind countless standards.' },
  { id: 'i-iv-v', name: 'i–iv–v (minor)', numerals: ['i', 'iv', 'v'], sevenths: ['i7', 'iv7', 'v7'], mode: 'minor', key: 'A', labScale: 'minor', labPreset: 'minor64',
    feel: 'Plain natural minor: folk, blues-rock, doom.' },
];

export const classicById = (id: string) => CLASSICS.find((p) => p.id === id);

// ───────────────────────────── Pickup Music (public URLs only) ─────────────────────────────

export const PICKUP = {
  app: 'https://my.pickupmusic.com/',
  ios: 'https://apps.apple.com/us/app/pickup-music-music-lessons/id6503952069',
  site: 'https://www.pickupmusic.com/guitar',
  classes: 'https://www.pickupmusic.com/guitar/classes',
  instructors: 'https://www.pickupmusic.com/guitar/instructors',
};

const PU = 'https://www.pickupmusic.com/guitar/guitar-classes/';
export const PICKUP_COURSES: { title: string; url: string; kind: 'Pathway' | 'Bootcamp' | 'Course' }[] = [
  { title: 'Beginner Learning Pathway', url: PU + 'beginner-learning-pathway', kind: 'Pathway' },
  { title: 'Late Beginner Pathway', url: PU + 'late-beginner-pathway', kind: 'Pathway' },
  { title: 'Intermediate Learning Pathway', url: PU + 'intermediate-learning-pathway', kind: 'Pathway' },
  { title: 'Late Intermediate Learning Pathway', url: PU + 'late-intermediate-learning-pathway', kind: 'Pathway' },
  { title: 'Soloing Learning Pathway', url: PU + 'soloing-learning-pathway', kind: 'Pathway' },
  { title: 'Jazz Learning Pathway', url: PU + 'jazz-learning-pathway', kind: 'Pathway' },
  { title: 'Neo Soul Pathway', url: PU + 'neo-soul-pathway', kind: 'Pathway' },
  { title: 'Blues Bootcamp', url: PU + 'blues-bootcamp', kind: 'Bootcamp' },
  { title: 'CAGED Bootcamp', url: PU + 'caged-bootcamp', kind: 'Bootcamp' },
  { title: 'Country Bootcamp', url: PU + 'country-bootcamp', kind: 'Bootcamp' },
  { title: 'The 3:2 System', url: PU + '3-2-system', kind: 'Course' },
];

export const PICKUP_TOOLS = [
  { title: 'Chord library', url: 'https://www.pickupmusic.com/tools/guitar-chord-library' },
  { title: 'Metronome', url: 'https://www.pickupmusic.com/tools/metronome' },
  { title: 'Tuner', url: 'https://www.pickupmusic.com/tools/guitar-tuner' },
];

export const LESSON_STATUS = [
  { id: 'doing', label: 'In progress' },
  { id: 'todo', label: 'To do' },
  { id: 'done', label: 'Done' },
] as const;

// ───────────────────────────── warm-ups ─────────────────────────────

export interface WarmUp {
  id: string;
  name: string;
  how: string;
}

export const WARMUPS: WarmUp[] = [
  { id: 'spider', name: 'Chromatic spider', how: 'Fingers 1-2-3-4 on each string, low E to high E and back, one finger per fret. Metronome at 70, alternate picking; nudge up 5 bpm when it is clean.' },
  { id: 'changes', name: 'One-minute changes', how: 'Pick two chords you fumble between. Switch for 60 seconds and count clean changes. Write the number in the log and beat it next time.' },
  { id: 'triads', name: 'Triad climb', how: 'Play one major triad on G-B-E in root position, 1st and 2nd inversion, climbing the neck. Repeat in minor.' },
  { id: 'palm', name: 'Palm-mute eighths', how: 'Down-picked eighth notes on the low string, palm muted, accent beat 1 and 3. Two minutes at a tempo you can hold without tensing up.' },
  { id: 'pent', name: 'Pentatonic box 1', how: 'Minor pentatonic box 1 up and down in a random key, then in triplets. Finish on the root with vibrato.' },
  { id: 'skip', name: 'String-skip arpeggios', how: 'Arpeggiate an E-shape barre chord skipping one string each time (6-4, 5-3, 4-2, 3-1). Slow; let each note ring.' },
];

// ───────────────────────────── progressions library ─────────────────────────────

export interface LibraryProgression {
  id: string;
  name: string;
  numerals: string[];
  mode: Mode;
  /** Example key (tonic) the page opens in. */
  key: string;
  family: Family;
  feel: string;
  idea: string;
  /** /genres anchor id, for the genre-typical ones. */
  genre?: string;
  labPreset?: string;
}

export const PROGRESSIONS: LibraryProgression[] = [
  {
    id: 'pop-loop', name: 'Pop loop', numerals: ['I', 'V', 'vi', 'IV'], mode: 'major', key: 'G', family: 'open', labPreset: 'pop',
    feel: 'Bright, endlessly loopable.',
    idea: 'Play it once with open chords, then again with only top-string triads that stay within four frets. Hear how much smoother it gets.',
  },
  {
    id: 'three-chord', name: 'Three-chord workhorse', numerals: ['I', 'IV', 'V'], mode: 'major', key: 'A', family: 'barre', labPreset: 'pop2',
    feel: 'Rock, folk, punk: the backbone.',
    idea: 'Keep one barre shape and move it: A-shape for I and IV, E-shape for V, so your hand barely moves.',
  },
  {
    id: 'two-five-one', name: 'ii–V–I', numerals: ['ii7', 'V7', 'Imaj7'], mode: 'major', key: 'C', family: 'shell', labPreset: 'jazz251',
    feel: 'Jazz tension and release.',
    idea: 'Alternate 6th- and 5th-string root shells so each change moves by a fret or two. Then try the drop-2 shapes on the top four strings.',
  },
  {
    id: 'secondary', name: 'Secondary dominant turnaround', numerals: ['I', 'VI7', 'ii', 'V7'], mode: 'major', key: 'C', family: 'barre',
    feel: 'Old-time, jazzy pull back to the start.',
    idea: 'VI7 is the V of ii: a borrowed dominant that points at the next chord. Listen for the leading tone climbing a half step.',
  },
  {
    id: 'minor-iv', name: 'Borrowed minor iv', numerals: ['I', 'IV', 'iv', 'I'], mode: 'major', key: 'G', family: 'open',
    feel: 'Bittersweet; the iv sighs back home.',
    idea: 'Only one note changes from IV to iv (the 3rd drops a half step). Hold everything else still and let that note move.',
  },
  {
    id: 'rock-bvii', name: 'Rock bVII', numerals: ['I', 'bVII', 'IV', 'I'], mode: 'major', key: 'D', family: 'open',
    feel: 'Classic rock swagger from a chord borrowed from the parallel minor.',
    idea: 'D, C, G, D with open chords. Try a hammer-on to the sus4 inside each chord.',
  },
  {
    id: 'epic-minor', name: 'Epic minor', numerals: ['i', 'VI', 'III', 'VII'], mode: 'minor', key: 'E', family: 'barre', labPreset: 'minorpop',
    feel: 'Big, anthemic minor loop.',
    idea: 'Let the open low E drone under every chord, then try it with triads on top for a lighter verse.',
  },
  {
    id: 'andalusian', name: 'Andalusian descent', numerals: ['i', 'VII', 'VI', 'V'], mode: 'minor', key: 'A', family: 'open', labPreset: 'andalusian',
    feel: 'Dramatic stepwise fall; flamenco to metal.',
    idea: 'The bass walks down A-G-F-E. Keep that line clear; everything else is decoration.',
  },
  {
    id: 'blues', name: '12-bar blues', numerals: ['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'], mode: 'major', key: 'A', family: 'barre', labPreset: 'blues',
    feel: 'Shuffle feel, dominant 7ths everywhere.',
    idea: 'Swing the eighths. In bar 12 the V7 turns it around; land on beat 1 of the next chorus.',
  },
  // ── genre-typical (tied to /genres) ──
  {
    id: 'metal-gallop', name: 'Metal gallop', numerals: ['i5', 'VI5', 'VII5', 'i5'], mode: 'minor', key: 'E', family: 'power', genre: 'metal',
    feel: 'Driving minor power chords.',
    idea: 'Gallop (eighth + two sixteenths) on the palm-muted open string, punctuate with VI5 and VII5. On the 7-string in Drop A, the same shapes sit a 5th lower with a one-finger root.',
  },
  {
    id: 'phrygian-chug', name: 'Phrygian chug', numerals: ['i5', 'bII5', 'i5', 'bVII5'], mode: 'minor', key: 'E', family: 'power', genre: 'hardcore',
    feel: 'Menacing half-step rub; breakdown territory.',
    idea: 'Chug the open string, stab the bII5 one fret up on an off-beat. Halve the tempo feel for the breakdown and leave space.',
  },
  {
    id: 'swedeath', name: 'Chainsaw minor', numerals: ['i5', 'VII5', 'VI5', 'bII5'], mode: 'minor', key: 'E', family: 'power', genre: 'swedeath',
    feel: 'Tremolo-picked, d-beat, HM-2 buzz.',
    idea: 'Tremolo-pick each power chord for one bar over a d-beat. The bII5 at the end is the dark twist; slide into it.',
  },
  {
    id: 'doom-crawl', name: 'Doom crawl', numerals: ['i5', 'VI5', 'v5', 'bV5'], mode: 'minor', key: 'E', family: 'power', genre: 'doom',
    feel: 'Slow chromatic descent ending on the tritone.',
    idea: 'Two bars per chord at 60 bpm, let feedback ring. The last chord is a tritone above the root: the classic doom shiver.',
  },
  {
    id: 'grunge-climb', name: 'Grunge climb', numerals: ['i5', 'III5', 'IV5', 'VI5'], mode: 'minor', key: 'E', family: 'power', genre: 'grunge',
    feel: 'Minor with a major IV: Dorian brooding.',
    idea: 'Quiet verse with triads, loud chorus with power chords. In drop D the 6th-string shapes become one-finger barres.',
  },
  {
    id: 'punk-fast', name: 'Punk downstrokes', numerals: ['I5', 'IV5', 'V5', 'IV5'], mode: 'major', key: 'A', family: 'power', genre: 'punk',
    feel: 'All downstrokes, all energy.',
    idea: 'Straight eighths, downstrokes only, 180 bpm if you can. Mute between chords with the fretting hand so the changes stay tight.',
  },
  {
    id: 'ambient-pads', name: 'Ambient pads', numerals: ['Iadd9', 'IVmaj7', 'viadd9', 'Vsus4'], mode: 'major', key: 'E', family: 'barre', genre: 'ambient',
    feel: 'Floating; no chord quite resolves.',
    idea: 'Volume swell each chord with the EX-P into long reverb. Add9 and sus chords have no strong 3rd pull, so they blur into each other nicely.',
  },
  {
    id: 'shoegaze-drone', name: 'Shoegaze drone', numerals: ['Isus2', 'bVIIadd9', 'IVadd9', 'Isus2'], mode: 'major', key: 'D', family: 'open', genre: 'shoegaze',
    feel: 'Wall of sound with ringing open strings.',
    idea: 'Keep the top two strings open through every change so they drone. Fuzz plus reverse reverb, strum with the whole arm.',
  },
];

export const progressionById = (id: string) => PROGRESSIONS.find((p) => p.id === id);
