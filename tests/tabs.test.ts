import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanSources, extractUrl, parseTabUrl, preferredSource, siteName } from '../src/lib/tabs.ts';
import { GUITARS } from '../src/lib/tabs.ts';
import { gearById } from '../src/data/gear.ts';

test('UG chords URL → song, artist, label', () => {
  const p = parseTabUrl('https://tabs.ultimate-guitar.com/tab/oasis/wonderwall-chords-27596')!;
  assert.equal(p.site, 'UG');
  assert.equal(p.artist, 'Oasis');
  assert.equal(p.title, 'Wonderwall');
  assert.equal(p.kind, 'Chords');
  assert.equal(p.label, 'UG chords');
});

test('UG tab types, multi-word slugs and versions', () => {
  const a = parseTabUrl('https://tabs.ultimate-guitar.com/tab/the-beatles/let-it-be-chords-17427')!;
  assert.deepEqual([a.artist, a.title], ['The Beatles', 'Let It Be']);
  const b = parseTabUrl('https://tabs.ultimate-guitar.com/tab/metallica/enter-sandman-guitar-pro-224530')!;
  assert.deepEqual([b.title, b.kind], ['Enter Sandman', 'Pro']);
  const c = parseTabUrl('https://www.ultimate-guitar.com/tab/tom-petty/free-fallin-tabs-74546')!;
  assert.deepEqual([c.artist, c.title, c.kind], ['Tom Petty', 'Free Fallin', 'Tab']);
  const d = parseTabUrl('https://tabs.ultimate-guitar.com/tab/john-denver/take-me-home-country-roads-chords-ver-3-1234')!;
  assert.deepEqual([d.title, d.label], ['Take Me Home Country Roads', 'UG chords ver 3']);
  const e = parseTabUrl('https://tabs.ultimate-guitar.com/o/oasis/wonderwall_ver2_crd.htm')!;
  assert.deepEqual([e.artist, e.title, e.label], ['Oasis', 'Wonderwall', 'UG chords ver 2']);
  const f = parseTabUrl('https://tabs.ultimate-guitar.com/tab/nirvana/come-as-you-are-bass-1234?app_utm_campaign=share')!;
  assert.deepEqual([f.title, f.kind], ['Come as You Are', 'Bass']);
});

test('Songsterr slug: guesses the split and hands back the words', () => {
  const p = parseTabUrl('https://www.songsterr.com/a/wsa/metallica-enter-sandman-tab-s19')!;
  assert.equal(p.site, 'Songsterr');
  assert.deepEqual([p.artist, p.title], ['Metallica', 'Enter Sandman']);
  assert.deepEqual(p.ambiguousSplit, ['metallica', 'enter', 'sandman']);
  const q = parseTabUrl('https://www.songsterr.com/a/wsa/the-beatles-let-it-be-tab-s30t0')!;
  assert.deepEqual([q.artist, q.title], ['The Beatles', 'Let It Be']);
  const r = parseTabUrl('https://www.songsterr.com/a/wsa/nirvana-lithium-bass-tab-s54')!;
  assert.equal(r.label, 'Songsterr bass');
});

test('other links get a site label only', () => {
  assert.deepEqual(parseTabUrl('https://youtu.be/abc123'), { site: 'YouTube', title: '', artist: '', kind: '', label: 'YouTube' });
  assert.equal(parseTabUrl('https://example.com/tabs/song.pdf')!.label, 'PDF');
  assert.equal(siteName('https://www.guitarlessons.net/x'), 'guitarlessons.net');
  assert.equal(parseTabUrl('not a url'), null);
  assert.equal(parseTabUrl('javascript:alert(1)'), null);
});

test('extractUrl pulls the link out of share-sheet text', () => {
  assert.equal(
    extractUrl('Wonderwall Chords by Oasis https://tabs.ultimate-guitar.com/tab/oasis/wonderwall-chords-27596.'),
    'https://tabs.ultimate-guitar.com/tab/oasis/wonderwall-chords-27596',
  );
  assert.equal(extractUrl('no link here'), null);
});

test('cleanSources keeps http(s) only and exactly one preferred', () => {
  const s = cleanSources([
    { url: 'javascript:alert(1)', label: '', preferred: true },
    { url: 'https://tabs.ultimate-guitar.com/tab/x/y-chords-1', label: '', preferred: false },
    { url: 'https://www.songsterr.com/a/wsa/x-y-tab-s1', label: 'Better', preferred: true },
  ]);
  assert.equal(s.length, 2);
  assert.equal(s[0].label, 'UG');
  assert.deepEqual(s.map((x) => x.preferred), [false, true]);
  assert.equal(preferredSource(s)!.label, 'Better');
  const none = cleanSources([{ url: 'https://a.com', label: '', preferred: false }, { url: 'https://b.com', label: '', preferred: false }]);
  assert.deepEqual(none.map((x) => x.preferred), [true, false]);
});

test('tab guitars point at real gear', () => {
  for (const g of GUITARS) assert.ok(gearById(g.id), g.id);
});
