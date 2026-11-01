# Pedalboard Reference

Reference guide for the current pedalboard. Layout is described as seen in the
board photo: a **top row** and a **bottom row** of pedals, plus the power supply,
tuner, and foot controller.

---

## Signal chain (current)

Guitar → the pedals in this order → **HeadRush FRFR-GO** (speaker):

1. **On-Stage tuner** — tuner (first, so tuning is muted/clean)
2. **EarthQuaker Devices Rainbow Machine** — pitch-shift / modulation
3. **"Soul POG"** — combined EHX Soul Food (OD/boost) + POG2 (octave); POG side used most
4. **Kernom Ridge** — overdrive
5. **Chase Bliss Lost + Found** — 12-mode blendable multi-effect (mint green)
6. **Kernom Moho** — fuzz
7. **Walrus Audio Qi Etherealizer** — ambient/ethereal
8. **Walrus Audio Xero** — poly looper (true looper)
9. **Strymon Flint** — tremolo + reverb
10. **Walrus Audio ACS1** — amp/cab sim → out to FRFR-GO

**On the board but not in the chain right now:** the **EHX Attack Decay** (currently
disconnected).

---

## Power & utility

| Item | Type | Notes |
| --- | --- | --- |
| **Truetone 1 SPOT PRO** (CS series) | Isolated power supply | Powers the whole board; multiple isolated outputs. |
| **On-Stage tuner** (top-right) | Tuner | Small inline stage tuner. |
| Peppermint-striped box (top-right) | Signal splitter | Utility only — no documentation needed. |

---

## Top row (left → right)

### Strymon Flint
- **Type:** Tremolo & Reverb
- **Controls:** Tremolo (Speed, Intensity, type) + Reverb (Decay, Mix, type)
- **Role:** Time-based ambience — classic trem + spring/plate/hall reverbs.

### Kernom Ridge (white)
- **Type:** Adaptive overdrive
- **Controls:** "Mood" morph knob sweeps the clipping character across OD styles, plus Gain / Tone / Level / Contour.
- **Role:** One-knob-morphing drive — from transparent boost to thick, saturated overdrive.

### "Soul POG" — EHX Soul Food + POG2 (combined)
- **Type:** Two EHX circuits in one box — **Soul Food** (transparent overdrive/boost) + **POG2** (Polyphonic Octave Generator).
- **Controls:** Soul Food (Drive, Volume, Treble) + POG2 (sub-octaves, octave up, detune, attack, presets).
- **Role:** Octave stacking / organ & 12-string textures plus a transparent boost. **Mostly used for the POG side.**

### Electro-Harmonix Attack Decay
- **Type:** Tape-reverse / volume-swell simulator
- **Controls:** Attack, Decay, Sensitivity, polyphonic/mono modes.
- **Role:** Auto volume swells, reverse-tape textures, synthy attacks.

---

## Bottom row (left → right)

### Walrus Audio ACS1 (yellow, "[ACS1]")
- **Type:** Amp + Cab/IR simulator (Mako series)
- **Controls:** Two footswitchable amp voicings, IR loading, EQ, stereo out.
- **Role:** Amp-in-a-box / direct rig, great for silent or DI setups.

### Walrus Audio Xero Polylooper (black)
- **Type:** Dual-channel stereo looper — two independent channels, up to 3 min each, unlimited overdubs, true relay bypass.
- **Controls:** Per-channel Vol / Pan / Speed (0.5–2x) / Fwd-Rev; Mode (Sync/Unsynced/Poly); two multifunction footswitches; 1/8" MIDI In/Thru (Type A) + USB-C.
- **Role:** Live looping / layering; bass + rhythm on separate channels. See [Xero how-to](/lab/archive/xero-looper) for the full how-to.
- **Note:** No onboard loop storage — loops don't persist after power-off.

### Walrus Audio Qi Etherealizer (salmon, bird artwork)
- **Type:** Ambient / ethereal effect
- **Role:** Ethereal reverb-style textures and washes.

### Kernom Moho (yellow)
- **Type:** Adaptive fuzz
- **Controls:** "Mood" morph knob blends between vintage and modern fuzz voicings, plus Gain / Tone / Level.
- **Role:** Morphing fuzz — from smooth vintage to aggressive modern.

### Chase Bliss Lost + Found (mint green)
- **Type:** Multi-effect ("a little museum of the rare and strange") — Chase Bliss's first true multi-effect.
- **Modes:** 12 blendable modes (phasing resonator, distant synth, swelling octaves, etc.) with 144 possible effect combinations, plus a bonus compressor/saturator ("Glue") at the end of the chain.
- **Connectivity:** Stereo I/O, MIDI (PC/CC/clock), CV, expression, presets (4 internal / 122 via MIDI), tap tempo, trails, internal modulation of any knob.
- **Series:** Small Batch Bliss — a made-to-order special edition (not a limited "sold out" run).
- **Role:** Creative texture/experimentation engine. Sits mid-chain (after Ridge, before Moho).
- **Ref:** [chasebliss.com/lost-and-found](https://www.chasebliss.com/lost-and-found)

### EarthQuaker Devices Rainbow Machine (pink, 6 white knobs)
- **Type:** Polyphonic pitch-shifting modulation
- **Controls:** Pitch, Primary/Secondary, Magic, Tracking, Tone, plus Mix.
- **Role:** Shimmering pitch shifts, chorus/detune, and glitchy "magic" self-oscillation.

---

## Foot controller

| Item | Type | Notes |
| --- | --- | --- |
| **Morningstar MC8** | MIDI foot controller | 8 switches. **Not yet hooked up** — planned project to wire it into the MIDI-capable pedals. |
| **M-Audio expression pedal** (front-left) | Expression pedal | Assignment TBD once the MC8 / MIDI routing is set up. |

---

## Planned projects

- [ ] **Hook up the Morningstar MC8** — wire MIDI to the MIDI-capable pedals (the **Lost + Found** takes MIDI PC/CC/clock, CV, and expression), map switches to presets/tap/engage, and assign the M-Audio expression pedal.
- [ ] **Reconnect / place the EHX Attack Decay** — decide where it belongs in the chain (or a loop).

## To confirm / fill in

- Reference is complete — add tweaks/notes as the rig evolves.
