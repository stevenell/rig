/**
 * /learn/synth logic: Volca Keys knob positions, recipe filters, and the patch
 * notebook (patches are rig_notes rows with ref `synth-patch:<role>` for the
 * Volca Keys or `synth-patch:<instrument>:<role>` for the Bass and Drum; photos
 * in R2 under `synth-patches/`). Pure functions only, so tests can import them.
 * Volca Bass and Drum panels: ./volca.ts.
 */

export const ROLES = ['bass', 'pad', 'lead', 'arp', 'fx'] as const;
export type Role = (typeof ROLES)[number];
export const ROLE_LABEL: Record<Role, string> = { bass: 'Bass', pad: 'Pad', lead: 'Lead', arp: 'Arp', fx: 'FX' };

export const GENRE_TAGS = ['ambient', 'shoegaze', 'synthwave', 'post-rock', 'industrial', 'heavy'] as const;
export type GenreTag = (typeof GENRE_TAGS)[number];
export const GENRE_LABEL: Record<GenreTag, string> = {
  ambient: 'Ambient',
  shoegaze: 'Shoegaze',
  synthwave: 'Synthwave',
  'post-rock': 'Post-rock',
  industrial: 'Industrial',
  heavy: 'Heavy',
};

// ───────────────────────────── Volca Keys panel ─────────────────────────────

export const VOICES = ['POLY', 'UNISON', 'OCTAVE', 'FIFTH', 'UNISON RING', 'POLY RING'] as const;
export type Voice = (typeof VOICES)[number];
export const OCTAVES = ["32'", "16'", "8'", "4'", "2'", "1'"] as const;
export type Octave = (typeof OCTAVES)[number];

/** CC 40 / CC 41 value ranges from Korg's MIDI implementation (Rev 0.01). */
const VOICE_CC: Record<Voice, [number, number]> = {
  POLY: [0, 12],
  UNISON: [13, 37],
  OCTAVE: [38, 62],
  FIFTH: [63, 87],
  'UNISON RING': [88, 112],
  'POLY RING': [113, 127],
};
const OCTAVE_CC: Record<Octave, [number, number]> = {
  "32'": [0, 21],
  "16'": [22, 43],
  "8'": [44, 65],
  "4'": [66, 87],
  "2'": [88, 109],
  "1'": [110, 127],
};

/** Continuous knobs in panel order. `cc` is null where the Volca has no CC for it. */
export const KNOBS = [
  { id: 'detune', label: 'DETUNE', section: 'VCO', cc: 42 },
  { id: 'portamento', label: 'PORTAMENTO', section: 'VCO', cc: 5 },
  { id: 'vcoEg', label: 'VCO EG INT', section: 'VCO', cc: 43 },
  { id: 'cutoff', label: 'CUTOFF', section: 'VCF', cc: 44 },
  { id: 'peak', label: 'PEAK', section: 'VCF', cc: null },
  { id: 'vcfEg', label: 'VCF EG INT', section: 'VCF', cc: 45 },
  { id: 'lfoRate', label: 'LFO RATE', section: 'LFO', cc: 46 },
  { id: 'lfoPitch', label: 'LFO PITCH INT', section: 'LFO', cc: 47 },
  { id: 'lfoCutoff', label: 'LFO CUTOFF INT', section: 'LFO', cc: 48 },
  { id: 'attack', label: 'ATTACK', section: 'EG', cc: 49 },
  { id: 'decay', label: 'DECAY/RELEASE', section: 'EG', cc: 50 },
  { id: 'sustain', label: 'SUSTAIN', section: 'EG', cc: 51 },
  { id: 'delayTime', label: 'DELAY TIME', section: 'DELAY', cc: 52 },
  { id: 'delayFeedback', label: 'DELAY FEEDBACK', section: 'DELAY', cc: 53 },
  { id: 'volume', label: 'VOLUME', section: 'OUT', cc: null },
] as const;
export type KnobId = (typeof KNOBS)[number]['id'];
export const KNOB_IDS = KNOBS.map((k) => k.id) as KnobId[];

