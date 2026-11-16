/**
 * Genre setups for /genres. Slot numbers come from pedal-presets.ts, the same
 * source the MC8 plan (mc8.ts) sends, so the page and the banks agree.
 */
import { ACS1, ELIPSE, GATE, LVX, MOHO, NIGHTSKY, PITCH_FORK, POG3, RIDGE, acs1Slot } from './pedal-presets.ts';
import { PF_EXTRA } from './pitchfork.ts';
import { BANKS } from './mc8.ts';
import { bankButtonText, buttonText } from '../lib/mc8-keys.ts';

const planName = (bank: number, key: string): string => {
  const p = BANKS.find((b) => b.n === bank)?.presets.find((x) => x.key === key);
  if (!p) throw new Error(`MC8 plan has no button ${bank} ${key}`);
  return p.name;
};
/** "page 2, switch A (GATE OFF)": a button on the genre's own bank (the genre's first link names the bank). */
const sw = (bank: number, key: string) => buttonText(key, planName(bank, key));
/** "bank 1, page 1, switch F (AMBIENT)": a button on another bank. */
const bsw = (bank: number, key: string) => bankButtonText(bank, key, planName(bank, key));
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export type PedalState = 'on' | 'off' | 'scene' | 'optional';

export interface PedalRole {
  gear: string;
  state: PedalState;
  role: string;
  knobs?: string;
}

export interface Genre {
  id: string;
  name: string;
  blurb: string;
  links: { label: string; href: string }[];
  guitar: string;
  tuning: string;
  pickup: string;
  acs1: number[];
  /** Threshold the scenes send, as shown on the ACS1; null = off. */
  gate: { threshold: string | null; note: string };
  pedals: PedalRole[];
  tips: string[];
  unverified?: string[];
}

const DROP_A = 'Drop A (A E A D G B E)';
const STANDARD = 'Standard (E A D G B E)';

