/**
 * Campfire quick reference: open ("cowboy") chord shapes, strumming patterns,
 * and singalong songs as chords + structure only. No lyrics and no tab
 * transcriptions are stored here; progressions are the common version and
 * each song links to an Ultimate Guitar search to check against.
 */
import { chordsIn, transposeKey } from '../lib/campfire.ts';

// ───────────────────────────── Chord shapes ─────────────────────────────

export interface Shape {
  name: string;
  /** Low E → high e. x = muted, 0 = open. */
  frets: string;
  /** Finger per string (1 index … 4 pinky), - for none. */
  fingers: string;
  /** Index-finger barre: fret and string range (0 = low E). */
  barre?: { fret: number; from: number; to: number };
  group: 'core' | 'seventh' | 'sus' | 'f' | 'extra';
  tip?: string;
}

export const SHAPE_GROUPS: { id: Shape['group']; title: string; blurb: string }[] = [
  { id: 'core', title: 'Core open chords', blurb: 'The eight that cover most campfire songs.' },
  { id: 'seventh', title: 'Sevenths', blurb: 'Bluesier, and the usual way back to the home chord.' },
  { id: 'sus', title: 'Sus and add chords', blurb: 'Colour versions: lift or drop one finger from the chord you already know.' },
  { id: 'f', title: 'Easy F options', blurb: 'Pick whichever rings; none needs the full barre.' },
  { id: 'extra', title: 'Also handy', blurb: 'Used by a few of the songs below.' },
];

export const SHAPES: Shape[] = [
  { name: 'C', frets: 'x32010', fingers: '-32-1-', group: 'core' },
  { name: 'A', frets: 'x02220', fingers: '--123-', group: 'core', tip: 'Or one finger flat across D, G and B.' },
  { name: 'G', frets: '320003', fingers: '21---3', group: 'core', tip: '320033 (ring + pinky on top) moves faster to C and D.' },
  { name: 'E', frets: '022100', fingers: '-231--', group: 'core' },
  { name: 'D', frets: 'xx0232', fingers: '---132', group: 'core' },
  { name: 'Am', frets: 'x02210', fingers: '--231-', group: 'core' },
  { name: 'Em', frets: '022000', fingers: '-23---', group: 'core' },
  { name: 'Dm', frets: 'xx0231', fingers: '---231', group: 'core' },

  { name: 'A7', frets: 'x02020', fingers: '--2-3-', group: 'seventh' },
  { name: 'D7', frets: 'xx0212', fingers: '---213', group: 'seventh' },
  { name: 'E7', frets: '020100', fingers: '-2-1--', group: 'seventh' },
  { name: 'G7', frets: '320001', fingers: '32---1', group: 'seventh' },
  { name: 'B7', frets: 'x21202', fingers: '-213-4', group: 'seventh', tip: 'The one non-barre B chord; leads straight back to E or Em.' },
  { name: 'C7', frets: 'x32310', fingers: '-3241-', group: 'seventh', tip: 'C plus the pinky on G string fret 3.' },

  { name: 'Cadd9', frets: 'x32033', fingers: '-21-34', group: 'sus', tip: 'Same ring + pinky anchor as G 320033.' },
  { name: 'Dsus2', frets: 'xx0230', fingers: '---13-', group: 'sus' },
  { name: 'Dsus4', frets: 'xx0233', fingers: '---134', group: 'sus' },
  { name: 'Asus2', frets: 'x02200', fingers: '--12--', group: 'sus' },
  { name: 'Asus4', frets: 'x02230', fingers: '--123-', group: 'sus' },

  { name: 'Fmaj7', frets: 'xx3210', fingers: '--321-', group: 'f', tip: 'Easiest. Works for F in nearly every campfire song.' },
  { name: 'F', frets: 'xx3211', fingers: '--3211', group: 'f', barre: { fret: 1, from: 4, to: 5 }, tip: 'Mini F: index flat across only the top two strings.' },
  { name: 'F (x33211)', frets: 'x33211', fingers: '-34211', group: 'f', barre: { fret: 1, from: 4, to: 5 }, tip: 'Mini F with C in the bass; fuller sound.' },
  { name: 'F (barre)', frets: '133211', fingers: '134211', group: 'f', barre: { fret: 1, from: 0, to: 5 }, tip: 'The full one, when you want it. Same shape as E, moved up.' },

  { name: 'Em7', frets: '022033', fingers: '-12-34', group: 'extra', tip: 'Wonderwall shape: ring + pinky stay put for G, Dsus4, A7sus4, Cadd9.' },
  { name: 'A7sus4', frets: 'x02033', fingers: '--1-34', group: 'extra' },
  { name: 'Cmaj7', frets: 'x32000', fingers: '-32---', group: 'extra' },
  { name: 'Bm', frets: 'x24432', fingers: '-13421', group: 'extra', barre: { fret: 2, from: 1, to: 5 }, tip: 'Small barre. Cheat: xx4432 (top four strings only).' },
];

