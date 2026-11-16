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
 */

/** What Steven said about the runs, and what is assumed about the cables he bought. */
export const MONITOR_RUNS = {
  leftFt: 40,
  rightFt: 35,
  /** Assumed: the length recommended. To confirm. */
  cableFt: 50,
};

const R = MONITOR_RUNS;

export const MONITOR_FEED = {
  title: 'RC-505 → CleanBox → Kalis: hookup and level',
  lede: `The Kalis have moved off the synth desk\u2019s rear corners to positions around the room. The cable follows the edge of the room: about ${R.rightFt} ft to the right speaker and ${R.leftFt} ft to the left. That is too far for the RC-505\u2019s unbalanced outputs, so an ART CleanBox beside the RC-505 turns them into balanced XLR.`,
  hookup: [
    'RC-505 MAIN L/MONO → CleanBox UNBALANCED INPUT 1, and MAIN R → UNBALANCED INPUT 2: two short 1/4" TS → RCA cables (0.5–1 m). The CleanBox Pro\u2019s unbalanced inputs are RCA jacks (ART manual); it has no 1/4" jacks. Leave its 3.5 mm input empty: it is wired in parallel with the RCA jacks.',
    `CleanBox BALANCED OUTPUT 1 → left Kali XLR input, BALANCED OUTPUT 2 → right Kali XLR input: two XLR microphone cables (the female end goes on the CleanBox\u2019s male output jack). ${R.cableFt} ft cables assumed, for runs of about ${R.leftFt} ft (left) and ${R.rightFt} ft (right).`,
    'On each Kali: nothing in the TRS input (never XLR and TRS on one speaker at once), and DIP switch 8 stays down (RCA input off).',
    'CleanBox power: its own included adapter, on One Beat strip A AC 4. The other half of the box (XLR in → RCA out) is not used.',
    'Each Kali: its IEC cord into a grounded wall outlet near where it stands (which outlets: to confirm). They are no longer on the One Beat strips.',
  ],
  level: [
    'Start quiet: Kalis switched off, CleanBox BALANCED OUTPUT LEVEL fully down, RC-505 OUTPUT LEVEL down.',
    'Set the volume knob on both Kalis to the 0 dB centre detent.',
    'Switch on in order: the RC-505 and everything before it, then the CleanBox (its switch lights), then the Kalis.',
    'Turn the RC-505 OUTPUT LEVEL up to the position you normally play at, not near either end of its travel.',
    'Play the loudest thing you play (a heavy preset, or several loop tracks at once) and bring the CleanBox BALANCED OUTPUT LEVEL up slowly until that is as loud as you want it in the room. One knob sets both speakers.',
    'Listen for clipping: a harsh, crackly edge on the loudest notes. If you hear it, turn the CleanBox down until it is gone. The CleanBox has no clip light (ART\u2019s manual mentions only a power light).',
    'Leave the CleanBox and Kali knobs there. From now on the RC-505 OUTPUT LEVEL is the room volume.',
  ],
  levelNote:
    'This replaces the old advice. Straight into a Kali, the RC-505 (−10 dBu nominal) sat about 14 dB under the speaker\u2019s +4 dBu input, and the workaround was to raise the Kali knobs or switch to the RCA inputs. The CleanBox makes up that gain (up to +21 dB, ART), so the Kali knobs stay at 0 dB and the RCA switch stays off. Only if the CleanBox is all the way up and it is still too quiet: raise both Kali knobs by the same amount.',
  hum: [
    'Why the far speaker can be on another outlet: the long runs are balanced now. A Kali\u2019s XLR input responds only to the difference between its two signal wires, so hum picked up along the cable, or a small voltage difference between two outlets\u2019 grounds, largely cancels. With the old unbalanced TS cables it did not.',
    'The one-outlet rule still holds for everything else: the board (CS11), the desk gear and the RC-505 stay on strips A and B, both in the one wall outlet behind the desk. Their audio connections are unbalanced. The Kalis are the only exception.',
    'Each Kali\u2019s outlet must be a grounded 3-pin outlet. Check it with the plug-in outlet tester.',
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
    'Where each Kali now stands, on what (stand, shelf, desk), how high and how far from the walls. That decides the boundary EQ.',
    'Which wall outlet each Kali uses, and that each is grounded.',
    'The CleanBox adapter: voltage, AC or DC, current and plug, from its label; and that it fits strip A beside the other two bricks.',
    'The CleanBox knob position that gives the right level (write it down once found).',
    'Whether any hum is audible with the far Kali on its own outlet.',
  ],
};

/** Gear pages that show the section. */
export const MONITOR_FEED_GEAR = ['cleanbox', 'kali-lp8'];
