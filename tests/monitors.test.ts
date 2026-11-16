import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GEAR, gearById } from '../src/data/gear.ts';
import { AUDIO_LANES, SHOPPING, STEREO_NOTES } from '../src/data/chain.ts';
import { MONITOR_FEED, MONITOR_FEED_GEAR, MONITOR_RUNS } from '../src/data/monitors.ts';
import { loadFor } from '../src/data/power.ts';
import { SETUP_STEPS, STILL_TO_VERIFY, type SetupItem } from '../src/data/setup.ts';

const manifest = JSON.parse(readFileSync(new URL('../docs/manuals/manifest.json', import.meta.url), 'utf8'));
const box = gearById('cleanbox')!;
const kali = gearById('kali-lp8')!;
const all = (g: typeof box) => [g.role, g.io, g.power, ...(g.settings ?? []), ...(g.gotchas ?? []), ...(g.unverified ?? [])].join('\n');

test('CleanBox gear entry carries the ART manual facts: RCA + 3.5 mm in, male XLR out, +21 dB, 7.5–12 V AC/DC under 150 mA', () => {
  assert.equal(box.maker, 'ART');
  assert.equal(box.status, 'owned');
  assert.match(box.name, /model to confirm/);
  assert.match(box.io!, /UNBALANCED INPUT 1 and 2 on RCA jacks, plus one 3\.5 mm \(1\/8"\) stereo mini jack wired in parallel/);
  assert.match(box.io!, /BALANCED OUTPUT 1 and 2 on male XLR/);
  assert.match(box.io!, /BALANCED IN 1 and 2 on female XLR/);
  assert.match(box.io!, /No 1\/4" jacks/);
  assert.match(box.power!, /7\.5–12 V, AC or DC, under 150 mA/);
  assert.match(box.power!, /strip A AC 4/);
  const s = box.settings!.join('\n');
  for (const f of ['maximum gain +21 dB unbalanced → balanced', '−6 dB balanced → unbalanced', 'Maximum input +21 dBu', '+21 dBu balanced, +15 dBu unbalanced', '100 kΩ unbalanced, 20 kΩ balanced', '117 W × 109 D × 47 H mm']) assert.ok(s.includes(f), f);
  assert.match(box.manual!.url, /^https:\/\/artproaudio\.com\/.*CleanBoxPro_Manual.*\.pdf$/);
  assert.ok(box.sources!.some((x) => /artproaudio\.com\/di-boxes\/product/.test(x.url)));
  const load = loadFor('cleanbox')!;
  assert.equal(load.mA, 150);
  assert.match(load.volts, /7\.5–12 V, AC or DC/);
  assert.match(load.polarity, /not stated/);
});

test('what the ART documents do not say stays flagged', () => {
  const u = box.unverified!.join('\n');
  assert.match(u, /CleanBox II/, 'the other ART "clean box" is named so the model can be checked');
  assert.match(u, /polarity/);
  assert.match(u, /plug size/);
  assert.match(u, /product page spec table/);
  assert.match(u, /No scale, no minimum/);
  assert.match(box.gotchas!.join('\n'), /not a transformer or isolator \(ART\) and has no ground-lift switch/);
  const entries = manifest.entries.filter((e: { device: string }) => e.device === 'cleanbox');
  assert.ok(entries.some((e: { kind: string; sourceUrl?: string }) => e.kind === 'url' && e.sourceUrl === box.manual!.url), 'the manual is in the manuals library');
  assert.ok(entries.some((e: { kind: string; title: string }) => e.kind === 'missing' && /adapter/.test(e.title)));
});

test('signal path: RC-505 MAIN → TS-to-RCA → CleanBox → XLR → Kali XLR inputs, nothing in TRS, DIP 8 down', () => {
  const [inLeg, outLeg, speaker] = MONITOR_FEED.hookup;
  assert.match(inLeg, /RC-505 MAIN L\/MONO → CleanBox UNBALANCED INPUT 1, and MAIN R → UNBALANCED INPUT 2: two short 1\/4" TS → RCA cables/);
  assert.match(inLeg, /RCA jacks \(ART manual\)/);
  assert.match(outLeg, /BALANCED OUTPUT 1 → left Kali XLR input, BALANCED OUTPUT 2 → right Kali XLR input/);
  assert.match(outLeg, /50 ft cables assumed, for runs of about 40 ft \(left\) and 35 ft \(right\)/);
  assert.match(speaker, /nothing in the TRS input/);
  assert.match(speaker, /DIP switch 8 stays down/);
  assert.deepEqual([MONITOR_RUNS.leftFt, MONITOR_RUNS.rightFt, MONITOR_RUNS.cableFt], [40, 35, 50]);
  const cables = kali.settings!.find((x) => x.startsWith('Cables:'))!;
  assert.match(cables, /TS → RCA cables → ART CleanBox UNBALANCED INPUT 1 and 2 → BALANCED OUTPUT 1 and 2 → two XLR cables/);
  assert.match(cables, /Nothing in the TRS inputs\. Leave DIP 8 down/);
  assert.match(kali.io!, /Never XLR and TRS on one speaker at once/);
  const lane = AUDIO_LANES.find((l) => l.title === 'Room monitors')!;
  assert.deepEqual(lane.nodes.map((n) => n.gear), ['rc505', 'cleanbox', 'kali-lp8']);
  assert.match(lane.nodes[1].link!, /TS → RCA/);
  assert.match(lane.nodes[2].link!, /XLR \(50 ft assumed\)/);
  assert.match(gearById('rc505')!.settings!.find((x) => x.startsWith('Outputs:'))!, /CleanBox/);
  assert.match(STEREO_NOTES.join('\n'), /RC-505 MAIN L\/R → ART CleanBox → balanced XLR → the Kali LP-8 pair/);
});

test('level setting: Kali knobs at the 0 dB detent, CleanBox up from fully down, RC-505 OUTPUT LEVEL is the volume', () => {
  const l = MONITOR_FEED.level;
  assert.equal(l.length, 7);
  assert.match(l[0], /CleanBox BALANCED OUTPUT LEVEL fully down, RC-505 OUTPUT LEVEL down/);
  assert.match(l[1], /0 dB centre detent/);
  assert.match(l[2], /then the CleanBox .* then the Kalis/);
  assert.match(l[3], /RC-505 OUTPUT LEVEL up to the position you normally play at/);
  assert.match(l[4], /bring the CleanBox BALANCED OUTPUT LEVEL up slowly/);
  assert.match(l[5], /clipping/);
  assert.match(l[6], /RC-505 OUTPUT LEVEL is the room volume/);
  assert.match(MONITOR_FEED.levelNote, /replaces the old advice/);
  assert.match(MONITOR_FEED.levelNote, /about 14 dB under/);
  assert.match(MONITOR_FEED.levelNote, /up to \+21 dB, ART/);
});

test('the old cabling advice is gone: no TS into the Kali TRS inputs, no 3 m plan, no RCA-switch workaround', () => {
  const site = [all(kali), all(box), all(gearById('rc505')!), ...SHOPPING.map((s) => `${s.item} ${s.why}`), ...AUDIO_LANES.flatMap((l) => l.nodes.map((n) => `${n.label} ${n.sub ?? ''} ${n.link ?? ''}`))].join('\n');
  assert.doesNotMatch(site, /TS cables are the right fit|gains nothing/);
  assert.doesNotMatch(site, /TS–TS cables \(about 3 m|TS–TS \(about 3 m\)|keep the runs to about 3 m/);
  assert.doesNotMatch(site, /left speaker TRS input|Kali LP-8 TRS input|Kali allows TS into the TRS jack/);
  assert.doesNotMatch(site, /raise both knobs toward \+6|with DIP 8 up \(the RCA input/);
  assert.doesNotMatch(site, /strip A AC 4, right on strip B AC 3/);
  // The general fact stays.
  assert.match(all(gearById('rc505')!), /MAIN, SUB and PHONES are unbalanced 1\/4"/);
  assert.match(kali.gotchas!.join('\n'), /RC-505mkII outputs are unbalanced/);
});

test('hum: balanced run lets a Kali use another outlet; the fix is never a lifted mains ground', () => {
  const h = MONITOR_FEED.hum.join('\n');
  assert.match(h, /far speaker can be on another outlet: the long runs are balanced/);
  assert.match(h, /one-outlet rule still holds for everything else/);
  assert.match(h, /grounded 3-pin outlet/);
  assert.match(h, /no ground-lift switch .* not a transformer or isolator/);
  const steps = MONITOR_FEED.humSteps;
  assert.match(steps[steps.length - 1], /^Never lift a mains ground/);
  assert.ok(!steps.slice(0, -1).some((s) => /3-pin to 2-pin|cut (the )?ground pin/.test(s)), 'no step suggests defeating a mains ground');
  assert.match(steps.join('\n'), /isolation transformer/);
  assert.match(MONITOR_FEED.humBasis, /general audio practice, not from a manual/);
  for (const g of [kali, box]) assert.match(g.gotchas!.join('\n'), /Never lift a mains ground/);
});

test('cable routing: away from mains, right-angle crossings, loose coils, slack for the sit/stand desk', () => {
  const r = MONITOR_FEED.routing.join('\n');
  assert.match(r, /away from mains cords/);
  assert.match(r, /cross it at a right angle/);
  assert.match(r, /about 10–15 ft per cable if they are 50 ft\): coil it loosely/);
  assert.match(r, /away from adapters/);
  assert.match(r, /50 cm of slack at the desk/);
});

test('Kali placement and outlets are marked to confirm, not invented; boundary EQ stays general', () => {
  const s = kali.settings!.join('\n');
  assert.match(s, /moved off the synth desk\u2019s rear corners to positions around the room/);
  assert.match(s, /Boundary EQ \(DIP 1–3\)/);
  assert.match(s, /Placement: tweeters at ear height/);
  assert.doesNotMatch(s, /on stands just clear of the synth desk|1\.3–1\.4 m apart|Close to the wall: boundary EQ up, down, down/);
  assert.match(kali.power!, /which outlets: to confirm/);
  const u = kali.unverified!.join('\n');
  for (const re of [/Placement since the move/, /Outlets: which wall outlet/, /XLR cables: 50 ft assumed/]) assert.match(u, re);
  const c = MONITOR_FEED.toConfirm.join('\n');
  for (const re of [/Exact CleanBox model/, /XLR cables: the length of each \(50 ft assumed/, /Where each Kali now stands/, /Which wall outlet each Kali uses/, /CleanBox adapter/]) assert.match(c, re);
  assert.ok(STILL_TO_VERIFY.some((v) => /Kali monitors on the CleanBox/.test(v)));
});

test('purchases: CleanBox and XLRs marked bought, short TS → RCA leads to get, the 3 m Kali TS item is gone', () => {
  const find = (re: RegExp) => SHOPPING.filter((s) => re.test(s.item));
  const [cb] = find(/CLEANBox Pro/);
  assert.ok(cb.have && /bought/.test(cb.item) && /model to confirm/.test(cb.item));
  const [xlr] = find(/^XLR microphone cables \(bought/);
  assert.equal(xlr.qty, 2);
  assert.ok(xlr.have);
  assert.match(xlr.item, /50 ft assumed, lengths to confirm/);
  const [rca] = find(/1\/4" TS \(M\) → RCA \(M\) cables, short/);
  assert.equal(rca.qty, 2);
  assert.ok(!rca.have);
  assert.match(rca.why, /RC-505 MAIN L\/MONO \+ R → CleanBox UNBALANCED INPUT 1 \+ 2/);
  assert.ok(!SHOPPING.some((s) => /measure RC-505 to each speaker/.test(s.item)));
  // Untouched neighbours.
  assert.ok(SHOPPING.some((s) => /XLR cables \(long enough to follow the mic stand\)/.test(s.item)));
  assert.ok(SHOPPING.some((s) => /1\/4" TS cables, about 3 m \(measure kit to rack\)/.test(s.item)));
});

test('the section renders on both gear pages and /setup has the step', () => {
  assert.deepEqual(MONITOR_FEED_GEAR, ['cleanbox', 'kali-lp8']);
  for (const id of MONITOR_FEED_GEAR) assert.ok(gearById(id), id);
  const page = readFileSync(new URL('../src/pages/gear/[id].astro', import.meta.url), 'utf8');
  for (const a of ['monitor-feed', 'monitor-level', 'monitor-hum', 'monitor-routing']) assert.ok(page.includes(`id="${a}"`), a);
  const step = SETUP_STEPS.find((s) => s.id === 'kali-cleanbox')!;
  assert.deepEqual(step.gear, ['rc505', 'cleanbox', 'kali-lp8']);
  const texts = (items: SetupItem[]) => items.flatMap((i) => (typeof i === 'string' ? [i] : [i.title, ...i.items]));
  const t = texts(step.items);
  for (const line of [...MONITOR_FEED.hookup, ...MONITOR_FEED.level, ...MONITOR_FEED.routing]) assert.ok(t.includes(line));
  const cats = GEAR.filter((g) => g.category === 'monitoring').sort((a, b) => (a.chainOrder ?? 99) - (b.chainOrder ?? 99)).map((g) => g.id);
  assert.ok(cats.indexOf('cleanbox') < cats.indexOf('kali-lp8'), 'the CleanBox lists before the Kalis');
});
