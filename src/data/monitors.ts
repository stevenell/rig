/**
 * Room monitors: how the RC-505, Sonos Port and turntable feed the two Kali LP-8s since Nov 2026.
 *
 * RC-505 MAIN (unbalanced) → ART CleanBox beside it → two balanced XLR runs around
 * the edge of the room → XLR-to-TRS adapters + TRS extenders → Mackie Mix5 LINE IN 2/3 L/R
 * on the shelf (joined by Turntable → Sonos Port → Mix5 TAPE IN) → two balanced 1/4" TRS
 * cables → each Kali's 1/4" TRS input.
 *
 * CleanBox facts are from ART's CLEANBoxPro manual V1.5 and ART's product page; Mix5 facts
 * are from Mackie's Mix Series Owner's Manual SW1073 Rev. D. The fault-finding steps are
 * general audio practice, not from a manual. Anything Steven has not confirmed is in `toConfirm`.
 *
 * Rendered on /gear/cleanbox, /gear/mackie-mix5 and /gear/kali-lp8 (#monitor-feed); the /setup
 * step "Room monitors" reads the same lists.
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
  title: 'RC-505 → CleanBox → Mackie Mix5 → Kalis: hookup and level',
  lede: `The Kalis have moved off the synth desk\u2019s rear corners to a shelf on the opposite side of the room from where Steven plays, flanking the turntable (replacing two Sonos Fives). Because Kali forbids connecting two inputs to a speaker at once, a Mackie Mix5 on the shelf combines the rig\u2019s balanced cross-room XLR runs from the ART CleanBox (about ${R.rightFt} ft right, ${R.leftFt} ft left) with the Sonos Port + turntable into one balanced stereo feed for the Kalis.`,
  hookup: [
    'RC-505 MAIN L/MONO → CleanBox UNBALANCED INPUT 1, and MAIN R → UNBALANCED INPUT 2: two short 1/4" TS → RCA cables (0.5–1 m). The CleanBox Pro\u2019s unbalanced inputs are RCA jacks (ART manual); it has no 1/4" jacks. Leave its 3.5 mm input empty: it is wired in parallel with the RCA jacks.',
    `CleanBox BALANCED OUTPUT 1 (left) and BALANCED OUTPUT 2 (right) → Mackie Mix5 LINE IN 2/3 L and R on the shelf: two XLR microphone cables (the female end goes on the CleanBox\u2019s male output jack; ${R.cableFt} ft cables assumed, for runs of about ${R.leftFt} ft left and ${R.rightFt} ft right) → two owned XLR (F) → 1/4" TRS (M) barrel adapters → 1 or 2 owned 1/4" TRS extenders (so the wide XLR barrels clear the stacked top jacks and rest behind the shelf) → Mix5 LINE IN 2/3 L and R. Never plug into Mix5 CH 1 XLR (+15 V phantom is always on).`,
    'Turntable + Sonos → Mackie Mix5 TAPE IN: Turntable (preamp switch on LINE) → dual RCA cable → Sonos Port IN (L/R RCA) → Sonos Port OUT (L/R RCA; Sonos app Line-Out Level = Variable, Autoplay = this room) → dual RCA cable → Mix5 TAPE IN L/R. Press Mix5 TO MAIN down (engaged), leave TO CR/PHONES up, and leave TAPE OUT empty. (Before getting a Port, plug the turntable into CH 4/5 via RCA-to-1/4" adapters if you want its own volume knob.)',
    'Mackie Mix5 MAIN OUT L → left Kali 1/4" TRS input, MAIN OUT R → right Kali 1/4" TRS input: two balanced 1/4" TRS–TRS cables along the shelf (about 3–6 ft; 1/4" TRS → male XLR into the Kali XLR inputs works identically; plain 1/4" TS instrument cables work temporarily for a test at −6 dB unbalanced).',
    'On each Kali: nothing in the XLR input when using TRS (never XLR and TRS on one speaker at once), and DIP switch 8 stays down (RCA input off).',
    'Power: CleanBox included adapter on One Beat strip B AC 4 at the desk (or strip A AC 2 near the pedals if desk bricks crowd). On the shelf across the room: Mackie Mix5 18 V AC adapter (no power switch: plug into the mixer first, then the wall), Sonos Port adapter, turntable, and each Kali\u2019s IEC cord into grounded wall outlet(s) on the speakers\u2019 side of the room, not the rig\u2019s outlet (Steven: different outlets; preferably sharing one shelf outlet / surge strip: to confirm). Both Kalis can stay switched on with the Mix5 so Sonos/vinyl plays immediately.',
  ],
  level: [
    'Start quiet: Kalis switched off, Mix5 MAIN MIX and channel LEVEL knobs down (CH 2/3 BAL centred, TO MAIN pressed in, TO CR/PHONES up), CleanBox BALANCED OUTPUT LEVEL fully down, RC-505 OUTPUT LEVEL down.',
    'Set the volume knob on both Kalis to the 0 dB centre detent. (The right one comes up a little in step 7.)',
    'Switch on in order: the RC-505 and everything before it, then the CleanBox (its switch lights), plug in the Mix5, then switch on the Kalis.',
    'Set Mix5 CH 2/3 LEVEL to U (unity, noon) and MAIN MIX to U (noon), then turn the RC-505 OUTPUT LEVEL up to the position you normally play at, not near either end of its travel.',
    'Play the loudest thing you play (a heavy preset, or several loop tracks at once) and bring the CleanBox BALANCED OUTPUT LEVEL up slowly until that is as loud as you want it in the room (Mix5 meters flashing between 0 and +6, below OL). One knob sets both channels.',
    'Listen for clipping: a harsh, crackly edge on the loudest notes, or the Mix5 OL LED lighting. If you hear or see it, turn the CleanBox down until it is gone. The CleanBox itself has no clip light (ART\u2019s manual mentions only a power light).',
    `Balance left and right from where you play. The left speaker is closer (about ${F.listenLeftFt} ft against ${F.listenRightFt} ft), so play a centred source (dry guitar) and raise the right Kali\u2019s knob above the detent until it sits in the middle: about 2–3 dB. The CleanBox cannot do this (its one knob sets both channels); raising the right Kali balances from the guitar spot, or nudging Mix5 CH 2/3 BAL slightly right shifts only the rig while leaving Sonos equal in the room.`,
    'Leave the CleanBox, Mix5 and Kali knobs there. From now on the RC-505 OUTPUT LEVEL is the rig room volume and the Sonos app is the Sonos/vinyl volume. Turn Mix5 MAIN MIX down (or Kalis off) before switching strip B off at the desk.',
  ],
  levelNote:
    'This replaces the old advice. Straight into a Kali, the RC-505 (−10 dBu nominal) sat about 14 dB under the speaker\u2019s +4 dBu input, and the workaround was to raise the Kali knobs or switch to the RCA inputs. The CleanBox makes up that gain (up to +21 dB, ART) and the Mackie Mix5 keeps the signal balanced at unity into the Kali TRS inputs, so the Kali knobs stay at the 0 dB detent (the right one a little above it, for the off-centre playing spot) and the RCA switch stays off. Only if the CleanBox is all the way up and it is still too quiet: raise Mix5 CH 2/3 LEVEL or both Kali knobs by the same amount.',
  hum: [
    'Why the Kalis and Mix5 can be on different outlets from the rig: the long cross-room runs stay balanced end to end (CleanBox XLR → TRS adapters → Mix5 balanced LINE IN 2/3 → Mix5 balanced TRS MAIN OUT → Kali TRS in). Differential balanced inputs reject hum picked up along the 35–40 ft cables and small ground differences between the two sides of the room; an unbalanced mini-mixer would have unbalanced the whole run.',
    'The one-outlet rule still holds for everything at the desk: the board (CS11), the desk gear and the RC-505 stay on strips A and B, both in the one wall outlet behind the desk. Their audio connections are unbalanced. The speaker shelf across the room (Kalis, Mix5, Sonos Port, turntable) is the balanced exception, and those shelf devices should share one grounded shelf outlet / surge strip with each other so the RCA leads between them do not loop.',
    'The Kalis are across the room, on different outlets from the rig (Steven). Each outlet must be a grounded 3-pin outlet: check it with the plug-in outlet tester. Preferably both Kalis and the Mix5 share one outlet with each other (to confirm).',
    'Neither the CleanBox Pro nor the Mackie Mix5 has a ground-lift switch, and ART says the CleanBox is not a transformer or isolator: neither breaks a ground loop by itself.',
  ],
  humSteps: [
    'Unplug the TRS cable at the humming Kali. If it still hums with nothing plugged in, it is the speaker or its outlet, not the feed.',
    'Hum stops at the Kali: turn Mix5 CH 2/3 LEVEL fully down (leaving MAIN MIX at U). If the hum stays, it is on the shelf (Mix5, Sonos/turntable RCA, or shelf outlets not shared); if the hum drops, it comes from the cross-room XLR run or the desk.',
    'Hum from the cross-room run: turn the CleanBox level fully down. If the hum drops with it, it comes from before the CleanBox (the short RCA leads, the RC-505, an adapter lying against them). If it stays, it is on the long run or between the desk and shelf grounds.',
    'Check the run: move the XLRs and the TRS extenders away from mains cords, power bricks and lamp dimmers. Swap L and R at Mix5 LINE IN 2/3 to see whether the hum follows one cable/adapter.',
    'Fix for a desk-to-shelf ground loop: an XLR ground-lift adapter (pin 1 disconnected at the Mix5 end) as the cheap first try, or a 2-channel audio isolation transformer (e.g. ART DTI) right before Mix5 LINE IN 2/3. Nothing to buy unless a hum shows up.',
    'Never lift a mains ground: no 3-pin to 2-pin plug adapter and no cut ground pin, on a Kali cord or anything else. ART\u2019s manual says the same: do not defeat the grounding of the connected equipment.',
  ],
  humBasis: 'The no-ground-lift and not-an-isolator facts and the mains-ground rule are ART\u2019s and Mackie\u2019s. The fault-finding steps are general audio practice, not from a manual.',
  routing: [
    'Run both XLRs around the edge of the room to the Mackie Mix5 on the shelf. Keep them away from mains cords, power strips and wall adapters; where one has to pass a mains cord, cross it at a right angle instead of running alongside it.',
    'At the shelf: rest the heavy XLR-to-TRS barrel junctions behind the shelf and use your 1/4" TRS extender(s) into Mix5 LINE IN 2/3 L/R so no weight pulls sideways on the top-panel jacks.',
    `Spare length (about ${R.cableFt - R.leftFt}–${R.cableFt - R.rightFt} ft per cable if they are ${R.cableFt} ft): coil it loosely in wide loops on the floor, away from adapters, power strips and mains cords. Not wound tight, and not on the strips under the desk.`,
    'Leave about 50 cm of slack at the desk: the CleanBox rides up and down with the sit/stand desk, the shelf does not. Put it in the loose loop at the rear with the other cables that leave the desk.',
    'Label both ends of each XLR cable L or R.',
  ],
  toConfirm: [
    'Exact CleanBox model. Assumed: ART CLEANBox Pro (powered level converter: RCA and 3.5 mm jacks on the unbalanced side, XLR on the balanced side, two level knobs). ART also sells the CleanBox II, a passive hum eliminator with 1/4" jacks and no gain. If the box has 1/4" jacks and no power adapter, it is that one and this hookup needs redoing.',
    `XLR cables: the length of each (${R.cableFt} ft assumed for both).`,
    'Short cables RC-505 → CleanBox: two 1/4" TS → RCA are needed. Not known whether Steven has them.',
    'Shelf speaker cables Mix5 MAIN OUT L/R → Kali 1/4" TRS inputs: two balanced 1/4" TRS–TRS cables (3–6 ft) needed (plain TS works temporarily at −6 dB).',
    'Sonos Port (or used Connect Gen 2) + second dual RCA cable for turntable + Sonos into Mix5 TAPE IN.',
    'Whether both Kalis, the Mix5 and the turntable/Sonos share one grounded wall outlet / surge strip on the shelf (preferred).',
    'The shelf: how far it is from the wall behind, and whether it is open or an enclosed cubby.',
    'Boundary EQ: DIP 1 up, 2 down, 3 down is a starting point. Confirm by ear, and against the diagram printed on the speaker.',
    'The CleanBox adapter: voltage, AC or DC, current and plug, from its label; and that it fits strip B beside the other bricks (or drops to strip A AC 2).',
    'The knob positions that work: the CleanBox level, and how far above the detent the right Kali ends up (write them down once found).',
    'Whether any hum is audible with the Kalis and Mix5 on outlets across the room from the rig. Not tested yet.',
  ],
};

/**
 * Where the speakers go and what follows from it. Steven's facts are in the lede;
 * everything else is advice and is labelled as a starting point where it is one.
 */
