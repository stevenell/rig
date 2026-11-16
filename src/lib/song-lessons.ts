/**
 * Song lessons (/learn/songs): queue statuses, duplicate keys, the "suggest
 * next" heuristic, search links, and the lesson JSON schema + validator.
 *
 * Lessons are researched outside the site (an agent session reads the queue,
 * researches on the public web, writes lesson JSON, imports it). The validator
 * is the gate: chord names only, no tab staff, no lyric-sized text, real MC8
 * bank/scene keys from src/data/mc8.ts, real guitar ids. See docs/song-lessons.md.
 */
import { BANKS, type PlanBank, type PlanPreset } from '../data/mc8.ts';
import { SCALES } from '../lab/lib/theory.ts';
import { circleUrl, labRoot } from './learn-theory.ts';
import { buttonText, isMc8Key, keyWhere } from './mc8-keys.ts';
import { GUITARS } from './tabs.ts';

// ───────────────────────────── Queue ─────────────────────────────

export const LESSON_STATUSES = [
  { id: 'queued', label: 'Queued' },
  { id: 'researched', label: 'Researched' },
  { id: 'learning', label: 'Learning' },
  { id: 'can_play', label: 'Can play' },
] as const;
export type LessonStatus = (typeof LESSON_STATUSES)[number]['id'];
export const isLessonStatus = (s: string): s is LessonStatus => LESSON_STATUSES.some((x) => x.id === s);
export const lessonStatusLabel = (s: string) => LESSON_STATUSES.find((x) => x.id === s)?.label ?? s;

export const SOURCES = ['spotify', 'manual', 'exportify', 'seed'] as const;

const VERSION_WORDS =
  /\b(remaster(ed)?|live|version|edit|mono|stereo|mix|demo|single|acoustic|instrumental|deluxe|bonus|re-?recorded|anniversary)\b/i;

function fold(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** "Song - 2011 Remaster" / "Song (Live)" / "Song (feat. X)" → "song". Keeps real " - " titles like "Toe Cutter - Thumb Buster". */
export function baseTitle(title: string): string {
  let t = title.replace(/\s*[([](feat\.?|ft\.?|with)\s[^)\]]*[)\]]/gi, '');
  t = t.replace(/\s*[([]([^)\]]*)[)\]]\s*$/, (m, inner: string) => (VERSION_WORDS.test(inner) ? '' : m));
  t = t.replace(/\s+-\s+([^-]+)$/, (m, tail: string) => (VERSION_WORDS.test(tail) ? '' : m));
  return t.trim();
}

/** First artist, without a leading "the"/"thee" (Thee Oh Sees = The Oh Sees = Oh Sees). */
export function baseArtist(artist: string): string {
  const first = artist.split(/,|\s+(?:feat\.?|ft\.?|&|x|with)\s+/i)[0] ?? '';
  return fold(first).replace(/^(the|thee)\s+/, '');
}

/** Duplicate key: normalized first artist + base title. */
export const matchKey = (artist: string, title: string) => `${baseArtist(artist)}|${fold(baseTitle(title))}`;

// ───────────────────────────── Suggestions ─────────────────────────────

