import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gearById } from '../src/data/gear.ts';
import { chOf } from '../src/data/mc8.ts';
import {
  NS_GLOBALS,
  NS_GLOBALS_STEPS,
  NS_LEARN_KEY,
  NS_MENU_BUTTONS,
  NS_MENU_FOOTSWITCHES,
  NS_RESET,
  NS_RESET_SCOPE,
  NS_VERIFY,
} from '../src/data/nightsky.ts';
import { SETUP_SECTIONS, SETUP_STEPS, type SetupItem } from '../src/data/setup.ts';
import { checkButtons } from './learn-links.ts';

const texts = (items: SetupItem[]) => items.flatMap((i) => (typeof i === 'string' ? [i] : [i.title, ...i.items]));

test('power-up menu targets match the manual and the rig (Rev F pp. 15, 29–31)', () => {
  assert.deepEqual(
    NS_MENU_BUTTONS.map((b) => b.led),
    ['red', 'green', null, 'red', 'red', 'red', null, null],
    'PRESET 1 Buffered, 2 Persist, 4 Send CC off, 5 Send PC off, 6 5-pin Through; 3/7/8 unused',
  );
  assert.deepEqual(
    Object.fromEntries(NS_MENU_FOOTSWITCHES.map((f) => [f.label, f.led])),
    { ON: 'blue', FAVORITE: 'red', INFINITE: 'green' },
  );
  const knob = (id: string) => NS_GLOBALS.find((g) => g.id === id)!.control;
  assert.equal(knob('midi-channel'), 'Turn SPEED');
  assert.equal(knob('trs-out'), 'Turn LENGTH');
  assert.equal(knob('exp-mode'), 'Turn REVERB');
});

test('each global offers its target, and exactly one factory default', () => {
  assert.equal(new Set(NS_GLOBALS.map((g) => g.id)).size, NS_GLOBALS.length);
  for (const g of NS_GLOBALS) {
    assert.ok(g.options.some((o) => o.led === g.target), `${g.id}: target ${g.target} is not an option`);
    assert.equal(g.options.filter((o) => o.factory).length, 1, `${g.id}: one factory default`);
    assert.equal(new Set(g.options.map((o) => o.led)).size, g.options.length, `${g.id}: colours are distinct`);
  }
  const factory = (id: string) => NS_GLOBALS.find((g) => g.id === id)!.options.find((o) => o.factory)!.led;
  // Manual p. 41 power-up defaults.
  assert.deepEqual(['bypass', 'persist', 'send-cc', 'send-pc', 'din-thru', 'midi-channel', 'exp-mode'].map(factory), ['green', 'red', 'red', 'red', 'green', 'green', 'green']);
});

test('the menu steps set SPEED last, after every PRESET button and the other knobs, and learn from bank 30 G', () => {
  const at = (re: RegExp) => NS_GLOBALS_STEPS.findIndex((s) => re.test(s));
  const speed = at(/turn SPEED until the ON LED is blue/);
  assert.ok(speed > 0);
  for (const re of [/PRESET 2 until green/, /PRESET 4, 5 and 6/, /LENGTH until the FAVORITE LED is red/, /REVERB until the INFINITE LED is green/]) {
    assert.ok(at(re) >= 0 && at(re) < speed, String(re));
  }
  assert.ok(at(/MC8 on bank 30/) === 0, 'MC8 parked on bank 30 before the menu opens');
  assert.equal(NS_LEARN_KEY, 'bank 30, page 1, switch G (NS CH6)');
  assert.ok(NS_GLOBALS_STEPS[speed].includes(`PC 0 on ch ${chOf('nightsky')}`));
});

test('/setup uses the same steps, with the optional reset before the channel step', () => {
  const midi = SETUP_SECTIONS[0].steps.map((s) => s.id);
  assert.ok(midi.indexOf('nightsky-used') >= 0 && midi.indexOf('nightsky-used') === midi.indexOf('nightsky-midi') - 1);
  const ns = SETUP_STEPS.find((s) => s.id === 'nightsky-midi')!;
  for (const s of NS_GLOBALS_STEPS) assert.ok(texts(ns.items).includes(s));
  assert.equal(ns.table!.rows.length, NS_GLOBALS.length);
  assert.ok(ns.links!.some((l) => l.href === '/gear/nightsky#used-pedal'));
  const used = texts(SETUP_STEPS.find((s) => s.id === 'nightsky-used')!.items);
  for (const s of NS_RESET) assert.ok(used.includes(s));
  assert.match(SETUP_STEPS.find((s) => s.id === 'nightsky-used')!.title, /optional/);
  assert.ok(SETUP_STEPS.find((s) => s.id === 'test-nightsky'));
  // The old step said "leave PRESET 4/5 off": those buttons are lit red, not unlit.
  assert.doesNotMatch(texts(ns.items).join(' '), /Leave PRESET 4/);
  assert.match(texts(ns.items).join(' '), /PRESET 4, 5 and 6 until each is red/);
});

test('factory reset: presets come back as factory, not wiped; the gear page says the same', () => {
  assert.match(NS_RESET_SCOPE.join(' '), /LOOK UP, NEW MOON, PULSAR, SOLAR WIND and RINGS OF SATURN/);
  const reset = gearById('nightsky')!.quick!.reset!.join(' ');
  assert.doesNotMatch(reset, /wiped/);
  assert.match(reset, /factory ones/);
  assert.match(NS_RESET.join(' '), /four sweeps/);
});

test('verification names real MC8 buttons', () => {
  const all = NS_VERIFY.join(' ');
  for (const k of [
    'bank 30, page 1, switch G (NS CH6)',
    'bank 1, page 1, switch C (LEAD)',
    'bank 1, page 2, switch F (NSKY)',
    'bank 1, page 1, switch F (AMBIENT)',
    'bank 2, page 1, switch A (TRK1)',
    'bank 30, page 1, switch C (CLK 90)',
    'bank 3, page 1, switch H (SEQ)',
  ])
    assert.ok(all.includes(k), k);
  assert.ok(checkButtons(all, 'NS_VERIFY') >= 7);
});