export const GENRES: Genre[] = [
  {
    id: 'metal',
    name: 'Metal',
    blurb: 'Tight, saturated rhythm on the 7-string. The gain comes from the amp; the Ridge only tightens and pushes it.',
    links: [{ label: 'MC8 bank 31 · METAL', href: '/mc8#bank-31' }],
    guitar: 'schecter-c7-pro',
    tuning: DROP_A,
    pickup: 'Bridge humbucker, volume full.',
    acs1: [ACS1.metal, ACS1.metalTight],
    gate: { threshold: GATE.heavyDisplay, note: `ON at the heavy ${GATE.heavyDisplay} in RHYTHM, TIGHT, LEAD, SWEDEATH and HARMONY (CLEAN gets the general ${GATE.display}). ${cap(sw(31, 'I'))} opens it for a held chord; press it again for ${GATE.heavyDisplay}.` },
    pedals: [
      {
        gear: 'pitch-fork-plus',
        state: 'optional',
        role: `Manual (no MIDI). Bends: preset ${PITCH_FORK.bend} with EX-P #2, which is always plugged into its EXP jack (the MC8 cannot reach it), or preset ${PITCH_FORK.dive}: hold BYPASS for a momentary octave dive, no pedal needed. Harmony thirds: preset ${PF_EXTRA.thirds} (the fifth now comes from the POG3). Off for riffs.`,
      },
      { gear: 'ridge', state: 'on', role: `Tight boost, MIDI slot ${RIDGE.tight}: low gain, high level.`, knobs: 'DRIVE 8–9 o\u2019clock · VOLUME 2–3 o\u2019clock · MID 1 · PRE TONE 1–2 · POST TONE noon' },
      { gear: 'moho', state: 'off', role: 'Not used.' },
      { gear: 'elipse', state: 'off', role: 'Not used.' },
      {
        gear: 'pog3',
        state: 'scene',
        role: `Off for riffs. ${cap(sw(31, 'F'))} loads preset ${POG3.octUp} for octave leads; ${sw(31, 'N')} loads HARM 5 (${POG3.harm5}, a fifth under the lead); ${sw(31, 'O')} adds ${POG3.sub} under SWEDEATH. Keep the sub low on the 7-string: −1 octave of low A is 27.5 Hz mud.`,
      },
      { gear: 'tensor', state: 'off', role: 'Off; the gate would cut its holds anyway.' },
      { gear: 'acs1', state: 'on', role: `METAL RHY (PC ${ACS1.metal}, Red) or METAL TGT (PC ${ACS1.metalTight}, Tread). Boost for leads: the LEAD scene has it, or ${sw(31, 'G')} any time.` },
      { gear: 'lvx', state: 'scene', role: `Off for riffs. ${cap(sw(31, 'C'))} and ${sw(31, 'N')} load ${LVX.lead} LEAD DLY, ${sw(31, 'D')} loads ${LVX.home} HOME DLY. After the gate, so the repeats ring out.` },
      { gear: 'nightsky', state: 'scene', role: `Off for rhythm. LEAD loads onboard ${NIGHTSKY.plate + 1} (lead plate).` },
    ],
    tips: [
      'Lead = rhythm sound + ACS1 boost, not more gain. If solos get lost, raise Mid on the ACS1 before Gain.',
      `Palm-muted chugs: use ${sw(31, 'B')}. If the low A flubs, raise the METAL TGT HPF toward 60–70 Hz.`,
      'Width: record the riff twice on two RC-505 tracks and pan them L50 / R50 (track PAN).',
      `Whammy = the Pitch Fork+ only: preset ${PITCH_FORK.bend} with EX-P #2 (right foot pedal, in front of the Pitch Fork+), or the ${PITCH_FORK.dive} dive on its footswitch. EX-P #1 (centre, MC8) is the ACS1 volume swell, as in HARDCORE.`,
      'Re-check tuning between songs: a heavy low string on a hardtail drifts with temperature.',
    ],
    unverified: [
      `Pitch Fork+ preset ${PITCH_FORK.bend} uses FREQ 1XS2, whose heel/toe direction EHX documents (heel = unison, toe = +1 octave). An older save with FREQ = SHF1 may bend the other way: re-save it from /gear/pitch-fork-plus/settings.`,
      'Pitch Fork+ tracking on the C-7\u2019s low A string is not documented: the bends and harmonies are for leads on the higher strings.',
    ],
  },
  {
    id: 'swedeath',
    name: 'Swedish death metal',
    blurb: 'The HM-2 "chainsaw": the Behringer HM300 with everything near max into a clean amp. The pedal is the distortion; the amp only makes it loud. Also the crust punk / d-beat sound.',
    links: [{ label: `MC8 ${bsw(31, 'M')}`, href: '/mc8#p-31M' }],
    guitar: 'schecter-c7-pro',
    tuning: `Ideally a 6-string in B or C standard (the Avenger would need heavier strings and a Floyd re-balance, so only for a dedicated setup). Otherwise the C-7 Pro in ${DROP_A} with the lows cut (HM300 LOW down, ACS1 HPF up).`,
    pickup: 'Bridge humbucker, volume full.',
    acs1: [ACS1.swedeath],
    gate: { threshold: GATE.heavyDisplay, note: `ON at the heavy ${GATE.heavyDisplay}, like the rest of METAL: SWEDEATH sends CC${GATE.cc} = ${GATE.heavy} because full DIST hisses. ${cap(sw(31, 'I'))} opens it; pressing it again sets ${GATE.heavyDisplay}.` },
    pedals: [
      {
        gear: 'hm300',
        state: 'on',
        role: `Manual footswitch, no MIDI: step on it after pressing ${sw(31, 'M')}, step off before leaving. Classic setting is every knob at max, then back off LOW and MID (the HM-2\u2019s HIGH) to taste.`,
        knobs: 'DIST max · LOW max on a 6-string, 1–2 o\u2019clock on the C-7 in drop A · MID max, back off if fizzy · LEVEL to match bypass',
      },
      { gear: 'pitch-fork-plus', state: 'optional', role: `Before the HM300, so it can drop a 6-string to D or C# standard without retuning: preset ${PITCH_FORK.wholeDown} (−1 = D standard) or ${PITCH_FORK.halfDown} (−1/2), by hand. Off on the C-7 in drop A.` },
      { gear: 'ridge', state: 'off', role: 'Off. It sits after the HM300, so it cannot act as a tight boost into it; after it, it only adds gain to an already maxed distortion.' },
      { gear: 'moho', state: 'off', role: 'Not used.' },
      { gear: 'elipse', state: 'off', role: 'Not used.' },
      { gear: 'pog3', state: 'optional', role: `${cap(sw(31, 'O'))}: preset ${POG3.sub} with the −1 voice at about 30%, after the HM300. Pitch Fork+ ${PF_EXTRA.swedeAlt} is the pre-HM300 alternative.` },
      { gear: 'tensor', state: 'off', role: 'Off.' },
      { gear: 'acs1', state: 'on', role: `SWEDEATH (PC ${ACS1.swedeath}, ${acs1Slot(ACS1.swedeath)}): London at low gain, 4x12, bass down, HPF 75 Hz. Never a high-gain preset under the HM300.` },
      { gear: 'lvx', state: 'off', role: 'Off (dry).' },
      { gear: 'nightsky', state: 'optional', role: `Off (dry). ${cap(sw(31, 'J'))} turns it on with whatever preset is loaded; a small room is fine. It sits after the gate, so the tail rings out.` },
    ],
    tips: [
      'The reference: Entombed (Left Hand Path) and Dismember (Like an Ever Flowing Stream), both recorded at Sunlight Studio. The buzz-saw comes from the HM-2 cranked into a fairly clean amp, not from amp gain.',
      'Too fizzy: lower the HM300 MID knob first, then the ACS1 LPF. Too muddy: lower the HM300 LOW, then raise the ACS1 HPF toward 80 Hz.',
      'Leads: keep the HM300 on and add the ACS1 boost with G (BOOST).',
      'Crust punk and d-beat use the same chainsaw: same scene, played faster and looser. The Avenger in standard works fine for it.',
      'Leaving the scene: step off the HM300 first. No MC8 scene can turn it off, so a METAL or HOME scene with the HM300 still on stacks it into a high-gain amp.',
    ],
    unverified: [
      `Gate CC${GATE.cc} = ${GATE.heavy} assumes the same 0.0–10.0 screen scale as ${GATE.on} ≈ ${GATE.display}. Check the Gate menu reads ${GATE.heavyDisplay} after pressing ${sw(31, 'M')}.`,
      'Knob label: Behringer says LOW / MID; some retailers say LOW / HIGH. Check the pedal when it arrives.',
      'HM300 LOW position for drop A is a starting point, not tested yet.',
    ],
  },
  {
    id: 'hardcore',
    name: 'Hardcore / metalcore',
    blurb: 'Less gain, more mids than metal, so chords stay punchy. Breakdowns can end on a frozen chord.',
    links: [{ label: 'MC8 bank 32 · HARDCORE', href: '/mc8#bank-32' }],
    guitar: 'schecter-c7-pro',
    tuning: `${DROP_A} (or the Avenger in standard for metalcore leads)`,
    pickup: 'Bridge humbucker.',
    acs1: [ACS1.hardcore, ACS1.breakdown],
    gate: { threshold: GATE.heavyDisplay, note: `ON at the heavy ${GATE.heavyDisplay} (CLEAN ${GATE.display}). ${cap(sw(32, 'I'))} rings through it: the NightSky is after the gate. ${cap(sw(32, 'J'))} opens it for a Tensor hold.` },
    pedals: [
      { gear: 'pitch-fork-plus', state: 'optional', role: `Manual. Breakdown dives: preset ${PITCH_FORK.dive} (hold BYPASS); harmony thirds: preset ${PF_EXTRA.thirds}. Off for rhythm.` },
      { gear: 'ridge', state: 'on', role: `Same tight boost (slot ${RIDGE.tight}). Push DRIVE a notch if the amp feels thin.` },
      { gear: 'moho', state: 'off', role: 'Not used.' },
      { gear: 'elipse', state: 'off', role: 'Not used.' },
      { gear: 'pog3', state: 'scene', role: `${cap(sw(32, 'M'))} loads HARM 5 (preset ${POG3.harm5}): a fifth under the lead. Sub off (same low-A mud problem as metal).` },
      { gear: 'tensor', state: 'off', role: 'Off.' },
      { gear: 'acs1', state: 'on', role: `HC RHY (PC ${ACS1.hardcore}, mid-forward Red) and HC BRKDWN (PC ${ACS1.breakdown}, Tread with more low end).` },
      { gear: 'lvx', state: 'scene', role: `${cap(sw(32, 'C'))} and ${sw(32, 'M')} load ${LVX.lead} LEAD DLY, ${sw(32, 'D')} loads ${LVX.home} HOME DLY. ${cap(sw(32, 'F'))} turns ${LVX.lead} on over any scene for a riff or fill; press again to bypass the LVX.` },
      {
        gear: 'nightsky',
        state: 'on',
        role: `On so FREEZE is ready: room in RHYTHM, onboard ${NIGHTSKY.pad + 1} (huge pad) in BREAKDOWN, plate in LEAD.`,
      },
    ],
    tips: [
      `${cap(sw(32, 'I'))} happens in the desk NightSky, after the ACS1 gate, so a frozen chord rings at any level while the gate keeps the high-gain hiss under it shut. No need to open the gate.`,
      'Mute the strings (or roll the guitar volume down) while it rings: the gate closes on the strings, the freeze keeps going. Press the same switch again to let go.',
      `The LVX repeats are after the gate too: ${sw(32, 'F')} on a breakdown riff gives echoes that are never chopped. To keep a frozen chord under the next part, record it onto an RC-505 track.`,
      'Mids make hardcore: if it sounds like metal, lower Gain and raise Mid on HC RHY rather than touching the Ridge.',
    ],
  },
  {
    id: 'grunge',
    name: 'Grunge',
    blurb: 'Mid-gain crunch or fuzz into a cranked British amp, chorus on the cleans, octave-up leads.',
    links: [{ label: 'MC8 bank 33 · GRUNGE', href: '/mc8#bank-33' }],
    guitar: 'schecter-avenger',
    tuning: `${STANDARD} on the guitar. Half-step down (Eb) is classic: keep the Floyd in standard and engage Pitch Fork+ preset ${PITCH_FORK.halfDown} instead of re-balancing the bridge.`,
    pickup: 'Bridge for riffs, neck for chorused cleans and leads.',
    acs1: [ACS1.grunge, ACS1.clean],
    gate: { threshold: GATE.display, note: `ON at the general ${GATE.display}: notes and feedback ring while you play, the gate only shuts the hiss between them. ${cap(sw(33, 'N'))} opens it when a held note should fade all the way out.` },
    pedals: [
      { gear: 'pitch-fork-plus', state: 'optional', role: `Manual. Preset ${PITCH_FORK.halfDown} (−1/2) for Eb songs, left on for the whole song. Or preset ${PITCH_FORK.double} (detune double) with ${sw(33, 'M')} for a double-tracked crunch.` },
      { gear: 'ridge', state: 'scene', role: `Mid-gain drive, slot ${RIDGE.grunge} (CRUNCH, LEAD).`, knobs: 'DRIVE 1 o\u2019clock · VOLUME noon–1 · MID 1 · tones noon' },
      { gear: 'moho', state: 'scene', role: `Fuzz, slot ${MOHO.fuzz}: the FUZZ scene, or ${sw(33, 'F')} to stack.` },
      { gear: 'elipse', state: 'scene', role: `Factory preset ${ELIPSE.chorus} Classic Chorus on CLEAN, or ${sw(33, 'G')} any time.` },
      { gear: 'pog3', state: 'scene', role: `OCT UP (preset ${POG3.octUp}) in LEAD, or ${sw(33, 'I')} to add it.`, knobs: 'DRY 80% · +1 OCT 60% · FOCUS on' },
      { gear: 'tensor', state: 'off', role: 'Off.' },
      { gear: 'acs1', state: 'on', role: `GRUNGE (PC ${ACS1.grunge}, London) for everything driven; PC ${ACS1.clean} clean for CLEAN.` },
      { gear: 'lvx', state: 'scene', role: `${cap(sw(33, 'C'))} loads ${LVX.lead} LEAD DLY, ${sw(33, 'D')} loads ${LVX.home} HOME DLY under the chorus.` },
      { gear: 'nightsky', state: 'on', role: 'Room for rhythm, lead plate for leads.' },
    ],
    tips: [
      `Quiet/loud: ${sw(33, 'D')} for verses, ${sw(33, 'B')} or ${sw(33, 'A')} for the chorus.`,
      'Fuzz into an already-driven amp gets woolly: lower the ACS1 Bass a little rather than the fuzz.',
      'The Sustainiac gives controlled "feedback" on held notes; it keeps the signal above the gate threshold, so the gate stays open while it rings.',
      'Eb songs: put "-1/2" in the song bank name so the MC8 screen reminds you to step on the Pitch Fork+, and step off it at the end. HOME does not turn it off.',
    ],
    unverified: ['Pitch Fork+ with DRY at 0 for virtual retuning: some warble on fast low notes is normal for polyphonic shifters; check the latency feels fine.'],
  },
  {
    id: 'doom',
    name: 'Stoner / doom',
    blurb: 'Fuzz into a dark crunch, a sub-octave for weight, and a huge slow NightSky behind it.',
    links: [{ label: 'MC8 bank 34 · DOOM', href: '/mc8#bank-34' }],
    guitar: 'schecter-avenger',
    tuning: `${STANDARD} with the POG3 sub for weight (low E −1 = 41 Hz, a bass E). Lower without retuning the Floyd: Pitch Fork+ preset ${PITCH_FORK.wholeDown} (−1 = D standard); drop the low E to D on the Avenger as well for drop C. The C-7 in drop A also works, but then keep the sub off.`,
    pickup: 'Bridge, tone slightly rolled back.',
    acs1: [ACS1.doom, ACS1.clean],
    gate: { threshold: GATE.display, note: `ON at the general ${GATE.display}, not the heavy ${GATE.heavyDisplay}: slow riffs let chords ring and decay. The NightSky and LVX tails are after the gate and survive either way. ${cap(sw(34, 'K'))} opens it for feedback or a Tensor drone; press it again for ${GATE.display}.` },
    pedals: [
      { gear: 'pitch-fork-plus', state: 'optional', role: `Manual. Preset ${PITCH_FORK.wholeDown} (D standard) or ${PITCH_FORK.halfDown} (Eb) for a lower tuning on the Avenger, on for the whole song.` },
      { gear: 'ridge', state: 'off', role: 'Not used (or as a mid boost before the Moho if the fuzz gets lost).' },
      { gear: 'moho', state: 'on', role: `Doom fuzz, slot ${MOHO.doom}.`, knobs: 'FUZZ 3 o\u2019clock · VOLUME 1–2 · POST TONE 10–11 (dark) · ELECTRICITY at no octave' },
      { gear: 'elipse', state: 'optional', role: `Factory ${ELIPSE.vibe} 60s Vibe on CLEAN, or ${sw(34, 'I')}.` },
      { gear: 'pog3', state: 'scene', role: `SUB (preset ${POG3.sub}) in SUB RIFF, or ${sw(34, 'F')}.`, knobs: 'DRY 85% · −1 OCT 70% · FILTER ~70%' },
      { gear: 'tensor', state: 'optional', role: `HOLD for drones (TEXTURE bank). Press ${sw(34, 'K')} first, or ${bsw(3, 'S')}, so the hold is not cut.` },
      { gear: 'acs1', state: 'on', role: `DOOM (PC ${ACS1.doom}, Citrus, dark).` },
      { gear: 'lvx', state: 'scene', role: `${cap(sw(34, 'C'))} loads ${LVX.doom} DOOM ECHO: long, dark, half-speed tape repeats that break up.` },
      { gear: 'nightsky', state: 'on', role: `Onboard ${NIGHTSKY.pad + 1} huge pad: long decay, slow modulation. ${cap(sw(34, 'G'))} for drones.` },
    ],
    tips: [
      'Play slower than feels right and let each chord ring into the pad.',
      'The sub-octave is felt more than heard; the Kali monitors roll off below about 45 Hz, so check on headphones too.',
      'Use the EX-P swell for drones: heel down, hit the chord, swell in.',
      `Set a slow tempo with ${sw(34, 'L')}: the DOOM ECHO repeats follow the clock, and the NightSky sequencer does in presets with CC63 on.`,
    ],
  },
  {
    id: 'punk',
    name: 'Punk',
    blurb: 'Loud, mid-heavy, not much gain, no reverb.',
    links: [{ label: 'MC8 bank 35 · PUNK', href: '/mc8#bank-35' }],
    guitar: 'schecter-avenger',
    tuning: STANDARD,
    pickup: 'Bridge humbucker; downstrokes.',
    acs1: [ACS1.punk, ACS1.clean],
    gate: { threshold: GATE.display, note: `ON at the general ${GATE.display} (not the heavy ${GATE.heavyDisplay}) so stops are tight without clipping stabs. If short chord stabs still get clipped, lengthen the release in the PUNK preset. ${cap(sw(35, 'I'))} opens it.` },
    pedals: [
      { gear: 'ridge', state: 'on', role: `Push, slot ${RIDGE.punk}.`, knobs: 'DRIVE noon · VOLUME 2 o\u2019clock · MID 2 · POST TONE 1' },
      { gear: 'moho', state: 'optional', role: 'G for a fuzz-punk song.' },
      { gear: 'elipse', state: 'off', role: 'Not used.' },
      { gear: 'pog3', state: 'off', role: 'Not used.' },
      { gear: 'tensor', state: 'off', role: 'Not used.' },
      { gear: 'acs1', state: 'on', role: `PUNK (PC ${ACS1.punk}, Tread at moderate gain).` },
      { gear: 'lvx', state: 'scene', role: `${cap(sw(35, 'C'))} loads ${LVX.slap} SLAPBACK (one ~110 ms slap, ignores the clock), ${sw(35, 'D')} loads ${LVX.home} HOME DLY.` },
      { gear: 'nightsky', state: 'scene', role: 'Off for rhythm; a little room on LEAD.' },
    ],
    tips: [
      'Less gain than you think: chords should ring, not mush.',
      `${cap(sw(35, 'B'))} drops the Ridge for verses; ${sw(35, 'A')} for choruses.`,
    ],
  },
  {
    id: 'ambient',
    name: 'Ambient',
    blurb: 'The existing HOME and TEXTURE banks: pads, holds, freezes, swells.',
    links: [
      { label: cap(bsw(1, 'F')), href: '/mc8#p-1F' },
      { label: 'Bank 3 TEXTURE', href: '/mc8#bank-3' },
      { label: 'Bank 29 STEREO', href: '/mc8#bank-29' },
    ],
    guitar: 'schecter-avenger',
    tuning: STANDARD,
    pickup: 'Neck; Sustainiac on for endless notes into the NightSky/Tensor.',
    acs1: [ACS1.clean],
    gate: { threshold: null, note: `OFF in the scenes built on Tensor holds and swells: ${bsw(1, 'F')}, ${bsw(1, 'G')}, ${bsw(1, 'Q')}, ${bsw(1, 'S')} and ${bsw(29, 'L')} send threshold 0, so a gate left on by another scene never cuts a hold. The other HOME scenes are at ${GATE.display}; bank 3 keeps whatever the last scene sent, so press ${bsw(3, 'S')} before a hold. The LVX and NightSky tails are after the gate either way.` },
    pedals: [
      { gear: 'elipse', state: 'on', role: `Factory ${ELIPSE.vibe} 60s Vibe.` },
      { gear: 'tensor', state: 'on', role: 'Preset 1 gentle stretch; HOLD / loop on bank 3.' },
      { gear: 'acs1', state: 'on', role: `Clean (PC ${ACS1.clean}). EX-P = volume swell.` },
      { gear: 'lvx', state: 'on', role: `${cap(bsw(1, 'F'))} loads ${LVX.tape} TAPE ECHO into the pad. ${cap(bsw(29, 'L'))}, which loads ${LVX.swell} SWELL PAD, and ${bsw(29, 'E')} for more; ${bsw(3, 'Q')} and ${bsw(3, 'R')} for LVX hold and half speed.` },
      { gear: 'nightsky', state: 'on', role: 'Onboard 4 huge pad; FREEZE, MORPH, sequencer on bank 3. On the desk, so its knobs are in reach while you loop.' },
    ],
    tips: ['Set RC-505 INST 1 NS to 0 so recorded loops keep the tails (MENU → INPUT → DYNAMICS).'],
  },
  {
    id: 'shoegaze',
    name: 'Shoegaze',
    blurb: 'Fuzz, vibe and a wall of reverb, built from HOME scenes and stomps.',
    links: [
      { label: cap(bsw(1, 'D')), href: '/mc8#p-1D' },
      { label: cap(bsw(1, 'E')), href: '/mc8#p-1E' },
    ],
    guitar: 'schecter-avenger',
    tuning: STANDARD,
    pickup: 'Neck or both; the Floyd for pitch-bending chords.',
    acs1: [ACS1.driven, ACS1.clean],
    gate: { threshold: GATE.display, note: `ON at ${GATE.display} in ${bsw(1, 'D')}, ${bsw(1, 'E')} and ${bsw(1, 'T')}: the wall rings while you play. ${cap(bsw(1, 'Q'))} is gate off (slow-attack octaves). ${cap(bsw(1, 'V'))} opens it for a fade to silence.` },
    pedals: [
      { gear: 'pitch-fork-plus', state: 'optional', role: `Manual. Preset ${PITCH_FORK.double} detune double (±8 cents), or factory preset 3 (−23c / +12c) for a wider, seasick wall. Before the fuzz, so the fuzz thickens all three voices.` },
      { gear: 'moho', state: 'on', role: `${cap(bsw(1, 'D'))}, slot 1.` },
      { gear: 'elipse', state: 'on', role: `Add with ${bsw(1, 'K')}: vibe or chorus preset.` },
      { gear: 'pog3', state: 'optional', role: `${cap(bsw(1, 'T'))} loads preset ${POG3.wash}, a detuned octave wall after the fuzz; ${bsw(1, 'Q')} loads ${POG3.shim}; or ${bsw(1, 'E')} for an organ-like wall.` },
      { gear: 'acs1', state: 'on', role: `Driven (PC ${ACS1.driven}) under the fuzz.` },
      { gear: 'lvx', state: 'optional', role: `${cap(bsw(1, 'Q'))} loads ${LVX.shimmer} SHIMMER DLY; ${bsw(1, 'U')} turns the LVX on over any scene with whatever preset is loaded. ${cap(bsw(29, 'E'))} for a tape wall.` },
      { gear: 'nightsky', state: 'on', role: `${cap(bsw(1, 'N'))} on; swap to the huge pad or shimmer preset on the pedal (on the desk).` },
    ],
    tips: [
      'Floyd dips on a held, frozen chord sound great; tune after heavy bar use.',
      'Pitch Fork+ detune into the Moho and NightSky pad: the classic My Bloody Valentine wobble without a tremolo arm.',
    ],
  },
  {
    id: 'experimental',
    name: 'Experimental',
    blurb: 'Glitch, reverse, octave jumps and sequenced reverb.',
    links: [
      { label: cap(bsw(1, 'G')), href: '/mc8#p-1G' },
      { label: 'Bank 3 TEXTURE', href: '/mc8#bank-3' },
      { label: 'Bank 29 STEREO', href: '/mc8#bank-29' },
    ],
    guitar: 'schecter-avenger',
    tuning: STANDARD,
    pickup: 'Any.',
    acs1: [ACS1.clean],
    gate: { threshold: null, note: `OFF in ${bsw(1, 'G')}: the Tensor is before the gate. Bank 29 scenes are at ${GATE.display}, but the LVX glitch, reverse and looper are after the gate and never cut.` },
    pedals: [
      { gear: 'pog3', state: 'optional', role: `${cap(bsw(3, 'O'))} with the Hotone on Omniport 4.` },
      { gear: 'tensor', state: 'on', role: 'Random preset; REVERSE, OCT−/OCT+, loop controls on bank 3.' },
      { gear: 'lvx', state: 'on', role: `${cap(bsw(1, 'G'))} loads ${LVX.glitch} GLITCH (grain repeats after the Tensor). Bank 29: ${sw(29, 'I')}, ${sw(29, 'J')}, ${sw(29, 'K')}, and the LVX looper: ${sw(29, 'M')}, then page 2, switches F–H and page 3, switch A.` },
      { gear: 'nightsky', state: 'on', role: 'Dark preset; sequencer (SEQ) on bank 3, clocked from the MC8.' },
    ],
    tips: [
      'Record a texture to the RC-505, then mangle it live with the Tensor over the top.',
      'The Tensor glitches by ear (no clock); the LVX grains follow the MC8 clock. Stack them for glitches both in and out of time.',
    ],
  },
];