/** Spotify artist-genre keywords for the rig's genres, most specific first. */
export const RIG_GENRES: { re: RegExp; weight: number; tag: string }[] = [
  { re: /swedish (death|metal)|melodic death|gothenburg/, weight: 4, tag: 'Swedish death' },
  { re: /shoegaze|nu gaze/, weight: 3, tag: 'shoegaze' },
  { re: /noise (rock|pop)|\bnoise\b/, weight: 3, tag: 'noise' },
  { re: /garage/, weight: 3, tag: 'garage' },
  { re: /grunge/, weight: 3, tag: 'grunge' },
  { re: /post-rock|post rock/, weight: 3, tag: 'post-rock' },
  { re: /death metal/, weight: 3, tag: 'death metal' },
  { re: /punk/, weight: 2.5, tag: 'punk' },
  { re: /doom|stoner|sludge/, weight: 2.5, tag: 'doom/stoner' },
  { re: /psych/, weight: 2, tag: 'psych' },
  { re: /ambient|drone/, weight: 2, tag: 'ambient' },
  { re: /experimental|avant/, weight: 2, tag: 'experimental' },
  { re: /\bmetal\b|metalcore|hardcore/, weight: 2, tag: 'metal/hardcore' },
  { re: /slowcore|dream pop|math rock|krautrock|post-punk|emo/, weight: 1.5, tag: 'adjacent' },
  { re: /indie rock|alternative rock|lo-fi|noise pop/, weight: 1, tag: 'indie/alt' },
  { re: /folk|blues|americana/, weight: 0.5, tag: 'folk/blues' },
];

/** Used when an export has no genre column: artists squarely in the rig's genres. */
export const RIG_ARTISTS = new Set(
  [
    'my bloody valentine', 'slowdive', 'ride', 'swervedriver', 'lush', 'chapterhouse', 'hum', 'failure', 'deftones',
    'jesus and mary chain', 'a place to bury strangers', 'sonic youth', 'dinosaur jr', 'nirvana', 'mudhoney', 'soundgarden',
    'alice in chains', 'pixies', 'smashing pumpkins', 'melvins', 'explosions in the sky', 'mogwai', 'godspeed you black emperor',
    'sigur ros', 'this will destroy you', 'russian circles', 'pelican', 'isis', 'neurosis', 'sleep', 'electric wizard', 'kyuss',
    'queens of the stone age', 'boris', 'earth', 'sunn o', 'at the gates', 'entombed', 'dismember', 'in flames', 'dark tranquillity',
    'carcass', 'converge', 'deafheaven', 'alcest', 'oh sees', 'osees', 'ty segall', 'fuzz', 'king gizzard and the lizard wizard',
    'japandroids', 'no age', 'metz', 'idles', 'fugazi', 'black flag', 'husker du', 'superchunk', 'sebadoh', 'built to spill',
    'brian eno', 'stars of the lid', 'tim hecker', 'swans', 'lightning bolt', 'death from above 1979', 'hawkwind', 'opeth',
    'gojira', 'mastodon', 'meshuggah', 'cloakroom', 'nothing', 'whirr', 'hum',
  ].map(fold),
);

export interface ScoreInput {
  artist: string;
  genres: string;
  energy: number | null;
  speechiness: number | null;
  instrumentalness: number | null;
  acousticness: number | null;
  danceability: number | null;
}

/** Energetic, not rap, not dance-pop: the "guitar-forward" filter. Null when there are no audio features. */
export function guitarForward(t: Pick<ScoreInput, 'energy' | 'speechiness' | 'danceability'>): boolean | null {
  if (t.energy == null) return null;
  return t.energy >= 0.6 && (t.speechiness ?? 0) < 0.15 && (t.danceability ?? 0.5) < 0.75;
}

export function rigScore(t: ScoreInput): { score: number; why: string[] } {
  const why: string[] = [];
  let score = 0;
  const g = t.genres.toLowerCase();
  let genreScore = 0;
  for (const r of RIG_GENRES) {
    if (r.re.test(g)) {
      genreScore += r.weight;
      if (r.weight >= 2) why.push(r.tag);
    }
  }
  score += Math.min(genreScore, 7);
  if (!g && RIG_ARTISTS.has(baseArtist(t.artist).replace(/^the /, ''))) {
    score += 3;
    why.push('rig-genre artist');
  }
  if (t.energy != null) {
    if (t.energy >= 0.8) {
      score += 1.5;
      why.push('high energy');
    } else if (t.energy >= 0.6) score += 1;
  }
  if (t.speechiness != null) {
    if (t.speechiness > 0.33) score -= 2;
    else if (t.speechiness < 0.1) score += 0.5;
  }
  if (t.instrumentalness != null && t.instrumentalness >= 0.5) {
    score += 1;
    why.push('instrumental');
  }
  if (t.acousticness != null && t.acousticness >= 0.6 && (t.energy ?? 1) < 0.5) {
    score += 0.5;
    why.push('acoustic');
  }
  if (t.danceability != null && t.danceability > 0.8) score -= 1;
  return { score: Math.round(score * 10) / 10, why };
}

