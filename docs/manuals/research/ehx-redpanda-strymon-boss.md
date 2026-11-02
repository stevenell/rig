# Group B — manual facts (retrieved 2026-11-01)

Page numbers are the printed page numbers in each PDF (for these four documents they match the PDF page index).
"UNVERIFIED" = not stated in any official document I found.

---

## pog3 — Electro-Harmonix POG3 (`pog3/manual.pdf`, Ver. 1.0 © 2024)

Voices (p.1, p.5): DRY plus **five** effect voices: −2 oct, −1 oct, **+5th**, +1 oct, +2 oct. Each voice, including DRY, has its own level slider and PAN knob (p.5). The owner is right about the fifth.
Presets: 100 (p.1); factory presets live in 1–10 (p.22).

### SAVE
- **Save a tweak**: press and hold the centre of the NavCoder for just over 1 s. If the slot is empty, "Preset Saved" shows and the slider LEDs blink. If the slot already holds a preset, it asks **Cancel / Save / Save As**: Save overwrites the same number, Save As picks another (p.3).
- Fastest save from a home screen: NavCoder D-pad **up, right, right** (Global menu → Presets → Save Preset). It saves immediately (p.12).
- **Select a slot**:
  - Footswitches: in LIVE mode, press PRESET ▲ or ▼ once to load the current number, then each press scrolls and loads (hold to scroll fast).
  - NavCoder: rotate to the number, then centre-press to load.
  - Both PRESET footswitches together, or a NavCoder centre press while a preset is loaded, unloads it and returns to LIVE mode (p.3).
  - PRESET LED: solid = preset loaded, blinking = edited, off = LIVE (p.6).
- **Factory reset**: Global menu (NavCoder up) → Factory Settings → Restore. Options are **Presets 1–10** (default; overwrites slots 1–10 only), **Expression**, **Display**, or **All Settings** (erases all presets, restores 1–10 and all globals, then restarts). Back up with EHXport first (p.22).

### MIDI
- Ports: 5-pin MIDI IN and 5-pin MIDI OUT. **MIDI OUT is a thru connection only** (p.7, p.19). USB-C is for the EHXport app: editing, backup, firmware and globals (p.6). USB MIDI class compliance is UNVERIFIED.
- **Channel**: Global menu → MIDI → MIDI Channel: **Omni (default)**, 1–16 (p.11, p.19).
- **Thru**: Global menu → MIDI → MIDI Thru: **Off (default)** / On (p.11).
- **MIDI Keyboard**: Off (default) / On. When On, MIDI notes play the voices and respond to velocity and pitch bend (p.19).
- **Clock**: not mentioned anywhere in the manual (no clock-synced parameters).

CC map (pp.19–20). On/off CCs use 0 = off and 1–127 = on.

| CC | Function | Values |
|---|---|---|
| 1 | Mod wheel → DETUNE slider | 0–127 |
| 4 | Expression MSB ("if only one CC, use 4") | 0–127 |
| 7 | MASTER VOL | 0–127 |
| 9 | INPUT GAIN slider | 0–127 |
| 36 | Expression LSB (fine) | 0–127 |
| 70 / 71 / 72 | LEFT / RIGHT / DIRECT output enable | 0 off, 1–127 on |
| 73 | EXP enable | 0/1–127 |
| 74 | FOCUS enable | 0/1–127 |
| 75 / 76 / 77 | DRY ATTACK / DRY FILTER / DRY DETUNE | 0/1–127 |
| 78 | Home screen view | 0–4 |
| 79 | EFFECT enable | 0 = bypass, 1–127 = effect |
| 80 | Save to preset (value + 1) | 0–99 |
| 81 | Load preset (value + 1) + effect ON | 0–99 |
| 82 | Load preset (value + 1) + effect OFF (bypass) | 0–99 |
| 102–107 | Pan: DRY, −2, −1, +5th, +1, +2 | 0–127 |
| 108 / 109 / 110 | Q / ENV / SPREAD knobs | 0–127 |
| 111–116 | Level: DRY, −2, −1, +5th, +1, +2 | 0–127 |
| 117 / 118 / 119 | ATTACK / FILTER / DETUNE sliders | 0–127 |
| 122 (**ch 16 only**) | Local control | 0 = off, 1 = on (default on) |
| 124 (**ch 16 only**) | OMNI OFF | 0–127 |
| 125 (**ch 16 only**) | OMNI ON | 0–127 |

PC map (p.21), in the manual's own numbering:
- **1–100**: load that preset.
- **122**: EFFECT footswitch (toggle).
- **123 / 124**: PRESET down / up footswitch press.
- **125**: EFFECT OFF (force bypass).
- **126**: EFFECT ON.
- **127**: toggle Preset ↔ Live.
- **128**: go to Live mode.

