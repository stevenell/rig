/**
 * Whole-rig volume & gain-staging guide (/levels).
 * Built around one goal: set the far shelf (Kalis + Mackie Mix5) and ART CleanBox ONCE,
 * then control everything from your hands at the guitar and synth desk without walking across the room.
 */
import { bankButtonText } from '../lib/mc8-keys.ts';

export interface SetOnceKnob {
  unit: string;
  gear?: string;
  where: string;
  setting: string;
  why: string;
}

export interface DailyControl {
  job: string;
  reachFor: string;
  gear?: string;
  where: string;
  toneImpact: string;
  tip: string;
}

export interface ComparisonRow {
  aspect: string;
  guitarKnob: string;
  rc505Knob: string;
}

/** Knobs you set once during initial calibration and then leave parked forever. */
export const SET_ONCE_KNOBS: SetOnceKnob[] = [
  {
    unit: 'Kali LP-8 (Left & Right)',
    gear: 'kali-lp8',
    where: 'Speaker shelf (rear panels)',
    setting: 'Left at 0 dB center detent · Right +2 to +3 dB above detent',
    why: 'Left speaker is ~12 ft away and Right is ~16 ft away; nudging the right Kali slightly above the detent centers the stereo image at your playing spot.',
  },
  {
    unit: 'Mackie Mix5 — MAIN MIX & CH 2/3',
    gear: 'mackie-mix5',
    where: 'Speaker shelf (across the room)',
    setting: 'MAIN MIX at unity (noon) · CH 2/3 LEVEL at unity (noon), BAL centered · TO MAIN pressed down',
    why: 'Calibrate MAIN MIX once against a record playing on TAPE IN (or Sonos) so normal listening sits comfortably, then never walk across the room to touch it again.',
  },
  {
    unit: 'Mackie Mix5 — CH 4/5 (Drums)',
    gear: 'mackie-mix5',
    where: 'Speaker shelf (beside left Kali)',
    setting: 'CH 4/5 LEVEL at unity (noon), BAL centered',
    why: 'Park Mix5 CH 4/5 once; after that, whoever is playing drums adjusts volume right on the Alesis module MASTER VOLUME knob.',
  },
  {
    unit: 'ART CleanBox Pro — BALANCED OUTPUT LEVEL',
    gear: 'cleanbox',
    where: 'Synth desk (behind RC-505)',
    setting: 'Dialed up from zero once (~11:00–2:00 by ear), then left alone',
    why: 'Put RC-505 OUTPUT LEVEL around 1:00–2:00 (loud jam ceiling), play your heaviest scene + loops, and bring CleanBox up until that is as loud as you ever want the room (below Mix5 OL).',
  },
  {
    unit: 'Guitar Volume Knob (Default)',
    gear: 'schecter-avenger',
    where: 'On your guitar',
    setting: '10 / 100% (all the way up) for normal playing',
    why: 'Every drive pedal, amp preset, and ACS1 noise-gate threshold was dialed for full pickup output. Only roll it back intentionally when you want to clean up overdrive.',
  },
];

/** Side-by-side: what happens when you turn your Guitar Volume vs RC-505 OUTPUT LEVEL. */
export const GUITAR_VS_RC505: ComparisonRow[] = [
  {
    aspect: 'Where it sits in the chain',
    guitarKnob: 'Very first thing — before noise gate, drives (HM300 / Ridge / Moho), and amp sim (ACS1).',
    rc505Knob: 'Very end of the desk — after every pedal, amp sim, reverb, synth, vocal mic, and recorded loop.',
  },
  {
    aspect: 'Effect on distortion & tone',
    guitarKnob: 'Changes GAIN, not just volume! Rolling back cleans up overdrive/fuzz into edge-of-breakup and softens treble slightly.',
    rc505Knob: 'ZERO tone change. Heavy distortion, sustain, and reverb tails sound identical — just quieter or louder in the room.',
  },
  {
    aspect: 'Effect on actual loudness',
    guitarKnob: 'Compressed by drives & amp: rolling from 10 → 6 cleans up saturation while room loudness barely drops until below ~4.',
    rc505Knob: 'Pure linear master volume from whisper-quiet midnight practice (8:00–9:00) up to full band jam (1:00–2:00).',
  },
  {
    aspect: 'Noise gate interaction (important!)',
    guitarKnob: `ACS1 gate listens to input level! Rolling guitar volume down in tight-gate scenes (METAL / HARDCORE / SWEDEATH at 10.0, or quiet tails at 7.3) will make notes choke early unless you toggle ${bankButtonText(1, 'V', 'GATE OFF')}.`,
    rc505Knob: 'Never affects the noise gate — your sustain and decay behave the exact same at any room volume.',
  },
  {
    aspect: 'Effect on RC-505 loops',
    guitarKnob: 'Bakes into whatever track you are recording right now, making new layers quieter/cleaner than already-recorded loops.',
    rc505Knob: 'Turns live guitar AND all 5 loop tracks up or down together, keeping your loop mix intact.',
  },
  {
    aspect: 'Sustainiac neck pickup (Avenger FR-S)',
    guitarKnob: 'Keep guitar volume full up when the Sustainiac switch is ON so the bridge pickup sends full drive to the rig.',
    rc505Knob: 'Controls room loudness of infinite Sustainiac swells cleanly at any volume.',
  },
];

