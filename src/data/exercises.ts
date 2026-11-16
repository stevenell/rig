/**
 * /learn/exercises: hands-on walkthroughs, one step at a time, at the board.
 * Each step says what to press and on which device, what you should hear, and
 * a few branches ("try this instead", "if it sounds muddy"). No notation, no
 * quizzes. MC8 buttons are written with btn(), which throws if the plan has no
 * such button; RC-505 and pedal control names come from looper.ts and the
 * rig course. Anything the manuals do not settle is in `verify`.
 *
 * Ticks are stored on the server (rig_checks, list "exercises"), keyed
 * `<exercise id>/<step id>`. Ids are permanent: never rename one without
 * adding old → new to CHECK_ALIASES in src/lib/checks.ts, or it un-ticks.
 */
import { LVX } from './lvx.ts';
import { BANKS } from './mc8.ts';
import { btn, btnHere, type CourseLink } from './rig-course.ts';
import { MC8_PAGE_UP } from '../lib/mc8-keys.ts';

export type ExerciseTrack = 'guitar' | 'synth' | 'vocals';

export interface TrackInfo {
  id: ExerciseTrack;
  label: string;
  ready: boolean;
  blurb: string;
  /** Where to go meanwhile, for the tracks that are not written yet. */
  meanwhile?: CourseLink[];
}

export const TRACKS: TrackInfo[] = [
  { id: 'guitar', label: 'Guitar', ready: true, blurb: 'One loop, built up over nine sessions: fake bass, rhythm, lead, ambience, modulation, glitches, arrangement, saving.' },
  {
    id: 'synth',
    label: 'Synths',
    ready: false,
    blurb: 'Coming later: the same arc with the KeyStep and the Volcas on RC-505 INST 2.',
    meanwhile: [
      { href: '/learn/synth', label: 'Keys & synth' },
      { href: '/learn/synth/rig#looping', label: 'Looping the synths' },
    ],
  },
  {
    id: 'vocals',
    label: 'Vocals',
    ready: false,
    blurb: 'Coming later: voice through the Echo Master on MIC 1, layered over a guitar loop.',
    meanwhile: [{ href: '/learn/looper#layering', label: 'Track 5: lead or vocal' }],
  },
];

export interface ExBranch {
  /** "If it sounds muddy", "Try instead". */
  when: string;
  then: string;
}

export interface ExStep {
  id: string;
  /** Which device your hands or feet are on: "MC8 · bank 36", "RC-505", "Guitar", "Elipse". */
  on: string;
  /** What to do, in one or two sentences. */
  do: string;
  /** What you should hear or see. */
  hear?: string;
  /** One-line why. */
  why?: string;
  branches?: ExBranch[];
}

export interface Exercise {
  id: string;
  track: ExerciseTrack;
  title: string;
  minutes: number;
  /** One line: what you walk away with. */
  goal: string;
  /** Where to start if you are not carrying on from the previous exercise. */
  startFrom: string;
  steps: ExStep[];
  /** When to call it done. */
  done: string;
  /** Not settled by the manuals: shown as "verify on the unit". */
  verify?: string[];
  links?: CourseLink[];
}

