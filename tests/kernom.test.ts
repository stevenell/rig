import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHANNEL_PLAN } from '../src/data/mc8.ts';
import { BUILD_TARGETS } from '../src/data/mc8-build.ts';
import { ELIPSE, MOHO, RIDGE } from '../src/data/pedal-presets.ts';
import { ELIPSE_FACTORY, KNOBS, OWN_TAG, PLAN_VERSIONS, clockValue, decideWrite, fileText, isOwn, parseKnobs, rigPresets } from '../src/data/kernom.ts';

const presets = rigPresets();
const byId = (id: string) => presets.find((p) => p.id === id)!;
const values = (id: string) => Object.fromEntries(Object.entries(byId(id).file.potentiometers).map(([k, v]) => [k, Number(v)]));

test('clock positions map onto 0–127 with noon at 64', () => {
  assert.equal(clockValue(7), 0);
  assert.equal(clockValue(12), 64);
  assert.equal(clockValue(5), 127);
  assert.equal(clockValue(9), 25);
  assert.equal(clockValue(3), 102);
  assert.throws(() => clockValue(6));
});

test('knob keys per pedal are the app’s, in CC order', () => {
  assert.deepEqual(KNOBS.ridge.map((k) => k.key), ['mid', 'mood', 'volume', 'postTone', 'preTone', 'drive']);
  assert.deepEqual(KNOBS.moho.map((k) => k.key), ['electricity', 'mood', 'volume', 'postTone', 'preTone', 'fuzz']);
  assert.deepEqual(KNOBS.elipse.map((k) => k.key), ['shape', 'mood', 'speed', 'depth', 'mix', 'swirl']);
  for (const p of presets) assert.deepEqual(Object.keys(p.file.potentiometers), KNOBS[p.pedal].map((k) => k.key), p.id);
});

test('every value is an integer string in 0–127', () => {
  for (const p of presets)
    for (const [k, v] of Object.entries(p.file.potentiometers)) {
      assert.equal(typeof v, 'string', `${p.id} ${k}`);
      assert.match(v, /^\d{1,3}$/);
      assert.ok(Number(v) >= 0 && Number(v) <= 127, `${p.id} ${k} = ${v}`);
    }
});

test('ranges and PRE/POST TONE in plan text', () => {
  const k = Object.fromEntries(parseKnobs('ridge', 'DRIVE 8–9 o\u2019clock, VOLUME noon–1, PRE/POST TONE noon, MID 2, MOOD at its least saturated end.').map((x) => [x.key, x.value]));
  assert.deepEqual(k, { mid: 89, mood: 0, volume: 70, postTone: 64, preTone: 64, drive: 19 });
  assert.throws(() => parseKnobs('ridge', 'MOOD somewhere nice'), /no rule/);
});

test('one file per non-factory Ridge/Moho slot in the plan, none for the Elipse', () => {
  const wanted = BUILD_TARGETS.filter((t) => (t.device === 'ridge' || t.device === 'moho') && t.status !== 'factory').map((t) => t.id);
  assert.deepEqual(presets.map((p) => p.id), wanted);
  assert.deepEqual(presets.filter((p) => p.kind === 'new').map((p) => p.id), [`ridge-${RIDGE.tight}`, `ridge-${RIDGE.grunge}`, `ridge-${RIDGE.punk}`, `moho-${MOHO.doom}`]);
  assert.deepEqual(presets.filter((p) => p.kind === 'plan-version').map((p) => p.id).sort(), Object.keys(PLAN_VERSIONS).sort());
  assert.ok(!presets.some((p) => p.pedal === 'elipse'));
  assert.deepEqual(ELIPSE_FACTORY.map((e) => e.pc), [ELIPSE.chorus, ELIPSE.vibe]);
});

test('info carries the slot and channel; plan versions say so', () => {
  const ch = Object.fromEntries(CHANNEL_PLAN.map((c) => [c.device, c.ch]));
  for (const p of presets) {
    assert.match(p.file.info, new RegExp(`MC8 slot: \\w+ PC ${p.pc} · ch ${ch[p.pedal]} · `), p.id);
    assert.ok(p.file.title.startsWith(`RIG ${p.pc} `), p.title);
    assert.equal(p.fileName, `${p.title}.json`);
    assert.ok(p.file.hashtags.includes('rig') && p.file.hashtags.includes(OWN_TAG) && p.file.hashtags.includes(`pc${p.pc}`));
    if (p.kind === 'plan-version') {
      assert.match(p.file.info, /PLAN VERSION/);
      assert.match(p.title, /\(plan\)$/);
    }
  }
  assert.ok(byId(`ridge-${RIDGE.tight}`).file.hashtags.includes('metal'));
  assert.ok(byId(`moho-${MOHO.doom}`).file.hashtags.includes('doom'));
});

test('target sounds read the way the plan says', () => {
  assert.deepEqual(values(`ridge-${RIDGE.tight}`), { mid: 76, mood: 0, volume: 96, postTone: 64, preTone: 83, drive: 19 });
  assert.deepEqual(values(`moho-${MOHO.doom}`), { electricity: 64, mood: 70, volume: 83, postTone: 45, preTone: 76, fuzz: 102 });
  assert.equal(values(`ridge-${RIDGE.punk}`).drive, 64);
});

test('positions count from 0 within each pedal folder', () => {
  for (const pedal of ['ridge', 'moho'] as const)
    assert.deepEqual(presets.filter((p) => p.pedal === pedal).map((p) => p.file.position), presets.filter((p) => p.pedal === pedal).map((_, i) => i));
});

test('files are laid out like the app’s (CRLF, no trailing newline) and parse back', () => {
  const t = fileText(presets[0].file);
  assert.ok(t.includes('\r\n') && !t.endsWith('\n'));
  assert.deepEqual(JSON.parse(t), presets[0].file);
  assert.ok(isOwn(t));
});

test('the exporter never overwrites a file that is not its own', () => {
  const ours = fileText(presets[0].file);
  const mine = JSON.stringify({ title: 'Greenday test', hashtags: [], potentiometers: {} });
  const edited = ours.replace('"favorite": false', '"favorite": true');
  assert.equal(decideWrite(null, ours, { force: false }), 'create');
  assert.equal(decideWrite(mine, ours, { force: true }), 'skip-foreign');
  assert.equal(decideWrite('not json', ours, { force: true }), 'skip-foreign');
  assert.equal(decideWrite(ours.replace(/\r\n/g, '\n'), ours, { force: false }), 'unchanged');
  assert.equal(decideWrite(edited, ours, { force: false }), 'skip-changed');
  assert.equal(decideWrite(edited, ours, { force: true }), 'update');
});
