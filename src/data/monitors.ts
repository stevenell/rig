/**
 * Room monitors: how the RC-505 feeds the two Kali LP-8s since Nov 2026.
 *
 * RC-505 MAIN (unbalanced) → ART CleanBox beside it → two balanced XLR runs around
 * the edge of the room → each Kali's XLR input. Before that it was two 3 m TS cables
 * straight into the Kali TRS inputs, with the speakers at the desk's rear corners.
 *
 * CleanBox facts are from ART's CLEANBoxPro manual V1.5 and ART's product page.
 * The fault-finding steps are general audio practice, not from a manual. Anything
 * Steven has not confirmed is in `toConfirm`.
 *
 * Rendered on /gear/cleanbox and /gear/kali-lp8 (#monitor-feed); the /setup step
 * "Kali monitors" reads the same lists.
 *
 * MONITOR_ROOM (Kali page, #monitor-room) is where the speakers go: Steven gave the shelf
 * height, the distances and the outlets on 15 Nov 2026. The advice built on them is general
 * speaker-placement practice and arithmetic from his numbers, not from a Kali document.
 */

/** What Steven said about the runs, and what is assumed about the cables he bought. */
export const MONITOR_RUNS = {
  leftFt: 40,
  rightFt: 35,
  /** Assumed: the length recommended. To confirm. */
  cableFt: 50,
};

/**
 * What Steven said about the room (15 Nov 2026): "Kalis will be on opposite side of room
 * compared to guitar on different outlets", "on a shelf about 3 feet off ground", "about a
 * right triangle with the left 12 feet away and the right 16 feet or something".
 */
export const MONITOR_ROOM_FACTS = {
  shelfFt: 3,
  /** From the playing position to each speaker. */
  listenLeftFt: 12,
  listenRightFt: 16,
  /** Cabinet height, from Kali's LP-8 specs (already on the Kali gear page). */
  cabinetMm: 419,
};

const R = MONITOR_RUNS;
const F = MONITOR_ROOM_FACTS;