export const EXERCISES: Exercise[] = [
  {
    id: 'slow-bass',
    track: 'guitar',
    title: 'A fake bass loop, very slow',
    minutes: 15,
    goal: 'A two-note bass loop on RC-505 track 1, played at a tempo that is deliberately too slow.',
    startFrom: 'Fresh: board on, guitar in, RC-505 on memory 01 (the template, empty: every TRACK button unlit).',
    steps: [
      {
        id: 'bank',
        on: 'MC8',
        do: `Go to bank 30 SETUP (bank up or down with C+D / A+B), go to page 2 (${MC8_PAGE_UP} together), and press ${btn(30, 'N')}.`,
        hear: 'The MC8 screen shows bank 36 BASS.',
        why: 'Bank 36 has the fake bass, tap tempo and RC-505 track buttons on one page, so you never leave it.',
      },
      {
        id: 'tap',
        on: 'MC8 · bank 36',
        do: `Tap ${btn(36, 'G')} four times, slowly, as if counting a funeral march. Aim for around 60 BPM.`,
        hear: 'The RC-505 screen shows the new tempo.',
        why: 'The MC8 is the clock. The RC-505 follows it, so the first loop is cut to this tempo.',
        branches: [{ when: 'The RC-505 tempo does not change', then: 'Press [EXIT] on the RC-505 until you are on the play screen, then tap again.' }],
      },
      {
        id: 'sound',
        on: 'MC8 · bank 36 + guitar',
        do: `Press ${btn(36, 'A')}. Switch to the neck pickup and roll the tone knob most of the way off.`,
        hear: 'A round, low note an octave down. No reverb, no drive.',
        why: 'The POG3 drops the dry guitar and keeps only the octave below.',
        branches: [
          { when: 'If it sounds thin or boxy', then: `Press ${btn(36, 'L')}: guitar cab sims cut the low end a bass needs. Press it again later.` },
          { when: 'If it growls or buzzes', then: 'Turn the POG3 FILTER knob down until the note goes round.' },
        ],
      },
      {
        id: 'riff',
        on: 'Guitar',
        do: 'Find a slow two-note riff: a low root (the open low string is easiest), and a second note a few frets up or on the next string. One note per beat or slower. Play it around a few times without recording.',
        hear: 'It should feel almost too slow to bear. That is the point.',
      },
      {
        id: 'record',
        on: 'MC8 · bank 36',
        do: `Count four beats in your head. On beat 1 press ${btn(36, 'E')}, play two or four bars of the riff, press ${btn(36, 'E')} again on the next beat 1.`,
        hear: 'Track 1 goes red while recording, then green: the loop plays.',
        why: 'The RC-505 pulls the start and end onto bar lines, so a press slightly early or late still lands.',
        branches: [
          { when: 'The loop hiccups at the seam', then: `Press ${btn(36, 'K')}, then go to bank 2 and clear it with ${btn(2, 'I')}: it clears the current track, and recording track 1 made it current. Back to bank 36 and record again; let the last note ring into the press.` },
          { when: 'Try instead', then: 'Record by hand: track 1 REC/PLAY on the RC-505 itself. Same result, but your hand leaves the guitar.' },
        ],
      },
      {
        id: 'listen',
        on: 'Ears',
        do: 'Let it go round at least four times. Do not touch anything.',
        hear: 'A steady, slow, round bass loop. If one note is louder than the other, that is fine for now.',
      },
      {
        id: 'overdub',
        on: 'MC8 · bank 36',
        do: `Optional: press ${btn(36, 'E')} while it plays (amber = overdub), add one extra low note somewhere, press ${btn(36, 'E')} again. Do not like it? ${btn(36, 'J')} takes it away; press again to bring it back.`,
        hear: 'The extra note appears and disappears with undo and redo.',
      },
    ],
    done: 'A bass loop goes round four times with no click at the seam. Leave it playing for the next exercise.',
    links: [
      { href: '/gear/pog3/settings', label: 'POG3 presets' },
      { href: '/mc8#bank-36', label: 'Bank 36' },
    ],
  },
  {
    id: 'too-slow',
    track: 'guitar',
    title: 'That’s too slow: fix the tempo',
    minutes: 15,
    goal: 'Speed a finished loop up from the MC8, know when to re-record instead, and hear what follows the clock and what does not.',
    startFrom: 'The slow bass loop from exercise 1, playing on track 1.',
    steps: [
      {
        id: 'feel',
        on: 'Guitar',
        do: `Press ${btn(36, 'B')} and strum along over the bass for a minute.`,
        hear: 'Everything drags. You want it faster.',
      },
      {
        id: 'playing',
        on: 'RC-505',
        do: 'Check track 1 is green (playing), not amber or red.',
        why: 'The RC-505 refuses tempo changes while a track is recording or overdubbing.',
      },
      {
        id: 'tap-faster',
        on: 'MC8 · bank 36',
        do: `Tap ${btn(36, 'G')} four times at the pace you actually want. Try something near 90 BPM.`,
        hear: 'The RC-505 tempo jumps and the bass loop speeds up to match, without you re-recording it.',
        why: 'TEMPO SYNC is ON for every track by default: a track stretches to follow the clock.',
        branches: [
          { when: 'If it sounds smeared, warbly or grainy', then: 'That is the stretch. Big jumps stretch more; try a smaller step, or re-record (next step).' },
          { when: 'Overshot?', then: 'Tap again, slower. You can nudge it as many times as you like while nothing is recording.' },
        ],
      },
      {
        id: 're-record',
        on: 'MC8 · bank 2, then 36',
        do: `Re-record at the new tempo: in bank 2 press ${btnHere(2, 'Q')}, then ${btnHere(2, 'I')} to clear track 1. Back in bank 36, ${btn(36, 'A')}, then record the riff on ${btn(36, 'E')}.`,
        hear: 'A clean loop at the new tempo. Compare it in your head with the stretched one.',
        why: 'A re-recorded take always sounds tighter than a stretched one. Stretching is for trying tempos; re-recording is for keeping.',
      },
      {
        id: 'seq',
        on: 'MC8 · bank 1, then 3',
        do: `Press ${btn(1, 'F')}, bank up to 3 TEXTURE and press ${btn(3, 'H')}. Hold a chord.`,
        hear: 'The NightSky sequencer steps in time with the loop.',
        branches: [{ when: 'Then', then: `Back in bank 1, tap ${btn(1, 'H')} a little faster: the sequencer, the LVX tape echoes and the RC-505 all follow. Press ${btn(3, 'H')} again to stop it.` }],
      },
      {
        id: 'not-clocked',
        on: 'Ears',
        do: 'Notice what did not change: the Elipse speed and the Tensor.',
        why: 'The Elipse is on tap mode and the Tensor ignores clock. Only the RC-505, the LVX delay times, the NightSky sequencer and the synths follow the MC8.',
        branches: [{ when: 'If the Elipse suddenly runs double or half speed', then: `Press ${btn(30, 'B')}.` }],
      },
      {
        id: 'swell',
        on: 'MC8 · bank 1 + EX-P #1',
        do: `Adjust with your feet: press ${btn(1, 'A')}, heel down on EX-P #1, strum a chord and rock to toe.`,
        hear: 'The chord fades in like a violin. In bank 1 the pedal is a volume swell.',
        why: 'EX-P #1 changes job with the bank: swell in bank 1, track level in bank 2, Tensor morph in bank 3.',
      },
    ],
    done: 'You changed the loop tempo twice without breaking it, and re-recorded once.',
    verify: [
      'Which stretch method TEMPO SYNC uses on this unit (the guide shows ON (XFADE)): does a big tempo jump keep the pitch?',
      'What track TEMPO SYNC SPEED HALF / DOUBLE does to the pitch of a recorded phrase. Try it on a scratch track before relying on it.',
    ],
    links: [
      { href: '/learn/looper#first-loop', label: 'Tempo and loop length' },
      { href: '/chain', label: 'Clock chain' },
    ],
  },
  {
    id: 'rhythm',
    track: 'guitar',
    title: 'A rhythm layer on track 2',
    minutes: 15,
    goal: 'A crunch rhythm part on track 2, balanced against the bass with the sliders.',
    startFrom: 'A bass loop on track 1 at a tempo you like (exercises 1–2, quick version is fine).',
    steps: [
      {
        id: 'sound',
        on: 'MC8 · bank 1',
        do: `Press ${btn(1, 'B')}.`,
        hear: 'A driven amp, room reverb.',
        branches: [
          { when: 'Try instead', then: `${btn(1, 'D')} for a fuzzier wall, or ${btn(1, 'A')} for a clean part.` },
          { when: 'Want a genre flavour?', then: `${btn(33, 'A')} for grunge, or ${btn(35, 'A')} for punk. Each genre bank has its own TAP and HOME< button.` },
        ],
      },
      {
        id: 'find',
        on: 'Guitar',
        do: 'Play along with the bass: one chord per bar, or two chords that alternate. Strum, chug, or let chords ring. Pick whatever feels good after a few rounds.',
        why: 'Simple wins here. The bass already says where the root is.',
      },
      {
        id: 'record',
        on: 'MC8 · bank 2',
        do: `Bank up to 2 LOOPER. On a beat 1 press ${btn(2, 'B')}, play one full pass of the loop, and press ${btn(2, 'B')} again at the end.`,
        hear: 'Track 2 goes red, then green. The bass and rhythm loop together.',
        why: 'A new track rolls into overdub when it reaches the end of the longest track, so if it already turned amber your second press just drops it to play.',
      },
      {
        id: 'balance',
        on: 'RC-505',
        do: 'Pull track 1 and track 2 sliders to about halfway, then raise each until neither hides the other.',
        hear: 'You can hear both the bass notes and the strum.',
        branches: [
          { when: 'If it sounds muddy', then: 'Bass slider down a little first. Then try the rhythm higher up the neck, or palm-mute it.' },
          { when: 'If it is too loud overall', then: 'Pull sliders down rather than pushing anything up. Leave headroom for three more tracks.' },
        ],
      },
      {
        id: 'ride',
        on: 'MC8 · bank 2 + EX-P #1',
        do: 'Rock EX-P #1 from toe to heel and back during a loop.',
        hear: 'The track you last recorded (track 2) fades down and back up.',
        why: 'In bank 2 the pedal rides the current track’s level: toe = normal, heel = silent.',
      },
      {
        id: 'pan',
        on: 'RC-505',
        do: 'Optional: press track 2’s [TRACK] button and set PAN to about L20.',
        hear: 'The rhythm moves a little left; the bass stays centred.',
      },
    ],
    done: 'Bass and rhythm loop together and you can hear both.',
    verify: ['Tested 2026-11-15: recording a track from bank 2 makes it the current track (the EX-P and undo act on the current track). How the play screen marks the current track is not confirmed yet.'],
    links: [{ href: '/learn/looper#layering', label: 'Layering a song' }],
  },
  {
    id: 'lead',
    track: 'guitar',
    title: 'A lead over it: overdub, undo, redo',
    minutes: 15,
    goal: 'A short lead phrase on track 3, a second pass overdubbed on top, and undo/redo used to decide.',
    startFrom: 'Bass and rhythm looping on tracks 1 and 2.',
    steps: [
      {
        id: 'sound',
        on: 'MC8 · bank 1',
        do: `Press ${btn(1, 'C')}.`,
        hear: 'More drive, more level, a lead plate reverb.',
        branches: [
          { when: 'Try instead', then: `${btn(33, 'C')} adds a POG3 octave up to the lead; ${btn(1, 'E')} is a clean organ-ish octave sound.` },
          { when: 'Want a harmony?', then: `${btn(32, 'M')} adds a POG3 fifth under the dry note.` },
        ],
      },
      {
        id: 'noodle',
        on: 'Guitar',
        do: 'Play over the loop live for a few rounds without recording. Look for a short phrase: three or four notes, with space after them.',
        why: 'Leaving space is what makes a loop lead sound like a hook instead of a solo.',
      },
      {
        id: 'record',
        on: 'MC8 · bank 2',
        do: `Record the phrase on track 3 with ${btn(2, 'C')}: press on a beat 1, play, press again at the end of the loop.`,
        hear: 'Your phrase comes round every loop.',
        branches: [{ when: 'If the last note gets cut at the seam', then: 'Let it ring past your second press: the RC-505 fades the very end slightly, and the next pass picks up the tail.' }],
      },
      {
        id: 'overdub',
        on: 'MC8 · bank 2',
        do: `Press ${btn(2, 'C')} again (amber) and add an answer: a second short phrase in the gap. Press ${btn(2, 'C')} to go back to playing.`,
        hear: 'Call and response on one track.',
        why: 'Overdub adds to the same track: quick, but the two parts can never be separated. A new track keeps them apart for mixing and muting.',
      },
      {
        id: 'undo',
        on: 'MC8 · bank 2',
        do: `Press ${btn(2, 'G')}: the answer disappears. Press it again: it comes back. Listen to each version twice and keep the one you like.`,
        hear: 'Undo goes back exactly one pass; redo puts it back.',
      },
      {
        id: 'boost',
        on: 'MC8 · bank 1',
        do: `Play live over the loop and toggle ${btn(1, 'O')} on a phrase you want to jump out.`,
        hear: 'The boost lifts the lead above the loop.',
      },
    ],
    done: 'Track 3 holds a phrase you would keep, and undo/redo is in your feet.',
    links: [{ href: '/learn/looper#adjust', label: 'Re-recording a part' }],
  },
  {
    id: 'ambience',
    track: 'guitar',
    title: 'Ambience: swells, a frozen pad, a build',
    minutes: 20,
    goal: 'A pad on track 4 from volume swells or a frozen chord, and a four-loop build on top of everything.',
    startFrom: 'Three tracks looping (bass, rhythm, lead), or just the bass loop.',
    steps: [
      {
        id: 'sound',
        on: 'MC8 · bank 1',
        do: `Press ${btn(1, 'F')}.`,
        hear: 'A big NightSky pad with a slow vibe. The LVX and the desk NightSky come after the ACS1 gate, so their tails always ring.',
      },
      {
        id: 'tape-echo',
        on: 'MC8 · bank 1 + LVX',
        do: `Still on ${btn(1, 'F')}: play a few sparse notes and leave space after each one. Toggle ${btn(1, 'U')} off and on to hear the LVX part alone.`,
        hear: `Warm, wobbly tape repeats (LVX ${LVX.tape} TAPE ECHO) smearing into the pad. With the LVX off the pad is still there, but drier and less rhythmic.`,
        why: 'The repeats follow the MC8 clock, so they land in time with the loop.',
      },
      {
        id: 'swell',
        on: 'MC8 · bank 1 + EX-P #1',
        do: 'Heel down on EX-P #1. Strum a chord, then rock slowly to toe. Do it on each chord change in the loop.',
        hear: 'Chords bloom in with no pick attack.',
      },
      {
        id: 'record-swells',
        on: 'RC-505 + EX-P #1',
        do: 'Stay in bank 1. On a beat 1 press track 4 REC/PLAY on the RC-505 by hand, swell through one pass, and press it again at the end.',
        why: 'The swell lives in bank 1 and the track buttons in bank 2, so one hand on the RC-505 saves a bank change.',
        branches: [
          {
            when: 'Try instead: a frozen pad',
            then: `Strum one chord, press ${btn(1, 'P')} to freeze it, bank up and record a pass with ${btn(2, 'D')}, then bank down and press ${btn(1, 'P')} to release.`,
          },
        ],
      },
      {
        id: 'level',
        on: 'RC-505',
        do: 'Set track 4 lower than the rhythm: slider around two-thirds, or [TRACK] → PLAY LEVEL about 70, PAN about R20.',
        hear: 'The pad fills the space behind the other parts without covering them.',
        branches: [{ when: 'If it washes everything out', then: 'Lower the slider further, or re-record with fewer, longer swells.' }],
      },
      {
        id: 'shimmer',
        on: 'MC8 · bank 1',
        do: `Play live over the loop with ${btn(1, 'Q')}, then ${btn(1, 'S')}.`,
        hear: 'Octaves above the chord bloom in slowly (shimmer), then a fifth-and-octave organ pad.',
      },
      {
        id: 'texture',
        on: 'MC8 · bank 3',
        do: `Bank up to 3 TEXTURE. Hold a chord, press ${btn(3, 'F')}, then ${btn(3, 'G')}.`,
        hear: 'The reverb sustains endlessly, then morphs.',
        branches: [{ when: 'Then', then: `Press ${btn(3, 'F')} and ${btn(3, 'G')} again to let go.` }],
      },
      {
        id: 'build',
        on: 'RC-505 + MC8',
        do: `A build, over four loops: pull every slider down except the bass. Each loop, raise one more track on beat 1. On the fourth loop, play live with ${btn(1, 'Q')} or ${btn(1, 'C')} plus ${btn(1, 'O')}.`,
        hear: 'The loop grows from almost nothing to everything.',
        why: 'A build is just adding one thing per loop. The sliders are the quickest way to do it.',
      },
    ],
    done: 'Track 4 holds a pad that sits behind the rest, and you can build from bass alone to full in four loops.',
    links: [
      { href: '/gear/nightsky', label: 'NightSky' },
      { href: '/gear/lvx/presets#slot-84', label: 'LVX TAPE ECHO' },
      { href: '/expression', label: 'Expression pedals' },
    ],
  },
  {
    id: 'modulation',
    track: 'guitar',
    title: 'Modulation playground on track 5',
    minutes: 20,
    goal: 'The same short phrase recorded several ways on track 5, and one version you keep.',
    startFrom: 'Any loop on tracks 1–4. Track 5 empty.',
    steps: [
      {
        id: 'phrase',
        on: 'MC8 · bank 33 + guitar',
        do: `Go to bank 33 with ${btn(30, 'K')}, and press ${btn(33, 'D')}. Pick a simple clean phrase: a slow arpeggio across one chord, two bars long. Play it the same way each time from here on.`,
        hear: 'Clean amp with the Elipse Classic Chorus.',
      },
      {
        id: 'chorus',
        on: 'MC8 · bank 2',
        do: `Record it on track 5 with ${btn(2, 'E')}. Listen for two loops.`,
        hear: 'Shimmering, slightly widened clean guitar.',
      },
      {
        id: 'vibe',
        on: 'MC8 · bank 2, then 34',
        do: `Clear track 5 (just recorded, so current) with ${btn(2, 'I')}. Go to bank 34 with ${btn(30, 'L')}, press ${btn(34, 'D')} for the 60s Vibe, and record the same phrase again on ${btn(2, 'E')}.`,
        hear: 'A throbbier, more seasick swirl than the chorus.',
        why: 'Same notes, different movement: you hear the effect, not the part.',
      },
      {
        id: 'knobs',
        on: 'Elipse',
        do: 'Without recording, play the phrase live over the loop and turn the Elipse knobs: MOOD through its zones, then SPEED from slow to fast, DEPTH up, SWIRL past halfway.',
        hear: 'MOOD changes the kind of modulation (tremolo, rotary, chorus, flanger, phaser, vibe, vibrato). SWIRL’s second half adds drive.',
        why: 'Knob tweaks are not saved: pressing a scene puts the stored sound back.',
        branches: [
          { when: 'If the speed suddenly doubles or halves', then: `Press ${btn(30, 'B')}: the Elipse subdivision survives power cycles.` },
          { when: 'Found one you like?', then: `Clear track 5 with ${btn(2, 'I')} and record it on ${btn(2, 'E')}.` },
        ],
      },
      {
        id: 'tensor',
        on: 'MC8 · bank 1, then 3',
        do: `Press ${btn(1, 'F')}, bank up to 3 TEXTURE, and rock EX-P #1 slowly while you play the phrase.`,
        hear: 'The Tensor morphs between its preset’s heel and toe settings: warped, tape-like movement.',
      },
      {
        id: 'stereo',
        on: 'MC8 · bank 29 (headphones or both monitors)',
        do: `Bank up to 29 STEREO. Play the phrase live over ${btn(29, 'A')}, then ${btn(29, 'B')}, then ${btn(29, 'C')}.`,
        hear: 'Echoes bouncing left and right (ping-pong), then the whole guitar pulsing (tremolo), then sweeping from side to side (auto-pan). All three follow the MC8 clock.',
        why: 'Stereo movement disappears in mono: listen on both sides, or it sounds like a plain delay and a plain tremolo.',
        branches: [{ when: 'Found one you like?', then: 'Record it with track 5 REC/PLAY on the RC-505 by hand, so you stay in bank 29.' }],
      },
      {
        id: 'nightsky',
        on: 'MC8 · bank 3',
        do: `Still in bank 3: press ${btn(3, 'H')}, the NightSky sequencer in time with the loop, or ${btn(3, 'G')}, and play the phrase into it.`,
        hear: 'The reverb itself moves: rhythmic steps with SEQ, a slow shift with MORPH.',
        branches: [{ when: 'Hands free?', then: 'The NightSky sits on the desk beside the RC-505: turn its SIZE/PITCH or DECAY while the sequence runs. Re-pressing a scene puts the stored sound back.' }],
      },
      {
        id: 'keep',
        on: 'RC-505',
        do: 'Pick your favourite version, record it on track 5, and set its slider so it sits with the rest. Toggle the slider down and up to hear what it adds.',
      },
    ],
    done: 'Track 5 holds one modulated version you chose by ear, out of at least three tried.',
    links: [
      { href: '/learn/rig#l-elipse', label: 'Elipse lesson' },
      { href: '/learn/rig#l-tensor', label: 'Tensor lesson' },
      { href: '/learn/rig#l-lvx', label: 'LVX lesson' },
    ],
  },
  {
    id: 'glitch',
    track: 'guitar',
    title: 'Glitches elsewhere',
    minutes: 20,
    goal: 'Tensor reverse, stutter and holds and LVX grain repeats played over the loop and overdubbed onto one track, plus an RC-505 Track FX on another.',
    startFrom: 'A loop with at least a rhythm (track 2) and a lead (track 3).',
    steps: [
      {
        id: 'random',
        on: 'MC8 · bank 1',
        do: `Press ${btn(1, 'G')} and play short stabs over the loop.`,
        hear: `Random, reversed Tensor fragments, chopped into stuttering grains by LVX ${LVX.glitch} GLITCH, into a dark reverb.`,
      },
      {
        id: 'grains',
        on: 'MC8 · bank 29',
        do: `Bank up to 29 STEREO and press ${btn(29, 'I')}: the same LVX ${LVX.glitch} GLITCH preset over the clean amp, no Tensor. Rock EX-P #1 while you play, then try ${btn(29, 'J')}.`,
        hear: 'Grain repeats alone: more stuck-buffer repeats toward toe. REVERSE turns every note into a backwards swell.',
        why: 'The LVX grains follow the MC8 clock; the Tensor does not. Together they glitch both in and out of time.',
      },
      {
        id: 'hold',
        on: 'MC8 · bank 3',
        do: `Bank up to 3 TEXTURE. Play a short phrase and hold ${btn(3, 'A')}; release it to let go.`,
        hear: 'The Tensor captures what you just played and keeps repeating it.',
      },
      {
        id: 'mangle',
        on: 'MC8 · bank 3',
        do: `With a capture going: ${btn(3, 'K')}, then ${btn(3, 'L')}, then ${btn(3, 'M')}. Hammer ${btn(3, 'D')} for stutter. ${btn(3, 'J')} goes back to live.`,
        hear: 'Backwards, an octave down, an octave up, and retriggered chops.',
        why: 'The Tensor does not follow the clock, so its stutters land by ear. That looseness is the glitch.',
        branches: [{ when: 'Try instead', then: `Loop on the Tensor itself: ${btn(3, 'B')} to record, ${btn(3, 'C')} to overdub, ${btn(3, 'I')} to stop.` }],
      },
      {
        id: 'print',
        on: 'RC-505 + MC8 · bank 3',
        do: 'Overdub a glitch pass onto track 3: press track 3 REC/PLAY on the RC-505 by hand (amber), glitch with your feet for one pass, press it again.',
        hear: 'The lead now has glitches baked into it.',
        branches: [{ when: 'Hate it?', then: `Bank down, bank up to 2 LOOPER and press ${btn(2, 'G')}: the glitch pass is gone.` }],
      },
      {
        id: 'track-fx',
        on: 'RC-505',
        do: 'Track FX on the rhythm: switch track 2’s [FX] button on (lit) and the other tracks’ [FX] off. Press a TRACK FX button [A]–[D] and listen; [EDIT] shows which effect it is and lets you change it.',
        hear: 'Only track 2 changes. Turning the effect off brings the original back.',
        why: 'TRACK FX act on playback, so nothing is recorded: safe to experiment. INPUT FX would be printed into the next recording.',
        branches: [{ when: 'Looking for a glitchy one', then: 'Page through the effect types in [EDIT] for anything rhythmic or broken-sounding (slicers, repeats, filters, lo-fi). Hold [EDIT] to switch to another FX bank.' }],
      },
      {
        id: 'reverse',
        on: 'RC-505',
        do: 'Optional: press track 2’s [TRACK] button and set REVERSE to ON for a few loops, then OFF.',
        hear: 'The rhythm plays backwards, still in time.',
        why: 'A reversed track cannot be overdubbed until REVERSE is off again.',
      },
    ],
    done: 'One track has a glitch you kept, and you switched a Track FX on and off in time with the loop.',
    verify: ['Which effects the factory TRACK FX banks hold on this unit, and which one works best as a stutter or slicer on a rhythm loop. Note it on the RC-505 gear page.'],
    links: [
      { href: '/learn/rig#l-tensor', label: 'Tensor lesson' },
      { href: '/gear/lvx/presets#slot-89', label: 'LVX GLITCH recipe' },
      { href: '/learn/looper#adjust', label: 'Input FX or Track FX' },
    ],
  },
  {
    id: 'arrange',
    track: 'guitar',
    title: 'Arrangement: build, drop, ending',
    minutes: 20,
    goal: 'Play the five-track loop as a piece: an intro, a drop, a return and a proper ending.',
    startFrom: 'Three to five tracks recorded.',
    steps: [
      {
        id: 'fades',
        on: 'RC-505',
        do: 'Set the pad track (track 4) START MODE and STOP MODE to FADE: press its [TRACK] button and change both.',
        hear: 'Nothing yet. From now on track 4 fades in and out over two bars instead of cutting.',
      },
      {
        id: 'intro',
        on: 'RC-505',
        do: 'Stop every track except the bass with their STOP buttons. Then bring tracks in one per loop: press each track’s REC/PLAY on a beat 1.',
        hear: 'A stopped track waits for the next bar line before starting. Track 4 fades in.',
        branches: [{ when: 'If a track goes amber instead of green', then: 'It was already playing and is now overdubbing: press it again straight away.' }],
      },
      {
        id: 'drop',
        on: 'RC-505',
        do: 'A drop: at the end of a loop, pull every slider down except the bass. Play one loop over the bass alone, then push them all back up on beat 1.',
        hear: 'The space, then everything slamming back in.',
        why: 'Sliders mute instantly and never stop the tracks, so nothing drifts or waits for a bar.',
        branches: [{ when: 'Try instead', then: `Stop the lead with ${btn(2, 'J')} right after recording it (if it is still the current track), or set a track’s STOP MODE to LOOP so it finishes its pass before stopping.` }],
      },
      {
        id: 'live',
        on: 'MC8 · bank 1',
        do: `Over the drop, play something live: ${btn(1, 'C')} with ${btn(1, 'O')}, or ${btn(1, 'F')} with swells.`,
        hear: 'Your live part on top, loops underneath.',
      },
      {
        id: 'ending',
        on: 'MC8 · bank 2',
        do: `End it: press ${btn(2, 'F')} on a beat 1.`,
        hear: 'Everything stops together; the pad fades out.',
        branches: [
          { when: 'Try instead', then: 'Fade out instead: set every track’s STOP MODE to FADE first, or ride the current track down with EX-P #1 in bank 2.' },
          { when: 'Restart', then: `${btn(2, 'F')} again starts every track together from the top.` },
        ],
      },
      {
        id: 'run',
        on: 'Everything',
        do: 'Play the whole thing through once without stopping: intro, full loop, drop, live part, return, ending. Two to four minutes.',
      },
    ],
    done: 'One run-through from intro to ending without having to stop and fix anything.',
    verify: [
      'Pressing REC/PLAY on a stopped track that holds a phrase: confirm it starts playback (on the next bar) and does not overdub.',
      'What ALL START/STOP does when some tracks are playing and some are stopped.',
    ],
    links: [{ href: '/learn/looper#adjust', label: 'START / STOP MODE' }],
  },
  {
    id: 'save',
    track: 'guitar',
    title: 'Keep it: save and record the result',
    minutes: 15,
    goal: 'The loop saved to its own RC-505 memory, backed up, and an audio copy of a run-through.',
    startFrom: 'A loop you want to keep, still unsaved in memory 01.',
    steps: [
      {
        id: 'name',
        on: 'RC-505',
        do: '[LOOP] → NAME: give it a short name (up to 12 characters). Knob [4] moves the cursor, knob [3] picks the character.',
      },
      {
        id: 'write',
        on: 'RC-505',
        do: 'Press [EXIT] and [ENTER] together, press knob [1] (WRITE), turn to an empty memory number in the 90s, press [ENTER]. Do not switch off while it shows EXECUTING.',
        why: 'Writing to a new memory leaves memory 01 as the plain template; your unsaved changes there vanish on the next memory change.',
        branches: [{ when: 'If it says NOT EMPTY', then: 'That memory already holds a recording. Pick another number and try again; nothing is lost.' }],
      },
      {
        id: 'check',
        on: 'RC-505',
        do: 'Turn knob [1] to memory 01, then back to your new memory.',
        hear: '01 is empty again; your memory has all five tracks and the name.',
      },
      {
        id: 'capture',
        on: 'Phone or laptop',
        do: 'Play the arrangement through once and record it: open /ideas on your phone and hold it near the speaker or headphones.',
        why: 'Rough is fine. A recording you can play back tomorrow is worth more than a perfect one you never make.',
        branches: [{ when: 'Want it on the laptop properly?', then: 'The RC-505 connects to the laptop over USB. Check the Owner’s Manual USB section for audio before relying on it.' }],
      },
      {
        id: 'backup',
        on: 'RC-505 + laptop',
        do: 'MENU → USB → STORAGE, then copy the ROLAND folder into exports/rc505/ on the laptop.',
        why: 'Memories live only on the unit until you back them up.',
      },
      {
        id: 'log',
        on: 'Phone',
        do: 'Log the session on /learn/log, with the memory number and what you would change next time.',
      },
    ],
    done: 'The loop reloads from its own memory, the ROLAND folder is backed up, and there is a recording of a run-through.',
    verify: [
      'Whether the RC-505mkII streams audio to the laptop over USB with this setup, and which driver it needs.',
      'Whether the backed-up ROLAND folder holds each track as an audio file you could open on the laptop.',
    ],
    links: [
      { href: '/learn/looper#saving', label: 'Saving' },
      { href: '/editors#ed-rc505', label: 'Backup' },
    ],
  },
];

