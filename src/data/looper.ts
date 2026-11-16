/**
 * /learn/looper: RC-505mkII looping guide for this rig. Facts come from the
 * Boss Owner's Manual and Parameter Guide (Ver 1.3 and later), written in our
 * own words; anything the manuals do not settle is in `verify` ("verify on the
 * unit"). MC8 buttons are written with btn(), which throws if the plan has no
 * such button, and the bank 2 / bank 36 maps are computed from mc8.ts.
 */
import { BANKS, RC505_ASSIGNS, onPress } from './mc8.ts';
import { btn, btnHere, type CourseLink } from './rig-course.ts';
import { buttonShort } from '../lib/mc8-keys.ts';

export interface LoopBlock {
  title: string;
  text?: string[];
  /** Doing it on the RC-505 itself. */
  hands?: string[];
  /** Doing it from the MC8. */
  feet?: string[];
  items?: string[];
  table?: { head: string[]; rows: string[][] };
  /** Not settled by the manuals: shown as "verify on the unit". */
  verify?: string[];
}

export interface LoopSection {
  id: string;
  title: string;
  intro: string;
  blocks: LoopBlock[];
  links?: CourseLink[];
}

export interface LoopExercise {
  id: string;
  title: string;
  minutes: number;
  steps: string[];
  /** When to tick it. */
  done: string;
}

// ───────────────────────────── MC8 maps ─────────────────────────────

/** What each RC-505 button on a bank does, from the plan and the ASSIGN table. */
export function mc8Map(bank: number): string[][] {
  const b = BANKS.find((x) => x.n === bank);
  if (!b) throw new Error(`no bank ${bank}`);
  const rows = b.presets
    .filter((p) => p.msgs.some((m) => m.device === 'rc505' || m.type === 'Real Time' || m.type === 'MIDI Clock Tap' || m.type === 'Bank Jump'))
    .map((p) => {
      const cc = p.msgs.find((m) => m.device === 'rc505' && onPress(m))?.n;
      const a = RC505_ASSIGNS.find((x) => x.n === cc);
      return [buttonShort(p.key, undefined, bank), p.name, p.purpose, a ? `ASSIGN ${a.n} → ${a.target}` : 'MC8 only'];
    });
  for (const e of b.exp ?? [])
    for (const t of e.targets.filter((x) => x.device === 'rc505')) {
      const a = RC505_ASSIGNS.find((x) => x.n === t.cc)!;
      rows.push([`bank ${bank} EX-P`, e.name, 'Heel = silent, toe = the track’s normal level.', `ASSIGN ${a.n} → ${a.target}`]);
    }
  return rows;
}

const MAP_HEAD = ['Button', 'Name', 'Does', 'RC-505'];

// ───────────────────────────── Sections ─────────────────────────────

