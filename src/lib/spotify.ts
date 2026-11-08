/**
 * Spotify track links → title / artist / album, without OAuth.
 *
 * Title comes from the public oEmbed endpoint. oEmbed has no artist, so the
 * public track page's meta tags (og:description "Artist · Album · Song · 2013",
 * music:musician_description, <title>) fill that in. Either step may fail
 * (rate limit, markup change); callers fall back to whatever was found and let
 * Steven type the rest. `fetchFn` is injectable for tests.
 */

export type FetchFn = (input: string, init?: RequestInit) => Promise<Response>;

export interface SpotifyTrack {
  id: string;
  url: string;
  title: string;
  artist: string;
  album: string;
  year: string;
  thumbnail: string;
  /** Which lookups answered: 'oembed', 'page', both, or neither. */
  via: string[];
}

const ID = /^[A-Za-z0-9]{22}$/;

export const trackUrl = (id: string) => `https://open.spotify.com/track/${id}`;

/** Track id from an open.spotify.com link (any locale prefix), a spotify:track: URI or a bare id. */
export function parseSpotifyTrack(raw: string): string | null {
  const s = raw.trim();
  if (ID.test(s)) return s;
  const uri = /^spotify:track:([A-Za-z0-9]{22})$/.exec(s);
  if (uri) return uri[1];
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.toLowerCase();
  if (host !== 'open.spotify.com' && host !== 'play.spotify.com') return null;
  const parts = u.pathname.split('/').filter(Boolean);
  const i = parts.indexOf('track');
  const id = i >= 0 ? parts[i + 1] : undefined;
  return id && ID.test(id) ? id : null;
}

/** spotify.link / spotify.app.link share links need one redirect hop to reveal the track. */
export function isSpotifyShortLink(raw: string): boolean {
  try {
    const h = new URL(raw.trim()).hostname.toLowerCase();
    return h === 'spotify.link' || h.endsWith('.app.link') || h === 'spoti.fi';
  } catch {
    return false;
  }
}

/** Non-track Spotify links get a clear message instead of a silent failure. */
export function spotifyKind(raw: string): 'track' | 'album' | 'playlist' | 'artist' | 'episode' | 'other' | null {
  if (parseSpotifyTrack(raw)) return 'track';
  try {
    const u = new URL(raw.trim());
    if (!u.hostname.endsWith('spotify.com')) return null;
    const kind = u.pathname.split('/').filter(Boolean).find((p) => ['album', 'playlist', 'artist', 'episode'].includes(p));
    return (kind as 'album' | 'playlist' | 'artist' | 'episode') ?? 'other';
  } catch {
    return null;
  }
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? Number.parseInt(e.slice(2), 16) : Number.parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

function meta(html: string, name: string): string {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${name}["'][^>]*>`, 'i');
  const tag = re.exec(html)?.[0];
  const content = tag && /content=["']([^"']*)["']/i.exec(tag)?.[1];
  return content ? decodeEntities(content).trim() : '';
}

/** Artist, album and year from the public track page's meta tags. */
export function parseTrackPage(html: string): { title: string; artist: string; album: string; year: string } {
  const title = meta(html, 'og:title');
  const desc = meta(html, 'og:description');
  // "Thee Oh Sees · Floating Coffin · Song · 2013"
  const bits = desc.split(/\s+·\s+/).map((s) => s.trim());
  let artist = meta(html, 'music:musician_description');
  let album = '';
  let year = '';
  if (bits.length >= 3 && bits.includes('Song')) {
    const k = bits.indexOf('Song');
    artist ||= bits[0];
    album = k >= 2 ? bits.slice(1, k).join(' · ') : '';
    year = /^\d{4}$/.test(bits[k + 1] ?? '') ? bits[k + 1] : '';
  }
  if (!artist) {
    // <title>Song - song and lyrics by Artist | Spotify</title>
    const t = /<title>([^<]*)<\/title>/i.exec(html)?.[1];
    const m = t && /song(?: and lyrics)? by (.+?) \| Spotify/i.exec(decodeEntities(t));
    if (m) artist = m[1].trim();
  }
  return { title, artist, album, year };
}

async function followShortLink(raw: string, fetchFn: FetchFn): Promise<string | null> {
  try {
    const r = await fetchFn(raw.trim(), { redirect: 'follow', headers: { 'user-agent': UA } });
    const direct = parseSpotifyTrack(r.url || '');
    if (direct) return direct;
    const html = await r.text();
    const m = /open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]{22})/.exec(html);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

const UA = 'Mozilla/5.0 (compatible; rig.dustandstars.space song lessons)';

/** Resolve a pasted Spotify track link. Returns null when the text is not a Spotify track. */
export async function resolveSpotifyTrack(raw: string, fetchFn: FetchFn = fetch): Promise<SpotifyTrack | null> {
  let id = parseSpotifyTrack(raw);
  if (!id && isSpotifyShortLink(raw)) id = await followShortLink(raw, fetchFn);
  if (!id) return null;
  const out: SpotifyTrack = { id, url: trackUrl(id), title: '', artist: '', album: '', year: '', thumbnail: '', via: [] };

  try {
    const r = await fetchFn(`https://open.spotify.com/oembed?url=${encodeURIComponent(out.url)}`, { headers: { accept: 'application/json' } });
    if (r.ok) {
      const j = (await r.json()) as { title?: string; thumbnail_url?: string };
      if (j.title) {
        out.title = j.title.trim();
        out.thumbnail = j.thumbnail_url ?? '';
        out.via.push('oembed');
      }
    }
  } catch {}

  try {
    const r = await fetchFn(out.url, { headers: { 'user-agent': UA, accept: 'text/html' } });
    if (r.ok) {
      const p = parseTrackPage(await r.text());
      if (p.artist || p.title) {
        out.title ||= p.title;
        out.artist = p.artist;
        out.album = p.album;
        out.year = p.year;
        out.via.push('page');
      }
    }
  } catch {}

  return out;
}