export const exerciseById = (id: string) => EXERCISES.find((e) => e.id === id);

export const exercisesFor = (track: ExerciseTrack) => EXERCISES.filter((e) => e.track === track);

/** localStorage key the pages used before the ticks moved to the server; now the fallback cache (LEGACY_KEYS in src/lib/checks.ts). */
export const EX_STORE = 'rig:exercises';

/** Every name a plan button shows on the MC8 screen, longest first, escaped for a regex. */
const NAMES = [...new Set(BANKS.flatMap((b) => b.presets.map((p) => p.name)))]
  .sort((a, b) => b.length - a.length)
  .map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
/** A button as btn() and btnHere() write it: "bank 36, page 1, switch A (FAKE BASS)" or "page 2, switch A (CLR1)". */
const LABEL_RE = new RegExp(`(?<![\\w])((?:bank \\d{1,3}, )?page [123], switch [A-H] \\((?:${NAMES.join('|')})\\))`, 'g');

/** Text split into plain runs and MC8 button labels ("bank 36, page 1, switch A (FAKE BASS)"), so the page can show buttons as keys. */
export function splitButtons(text: string): { text: string; key?: true }[] {
  const out: { text: string; key?: true }[] = [];
  let last = 0;
  for (const m of text.matchAll(LABEL_RE)) {
    if (m.index! > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[0], key: true });
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

/** Previous and next exercise on the same track. */
export function neighbours(id: string): { prev?: Exercise; next?: Exercise } {
  const e = exerciseById(id);
  if (!e) return {};
  const list = exercisesFor(e.track);
  const i = list.indexOf(e);
  return { prev: list[i - 1], next: list[i + 1] };
}
