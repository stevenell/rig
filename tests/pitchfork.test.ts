import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PF_EXTRA,
  PF_FIRST_USER_SLOT,
  PF_LAST_SLOT,
  PF_RECIPES,
  PF_SLOTS,
  PF_USES,
  PITCH_FORK,
  filterPf,
  pfRecipe,
  pfSettingsHref,
  pfSummary,
} from '../src/data/pitchfork.ts';
import { PEDAL_PRESETS } from '../src/data/pedal-presets.ts';
import { BANKS } from '../src/data/mc8.ts';
import { GENRES } from '../src/data/genres.ts';
import { gearById } from '../src/data/gear.ts';

test('Pitch Fork+ slots are user slots 11–100, never factory 1–10, and unique', () => {
  const slots = PF_SLOTS.map((s) => s.slot);
  for (const n of slots) {
    assert.ok(Number.isInteger(n), `${n} is an integer`);
    assert.ok(n >= PF_FIRST_USER_SLOT && n <= PF_LAST_SLOT, `slot ${n} in 11–100`);
  }
  assert.equal(PF_FIRST_USER_SLOT, 11);
  assert.equal(new Set(slots).size, slots.length, 'no two recipes save into the same slot');
  const all = [...Object.values(PITCH_FORK), ...Object.values(PF_EXTRA)];
  assert.equal(new Set(all).size, all.length, 'PITCH_FORK and PF_EXTRA do not overlap');
  assert.deepEqual([...slots].sort((a, b) => a - b), [...all].sort((a, b) => a - b), 'every named slot has exactly one recipe');
});

test('Shared recipes point at a real recipe with the same slot; every saved recipe has full settings', () => {
  for (const r of PF_RECIPES) {
    if (r.shares) {
      const owner = pfRecipe(r.shares);
      assert.ok(owner, `${r.id} shares ${r.shares}`);
      assert.equal(owner.slot, r.slot);
      assert.ok(!owner.shares, 'no chains of sharing');
      assert.equal(r.setup, undefined, `${r.id}: a shared recipe has no own settings`);
    } else {
      assert.ok(r.setup, `${r.id} has settings`);
      for (const k of ['dry', 's1Level', 's2Level', 'shift1', 'shift2', 'user', 'xmod', 'latch'] as const) assert.ok(r.setup[k], `${r.id}.${k}`);
    }
  }
  const ids = PF_RECIPES.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length, 'unique ids');
  assert.ok(PF_RECIPES.length >= 12 && PF_RECIPES.length <= 20, `12–20 recipes (${PF_RECIPES.length})`);
});

test('MC8 plan slots 11–15 come from the recipes, so /genres and /mc8/build match the settings page', () => {
  const pf = PEDAL_PRESETS.filter((p) => p.gear === 'pitch-fork-plus');
  assert.deepEqual(pf.map((p) => p.n), [11, 12, 13, 14, 15]);
  for (const p of pf) {
    const r = PF_RECIPES.find((x) => x.slot === p.n && !x.shares)!;
    assert.equal(p.settings, pfSummary(r));
    assert.match(p.settings, /AUX ALL/, 'only MAIN is wired, so AUX must stay ALL');
  }
  for (const s of PF_SLOTS) assert.equal(s.core, (Object.values(PITCH_FORK) as number[]).includes(s.slot));
});