/** Everyday cheat sheet: which knob to grab depending on what you want to change. */
export const DAILY_CONTROLS: DailyControl[] = [
  {
    job: 'Make the whole rig louder or quieter in the room',
    reachFor: 'RC-505 OUTPUT LEVEL knob',
    gear: 'rc505',
    where: 'Top-left of RC-505 (right beside you)',
    toneImpact: 'None — pure master volume for guitar + loops + synths + vocals together.',
    tip: 'Keep noon (12:00) as your normal everyday playing spot so you have room both down (late night) and up (jamming with drums).',
  },
  {
    job: 'Balance recorded loops against your live solo guitar',
    reachFor: 'RC-505 Track 1–5 faders',
    gear: 'rc505',
    where: 'Front panel of RC-505',
    toneImpact: 'None — sets playback level of each recorded loop without touching live guitar.',
    tip: 'Park rhythm loop faders around 70–80% instead of 100% so your live guitar leads sit naturally on top without clipping.',
  },
  {
    job: 'Clean up an overdriven / fuzzy tone dynamically mid-song',
    reachFor: 'Guitar Volume knob (roll 10 → 6–7)',
    gear: 'schecter-avenger',
    where: 'On your guitar',
    toneImpact: 'Less saturation & crunch, cleaner pick attack (classic amp cleanup).',
    tip: 'Works best in crunch/fuzz scenes (HOME, CRUNCH, FUZZ, DOOM). If sustained notes cut off early, tap GATE OFF on the MC8.',
  },
  {
    job: 'Fix one MC8 guitar scene being louder/quieter than another',
    reachFor: 'ACS1 Volume (or Ridge / Moho OUT)',
    gear: 'acs1',
    where: 'Pedalboard + log in /mc8/lab',
    toneImpact: 'Matches preset output level without changing drive gain.',
    tip: 'Note the knob position in /mc8/lab so all your clean, crunch, and metal scenes hit the RC-505 INST 1 meter evenly.',
  },
  {
    job: 'Turn the Volca synths up or down against guitar',
    reachFor: 'Volca Mix master VOLUME + 3 channel faders',
    gear: 'volca-mix',
    where: 'Synth rack bottom-middle',
    toneImpact: 'None — trims INST 2 level into RC-505.',
    tip: 'Keep individual Volca VOLUME knobs around noon (Drum fader lowest — it hits hardest) and ride the Volca Mix master knob.',
  },
  {
    job: 'Turn Alesis drums up or down in the room',
    reachFor: 'Alesis module MASTER VOLUME knob',
    gear: 'alesis-kit',
    where: 'Right at the drum kit (near left Kali)',
    toneImpact: 'None.',
    tip: 'Leave Mackie Mix5 CH 4/5 at noon so nobody ever has to reach behind to the shelf mixer.',
  },
  {
    job: 'Turn Sonos / streaming or vinyl up or down',
    reachFor: 'Sonos app volume (phone / laptop)',
    gear: 'sonos-port',
    where: 'In your pocket / at the desk',
    toneImpact: 'None (Sonos Port Line-Out = Variable).',
    tip: 'If the turntable is plugged straight into Mix5 TAPE IN without Sonos Port, TAPE IN has no knob — set Mix5 MAIN MIX once to a comfortable record volume, then match guitar & drums to it using RC-505 OUTPUT LEVEL and Alesis MASTER VOLUME!',
  },
  {
    job: 'Turn vocal mic up or down',
    reachFor: 'RC-505 MIC 1 level (or Echo Master MIX)',
    gear: 'echomaster',
    where: 'RC-505 input screen / mic stand',
    toneImpact: 'Echo Master knob adds tape-style echo grit if pushed hard; RC-505 MIC 1 gain is clean.',
    tip: 'Keep vocal mic pointed away from the right Kali and moderate on reverb to avoid room feedback.',
  },
];

/** 60-second one-time calibration routine when playing Vinyl + Drums + Guitar together. */
export const ROOM_CALIBRATION_STEPS: string[] = [
  '1. Set the shelf anchor first (Vinyl / Sonos): Put a record on (Turntable LINE → Mix5 TAPE IN, TO MAIN pressed down). With both Kalis at the 0 dB center detent (Right Kali +2 to +3 dB), turn Mackie Mix5 MAIN MIX to a comfortable room listening level (around noon). Leave Mix5 MAIN MIX parked there permanently.',
  '2. Match the Rig from your desk: Set Mix5 CH 2/3 LEVEL to unity (noon). Back at your desk, put RC-505 OUTPUT LEVEL at noon (12:00), play a full guitar chord on your HOME scene, and bring ART CleanBox BALANCED OUTPUT LEVEL up until your guitar sits right where you want it over the record (with plenty of room left on RC-505 OUTPUT LEVEL from noon → 3:00 when you want to play loud). Leave the CleanBox knob parked there.',
  '3. Match the Drums at the kit: Set Mix5 CH 4/5 LEVEL to unity (noon), then turn the Alesis Command MASTER VOLUME knob at the drum throne until the kit balances with the guitar and record.',
  '4. Done — never walk across the room again: From now on, RC-505 OUTPUT LEVEL (right hand) is your rig volume, Volca Mix VOLUME is your synth volume, Alesis MASTER VOLUME is drum volume, and Sonos app is streaming volume.',
];