The table goes up to "128", so the manual uses 1-based display numbering. Raw PC value = manual number − 1 (preset 1 = raw PC0) is strongly implied but **not stated** (UNVERIFIED). Whether a preset PC also turns the effect on is not stated (UNVERIFIED). CC81/82 avoid both questions.

- Bypass CC: **CC79** (0 = bypass). Alternatives: CC82 (load + bypass) or PC 125/126 in manual numbering.
- **Expression** (p.7):
  - 1/4" **TRS** pedal, **10 kΩ–100 kΩ** pot, **wiper on tip**. Ring/sleeve roles are not stated, but the conventional ring = reference is UNVERIFIED.
  - Or **CV 0–5 V on a TS plug**. Do not exceed 0–5 V (p.22).
  - Listed pedals: EHX Expression, EHX Dual Expression, EHX Next Step, Boss FV-500L, Moog EP-3, M-Audio EX-P.
  - Hold EXP for 2 s for the Expression menu: modes Volume (default), Crossfade, Warp, Filter, Freeze+Gliss, Freeze+Volume; plus Reverse, No-Pedal Value 0–127, and Calibration (only shown with a plug inserted) (pp.11, 15–18).
  - Over MIDI, CC4 is the pedal's position, 0–127.

### POWER
- **9 VDC, centre-negative, 300 mA current draw** ("Current Draw: 300mA at 9V", p.22; "current requirement is 300mA", p.6). This is the stated draw; supplies under 300 mA "may cause the device to act unreliably" (p.1).
- Maximum 10.5 VDC (p.1, p.6, p.22). Included adapter: EHX **9.6 VDC / 500 mA** (p.1, p.22).
- Plug size is not stated (UNVERIFIED; standard 2.1 mm assumed).

### GOTCHAS
- It ships in **OMNI** with **MIDI Thru Off**. It will react to every channel, and nothing passes downstream until Thru is turned On (p.11).
- CC122/124/125 act as system commands only on **channel 16** (p.20). Avoid CC122 = 0 on ch 16 (Local Off freezes the panel).
- After loading a preset, any slider you touch takes over from the stored value. The LED blinks to show the mismatch, and the "last source wins" rule covers presets, MIDI, EXP, EHXport and physical controls (p.6).
- FOCUS must be on for Warp and Freeze to affect the +1/+2 voices. The −2, −1 and +5th voices always warp (pp.5, 17–18).
- The SPREAD delay skips the two sub-octave voices (p.5). DETUNE affects only +1/+2, plus DRY if DRY DETUNE is on (p.5).
- With MIDI Keyboard On, any notes on its channel (or all channels in OMNI) will play the voices (p.19).
- Factory "All Settings" restore wipes all 100 presets (p.22).

### CORRECTIONS (gear.ts vs manual)
- `power: '9 V, 300 mA'`: correct but incomplete. Add **centre-negative, 300 mA draw, max 10.5 V; ships with a 9.6 V / 500 mA EHX supply** (pp.1, 6, 22).
- `role` "five voices (−2, −1, a fifth above, +1, +2) plus dry, each with its own level and pan … 100 presets": **correct** (pp.1, 5).
- CC list 1, 4, 7, 9, 36, 70–82, 102–119, ch16 122/124/125: **verified exactly** (pp.19–20). Small fixes:
  - CC122 values are 0 = Local Off, 1 = Local On, default On.
  - CC124/125 accept 0–127.
  - CC1 and CC119 both drive DETUNE.
- `pc: 'Manual is 1-based: preset 1–100 = raw PC0–99'`: the manual lists PC **1–100** (p.21). The raw −1 offset is still **inferred** (UNVERIFIED); keep that line in `unverified`.
- `bypass: '… (or raw PC124 off / PC125 on)'`: manual numbering is **PC125 = EFFECT OFF, PC126 = EFFECT ON** (p.21), so raw 124/125 holds only under the same −1 inference. gear.ts also omits the other system PCs: 122 EFFECT toggle, 123/124 PRESET down/up, 127 Preset↔Live toggle, 128 Live mode.
- `defaultChannel: 'OMNI'` and `thru: 'MIDI Thru is OFF by default'`: **correct** (p.11).
- `presets: '… Save: hold NavCoder ~1 s'`: correct. Add the Cancel/Save/Save As prompt for occupied slots and the up-right-right shortcut (pp.3, 12).
- `expression`: correct (TRS, 10k–100k, wiper on tip, EX-P listed, six modes). Add that CV is **0–5 V on a TS plug** and that Boss FV-500L and Moog EP-3 are also listed (p.7).
- Missing from gear.ts: the **MIDI Keyboard** mode (default Off) and the factory-reset procedure.
- `clock: 'n/a'`: consistent with the manual, which never mentions clock.
- `pedal-presets.ts` "CC81 value = preset − 1": **verified** (p.20: "send data value 00 to load Preset 1").

