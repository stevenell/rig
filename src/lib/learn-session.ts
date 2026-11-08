/** "Start practicing" session builder for /learn. Pure and seeded, so a session can be re-rolled or linked. */
import { BOOKS, PROGRESSIONS, WARMUPS } from '../data/learn.ts';
import { KEY_PROGRESSIONS, labUrl, resolveProgression, type Mode } from './learn-theory.ts';

export const SESSION_LENGTHS = [5, 15, 30] as const;

export interface LessonLite {
  id: string;
  title: string;
  course: string;
  url: string;
  status: string;
  last_practiced: string | null;
  updated_at: string;
}

export interface Block {
  kind: 'warmup' | 'progression' | 'voicings' | 'pickup' | 'circle' | 'book';
  minutes: number;
  title: string;
  detail: string;
  href?: string;
  /** Prefill for the practice log ref. */
  ref?: string;
}

/** Where a practice-log ref points: pickup:<id> | prog:<id> | key:<tonic>-<mode> | book:<slug>. */
export function learnRefHref(ref: string): string | null {
  const i = ref.indexOf(':');
  if (i < 0) return null;
  const [kind, rest] = [ref.slice(0, i), ref.slice(i + 1)];
  if (kind === 'pickup') return `/learn/pickup#l-${rest}`;
  if (kind === 'lesson') return `/learn/songs/${rest}`;
  if (kind === 'prog') return `/learn/progressions?p=${encodeURIComponent(rest)}`;
  if (kind === 'key') return `/learn/circle?key=${encodeURIComponent(rest)}`;
  if (kind === 'book') {
    const [slug, prog] = rest.split(':');
    return prog ? `/learn/voicings?p=${encodeURIComponent(prog)}#bookref` : `/learn/books#${slug}`;
  }
  return null;
}

/** Guitar-friendly keys for random picks. */
const KEYS: Record<Mode, string[]> = {
  major: ['E', 'A', 'D', 'G', 'C', 'F', 'B', 'Bb'],
  minor: ['E', 'A', 'B', 'D', 'F#', 'C#', 'G', 'C'],
};

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];

/** In-progress lesson to continue: most recently practised first, then most recently edited. */
export function lessonToContinue(lessons: LessonLite[]): LessonLite | undefined {
  return lessons
    .filter((l) => l.status === 'doing')
    .sort((a, b) => (b.last_practiced || '').localeCompare(a.last_practiced || '') || b.updated_at.localeCompare(a.updated_at))[0];
}

function progressionBlock(r: () => number, minutes: number): Block {
  const p = pick(r, KEY_PROGRESSIONS);
  const tonic = pick(r, KEYS[p.mode]);
  const chords = resolveProgression(p.numerals, tonic, p.mode).map((c) => c.symbol);
  return {
    kind: 'progression',
    minutes,
    title: `${p.name} in ${tonic} ${p.mode}`,
    detail: `${chords.join(' – ')}. Loop it in /lab with the metronome, then improvise over it.`,
    href: labUrl(tonic, p.mode, { prog: p.labPreset }),
    ref: `key:${tonic}-${p.mode}`,
  };
}

function voicingBlock(r: () => number, minutes: number): Block {
  const p = pick(r, PROGRESSIONS);
  const fam = pick(r, ['triad', 'shell', 'barre'] as const);
  return {
    kind: 'voicings',
    minutes,
    title: `${p.name}: ${fam === 'triad' ? 'top-string triads' : fam === 'shell' ? 'shells / drop-2' : 'barre shapes'}`,
    detail: `Play ${p.numerals.join(' – ')} in ${p.key} ${p.mode} with these voicings, staying in one area of the neck.`,
    href: `/learn/progressions?p=${p.id}&f=${fam}`,
    ref: `prog:${p.id}`,
  };
}

function pickupBlock(l: LessonLite, minutes: number): Block {
  return {
    kind: 'pickup',
    minutes,
    title: `Continue “${l.title}”`,
    detail: l.course ? `Pickup · ${l.course}` : 'Pickup Music',
    href: l.url || '/learn/pickup',
    ref: `pickup:${l.id}`,
  };
}

export function buildSession(minutes: number, lessons: LessonLite[], seed: number): Block[] {
  const r = rng(seed);
  const w = pick(r, WARMUPS);
  const warm = (m: number): Block => ({ kind: 'warmup', minutes: m, title: `Warm-up: ${w.name}`, detail: w.how });
  const lesson = lessonToContinue(lessons);

  if (minutes <= 5) {
    return [warm(1), lesson ? pickupBlock(lesson, 4) : progressionBlock(r, 4)];
  }
  if (minutes <= 15) {
    return [warm(3), progressionBlock(r, 6), lesson ? pickupBlock(lesson, 6) : voicingBlock(r, 6)];
  }
  const book = BOOKS[0];
  const last: Block = lesson
    ? pickupBlock(lesson, 10)
    : r() < 0.5
      ? { kind: 'circle', minutes: 10, title: 'Round the circle', detail: 'Play I–IV–V–I in every major key, moving clockwise round the circle of fifths. Say each chord name out loud.', href: '/learn/circle' }
      : { kind: 'book', minutes: 10, title: `Book: ${book.title}`, detail: 'Open a page you have not played yet, learn two of its voicings, and note the page in the book notes.', href: `/learn/books#${book.slug}`, ref: `book:${book.slug}` };
  return [warm(5), voicingBlock(r, 8), progressionBlock(r, 7), last];
}
