import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GEAR, gearById } from '../src/data/gear.ts';
import { AUDIO_LANES, SHOPPING, STEREO_NOTES } from '../src/data/chain.ts';
import { MONITOR_FEED, MONITOR_FEED_GEAR, MONITOR_ROOM, MONITOR_ROOM_FACTS, MONITOR_RUNS } from '../src/data/monitors.ts';
import { loadFor } from '../src/data/power.ts';
import { SETUP_STEPS, STILL_TO_VERIFY, type SetupItem } from '../src/data/setup.ts';

const manifest = JSON.parse(readFileSync(new URL('../docs/manuals/manifest.json', import.meta.url), 'utf8'));
const box = gearById('cleanbox')!;
const mix5 = gearById('mackie-mix5')!;
const port = gearById('sonos-port')!;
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
  assert.match(box.power!, /strip B AC 4/);
  const s = box.settings!.join('\n');
  for (const f of ['maximum gain +21 dB unbalanced → balanced', '−6 dB balanced → unbalanced', 'Maximum input +21 dBu', '+21 dBu balanced, +15 dBu unbalanced', '100 kΩ unbalanced, 20 kΩ balanced', '117 W × 109 D × 47 H mm']) assert.ok(s.includes(f), f);
  assert.match(box.manual!.url, /^https:\/\/artproaudio\.com\/.*CleanBoxPro_Manual.*\.pdf$/);
  assert.ok(box.sources!.some((x) => /artproaudio\.com\/di-boxes\/product/.test(x.url)));
  const load = loadFor('cleanbox')!;
  assert.equal(load.mA, 150);
  assert.match(load.volts, /7\.5–12 V, AC or DC/);
  assert.match(load.polarity, /not stated/);
});