export const LOOPER_SECTIONS: LoopSection[] = [
  {
    id: 'orientation',
    title: 'Orientation',
    intro: 'What is on the panel, and what a memory remembers.',
    blocks: [
      {
        title: 'The five tracks',
        items: [
          'REC/PLAY button: records, plays and overdubs (see the cycle below).',
          'STOP button: stops the track. Hold it two seconds or more to clear the track.',
          '[TRACK] button: lit when the track holds a phrase. Press it to open that track’s settings.',
          '[FX] button: effects on (lit) or off for that track.',
          'Slider: the track’s volume.',
          'REC/PLAY colours: red = recording, green = playing, amber = overdubbing, dark = stopped.',
        ],
      },
      {
        title: 'The record–play–overdub cycle',
        text: [
          'On an empty track, REC/PLAY goes record → play → overdub → play → overdub… With the factory REC ACTION (REC→PLAY) the press that closes the first recording starts playback. Set REC ACTION to REC→DUB and that press goes straight into overdubbing instead.',
          'On a track that already holds a phrase, REC/PLAY only toggles between play and overdub.',
        ],
      },
      {
        title: 'The other controls',
        items: [
          'ALL START/STOP: every track at once (the PLAY screen chooses which tracks it affects).',
          'UNDO/REDO: when it is lit, a track’s REC/PLAY button undoes (shows green) or redoes (shows red) that track’s last pass.',
          'TAP TEMPO: opens the tempo screen; knob [4] sets 40.0–300.0. A long press returns to the default tempo. Irrelevant while the RC-505 follows the MC8 clock.',
          'RHYTHM [START/STOP] and [EDIT]: the built-in drums. START/STOP cycles on (lit), off, ready (blinking).',
          'INPUT FX and TRACK FX: four effects each on [A]–[D]; [EDIT] opens the settings, hold [EDIT] to change the FX bank.',
          '[MENU] = system settings; [LOOP] = this memory’s settings (TRACK, REC, PLAY, INPUT FX, TRACK FX, RHYTHM, NAME); [EXIT], [ENTER] and knobs [1]–[4] move through screens.',
          'On the play screen, [ENTER] opens the MIXER. The manual says [EXIT] shows the current track (its STOP button blinks green); on this unit (firmware 1.50, tried 2026-11-15) nothing blinked.',
        ],
      },
      {
        title: 'Saved in a memory, or system-wide',
        table: {
          head: ['Saved per memory (99 of them)', 'System-wide (MENU)'],
          rows: [
            ['The five tracks’ phrases', 'INPUT: gains, noise suppressor, phantom'],
            ['Everything under [LOOP]: TRACK, REC, PLAY, INPUT FX, TRACK FX, RHYTHM, NAME', 'OUTPUT: routing, EQ, master FX'],
            ['The memory tempo', 'MIDI: channel, SYNC CLOCK, SYNC START, THRU'],
            ['The ASSIGN template (bank 2 depends on it)', 'SETUP: AUTO OFF, knob functions, LED colours'],
          ],
        },
        text: ['A recording or edit is lost if you change memory or switch off without WRITE. Memories also cannot be changed while you are off the play screen.'],
        verify: ['Whether the MIXER levels and CTL FUNC are stored per memory or system-wide.'],
      },
    ],
  },
  {
    id: 'first-loop',
    title: 'Your first loop',
    intro: 'Tempo first, then one clean loop, then overdub, undo and clear. Each step is given twice: hands on the RC-505, and feet on MC8 bank 2.',
    blocks: [
      {
        title: 'Set the tempo (the MC8 is the clock)',
        text: [
          'The RC-505 is set to follow MIDI clock (SYNC CLOCK = MIDI), and the MC8 is the only clock source. Its tempo shows up on the RC-505 screen.',
          `Tap the tempo on ${btn(1, 'H')}, or on the TAP button of a genre bank (for example ${btn(31, 'L')}) or ${btn(36, 'G')}. ${btn(30, 'C')} jumps straight to 90 BPM, and song banks set their own tempo on enter.`,
          `${btn(2, 'H')} is the same MC8 tap (since plan v12), so you can set the tempo without leaving the looper bank. Tap before the first recording: a new tempo under recorded loops stretches or drifts them.`,
          'The tempo cannot change while a track is recording or overdubbing.',
        ],
        verify: ['What the RC-505 does when SYNC CLOCK = MIDI and no clock is running (expected: it keeps the memory tempo).'],
      },
      {
        title: 'How long the loop will be',
        text: [
          'Factory settings keep loops on the beat: LOOP SYNC is ON, QUANTIZE is MEASURE and MEASURE is FREE. In practice the first track becomes as many whole bars as you played, with its start and end pulled onto bar lines at the current tempo.',
          'So count yourself in, press on beat 1, play two or four bars, and press again on the next beat 1. A press slightly early or late still lands on the bar.',
          'Once a track exists, recording on another sync track switches to overdub when it reaches the end of the longest track.',
        ],
        verify: [
          'The factory LOOP SYNC MODE (IMMEDIATE, MEASURE or LOOP LENGTH): the guide does not mark a default. Check it under [LOOP] → TRACK.',
          'Where bar 1 falls when the clock comes from the MC8 and SYNC START is OFF (the MC8 Start is not passed to the RC-505). Record a test loop with a click and listen to the seam.',
        ],
      },
      {
        title: 'Record track 1',
        hands: [
          'Load the memory (memory 01 MC8 TEMPLATE holds the template; song memories have it copied in).',
          'Press track 1 REC/PLAY on beat 1: it turns red.',
          'Play four bars.',
          'Press REC/PLAY on the next beat 1: green, the loop plays.',
        ],
        feet: [`${btn(2, 'A')} on beat 1, play, ${btn(2, 'A')} again on the next beat 1.`, 'The bank sends no PC, so it works on whatever memory is loaded.'],
      },
      {
        title: 'Overdub, undo, redo',
        hands: ['Press REC/PLAY while it plays: amber, you are overdubbing. Press again to go back to playing.', 'Undo the last pass: press UNDO/REDO, then that track’s REC/PLAY (green). Press it again (red) to redo.'],
        feet: [`${btn(2, 'A')} toggles overdub on track 1.`, `${btn(2, 'G')} undoes, and presses again redo, on the current track.`],
        verify: ['Tested 2026-11-15: recording a track from bank 2 makes it the current track (undo, stop and the EX-P act on the current track). How the play screen marks the current track is not confirmed yet.'],
      },
      {
        title: 'Stop and clear',
        hands: ['STOP stops a track; ALL START/STOP stops or restarts them all.', 'Hold STOP two seconds or more to clear the track.'],
        feet: [
          `${btn(2, 'J')} stops the current track; press it again and it restarts at once. ${btn(2, 'F')} starts or stops every track.`,
          `The clear is on page 2, out of the way: ${btnHere(2, 'I')} clears the current track, which is the one you recorded last, or the one you picked on page 3.`,
        ],
      },
      {
        title: 'The current track: pick, mark, reverse, stutter',
        text: [
          'Page 2 of bank 2 acts on the current track, and recording a track makes it the current one. So most of the time the track you just recorded is the one these buttons change.',
        ],
        feet: [
          `Another track: ${btnHere(2, 'Q')} to ${btnHere(2, 'U')} make track 1 to 5 current.`,
          `${btnHere(2, 'K')} sets a mark; ${btnHere(2, 'L')} takes the track back to how it was at the mark (a deeper undo).`,
          `${btnHere(2, 'M')} reverses the track until the next press.`,
          `${btnHere(2, 'N')} stutters it (track FX A, BEAT REPEAT) while you hold it; ${btnHere(2, 'V')} switches the same effect on and leaves it on until the next press.`,
        ],
        verify: [
          `Which track ${btn(2, 'R')}, ${btnHere(2, 'S')} and ${btnHere(2, 'T')} pick: the values in between 127 (track 1) and 0 (track 5) were calculated, not tested (/mc8/v12 checks them).`,
          'How the play screen marks the current track: the manual’s blinking STOP button did not show on this unit.',
        ],
      },
      {
        title: 'Bank 2 at a glance',
        table: { head: MAP_HEAD, rows: mc8Map(2) },
      },
    ],
    links: [
      { href: '/mc8#bank-2', label: 'Bank 2 in the plan' },
      { href: '/setup#rc505-assign', label: 'ASSIGN template' },
    ],
  },
  {
    id: 'layering',
    title: 'Layering a song',
    intro: 'A worked example over five tracks: rhythm, bass, Volcas, a pad, then a lead or vocal. Key of E minor, 90 BPM, four bars of Em–C–G–D, one chord per bar.',
    blocks: [
      {
        title: 'Choose the loop length first',
        text: [
          'Track 1 sets the loop. Four bars suits most songs; use two for a fast punk riff and eight for a slow doom riff or a verse with a turnaround.',
          'Shorter tracks are fine: a one-bar drum loop keeps cycling under a four-bar rhythm. If you want every track the same length, set MEASURE to AUTO on each track ([TRACK] → MEASURE): AUTO tracks all take the length of the first one recorded.',
        ],
      },
      {
        title: 'Track 1: rhythm',
        feet: [`${btn(30, 'C')} for 90 BPM, then ${btn(1, 'B')}, or ${btn(1, 'A')} for a clean part.`, `Bank 2: ${btnHere(2, 'A')}, four bars of Em–C–G–D, ${btnHere(2, 'A')} again.`],
      },
      {
        title: 'Track 2: bass',
        feet: [
          `Fake bass: ${btn(36, 'A')}, neck pickup with the tone rolled off. Record with ${btn(36, 'F')}: bank 36 has its own track 1 and 2 buttons, so you never leave the bank. Play roots on beat 1 and 3.`,
          `Real bass on INST 1: ${btn(36, 'M')} sends the bass through the board; record with ${btn(36, 'F')}.`,
          `Back to guitar with ${btn(36, 'B')}.`,
        ],
      },
      {
        title: 'Track 3: Volcas on INST 2',
        text: ['Every track records every input by default, so a track 3 take would also catch any guitar noise. On track 3 open [TRACK] → INPUT and switch INST1 L/R off (turn knob [1] to choose, press it to toggle), leaving INST2 on.'],
        feet: [`${btn(36, 'C')} starts the KeyStep and Volcas on the MC8 clock.`, `Record four bars with ${btn(2, 'C')}. Then ${btn(36, 'D')} stops the Volcas while the loop carries on, or leave them running live.`],
      },
      {
        title: 'Track 4: ambient pad',
        feet: [
          `${btn(1, 'F')}, swell each chord in with EX-P #1 (heel to toe), or hold one chord with ${btn(1, 'P')}.`,
          `Record with ${btn(2, 'D')}, then release FREEZE.`,
        ],
        text: ['Keep the pad lower than the rhythm and pan it a little to one side.'],
      },
      {
        title: 'Track 5: lead or vocal',
        feet: [
          `Lead: ${btn(1, 'C')} and record a melody on ${btn(2, 'E')}, or just play it live over the loop.`,
          'Vocal: the Echo Master on MIC 1 (phantom off). Switch INST1 and INST2 off in track 5’s INPUT so the board is not recorded under the voice.',
        ],
      },
      {
        title: 'Levels and panning',
        items: [
          'Set levels with each track’s PLAY LEVEL ([TRACK] → PLAY LEVEL, 0–200, factory 100) and the sliders. Leave the main parts at 100 and pull the rest down, rather than pushing anything above 100.',
          'A starting mix: rhythm 100, bass 100, Volcas 80–90, pad 70–80, lead or vocal 100.',
          'PAN is on the same screen (L50–CENTER–R50). Bass, lead and vocal centred; rhythm a little left (L20), pad a little right (R20), Volcas wherever there is room.',
          'In bank 2, EX-P #1 rides the current track’s level live: toe = normal, heel = silent.',
        ],
        verify: ['Whether the track slider and PLAY LEVEL are two separate gain stages (the ASSIGN list has both a TRK FADER and a TRK LEVEL target).'],
      },
      {
        title: 'Bank 36 at a glance',
        table: { head: MAP_HEAD, rows: mc8Map(36) },
      },
    ],
    links: [
      { href: '/learn/progressions?p=epic-minor#voicings', label: 'Epic minor voicings' },
      { href: '/learn/synth/rig#looping', label: 'Looping the synths' },
      { href: '/bass#rc505', label: 'Bass into the RC-505' },
    ],
  },
  {
    id: 'adjust',
    title: 'Adjustments',
    intro: 'The settings worth knowing, with the screen they live on. Track settings are per track: press that track’s [TRACK] button (or [LOOP] → TRACK).',
    blocks: [
      {
        title: 'Track, REC and PLAY settings',
        table: {
          head: ['Screen', 'Parameter', 'Factory', 'What it does'],
          rows: [
            ['TRACK', 'PLAY LEVEL', '100', '0–200. The track’s level in the mix.'],
            ['TRACK', 'PAN', 'CENTER', 'L50–R50.'],
            ['TRACK', 'REVERSE', 'OFF', 'Plays the phrase backwards. No more overdubbing once it is on.'],
            ['TRACK', '1SHOT', 'OFF', 'Plays once per press instead of looping (REC/PLAY retriggers). No overdubbing.'],
            ['TRACK', 'START MODE', 'IMMEDIATE', 'FADE fades the track in over the PLAY → FADE TIME.'],
            ['TRACK', 'STOP MODE', 'IMMEDIATE', 'FADE fades out; LOOP plays to the end of the loop, then stops (press STOP again to stop at once).'],
            ['TRACK', 'DUB MODE', 'OVERDUB', 'REPLACE1 / REPLACE2 record over the old part instead of adding to it.'],
            ['TRACK', 'MEASURE', 'FREE', 'FREE = as long as you played; AUTO = same length as the first AUTO track; or a fixed length.'],
            ['TRACK', 'LOOP SYNC', 'ON', 'Keeps the track locked to the others and the tempo.'],
            ['TRACK', 'TEMPO SYNC', 'ON (XFADE)', 'Follows tempo changes; SPEED HALF / NORMAL / DOUBLE.'],
            ['TRACK', 'INPUT', 'all ON', 'Which inputs this track records: MIC1/2, INST1 L/R, INST2 L/R, RHYTHM.'],
            ['REC', 'REC ACTION', 'REC→PLAY', 'REC→DUB rolls the first recording straight into overdubbing.'],
            ['REC', 'QUANTIZE', 'MEASURE', 'Pulls recording start and end onto bar lines (with rhythm, a sync track or MIDI sync).'],
            ['REC', 'AUTO REC', 'OFF', 'Starts recording when you start playing.'],
            ['PLAY', 'FADE TIME IN / OUT', '2 bars', 'Length of START/STOP MODE fades.'],
            ['PLAY', 'ALL START TRK / ALL STOP TRK', 'all ON', `Which tracks ALL START/STOP affect, from the panel and from ${btn(2, 'F')}.`],
            ['PLAY', 'LOOP LENGTH', 'AUTO', 'A fixed loop length for LOOP SYNC MODE = LOOP LENGTH.'],
          ],
        },
        verify: ['How REPLACE1 and REPLACE2 differ: the guide lists both; try each on a scratch track.'],
      },
      {
        title: 'Input FX or Track FX',
        items: [
          'INPUT FX act on what comes in, so the effect is recorded into the loop and cannot be removed later.',
          'TRACK FX act on a track’s playback, so you can change them or switch them off after recording.',
          'Each track’s [FX] button decides whether effects apply to that track at all (lit = on).',
          'The board already supplies drive, modulation and reverb, so use these sparingly: a Track FX filter sweep on the Volca track, or a lo-fi effect on one loop, rather than more reverb.',
        ],
      },
      {
        title: 'Re-recording a part',
        items: [
          `Only the last pass is wrong: undo it (${btn(2, 'G')}).`,
          'The whole part is wrong: clear the track and record it again on the next bar 1.',
          'Keep the timing but replace the notes: set DUB MODE to REPLACE1 or REPLACE2 and overdub over it.',
          'A part that ought to fade instead of stopping dead: STOP MODE FADE on that track.',
        ],
      },
    ],
  },
  {
    id: 'rhythm',
    title: 'Rhythm machine',
    intro: 'The RC-505’s own drums, or the Volca Drum. Pick one per song.',
    blocks: [
      {
        title: 'RC-505 rhythm with the MC8 clock',
        text: [
          'The rhythm plays at the RC-505 tempo, which follows the MC8 clock.',
          `MIDI Start does not reach it (SYNC START is OFF on purpose), so ${btn(1, 'H')} long press and ${btn(36, 'C')} start the Volcas but not the rhythm. Start and stop it with ${btn(2, 'O')} or RHYTHM [START/STOP].`,
          'Factory START TRIG is LOOP START: with the rhythm armed (blinking) it starts when a loop starts. STOP TRIG is LOOP STOP.',
          'Choose the sound under [LOOP] → RHYTHM (or RHYTHM [EDIT]): GENRE, PATTERN, VARIATION, KIT. Set BEAT before recording: it cannot change once a phrase exists.',
        ],
        verify: [
          `How ${btn(2, 'O')} behaves with START TRIG = LOOP START when no loop is running: does it start the rhythm at once, or arm it?`,
          'Where the rhythm level lives on the unit (start with the MIXER screen: [ENTER] on the play screen).',
        ],
      },
      {
        title: 'Or the Volca Drum',
        text: [
          `${btn(36, 'C')} starts the Volca Drum together with the other Volcas on the MC8 clock. Record a bar or two of it onto a track, or leave it running live on INST 2.`,
          'Use the Volca Drum when the synths are in the song (everything starts together); use the RC-505 rhythm for a quick guide beat with guitar only. Never both: two kits, and their starts are not tied.',
        ],
      },
    ],
    links: [
      { href: '/learn/synth/drum#beats', label: 'Volca Drum beats' },
      { href: '/learn/synth/rig#tempo', label: 'Synth tempo' },
    ],
  },
  {
    id: 'saving',
    title: 'Saving',
    intro: 'Anything not written is gone at the next memory change or power-off.',
    blocks: [
      {
        title: 'WRITE',
        hands: [
          'Press [EXIT] and [ENTER] together: the WRITE screen.',
          'Press knob [1] or [2] (WRITE).',
          'Turn the knobs to the destination memory if it is not the current one.',
          'Press [ENTER]. Do not switch off while it shows EXECUTING.',
        ],
        text: ['If the rhythm is playing or armed when you write, the memory is saved with the rhythm on.'],
      },
      {
        title: 'Name it',
        items: ['[LOOP] → NAME: up to 12 characters.', 'Knob [4] moves the cursor, knob [3] picks the character, knob [2] switches case (press: insert a space), knob [1] press deletes.', 'Use the song name, so the screen matches the MC8 bank name.'],
      },
      {
        title: 'Memory number = song bank number',
        items: [
          'Song bank 7 loads memory 07 on enter (the MC8 sends PC 6). Keep that pairing for every song.',
          'WRITE refuses to save onto a memory that already holds a phrase (NOT EMPTY). So the ASSIGN template goes in first: load memory 01 (template, no phrases) and WRITE it to the song’s empty memory before recording there.',
          'To start a song memory from scratch: WRITE screen → knob [3] or [4] (CLEAR), then copy the template in again.',
        ],
        verify: ['Whether saving again into the memory you are in, after adding overdubs to loops it already holds, also shows NOT EMPTY. If it does, write the new take to a spare empty memory first.'],
      },
      {
        title: 'Back up',
        items: ['MENU → USB → STORAGE, then copy the ROLAND folder into exports/rc505/ on the laptop.', 'Do it after changing the template or saving a song you care about.'],
      },
    ],
    links: [
      { href: '/setup#rc505-write', label: 'WRITE step' },
      { href: '/setup#rc505-copy', label: 'Template copy' },
      { href: '/editors#ed-rc505', label: 'Backup' },
    ],
  },
];

