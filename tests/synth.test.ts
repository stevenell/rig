import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GENRE_TAGS,
  INIT,
  KNOB_IDS,
  OCTAVES,
  PATCH_REF_PREFIX,
  ROLES,
  VOICES,
  buildPatchBody,
  cleanLink,
  cleanLinks,
  clockLabel,
  clockSteps,
  clockToCc,
  filterRecipes,
  fullPatch,
  isClock,
  isPhotoFile,
  modeCc,
  octaveCc,
  parsePatchBody,
  patchRecordingRef,
  patchRef,
  photoFileName,
  photoMime,
  recipeToNotes,
  recipesHref,
  roleFromRef,
  voiceForCc,
} from '../src/lib/synth.ts';
import { GEAR_GROUPS, GEAR_IDEAS, GLOSSARY, CONCEPTS, IDEAS, KEYSTEP_HOWTOS, KEYSTEP_RECIPES, RECIPES, budgetOf } from '../src/data/synth.ts';

test('clock positions: 7 = min, noon = middle, 5 = max', () => {
  assert.equal(clockSteps(7), 0);
  assert.equal(clockSteps(12), 5);
  assert.equal(clockSteps(5), 10);
  assert.equal(clockSteps(10.5), 3.5);
  assert.equal(clockToCc(7), 0);
  assert.equal(clockToCc(12), 64);
  assert.equal(clockToCc(5), 127);
  assert.equal(clockToCc(3), 102);
  for (const bad of [6, 5.5, 0, 13, 9.25, NaN]) assert.equal(isClock(bad), false, String(bad));
  assert.throws(() => clockSteps(6));
});

test('clock labels', () => {
  assert.equal(clockLabel(7), 'min');
  assert.equal(clockLabel(5), 'max');
  assert.equal(clockLabel(12), 'noon');
  assert.equal(clockLabel(12.5), '12:30');
  assert.equal(clockLabel(2), '2:00');
  assert.equal(clockLabel(9.5), '9:30');
});

test('voice and octave CC values land inside the Korg MIDI chart ranges', () => {
  assert.deepEqual(
    VOICES.map(modeCc),
    [6, 25, 50, 75, 100, 120],
  );
  for (const v of VOICES) assert.equal(voiceForCc(modeCc(v)), v);
  assert.equal(voiceForCc(12), 'POLY');
  assert.equal(voiceForCc(13), 'UNISON');
  assert.equal(voiceForCc(112), 'UNISON RING');
  assert.equal(voiceForCc(113), 'POLY RING');
  assert.deepEqual(OCTAVES.map(octaveCc), [11, 33, 55, 77, 99, 119]);
});

test('fullPatch fills INIT, marks changes and gives CCs', () => {
  const rows = fullPatch({ voice: 'UNISON', octave: "8'", knobs: { cutoff: 10, peak: 9, attack: 7 } });
  assert.equal(rows.length, 2 + KNOB_IDS.length);
  const by = Object.fromEntries(rows.map((r) => [r.id, r]));
  assert.equal(by.voice.changed, true);
  assert.equal(by.voice.cc, 'CC 40 = 25');
  assert.equal(by.octave.changed, false);
  assert.equal(by.cutoff.value, '10:00');
  assert.equal(by.cutoff.cc, 'CC 44 = 38');
  assert.equal(by.cutoff.changed, true);
  assert.equal(by.peak.cc, null);
  assert.equal(by.attack.changed, false, 'same as INIT is not a change');
  assert.equal(by.sustain.value, 'max');
  assert.equal(by.sustain.changed, false);
});