export const MONITOR_ROOM = {
  title: 'Where the Kalis go: a shelf across the room',
  lede: `Steven, Nov 2026: both Kalis go on a shelf about ${F.shelfFt} ft (0.9 m) off the floor, on the opposite side of the room from where he plays guitar, flanking the turntable with the Mackie Mix5, on different outlets from the rig. He plays about ${F.listenLeftFt} ft from the left speaker and about ${F.listenRightFt} ft from the right ("about a right triangle"). At that distance the Kalis are a small room PA and Sonos stereo pair, not near-field monitors, so the equilateral-triangle rule does not apply here.`,
  shelf: [
    `Height: the shelf is about ${F.shelfFt} ft (0.9 m) up and the LP-8 cabinet is ${F.cabinetMm} mm tall, so the tweeter, near the top of the cabinet, sits at about 4 ft (1.2 m): close to seated ear height. An estimate from those two numbers, not a measurement.`,
    'Check the shelf takes about 9 kg per speaker without flexing or rattling, and isolate the turntable from speaker vibration if they share the same surface. Play something bass-heavy and listen for buzzes or needle rumble.',
    'Pull each speaker forward to the shelf\u2019s front edge, so the sound does not bounce off the shelf surface in front of it.',
    'Foam isolation pads underneath: optional, about $15–20 a pair (extra helpful with a turntable between the speakers).',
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
    `Play a centred source (dry guitar) and raise the right Kali\u2019s volume knob above the centre detent until it sits in the middle. Expect about 2–3 dB (${F.listenRightFt} ft against ${F.listenLeftFt} ft works out at about 2.5 dB); the knob goes up to +6 dB. (Or nudge Mix5 CH 2/3 BAL slightly right if you want Sonos/vinyl unshifted in the middle of the room.)`,
    'This is the one exception to "both Kali knobs at the 0 dB detent" in the level steps. The CleanBox Pro cannot do it: its single stereo knob sets both channels.',
    'Headphones (RC-505 PHONES) remain the place to judge stereo detail.',
  ],
  players: [
    'The drummer sits much nearer the left speaker (the Alesis kit plugs straight into Mackie Mix5 CH 4/5 on the shelf with short 1/4" TS cables, or into a Tribit standalone), and a third player (bass or vocals) sits very near the right. Each mostly hears one side.',
    'For jams keep the important parts centred: RC-505 track pans centred, Mix5 BAL centred.',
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
    'Each Kali, the Mackie Mix5, the Sonos Port and the turntable on grounded wall outlet(s) on that side of the room: different outlet(s) from the rig. That is fine because the cross-room feed is balanced.',
    'Preferably both Kalis and the shelf gear share one grounded outlet / surge strip with each other (to confirm).',
  ],
  basis: 'The shelf height, the distances, the Mackie Mix5 and the outlets are Steven\u2019s. The rest is general speaker-placement practice and arithmetic from his distances, not from a Kali document. The EQ and the balance are starting points to set by ear.',
};

/** Gear pages that show the section. */
export const MONITOR_FEED_GEAR = ['cleanbox', 'mackie-mix5', 'kali-lp8'];