// ───────────────────────────── Exercises ─────────────────────────────

export const LOOPER_EXERCISES: LoopExercise[] = [
  {
    id: 'ex-first',
    title: 'One clean loop by hand',
    minutes: 10,
    steps: [`${btn(30, 'C')} for 90 BPM, then ${btn(1, 'A')}.`, 'Record four bars of Em–C–G–D on track 1 with the RC-505 buttons.', 'Let it play four times. Listen to the seam between bar 4 and bar 1.', 'Stop, then hold STOP to clear.'],
    done: 'Three loops in a row with no hiccup at the seam.',
  },
  {
    id: 'ex-feet',
    title: 'The same loop by foot',
    minutes: 10,
    steps: [`Bank 2: ${btnHere(2, 'A')} to record and close, ${btnHere(2, 'J')} to stop, ${btnHere(2, 'I')} to clear.`, 'Hands stay on the guitar the whole time.'],
    done: 'You never looked at the RC-505.',
  },
  {
    id: 'ex-undo',
    title: 'Overdub, undo, decide',
    minutes: 10,
    steps: ['Record a rhythm loop.', `Overdub a single-note line with ${btn(2, 'A')}.`, `Undo it with ${btn(2, 'G')}, listen, redo it, decide which you prefer.`],
    done: 'Undo and redo work from your feet without thinking.',
  },
  {
    id: 'ex-bass',
    title: 'Rhythm plus fake bass',
    minutes: 15,
    steps: [`Track 1 rhythm from bank 2, then ${btn(36, 'A')} and record roots with ${btn(36, 'F')}.`, `${btn(36, 'B')} back to guitar and jam over it.`, 'Balance the two with the sliders.'],
    done: 'The bass sits under the rhythm without boom or mud.',
  },
  {
    id: 'ex-modes',
    title: 'Stop modes and fades',
    minutes: 10,
    steps: ['Set track 2 STOP MODE to FADE, stop it, listen.', 'Set it to LOOP: STOP now waits for the end of the loop.', `Use ${btn(2, 'F')} to stop and restart everything on the downbeat.`],
    done: 'You can end a loop on purpose instead of cutting it.',
  },
  {
    id: 'ex-volca',
    title: 'Loop the Volcas',
    minutes: 15,
    steps: ['On track 3, set INPUT to INST2 only.', `${btn(36, 'C')}, record four bars with ${btn(2, 'C')}.`, `${btn(36, 'D')}: the Volcas stop, the loop keeps going in time.`],
    done: 'The Volca loop stays locked to track 1 for a minute.',
  },
  {
    id: 'ex-pad',
    title: 'Ambient pad and level riding',
    minutes: 10,
    steps: [`Track 4: ${btn(1, 'F')} swells or a ${btn(1, 'P')} freeze.`, 'PAN R20, PLAY LEVEL 70.', 'Back in bank 2, ride the pad level with EX-P #1.'],
    done: 'The pad fills space without masking the rhythm.',
  },
  {
    id: 'ex-rhythm',
    title: 'Rhythm guide vs Volca Drum',
    minutes: 10,
    steps: [`Arm the RC-505 rhythm with ${btn(2, 'O')} and record a loop with it.`, `Clear it, stop the rhythm, and do the same with the Volca Drum (${btn(36, 'C')}).`],
    done: 'You know which one you want for which kind of song.',
  },
  {
    id: 'ex-song',
    title: 'Full song, saved',
    minutes: 20,
    steps: ['WRITE memory 01 into an empty song memory (for example 05).', 'Build the five-track worked example.', 'Name it, WRITE it, switch to another memory and back: it is all there.', 'Back up the ROLAND folder.'],
    done: 'The song reloads intact from its memory.',
  },
  {
    id: 'ex-recover',
    title: 'Recover from a bad take',
    minutes: 10,
    steps: ['Record a deliberately sloppy overdub.', 'Fix it three ways: undo, REPLACE dub mode, clear and re-record on the next bar 1.'],
    done: 'A mistake costs you one loop, not the song.',
  },
];