test('Manual-only controls: AUX stays ALL, no USER "OFF", tuning slots cannot be bent', () => {
  const USER = /^(AUXO|SHF1|SHF2|JUMP|HOLD|BLND|1XF2|1X2D|D1X2|1XS2)\b/;
  const FREQ = ['OFF', 'SHF1', 'SHF2', 'BOTH', '1XS2'];
  const GLIS = ['OFF', 'RISE', 'FALL', 'BOTH'];
  const VOL = ['OFF', 'SHF1', 'SHF2', 'BOTH', 'DRY', 'D+S1', 'D+S2', 'ALL', 'BLND', '1XF2', '1X2D', 'D1X2'];
  for (const r of PF_RECIPES.filter((x) => x.setup)) {
    const s = r.setup!;
    assert.match(s.user, USER, `${r.id} USER is a manual option`);
    assert.ok(FREQ.includes(s.exp.freq), `${r.id} FREQ ${s.exp.freq}`);
    assert.ok(GLIS.includes(s.exp.glis), `${r.id} GLIS ${s.exp.glis}`);
    assert.ok(VOL.includes(s.exp.vol), `${r.id} VOL ${s.exp.vol}`);
    assert.match(s.latch, /^(LATC|MOME)/);
    const jump = /^JUMP (\d+)/.exec(s.user);
    if (jump) assert.ok(PF_SLOTS.some((x) => x.slot === Number(jump[1])), `${r.id} jumps to a planned slot`);
    if (s.exp.glis !== 'OFF') assert.match(s.latch, /^MOME/, `${r.id}: GLIS only acts in momentary mode`);
  }
  for (const n of [PITCH_FORK.halfDown, PITCH_FORK.wholeDown]) {
    const s = PF_RECIPES.find((r) => r.slot === n && !r.shares)!.setup!;
    assert.deepEqual(s.exp, { freq: 'OFF', glis: 'OFF', vol: 'OFF' }, `slot ${n}: EX-P #2 cannot bend the tuning`);
    assert.match(s.dry, /^0/, `slot ${n}: dry off for virtual retuning`);
  }
  const bend = PF_RECIPES.find((r) => r.slot === PITCH_FORK.bend)!.setup!;
  assert.equal(bend.exp.freq, '1XS2', 'the bend uses the mode with a documented heel/toe direction');
});

test('Recipe MC8 references name real banks and buttons; genres, guitars and uses are valid', () => {
  const genreIds = new Set(GENRES.map((g) => g.id));
  for (const r of PF_RECIPES) {
    assert.ok(r.uses.length > 0 && r.uses.every((u) => PF_USES.includes(u)), `${r.id} uses`);
    for (const g of r.genres) assert.ok(genreIds.has(g), `${r.id}: genre ${g}`);
    for (const g of r.guitars) assert.ok(gearById(g), `${r.id}: gear ${g}`);
    assert.ok(r.mc8.length > 0, `${r.id} says where it lives on the MC8`);
    for (const m of r.mc8) {
      const b = BANKS.find((x) => x.n === m.bank);
      assert.ok(b, `${r.id}: bank ${m.bank}`);
      if (m.key) assert.ok(b.presets.some((p) => p.key === m.key), `${r.id}: bank ${m.bank} key ${m.key}`);
    }
  }
  for (const u of PF_USES) assert.ok(filterPf(u).length > 0, `filter ${u} is not empty`);
  assert.equal(filterPf(null).length, PF_RECIPES.length);
  assert.equal(pfSettingsHref('heavy', 'list'), '/gear/pitch-fork-plus/settings?use=heavy#list');
});

test('MC8 scenes that mention an optional Pitch Fork+ slot use the PF_EXTRA numbers', () => {
  const purpose = (n: number, key: string) => BANKS.find((b) => b.n === n)!.presets.find((p) => p.key === key)!.purpose;
  assert.match(purpose(31, 'M'), new RegExp(`Pitch Fork\\+ alternative .* preset ${PF_EXTRA.swedeAlt}\\b`));
  assert.match(purpose(31, 'N'), new RegExp(`Pitch Fork\\+ preset ${PF_EXTRA.thirds}\\b`));
  assert.match(purpose(34, 'B'), new RegExp(`Pitch Fork\\+ preset ${PF_EXTRA.doom4}\\b`));
  assert.doesNotMatch(purpose(36, 'M'), /Pitch Fork\+ preset/, 'the bass octave course moved to the POG3');
});

test('Pitch Fork+ keeps only what the POG3 cannot do: no octave-only or fifth recipe except a marked pre-drive alt', () => {
  const POG_INTERVAL = /^(-?[12]OC|[12]OCT|[+-]?P5)\b/;
  for (const r of PF_RECIPES.filter((x) => x.setup)) {
    const s = r.setup!;
    const audible = [s.shift1, ...(/silent/.test(s.shift2) ? [] : [s.shift2])];
    const static_ = s.exp.freq === 'OFF' && s.exp.glis === 'OFF' && /^LATC/.test(s.latch);
    if (static_ && audible.every((v) => POG_INTERVAL.test(v))) assert.ok(r.altOf, `${r.id}: an octave/fifth-only slot must be a marked alt of a POG3 recipe`);
  }
  for (const r of PF_RECIPES.filter((x) => x.altOf)) assert.ok(PF_SLOTS.some((x) => x.slot === r.slot && !x.core), `${r.id}: alts are optional slots`);
});