test('recipe filters and hrefs', () => {
  const list = [
    { id: 'a', roles: ['bass'], genres: ['heavy'] },
    { id: 'b', roles: ['pad', 'fx'], genres: ['ambient', 'shoegaze'] },
  ] as const;
  const ids = (r?: string | null, g?: string | null) => filterRecipes([...list] as any, r, g).map((x: any) => x.id);
  assert.deepEqual(ids(), ['a', 'b']);
  assert.deepEqual(ids('fx'), ['b']);
  assert.deepEqual(ids(null, 'heavy'), ['a']);
  assert.deepEqual(ids('bass', 'ambient'), []);
  assert.deepEqual(ids('nope', 'nope'), ['a', 'b'], 'unknown filters are ignored');
  assert.equal(recipesHref(null, null), '/learn/synth/recipes#list');
  assert.equal(recipesHref('pad', 'post-rock'), '/learn/synth/recipes?role=pad&genre=post-rock#list');
  assert.equal(recipesHref('<x>', 'ambient', 'top'), '/learn/synth/recipes?genre=ambient#top');
});

test('patch refs', () => {
  assert.equal(patchRef('bass'), 'synth-patch:bass');
  assert.equal(patchRef('other'), 'synth-patch:other');
  assert.equal(patchRef('../x'), 'synth-patch:other');
  assert.equal(roleFromRef('synth-patch:pad'), 'pad');
  assert.equal(roleFromRef('synth-patch:weird'), 'other');
  assert.equal(roleFromRef('gear:volca-keys'), null);
  assert.equal(patchRecordingRef('abc123'), 'patch:abc123');
  assert.ok(patchRef('lead').startsWith(PATCH_REF_PREFIX));
});

test('links: only http(s) and same-site paths', () => {
  assert.equal(cleanLink(' https://youtu.be/x '), 'https://youtu.be/x');
  assert.equal(cleanLink('/songs/abc'), '/songs/abc');
  for (const bad of ['javascript:alert(1)', '//evil.example/x', 'data:text/html,x', 'ftp://x', 'not a url', '', 'https://x/' + 'a'.repeat(500)]) {
    assert.equal(cleanLink(bad), null, bad);
  }
  const many = Array.from({ length: 15 }, (_, i) => `https://e.com/${i}`).join('\n');
  assert.equal(cleanLinks(many).length, 10);
  assert.deepEqual(cleanLinks('https://a.com/\r\nhttps://a.com/\njavascript:x\n/ideas'), ['https://a.com/', '/ideas']);
});

test('patch body round-trips and ignores bad link/photo lines', () => {
  const p = { notes: 'VOICE: UNISON\nCUTOFF: 10:00', links: ['https://youtu.be/x', '/ideas'], photo: '0123456789abcdef-a1b2c3.jpg' };
  const body = buildPatchBody(p);
  assert.deepEqual(parsePatchBody(body), p);
  assert.deepEqual(parsePatchBody('just notes'), { notes: 'just notes', links: [], photo: null });
  assert.equal(buildPatchBody({ notes: '  ', links: [], photo: null }), '');
  const odd = parsePatchBody('a\nlink: javascript:alert(1)\nphoto: ../../etc/passwd');
  assert.deepEqual(odd.links, []);
  assert.equal(odd.photo, null);
  assert.match(odd.notes, /javascript/, 'rejected lines stay visible as plain notes');
});

test('photo names and types', () => {
  assert.equal(photoFileName('0123456789ABCDEF', 'image/jpeg', 'a1b2c3'), '0123456789abcdef-a1b2c3.jpg');
  assert.equal(photoFileName('0123456789abcdef', 'image/heif', 'zzzzzz'), '0123456789abcdef-zzzzzz.heic');
  assert.equal(photoFileName('0123456789abcdef', 'image/svg+xml', 'a1b2c3'), null);
  assert.equal(photoFileName('0123456789abcdef', 'text/html', 'a1b2c3'), null);
  assert.equal(photoFileName('../x', 'image/png', 'a1b2c3'), null);
  assert.equal(isPhotoFile('0123456789abcdef-a1b2c3.png'), true);
  for (const bad of ['../0123456789abcdef-a1b2c3.png', '0123456789abcdef-a1b2c3.svg', 'x-a1b2c3.png', '0123456789abcdef-a1b2c3.png/x'])
    assert.equal(isPhotoFile(bad), false, bad);
  assert.equal(photoMime('a-b.webp'), 'image/webp');
  assert.equal(photoMime('a-b.zip'), 'application/octet-stream');
});