export const MONITOR_FEED = {
  title: 'RC-505 → CleanBox → Kalis: hookup and level',
  lede: `The Kalis have moved off the synth desk\u2019s rear corners to a shelf on the opposite side of the room from where Steven plays. The cable follows the edge of the room: about ${R.rightFt} ft to the right speaker and ${R.leftFt} ft to the left. That is too far for the RC-505\u2019s unbalanced outputs, so an ART CleanBox beside the RC-505 turns them into balanced XLR.`,
  hookup: [
    'RC-505 MAIN L/MONO → CleanBox UNBALANCED INPUT 1, and MAIN R → UNBALANCED INPUT 2: two short 1/4" TS → RCA cables (0.5–1 m). The CleanBox Pro\u2019s unbalanced inputs are RCA jacks (ART manual); it has no 1/4" jacks. Leave its 3.5 mm input empty: it is wired in parallel with the RCA jacks.',
    `CleanBox BALANCED OUTPUT 1 → left Kali XLR input, BALANCED OUTPUT 2 → right Kali XLR input: two XLR microphone cables (the female end goes on the CleanBox\u2019s male output jack). ${R.cableFt} ft cables assumed, for runs of about ${R.leftFt} ft (left) and ${R.rightFt} ft (right).`,
    'On each Kali: nothing in the TRS input (never XLR and TRS on one speaker at once), and DIP switch 8 stays down (RCA input off).',
    'CleanBox power: its own included adapter, on One Beat strip A AC 4. The other half of the box (XLR in → RCA out) is not used.',
    'Each Kali: its IEC cord into a grounded wall outlet on the speakers\u2019 side of the room, not the rig\u2019s outlet (Steven: different outlets). Preferably both Kalis on the same outlet as each other: to confirm. They are no longer on the One Beat strips.',
  ],
  level: [
    'Start quiet: Kalis switched off, CleanBox BALANCED OUTPUT LEVEL fully down, RC-505 OUTPUT LEVEL down.',
    'Set the volume knob on both Kalis to the 0 dB centre detent. (The right one comes up a little in step 7.)',
    'Switch on in order: the RC-505 and everything before it, then the CleanBox (its switch lights), then the Kalis.',
    'Turn the RC-505 OUTPUT LEVEL up to the position you normally play at, not near either end of its travel.',
    'Play the loudest thing you play (a heavy preset, or several loop tracks at once) and bring the CleanBox BALANCED OUTPUT LEVEL up slowly until that is as loud as you want it in the room. One knob sets both speakers.',
    'Listen for clipping: a harsh, crackly edge on the loudest notes. If you hear it, turn the CleanBox down until it is gone. The CleanBox has no clip light (ART\u2019s manual mentions only a power light).',
    `Balance left and right from where you play. The left speaker is closer (about ${F.listenLeftFt} ft against ${F.listenRightFt} ft), so play a centred source (dry guitar) and raise the right Kali\u2019s knob above the detent until it sits in the middle: about 2–3 dB. The CleanBox cannot do this: its one knob sets both channels.`,
    'Leave the CleanBox and Kali knobs there. From now on the RC-505 OUTPUT LEVEL is the room volume.',
  ],
  levelNote:
    'This replaces the old advice. Straight into a Kali, the RC-505 (−10 dBu nominal) sat about 14 dB under the speaker\u2019s +4 dBu input, and the workaround was to raise the Kali knobs or switch to the RCA inputs. The CleanBox makes up that gain (up to +21 dB, ART), so the Kali knobs stay at the 0 dB detent (the right one a little above it, for the off-centre playing spot) and the RCA switch stays off. Only if the CleanBox is all the way up and it is still too quiet: raise both Kali knobs by the same amount.',
  hum: [
    'Why the Kalis can be on different outlets from the rig: the long runs are balanced now. A Kali\u2019s XLR input responds only to the difference between its two signal wires, so hum picked up along the cable, or a small voltage difference between two outlets\u2019 grounds, largely cancels. With the old unbalanced TS cables it did not.',
    'The one-outlet rule still holds for everything else: the board (CS11), the desk gear and the RC-505 stay on strips A and B, both in the one wall outlet behind the desk. Their audio connections are unbalanced. The Kalis are the only exception.',
    'The Kalis are across the room, on different outlets from the rig (Steven). Each outlet must be a grounded 3-pin outlet: check it with the plug-in outlet tester. Preferably both Kalis share one outlet with each other (to confirm).',
    'The CleanBox Pro has no ground-lift switch (none in ART\u2019s manual), and ART says it is not a transformer or isolator: it does not break a ground loop by itself.',
  ],
  humSteps: [
    'Unplug the XLR at the humming Kali. If it still hums with nothing plugged in, it is the speaker or its outlet, not the feed.',
    'Hum only with the XLR in: turn the CleanBox level fully down. If the hum drops with it, it comes from before the CleanBox (the short RCA leads, the RC-505, an adapter lying against them). If it stays, it is on the long run or between the two grounds.',
    'Check the run: move the XLR away from mains cords, power strips, adapters and lamp dimmers. Swap the two XLR cables to see whether the hum follows the cable.',
    'Ground-loop test: carry that Kali to the desk and run it from a spare strip outlet on the same XLR. If the hum is gone there, it is a loop between the two outlets.',
    'Fix for a loop: an XLR ground-lift adapter (shield disconnected at one end) as the cheap first try, or an audio isolation transformer in that XLR line at the speaker end (ART points to its DTI for this). Nothing to buy unless a hum shows up.',
    'Never lift a mains ground: no 3-pin to 2-pin plug adapter and no cut ground pin, on a Kali cord or anything else. ART\u2019s manual says the same: do not defeat the grounding of the connected equipment.',
  ],
  humBasis: 'The no-ground-lift and not-an-isolator facts and the mains-ground rule are ART\u2019s. The fault-finding steps are general audio practice, not from a manual.',
  routing: [
    'Run both XLRs around the edge of the room. Keep them away from mains cords, power strips and wall adapters; where one has to pass a mains cord, cross it at a right angle instead of running alongside it.',
    `Spare length (about ${R.cableFt - R.leftFt}–${R.cableFt - R.rightFt} ft per cable if they are ${R.cableFt} ft): coil it loosely in wide loops on the floor, away from adapters, power strips and mains cords. Not wound tight, and not on the strips under the desk.`,
    'Leave about 50 cm of slack at the desk: the CleanBox rides up and down with the sit/stand desk, the speakers do not. Put it in the loose loop at the rear with the other cables that leave the desk.',
    'Label both ends of each cable L or R.',
  ],
  toConfirm: [
    'Exact CleanBox model. Assumed: ART CLEANBox Pro (powered level converter: RCA and 3.5 mm jacks on the unbalanced side, XLR on the balanced side, two level knobs). ART also sells the CleanBox II, a passive hum eliminator with 1/4" jacks and no gain. If the box has 1/4" jacks and no power adapter, it is that one and this hookup needs redoing.',
    `XLR cables: the length of each (${R.cableFt} ft assumed for both).`,
    'Short cables RC-505 → CleanBox: two 1/4" TS → RCA are needed. Not known whether Steven has them.',
    'Whether both Kalis share one wall outlet with each other (preferred), and that each outlet is grounded.',
    'The shelf: how far it is from the wall behind, and whether it is open or an enclosed cubby.',
    'Boundary EQ: DIP 1 up, 2 down, 3 down is a starting point. Confirm by ear, and against the diagram printed on the speaker.',
    'The CleanBox adapter: voltage, AC or DC, current and plug, from its label; and that it fits strip A beside the other two bricks.',
    'The knob positions that work: the CleanBox level, and how far above the detent the right Kali ends up (write them down once found).',
    'Whether any hum is audible with the Kalis on outlets across the room from the rig. Not tested yet.',
  ],
};