/**
 * A knob position as a clock-face hour: 7 = fully left (min), 12 = noon,
 * 5 = fully right (max). Half hours allowed (10.5 = 10:30, 12.5 = 12:30).
 */
export type Clock = number;

export function isClock(h: number): boolean {
  if (!Number.isFinite(h) || (h * 2) % 1 !== 0) return false;
  return (h >= 7 && h <= 12.5) || (h >= 1 && h <= 5);
}

/** 0 (fully left) … 10 (fully right). */
export function clockSteps(h: Clock): number {
  if (!isClock(h)) throw new Error(`not a knob position: ${h}`);
  return h >= 7 ? h - 7 : h + 5;
}

/** Approximate MIDI value for a knob position (linear, 0–127). */
export function clockToCc(h: Clock): number {
  return Math.round((clockSteps(h) / 10) * 127);
}

export function clockLabel(h: Clock): string {
  const s = clockSteps(h);
  if (s === 0) return 'min';
  if (s === 10) return 'max';
  if (h === 12) return 'noon';
  const whole = Math.floor(h);
  return `${whole}:${h % 1 ? '30' : '00'}`;
}

export const modeCc = (v: Voice) => Math.round((VOICE_CC[v][0] + VOICE_CC[v][1]) / 2);
export const octaveCc = (o: Octave) => Math.round((OCTAVE_CC[o][0] + OCTAVE_CC[o][1]) / 2);

/** Which voice mode a CC 40 value selects (handy for checking MC8/KeyStep values). */
export function voiceForCc(v: number): Voice {
  return VOICES.find((m) => v >= VOICE_CC[m][0] && v <= VOICE_CC[m][1]) ?? 'POLY';
}

export type Knobs = Partial<Record<KnobId, Clock>>;

export interface Recipe {
  id: string;
  name: string;
  roles: Role[];
  genres: GenreTag[];
  voice: Voice;
  octave: Octave;
  /** Only what differs from INIT. */
  knobs: Knobs;
  /** FUNC-button settings (LFO wave, tempo delay, …). */
  func?: string[];
  play: string[];
  why: string;
  tips?: string[];
  /** Where to send it, if not straight to the RC-505. */
  route?: string[];
  /** Search terms for YouTube / Google. */
  search: string[];
}

/**
 * The starting point every recipe is written against: a plain, bright,
 * no-effects sound. Recipes only list the knobs that change.
 */
export const INIT: { voice: Voice; octave: Octave; knobs: Record<KnobId, Clock> } = {
  voice: 'POLY',
  octave: "8'",
  knobs: {
    detune: 7,
    portamento: 7,
    vcoEg: 7,
    cutoff: 5,
    peak: 7,
    vcfEg: 7,
    lfoRate: 12,
    lfoPitch: 7,
    lfoCutoff: 7,
    attack: 7,
    decay: 12,
    sustain: 5,
    delayTime: 12,
    delayFeedback: 7,
    volume: 12,
  },
};

export interface PatchRow {
  id: KnobId | 'voice' | 'octave';
  label: string;
  section: string;
  value: string;
  /** e.g. "CC 44 = 51" so the KeyStep CC knobs (or the MC8) can send it. */
  cc: string | null;
  changed: boolean;
}

/** Every Volca control for a recipe, in panel order, with INIT filled in. */
export function fullPatch(r: Pick<Recipe, 'voice' | 'octave' | 'knobs'>): PatchRow[] {
  const rows: PatchRow[] = [
    { id: 'voice', label: 'VOICE', section: 'VCO', value: r.voice, cc: `CC 40 = ${modeCc(r.voice)}`, changed: r.voice !== INIT.voice },
    { id: 'octave', label: 'OCTAVE', section: 'VCO', value: r.octave, cc: `CC 41 = ${octaveCc(r.octave)}`, changed: r.octave !== INIT.octave },
  ];
  for (const k of KNOBS) {
    const h = r.knobs[k.id] ?? INIT.knobs[k.id];
    rows.push({
      id: k.id,
      label: k.label,
      section: k.section,
      value: clockLabel(h),
      cc: k.cc == null ? null : `CC ${k.cc} = ${clockToCc(h)}`,
      changed: r.knobs[k.id] != null && r.knobs[k.id] !== INIT.knobs[k.id],
    });
  }
  return rows;
}

