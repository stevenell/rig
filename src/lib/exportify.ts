/**
 * Exportify (https://exportify.net) CSV → tracks for the lesson queue.
 *
 * Current Exportify headers: Track URI, Track Name, Artist Name(s) (", "
 * between artists, commas inside a name escaped as "\,"), Album Name, Album
 * Release Date, Added At, Popularity, Track Duration (ms), and optionally
 * Artist Genres plus the audio features (Danceability, Energy, Key, Mode,
 * Tempo, …). Spotify stopped serving audio features to new apps in late 2024,
 * so those columns are often missing or empty. Older exports used "Spotify
 * ID", "Release Date", "Genres", "Duration (ms)"; both are accepted.
 */
import { parseSpotifyTrack } from './spotify.ts';

/** RFC 4180-ish: quoted fields, doubled quotes, CRLF or LF, optional BOM. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += c;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x !== '')) rows.push(row);
  return rows;
}

export interface ImportTrack {
  spotifyId: string | null;
  title: string;
  artist: string;
  album: string;
  releaseDate: string;
  likedAt: string;
  genres: string;
  popularity: number | null;
  durationMs: number | null;
  tempo: number | null;
  energy: number | null;
  danceability: number | null;
  acousticness: number | null;
  instrumentalness: number | null;
  speechiness: number | null;
  valence: number | null;
  loudness: number | null;
  /** "A major" from Spotify's key + mode, when present. */
  spotifyKey: string;
}

const COLUMNS: Record<keyof Omit<ImportTrack, 'spotifyKey'> | 'key' | 'mode', string[]> = {
  spotifyId: ['track uri', 'spotify id', 'uri', 'track id'],
  title: ['track name', 'name', 'title', 'song'],
  artist: ['artist name(s)', 'artist names', 'artist name', 'artists', 'artist'],
  album: ['album name', 'album'],
  releaseDate: ['album release date', 'release date'],
  likedAt: ['added at', 'date added'],
  genres: ['artist genres', 'genres'],
  popularity: ['popularity'],
  durationMs: ['track duration (ms)', 'duration (ms)', 'duration_ms'],
  tempo: ['tempo'],
  energy: ['energy'],
  danceability: ['danceability'],
  acousticness: ['acousticness'],
  instrumentalness: ['instrumentalness'],
  speechiness: ['speechiness'],
  valence: ['valence'],
  loudness: ['loudness'],
  key: ['key'],
  mode: ['mode'],
};

const PITCHES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

/** Spotify pitch class (0–11, −1 = none) + mode (1 major, 0 minor) → "A major". */
export function spotifyKeyName(key: string, mode: string): string {
  const k = Number.parseInt(key, 10);
  if (!Number.isInteger(k) || k < 0 || k > 11 || key.trim() === '') return '';
  const m = mode.trim() === '1' ? ' major' : mode.trim() === '0' ? ' minor' : '';
  return PITCHES[k] + m;
}

/** "A\, B, C" → ["A, B", "C"]: Exportify escapes commas inside artist names. */
export function splitArtists(s: string): string[] {
  return s
    .split(/(?<!\\),\s*/)
    .map((a) => a.replace(/\\,/g, ',').trim())
    .filter(Boolean);
}

const num = (v: string | undefined): number | null => {
  if (v == null || v.trim() === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export interface ExportifyResult {
  tracks: ImportTrack[];
  /** Rows without a usable track name. */
  skipped: number;
  /** Which optional columns were present. */
  hasAudioFeatures: boolean;
  hasGenres: boolean;
  error?: string;
}

export function parseExportify(text: string): ExportifyResult {
  const rows = parseCsv(text);
  if (rows.length === 0) return { tracks: [], skipped: 0, hasAudioFeatures: false, hasGenres: false, error: 'empty file' };
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = Object.fromEntries(
    Object.entries(COLUMNS).map(([k, names]) => [k, names.map((n) => header.indexOf(n)).find((i) => i >= 0) ?? -1]),
  ) as Record<keyof typeof COLUMNS, number>;
  if (col.title < 0 || col.artist < 0) {
    return { tracks: [], skipped: 0, hasAudioFeatures: false, hasGenres: false, error: 'no "Track Name" / "Artist Name(s)" columns: is this an Exportify CSV?' };
  }
  const get = (r: string[], k: keyof typeof COLUMNS) => (col[k] >= 0 ? (r[col[k]] ?? '').trim() : '');
  const tracks: ImportTrack[] = [];
  let skipped = 0;
  for (const r of rows.slice(1)) {
    const title = get(r, 'title');
    if (!title) {
      skipped++;
      continue;
    }
    const rawId = get(r, 'spotifyId');
    tracks.push({
      spotifyId: rawId ? parseSpotifyTrack(rawId) : null,
      title,
      artist: splitArtists(get(r, 'artist')).join(', '),
      album: get(r, 'album'),
      releaseDate: get(r, 'releaseDate'),
      likedAt: get(r, 'likedAt'),
      genres: get(r, 'genres'),
      popularity: num(get(r, 'popularity')),
      durationMs: num(get(r, 'durationMs')),
      tempo: num(get(r, 'tempo')),
      energy: num(get(r, 'energy')),
      danceability: num(get(r, 'danceability')),
      acousticness: num(get(r, 'acousticness')),
      instrumentalness: num(get(r, 'instrumentalness')),
      speechiness: num(get(r, 'speechiness')),
      valence: num(get(r, 'valence')),
      loudness: num(get(r, 'loudness')),
      spotifyKey: spotifyKeyName(get(r, 'key'), get(r, 'mode')),
    });
  }
  return {
    tracks,
    skipped,
    hasAudioFeatures: tracks.some((t) => t.energy != null || t.tempo != null),
    hasGenres: tracks.some((t) => t.genres !== ''),
  };
}