test('recipe data is valid and covers every role and genre', () => {
  const ids = new Set<string>();
  for (const r of RECIPES) {
    assert.ok(!ids.has(r.id), `duplicate ${r.id}`);
    ids.add(r.id);
    assert.ok(VOICES.includes(r.voice), r.id);
    assert.ok(OCTAVES.includes(r.octave), r.id);
    assert.ok(r.roles.length && r.roles.every((x) => (ROLES as readonly string[]).includes(x)), r.id);
    assert.ok(r.genres.length && r.genres.every((x) => (GENRE_TAGS as readonly string[]).includes(x)), r.id);
    for (const [k, v] of Object.entries(r.knobs)) {
      assert.ok((KNOB_IDS as string[]).includes(k), `${r.id}: knob ${k}`);
      assert.ok(isClock(v!), `${r.id}: ${k} = ${v}`);
    }
    assert.ok(r.play.length && r.why && r.search.length, r.id);
    assert.ok(fullPatch(r).some((x) => x.changed), `${r.id} changes nothing from INIT`);
    assert.match(recipeToNotes(r), /VOICE: /);
  }
  for (const k of KNOB_IDS) assert.ok(isClock(INIT.knobs[k]), k);
  for (const role of ROLES) assert.ok(RECIPES.some((r) => r.roles.includes(role)), `no ${role} recipe`);
  for (const g of GENRE_TAGS) assert.ok(RECIPES.some((r) => r.genres.includes(g)), `no ${g} recipe`);
  for (const must of ['sub-bass', 'pluck-bass', 'acid', 'warm-pad', 'shoegaze-wash', 'lead', 'arp-pluck', 'drone', 'fifth-power', 'noise-hit', 'ring-bell'])
    assert.ok(ids.has(must), `missing recipe ${must}`);
});

test('other content is filled in and anchors are unique', () => {
  assert.ok(CONCEPTS.length >= 10 && GLOSSARY.length >= 15);
  const anchors = [...KEYSTEP_HOWTOS, ...KEYSTEP_RECIPES].map((h) => h.id);
  assert.equal(new Set(anchors).size, anchors.length);
  for (const id of ['arp', 'hold', 'step-record', 'chain', 'save', 'chord', 'swing-gate', 'transpose', 'channel', 'sync', 'cv', 'mutate', 'cc-knobs'])
    assert.ok(anchors.includes(id), id);
  for (const i of IDEAS) assert.ok((GENRE_TAGS as readonly string[]).includes(i.genre), i.title);
});

test('gear ideas: sane prices, real groups, https links, a short shortlist', () => {
  const groups = new Set(GEAR_GROUPS.map((g) => g.id));
  const ids = new Set<string>();
  for (const g of GEAR_IDEAS) {
    assert.ok(!ids.has(g.id), g.id);
    ids.add(g.id);
    assert.ok(groups.has(g.group), g.id);
    assert.ok(g.price[0] > 0 && g.price[0] <= g.price[1] && g.price[1] < 2000, g.id);
    assert.match(g.url, /^https:\/\//, g.id);
    assert.ok(g.connects && g.why, g.id);
  }
  for (const grp of groups) assert.ok(GEAR_IDEAS.some((g) => g.group === grp), `empty group ${grp}`);
  const picks = GEAR_IDEAS.filter((g) => g.pick).length;
  assert.ok(picks >= 3 && picks <= 5, `picks: ${picks}`);
  assert.equal(budgetOf({ price: [199, 250] }), 'under-200');
  assert.equal(budgetOf({ price: [200, 250] }), '200-400');
  assert.equal(budgetOf({ price: [599, 599] }), '400-plus');
});