// ───────────────────────────── Filters ─────────────────────────────

export const isRole = (s: unknown): s is Role => typeof s === 'string' && (ROLES as readonly string[]).includes(s);
export const isGenreTag = (s: unknown): s is GenreTag => typeof s === 'string' && (GENRE_TAGS as readonly string[]).includes(s);

export function filterRecipes<T extends Pick<Recipe, 'roles' | 'genres'>>(list: T[], role?: string | null, genre?: string | null): T[] {
  return list.filter((r) => (!isRole(role) || r.roles.includes(role)) && (!isGenreTag(genre) || r.genres.includes(genre)));
}

/** Filter link for any recipe page; unknown values are dropped. */
export function filterHref(path: string, role: string | null | undefined, genre: string | null | undefined, validRole: (s: unknown) => boolean, hash = 'list'): string {
  const u = new URLSearchParams();
  if (role && validRole(role)) u.set('role', role);
  if (isGenreTag(genre)) u.set('genre', genre);
  const q = u.toString();
  return `${path}${q ? `?${q}` : ''}#${hash}`;
}

/** Query string for the recipe filter links; unknown values are dropped. */
export const recipesHref = (role?: string | null, genre?: string | null, hash = 'list'): string =>
  filterHref('/learn/synth/recipes', role, genre, isRole, hash);

// ───────────────────────────── Patch notebook ─────────────────────────────

export const PATCH_REF_PREFIX = 'synth-patch:';

/** Which Volca a patch is for. Volca Keys patches keep the original `synth-patch:<role>` ref. */
export const INSTRUMENTS = ['volca-keys', 'volca-bass', 'volca-drum'] as const;
export type Instrument = (typeof INSTRUMENTS)[number];
export const INSTRUMENT_LABEL: Record<Instrument, string> = { 'volca-keys': 'Volca Keys', 'volca-bass': 'Volca Bass', 'volca-drum': 'Volca Drum' };
export const isInstrument = (s: unknown): s is Instrument => typeof s === 'string' && (INSTRUMENTS as readonly string[]).includes(s);

/** Drum-machine roles: one sound per part, or a whole kit. */
export const DRUM_ROLES = ['kick', 'snare', 'hats', 'perc', 'kit'] as const;
export type DrumRole = (typeof DRUM_ROLES)[number];
export const DRUM_ROLE_LABEL: Record<DrumRole, string> = { kick: 'Kick', snare: 'Snare', hats: 'Hats', perc: 'Perc / metal', kit: 'Full kit' };
export const isDrumRole = (s: unknown): s is DrumRole => typeof s === 'string' && (DRUM_ROLES as readonly string[]).includes(s);

export const PATCH_ROLES = [...ROLES, ...DRUM_ROLES, 'other'] as const;
export type PatchRole = (typeof PATCH_ROLES)[number];
export const PATCH_ROLE_LABEL: Record<PatchRole, string> = { ...ROLE_LABEL, ...DRUM_ROLE_LABEL, other: 'Other' };
const isPatchRole = (s: string): s is PatchRole => (PATCH_ROLES as readonly string[]).includes(s);

/** Roles offered for each instrument (the notebook form and filters). */
export const ROLES_BY_INSTRUMENT: Record<Instrument, readonly PatchRole[]> = {
  'volca-keys': [...ROLES, 'other'],
  'volca-bass': ['bass', 'lead', 'arp', 'pad', 'fx', 'other'],
  'volca-drum': [...DRUM_ROLES, 'fx', 'other'],
};

export function patchRef(role: string, instrument: string = 'volca-keys'): string {
  const r = isPatchRole(role) ? role : 'other';
  return isInstrument(instrument) && instrument !== 'volca-keys' ? `${PATCH_REF_PREFIX}${instrument}:${r}` : PATCH_REF_PREFIX + r;
}