/** Top `n` queued, not-yet-picked songs by rigScore, at most two per artist. */
export function suggestNext<T extends ScoreInput & { status: string; pick: number; has_lesson?: number; liked_at?: string }>(
  rows: T[],
  n = 10,
): (T & { score: number; why: string[] })[] {
  const perArtist = new Map<string, number>();
  const out: (T & { score: number; why: string[] })[] = [];
  const ranked = rows
    .filter((r) => r.status === 'queued' && !r.pick && !r.has_lesson)
    .map((r) => ({ ...r, ...rigScore(r) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || (b.liked_at ?? '').localeCompare(a.liked_at ?? ''));
  for (const r of ranked) {
    const a = baseArtist(r.artist);
    if ((perArtist.get(a) ?? 0) >= 2) continue;
    perArtist.set(a, (perArtist.get(a) ?? 0) + 1);
    out.push(r);
    if (out.length >= n) break;
  }
  return out;
}

// ───────────────────────────── Links ─────────────────────────────

const q = (s: string) => encodeURIComponent(s.trim());

/** Search links for any song, before or after research. */
export function searchLinks(artist: string, title: string) {
  const both = `${artist} ${baseTitle(title)}`.trim();
  return [
    { label: 'UG search', url: `https://www.ultimate-guitar.com/search.php?search_type=title&value=${q(both)}` },
    { label: 'Songsterr search', url: `https://www.songsterr.com/?pattern=${q(both)}` },
    { label: 'YouTube lessons', url: `https://www.youtube.com/results?search_query=${q(`${both} guitar lesson`)}` },
    { label: 'YouTube playthrough', url: `https://www.youtube.com/results?search_query=${q(`${both} guitar playthrough`)}` },
    { label: 'Rig rundown', url: `https://www.youtube.com/results?search_query=${q(`${artist} rig rundown guitar`)}` },
  ];
}

// ───────────────────────────── Lesson schema ─────────────────────────────

export const SECTION_KINDS = ['intro', 'verse', 'pre', 'chorus', 'bridge', 'solo', 'break', 'build', 'riff', 'outro', 'other'] as const;
export const LINK_KINDS = ['tab', 'chords', 'lesson', 'video', 'playthrough', 'live', 'interview', 'rig', 'reference', 'search', 'other'] as const;
export const SCENE_KEYS = 'ABCDEFGHIJKLMNOPQRST'.split('');
export const SONG_BANKS = { first: 4, last: 28 } as const;
/** /lab tuning ids (src/lab/lib/fretboard.ts TUNINGS; a test keeps them equal). */
export const LAB_TUNINGS = ['standard', 'dropD', 'halfStep', 'dropC', 'dadgad', 'openG', 'openD', 'openE', 'openC'] as const;
export const LAB_SCALES = SCALES.map((s) => s.id);
const NOTE_PATTERN = '^[A-G](#|b)?$';

export interface SceneRef {
  bank: number;
  key: string;
}

export interface LessonLink {
  label: string;
  url: string;
  kind: (typeof LINK_KINDS)[number];
  /** True when the URL was opened and checked; false = a search link or unchecked. */
  verified: boolean;
  note?: string;
}

export interface LessonSection {
  name: string;
  kind: (typeof SECTION_KINDS)[number];
  bars?: string;
  /** Chord names only, e.g. "E C#m G#m A". */
  chords: string;
  technique: string;
  /** MC8 scene to press for this section (null = not through the board, e.g. an unplugged acoustic). */
  scene: SceneRef | null;
  /** Moves the MC8 cannot make: Pitch Fork+ slot, HM300, guitar knobs, pickup. */
  manual?: string;
  tweak?: string;
  /** RC-505 idea for this section. */
  loop?: string;
}

export interface Mc8SceneProposal {
  key: string;
  name: string;
  section: string;
  /** Existing scene to copy as the starting point. */
  base: SceneRef | null;
  changes: string;
}

export interface Mc8Proposal {
  /** A blank song bank (4–28), or null to pick the first free one. */
  bank: number | null;
  name: string;
  bpm: number | null;
  tuning: string;
  rc505Memory: number | null;
  scenes: Mc8SceneProposal[];
  notes?: string;
}

/** A scale or mode to solo in, opened on /lab with `/lab?key=<root>&scale=<scale>`. */
export interface ScaleSuggestion {
  label: string;
  root: string;
  scale: string;
  note?: string;
}

export interface SongLesson {
  schema: 1;
  title: string;
  artist: string;
  album?: string;
  year?: number;
  label?: string;
  /** Track length, "m:ss". */
  length?: string;
  spotify?: string;
  genre?: string;
  /** One line on the groove, e.g. "half-time stoner groove". */
  feel?: string;
  summary: string;
  key: string;
  /** The key the circle of fifths opens on (/learn/circle?key=Eb-major). Modal songs use their parent major/minor key. */
  keyCenter?: { tonic: string; mode: 'major' | 'minor' };
  relativeKey?: string;
  scales?: ScaleSuggestion[];
  tempo: number | null;
  /** Tempo changes or half/double-time notes. */
  tempoNote?: string;
  timeSignature?: string;
  tuning: string;
  /** Tuning for the /lab fretboard. */
  labTuning?: (typeof LAB_TUNINGS)[number];
  /** Every chord the song uses, in order of appearance; the validator checks the sections use no others. */
  chordsUsed?: string[];
  /** Notable theory: modes, pedal points, key changes. */
  theory?: string[];
  capo: number;
  guitar: string;
  altGuitars?: string[];
  difficulty: number;
  sections: LessonSection[];
  tone: { artist: string; rig: string };
  links: LessonLink[];
  practice: string[];
  mc8: Mc8Proposal;
  uncertain: string[];
  sources: LessonLink[];
  researchedAt: string;
}

const str = { type: 'string', minLength: 1 } as const;
const linkSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['label', 'url', 'kind', 'verified'],
  properties: {
    label: { type: 'string', minLength: 1, maxLength: 80 },
    url: { type: 'string', pattern: '^https?://' },
    kind: { enum: [...LINK_KINDS] },
    verified: { type: 'boolean' },
    note: { type: 'string', maxLength: 300 },
  },
} as const;
const sceneSchema = {
  type: ['object', 'null'],
  additionalProperties: false,
  required: ['bank', 'key'],
  properties: { bank: { type: 'integer', minimum: 1, maximum: 128 }, key: { enum: SCENE_KEYS } },
} as const;

/** JSON Schema (draft 2020-12) mirror of the validator; docs/song-lesson.schema.json is a copy (a test keeps them equal). */
export const LESSON_JSON_SCHEMA = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://rig.dustandstars.space/schemas/song-lesson.json',
  title: 'Rig song lesson',
  description:
    'One researched song lesson for /learn/songs. Chord names and short technique notes only: no lyrics, no tab staff. Scenes reference src/data/mc8.ts banks; the validator in src/lib/song-lessons.ts also checks that each bank/key exists and that every guitar id is in src/lib/tabs.ts GUITARS.',
  type: 'object',
  additionalProperties: false,
  required: [
    'schema', 'title', 'artist', 'summary', 'key', 'tempo', 'tuning', 'capo', 'guitar', 'difficulty', 'sections', 'tone', 'links',
    'practice', 'mc8', 'uncertain', 'sources', 'researchedAt',
  ],
  properties: {
    schema: { const: 1 },
    title: { type: 'string', minLength: 1, maxLength: 200 },
    artist: { type: 'string', minLength: 1, maxLength: 200 },
    album: { type: 'string', maxLength: 200 },
    year: { type: 'integer', minimum: 1900, maximum: 2100 },
    label: { type: 'string', minLength: 1, maxLength: 120 },
    length: { type: 'string', pattern: '^\\d{1,2}:[0-5]\\d$' },
    spotify: { type: 'string', pattern: '^https://open\\.spotify\\.com/track/[A-Za-z0-9]{22}$' },
    genre: { type: 'string', minLength: 1, maxLength: 120 },
    feel: { type: 'string', minLength: 1, maxLength: 160 },
    summary: { type: 'string', minLength: 1, maxLength: 900 },
    key: { type: 'string', minLength: 1, maxLength: 120 },
    keyCenter: {
      type: 'object',
      additionalProperties: false,
      required: ['tonic', 'mode'],
      properties: { tonic: { type: 'string', pattern: NOTE_PATTERN }, mode: { enum: ['major', 'minor'] } },
    },
    relativeKey: { type: 'string', minLength: 1, maxLength: 120 },
    scales: {
      type: 'array',
      minItems: 1,
      maxItems: 4,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['label', 'root', 'scale'],
        properties: {
          label: { type: 'string', minLength: 1, maxLength: 60 },
          root: { type: 'string', pattern: NOTE_PATTERN },
          scale: { enum: LAB_SCALES },
          note: { type: 'string', maxLength: 200 },
        },
      },
    },
    tempo: { type: ['number', 'null'], minimum: 20, maximum: 300 },
    tempoNote: { type: 'string', minLength: 1, maxLength: 200 },
    timeSignature: { type: 'string', maxLength: 60 },
    tuning: { type: 'string', minLength: 1, maxLength: 120 },
    labTuning: { enum: [...LAB_TUNINGS] },
    chordsUsed: { type: 'array', minItems: 1, maxItems: 24, items: { type: 'string', minLength: 1, maxLength: 16 } },
    theory: { type: 'array', minItems: 1, maxItems: 6, items: { type: 'string', minLength: 1, maxLength: 300 } },
    capo: { type: 'integer', minimum: 0, maximum: 12 },
    guitar: { enum: GUITARS.map((g) => g.id) },
    altGuitars: { type: 'array', items: { enum: GUITARS.map((g) => g.id) } },
    difficulty: { type: 'integer', minimum: 1, maximum: 5 },
    sections: {
      type: 'array',
      minItems: 1,
      maxItems: 24,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'kind', 'chords', 'technique', 'scene'],
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 40 },
          kind: { enum: [...SECTION_KINDS] },
          bars: { type: 'string', maxLength: 40 },
          chords: { type: 'string', minLength: 1, maxLength: 160, description: 'Chord names only (A, C#m7, Eb5, G/B, N.C., x4, |, →).' },
          technique: { type: 'string', minLength: 1, maxLength: 500 },
          scene: sceneSchema,
          manual: { type: 'string', maxLength: 400 },
          tweak: { type: 'string', maxLength: 400 },
          loop: { type: 'string', maxLength: 400 },
        },
      },
    },
    tone: {
      type: 'object',
      additionalProperties: false,
      required: ['artist', 'rig'],
      properties: { artist: { type: 'string', minLength: 1, maxLength: 1200 }, rig: { type: 'string', minLength: 1, maxLength: 1200 } },
    },
    links: { type: 'array', minItems: 1, maxItems: 16, items: linkSchema },
    practice: { type: 'array', minItems: 1, maxItems: 12, items: { type: 'string', minLength: 1, maxLength: 400 } },
    mc8: {
      type: 'object',
      additionalProperties: false,
      required: ['bank', 'name', 'bpm', 'tuning', 'rc505Memory', 'scenes'],
      properties: {
        bank: { type: ['integer', 'null'], minimum: SONG_BANKS.first, maximum: SONG_BANKS.last },
        name: { type: 'string', minLength: 1, maxLength: 24, pattern: '^[\\x20-\\x7E]+$' },
        bpm: { type: ['number', 'null'], minimum: 20, maximum: 300 },
        tuning: { type: 'string', minLength: 1, maxLength: 200 },
        rc505Memory: { type: ['integer', 'null'], minimum: 1, maximum: 99 },
        scenes: {
          type: 'array',
          minItems: 1,
          maxItems: 8,
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['key', 'name', 'section', 'base', 'changes'],
            properties: {
              key: { enum: 'ABCDEFGH'.split('') },
              name: { type: 'string', minLength: 1, maxLength: 10, pattern: '^[\\x20-\\x7E]+$' },
              section: { type: 'string', minLength: 1, maxLength: 60 },
              base: sceneSchema,
              changes: { type: 'string', minLength: 1, maxLength: 400 },
            },
          },
        },
        notes: { type: 'string', maxLength: 600 },
      },
    },
    uncertain: { type: 'array', maxItems: 16, items: { type: 'string', minLength: 1, maxLength: 400 } },
    sources: { type: 'array', minItems: 1, maxItems: 20, items: linkSchema },
    researchedAt: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' },
  },
} as const;