---

## tensor — Red Panda Tensor (`tensor/manual.pdf`, "Firmware 1.2.3+, March 2023"; current firmware 1.2.7 per the downloads page)

### SAVE
- **Save a tweak**: hold the **HOLD + ON footswitches together for several seconds, then send a MIDI Program Change**. The preset saves to that PC's slot (p.25). Other routes:
  - SysEx `F0 00 02 23 08 13 <slot> F7`, where slot = "program change number" (p.28).
  - The web editor's **Preset** tab (p.29), or the TouchOSC template.
  - A configured remote switch: hold a button for 2 s (p.16).
- Presets store knobs, toggles, expression assignment, loop decay and glide (p.8). The right LED blinks green when a preset loads (p.8).
- **Select a slot**: only by MIDI PC (31 presets, p.8, p.25), the remote switch, or the web editor. There is no front-panel preset selection.
- **Factory reset** (configuration only; **presets are not affected**) (p.12):
  1. Unplug the pedal and set the HOLD and DIR toggles **down**.
  2. Hold **ON** while plugging in power. The right LED goes solid white.
  3. Flip HOLD and DIR **up**. The left LED blinks green and the right LED is solid blue.
  4. When both LEDs cycle through all colours, the reset is done. Power-cycle.

### MIDI
- Inputs: **class-compliant USB MIDI (in/out, mini-USB)**, plus **TRS MIDI in only** on the CTRL jack ("tip active"). The CTRL jack has **no optocoupler** (pp.15–16, 19). Thru: none.
- **Channel**: default **1** for transmit and receive (pp.12, 19). Change it via SysEx `F0 00 02 23 08 12 <ch−1> F7` (00 = ch 1 … 0F = ch 16), the web editor, or TouchOSC. The setting is remembered at power-off (pp.19, 27).
- **Clock**: not mentioned in the manual. The CTRL jack can take a tap-tempo switch, configured in the web editor (p.16).

CC chart (pp.20–24):

| CC | Destination | Values |
|---|---|---|
| 4 | Expression (CTRL input) | 0–127 |
| 20 | Speed | 0 = −100% (reverse) · 64 = stop · 127 = +100%; steps of 12.5% every 8 values |
| 21 | Time | 0 = 1:4 stretch · 64 = 1:1 · 127 = 4:1 compress |
| 22 | Pitch | 0 = −2 oct · 64 = unison · 127 = +2 oct |
| 23 | Blend | 0 = 100% dry · 127 = 100% wet |
| 24 | Random | range not given |
| 25 | Loop decay | 0 = 0 dB, then 0.25 dB per step … 126 = −31.5 dB · 127 = off (previous loop fully muted, i.e. splice) |
| 28 | Hold mode | 0–42 Next · 43–85 Replace · 86–127 Overdub |
| 29 | Loop direction | 0–42 Reverse · 43–85 Alternate · 86–127 Forward |
| 30 | MIDI transpose (overrides CC22; not saved) | 40 = −2 oct … 64 = unison … 88 = +2 oct, 1 semitone per step |
| 31 | Pitch glide rate (time per octave) | 0 = min · 127 = max |
| 62 | Play once | 64–127 |
| 65 | Forward ↔ SPEED knob | 0–63 forward · 64–127 knob |
| 66 | Full speed ↔ TIME & PITCH knobs | 0–63 full speed · 64–127 knobs |
| 76 / 77 / 78 | Toggle speed / time / pitch | 0–63 neutral · 64–127 knob |
| 79 | Toggle random | 0–63 off · 64–127 knob |
| 80 | HOLD footswitch (send gated 127/0) | 0–63 release · 64–127 press |
| 81 | ON footswitch (gated) | 0–63 release · 64–127 press |
| 85 | HOLD momentary/latch | 0–63 mom · 64–127 latch |
| 86 | ON momentary/latch | 0–63 mom · 64–127 latch |
| 87 | Hold/Sample (receive only, **deprecated**) | 127 rec · 96 overdub · 64 loop play · 48 one-shot · 24 stop · 0 live/clear |
| 88 | **Bypass** (receive only) | 0–63 bypass · 64–127 on |
| 90 | Drift (receive only) | 0–63 off · 64–127 on |
| 112 / 113 / 114 | Loop record / overdub / play-retrigger | 64–127 |
| 115 / 116 / 117 | One-shot play / stop loop / clear loop → live | 64–127 |

There is no CC26 or CC27.

