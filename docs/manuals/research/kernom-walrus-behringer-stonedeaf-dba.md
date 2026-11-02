# Group A — manual facts (retrieved 2026-11-01)

Page numbers are **PDF page numbers** (1 = cover). For Kernom manuals the printed section number is given too ("§19"). Anything not stated by an official source is marked **UNVERIFIED**.

---

## ridge — Kernom RIDGE (manual v2.0, 28/09/23)

File: `ridge/manual.pdf` (26 pp.)

### SAVE
- **Favorite (internal) preset**: dial in the sound, then press and hold PRESET until the PRESET LED blinks white, then release (p.11 §7). Press PRESET to toggle between the favorite and the live knob positions.
- **Edit the favorite**: recall it; each knob is inactive until it crosses the stored value (LEDs blink purple: PRESET LED = turn left, ON/OFF LED = turn right); when the LED goes solid purple the knob is live. Then hold PRESET to save. Knobs that were not re-activated keep their stored values (p.12 §8).
- **Save to a MIDI slot**: make sure the PRESET LED is off, then hold ON/OFF until the ON/OFF LED slowly blinks blue, then send the PC for the slot (the manual says "PC 1 to 128") on the pedal's channel. A fast blue blink confirms the save. To cancel, hold ON/OFF again (p.21 §15).
- **Copy a MIDI preset to another slot**: recall it by PC (PRESET LED white or blue), hold ON/OFF (slow blue blink), then send the target PC (p.22 §16).
- **Tweak the current MIDI preset**: recall by PC, re-activate knobs as above, then **hold ON/OFF** to save into the same slot, or **hold PRESET** to save it into the favorite slot instead ("the only possible slot allowed is the Favorite Preset slot (PC 0)") (p.13–14 §8A/8B).
- **Select a slot**: only by MIDI PC. Recalling a preset "automatically turn[s] the pedal on" (p.22 §16).
- **Factory reset** (p.18 §12): hold both footswitches while plugging in DC → both LEDs slowly blink red → release → set VOLUME and DRIVE to minimum → LEDs blink red fast → hold both footswitches to confirm. To abort: knobs not at minimum and press both, or unplug. This erases all presets and resets MIDI Thru/Out, MIDI channel and input level.

### MIDI
- Connector: TRS mini-jack, **Type A** (p.7 §3; Kernom FAQ). MIDI In plus an Out that defaults to Thru.
- **Power-up menu, PRESET held** (p.20 §14, p.26 §20): hold PRESET while plugging in DC → both LEDs blink blue → release PRESET → **DRIVE** selects channel 1/2/3 or "match the MIDI channel of an incoming MIDI message" (learn) and **VOLUME** selects MIDI THRU (green) or MIDI OUT (red). Then hold both footswitches to confirm. Both settings can be set in one pass. Default: channel 1, THRU.
- **Power-up menu, ON/OFF held** (p.16 §10, p.17 §11): both LEDs blink yellow → **DRIVE** = input level (instrument = green, default; line = red); **VOLUME** = normal / "punishing voltage" (±15 V output swing; normal is the default). Hold both to confirm.
- **CC chart** (p.25 §19), every value min=0 max=127:

  | CC | Parameter |
  |---|---|
  | 20 | MID |
  | 21 | MOOD |
  | 22 | VOLUME |
  | 23 | POST_TONE |
  | 24 | PRE_TONE |
  | 25 | DRIVE |
  | 26 | EXP |
  | 27 | FS preset |
  | 28 | FS on/off |

  When CC20–25 are received, the ON/OFF LED turns blue. In MIDI OUT mode the pedal sends its knob positions (and expression) as CCs.
