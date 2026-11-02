import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GEAR, gearById } from '../src/data/gear.ts';
import { CHANNEL_PLAN, SYNTH_CHANNELS, chOf } from '../src/data/mc8.ts';
import { EXPORT_BANKS } from '../src/lib/mc8-export.ts';
import { RECIPES } from '../src/data/synth.ts';
import { BASS_HOWTOS, BASS_RECIPES, BEATS, DRUM_HOWTOS, DRUM_SOUNDS, SETUP_LANES } from '../src/data/volca.ts';
import { BEAT_GENRES, SINGLE_CHANNEL_CC, WAVEGUIDE_CC, bassOctaveCc, bassOctaveForCc, bassRecipeProblems, bassRecipeToNotes, beatProblems, drumSoundProblems, drumSoundToNotes, rowPresses } from '../src/lib/volca.ts';
import { instrumentFromRef, patchRef, roleFromRef } from '../src/lib/synth.ts';

test('MIDI channels: one device per planned channel, Volcas on 11/12/13, nothing on 16', () => {
  const plan = CHANNEL_PLAN.map((c) => c.ch);
  assert.equal(new Set(plan).size, plan.length, 'CHANNEL_PLAN channels are unique');
  // The KeyStep's planned channel is its output channel: it sends on 11 to the Volca Keys.
  const planned = GEAR.filter((g) => g.midi?.plannedChannel != null && g.id !== 'keystep37').map((g) => g.midi!.plannedChannel!);
  assert.equal(new Set(planned).size, planned.length, 'gear plannedChannel values are unique');
  assert.equal(chOf('keystep37'), chOf('volca-keys'));
  for (const c of [...plan, ...planned]) assert.ok(c >= 1 && c <= 15, `channel ${c}`);
  assert.deepEqual(
    ['volca-keys', 'volca-bass', 'volca-drum'].map((d) => chOf(d)),
    [...SYNTH_CHANNELS],
  );
  for (const row of CHANNEL_PLAN) assert.equal(chOf(row.device), row.ch, `${row.device} plan matches its gear entry`);
  assert.equal(chOf('midi-thru5'), undefined, 'the Thru5 has no channel');
});

test('no MC8 message, bank-enter message or expression target goes to a Volca channel', () => {
  for (const b of EXPORT_BANKS) {
    const msgs = [...(b.plan.onEnter ?? []), ...b.plan.presets.flatMap((p) => p.msgs)];
    for (const m of msgs) {
      if (!m.device) continue;
      const ch = chOf(m.device);
      assert.ok(!(SYNTH_CHANNELS as readonly number[]).includes(ch ?? 0), `${b.name}: ${m.type} ${m.n ?? ''} to ${m.device} on ch ${ch}`);
    }
    for (const e of b.plan.exp ?? []) {
      for (const t of e.targets) assert.ok(!(SYNTH_CHANNELS as readonly number[]).includes(chOf(t.device) ?? 0), `${b.name} exp → ${t.device}`);
    }
  }
});

const ccNumbers = (cc: number | string): number[] => {
  if (typeof cc === 'number') return [cc];
  if (!/^\d+(\s*[/–-]\s*\d+)*$/.test(cc.trim())) return [];
  const parts = cc.split(/\s*\/\s*/);
  return parts.flatMap((p) => {
    const r = p.split(/\s*[–-]\s*/).map(Number);
    return r.length === 2 ? Array.from({ length: r[1] - r[0] + 1 }, (_, i) => r[0] + i) : r;
  });
};

test('gear CC lists: valid numbers 0–127, no duplicates per list', () => {
  for (const g of GEAR) {
    for (const [name, list] of [['ccs', g.midi?.ccs], ['altCcs', g.midi?.altCcs?.ccs]] as const) {
      if (!list) continue;
      const seen = new Set<number>();
      for (const c of list) {
        for (const n of ccNumbers(c.cc)) {
          assert.ok(Number.isInteger(n) && n >= 0 && n <= 127, `${g.id} ${name}: CC ${c.cc}`);
          assert.ok(!seen.has(n), `${g.id} ${name}: CC ${n} listed twice`);
          seen.add(n);
        }
      }
    }
  }
});

test('Volca Drum single-channel CC map: 0–127, no CC used twice', () => {
  const all = [...Object.values(SINGLE_CHANNEL_CC).flatMap((p) => Object.values(p)), ...Object.values(WAVEGUIDE_CC)];
  for (const n of all) assert.ok(n >= 0 && n <= 127, String(n));
  assert.equal(new Set(all).size, all.length);
});

test('Volca Bass octave CC round-trips', () => {
  for (const o of [1, 2, 3, 4, 5, 6] as const) assert.equal(bassOctaveForCc(bassOctaveCc(o)), o);
});

test('Volca Bass recipes are valid', () => {
  assert.ok(BASS_RECIPES.length >= 7);
  for (const r of BASS_RECIPES) {
    assert.deepEqual(bassRecipeProblems(r), [], r.id);
    assert.match(bassRecipeToNotes(r), /^Volca Bass/);
  }
  for (const role of ['bass', 'lead', 'pad', 'fx']) assert.ok(BASS_RECIPES.some((r) => (r.roles as string[]).includes(role)), role);
});

test('Volca Drum sounds and beat grids are valid', () => {
  for (const s of DRUM_SOUNDS) {
    assert.deepEqual(drumSoundProblems(s), [], s.id);
    assert.match(drumSoundToNotes(s), new RegExp(`part ${s.part}`));
  }
  for (const role of ['kick', 'snare', 'hats', 'perc']) assert.ok(DRUM_SOUNDS.some((s) => (s.roles as string[]).includes(role)), role);
  for (const b of BEATS) {
    assert.deepEqual(beatProblems(b), [], b.id);
    for (const r of b.rows) assert.ok(rowPresses(r).on.length > 0);
  }
  for (const g of BEAT_GENRES) assert.ok(BEATS.some((b) => b.genre === g), `beat for ${g}`);
});

test('recipe and how-to ids are unique across the synth pages', () => {
  const ids = [...RECIPES, ...BASS_RECIPES, ...DRUM_SOUNDS, ...BEATS, ...BASS_HOWTOS, ...DRUM_HOWTOS].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('setup diagram links real gear', () => {
  for (const lane of SETUP_LANES) for (const n of lane.nodes) if (n.gear) assert.ok(gearById(n.gear), n.gear);
});

test('patch refs carry the instrument; Volca Keys refs stay as before', () => {
  assert.equal(patchRef('pad'), 'synth-patch:pad');
  assert.equal(patchRef('pad', 'volca-keys'), 'synth-patch:pad');
  assert.equal(patchRef('kick', 'volca-drum'), 'synth-patch:volca-drum:kick');
  assert.equal(patchRef('bass', 'nope'), 'synth-patch:bass');
  assert.equal(patchRef('../x', 'volca-bass'), 'synth-patch:volca-bass:other');
  assert.equal(roleFromRef('synth-patch:volca-drum:kick'), 'kick');
  assert.equal(instrumentFromRef('synth-patch:volca-drum:kick'), 'volca-drum');
  assert.equal(instrumentFromRef('synth-patch:pad'), 'volca-keys');
  assert.equal(instrumentFromRef('gear:volca-bass'), null);
});