- **PC**: "The Tensor can store 31 presets for recall via MIDI program change messages" (pp.8, 25). The manual does **not** say whether the slots are PC0–30 or 1–31, what happens on a PC for an empty slot, or whether a PC engages the effect (all UNVERIFIED).
- **Bypass CC**: CC88.
- **Expression / CTRL jack** (pp.8, 15–16):
  - Wiring: tip = 0–3.3 V input (**wiper**), **ring = 3.3 V output** (current-limited), sleeve = ground. **5–25 kΩ linear** pots work best.
  - CV: 0–3.3 V on the tip. Use TRS with the ring unconnected.
  - To configure the jack, **hold the right (ON) footswitch while plugging in** the pedal or switch. The right LED blinks yellow ×3. Rock heel, then toe, and adjust knobs for each end (up to 6 parameters). Hold the right footswitch for 3 s to save (green blink).
  - The port mode is global. EXP assignments are stored per preset.
  - The jack does one job at a time: EXP, CV, tap, remote switch or TRS MIDI.

### POWER
- **9 V DC, centre-negative, 2.1 mm I.D. × 5.5 mm O.D. barrel; power consumption 220 mA** (spec, p.35). This is the measured draw.
- The rear-panel legend reads "9 VDC 250 mA" (p.6), and the product page says "Requires a 9V DC 250 mA power supply" (recommended supply).
- The web editor Config tab shows the PSU voltage; a low reading means an inadequate supply (p.30).

### GOTCHAS
- Serial numbers **below 67000** support **mono in/mono out only** and 4.7 s hold (p.8). Stereo halves hold time from 9.4 s to 4.7 s (pp.5, 8, 11).
- Default I/O is **mono in → stereo out on one TRS output** (L tip / R ring) (p.11).
- TIME compression works only on loop playback, not live (p.7).
- The NXT hold mode's max loop is 4.8 s, quoted as 2.4 s in mono in one place. The manual contradicts itself here (pp.10, 14).
- Bypass mode defaults to **Auto**: DSP bypass when ON is momentary, analog bypass when latching. Kill Dry mutes dry even in bypass (p.11).
- Over TRS MIDI the web editor can send but cannot read the pedal state (p.19).
- CC87 is deprecated; use CC112–117 (p.21).
- The web editor needs Chrome over **https** and firmware ≥ 1.2.0 (pp.29–30).

### CORRECTIONS (gear.ts vs manual)
- `power`: **missing in gear.ts**. Add "9 V DC centre-negative, 2.1 mm, 220 mA draw (panel and product page say 250 mA)" (pp.6, 35).
- CC list 4, 20–31, 62, 65, 66, 76–90, 112–117:
  - **CC87 is missing** from gear.ts (deprecated Hold/Sample, receive-only, p.21).
  - **CC26/27 do not exist**, so "20–31" is really 20–25 and 28–31.
  - Values for **CC65/66** (0–63 forward/full speed, 64–127 knob) and **CC31** (0 = min, 127 = max glide time per octave) are missing.
  - CC24 Random has no range in the manual; keep "(assumed)".
  - CC25: 127 is "off" (old loop fully muted), which behaves as splice. OK.
  - CC88/90 are receive-only.
- `pc: '31 presets = PC0–30. A PC for an unsaved slot is ignored.'`: only "31 presets" is in the manual (pp.8, 25). Move the **0–30 numbering and the "unsaved slot ignored" claim to `unverified`**.
- `io: '… Stereo-in on serial ≥ 067000.'`: the manual says units **below 67000 are mono in and mono out** (p.8), so stereo **out** also needs serial ≥ 067000.
- `setChannel` (web editor or SysEx `F0 00 02 23 08 12 <ch-1> F7`) and `defaultChannel: '1'`: **correct** (pp.12, 27).
- `presets: '… Save: hold HOLD+ON a few seconds, then send the PC; or SysEx / web editor'`: **correct** (pp.25, 28, 29).
- `trs: 'Tip active (tip = data, ring unused)'`: "tip active" is correct (p.15). "Ring unused" is not stated (UNVERIFIED).
- `expression: 'Tip = wiper, 5–25k linear'`: correct. Add ring = 3.3 V reference and the CTRL-config procedure (hold ON while plugging in) (pp.15–16).
- `clock`: the manual is silent, so this claim rests on the FAQ only. The firmware version (1.2.7) matches the downloads page.
- Missing from gear.ts: the factory-reset procedure (p.12), bypass-mode default Auto (p.11), and the 9.4 / 4.7 s hold limits (p.5).

---

## nightsky — Strymon NightSky (`nightsky/manual.pdf`, Rev F 10.22.2020 — latest; firmware v1.07)

### SAVE
- **Save a tweak**: **hold FAVORITE until its LED flashes BLUE**, then release. Finish the save one of three ways (p.20):
  1. Press FAVORITE again to save to the current location (which may be a MIDI-selected location).
  2. Press a PRESET button (1–8), then FAVORITE. Press the same PRESET button twice first to switch to the other bank.
  3. Send a MIDI PC to save to that location.

  Press INFINITE to exit without saving. A save stores knobs, switches, Live Edit functions, expression settings, morph and the sequence (p.20).