test('Mackie Mix5 & Sonos Port gear entries carry manual-verified specs, phantom warning, and TAPE button rules', () => {
  assert.equal(mix5.maker, 'Mackie');
  assert.equal(mix5.status, 'owned');
  assert.match(mix5.io!, /CH 1: female XLR mic in \(\+15 V phantom always on\)/);
  assert.match(mix5.io!, /CH 2\/3 & CH 4\/5: balanced\/unbalanced stereo 1\/4" TRS\/TS line inputs/);
  assert.match(mix5.io!, /TAPE: unbalanced stereo RCA IN and OUT/);
  assert.match(mix5.io!, /MAIN OUT L\/R: balanced\/unbalanced 1\/4" TRS\/TS/);
  assert.match(mix5.power!, /18 V AC ~ 600 mA/);
  assert.match(mix5.gotchas!.join('\n'), /never plug the CleanBox XLRs.*into CH 1 MIC/);
  assert.match(mix5.gotchas!.join('\n'), /TO CR\/PHONES/);
  assert.match(mix5.manual!.url, /^https:\/\/mackie\.com\/.*Mix5_8_12FX_OM\.pdf$/);
  const mEntries = manifest.entries.filter((e: { device: string }) => e.device === 'mackie-mix5');
  assert.ok(mEntries.some((e: { sourceUrl?: string }) => e.sourceUrl === mix5.manual!.url), 'Mix5 manual is in manifest');
  const mLoad = loadFor('mackie-mix5')!;
  assert.equal(mLoad.mA, 600);
  assert.equal(mLoad.output, undefined);

  assert.equal(port.maker, 'Sonos');
  assert.equal(port.status, 'owned');
  assert.equal(loadFor('sonos-port')!.optional, true);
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

test('signal path: RC-505 MAIN → TS-to-RCA → CleanBox → XLR + TRS adapters → Mackie Mix5 CH 2/3 → balanced TRS → Kali TRS inputs, nothing in Kali XLR, DIP 8 down', () => {
  const [inLeg, outLeg, tapeLeg, mixOutLeg, speaker] = MONITOR_FEED.hookup;
  assert.match(inLeg, /RC-505 MAIN L\/MONO → CleanBox UNBALANCED INPUT 1, and MAIN R → UNBALANCED INPUT 2: two short 1\/4" TS → RCA cables/);
  assert.match(inLeg, /RCA jacks \(ART manual\)/);
  assert.match(outLeg, /BALANCED OUTPUT 1 \(left\) and BALANCED OUTPUT 2 \(right\) → Mackie Mix5 LINE IN 2\/3 L and R/);
  assert.match(outLeg, /50 ft cables assumed, for runs of about 40 ft left and 35 ft right/);
  assert.match(outLeg, /Never plug into Mix5 CH 1 XLR/);
  assert.match(tapeLeg, /Press Mix5 TO MAIN down \(engaged\), leave TO CR\/PHONES up/);
  assert.match(mixOutLeg, /Mackie Mix5 MAIN OUT L → left Kali 1\/4" TRS input, MAIN OUT R → right Kali 1\/4" TRS input: two balanced 1\/4" TRS–TRS cables/);
  assert.match(speaker, /nothing in the XLR input when using TRS \(never XLR and TRS on one speaker at once\), and DIP switch 8 stays down/);
  assert.deepEqual([MONITOR_RUNS.leftFt, MONITOR_RUNS.rightFt, MONITOR_RUNS.cableFt], [40, 35, 50]);
  const cables = kali.settings!.find((x) => x.startsWith('Cables:'))!;
  assert.match(cables, /TS → RCA cables → ART CleanBox UNBALANCED INPUT 1 and 2 → BALANCED OUTPUT 1 and 2 → two XLR cables/);
  assert.match(cables, /Mackie Mix5 LINE IN 2\/3 L\/R → Mix5 MAIN OUT L\/R → two balanced 1\/4" TRS–TRS cables/);
  assert.match(cables, /Nothing in the Kali XLR inputs \(never XLR and TRS at once\)\. Leave DIP 8 down/);
  assert.match(kali.io!, /Never XLR and TRS on one speaker at once/);
  const lane = AUDIO_LANES.find((l) => l.title.startsWith('Room monitors'))!;
  assert.deepEqual(lane.nodes.map((n) => n.gear), ['rc505', 'cleanbox', 'mackie-mix5', 'kali-lp8']);
  assert.match(lane.nodes[1].link!, /TS → RCA/);
  assert.match(lane.nodes[2].link!, /XLR \(50 ft assumed\)/);
  assert.match(lane.nodes[3].link!, /1\/4" TRS–TRS/);
  const shelfLane = AUDIO_LANES.find((l) => l.title.startsWith('Shelf audio'))!;
  assert.ok(shelfLane, 'turntable + Sonos Port → Mix5 → Kali lane exists');
  assert.match(gearById('rc505')!.settings!.find((x) => x.startsWith('Outputs:'))!, /Mackie Mix5/);
  assert.match(STEREO_NOTES.join('\n'), /RC-505 MAIN L\/R → ART CleanBox → balanced XLR → Mackie Mix5 LINE IN 2\/3 L\/R → balanced 1\/4" TRS → the Kali LP-8 pair/);
});

test('level setting: Kali knobs at the 0 dB detent, Mix5 CH 2/3 & MAIN MIX at U, CleanBox up from fully down, right Kali balanced by ear', () => {
  const l = MONITOR_FEED.level;
  assert.equal(l.length, 8);
  assert.match(l[0], /CleanBox BALANCED OUTPUT LEVEL fully down, RC-505 OUTPUT LEVEL down/);
  assert.match(l[1], /0 dB centre detent/);
  assert.match(l[2], /then the CleanBox .* plug in the Mix5, then switch on the Kalis/);
  assert.match(l[3], /RC-505 OUTPUT LEVEL up to the position you normally play at/);
  assert.match(l[4], /bring the CleanBox BALANCED OUTPUT LEVEL up slowly/);
  assert.match(l[5], /Mix5 OL LED/);
  assert.match(l[1], /right one comes up a little in step 7/);
  assert.match(l[6], /raise the right Kali\u2019s knob above the detent until it sits in the middle: about 2–3 dB/);
  assert.match(l[6], /CleanBox cannot do this \(its one knob sets both channels\)/);
  assert.match(l[7], /RC-505 OUTPUT LEVEL is the rig room volume/);
  assert.match(MONITOR_FEED.levelNote, /the right one a little above it, for the off-centre playing spot/);
  assert.match(MONITOR_FEED.levelNote, /replaces the old advice/);
  assert.match(MONITOR_FEED.levelNote, /about 14 dB under/);
  assert.match(MONITOR_FEED.levelNote, /up to \+21 dB, ART/);
});

test('the old cabling advice is gone: no 3 m direct TS plan from RC-505, no RCA-switch workaround', () => {
  const site = [all(kali), all(box), all(mix5), all(gearById('rc505')!), ...SHOPPING.map((s) => `${s.item} ${s.why}`), ...AUDIO_LANES.flatMap((l) => l.nodes.map((n) => `${n.label} ${n.sub ?? ''} ${n.link ?? ''}`))].join('\n');
  assert.doesNotMatch(site, /TS cables are the right fit|gains nothing/);
  assert.doesNotMatch(site, /TS–TS cables \(about 3 m|TS–TS \(about 3 m\)|keep the runs to about 3 m/);
  assert.doesNotMatch(site, /Kali allows TS into the TRS jack/);
  assert.doesNotMatch(site, /raise both knobs toward \+6|with DIP 8 up \(the RCA input/);
  assert.doesNotMatch(site, /strip A AC 4, right on strip B AC 3/);
  assert.match(all(gearById('rc505')!), /MAIN, SUB and PHONES are unbalanced 1\/4"/);
  assert.match(kali.gotchas!.join('\n'), /RC-505mkII outputs are unbalanced/);
});

test('hum: balanced run lets the shelf use another outlet; the fix is never a lifted mains ground', () => {
  const h = MONITOR_FEED.hum.join('\n');
  assert.match(h, /Kalis and Mix5 can be on different outlets from the rig: the long cross-room runs stay balanced end to end/);
  assert.match(h, /Preferably both Kalis and the Mix5 share one outlet with each other \(to confirm\)/);
  assert.match(h, /one-outlet rule still holds for everything at the desk/);
  assert.match(h, /grounded 3-pin outlet/);
  assert.match(h, /Neither the CleanBox Pro nor the Mackie Mix5 has a ground-lift switch/);
  const steps = MONITOR_FEED.humSteps;
  assert.match(steps[steps.length - 1], /^Never lift a mains ground/);
  assert.ok(!steps.slice(0, -1).some((s) => /3-pin to 2-pin|cut (the )?ground pin/.test(s)), 'no step suggests defeating a mains ground');
  assert.match(steps.join('\n'), /isolation transformer/);
  assert.match(MONITOR_FEED.humBasis, /general audio practice, not from a manual/);
  for (const g of [kali, box, mix5]) assert.match(g.gotchas!.join('\n'), /Never lift a mains ground/);
});

test('cable routing: away from mains, right-angle crossings, loose coils, slack for the sit/stand desk', () => {
  const r = MONITOR_FEED.routing.join('\n');
  assert.match(r, /away from mains cords/);
  assert.match(r, /cross it at a right angle/);
  assert.match(r, /about 10–15 ft per cable if they are 50 ft\): coil it loosely/);
  assert.match(r, /away from adapters/);
  assert.match(r, /50 cm of slack at the desk/);
});

test('Kali placement is what Steven said: a 3 ft shelf across the room with the Mix5 & turntable, 12 ft and 16 ft away, on other outlets', () => {
  assert.deepEqual(MONITOR_ROOM_FACTS, { shelfFt: 3, listenLeftFt: 12, listenRightFt: 16, cabinetMm: 419 });
  assert.match(MONITOR_ROOM.lede, /shelf about 3 ft \(0\.9 m\) off the floor, on the opposite side of the room from where he plays guitar, flanking the turntable with the Mackie Mix5, on different outlets from the rig/);
  assert.match(MONITOR_ROOM.lede, /about 12 ft from the left speaker and about 16 ft from the right/);
  assert.match(MONITOR_ROOM.lede, /small room PA.*not near-field monitors/);
  const s = kali.settings!.join('\n');
  assert.match(s, /In this rig \(since Nov 2026\): both on a shelf about 3 ft \(0\.9 m\) high, on the opposite side of the room from the playing position/);
  assert.match(s, /Boundary EQ \(DIP 1–3\)/);
  assert.match(s, /stands close to a wall = up, down, down/, 'the general table is kept');
  assert.match(s, /Placement, in general \(near-field use\): tweeters at ear height/);
  assert.match(s, /419 H × 254 W × 286 D mm/, 'the cabinet height the tweeter estimate uses');
  assert.doesNotMatch(s, /on stands just clear of the synth desk|1\.3–1\.4 m apart|positions around the room|Where each one stands/);
  assert.match(kali.role, /shelf on the opposite side of the room from the playing position/);
  assert.match(kali.power!, /far side of the room, different outlet\(s\) from the rig \(Steven\)/);
  const site = [all(kali), all(box), all(mix5), ...MONITOR_FEED.hookup, MONITOR_FEED.lede, ...MONITOR_FEED.toConfirm, ...STILL_TO_VERIFY].join('\n');
  assert.doesNotMatch(site, /Where each Kali now stands|Which wall outlet each Kali uses|near where it stands|stand around the room/);
});

test('shelf and boundary EQ advice: front edge, 9 kg, pads optional, no cubby; up-down-down as a starting point', () => {
  const sh = MONITOR_ROOM.shelf.join('\n');
  assert.match(sh, /cabinet is 419 mm tall, so the tweeter, near the top of the cabinet, sits at about 4 ft \(1\.2 m\): close to seated ear height\. An estimate/);
  assert.match(sh, /about 9 kg per speaker without flexing or rattling/);
  assert.match(sh, /front edge, so the sound does not bounce off the shelf surface/);
  assert.match(sh, /Foam isolation pads underneath: optional, about \$15–20 a pair/);
  assert.match(sh, /port is on the front, so standing close to the wall behind is fine\. An enclosed cubby will sound boomy/);
  assert.match(sh, /Turn each speaker toward the playing position/);
  const [start, boom, diagram, confirm] = MONITOR_ROOM.eq;
  assert.match(start, /^Starting point for the front edge of a shelf close to a wall: DIP 1 up, 2 down, 3 down/);
  assert.match(boom, /LF trim at −2 dB/);
  assert.match(diagram, /diagram printed on the speaker wins/);
  assert.match(confirm, /^To confirm by ear/);
  assert.match(kali.settings!.find((x) => x.startsWith('Boundary EQ'))!, /This rig, front edge of a shelf close to a wall: start with the "close to a wall" row \(up, down, down\) on both, to confirm by ear/);
});

test('off-centre balance: right Kali about 2–3 dB up, the one exception to the detent; the numbers follow from the distances', () => {
  const { listenLeftFt: near, listenRightFt: far } = MONITOR_ROOM_FACTS;
  const diff = 20 * Math.log10(far / near);
  assert.ok(diff > 2 && diff < 3, `${diff.toFixed(2)} dB is "about 2–3 dB"`);
  assert.equal(diff.toFixed(1), '2.5');
  const b = MONITOR_ROOM.balance.join('\n');
  assert.match(b, /image leans left/);
  assert.match(b, /raise the right Kali\u2019s volume knob above the centre detent until it sits in the middle\. Expect about 2–3 dB \(16 ft against 12 ft works out at about 2\.5 dB\)/);
  assert.match(b, /one exception to "both Kali knobs at the 0 dB detent"/);
  assert.match(b, /single stereo knob sets both channels/);
  assert.match(b, /Headphones \(RC-505 PHONES\) remain the place to judge stereo detail/);
  assert.match(kali.settings!.find((x) => x.startsWith('Level:'))!, /except that the right speaker ends up a little above it \(about 2–3 dB, by ear\)/);
  assert.match(kali.io!, /−∞ to \+6 dB, centre detent at 0 dB/, 'the knob has the headroom');
});

test('other players and the vocal mic: centred parts, level for whoever is nearest, feedback rules, outlets', () => {
  const p = MONITOR_ROOM.players.join('\n');
  assert.match(p, /drummer sits much nearer the left speaker.*and a third player \(bass or vocals\) sits very near the right/);
  assert.match(p, /RC-505 track pans centred, Mix5 BAL centred/);
  assert.match(p, /roughly 12 dB louder at 3 ft from a speaker than at 12 ft/);
  assert.equal(Math.round(20 * Math.log10(MONITOR_ROOM_FACTS.listenLeftFt / 3)), 12);
  assert.match(p, /about 1 ms per foot, so about 11–14 ms at 12–16 ft/);
  assert.deepEqual([12, 16].map((ft) => Math.round((ft / 1125) * 1000)), [11, 14]);
  const m = MONITOR_ROOM.mic.join('\n');
  assert.match(m, /beside or behind the speaker\u2019s front, never in front of it, and point the mic away/);
  assert.match(m, /memory 05 KARAOKE, whose MIC2 reverb is on as soon as it loads/);
  assert.match(m, /Phenyx Pro PTU-X wireless XLR sets/);
  assert.match(m, /bass through the rig near a speaker is fine: there is no microphone/);
  const o = MONITOR_ROOM.outlets.join('\n');
  assert.match(o, /grounded wall outlet\(s\) on that side of the room: different outlet\(s\) from the rig\. That is fine because the cross-room feed is balanced/);
  assert.match(o, /Preferably both Kalis and the shelf gear share one grounded outlet \/ surge strip with each other/);
  assert.match(MONITOR_ROOM.basis, /shelf height, the distances, the Mackie Mix5 and the outlets are Steven\u2019s/);
  assert.match(MONITOR_ROOM.basis, /not from a Kali document/);
  assert.match(kali.gotchas!.join('\n'), /vocal mic near the right speaker can feed back/);
});

test('to confirm: what Steven has now said is off the list, the open points stay', () => {
  const c = MONITOR_FEED.toConfirm;
  assert.equal(c.length, 11);
  for (const re of [/Exact CleanBox model/, /XLR cables: the length of each \(50 ft assumed/, /two 1\/4" TS → RCA are needed/, /two balanced 1\/4" TRS–TRS cables/, /Sonos Port/, /Whether both Kalis, the Mix5 and the turntable\/Sonos share one grounded wall outlet/, /how far it is from the wall behind, and whether it is open or an enclosed cubby/, /Boundary EQ: DIP 1 up, 2 down, 3 down is a starting point\. Confirm by ear/, /CleanBox adapter/, /Whether any hum is audible/]) {
    assert.ok(c.some((x) => re.test(x)), String(re));
  }
  const u = kali.unverified!.join('\n');
  for (const re of [/The shelf: how far it is from the wall behind/, /starting points, not yet set by ear/, /Tweeter height \(about 1\.2 m\): an estimate/, /Whether both speakers share one outlet with each other/, /XLR cables: 50 ft assumed/, /Whether any hum is audible/]) assert.match(u, re);
  assert.doesNotMatch(u, /Placement since the move|Outlets: which wall outlet/);
  const v = STILL_TO_VERIFY.find((x) => /Kali monitors on the CleanBox/.test(x))!;
  assert.match(v, /whether both speakers share one outlet, and the shelf \(distance from the wall, open or enclosed\) are unconfirmed/);
  assert.doesNotMatch(v, /where the speakers now stand/);
});

test('wireless ideas are marked untested', () => {
  const link = gearById('spark-link')!.settings!.join('\n');
  assert.match(link, /Idea, untested: the two sets could carry the Alesis module\u2019s stereo outs .* into Mackie Mix5 CH 4\/5 or RC-505 INST 2\. Start with the module volume low\. The catch: the TX turns off after 15 min of silence/);
  assert.match(gearById('joyo-jw06')!.settings!.join('\n'), /Idea, untested: it could carry a bass across the room/);
});

test('cable & gear inventory: all rig hardware and cables marked owned', () => {
  const find = (re: RegExp) => SHOPPING.filter((s) => re.test(s.item));
  const [cb] = find(/CLEANBox Pro/);
  assert.ok(cb.have && /bought/.test(cb.item) && /model to confirm/.test(cb.item));
  const [m5] = find(/Mackie Mix5/);
  assert.ok(m5.have && /bought/.test(m5.item));
  const [xlr] = find(/^XLR microphone cables \(bought/);
  assert.equal(xlr.qty, 2);
  assert.ok(xlr.have);
  assert.match(xlr.item, /50 ft assumed, lengths to confirm/);
  const [shelfTrs] = find(/1\/4" TRS \(M\) → 1\/4" TRS \(M\) balanced cables, 3–6 ft/);
  assert.equal(shelfTrs.qty, 2);
  assert.ok(shelfTrs.have);
  const [rca] = find(/1\/4" TS \(M\) → RCA \(M\) cables, short/);
  assert.equal(rca.qty, 2);
  assert.ok(rca.have);
  assert.match(rca.why, /RC-505 MAIN L\/MONO \+ R → CleanBox UNBALANCED INPUT 1 \+ 2/);
  assert.ok(SHOPPING.every((s) => s.have === true), 'every shopping list item is marked owned');
  assert.ok(!SHOPPING.some((s) => /measure RC-505 to each speaker/.test(s.item)));
  assert.ok(SHOPPING.some((s) => /XLR cables \(long enough to follow the mic stand\)/.test(s.item)));
  assert.ok(SHOPPING.some((s) => /1\/4" TS cables \(measure kit to shelf\)/.test(s.item)));
  assert.ok(!SHOPPING.some((s) => /Rolls MX28 OUT/.test(s.why)), 'Rolls MX28 cables removed from shopping list');
});

test('the section renders on all three monitor gear pages and /setup has the step', () => {
  assert.deepEqual(MONITOR_FEED_GEAR, ['cleanbox', 'mackie-mix5', 'kali-lp8']);
  for (const id of MONITOR_FEED_GEAR) assert.ok(gearById(id), id);
  const page = readFileSync(new URL('../src/pages/gear/[id].astro', import.meta.url), 'utf8');
  for (const a of ['monitor-feed', 'monitor-level', 'monitor-hum', 'monitor-routing', 'monitor-room', 'monitor-eq', 'monitor-balance', 'monitor-players', 'monitor-mic']) assert.ok(page.includes(`id="${a}"`), a);
  assert.ok(page.includes('>Balance for the off-centre spot<'), 'the heading the Kali Level setting points to');
  for (const k of ['shelf', 'eq', 'balance', 'players', 'mic', 'outlets']) assert.ok(page.includes(`MONITOR_ROOM.${k}.map`), k);
  const step = SETUP_STEPS.find((s) => s.id === 'kali-cleanbox')!;
  assert.deepEqual(step.gear, ['rc505', 'cleanbox', 'mackie-mix5', 'kali-lp8']);
  const texts = (items: SetupItem[]) => items.flatMap((i) => (typeof i === 'string' ? [i] : [i.title, ...i.items]));
  const t = texts(step.items);
  for (const line of [...MONITOR_ROOM.shelf, ...MONITOR_ROOM.eq, ...MONITOR_FEED.hookup, ...MONITOR_FEED.level, ...MONITOR_FEED.routing]) assert.ok(t.includes(line));
  const cats = GEAR.filter((g) => g.category === 'monitoring').sort((a, b) => (a.chainOrder ?? 99) - (b.chainOrder ?? 99)).map((g) => g.id);
  assert.ok(cats.indexOf('cleanbox') < cats.indexOf('mackie-mix5') && cats.indexOf('mackie-mix5') < cats.indexOf('kali-lp8'), 'CleanBox → Mix5 → Kalis order');
});