// ───────────────────────────── Validator ─────────────────────────────

/** One chord token: root, optional accidental, quality/extensions, optional slash bass. */
const CHORD = /^[A-G](?:#|b|♯|♭)?(?:maj|min|m|M|dim|aug|sus|add|°|ø|\+|-)?[0-9]{0,2}(?:(?:maj|add|sus|b|#|no|\+|-)?[0-9]{1,2})*(?:\([^)\s]{1,12}\))?(?:\/[A-G](?:#|b|♯|♭)?)?$/;
const CHORD_EXTRA = /^(?:\||\|\||:\|\||\|\|:|-|–|—|→|·|,|\/|x\d{1,2}|\(x\d{1,2}\)|×\d{1,2}|N\.?C\.?|\(|\)|\.\.\.|…|\d{1,2}x)$/;

/** True when every token is a chord name or a separator/repeat marker. */
export function chordsOnly(s: string): boolean {
  const ok = (t: string) => CHORD.test(t) || CHORD_EXTRA.test(t);
  const tokens = s.split(/\s+/).filter(Boolean);
  return (
    tokens.length > 0 &&
    tokens.every((raw) => {
      const t = raw.replace(/[,;]$/, '');
      // "(G5 A5)" groups: drop an unmatched leading "(" or trailing ")".
      return ok(t) || ok(t.replace(/^\((?![^(]*\))/, '').replace(/(?<!\([^)]*)\)$/, ''));
    })
  );
}

/** The chord names in a chords string, without separators or repeat marks ("Eb5 G5 x3 → C5" → Eb5, G5, C5). */
export function chordNames(s: string): string[] {
  return s
    .split(/\s+/)
    .map((t) => t.replace(/[,;]$/, ''))
    .map((t) => (CHORD.test(t) ? t : t.replace(/^\(/, '').replace(/\)$/, '')))
    .filter((t) => CHORD.test(t));
}

/** Unique chords across all sections, in order of appearance. */
export function sectionChords(sections: Pick<LessonSection, 'chords'>[]): string[] {
  return [...new Set(sections.flatMap((s) => chordNames(s.chords)))];
}

/** Tab staff such as "e|--0--3--" or "D|-7-7-5-". */
const TAB_LINE = /(?:^|\s)[eEBGDAa][b#]?\|[-0-9hpbrx\\/~().|]{5,}/;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function findPreset(ref: SceneRef): { bank: PlanBank; preset: PlanPreset } | null {
  const bank = BANKS.find((b) => b.n === ref.bank);
  const preset = bank?.presets.find((p) => p.key === ref.key);
  return bank && preset ? { bank, preset } : null;
}

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  lesson: SongLesson | null;
}

