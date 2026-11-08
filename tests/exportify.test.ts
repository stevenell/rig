import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, parseExportify, spotifyKeyName, splitArtists } from '../src/lib/exportify.ts';

const HEADER =
  'Track URI,Track Name,Artist URI(s),Artist Name(s),Album URI,Album Name,Album Artist URI(s),Album Artist Name(s),Album Release Date,Album Image URL,Disc Number,Track Number,Track Duration (ms),Track Preview URL,Explicit,Popularity,ISRC,Is Playable,Added By,Added At,Artist Genres,Danceability,Energy,Key,Loudness,Mode,Speechiness,Acousticness,Instrumentalness,Liveness,Valence,Tempo,Time Signature';

const ROWS = [
  'spotify:track:4lZjHEJXzKCCTVPtgYcypv,Toe Cutter - Thumb Buster,spotify:artist:1,Thee Oh Sees,spotify:album:1,Floating Coffin,spotify:artist:1,Thee Oh Sees,2013-04-16,https://i.scdn.co/x,1,2,212000,,false,40,USX,true,,2026-11-07T10:00:00Z,"garage rock,garage psych",0.31,0.95,8,-5.2,1,0.06,0.001,0.6,0.2,0.5,109.1,4',
  'spotify:track:1Qyzarf9aRGvQOADYOay7e,I Quit Girls,spotify:artist:2,Japandroids,spotify:album:2,Post-Nothing,spotify:artist:2,Japandroids,2009-04-28,,1,8,294000,,false,30,USY,true,,2026-11-06T10:00:00Z,"canadian punk,garage punk",0.2,0.6,9,-8,1,0.03,0.02,0.74,0.1,0.1,128,4',
  'spotify:track:3eiTlfmClIHJS7Vq4IwkBZ,"Mama Said ""Live""",spotify:artist:3,"Cat Clyde, Tyler, The Creator\\, Jr.",spotify:album:3,Ivory Castanets,,,2017,,1,6,213000,,false,35,USZ,true,,2026-11-05T10:00:00Z,,,,,,,,,,,,',
  ',,spotify:artist:9,Nameless,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
];

test('parseCsv: quotes, doubled quotes, CRLF, BOM', () => {
  const rows = parseCsv('\uFEFFa,b\r\n"x, y","say ""hi"""\r\n\r\nlast,');
  assert.deepEqual(rows, [['a', 'b'], ['x, y', 'say "hi"'], ['last', '']]);
  assert.deepEqual(parseCsv('"multi\nline",z'), [['multi\nline', 'z']]);
});

test('splitArtists handles escaped commas', () => {
  assert.deepEqual(splitArtists('Cat Clyde, Tyler\\, The Creator'), ['Cat Clyde', 'Tyler, The Creator']);
  assert.deepEqual(splitArtists(''), []);
});

test('spotifyKeyName', () => {
  assert.equal(spotifyKeyName('9', '1'), 'A major');
  assert.equal(spotifyKeyName('1', '0'), 'C# minor');
  assert.equal(spotifyKeyName('-1', '1'), '');
  assert.equal(spotifyKeyName('', ''), '');
});

test('parseExportify: current Exportify columns with audio features', () => {
  const r = parseExportify([HEADER, ...ROWS].join('\n'));
  assert.equal(r.error, undefined);
  assert.equal(r.tracks.length, 3);
  assert.equal(r.skipped, 1);
  assert.ok(r.hasAudioFeatures);
  assert.ok(r.hasGenres);
  const [toe, iqg, mama] = r.tracks;
  assert.equal(toe.spotifyId, '4lZjHEJXzKCCTVPtgYcypv');
  assert.equal(toe.title, 'Toe Cutter - Thumb Buster');
  assert.equal(toe.artist, 'Thee Oh Sees');
  assert.equal(toe.genres, 'garage rock,garage psych');
  assert.equal(toe.tempo, 109.1);
  assert.equal(toe.energy, 0.95);
  assert.equal(toe.spotifyKey, 'Ab major');
  assert.equal(toe.durationMs, 212000);
  assert.equal(toe.likedAt, '2026-11-07T10:00:00Z');
  assert.equal(iqg.instrumentalness, 0.74);
  assert.equal(mama.title, 'Mama Said "Live"');
  assert.equal(mama.artist, 'Cat Clyde, Tyler, The Creator, Jr.');
  assert.equal(mama.energy, null);
  assert.equal(mama.spotifyKey, '');
});

test('parseExportify: old headers, no audio features', () => {
  const csv = 'Spotify ID,Artist IDs,Track Name,Album Name,Artist Name(s),Release Date,Duration (ms),Popularity,Added By,Added At,Genres\n' +
    '4lZjHEJXzKCCTVPtgYcypv,x,Toe Cutter - Thumb Buster,Floating Coffin,Thee Oh Sees,2013-04-16,212000,40,,2020-01-01,garage rock';
  const r = parseExportify(csv);
  assert.equal(r.tracks.length, 1);
  assert.equal(r.tracks[0].spotifyId, '4lZjHEJXzKCCTVPtgYcypv');
  assert.equal(r.tracks[0].releaseDate, '2013-04-16');
  assert.equal(r.tracks[0].genres, 'garage rock');
  assert.equal(r.hasAudioFeatures, false);
});

test('parseExportify: rejects files that are not Exportify', () => {
  assert.ok(parseExportify('').error);
  assert.ok(parseExportify('foo,bar\n1,2').error);
});