- **Select a slot**: PRESET buttons 1–8 select an onboard preset and engage FAVORITE. Press the lit button again to toggle banks: **green = 1–8, amber = 9–16**. FAVORITE toggles between the preset and the live knobs (p.19).
- **Factory reset** (p.40): **hold ON while powering up** and release when the ON LED flashes. Turn LENGTH from 0 → 100% and back **twice**. The FAVORITE LED goes amber, red, amber; then all three footswitch LEDs flash red and the pedal restarts.
  - The full manual says this "restores the pedal to factory power-up modes and Live Edit Functions".
  - The Quick Start (Rev A, p.10) says "**This will replace all presets with the factory defaults**." Assume presets are wiped.

### MIDI
- Ports: 5-pin MIDI IN, 5-pin MIDI OUT, USB (MIDI and firmware), and the EXP jack in MIDI mode. It responds on all three inputs (p.14).
- **Power-up (global) menu**: hold INFINITE while connecting power and release when all three footswitch LEDs light. Settings persist through power cycles (pp.29–31). Press any footswitch to exit.
  - **MIDI channel** (SPEED knob → ON LED): 1 = green (**default**), 2 = amber, 3 = red, **4–16 = blue**, which takes the channel of the **next incoming Program Change** (p.30).
  - **TRS MIDI output** (LENGTH knob → FAVORITE LED): On = green (UI messages only), Through = amber, Off = red. The manual marks Off as default on p.30 but lists "TRS MIDI Output Mode: On" in Factory Settings on p.41. "If you are only sending MIDI data to NightSky … must be set to OFF" (p.30).
  - **Send MIDI CC**: PRESET 4, default Off (red) (p.31).
  - **Send MIDI PC**: PRESET 5, default Off (red) (p.31).
  - **5-pin DIN MIDI Through**: PRESET 6. **On = green (default) sends only NightSky's own UI messages. Through = red echoes incoming MIDI** (p.31; p.41 "DIN MIDI Thru Mode: On").
  - Bypass mode: PRESET 1, True (default) or Buffered. Persist: PRESET 2, default Off (p.29).
  - EXP jack mode (REVERB knob → INFINITE LED): Expression = green (default), MIDI = blue, Preset Up/Down = red, MOD/TONE/VOICE bypass = white (p.15).
- **Program Change** (pp.19, 36):
  - **300 locations, numbered 0–299**, in banks via CC0: bank 0 = 0–127, bank 1 = 128–255, bank 2 = 256–299. The pedal always powers up in bank 0.
  - **The onboard presets 1–16 are PC 0–15**: PC 0–7 light the buttons green, PC 8–15 amber (the manual misprints this as "9–15").
  - PC 16–126 change the FAVORITE LED to amber only.
  - **Bank 0, PC 127 = Manual mode**: live knobs, nothing can be stored there.
  - Whether a PC also engages a bypassed pedal is not stated (UNVERIFIED).
- **Clock**: it only syncs the **sequencer tempo** (p.14) when **Respond to MIDI Clock** is on. Set it by holding PRESET 1 + 4 and turning SPEED (ON LED: red = Off, the **default**; green = On). CC63 does the same (p.26). Live Edit functions are saved per preset (p.25). With clock arriving, a single FAVORITE (tap) press starts the sequence (p.23). How clock maps to step length is UNVERIFIED.
- **MIDI expression**: hold PRESET 1 + 4 and turn LOW CUT; default Off. CC100 is ignored unless it is On (CC60) (p.26).

CC chart (pp.37–39). On/off CCs use 0 = off and 1–127 = on.

