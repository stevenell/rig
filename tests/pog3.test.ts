import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POG3, POG3_NEW, POG3_RECIPES, PITCH_RULE, pog3Load, pog3NoteRef, pog3Summary } from '../src/data/pog3.ts';
import { PF_RECIPES, PF_USES } from '../src/data/pitchfork.ts';
import { PEDAL_PRESETS } from '../src/data/pedal-presets.ts';
import { BANKS } from '../src/data/mc8.ts';
import { LIMITS, PRO_LIMITS } from '../src/lib/mc8-export.ts';
import { BUILD_TARGETS } from '../src/data/mc8-build.ts';
import { GENRES } from '../src/data/genres.ts';
import { gearById } from '../src/data/gear.ts';

const preset = (bank: number | string, key: string) => BANKS.find((b) => b.n === bank)?.presets.find((p) => p.key === key);
const loads = (bank: number | string, key: string) =>
  (preset(bank, key)?.msgs ?? []).filter((m) => m.device === 'pog3' && m.type === 'CC' && m.n === 81).map((m) => Number(m.v) + 1);

test('POG3 preset numbers are unique, outside the factory 2–10 range, and the new ones do not collide with 1 or 90–93', () => {
  const all = Object.values(POG3) as number[];
  assert.equal(new Set(all).size, all.length);
  for (const n of all) assert.ok(n === 1 || (n >= 11 && n <= 100), `preset ${n}`);
  assert.deepEqual(POG3_NEW, [94, 95, 96, 97, 98]);
  for (const n of POG3_NEW) assert.ok(![1, 90, 91, 92, 93].includes(n));
  assert.equal(pog3Load(94), 93, 'CC81 value = preset − 1');
  assert.equal(pog3NoteRef(94), 'pog3:94');
});

test('Every recipe is either a new preset with full settings or a reuse of an existing one', () => {
  const ids = POG3_RECIPES.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const r of POG3_RECIPES) {
    if (r.setup) {
      assert.ok(POG3_NEW.includes(r.preset), `${r.id}: only new presets carry settings`);
      for (const v of [r.setup.dry, r.setup.sub2, r.setup.sub1, r.setup.fifth, r.setup.up1, r.setup.up2, r.setup.attack, r.setup.filter, r.setup.detune])
        assert.ok(v >= 0 && v <= 100, `${r.id}: levels are % of travel`);
    } else {
      assert.ok(!POG3_NEW.includes(r.preset), `${r.id}: reuses an existing preset`);
    }
  }
  for (const n of POG3_NEW) assert.equal(POG3_RECIPES.filter((r) => r.preset === n && r.setup).length, 1, `one recipe defines ${n}`);
});

test('Each recipe names real MC8 buttons, and those buttons really load its preset with CC81', () => {
  const genreIds = new Set(GENRES.map((g) => g.id));
  for (const r of POG3_RECIPES) {
    assert.ok(r.uses.length && r.uses.every((u) => PF_USES.includes(u)), `${r.id} uses`);
    for (const g of r.genres) assert.ok(genreIds.has(g), `${r.id}: genre ${g}`);
    for (const g of r.guitars) assert.ok(gearById(g), `${r.id}: gear ${g}`);
    assert.ok(r.mc8.length > 0);
    for (const m of r.mc8) {
      const p = preset(m.bank, m.key);
      assert.ok(p, `${r.id}: bank ${m.bank} ${m.key}`);
      assert.ok(p.name.length <= LIMITS.shortName, `${p.name} fits`);
      const max = Number(m.bank) > 30 ? PRO_LIMITS.msgs : LIMITS.msgs;
      assert.ok(p.msgs.length <= max, `${m.bank} ${m.key} fits in ${max} messages`);
      const n = Number(/\bloads (\d+)/.exec(m.note)?.[1] ?? r.preset);
      assert.ok(n === r.preset || n === POG3.fakeBass, `${r.id}: ${m.bank} ${m.key} note names a preset of this recipe`);
      assert.ok(loads(m.bank, m.key).includes(n), `${m.bank} ${m.key} sends CC81 = ${pog3Load(n)}`);
    }
  }
});

test('Reused presets with overrides: the toggle sends the levels the recipe says, and bypasses on the second press', () => {
  const swe = preset(31, 'O')!;
  assert.equal(swe.toggle, true);
  assert.ok(swe.msgs.some((m) => m.device === 'pog3' && m.n === 113 && m.v === 40));
  const bass = preset(36, 'N')!;
  for (const t of [swe, bass]) assert.ok(t.msgs.some((m) => m.device === 'pog3' && m.n === 79 && m.v === 0), `${t.name} bypasses the POG3 when toggled off`);
  assert.equal(bass.toggle, true);
  assert.ok(bass.msgs.some((m) => m.device === 'pog3' && m.n === 115 && m.v === 45));
  for (const cc of [112, 113, 114, 116]) assert.ok(bass.msgs.some((m) => m.device === 'pog3' && m.n === cc && m.v === 0), `CC${cc} off`);
});

test('New presets are on the build checklist and in the preset table with the recipe settings', () => {
  for (const n of POG3_NEW) {
    assert.ok(BUILD_TARGETS.some((t) => t.id === `pog3-${n}`), `build button for POG3 ${n}`);
    const row = PEDAL_PRESETS.find((p) => p.gear === 'pog3' && p.n === n)!;
    assert.ok(row, `PEDAL_PRESETS row ${n}`);
    assert.equal(row.status, 'new');
    assert.equal(row.settings, pog3Summary(POG3_RECIPES.find((r) => r.preset === n && r.setup)!));
  }
});

test('No MC8 scene asks for a Pitch Fork+ octave or fifth by hand any more', () => {
  for (const b of BANKS) for (const p of b.presets) assert.doesNotMatch(p.purpose, /Pitch Fork\+[^.]*(octave-up course|fifth up)/, `${b.n} ${p.key}`);
  const alts = PF_RECIPES.filter((r) => r.altOf);
  for (const r of alts) assert.ok(POG3_RECIPES.some((x) => x.id === r.altOf), `${r.id} is the alt of a POG3 recipe`);
  assert.equal(PITCH_RULE.length, 3);
});
