import type { APIRoute } from 'astro';
import { json } from '../../../lib/http';
import { resolveSpotifyTrack, spotifyKind } from '../../../lib/spotify';
import { extractUrl } from '../../../lib/tabs';

export const prerender = false;

/** GET ?url=<pasted text> → { ok, track } with title/artist/album from Spotify (no auth). */
export const GET: APIRoute = async ({ url }) => {
  const text = (url.searchParams.get('url') ?? '').slice(0, 2000);
  const link = extractUrl(text) ?? text.trim();
  const kind = spotifyKind(link);
  if (kind && kind !== 'track' && kind !== 'other') return json({ ok: false, error: `That is a Spotify ${kind} link; share a single track.` });
  const track = await resolveSpotifyTrack(link).catch(() => null);
  if (!track) return json({ ok: false, error: 'Not a Spotify track link.' });
  return json({ ok: true, track });
};