| CC | Parameter | Range / values |
|---|---|---|
| 0 | Bank select | 0–2 |
| 11 / 12 | Mix: reverb level / dry level | 0–127 |
| 13 | Mod speed | 0–127 |
| 14 | Mod target | 0 verb · 1 pitch · 2 filter |
| 15 | Mod depth | 0–127 |
| 16 | Mod shape | 0 tri · 1 sq · 2 ramp · 3 saw · 4 random · 5 env |
| 17 / 18 | Pre-delay / Length | 0–127 |
| 19 | Texture | 0 sparse · 1 dense · 2 diffuse |
| 20 | Size/Pitch | 0–127 |
| 21 | Quantize | 0 smooth · 1 half step · 2 scale |
| 22 / 23 | Low cut / High cut | 0–127 |
| 24 | Filter | 0 regen · 1 lowpass |
| 25 | Lowpass Q | 0–127 |
| 26 | Voice interval | 0–25: 0 −oct … 11 −m2, 12 −detune, 13 +detune, 14 +m2 … 25 +oct |
| 27 | Scale | 0 min pent · 1 maj pent · 2 major · 3 dorian · 4 min blues · 5 harm min · 6 whole tone · 7 diminished |
| 28 | Shimmer | 0 input · 1 regen |
| 29 | Shimmer level | 0–127 |
| 30 | Glimmer | 0 off · 1 high · 2 low |
| 31 | Glimmer gain | 0–127 |
| 33 | Drive | 0 off · 1 pre · 2 post |
| 34 | Drive level | 0–127 |
| 35 / 36 | Freeze / Morph | 0 off, 1–127 on |
| 37 | Morph speed | 0–127 |
| 41 | Sequence mode | 0 preset · 1–127 sequence |
| 42–49 | Seq step 1–8 on/off | 0 / 1–127 |
| 50–57 | Seq step 1–8 size | 0–127 |
| 58 | Sequence glide | 0–127 |
| 60 | MIDI expression on/off | 0 / 1–127 |
| 63 | MIDI clock on/off | 0 / 1–127 |
| 80 / 81 / 82 | Footswitch ON / FAVORITE / INFINITE | 0 release · 1–127 press |
| 83 | Persist | 0 off · 1–127 on |
| 93 | Sequence tap | any value |
| 100 | Expression pedal | 0–127 |
| 102 | **Bypass/On** | 0 bypass · 1–127 on |

There is no CC32 or CC59. In SIZE/PITCH MIDI note mode, notes C−2 to C0 cover a 2-octave range in half steps (p.39).

- **Expression** (pp.15, 32–33): 1/4" TRS, **25 kΩ minimum** pot (Strymon FAQ: Moog EP-3, Mission EP-25K).
  - Setup: hold **PRESET 1 + 8** for 1 s (all buttons flash green). Rock to heel and set knobs (buttons 1–4 flash red once edited). Rock to toe and set knobs (5–8). Press any PRESET button to store and exit.
  - Settings are saved per preset.
  - Tip/ring polarity is not stated (UNVERIFIED).
  - Morph is a separate feature: hold **PRESET 2 + 7** to set the morph knobs, and hold ON to sweep (p.28).

### POWER
- **9 VDC, centre-negative, 300 mA minimum**. This is a **recommended supply rating, not a measured draw** (pp.16, 52; Strymon FAQ). Strymon publishes no measured draw.
- Do not exceed 9 V (Strymon FAQ "maximum 9 volts").
- Plug: **2.1 mm barrel** (Strymon NightSky/StarLab FAQ).
- The manual says "use the included power supply" (p.16), but the product page says "power supply NOT included".

### GOTCHAS
- The manual contradicts itself on the **TRS MIDI output default** (Off on p.30, On on p.41). The MultiSwitch Plus setup requires it On (p.34).
- Enabling **Persist** forces Buffered Bypass (p.29).
- Loading a preset while in Sequence mode stops the sequence and drops back to reverb mode (p.35).
- A sequence needs at least 2 active steps. Unlit steps are skipped, not rests. Max step length is 2000 ms (pp.21, 23).
- MIDI clock and MIDI expression are Live Edit settings that are Off by default and saved per preset (pp.25–26, 41–42).
- In MOD/TONE/VOICE bypass mode the section LEDs come back lit on preset recall, whatever the saved state (p.35).

### CORRECTIONS (gear.ts vs manual)
- `power`: **missing in gear.ts**. Add "9 VDC centre-negative, 2.1 mm, 300 mA minimum supply (no published draw)" (pp.16, 52).
- CC list 0, 11–37, 41–60, 63, 80–83, 93, 100, 102: **gear.ts matches the manual exactly** (pp.37–39). There is no CC32 or CC59, so "11–37" and "41–60" have those gaps. CC93 accepts any value.
- `pc: '16 onboard (PC0–15) + 300 over MIDI …'`: **wrong**. The 300 locations (0–299) **include** the 16 onboard presets, which are PC 0–15 in bank 0 (pp.19, 36). Bank 2 reaches only PC 0–43 (presets 256–299). "Bank-0 PC127 = Manual" is correct.
- `setChannel` (hold INFINITE at power-up → SPEED; green 1, amber 2, red 3, blue = learn from the next PC): **correct** (p.30).
- `thru` (PRESET 6; default On = own messages; RED = Through): **correct** (p.31). gear.ts does not mention Send CC (PRESET 4) and Send PC (PRESET 5), both default Off.
- `trs: 'Type A (tip = receive)'`: **not in the manual** (UNVERIFIED).
- `clock`: correct (Respond to MIDI Clock / CC63, default Off, per preset) (pp.26, 41).
- `expression`: correct (TRS, ≥ 25k, PRESET 1 + 8 heel/toe, CC100 needs CC60). Tip = wiper is UNVERIFIED.
- `presets`: describes only the sequencer. Add the **save procedure** above (p.20) and the factory reset (p.40).
- gotcha "Manual contradicts itself on the TRS MIDI Output default": **confirmed** (p.30 vs p.41).
- `pedal-presets.ts` "NightSky onboard presets (PC 0–4 = onboard 1–5)": **verified** (p.19 "onboard presets 1–16 are assigned to MIDI Program Changes 0–15").