- **PC**: 128 presets. The manual is inconsistent: it says "PC 1 to 128" and "preset number 1 is the favorite" (p.19, p.21–22), but also "Favorite Preset slot (PC 0)" (p.14). Read together: raw PC 0 = favorite, raw PC 1–127 = MIDI slots (this matches the Elipse manual's explicit wording). A PC turns the pedal on (p.22).
- **Bypass/engage**: the documented control is **CC28 "FS on/off", range 0–127** (p.25). Whether 0/127 means absolute off/on or whether any value toggles like a footswitch press is **UNVERIFIED** (Morningstar reports 127 = on, 0 = off).
- Thru/Out: see the power-up menu. In OUT mode the jack carries the knob CCs (the manual does not say whether incoming MIDI is also merged; the Elipse manual says it is not).
- Clock: none.
- **Expression**: EXP jack, "use a stereo cable" (TRS) (p.7, p.15). Without MIDI it morphs knobs (heel) → favorite (toe). With MIDI presets it morphs knobs → current MIDI preset, or per-preset heel/toe settings (p.23–24 §17–18). Inactive while the favorite is active (p.15). Tip/wiper and pot value are **not stated** (FAQ: "any traditional guitar or keyboard expression pedals"). **CC26 = EXP is MIDI-controllable.**
- Heel/toe per MIDI preset (p.23–24): recall the preset → hold both (LEDs orange) → hold PRESET (heel: set knobs or send a PC to copy) → hold both to save heel; hold ON/OFF (toe) → set → hold both to save toe; hold both to exit.

### POWER
- "9VDC center negative, **250mA minimum, 300mA or more recommended**" (p.7 §3). These are supply ratings, not a measured draw. Plug size not stated (FAQ: "standard guitar pedal power supply"). Reverse-polarity protected and no battery (FAQ). Do not exceed 9 V (FAQ).

### Other specs
- Input 1 MΩ (guitar) / 32 kΩ (line); output 100 Ω; 24-bit/48 kHz; relay true bypass; ~1.2 ms latency (p.3, p.7).

### GOTCHAS
- A PC turns the pedal on.
- Expression is dead while the internal favorite is active.
- Footswitch save gestures are long holds; MIDI slot save needs the PRESET LED off first.
- The factory reset also resets channel, Thru/Out and input level.

---

## moho — Kernom MOHO (manual v1.0, 5/11/23)

File: `moho/manual.pdf` (24 pp.). The procedures are the same as the Ridge, with **FUZZ** in place of DRIVE.

### SAVE
- Favorite: hold PRESET until white blink (p.11 §7). Edit the favorite: p.12 §8.
- MIDI slot: PRESET LED off → hold ON/OFF (slow blue) → send PC (p.19 §13). Copy: p.20 §14. Tweak the current MIDI preset: hold ON/OFF = same slot; hold PRESET = favorite slot "(PC 0)" (p.13–14).
- Factory reset (p.16 §10): hold both at power-up → slow red → release → **VOLUME and FUZZ** to minimum → fast red → hold both.

### MIDI
- TRS Type A (p.7).
- PRESET held at power-up (p.18 §12, p.24 §18): **FUZZ** = channel 1/2/3/learn; **VOLUME** = THRU/OUT. Defaults: ch 1, THRU.
- The Moho manual documents **no** ON/OFF power-up menu (no input-level or punishing-voltage setting), although the factory-reset text mentions "Input level".
- **CC chart** (p.23 §17), all 0–127: 20 ELECTRICITY · 21 MOOD · 22 VOLUME · 23 POST_TONE · 24 PRE_TONE · 25 FUZZ · **26 EXP · 27 FS preset · 28 FS on/off**.
- PC: same wording as the Ridge ("PC 1 to 128", "preset number 1 is the favorite", "Favorite Preset slot (PC 0)"); a PC turns the pedal on (p.20).
- Bypass: CC28 "FS on/off" 0–127 is documented; value semantics **UNVERIFIED**.
- Clock: none. EXP: TRS ("stereo cable"); wiring and pot value not stated. CC26 = EXP.

### POWER
- "9VDC center negative, 250mA minimum, 300mA or more recommended" (p.7). Input 1 MΩ; output 100 Ω; 850 g; ~1.2 ms latency.

### GOTCHAS
- ELECTRICITY: left = octave down, centre = none, right = octave up. In the last MOOD zone it becomes the ring-mod frequency (p.5, p.8).
- MOOD zone 1 is under-biased/gated up to about 9 o'clock (p.8).

---

## elipse — Kernom ELIPSE (manual V1, 13.02.2025)

File: `elipse/manual.pdf` (44 pp.)

### SAVE
- Favorite: hold PRESET → white blink → release (p.15, printed 14). Edit the favorite and save: hold PRESET until the LEDs blink white rapidly for 2 s (p.16).
- MIDI slot: PRESET LED off → hold ON/OFF (slow blue) → send **PC 0–127** → fast blue (p.24). Cancel: hold ON/OFF without sending.
- Tweak the current MIDI preset and save to the same slot: hold ON/OFF (p.26). Save to the favorite: hold PRESET (p.27–28).
- Copy a MIDI preset to another slot: recall it → hold ON/OFF → send the target PC. You **cannot** tweak a preset and save the changes straight to a different slot: copy it first, then edit (p.29).
- Favorite to a MIDI slot: press PRESET (white) → hold ON/OFF → send PC (p.30).
- **Factory reset** (p.18): unplug → hold both footswitches while re-plugging → slow red blink → release → set **SPEED and SWIRL to minimum** → fast red → hold both until the LEDs turn off. Abort: knobs not at minimum, or unplug.
- **Footswitch mode** (p.19): the same both-footswitch power-up, then **SWIRL to max** (ON/OFF LED blinks white) → **SPEED** min = standard (red) / max = reactive (white) → hold both. Reactive mode acts on press but **disables all preset saving**. The default (standard) mode acts on release.

### MIDI
- TRS **Type A only** (p.8, p.40).
- **Channel** (p.22): unplug → hold PRESET while re-plugging → LEDs blink blue → release → **SWIRL** picks ch 1/2/3; for 4–16 put SWIRL in the **fourth quadrant** and send any MIDI message on the wanted channel → hold both to confirm. Default ch 1.
- **Thru/Out** (p.23): same PRESET power-up, but the **SPEED** knob selects THRU (green) / OUT (red). In THRU the knobs send nothing. In **OUT, incoming MIDI is NOT passed on**. Default THRU.
- **Tap/clock** (p.37): unplug → hold **ON/OFF** while re-plugging (LED red) → release → **SWIRL** max = MIDI clock (red), min = tap (green, default) → hold both. Clock and tap are mutually exclusive: in tap mode clock is ignored and vice versa.
- **CC chart** (p.35):

  | CC | Parameter | Min | Max |
  |---|---|---|---|
  | 20 | SHAPE | 1 | 127 |
  | 21 | MOOD | 1 | 127 |
  | 22 | SPEED | 1 | 127 |
  | 23 | DEPTH | 1 | 127 |
  | 24 | MIX | 1 | 127 |
  | 25 | SWIRL | 1 | 127 |
  | 26 | EXP | 1 | 127 |
  | 27 | FS preset | (blank) | (blank) |
  | 28 | FS ON/OFF | (blank) | (blank) |
  | 85 | TAP TEMPO | (blank) | (blank) |
  | 86 | TEMPO SUBDIVISION | see below | |

- **CC85**: send it 2 or more times in rhythm to set the LFO (p.36). No value is specified (**UNVERIFIED**; 127 is a safe guess). Moving the SPEED knob afterwards overrides it.
- **CC86** (p.38): 10 = 1:4 whole · 20 = 1:2 half · 30 = 2:3 dotted quarter · 50 = 1:1 quarter · 60 = 4:3 dotted eighth · 70 = 3:2 quarter triplets · 90 = 2:1 eighth · 100 = 3:1 eighth triplets · 110 = 4:1 sixteenth · 120 = 6:1 sixteenth triplets. It is **not saved** in the favorite or MIDI presets, **persists through power cycles**, and CC86 = 50 resets it.
- **PC** (p.21, p.24–25): 128 presets, **raw PC 0 = internal favorite** (PRESET LED white), PC 1–127 = MIDI slots (LED blue). "Some devices label 0–127, others 1–128; the smallest number is the favorite." A PC **turns the pedal on**. Factory presets on PC 1–10: 1 Harmonic Tremolo, 2 Full Tremolo, 3 Fast Rotary, 4 Classic Analog Chorus, 5 Wide Tri Chorus, 6 Jet Flanger, 7 90 Degrees Phaser, 8 60's Vibe, 9 Phaser Madness, 10 Full Vibrato. Saving to 1–10 overwrites them.
- Bypass: CC28 "FS ON/OFF" is documented; its values are not (**UNVERIFIED**).
- EXP: "stereo cable" (TRS) (p.8). Wiring and pot value are not stated. Default: knobs (heel) → favorite (toe); per-MIDI-preset heel/toe on p.31–34. Inactive while the favorite is on. "If the knobs changes are not effective, check if an expression pedal is connected … in the TOE position" (p.17).

### POWER
- "9VDC center negative, **150mA minimum, 200mA or more recommended**" (p.40). p.8 says "minimum output of 150 mA". Note: the Kernom FAQ says "250mA (or higher)" for all three pedals.

### Other specs
- Universal input (instrument or line, no switch) (p.8); input 1 MΩ; output 100 Ω; relay true bypass; ~1.2 ms latency.

### GOTCHAS
- The parameter CC range is 1–127.
- In Harmonic Tremolo, MIX at noon = harmonic and MIX at max = full tremolo. In Chorus/Vibrato, MIX at noon = chorus and max = vibrato. SHAPE above noon in chorus adds tri-chorus (p.10–12).
- SWIRL: first half = slow phaser (fixed speed), second half = Ridge-derived drive (p.12).
- The ON/OFF LED pulses at the LFO rate when engaged (p.7).

---

## acs1 — Walrus Audio ACS1 MkII (Mako)

Files: `acs1/manual.pdf` (11 pp., no revision stated; MkII content: 6 amps and 12 cabs) and `acs1/product-page.html`.

### SAVE
- **Select a preset on the pedal**: press Bypass + Boost together (press and release) to cycle Red → Green → Blue in the current bank (p.6, p.9; product page).
- **Select a bank**: Global Sound menu (press Left + Middle encoders) → "Preset" → turn the Middle encoder to choose the bank and press it → turn the Right encoder to choose the preset and press it → press Left + Middle to exit (p.6).
- **Save a tweak to the current preset**: hold Bypass + Boost until the preset LED blinks (p.6). The LED turns purple when the preset is modified. Boost settings are saved the same way (p.4). Menu alternative: hold the Right encoder for 3 s in the Preset menu → **Overwrite** (p.6).
- Copy / Paste / Swap: hold the Right encoder for 3 s in the Preset menu (p.6).
- At power-up the pedal boots into the last used preset (product page).
- **Factory reset** (p.10): hold both stomps while applying power, keep holding for 10 s ("Factory reset, hold both stomps 10 seconds") → release when told → wait about 45 s ("Updating preset storage"). "Custom stored presets" are erased. The manual does **not** say whether custom IRs are erased (UNVERIFIED).

### MIDI
- MIDI "IN" plus MIDI "THRU" (passes all incoming messages). Ships on **channel 1** (p.7).
- **Channel**: Global Preferences (press **Middle + Right** encoders) → MIDI → Chnl. Press Middle + Right again to exit (p.8–9).
- Connector type and TRS standard: **not stated** in the manual or on the product page (**UNVERIFIED**).
- **PC** (p.7): Bank A Red/Green/Blue = 0/1/2, Bank B = 3/4/5, Bank C = 6/7/8 …; "Accessible via MIDI 0-127". 128 slots.
- **CC chart** (p.8), columns: parameter / CC / "values" (normalised) / MIDI range:

  | Parameter | CC | Values | MIDI range |
  |---|---|---|---|
  | Bass L / R | 3 / 9 | 0.0–1.0 | 0–127 |
  | Mid L / R | 14 / 15 | 0.0–1.0 | 0–127 |
  | Treble L / R | 20 / 21 | 0.0–1.0 | 0–127 |
  | Vol L / R | 22 / 23 | 0.0–1.0 | 0–127 |
  | Gain L / R | 24 / 25 | 0.0–1.0 | 0–127 |
  | Room (level) | N/A | | |
  | Cab L / R | 26 / 27 | 0–11 | 0–11 |
  | Amp L / R | 28 / 29 | 0–5 | 0–5 |
  | Bypass | 30 | 0–5 | **0–5 (as printed)** |
  | Boost Engage | 31 | 0 or 1 | 0 or 127 |
  | Output EQ Low / High | N/A | | |
  | IR Bypass | 85 | 0 or 1 | 0 or 127 |
  | Amp Bypass | 86 | 0 or 1 | 0 or 127 |
  | Gate Threshold | 89 | 0.0–1.0 | 0–127 |
  | Gate Release | 90 | 0.0–1.0 | 0–127 |
  | Room Select | 102 | 0–2 | 0–2 |
  | Room Decay | 103 | 0.0–1.0 | 0–127 |
  | Presence | 104 | 0.0–1.0 | 0–127 |
  | Resonance | 105 | 0.0–1.0 | 0–127 |

- Bypass: CC30, printed range "0 - 5 / 0 - 5" (almost certainly a misprint). The real values and polarity are **UNVERIFIED**.
- Clock: none. Expression input: none (the jacks are 2× TS in, 2× TS out, headphones, USB-C).
- Amp order as listed in the manual (p.1–2): Fullerton, London, Dartford, Red, Citrus, Tread. Cabs 1–12 (p.2). That CC28/29 0–5 and CC26/27 0–11 follow this order is an inference (**UNVERIFIED**).
- Room types (p.3): 1 Room, 2 Hall, 3 Spring. CC102 0/1/2 presumably in that order (**UNVERIFIED**).

### Gate and EQ
- Global Sound menu (Left + Middle) → **Gate**: "Activate the noise gate…; Threshold — sets the level at which the gate will open; Release — how quickly the gate will close" (p.9). No display range is given, and **nothing says whether the gate is stored per preset**. "Activate" hints at an on/off setting, but the manual doesn't show one (**UNVERIFIED**).
- **Out EQ**: HPF 20–200 Hz, LPF 20 kHz–1 kHz, "**stored per preset**", no CC (p.9).
- **Amp EQ**: Presence = 5 kHz high shelf up to +10 dB; Resonance = 90 Hz peak up to +12 dB; "stored per preset" (p.9). CC104/105.
- Global Preferences (Middle + Right): Bright, MIDI Chnl, Bypass IR block / Amp block, About (firmware version) (p.8–9).

### POWER
- "9 volt DC, Center Negative • **300mA min**" (p.1). Spec page: "Isolated 9VDC, center-negative, 300mA minimum" (p.11). This is a supply minimum, not a measured draw. Plug size not stated. Isolated supply recommended; daisy chains not recommended.

### Other specs
- Input 1.1 MΩ; output 220 Ω; 2× ¼" TS in and 2× ¼" TS out; manual says "true bypass circuitry" (p.7) while the product page lists "True Bypass and Buffered Bypass".

### GOTCHAS
- Every EQ, volume and gain CC is per side: send both L and R.
- There is no CC for Room level or Out EQ.
- The factory reset text mentions a "Sus/Latch LED", a copy-paste error from another Walrus manual.
- The CC30 range is misprinted.

---

## hm300 — Behringer HEAVY METAL HM300 (manual V 3.0)

File: `hm300/manual.pdf` (38 pp., multilingual; English controls and the no-power-switch note on PDF p.12, specifications on PDF p.34).

- No presets, no MIDI, no factory reset.
- Controls: LEVEL, LOW, **MID**, DIST; ON/BATT LED (also a battery indicator); footswitch.
- Jacks: ¼" TS IN (500 kΩ), ¼" TS OUT (1 kΩ), DC IN.
- **POWER**: "Power Supply 9 V, **100 mA regulated**", "Power connector **2 mm DC jack, negative center**", "Battery 9 V type 6LR61", "**Power consumption 30 mA**". So 30 mA is the draw and 100 mA is the recommended supply rating.
- Bypass: the product page says "First-class electronic On/Off switch for highest signal integrity in bypass mode" (electronic switching; "buffered" is not stated explicitly).
- GOTCHA: "The HM300 has no on/off switch. As soon as you insert the plug into the in connector, the HM300 is on." Unplug the input to save the battery.

---

## fig-fumb — Stone Deaf FX Fig Fumb

Files: `fig-fumb/manual.pdf` (2 pp., undated) and `fig-fumb/product-page.html`. Not in gear.ts yet.

- No presets and no MIDI.
- Controls (manual p.2):
  - **Balance**: output volume with a built-in volume-compensation circuit; unity at noon.
  - **Fuzz**: amount of fuzz and sustain.
  - **Freq**: 35 Hz–6 kHz.
  - **Cut/Boost**: ±20 dB; unity at noon.
  - **5-position Bandwidth**: Q, from thin to fat.
  - **Gate knob** (threshold) plus a **Noise Gate footswitch**. The gate does not work in bypass.
  - **On/Off**: true bypass.
- Expression: TRS input; "**will only work with the Stone Deaf EP-1** expression pedal because it uses the same custom components" (manual p.2). The EP-1 enables wah (boost + thin Q), phaser (cut + thin Q) or tone sweep (medium/fat Q).
- **POWER**: manual: "9v Power supply centre negative **2.1mm Boss Style** (use isolated power supply to reduce noise) **Current Draw is 55mA**". The Italian product page says "55mA minimum"; the current English product page says "9v 100mA" (presumably a supply recommendation, **UNVERIFIED**). Isolated supply strongly recommended.
- Size: 7 × 10.1 × 15.3 cm, 690 g (product page).
- GOTCHAS:
  - Volume matching depends on the Q, cut/boost and freq settings. When boosting, turn Balance down; when cutting, turn it up (p.2).
  - The manual's feature list also says "Foot-switchable channel selection of overdrive and fuzz", but no such control is described anywhere else. It is probably a carry-over (**UNVERIFIED**; check the unit).
  - A "Black Edition" variant exists with a revised voicing; which version the owner has is **UNVERIFIED**.
  - Bass use: the 35 Hz lower limit covers bass. The Italian page recommends a DI for non-guitar sources.

---

## echomaster — Death By Audio Echo Master

Files: `echomaster/manual.pdf` (official; its text is vector outlines, so it can't be searched) and `echomaster/product-page.html`. The manual text below was read from the dealer-hosted text copy (Sound Creation URL in the manifest). It is the same one-page content.

- No presets, no MIDI. **No bypass footswitch** (always on; product photo, dealer listings).
- Manual:
  - **F-BACK**: number of repeats, from 1 to infinite to "insane volume blasting oscillations". The red "infinite feedback buildup time in seconds" scale "indicate[s] a large volume boost".
  - **MIX**: "1:0 = 100% Dry; 0% Echo, 1:1 = 50% Dry; 50% Echo" (the same text also says "all the way up to being louder than the clean signal"). The product page says it sweeps "from bone-dry to a 50/50 wet/dry blend".
  - **TIME**: 30–620 ms. "Times above 290ms creates beautiful NOISE AND DISTORTION".
  - **FX LOOP**: SEND/RECEIVE, "before the echo and … not controlled with the MIX control … always blended 100%". SEND can also split the clean signal.
  - **WARNING**: "1. Connect power before plugging in the xlrs. 2. This pedal is capable of very loud feedback."
- **POWER** (official product page): "Standard 9 VDC power supply with a **2.1mm negative center** barrel … **Current Draw: 25 mA**". The 9 VDC supply is included (US or EU). DBA "strongly recommend[s] using the included power supply or a similar low-noise power supply".
- Phantom / mic type: the official page describes a "transformer-balanced mic preamp" (matched Bourns input transformers) and says nothing about phantom power. "Does not pass +48 V" and "output closer to mic level than line level" come only from a dealer (pedalzoo.com), attributed to a DBA FAQ that is not on deathbyaudio.com/pages/faqs. **UNVERIFIED**. The pedal provides no phantom power, so condenser mics would need phantom supplied some other way. Treat it as dynamic-mic-only, and keep RC-505 phantom OFF on the channel it feeds.

---

## CORRECTIONS to `src/data/gear.ts`

### ridge
- `bypass: 'CC28 = 127 engage / 0 bypass (works per Morningstar; not in Kernom docs)'` and the ccs row `{ cc: 28, param: 'Engage / bypass (undocumented)' }` are **wrong**: CC28 **is** documented as "FS on/off", min=0 max=127 (p.25 §19). Only the 0 = off / 127 = on meaning is undocumented.
- The ccs list is **missing CC26 = EXP (0–127)** and **CC27 = FS preset (0–127)** (p.25).
- `expression: '… Not reachable over MIDI — no expression CC.'` is **wrong**: CC26 = EXP (p.25).
- `unverified: ['CC28 bypass is from Morningstar/forum, not Kernom.', …]` should become: "CC28 is in the Kernom manual; only its value semantics come from Morningstar."
- `gotchas: 'User report: ignores CC27 …'`: CC27 is documented as FS preset (p.25). Keep this only as a user report.
- `power: '9 V center-negative, 300 mA recommended'` is incomplete: "250mA minimum, 300mA or more recommended" (p.7). Reverse-polarity protected, no battery (FAQ).
- `setChannel` is basically right. The manual says "select between the first 3 channels or to match the MIDI channel of an incoming MIDI message" (p.20); the "4th zone" wording comes from the Elipse manual. Also: VOLUME in the same menu sets Thru/Out (p.26).
- Missing: the ON/OFF power-up menu (DRIVE = instrument/line input, VOLUME = normal/punishing ±15 V) (p.16–17), and the factory reset (p.18).
- `pc`: matches the raw numbering, but note the manual labels slots "PC 1 to 128" with "preset number 1 is the favorite" (p.19, p.21) and elsewhere "PC 0" (p.14).
- `io` could add: ~1.2 ms latency, input 1 MΩ / 32 kΩ (line), output 100 Ω (p.3, p.7).

### moho
- `bypass: 'CC28 = 127 / 0 (presumed same as Ridge)'` and the ccs row "(presumed)" are **wrong**: CC28 "FS on/off" 0–127 is documented (p.23 §17). The value meaning is still **UNVERIFIED**.
- The ccs list is **missing CC26 EXP and CC27 FS preset** (p.23).
- `expression: 'Same as Ridge: … not reachable over MIDI.'` is **wrong**: CC26 = EXP (p.23).
- `unverified: ['CC28 bypass on the Moho.', …]`: it is now documented (values only are unverified).
- `power`: add "250mA minimum" (p.7).
- `thru` / `setChannel` are correct (FUZZ = channel, VOLUME = Thru/Out, p.18, p.24). The Moho has no documented input-level or punishing-voltage menu. Factory reset uses VOLUME + FUZZ at minimum (p.16).

### elipse
- `bypass: 'CC28 = 127 / 0 (presumed)'` and the ccs row "(presumed)" are **wrong**: CC28 "FS ON/OFF" is in the CC table (p.35). Its values are not given (**UNVERIFIED**).
- ccs: **missing CC26 EXP (1–127) and CC27 FS preset** (p.35).
- `expression: '… Not reachable over MIDI.'` is **wrong**: CC26 = EXP (p.35).
- CC85: the manual gives no value, only "tapping … two or more times" (p.36). Keep `unverified: 'CC85 value (127 is safe)'`.
- CC86 values, "not stored in presets", "survives power cycles" and "send 50 to reset" all **match** p.38.
- `thru` is correct (p.23), but `setChannel`/`thru` don't say which knob: **SWIRL = channel** (p.22), **SPEED = Thru/Out** (p.23), both from the PRESET-held power-up.
- `clock` is correct (ON/OFF held at power-up, SWIRL max = clock, min = tap; p.37).
- `power: '9 V center-negative, 200 mA recommended'` is incomplete: "150mA minimum, 200mA or more recommended" (p.40). The Kernom FAQ says 250 mA for all three, which conflicts.
- Missing gotcha: footswitch "reactive mode" (both footswitches at power-up, SWIRL max, SPEED max) disables preset saving. Default footswitches act on release (p.19).
- Missing: factory reset uses SPEED + SWIRL at minimum (p.18). PC 1–10 factory presets are overwritten if you save there (p.25).
- `gotchas: 'CC range is 1–127 (not 0).'` **matches** (p.35).

### acs1
- `trs: 'Type A (inferred …)'`: the manual and product page **do not state** a connector type or TRS standard. `connector: '3.5 mm TRS MIDI In + MIDI Thru'` is also not stated in the manual (it only says MIDI "IN" and "THRU", p.7). Keep **UNVERIFIED**.
- CC list: **all CCs in gear.ts match p.8** (3/9, 14/15, 20/21, 22/23, 24/25, 26/27, 28/29, 30, 31, 85, 86, 89, 90, 102–105). `cc: 30 … '0 / 127 (manual misprints 0–5)'`: the manual prints "0 - 5 / 0 - 5". The 0/127 values and `bypass: 'CC30 (0 bypass / 127 on)'` polarity are **not in the manual** (UNVERIFIED).
- `cc: 89 'Gate threshold' 0–127`: matches. The manual's normalised "values" column is 0.0–1.0, and **no on-screen display range is documented**. The 0.0–10.0 assumption behind 93 ≈ 7.3 remains **UNVERIFIED** (Steven's on-device 7.3 reading suggests a 0–10 scale).
- Gate per preset: still **UNVERIFIED**. The manual says "stored per preset" only for Out EQ (HPF/LPF) and Amp EQ (Presence/Resonance) (p.9). "Activate the noise gate" hints at an on/off parameter that isn't documented.
- `gotchas: 'Room level has no CC'` is correct. Add: **Output EQ Low/High (HPF/LPF) have no CC** either (p.8).
- `gotchas: 'Factory reset wipes custom IRs and presets'`: the manual only says "custom stored presets … erased" (p.10). IR erasure is **UNVERIFIED**.
- `presets`: "Save: hold Bypass + Boost until the LED blinks" **matches** (p.6). Add: press and release Bypass + Boost to cycle R/G/B; banks are chosen in Global Sound → Preset; Copy/Paste/Swap/Overwrite via a 3 s hold on the Right encoder; boots into the last used preset (product page).
- `power: '9 V center-negative, ≥ 300 mA'` **matches**. Add "isolated" (p.1, p.11).
- `setChannel` (Middle + Right → MIDI → Chnl) **matches** p.8–9. The gate menu path (Left + Middle → Gate) **matches** p.9.
- `cc: 102 'Room select 0–2 (room / hall / spring)'`: the order matches the manual's Type 1/2/3 list (p.3), but the 0/1/2 mapping is inferred.
- `io`: the manual says "true bypass circuitry" (p.7); the product page says "True Bypass and Buffered Bypass".

### hm300
- `power: '9 V center-negative (2.1 mm barrel), 30 mA; or a 9 V battery'`: 30 mA is correct as **consumption**. Add the recommended supply "9 V, 100 mA regulated". The manual says "**2 mm** DC jack, negative center" (already flagged in `unverified`).
- `io: '… electronic (buffered) bypass, not true bypass'`: Behringer says "electronic On/Off switch" (product page). "Buffered" is not stated (minor; inference).
- `manual`: the official PDF is now `https://cdn-media.empowertribe.com/2fd3b92b9f9f43e98ecd629748060880/M_BE_0709-ACB_HM300_WW.pdf` (V 3.0). It can replace the Juno-hosted quick start in `sources`.
- `unverified` knob label: the Behringer manual says **MID** (controls list) — confirmed.

### fig-fumb
- **Not in gear.ts.** Suggested entry facts:
  - 9 V DC centre-negative, 2.1 mm, 55 mA draw (manual). The current product page says "9v 100mA"; isolated supply recommended.
  - Mono in/out, true bypass, no MIDI.
  - TRS expression input, works only with the Stone Deaf EP-1.
  - Footswitchable noise gate (inactive in bypass).
  - Freq 35 Hz–6 kHz, ±20 dB cut/boost, 5-position Q, Balance unity at noon.

### echomaster
- `power: '9 V center-negative, 25 mA (connect power before XLRs)'` **matches** (product page + manual). Add "2.1 mm barrel, supply included".
- `gotchas: 'No phantom power and does not pass +48 V — dynamic mics only.'`: the "does not pass +48 V" part is **not in any official DBA source I could reach** (dealer only). That it provides no phantom is implied (none is mentioned). Keep as **UNVERIFIED** (already flagged).
- `io: '… output is near mic level'`: dealer only (**UNVERIFIED**). "send/return loop (pre-echo)" is **confirmed** by the manual: the loop is before the echo, 100% wet in the path, not affected by MIX.
- `settings: 'Time 30–620 ms; past ~290 ms is the deliberately lo-fi "Red Zone"'` **matches** the manual.
- `manual` URL: the product page works. The direct official PDF is `https://cdn.shopify.com/s/files/1/2261/8655/files/Death-By-Audio-Echo-master-Digital-Manual-compressed.pdf`.
- Missing: no bypass switch (always on); the F-BACK red zone means a large volume boost; MIX max = 50/50 per the scale.