/**
 * Validate a lesson object against LESSON_JSON_SCHEMA plus the rig rules
 * (scenes exist, chords only, no tab staff, no lyric blocks).
 */
export function validateLesson(input: unknown): ValidationResult {
  const errors: string[] = [];
  const err = (path: string, msg: string) => errors.push(`${path}: ${msg}`);

  const checkObject = (v: unknown, schema: any, path: string): void => {
    if (schema.const !== undefined) {
      if (v !== schema.const) err(path, `must be ${JSON.stringify(schema.const)}`);
      return;
    }
    if (schema.enum) {
      if (!schema.enum.includes(v)) err(path, `must be one of ${schema.enum.join(', ')}`);
      return;
    }
    const types: string[] = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (v === null) {
      if (!types.includes('null')) err(path, 'must not be null');
      return;
    }
    if (types.includes('object') && isObj(v)) {
      for (const k of schema.required ?? []) if (!(k in v)) err(path, `missing "${k}"`);
      for (const [k, val] of Object.entries(v)) {
        const sub = schema.properties?.[k];
        if (!sub) {
          if (schema.additionalProperties === false) err(path, `unknown field "${k}"`);
          continue;
        }
        checkObject(val, sub, `${path}.${k}`);
      }
      return;
    }
    if (types.includes('array') && Array.isArray(v)) {
      if (schema.minItems != null && v.length < schema.minItems) err(path, `needs at least ${schema.minItems} item(s)`);
      if (schema.maxItems != null && v.length > schema.maxItems) err(path, `at most ${schema.maxItems} items`);
      v.forEach((x, i) => checkObject(x, schema.items, `${path}[${i}]`));
      return;
    }
    if (types.includes('string') && typeof v === 'string') {
      if (schema.minLength != null && v.trim().length < schema.minLength) err(path, 'must not be empty');
      if (schema.maxLength != null && v.length > schema.maxLength) err(path, `longer than ${schema.maxLength} characters`);
      if (schema.pattern && !new RegExp(schema.pattern).test(v)) err(path, `does not match ${schema.pattern}`);
      return;
    }
    if ((types.includes('number') || types.includes('integer')) && typeof v === 'number' && Number.isFinite(v)) {
      if (types.includes('integer') && !types.includes('number') && !Number.isInteger(v)) err(path, 'must be a whole number');
      if (schema.minimum != null && v < schema.minimum) err(path, `must be ≥ ${schema.minimum}`);
      if (schema.maximum != null && v > schema.maximum) err(path, `must be ≤ ${schema.maximum}`);
      return;
    }
    if (types.includes('boolean') && typeof v === 'boolean') return;
    err(path, `must be ${types.join(' or ')}`);
  };

  if (!isObj(input)) return { ok: false, errors: ['lesson: must be an object'], lesson: null };
  checkObject(input, LESSON_JSON_SCHEMA, 'lesson');

  // Rig and copyright rules the JSON Schema cannot express.
  const walk = (v: unknown, path: string) => {
    if (typeof v === 'string') {
      if (TAB_LINE.test(v)) err(path, 'looks like tab staff; link to the tab instead');
      if ((v.match(/\n/g) ?? []).length >= 4) err(path, 'too many lines (no lyrics or transcriptions; keep it to short notes)');
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
    else if (isObj(v)) for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
  };
  walk(input, 'lesson');

  const sceneOk = (ref: unknown, path: string) => {
    if (!isObj(ref)) return;
    if (typeof ref.bank === 'number' && typeof ref.key === 'string' && !findPreset(ref as unknown as SceneRef)) {
      err(path, `MC8 bank ${ref.bank} has no preset ${ref.key} in src/data/mc8.ts`);
    }
  };
  if (Array.isArray(input.sections)) {
    input.sections.forEach((s, i) => {
      if (!isObj(s)) return;
      if (typeof s.chords === 'string' && s.chords.trim() && !chordsOnly(s.chords)) {
        err(`lesson.sections[${i}].chords`, `chord names only (got "${s.chords}")`);
      }
      sceneOk(s.scene, `lesson.sections[${i}].scene`);
    });
  }
  if (isObj(input.mc8) && Array.isArray(input.mc8.scenes)) {
    const keys = input.mc8.scenes.map((s) => (isObj(s) ? s.key : null));
    if (new Set(keys).size !== keys.length) err('lesson.mc8.scenes', 'scene keys must be unique');
    input.mc8.scenes.forEach((s, i) => isObj(s) && sceneOk(s.base, `lesson.mc8.scenes[${i}].base`));
  }
  if (Array.isArray(input.chordsUsed)) {
    const used = input.chordsUsed.filter((c): c is string => typeof c === 'string');
    used.forEach((c, i) => {
      if (!CHORD.test(c)) err(`lesson.chordsUsed[${i}]`, `not a chord name ("${c}")`);
    });
    if (new Set(used).size !== used.length) err('lesson.chordsUsed', 'chords must be unique');
    if (Array.isArray(input.sections)) {
      const missing = sectionChords(input.sections.filter(isObj).filter((s) => typeof s.chords === 'string') as { chords: string }[]).filter(
        (c) => !used.includes(c),
      );
      if (missing.length) err('lesson.chordsUsed', `missing chords used in sections: ${missing.join(', ')}`);
    }
  }
  if (typeof input.researchedAt === 'string' && Number.isNaN(Date.parse(input.researchedAt))) err('lesson.researchedAt', 'not a real date');

  return { ok: errors.length === 0, errors, lesson: errors.length === 0 ? (input as unknown as SongLesson) : null };
}

/** Parse stored lesson JSON; null if missing or no longer valid. */
export function readLesson(json: string | null | undefined): SongLesson | null {
  if (!json) return null;
  try {
    return validateLesson(JSON.parse(json)).lesson;
  } catch {
    return null;
  }
}

/** First song bank in 4–28 not taken by a /songs entry or another lesson's proposal (bank 4 is the template, so start at 5). */
export function freeSongBank(taken: Iterable<number | null | undefined>): number | null {
  const used = new Set([...taken].filter((n): n is number => typeof n === 'number'));
  for (let b = SONG_BANKS.first + 1; b <= SONG_BANKS.last; b++) if (!used.has(b)) return b;
  return null;
}

/** Song facts fields the facts card shows; researched lessons should have all of them. */
export const FACT_FIELDS = [
  'album', 'year', 'label', 'length', 'genre', 'feel', 'keyCenter', 'relativeKey', 'scales', 'timeSignature', 'labTuning', 'chordsUsed', 'theory',
] as const;

export const lessonCircleUrl = (l: Pick<SongLesson, 'keyCenter'>) => (l.keyCenter ? circleUrl(l.keyCenter.tonic, l.keyCenter.mode) : null);

export function lessonLabUrl(s: Pick<ScaleSuggestion, 'root' | 'scale'>, tuning?: SongLesson['labTuning']): string {
  const p = new URLSearchParams({ key: labRoot(s.root), scale: s.scale });
  if (tuning) p.set('tuning', tuning);
  return `/lab?${p}`;
}

/** "bank 31 METAL, page 1, switch A (RHYTHM)": the scene as it is found at the pedal (the stored ref keeps the plan key). */
export const sceneLabel = (ref: SceneRef) => {
  const f = findPreset(ref);
  if (f) return `bank ${f.bank.n} ${f.bank.name}, ${buttonText(ref.key, f.preset.name)}`;
  return `bank ${ref.bank}, ${isMc8Key(ref.key) ? keyWhere(ref.key) : ref.key}`;
};