---

## rc505 — Boss RC-505mkII (`rc505/manual.pdf` eng04; `rc505/parameter-guide.pdf` eng04, "Version 1.3 and later"; current system program Ver.1.50)

### SAVE
- **Save (WRITE)**: press **[EXIT] + [ENTER] together** to open the WRITE screen. Press the **[1] or [2] (WRITE)** knob, turn [1]–[4] to choose the destination memory (skip this to keep the current one), then press **[ENTER]**. Don't power off while it shows "EXECUTING…" (owner's manual p.12).
- Unsaved recordings and edits are lost when you change memory or power off (p.12).
- CLEAR a memory: [EXIT] + [ENTER], then the [3]/[4] (CLEAR) knob, choose the memory, [ENTER] (p.12).
- A footswitch or button can also be assigned **MEMORY WRITE** (Parameter Guide p.22).
- **Select a memory**: knob [1] on the play screen (KNOB FUNC 1 = MEMORY by default; PG p.30), MEMORY INC/DEC CTL functions, or MIDI PC. MEMORY EXT MIN/MAX limits the range (PG p.30).
- **Factory reset**: [MENU], page to FACTORY RESET, press the **[4]** knob, then choose **MEMORY** (memories 01–99), **SYSTEM**, or **MEMORY+SYSTEM** (shown as "MEM+SYS"/"SYS+MEM"). Press [ENTER] (owner's manual p.24; PG p.33).

### MIDI
- Ports: 5-pin MIDI IN and OUT, and USB-B (USB MIDI plus audio) (owner's manual pp.6, 25).
- **Channel**: MENU → MIDI → RX CH **CTL** (receives PC/CC to switch memories and control the unit), RX CH **RHYTHM** (notes that play drums), RX CH **VOICE** (notes for HARMONIST/VOCODER), and **TX CH** (1–16 or RX CTL) (PG p.29).

Factory defaults (bold in PG p.29, recovered from the PDF font data):

| Setting | Default | Options |
|---|---|---|
| RX CH CTL | **1** | 1–16 |
| RX CH RHYTHM | **10** | 1–16 |
| RX CH VOICE | **1** | 1–16 |
| TX CH | **RX CTL** | 1–16, RX CTL |
| SYNC CLOCK | **AUTO** | AUTO / INTERNAL / MIDI / USB. AUTO priority is MIDI > USB > internal |
| SYNC (CLOCK) OUT | **ON** | OFF / ON |
| SYNC START | **ALL** (track + rhythm) | OFF / ALL / RHYTHM |
| PC OUT | **ON** | OFF / ON |
| THRU MIDI IN / THRU USB IN | **OFF** | OFF / MIDI OUT / USB OUT / USB & MIDI |

- **PC** (owner's manual eng04 p.21): "You can receive Program Change messages numbered **0 through 98**, corresponding to the 99 individual memories **01–99**." PCs above that range are not received, and **bank select (CC0/32) is ignored**. So raw PC0 = memory 01.
  - Transmit works the same way (PC 0–98, needs PC OUT = ON) (p.20).
  - The older eng02 manual said "1 through 99". Roland corrected it in eng04.
- **CC**: there is no fixed CC map. Receivable CCs are **#1–31 and #64–95**, used only as ASSIGN SOURCE in ASSIGN 1–16 (owner's manual p.21; PG p.24).
  - ASSIGN fields: SW ON/OFF; SOURCE MODE **MOMENT / TOGGLE**; SOURCE ACT LO/HI 0–127; TARGET plus TARGET MIN/MAX.
  - ASSIGN can also *transmit* CC#1–31 and 64–127 as a TARGET (PG p.28).
  - **ASSIGN settings live in the memory, so WRITE it** (PG p.24).
  - The SYNC ST/STP source means All Start/Stop from external MIDI (PG p.24).
- **MIDI Start (FA)** received means all tracks play (All Start) (owner's manual p.21). You can't change tempo while recording (p.21).
- Bypass CC: n/a (it's a looper and mixer). The nearest equivalents are ASSIGN targets such as INPUT FX on/off or MIC/INST MUTE.
- **CTL/EXP jacks** (owner's manual pp.6, 25; PG pp.17–23):
  - Two **1/4" TRS** jacks: "CTL 1, 2/EXP 1" and "CTL 3, 4/EXP 2". Each takes one expression pedal or one or two footswitches (FS-5U, FS-6, FS-7).
  - **Only FV-500H, FV-500L, EV-30 and Roland EV-5 are specified**; "by connecting any other expression pedals, you risk causing malfunction and/or damage".
  - EXP functions include track/current-track level, tempo up/down, IN/TR FX control and rhythm level, with MIN/MAX 0–255.
  - CTL1–4 and EXP1–2 settings are **SYSTEM** or per **MEMORY** (MENU → CTL FUNC → PREFERENCE). Per-memory settings need WRITE (PG p.23).
  - Tip/ring polarity is not documented (UNVERIFIED).

### POWER
- Adapter: **PSB-1U** (included; "use only the specified AC adaptor", owner's manual p.6). Rated **DC 9.0 V, 2.0 A**, centre-negative (Roland AC Adaptor Information sheet; Roland support article).
- Unit **current draw: 1.0 A with phantom power, 0.9 A without** (owner's manual p.25; BOSS spec page). This is the measured draw.
- Plug size is not stated (UNVERIFIED). Do not power it from the pedalboard supply; Roland recommends a dedicated PSB-1U for the RC-505mkII.

### GOTCHAS
- The factory defaults **CLOCK OUT = ON** and **PC OUT = ON** mean the RC-505 sends its own clock and PCs out of MIDI OUT. Add **THRU MIDI IN = OFF**, and a downstream device (KeyStep) gets the RC-505's clock instead of the MC8's. Set THRU MIDI IN = MIDI OUT, CLOCK OUT = OFF and PC OUT = OFF.
- The owner's manual p.20 says "MIDI Clock messages are output from the RC-505mkII at all times", which contradicts the PG CLOCK OUT setting. Test with CLOCK OUT = OFF.
- **SYNC CLOCK = AUTO** (default) follows any incoming clock on MIDI or USB, with MIDI taking priority (PG p.29).
- With SYNC START = ALL (default), an incoming MIDI Start plays all tracks (p.21).
- Tracks with 1SHOT = ON or LOOP SYNC = OFF don't transmit Start/Stop (p.20).
- PC 0–98 only; bank select is ignored (p.21).
- ASSIGN and per-memory CTL/EXP settings are lost unless you WRITE the memory (PG pp.23–24).

### CORRECTIONS (gear.ts vs manual)
- `pc: 'PC selects memory 01–99 (manual: PC 1–99). Raw PC0 is probably memory 01 — test.'`: the **current manual (eng04 p.21) says PC 0–98 = memories 01–99**, so raw PC0 = memory 01 is documented. "Manual: PC 1–99" quotes the superseded eng02. Remove "PC0 vs PC1" from `unverified`.
- `manual.url` points to **eng02**. The current revision is **`RC-505mk2_eng04_W.pdf`**.
- `defaultChannel: 'RX CH CTL — check (factory default unverified)'`: the default is **RX CH CTL = 1**. The others are RHYTHM 10, VOICE 1 and TX CH = RX CTL (PG p.29). Remove "Factory MIDI defaults" from `unverified`.
- `clock` (SYNC CLOCK options AUTO/INTERNAL/MIDI/USB; SYNC START OFF/ALL/RHYTHM): **correct** (PG p.29). Notes:
  - The menu label is "SYNC → OUT" (owner's manual calls it "SYNC OUT"), not "SYNC CLOCK OUT".
  - Factory defaults are **CLOCK OUT ON** and **START ALL**, so the planned OFF/OFF settings are real changes.
  - Also set **PC OUT = OFF** (default ON); gear.ts doesn't mention it.
- `thru: 'THRU MIDI IN → MIDI OUT … THRU USB IN = OFF'`: valid values. The factory default for both is **OFF**, so THRU MIDI IN must be changed (PG p.29).
- `ccs: '1–31, 64–95 … only via ASSIGN 1–16 (per memory)'`: **correct** (owner's manual p.21; PG p.24). Add SOURCE MODE MOMENT/TOGGLE, ACT LO/HI 0–127, and that ASSIGN can transmit CC 1–31 and 64–127.
- `expression` (two CTL/EXP TRS jacks, one EXP or two footswitches each; FV-500H/L, EV-30, EV-5): **correct** (owner's manual pp.6, 25). Polarity is UNVERIFIED.
- `power`: **missing in gear.ts**. Add "PSB-1U (DC 9 V, 2.0 A, centre-negative); draw 1.0 A with phantom / 0.9 A without" (owner's manual pp.6, 25; Roland adaptor sheet).
- `midiChart` label "Parameter guide v04 (Ver. 1.3)": correct, and it is still the latest (eng05 returns 403). Roland publishes no separate MIDI implementation chart for the RC-505mkII.
- Missing from gear.ts: the WRITE procedure ([EXIT] + [ENTER] → [1]/[2] → [ENTER]) and the factory-reset menu path.