/**
 * Where the speakers go and what follows from it. Steven's facts are in the lede;
 * everything else is advice and is labelled as a starting point where it is one.
 */
export const MONITOR_ROOM = {
  title: 'Where the Kalis go: a shelf across the room',
  lede: `Steven, Nov 2026: both Kalis go on a shelf about ${F.shelfFt} ft (0.9 m) off the floor, on the opposite side of the room from where he plays guitar, on different outlets from the rig. He plays about ${F.listenLeftFt} ft from the left speaker and about ${F.listenRightFt} ft from the right ("about a right triangle"). At that distance the Kalis are a small room PA, not near-field monitors, so the equilateral-triangle rule does not apply here.`,
  shelf: [
    `Height: the shelf is about ${F.shelfFt} ft (0.9 m) up and the LP-8 cabinet is ${F.cabinetMm} mm tall, so the tweeter, near the top of the cabinet, sits at about 4 ft (1.2 m): close to seated ear height. An estimate from those two numbers, not a measurement.`,
    'Check the shelf takes about 9 kg per speaker without flexing or rattling. Play something bass-heavy and listen for buzzes.',
    'Pull each speaker forward to the shelf\u2019s front edge, so the sound does not bounce off the shelf surface in front of it.',
    'Foam isolation pads underneath: optional, about $15–20 a pair.',
    'The port is on the front, so standing close to the wall behind is fine. An enclosed cubby will sound boomy.',
    'Turn each speaker toward the playing position.',
  ],
  eq: [
    'Starting point for the front edge of a shelf close to a wall: DIP 1 up, 2 down, 3 down on both speakers (the "close to a wall" row of the boundary EQ table).',
    'If the bass booms: LF trim at −2 dB (DIP 4 and 5).',
    'The diagram printed on the speaker wins if it disagrees with this.',
    'To confirm by ear. How far the shelf is from the wall, and whether it is open or enclosed, is not known yet.',
  ],
  balance: [
    `The left speaker is closer (about ${F.listenLeftFt} ft against ${F.listenRightFt} ft), so from where you play the stereo image leans left.`,
    `Play a centred source (dry guitar) and raise the right Kali\u2019s volume knob above the centre detent until it sits in the middle. Expect about 2–3 dB (${F.listenRightFt} ft against ${F.listenLeftFt} ft works out at about 2.5 dB); the knob goes up to +6 dB.`,
    'This is the one exception to "both Kali knobs at the 0 dB detent" in the level steps. The CleanBox Pro cannot do it: its single stereo knob sets both channels.',
    'Headphones (RC-505 PHONES) remain the place to judge stereo detail.',
  ],
  players: [
    'The drummer sits much nearer the left speaker, and a third player (bass or vocals) very near the right. Each mostly hears one side.',
    'For jams keep the important parts centred: RC-505 track pans centred, Rolls MX28 pans centred.',
    `Level: it is roughly 12 dB louder at 3 ft from a speaker than at ${F.listenLeftFt} ft. Set the room level by what is comfortable for whoever is nearest a speaker.`,
    `Delay: sound takes about 1 ms per foot, so about 11–14 ms at ${F.listenLeftFt}–${F.listenRightFt} ft. That is like standing back from an amp.`,
  ],
  mic: [
    'A vocal mic near the right speaker is a feedback risk. Keep the mic beside or behind the speaker\u2019s front, never in front of it, and point the mic away from the speaker.',
    'Keep the vocal level and reverb moderate. This matters for memory 05 KARAOKE, whose MIC2 reverb is on as soon as it loads.',
    'The Phenyx Pro PTU-X wireless XLR sets Steven owns (not catalogued on this site yet) let a singer stand somewhere else.',
    'A bass through the rig near a speaker is fine: there is no microphone.',
  ],
  outlets: [
    'Each Kali on a grounded wall outlet on that side of the room: different outlet(s) from the rig. That is fine because the feed is balanced.',
    'Preferably both Kalis on the same outlet as each other (to confirm).',
  ],
  basis: 'The shelf height, the distances and the outlets are Steven\u2019s. The rest is general speaker-placement practice and arithmetic from his distances, not from a Kali document. The EQ and the balance are starting points to set by ear.',
};

/** Gear pages that show the section. */
export const MONITOR_FEED_GEAR = ['cleanbox', 'kali-lp8'];