// ───────────────────────────── Troubleshooting ─────────────────────────────

export const LOOPER_TROUBLE: { id: string; problem: string; checks: string[] }[] = [
  {
    id: 't-drift',
    problem: 'Loops drift against the Volcas',
    checks: ['MENU → MIDI → SYNC CLOCK must be MIDI (it is AUTO from the factory).', 'Keep TEMPO SYNC ON for the tracks.', `The MC8 clock must be running: tap ${btn(1, 'H')}, or enter a song bank that sends its tempo.`],
  },
  {
    id: 't-clock',
    problem: 'The RC-505 tempo does not follow the MC8',
    checks: [
      'The clock travels MC8 MIDI Out → POG3 → LVX → patch bay MIDI 1 → NightSky → RC-505 through each pedal’s Thru: check each link.',
      'The tempo cannot change while a track is recording or overdubbing.',
      'You may be off the play screen: press [EXIT] until you are back.',
      'The MC8 editor’s MIDI Monitor never shows clock: it hides clock bytes, and the MC8 sends clock only to the ports ticked in Controller Settings → General Configuration → MIDI Clock Port Settings (the plan: DIN MIDI only, so not USB). A MIDI Clock Tap press sends no MIDI message of its own either, so TAP looks silent there even when it works. Test on the units instead.',
      `Test: ${btn(30, 'C')} starts the clock at 90 BPM (the BPM on the MC8 screen blinks while it sends clock); the RC-505 play screen should then read 90. Then tap ${btn(1, 'H')} at least three times, evenly: the MC8 averages the last three taps and forgets them after 5 seconds.`,
      'The MC8 BPM blinks but the RC-505 does not follow: the clock stops on the way. POG3 MIDI Thru ON, LVX GLOBALS MIDI OUT = THRU, NightSky globals PRESET 6 red (Through). A KeyStep plugged straight into the RC-505 MIDI IN only proves the RC-505 end.',
    ],
  },
  {
    id: 't-assign',
    problem: 'The ASSIGNs are gone (bank 2 stopped working)',
    checks: [
      'Read the memory number on the play screen first. ASSIGNs are stored per memory, so on another memory they look gone.',
      `The MC8 changes the RC-505 memory only from banks that send a PC on ch 8 on enter: the song banks ${BANKS.filter((b) => b.onEnter?.some((m) => m.device === 'rc505' && m.type === 'PC')).map((b) => b.n).join(', ')} (PC = memory − 1). The bank 4 template still sends PC 0, so entering bank 4 loads memory 01. No other bank sends one, and with Load Last Used Bank on Power Up off the MC8 starts on bank 1, so switching the MC8 on does not change the memory.`,
      'Fix: memory 01 MC8 TEMPLATE holds the template (loaded as files, /mc8/v12); WRITE-copy 01 into each song memory before you record there (/setup#rc505-copy).',
      'Unwritten ASSIGNs are lost on any memory change, including one the MC8 sends: WRITE before you change MC8 banks.',
      'Gone from memory 01 itself: copy it back instead of re-entering 16 ASSIGNs. MENU → USB → STORAGE, copy MEMORY001A.RC0 and MEMORY001B.RC0 (from the MC8 TEMPLATE package on /backups, or from a storage backup’s ROLAND/DATA) onto the RC-505 (nothing else), leave storage mode and power-cycle. That brings back all of memory 01, ASSIGNs included.',
    ],
  },
  {
    id: 't-tails',
    problem: 'Tails are cut at the loop seam or on scene changes',
    checks: [
      'The RC-505 fades the very start and end of a recording slightly: let a chord ring past the end and catch the tail on the next overdub pass (REC ACTION REC→DUB does this automatically).',
      'NightSky Persist and LVX DELAY TRAILS must be on, or scene changes cut the reverb and echoes before they reach the looper.',
      `The ACS1 gate sits before the LVX and NightSky, so it never cuts their tails, but in gated scenes it does cut a quiet Tensor hold before it is recorded. Press the bank\u2019s GATE OFF button first (${btn(3, 'S')} on the TEXTURE bank), or use a gate-off scene such as ${btn(1, 'F')}.`,
    ],
  },
  {
    id: 't-clip',
    problem: 'Clipping or distortion in the loop',
    checks: [
      'INST1 GAIN should be INST and INST2 GAIN LINE (MENU → INPUT → SETUP).',
      'Five tracks at PLAY LEVEL 100 add up: pull the support tracks down rather than pushing any above 100.',
      'Check the ACS1 Volume on loud presets and the swell pedal position.',
    ],
  },
  {
    id: 't-balance',
    problem: 'One side much louder (left/right imbalance)',
    checks: [
      'Isolate it: swap L and R at one stage at a time (Tensor out Y-cable, ACS1 outs, LVX outs, NightSky outs, RC-505 inputs). If the quiet side follows the swap, the problem is upstream of that point; if it stays put, it is downstream.',
      'Rule out the cables and pedals with a known-stereo source: PC stereo audio through the same TRS → 2× TS Y into the ACS1 should come out balanced.',
      'Tensor (the usual cause): web editor (Chrome, USB) → Config → Input/Output Configuration = Mono In / Stereo Out, Bypass Mode = Auto → Save. A stereo-input mode with the mono POG3 feed grounds the right input, so the right side loses signal. Steven’s used unit arrived set that way.',
    ],
  },
  {
    id: 't-start',
    problem: 'A track will not start or record',
    checks: [
      'Bank 2 does nothing at all: this memory has no ASSIGN template (copy from memory 01), or RX CH CTL is not 8.',
      'It waits a moment: with LOOP SYNC the track starts on the next bar line. That is normal.',
      '1SHOT is on (it plays once and stops), or STOP MODE LOOP is waiting for the end of the loop.',
      'REVERSE or 1SHOT tracks cannot overdub.',
    ],
  },
  {
    id: 't-rhythm',
    problem: 'The rhythm will not start with the synths',
    checks: [`By design: SYNC START is OFF, so MIDI Start does not reach it. Use ${btn(2, 'O')}.`],
  },
];

/** Every "verify on the unit" item, for the summary at the end of the page. */
export const LOOPER_VERIFY: string[] = LOOPER_SECTIONS.flatMap((s) => s.blocks.flatMap((b) => b.verify ?? []));