export const shapeByName = (name: string) => SHAPES.find((s) => s.name === name);

/** Chords that count as "a chord you can learn here" (F options all count as F). */
export const CHORD_NAMES = [...new Set(SHAPES.map((s) => s.name.replace(/ \(.+\)$/, '')))];

// ───────────────────────────── Strumming ─────────────────────────────

export interface Strum {
  id: string;
  name: string;
  /** Beat labels, one per slot. */
  counts: string[];
  /** One per slot: D down, U up, B bass note, X chuck/mute, - skip (hand still moves). */
  strokes: string[];
  use: string;
}

const EIGHTHS = ['1', '&', '2', '&', '3', '&', '4', '&'];

export const STRUMS: Strum[] = [
  { id: 'downs', name: 'Straight downs', counts: EIGHTHS, strokes: ['D', '-', 'D', '-', 'D', '-', 'D', '-'], use: 'First week, or any song while you learn the changes.' },
  { id: 'old-faithful', name: 'Old faithful', counts: EIGHTHS, strokes: ['D', '-', 'D', 'U', '-', 'U', 'D', 'U'], use: 'Fits most 4/4 singalongs: Wagon Wheel, I\'m Yours, Riptide, Country Roads.' },
  { id: 'eighths', name: 'Down-up eighths', counts: EIGHTHS, strokes: ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'], use: 'Driving songs: Bad Moon Rising, Twist and Shout.' },
  { id: 'boom-chick', name: 'Boom-chick (country)', counts: ['1', '2', '3', '4'], strokes: ['B', 'D', 'B', 'D'], use: 'Bass note (root, then the 5th), strum, repeat. Johnny Cash, Hank Williams.' },
  { id: 'chuck', name: 'Chuck on 2 and 4', counts: EIGHTHS, strokes: ['D', 'U', 'X', 'U', 'D', 'U', 'X', 'U'], use: 'Mute the strings with the strumming palm on the X. Adds a snare backbeat.' },
  { id: 'reggae', name: 'Reggae offbeat', counts: EIGHTHS, strokes: ['-', 'U', '-', 'U', '-', 'U', '-', 'U'], use: 'Short, choked upstrokes only on the &. Three Little Birds, Redemption Song (lighter).' },
  { id: 'waltz', name: 'Waltz 3/4', counts: ['1', '&', '2', '&', '3', '&'], strokes: ['B', '-', 'D', 'U', 'D', 'U'], use: 'Bass on 1, then strums. Amazing Grace, Silent Night.' },
  { id: 'six-eight', name: '6/8 swing', counts: ['1', '2', '3', '4', '5', '6'], strokes: ['D', 'D', 'U', 'D', 'D', 'U'], use: 'House of the Rising Sun, Hallelujah, Can\'t Help Falling in Love.' },
];

export const strumById = (id: string) => STRUMS.find((s) => s.id === id);

// ───────────────────────────── Songs ─────────────────────────────

export type Era = 'Trad' | '50s' | '60s' | '70s' | '80s' | '90s' | '2000s' | '2010s';
export type Mood = 'singalong' | 'upbeat' | 'mellow' | 'sad' | 'love' | 'rowdy' | 'holiday' | 'hymn';

export const ERAS: Era[] = ['Trad', '50s', '60s', '70s', '80s', '90s', '2000s', '2010s'];
export const MOODS: Mood[] = ['singalong', 'upbeat', 'mellow', 'sad', 'love', 'rowdy', 'holiday', 'hymn'];
export const STYLES = ['classic rock', 'folk', 'country', 'pop', '90s rock', 'soul', 'reggae', 'christmas'] as const;
export type Style = (typeof STYLES)[number];

export interface Section {
  name: string;
  /** Chords only, space separated; `|` marks a line/bar group. Never lyrics. */
  prog: string;
}

interface SongSeed {
  id: string;
  title: string;
  artist: string;
  year: number;
  era: Era;
  style: Style;
  /** Key as it sounds (with the capo). */
  key: string;
  capo: number;
  difficulty: 1 | 2 | 3;
  moods: Mood[];
  strum: string;
  sections: Section[];
  note?: string;
}

export interface CampfireSong extends SongSeed {
  /** Every chord shape the song uses, in order of first appearance. */
  chords: string[];
  /** Key of the shapes you finger (key minus capo). */
  shapeKey: string;
  ugSearch: string;
}

export const DIFFICULTY = { 1: 'Easy', 2: 'Medium', 3: 'Stretch' } as const;

export const ugSearchUrl = (title: string, artist: string) =>
  `https://www.ultimate-guitar.com/search.php?search_type=title&value=${encodeURIComponent(`${artist} ${title}`)}`;

const S = (name: string, prog: string): Section => ({ name, prog });

const SEEDS: SongSeed[] = [
  // ── Trad / hymns ──
  { id: 'amazing-grace', title: 'Amazing Grace', artist: 'Traditional', year: 1779, era: 'Trad', style: 'folk', key: 'G', capo: 0, difficulty: 1, moods: ['hymn', 'mellow'], strum: 'waltz',
    sections: [S('Verse', 'G G7 C G | G Em D D7 | G G7 C G | Em D G')] },
  { id: 'circle-unbroken', title: 'Will the Circle Be Unbroken', artist: 'Traditional (Carter Family)', year: 1935, era: 'Trad', style: 'country', key: 'G', capo: 0, difficulty: 1, moods: ['singalong', 'hymn'], strum: 'boom-chick',
    sections: [S('Verse', 'G G7 C G | G D G'), S('Chorus', 'G G7 C G | G D G')] },
  { id: 'you-are-my-sunshine', title: 'You Are My Sunshine', artist: 'Jimmie Davis', year: 1940, era: 'Trad', style: 'country', key: 'G', capo: 0, difficulty: 1, moods: ['singalong', 'love'], strum: 'boom-chick',
    sections: [S('Verse', 'G G7 C G | C G D7 G'), S('Chorus', 'G G7 C G | C G D7 G')] },
  { id: 'this-land', title: 'This Land Is Your Land', artist: 'Woody Guthrie', year: 1944, era: 'Trad', style: 'folk', key: 'G', capo: 0, difficulty: 1, moods: ['singalong', 'upbeat'], strum: 'boom-chick',
    sections: [S('Chorus', 'C G | D G | C G | D G'), S('Verse', 'C G | D G | C G | D G')] },

  // ── 50s / 60s ──
  { id: 'folsom-prison', title: 'Folsom Prison Blues', artist: 'Johnny Cash', year: 1955, era: '50s', style: 'country', key: 'E', capo: 0, difficulty: 1, moods: ['rowdy', 'singalong'], strum: 'boom-chick',
    sections: [S('Verse', 'E E E E7 | A A E E | B7 B7 E E')], note: 'Train-beat feel: palm-muted bass notes and chucks.' },
  { id: 'jambalaya', title: 'Jambalaya (On the Bayou)', artist: 'Hank Williams', year: 1952, era: '50s', style: 'country', key: 'C', capo: 0, difficulty: 1, moods: ['upbeat', 'singalong'], strum: 'boom-chick',
    sections: [S('Verse', 'C G7 | G7 C | C G7 | G7 C'), S('Chorus', 'C G7 | G7 C | C G7 | G7 C')], note: 'Two chords the whole way.' },
  { id: 'cant-help-falling', title: "Can't Help Falling in Love", artist: 'Elvis Presley', year: 1961, era: '60s', style: 'pop', key: 'C', capo: 0, difficulty: 2, moods: ['love', 'mellow'], strum: 'six-eight',
    sections: [S('Verse', 'C Em Am | F C G | F G Am F | C G C'), S('Bridge', 'Em B7 | Em B7 | Em B7 | Em A7 Dm G')] },
  { id: 'stand-by-me', title: 'Stand By Me', artist: 'Ben E. King', year: 1961, era: '60s', style: 'soul', key: 'A', capo: 2, difficulty: 1, moods: ['singalong', 'love'], strum: 'old-faithful',
    sections: [S('Verse', 'G G Em Em | C D G G'), S('Chorus', 'G G Em Em | C D G G')], note: 'Capo 2 with G shapes = the record key of A.' },
  { id: 'hit-the-road-jack', title: 'Hit the Road Jack', artist: 'Ray Charles', year: 1961, era: '60s', style: 'soul', key: 'Am', capo: 0, difficulty: 1, moods: ['rowdy', 'singalong'], strum: 'chuck',
    sections: [S('Whole song', 'Am G F E')], note: 'Call and response: split the room in two.' },
  { id: 'ring-of-fire', title: 'Ring of Fire', artist: 'Johnny Cash', year: 1963, era: '60s', style: 'country', key: 'G', capo: 0, difficulty: 1, moods: ['singalong', 'rowdy'], strum: 'boom-chick',
    sections: [S('Verse', 'G C G | G D G'), S('Chorus', 'D C G | G D G')] },
  { id: 'twist-and-shout', title: 'Twist and Shout', artist: 'The Beatles', year: 1963, era: '60s', style: 'classic rock', key: 'D', capo: 0, difficulty: 1, moods: ['upbeat', 'rowdy'], strum: 'eighths',
    sections: [S('Whole song', 'D G A A'), S('Build-up', 'A A A A')] },
  { id: 'blowin-in-the-wind', title: "Blowin' in the Wind", artist: 'Bob Dylan', year: 1963, era: '60s', style: 'folk', key: 'D', capo: 0, difficulty: 2, moods: ['mellow', 'singalong'], strum: 'old-faithful',
    sections: [S('Verse', 'D G D | D G A | D G D | G A D'), S('Chorus', 'G A D Bm | G A D')] },
  { id: 'house-rising-sun', title: 'The House of the Rising Sun', artist: 'The Animals', year: 1964, era: '60s', style: 'folk', key: 'Am', capo: 0, difficulty: 2, moods: ['sad'], strum: 'six-eight',
    sections: [S('Verse', 'Am C D F | Am C E E | Am C D F | Am E Am E')], note: 'Arpeggiate (pick each string) for the record feel, or strum 6/8.' },
  { id: 'sound-of-silence', title: 'The Sound of Silence', artist: 'Simon & Garfunkel', year: 1964, era: '60s', style: 'folk', key: 'Ebm', capo: 6, difficulty: 2, moods: ['sad', 'mellow'], strum: 'old-faithful',
    sections: [S('Verse', 'Am G | G Am | C F C | F C | C F C | Am C G Am')], note: 'Fine without the capo too (in Am).' },
  { id: 'brown-eyed-girl', title: 'Brown Eyed Girl', artist: 'Van Morrison', year: 1967, era: '60s', style: 'classic rock', key: 'G', capo: 0, difficulty: 2, moods: ['upbeat', 'singalong'], strum: 'old-faithful',
    sections: [S('Verse', 'G C G D | G C G D'), S('Pre-chorus', 'C D G Em | C D'), S('Chorus', 'G C G D7 | G C G D')] },
  { id: 'bad-moon-rising', title: 'Bad Moon Rising', artist: 'Creedence Clearwater Revival', year: 1969, era: '60s', style: 'classic rock', key: 'D', capo: 0, difficulty: 1, moods: ['upbeat', 'rowdy'], strum: 'eighths',
    sections: [S('Verse', 'D A G D | D A G D'), S('Chorus', 'G G D D | A G D D')] },
  { id: 'leaving-jet-plane', title: 'Leaving on a Jet Plane', artist: 'John Denver / Peter, Paul and Mary', year: 1969, era: '60s', style: 'folk', key: 'G', capo: 0, difficulty: 1, moods: ['sad', 'singalong'], strum: 'old-faithful',
    sections: [S('Verse', 'G C G C | G C D D'), S('Chorus', 'G C G C | G C D D')] },

  // ── 70s ──
  { id: 'let-it-be', title: 'Let It Be', artist: 'The Beatles', year: 1970, era: '70s', style: 'classic rock', key: 'C', capo: 0, difficulty: 2, moods: ['singalong', 'mellow'], strum: 'old-faithful',
    sections: [S('Verse', 'C G Am F | C G F C'), S('Chorus', 'Am G F C | C G F C')], note: 'Fmaj7 or the mini F is fine.' },
  { id: 'have-you-ever-seen-the-rain', title: 'Have You Ever Seen the Rain', artist: 'Creedence Clearwater Revival', year: 1970, era: '70s', style: 'classic rock', key: 'C', capo: 0, difficulty: 2, moods: ['singalong'], strum: 'old-faithful',
    sections: [S('Verse', 'C C G C | C C G C'), S('Chorus', 'F G C Em Am | F G C')] },
  { id: 'country-roads', title: 'Take Me Home, Country Roads', artist: 'John Denver', year: 1971, era: '70s', style: 'country', key: 'A', capo: 2, difficulty: 1, moods: ['singalong', 'upbeat'], strum: 'old-faithful',
    sections: [S('Verse', 'G Em D C G | G Em D C G'), S('Chorus', 'G D Em C | G D C G'), S('Bridge', 'Em D G | C G D D7')] },
  { id: 'aint-no-sunshine', title: "Ain't No Sunshine", artist: 'Bill Withers', year: 1971, era: '70s', style: 'soul', key: 'Am', capo: 0, difficulty: 1, moods: ['sad', 'mellow'], strum: 'old-faithful',
    sections: [S('Verse', 'Am Em G Am | Am Em G Am'), S('"I know" section', 'Am Am Am Am')] },
  { id: 'jolene', title: 'Jolene', artist: 'Dolly Parton', year: 1973, era: '70s', style: 'country', key: 'C#m', capo: 4, difficulty: 2, moods: ['sad', 'singalong'], strum: 'eighths',
    sections: [S('Chorus', 'Am C G Am | G Em Am'), S('Verse', 'Am C G Am | G Em Am')], note: 'Fast fingerpicked on the record; strummed eighths work.' },
  { id: 'knockin-heavens-door', title: "Knockin' on Heaven's Door", artist: 'Bob Dylan', year: 1973, era: '70s', style: 'folk', key: 'G', capo: 0, difficulty: 1, moods: ['singalong', 'mellow'], strum: 'old-faithful',
    sections: [S('Verse', 'G D Am | G D C'), S('Chorus', 'G D Am | G D C')], note: 'Four chords, two patterns: the easiest song here.' },
  { id: 'sweet-home-alabama', title: 'Sweet Home Alabama', artist: 'Lynyrd Skynyrd', year: 1974, era: '70s', style: 'classic rock', key: 'D', capo: 0, difficulty: 2, moods: ['upbeat', 'rowdy', 'singalong'], strum: 'old-faithful',
    sections: [S('Whole song', 'D C G G')], note: 'Cadd9 instead of C sounds closer to the record.' },
  { id: 'wish-you-were-here', title: 'Wish You Were Here', artist: 'Pink Floyd', year: 1975, era: '70s', style: 'classic rock', key: 'G', capo: 0, difficulty: 3, moods: ['mellow', 'sad'], strum: 'old-faithful',
    sections: [S('Intro', 'Em7 G | Em7 G | Em7 A7sus4 | Em7 A7sus4 G'), S('Verse', 'C D Am G | D C Am G')], note: 'Intro riff is a lead part; strum the chords if nobody has it.' },
  { id: 'margaritaville', title: 'Margaritaville', artist: 'Jimmy Buffett', year: 1977, era: '70s', style: 'country', key: 'D', capo: 0, difficulty: 1, moods: ['upbeat', 'singalong'], strum: 'old-faithful',
    sections: [S('Verse', 'D D D A | A A A D | D D7 G A D'), S('Chorus', 'G A D D | G A D A | G A D D')] },
  { id: 'three-little-birds', title: 'Three Little Birds', artist: 'Bob Marley & the Wailers', year: 1977, era: '70s', style: 'reggae', key: 'A', capo: 0, difficulty: 1, moods: ['mellow', 'singalong'], strum: 'reggae',
    sections: [S('Chorus', 'A A D A | A A E D A'), S('Verse', 'A E | A D | A E | D A')] },
  { id: 'wonderful-tonight', title: 'Wonderful Tonight', artist: 'Eric Clapton', year: 1977, era: '70s', style: 'classic rock', key: 'G', capo: 0, difficulty: 2, moods: ['love', 'mellow'], strum: 'old-faithful',
    sections: [S('Verse', 'G D C D | G D C D'), S('Chorus', 'C D G D Em | C D G')] },

  // ── 80s ──
  { id: 'redemption-song', title: 'Redemption Song', artist: 'Bob Marley', year: 1980, era: '80s', style: 'reggae', key: 'G', capo: 0, difficulty: 2, moods: ['mellow', 'singalong'], strum: 'old-faithful',
    sections: [S('Verse', 'G Em C G Am | G Em C Am D'), S('Chorus', 'G C D G | C D G C D | Em C D G')] },
  { id: 'hallelujah', title: 'Hallelujah', artist: 'Leonard Cohen / Jeff Buckley', year: 1984, era: '80s', style: 'folk', key: 'C', capo: 0, difficulty: 2, moods: ['sad', 'singalong'], strum: 'six-eight',
    sections: [S('Verse', 'C Am C Am | F G C G | C F G Am F | G E7 Am'), S('Chorus', 'F Am F C G C')], note: 'Buckley\'s recording is in a different key; this is the common campfire version in C.' },
  { id: 'fast-car', title: 'Fast Car', artist: 'Tracy Chapman', year: 1988, era: '80s', style: 'folk', key: 'A', capo: 2, difficulty: 3, moods: ['sad', 'mellow'], strum: 'old-faithful',
    sections: [S('Verse', 'Cmaj7 G Em D'), S('Chorus', 'Cmaj7 G Em D')], note: 'The record is a picked riff over these chords.' },
  { id: 'every-rose', title: 'Every Rose Has Its Thorn', artist: 'Poison', year: 1988, era: '80s', style: 'classic rock', key: 'G', capo: 0, difficulty: 1, moods: ['sad', 'singalong'], strum: 'old-faithful',
    sections: [S('Verse', 'G Cadd9 G Cadd9'), S('Chorus', 'G Cadd9 G Cadd9 | G D Cadd9 G')], note: 'Recorded tuned down a half step (Eb).' },
  { id: 'free-fallin', title: "Free Fallin'", artist: 'Tom Petty', year: 1989, era: '80s', style: 'classic rock', key: 'F', capo: 3, difficulty: 1, moods: ['singalong', 'mellow'], strum: 'eighths',
    sections: [S('Whole song', 'D Dsus4 D A')], note: 'Two quick changes per bar; the Dsus4 is just the pinky.' },

  // ── 90s ──
  { id: 'losing-my-religion', title: 'Losing My Religion', artist: 'R.E.M.', year: 1991, era: '90s', style: '90s rock', key: 'Am', capo: 0, difficulty: 2, moods: ['mellow', 'singalong'], strum: 'eighths',
    sections: [S('Verse', 'Am Em Am Em | Dm G'), S('Chorus', 'F Dm G Am | F Dm G')] },
  { id: 'learning-to-fly', title: 'Learning to Fly', artist: 'Tom Petty and the Heartbreakers', year: 1991, era: '90s', style: 'classic rock', key: 'C', capo: 0, difficulty: 2, moods: ['mellow', 'singalong'], strum: 'old-faithful',
    sections: [S('Whole song', 'F C Am G')] },
  { id: 'zombie', title: 'Zombie', artist: 'The Cranberries', year: 1994, era: '90s', style: '90s rock', key: 'Em', capo: 0, difficulty: 1, moods: ['sad', 'rowdy'], strum: 'eighths',
    sections: [S('Whole song', 'Em C G D')], note: 'Em7 Cmaj7 G D/F# on the record; plain shapes are fine.' },
  { id: 'wonderwall', title: 'Wonderwall', artist: 'Oasis', year: 1995, era: '90s', style: '90s rock', key: 'F#m', capo: 2, difficulty: 3, moods: ['singalong'], strum: 'eighths',
    sections: [
      S('Verse', 'Em7 G Dsus4 A7sus4'),
      S('Pre-chorus', 'Cadd9 Dsus4 Em7 | Cadd9 Dsus4 Em7 | Cadd9 Dsus4 A7sus4'),
      S('Chorus', 'Cadd9 Em7 G Em7 | Cadd9 Em7 G Em7 | Cadd9 Em7 G A7sus4'),
    ], note: 'Ring + pinky stay on frets 3 of B and e for every chord.' },
  { id: 'good-riddance', title: 'Good Riddance (Time of Your Life)', artist: 'Green Day', year: 1997, era: '90s', style: '90s rock', key: 'G', capo: 0, difficulty: 2, moods: ['singalong', 'sad'], strum: 'eighths',
    sections: [S('Verse', 'G G Cadd9 D | G G Cadd9 D'), S('Chorus', 'Em D C G | Em D C G | Em G Em G | Em D G')] },
  { id: 'save-tonight', title: 'Save Tonight', artist: 'Eagle-Eye Cherry', year: 1997, era: '90s', style: '90s rock', key: 'Am', capo: 0, difficulty: 2, moods: ['upbeat', 'singalong'], strum: 'old-faithful',
    sections: [S('Whole song', 'Am F C G')] },

  // ── 2000s ──
  { id: 'island-in-the-sun', title: 'Island in the Sun', artist: 'Weezer', year: 2001, era: '2000s', style: '90s rock', key: 'Em', capo: 0, difficulty: 1, moods: ['mellow', 'upbeat'], strum: 'old-faithful',
    sections: [S('Verse', 'Em Am D G'), S('Chorus', 'Em Am D G')] },
  { id: 'hurt', title: 'Hurt', artist: 'Johnny Cash (Nine Inch Nails)', year: 2002, era: '2000s', style: 'country', key: 'Am', capo: 0, difficulty: 2, moods: ['sad'], strum: 'downs',
    sections: [S('Verse', 'Am C D | Am C D'), S('Chorus', 'G Am F C | G Am F G')] },
  { id: 'wagon-wheel', title: 'Wagon Wheel', artist: 'Old Crow Medicine Show / Darius Rucker', year: 2004, era: '2000s', style: 'country', key: 'A', capo: 2, difficulty: 1, moods: ['singalong', 'upbeat', 'rowdy'], strum: 'old-faithful',
    sections: [S('Verse', 'G D Em C | G D C C'), S('Chorus', 'G D Em C | G D C C')], note: "Old Crow's record is in A (capo 2, G shapes); without a capo it's in G." },
  { id: 'chasing-cars', title: 'Chasing Cars', artist: 'Snow Patrol', year: 2006, era: '2000s', style: 'pop', key: 'A', capo: 0, difficulty: 1, moods: ['love', 'mellow'], strum: 'eighths',
    sections: [S('Whole song', 'A E D')] },
  { id: 'im-yours', title: "I'm Yours", artist: 'Jason Mraz', year: 2008, era: '2000s', style: 'pop', key: 'B', capo: 4, difficulty: 2, moods: ['love', 'upbeat'], strum: 'chuck',
    sections: [S('Whole song', 'G D Em C')], note: 'The chuck (palm-muted strum) on 2 and 4 is the whole groove.' },
  { id: 'hey-soul-sister', title: 'Hey, Soul Sister', artist: 'Train', year: 2009, era: '2000s', style: 'pop', key: 'E', capo: 4, difficulty: 2, moods: ['upbeat', 'love'], strum: 'old-faithful',
    sections: [S('Verse', 'C G Am F | C G F G'), S('Chorus', 'C G Am F | C G F G')], note: 'Ukulele on the record.' },

  // ── 2010s ──
  { id: 'someone-like-you', title: 'Someone Like You', artist: 'Adele', year: 2011, era: '2010s', style: 'pop', key: 'A', capo: 2, difficulty: 2, moods: ['sad', 'singalong'], strum: 'eighths',
    sections: [S('Verse', 'G Bm Em C'), S('Pre-chorus', 'D Em C | D'), S('Chorus', 'G D Em C')], note: 'Picked eighths on the record (piano).' },
  { id: 'ho-hey', title: 'Ho Hey', artist: 'The Lumineers', year: 2012, era: '2010s', style: 'folk', key: 'C', capo: 0, difficulty: 1, moods: ['singalong', 'upbeat', 'love'], strum: 'downs',
    sections: [S('Verse', 'C F C | C F C'), S('Chorus', 'Am G C | Am G C F')], note: 'Stomp-clap: big downstrums.' },
  { id: 'riptide', title: 'Riptide', artist: 'Vance Joy', year: 2013, era: '2010s', style: 'pop', key: 'Db', capo: 1, difficulty: 2, moods: ['upbeat', 'singalong'], strum: 'old-faithful',
    sections: [S('Verse', 'Am G C | Am G C'), S('Chorus', 'Am G C | Am G C F')], note: 'Ukulele on the record. Capo position varies between tabs.' },
  { id: 'wake-me-up', title: 'Wake Me Up', artist: 'Avicii', year: 2013, era: '2010s', style: 'pop', key: 'Bm', capo: 2, difficulty: 2, moods: ['upbeat', 'singalong'], strum: 'old-faithful',
    sections: [S('Whole song', 'Am F C G')] },
  { id: 'perfect', title: 'Perfect', artist: 'Ed Sheeran', year: 2017, era: '2010s', style: 'pop', key: 'Ab', capo: 1, difficulty: 2, moods: ['love', 'mellow'], strum: 'six-eight',
    sections: [S('Verse', 'G Em C D | G Em C D'), S('Pre-chorus', 'Em C G D | Em C G D'), S('Chorus', 'Em C G D | Em C G D')] },

  // ── Christmas ──
  { id: 'jingle-bells', title: 'Jingle Bells', artist: 'Traditional (James Lord Pierpont)', year: 1857, era: 'Trad', style: 'christmas', key: 'G', capo: 0, difficulty: 1, moods: ['holiday', 'upbeat'], strum: 'boom-chick',
    sections: [S('Chorus', 'G G G G | C G A7 D7 | G G G G | C G D7 G'), S('Verse', 'G G G C | C Am D7 G')] },
  { id: 'silent-night', title: 'Silent Night', artist: 'Traditional (Franz Gruber)', year: 1818, era: 'Trad', style: 'christmas', key: 'G', capo: 0, difficulty: 1, moods: ['holiday', 'hymn', 'mellow'], strum: 'waltz',
    sections: [S('Verse', 'G G | D7 G | C G | C G | D7 G | D7 G')] },
  { id: 'we-wish-you', title: 'We Wish You a Merry Christmas', artist: 'Traditional', year: 1935, era: 'Trad', style: 'christmas', key: 'G', capo: 0, difficulty: 1, moods: ['holiday', 'singalong'], strum: 'waltz',
    sections: [S('Verse', 'G C | A7 D | B7 Em | C D7 G')] },
  { id: 'rudolph', title: 'Rudolph the Red-Nosed Reindeer', artist: 'Gene Autry', year: 1949, era: '50s', style: 'christmas', key: 'C', capo: 0, difficulty: 1, moods: ['holiday', 'singalong'], strum: 'boom-chick',
    sections: [S('Verse', 'C C C G7 | G7 G7 C C'), S('Bridge', 'F C F C | Dm G G7')] },
  { id: 'last-christmas', title: 'Last Christmas', artist: 'Wham!', year: 1984, era: '80s', style: 'christmas', key: 'D', capo: 2, difficulty: 1, moods: ['holiday', 'singalong'], strum: 'old-faithful',
    sections: [S('Whole song', 'C Am Dm G')] },
];

export const CAMPFIRE_SONGS: CampfireSong[] = SEEDS.map((s) => ({
  ...s,
  chords: chordsIn(s.sections.map((x) => x.prog).join(' ')),
  shapeKey: transposeKey(s.key, -s.capo),
  ugSearch: ugSearchUrl(s.title, s.artist.split(' / ')[0].replace(/ \(.+\)$/, '')),
})).sort((a, b) => a.title.localeCompare(b.title));

export const campfireSong = (id: string) => CAMPFIRE_SONGS.find((s) => s.id === id);

/** Ready-made chord sets for the "songs using only …" filter. */
export const CHORD_SETS: { label: string; chords: string[] }[] = [
  { label: 'G C D', chords: ['G', 'C', 'D'] },
  { label: 'G C D Em', chords: ['G', 'C', 'D', 'Em'] },
  { label: 'C G Am F', chords: ['C', 'G', 'Am', 'F'] },
  { label: 'D A G', chords: ['D', 'A', 'G'] },
  { label: 'A D E', chords: ['A', 'D', 'E'] },
  { label: 'Am Em G C D', chords: ['Am', 'Em', 'G', 'C', 'D'] },
  { label: 'Core 8', chords: ['C', 'A', 'G', 'E', 'D', 'Am', 'Em', 'Dm'] },
  { label: 'Core 8 + 7ths', chords: ['C', 'A', 'G', 'E', 'D', 'Am', 'Em', 'Dm', 'A7', 'D7', 'E7', 'G7', 'B7', 'C7'] },
];