function splitRef(ref: string): { instrument: Instrument; role: PatchRole } | null {
  if (!ref.startsWith(PATCH_REF_PREFIX)) return null;
  const rest = ref.slice(PATCH_REF_PREFIX.length);
  const i = rest.indexOf(':');
  const inst = i < 0 ? 'volca-keys' : rest.slice(0, i);
  const role = i < 0 ? rest : rest.slice(i + 1);
  return { instrument: isInstrument(inst) ? inst : 'volca-keys', role: isPatchRole(role) ? role : 'other' };
}

export const roleFromRef = (ref: string): PatchRole | null => splitRef(ref)?.role ?? null;
export const instrumentFromRef = (ref: string): Instrument | null => splitRef(ref)?.instrument ?? null;

/** Recordings made from a patch card carry this ref (see /ideas?ref=). */
export const patchRecordingRef = (noteId: string) => `patch:${noteId}`;

export interface PatchBody {
  notes: string;
  links: string[];
  photo: string | null;
}

const LINK_LINE = /^link:\s*(\S+)\s*$/i;
const PHOTO_LINE = /^photo:\s*(\S+)\s*$/i;
const MAX_LINKS = 10;

/** http(s) URLs or same-site paths only; anything else is dropped. */
export function cleanLink(raw: string): string | null {
  const s = raw.trim();
  if (!s || s.length > 500) return null;
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null;
  } catch {
    return null;
  }
}

export function cleanLinks(text: string): string[] {
  const out: string[] = [];
  for (const line of text.split(/[\r\n]+/)) {
    const l = cleanLink(line);
    if (l && !out.includes(l)) out.push(l);
    if (out.length === MAX_LINKS) break;
  }
  return out;
}

/** The note body: free-text knob notes, then `link:` and `photo:` lines. */
export function buildPatchBody(p: PatchBody): string {
  const tail = [...p.links.map((l) => `link: ${l}`), ...(p.photo ? [`photo: ${p.photo}`] : [])];
  return [p.notes.trim(), tail.join('\n')].filter(Boolean).join('\n\n');
}

export function parsePatchBody(body: string): PatchBody {
  const links: string[] = [];
  let photo: string | null = null;
  const keep: string[] = [];
  for (const line of body.split(/\r?\n/)) {
    const lm = LINK_LINE.exec(line);
    const pm = PHOTO_LINE.exec(line);
    if (lm && cleanLink(lm[1])) links.push(cleanLink(lm[1])!);
    else if (pm && isPhotoFile(pm[1])) photo = pm[1];
    else keep.push(line);
  }
  return { notes: keep.join('\n').trim(), links, photo };
}

export const PHOTO_PREFIX = 'synth-patches/';
const PHOTO_FILE = /^[a-z0-9]{8,32}-[a-z0-9]{6}\.(jpg|png|webp|gif|heic)$/;
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;

export const isPhotoFile = (f: string) => PHOTO_FILE.test(f);

const PHOTO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/heic': 'heic',
  'image/heif': 'heic',
};

/** File name for an uploaded photo, or null if the type is not an image we keep. */
export function photoFileName(noteId: string, mime: string, rand: string): string | null {
  const ext = PHOTO_EXT[mime.split(';')[0].trim().toLowerCase()];
  const f = `${noteId.toLowerCase()}-${rand.toLowerCase()}.${ext}`;
  return ext && isPhotoFile(f) ? f : null;
}

export const photoMime = (file: string) =>
  ({ jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic' })[file.split('.').pop()!] ??
  'application/octet-stream';

/** Prefill for "save this recipe to my patches". */
export function recipeToNotes(r: Recipe): string {
  const rows = fullPatch(r).filter((x) => x.changed || x.id === 'voice' || x.id === 'octave');
  const lines = rows.map((x) => `${x.label}: ${x.value}`);
  if (r.func?.length) lines.push(...r.func.map((f) => `FUNC: ${f}`));
  return `From recipe "${r.name}". Everything else as INIT.\n${lines.join('\n')}`;
}
