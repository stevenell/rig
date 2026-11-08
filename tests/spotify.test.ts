import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isSpotifyShortLink, parseSpotifyTrack, parseTrackPage, resolveSpotifyTrack, spotifyKind, type FetchFn } from '../src/lib/spotify.ts';

const ID = '4lZjHEJXzKCCTVPtgYcypv';
const PAGE = `<html><head><title>Toe Cutter - Thumb Buster - song and lyrics by Thee Oh Sees | Spotify</title>
<meta property="og:title" content="Toe Cutter - Thumb Buster"/>
<meta property="og:description" content="Thee Oh Sees · Floating Coffin · Song · 2013"/>
<meta name="music:musician_description" content="Thee Oh Sees"/></head></html>`;

function fakeFetch(routes: Record<string, () => Response>, calls: string[] = []): FetchFn {
  return async (url) => {
    calls.push(url);
    for (const [prefix, make] of Object.entries(routes)) if (url.startsWith(prefix)) return make();
    return new Response('nope', { status: 404 });
  };
}

test('parseSpotifyTrack: links, locales, URIs, bare ids', () => {
  assert.equal(parseSpotifyTrack(`https://open.spotify.com/track/${ID}`), ID);
  assert.equal(parseSpotifyTrack(`https://open.spotify.com/track/${ID}?si=abc123&context=x`), ID);
  assert.equal(parseSpotifyTrack(`https://open.spotify.com/intl-de/track/${ID}`), ID);
  assert.equal(parseSpotifyTrack(`  spotify:track:${ID} `), ID);
  assert.equal(parseSpotifyTrack(ID), ID);
  assert.equal(parseSpotifyTrack('https://open.spotify.com/album/1Qyzarf9aRGvQOADYOay7e'), null);
  assert.equal(parseSpotifyTrack(`https://evil.example/track/${ID}`), null);
  assert.equal(parseSpotifyTrack('japandroids i quit girls'), null);
});

test('spotifyKind and short links', () => {
  assert.equal(spotifyKind(`https://open.spotify.com/track/${ID}`), 'track');
  assert.equal(spotifyKind('https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M'), 'playlist');
  assert.equal(spotifyKind('https://example.com/x'), null);
  assert.ok(isSpotifyShortLink('https://spotify.link/AbCdEf'));
  assert.ok(isSpotifyShortLink('https://spotify.app.link/AbCdEf'));
  assert.ok(!isSpotifyShortLink(`https://open.spotify.com/track/${ID}`));
});

test('parseTrackPage reads artist, album, year', () => {
  assert.deepEqual(parseTrackPage(PAGE), { title: 'Toe Cutter - Thumb Buster', artist: 'Thee Oh Sees', album: 'Floating Coffin', year: '2013' });
  // Only a <title> left: artist still found.
  const bare = '<title>Mama Said - song and lyrics by Cat Clyde | Spotify</title>';
  assert.equal(parseTrackPage(bare).artist, 'Cat Clyde');
  assert.equal(parseTrackPage('<meta property="og:title" content="A &amp; B"/>').title, 'A & B');
});

test('resolveSpotifyTrack: oEmbed title + page artist (mocked fetch)', async () => {
  const calls: string[] = [];
  const f = fakeFetch(
    {
      'https://open.spotify.com/oembed': () => Response.json({ title: 'Toe Cutter - Thumb Buster', thumbnail_url: 'https://i.scdn.co/image/x' }),
      [`https://open.spotify.com/track/${ID}`]: () => new Response(PAGE, { headers: { 'content-type': 'text/html' } }),
    },
    calls,
  );
  const t = await resolveSpotifyTrack(`https://open.spotify.com/track/${ID}?si=1`, f);
  assert.ok(t);
  assert.equal(t.id, ID);
  assert.equal(t.title, 'Toe Cutter - Thumb Buster');
  assert.equal(t.artist, 'Thee Oh Sees');
  assert.equal(t.album, 'Floating Coffin');
  assert.equal(t.year, '2013');
  assert.deepEqual(t.via, ['oembed', 'page']);
  assert.ok(calls[0].includes(encodeURIComponent(`https://open.spotify.com/track/${ID}`)));
});

test('resolveSpotifyTrack: falls back when oEmbed or the page fails', async () => {
  const onlyOembed = fakeFetch({ 'https://open.spotify.com/oembed': () => Response.json({ title: 'I Quit Girls' }) });
  const a = await resolveSpotifyTrack(`spotify:track:${ID}`, onlyOembed);
  assert.equal(a?.title, 'I Quit Girls');
  assert.equal(a?.artist, '');
  assert.deepEqual(a?.via, ['oembed']);

  const onlyPage = fakeFetch({ [`https://open.spotify.com/track/${ID}`]: () => new Response(PAGE) });
  const b = await resolveSpotifyTrack(ID, onlyPage);
  assert.equal(b?.title, 'Toe Cutter - Thumb Buster');
  assert.equal(b?.artist, 'Thee Oh Sees');

  const broken: FetchFn = async () => {
    throw new Error('offline');
  };
  const c = await resolveSpotifyTrack(ID, broken);
  assert.equal(c?.id, ID);
  assert.equal(c?.title, '');
  assert.deepEqual(c?.via, []);
});

test('resolveSpotifyTrack: short links follow one hop; non-tracks give null', async () => {
  const f: FetchFn = async (url) => {
    if (url.startsWith('https://spotify.link/')) {
      const r = new Response(`<a href="https://open.spotify.com/track/${ID}?si=x">open</a>`);
      return r;
    }
    if (url.startsWith('https://open.spotify.com/oembed')) return Response.json({ title: 'Toe Cutter - Thumb Buster' });
    return new Response(PAGE);
  };
  const t = await resolveSpotifyTrack('https://spotify.link/AbCdEf', f);
  assert.equal(t?.id, ID);
  assert.equal(t?.artist, 'Thee Oh Sees');

  let called = false;
  const never: FetchFn = async () => {
    called = true;
    return new Response('');
  };
  assert.equal(await resolveSpotifyTrack('https://open.spotify.com/album/1Qyzarf9aRGvQOADYOay7e', never), null);
  assert.equal(await resolveSpotifyTrack('just some words', never), null);
  assert.equal(called, false);
});
