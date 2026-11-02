# Group C — manual facts (retrieved 2026-11-01)

Sources are official manufacturer documents unless noted. Section names / headings are given instead of page numbers where the PDF has no usable page labels. Anything not stated by an official source is marked **UNVERIFIED**.

---

## truetone-cs11 — Truetone 1 SPOT Pro CS11 (manual v1.3, 2024-05-15)

Files: `truetone-cs11/manual.pdf`, `truetone-cs11/product-page.html`, `truetone-cs11/faq.html`

### Per-output table

| Output | Voltage | Rated current | Switchable? | Notes |
| --- | --- | --- | --- | --- |
| 1 | 9 V DC | 500 mA | no | High-current. Use for anything drawing > 400 mA |
| 2 | 9 V DC | 500 mA | no | High-current |
| 3 | 9 V or 18 V DC | 100 mA | yes, bottom DIP switch 1 (Off = 9 V, On = 18 V) | The only 18 V outputs |
| 4 | 9 V or 18 V DC | 100 mA | yes, bottom DIP switch 2 (Off = 9 V, On = 18 V) | The only 18 V outputs |
| 5 | 9 V or 12 V DC | 250 mA | yes, bottom DIP switch 3 (Off = 9 V, On = 12 V) | The only front 12 V outputs |
| 6 | 9 V or 12 V DC | 250 mA | yes, bottom DIP switch 4 (Off = 9 V, On = 12 V) | The only front 12 V outputs |
| 7 | 9 V DC | 250 mA | no | |
| 8 | 9 V DC | 250 mA | no | |
| 9 | 9 V DC | 250 mA | no | |
| 10 | 9 V DC | 500 mA | no | High-current |
| 11 | 9 V DC | 500 mA | no | High-current |
| 12 (rear) | 12 V DC, **centre-POSITIVE** | not stated (**UNVERIFIED**) | no | Expansion output for XP5 / XP8 boxes. See the gotchas below |

- **Total**: 3450 mA, the sum of the front-output labels (outputs 1/2/10/11 4×500 + outputs 3/4 2×100 + outputs 5/6 2×250 + outputs 7–9 3×250 = 2000 + 200 + 500 + 750 = 3450). Manual: "Most likely, you will not exceed the total of all the output labels, which is 3450mA." Comparison page: "Maximum Total Current 3450mA".
- **Polarity**: all front outputs are centre-negative; only output 12 on the back is centre-positive (manual, "3 Considerations", item 2).
- **Isolation**: all 11 front outputs are "completely isolated, regulated, and filtered".
- **Output numbers are not printed on the unit**. The manual numbers them 1–11 in its front-panel diagram; the DIP switches are "in the same order as the outputs".
- **Sag / variable outputs: none.** The comparison page lists "Variable 4–9Vdc Outputs: —" and "9Vac Outputs: —" for the CS11 (the CS12 has them).
- **USB outputs: none** (none in the manual or specs).
- **Input**: 100–240 V~, 50/60 Hz, 1.5 A, IEC inlet with an included cable. "Do not remove the power plug grounding pin."
- **Size / weight**: 205 × 86 × 50 mm, 971 g; Pedaltrain brackets included (2 brackets, 4× M3×6 machine screws, 4× M4×10 / #8×0.5" self-tappers). 5-year warranty.
- **Included cables** (all DC cables centre-negative, 5.5 × 2.1 mm): 2× DC26 (26" / 660 mm, purple), 2× DC22 (22" / 559 mm, blue), 4× DC18 (18" / 457 mm, white), 3× DC12 (12" / 305 mm, yellow), 1× MC2 (splitter / current combiner). That is 11 DC cables.
- **Included converter plugs**: CL6 (green, 5.5 × 2.5 mm, reverse polarity; e.g. Eventide H9/H90), CYR (red, 5.5 × 2.1 mm, reverse polarity), C35 (black, 3.5 mm plug), CBAT (9 V battery clip), C2.5 (gray, 5.5 × 2.5 mm, same polarity; e.g. Line 6 HX / POD Go).

### Rules from the manual ("Notes on certain pedals" and "3 Considerations")
- More than 400 mA draw → use outputs 1, 2, 10 or 11.
- 12 V pedals → outputs 5 or 6 switched to 12 V (old Boss "ACA" units). 18 V pedals → outputs 3 or 4 switched to 18 V. Never put a 9 V pedal on 12 or 18 V "unless you are sure that it can handle the extra voltage".
- "Each output on a 1 SPOT Pro can actually handle more than the stated mA number. The most important thing to know is the total mA current draw of all your pedals combined." So a 300 mA pedal on a 250 mA output is within Truetone's guidance; the hard rule is the > 400 mA one above.
- Under-current is harmless: "the pedal simply won't power up or function properly. You won't damage either the pedal or power supply."
- Line 6 HX / POD Go: two of outputs 1/2/10/11 combined with the MC2 plus the C2.5 plug (FAQ: "~1000mA feed").
- Eventide H9/H90/Factor: any output rated ≥ 250 mA plus the CL6.
- Centre-positive pedals: put the CYR on the pedal end.

### POWER implications for this rig (from the documents in this group)
- **MC8 Pro needs ≥ 500 mA at 9 V** (see mc8 below), so it goes on output 1, 2, 10 or 11 under the > 400 mA rule. The plain MC8's 120 mA would fit any output.
- **Volca Keys** (centre-positive, Korg KA-350 adapter): it would need the CYR on a 9 V output, and the plug size is not confirmed (**UNVERIFIED**). Simplest is to keep it on batteries or its own adapter.
- **KeyStep 37** wants 12 V centre-positive and lists a 1.5 A adapter; outputs 5/6 at 12 V are rated 250 mA and centre-negative. Power it over USB instead.
- **VT-12** runs on 3 V (PSB-6U). **Never on any CS11 output.**
- **FRFR-GO** is mains-powered with an internal battery, and the **Alesis module** has its own 9 V / 500 mA centre-positive adapter: both stay off the CS11.

### GOTCHAS
- The manual says of the rear 12 V output: "Please do not connect any pedals directly to this output, as it will cause noise in your audio signal unless you are using an XP5 or XP8 expansion box." The 2026 product page and FAQ contradict this: "Powers Neural DSP Quad Cortex via 12Vdc output with included CYR converter". If you use it for anything but an XP box, it is centre-positive, so the CYR is needed for a normal centre-negative device.
- Output numbers are not printed on the unit, so label the cables.
- Truetone: unplug the unit when not in use.

### CORRECTIONS (gear.ts)
- gear.ts has **no `truetone-cs11` entry**, so there is nothing to correct; the table above is new data. No device's `power` field currently says which CS11 output it uses.

### UNVERIFIED
- Rear 12 V output current. Truetone only calls it "high-current" and says it can run a Quad Cortex (3 A rated, ~2 A real). A search summary said 2.5 A, but no Truetone page shows that figure.

---

## mc8 — Morningstar MC8 / MC8 PRO (HTML manuals; MC8 page updated 18/08/2026, MC8 PRO page updated 26/10/2026)

Files: `mc8/mc8-user-manual.html`, `mc8/mc8-pro-user-manual.html`, `mc8/mc8-pro-product-page.html`. No official PDF exists: the legacy manuals.morningstar.io page says "To download a PDF copy of this manual, print this page and select Save as PDF."

### Memory counts (MC8 vs MC8 PRO)
| | MC8 | MC8 PRO |
| --- | --- | --- |
| Profiles | — | 8 independent profiles, each with its own 128 banks (switch profiles only on the unit: E+H → Select Profile) |
| Banks | 30 | 128 (3,072 presets in total per profile) |
| Pages × presets per bank | 2 × 8 = 16 (A–P) + hidden Q–V (dual presses / aux) | 3 × 8 = 24 (A–X) |
| Messages per switch preset | 16 | 32 |
| Bank (enter/exit) messages | 32 | 32 |
| Expression presets per bank | 4 in "Banks, Pages & Presets", but 2 in "Expression Pedals" (**contradiction on the MC8 page**) | 4 (one per Omniport) |

### SAVE / presets
- Editing is done in the Morningstar Editor (Chrome / Opera / Brave, or the offline app; Allow MIDI access → Connect). On-device settings: **E+H** → Global Config.
- **Backup**: Editor → Controller Backup → Current Bank or All Banks (including controller settings) → .json. Restoring an All Banks file overwrites everything; a bank file replaces only the current bank. Back up before every firmware update.
- **Factory reset**: MC8: E+H → scroll to "Factory Reset" → hold the switch. MC8 PRO: E+H → Factory Reset → **"Reset Current Profile"** (per profile).
- **Safe Mode** (if an infinite loop hangs it): hold **B** while powering up; no messages execute.
- Bricked unit: the hard-reset button under the backplate loads the bootloader only (no data loss).

### MIDI
- **Receive channel**: Controller Settings → MIDI Channel (E+H → Global Config, or Editor → Controller Settings → General Configuration).
- **Incoming PC** = bank select: PC 0 → bank 1 … MC8 PC 29 → bank 30; PRO PC 127 → bank 128.
- **Incoming CC chart** (both manuals; differences marked):
  - CC0 bank up (any value); CC1 bank down; CC2 engage toggle (127 = all, 0…21 MC8 / 0…23 PRO = individual preset A…V/X); CC3 disengage toggle (same values).
  - CC4 toggle page: MC8 any value; PRO 0 = toggle, 1 = page up, 2 = page down, 3/4/5 = page 1/2/3.
  - **CC5 = Set MIDI BPM, MSB (2 bits); CC6 = LSB (7 bits)**, values 0–127. ✔ matches gear.ts. (Presumably BPM = MSB × 128 + LSB; **UNVERIFIED** inference from "2 bits / 7 bits".)
  - CC7 Looper Mode; **CC8 = MIDI Clock Tap** (0–127) ✔; CC9 jump to last used bank/page (127 / 126 / 1 / 0 variants, execute or ignore bank messages).
  - **Engage preset: MC8 CC10–31 = A–V; MC8 PRO CC10–33 = A–X.** Value = action: 0 nothing, 1 Press, 2 Release, 3 Long Press, 4 Long Press Release, 5 Double Tap, 6 Double Tap Release, 7 Long Double Tap, 8 Long Double Tap Release, 9 Release All, 10 Long Press Scroll.
  - PRO only: CC40–43 = Relay A tip / A ring / B tip / B ring (1 tap N.O., 2 tap N.C., 3 close, 4 open, 5 toggle, 6 sync to BPM 8×, 7 sync 4×).
  - **CC51–54 = engage expression preset 1–4** (0–127) ✔.
- **Clock**: "MIDI Clock Persist" (on = keeps sending until a Stop command; off = stops on any other event). "Ignore MIDI Clock" (on = ignore incoming clock; off = incoming clock overwrites the internal clock). "MIDI Clock Port Settings" choose which outputs send clock. Clock Slots store preset BPMs (Editor → Controller Settings → MIDI Clock Slots).
- **Thru**: MC8 has "MIDI Thru" (on/off; A+H toggles it) and "Cross MIDI Thru" (USB ↔ MIDI In/Out, both directions). MC8 PRO replaces these with a **"MIDI Thru Settings Matrix"** ("Set which pathways allow MIDI to be relayed").
- **USB**: 4 virtual MIDI ports (a setting chooses how many are active). PRO: USB-C Device port (high speed; **not** compatible with a CME WIDI uHost, which must go on the Host port) + USB-C Host port (UAFX, Nano Cortex, GP-5, C4…; "Mirror USB Host" setting). PRO also has BLE MIDI (peripheral role; "Bluetooth Startup Delay" OFF disables it).
- **MIDI Message Converter** (Editor → Controller Settings): converts incoming messages at output (default) or at input.
- **Omniports (4)**: TRS MIDI out, expression in, or aux-switch in. MIDI Out modes: **Standard** (MIDI on tip, ring powered), **Tip Active** (tip, ring floating), **Ring Active** (ring, tip floating), **Type B** (ring, tip powered). The manual says "3 TRS MIDI configurations" but lists 4. Omniports "are not able to send Sysex". Never apply power or CV to them; no amp switching or analog tap (on the PRO that is what the Relay ports are for).
- **PRO extras**: 3.5 mm TRS MIDI In + Out; 2 relay ports (A/B, tip + ring, N.O./N.C. default set in Controller Settings).
- **Dual presses**: MC8: A+B bank down, C+D bank up, B+C toggle page, E+F/F+G/G+H = hidden Q/R/S (page 1) or T/U/V (page 2), A+H toggle MIDI Thru, E+H menu. PRO: A+B / C+D bank, E+F page down, G+H page up (B+C also pages up), A+E / B+F / C+G / D+H "Engage Preset J / K / M / N" (letters exactly as printed; looks like a typo).

### EXPRESSION
- Omniport set to Expression (Controller Settings → Configure Omniports → Expression). TRS pedal = "Voltage Divider" read type; TS pedal = "Rheostat".
- Pot: "10k ohm linear potentiometers give the most accurate and smoothest response, although 10k – 25k ohm linear potentiometers will work fine too." For jitter with non-10k pedals, set Expression Sensitivity to Medium or Low.
- Calibrate: E+H → Edit Expression Preset → Calibrate Expression (or Editor → Configure Omniports → Expression → Calibrate). Pick the type, heel → Next, toe → Next.
- Expression presets are per bank.

### POWER
- **MC8**: 9–12 V DC centre-negative, "at least **120 mA** at 9VDC". Also full USB bus power, or phantom 9–12 V AC/DC on MIDI OUT pins 6/7 (polarity irrelevant; chained on to MIDI IN pins 6/7).
- **MC8 PRO**: 9–12 V DC centre-negative, "at least **500 mA** of power at 9VDC" at the default 70 % brightness; **+100 mA if the relay ports are used** (product page: "Min 600mA (if using Relay Ports)"); more if the USB Host port powers a device or brightness is raised (30–100 %). USB bus power or phantom on MIDI OUT pins 6/7 also work; on the PRO, phantom power is **not** chained to MIDI IN.
- Both: "DO NOT USE MORE THAN 12V as that will damage the device."
- Plug size not stated (**UNVERIFIED**; assume a standard 2.1 mm barrel).

### Firmware
- MC8 PRO (firmware.morningstar.io/mc8-pro): v3.13.6 is the latest stable; **v3.14.0 is a pre-release** (builds 2026-07-13 … 2026-09-14; adds the "Delay LCD Refresh" utility and Fractal effect integration, fixes a USB Host regression). gear.ts links `firmware.morningstar.io/mc8`, which is the plain MC8 page.

### GOTCHAS
- MC8 PRO power budget is **2× gear.ts's figure**; on the CS11 use a 500 mA output (1/2/10/11).
- PRO preset CCs run to 33 (X); if the plan ever engages presets W/X by CC, CC32/33 are needed.
- The PRO factory reset is per profile.
- WIDI uHost: Host port only.

### CORRECTIONS (gear.ts `mc8`)
- `power: '9–12 V center-negative, budget 250 mA'` → MC8 PRO: "MC8 PRO requires at least 500mA of power at 9VDC" (+100 mA with relay ports; product page "Min 600mA (if using Relay Ports)"). Plain MC8 is 120 mA. Source: MC8 PRO manual, "Power Requirements"; morningstar.io/mc8-pro.
- `io: '5-pin DIN MIDI In + Out, 4× 1/4" TRS Omniports …, USB-B (device only)'` → PRO: DIN In/Out, **3.5 mm TRS MIDI In/Out**, 4 Omniports, **2 relay ports**, **USB-C Device + USB-C Host**, **Bluetooth MIDI**. Product page: "1x USB Type C (Device) / 1x USB Type C (Host)". (Plain MC8's USB connector type is not stated in its manual; **UNVERIFIED**.)
- `ccs: '10–31' Incoming: engage preset A–V` → correct for the plain MC8 only; MC8 PRO is "10 = Preset A … 33 = X". Value selects the action (1 = Press, 2 = Release, …).
- `thru: 'MIDI Thru (all types) + Cross MIDI Thru (USB↔DIN; PC/CC/Note/Clock/PB/AT).'` → those are the plain MC8 setting names; the PRO has a "MIDI Thru Settings Matrix". The message-type list (PC/CC/Note/Clock/PB/AT) is not in either manual (**UNVERIFIED**; the PRO firmware notes do mention "bluetooth MIDI Thru for pitch bend and after touch").
- `settings: 'Current firmware v3.13.6 (2025-08-29).'` → the 2025-08-29 date is the MC3 build; for MC8 PRO, v3.13.6 is still the latest stable but v3.14.0 is in pre-release (latest build 2026-09-14). Firmware link should be `https://firmware.morningstar.io/mc8-pro`.
- CC5/6, CC8, CC51–54 claims: ✔ correct for both models.
- `role` counts (128 banks, 24 presets, 32 messages, 4 exp presets): ✔ correct for the PRO. Plain MC8: 30 banks, 16 (+6 hidden) presets, 16 messages.

### UNVERIFIED (not in either manual)
- gear.ts gotchas: "clock on Omniports can jitter under heavy CC", "Long Press also fires Press", "Restart after changing an Omniport mode". These may be in the Action Types article or forum posts; not checked here.
- Plain MC8: 2 vs 4 expression presets per bank (its manual says both).

---

## ex-p — M-Audio EX-P

Files: `ex-p/product-page.html`. No official PDF manual or spec sheet exists.

### EXPRESSION
- Connector: **hardwired 1/4" TRS cable, 1.8 m / 6 ft** (M-Audio: "Hardwired 1/4" cable", "integral cable"; length from retailer copy). It has no output jack.
- **Polarity switch on the bottom**, "M-AUDIO" / "OTHER". M-Audio support: a reversed pedal "is due to a polarity mismatch … flip over your EX-P pedal … and toggle the switch". If that does not help, reconnect with the host device powered off, or plug in while it is on.
- **Range knob on the side**. Red Panda (official for their pedals): "Set the switch on the bottom to 'M-AUDIO' and turn the range control on the side fully counter-clockwise to maximize the range of sweep."
- Red Panda: "There is a 1 kΩ resistor in the EX-P, on the PCB near the main potentiometer"; shorting it gives the full range on older (≤ 2017) Red Panda pedals. 9 screws on the bottom.
- Pot value: **not published by M-Audio (UNVERIFIED)**.

### POWER
- Passive; no power.

### CORRECTIONS (gear.ts `ex-p`)
- `io: '1/4" TRS out; …'` → it is a **hardwired** 1/4" TRS cable (M-Audio product page: "Hardwired 1/4" cable"). Don't plan a patch cable for it; route the fixed 6 ft lead.
- `expression: '~10k linear pot + 1k series resistor. "M-Audio" position = tip is wiper (standard).'` → the 1k resistor is confirmed by Red Panda (support article 43000774406). The 10k pot value and "M-Audio = tip is wiper" are **not** stated by M-Audio; keep them flagged UNVERIFIED (gear.ts already does).

---

## ampero-press-25k — Hotone Ampero Press 25kΩ Edition (manual EN V01, 2022-08-02)

File: `ampero-press-25k/manual.pdf` (2 pages; Corel-exported, text read with a glyph decoder)

### EXPRESSION / connections
- Panel: **1. INPUT** — 1/4" mono audio jack (instrument); **2. EXP OUT** — 1/4" **TRS** jack "for connecting to another device with EXP control IN jack. You can use Ampero Press for both volume and expression control at the same time"; **3. OUTPUT** — 1/4" mono audio jack.
- "Passive Volume / Expression Pedal". **Pot resistance: Volume 100k Ω; Expression 25k Ω.**
- "EXP OUT Schematic" shows a stereo cable (Tip / Ring / Sleeve) to a POT; the wiper pin is only in the drawing (**UNVERIFIED** in text).
- Dimensions 81 (W) × 162 (D) × 51 (H) mm; weight 430 g.
- No switch of any kind is listed (no polarity switch, no toe switch).

### POWER
- None (passive).

### CORRECTIONS (gear.ts `ampero-press-25k`)
- `io` and the 100k / 25k values: ✔ match the manual.
- `expression: '… (model SP-30H, ~$80)'` → the manual prints neither a model number nor a price (**UNVERIFIED**; keep or source from the Hotone shop page).
- No toe switch: ✔ consistent; the manual lists only INPUT / EXP OUT / OUTPUT.

---

## keystep37 — Arturia KeyStep 37 mk2 (manual 1.1.0, product version 1.0)

File: `keystep37/mk2-manual.pdf`. The gear id stays `keystep37` so /gear/keystep37 and saved notes keep working. The original KeyStep 37 manual 1.1 (rear clock DIP switches, 12 V DC jack, 8 sequences) was dropped from the library: it describes different hardware.

Model: Steven first said "KeyStep 37", then "i have the mk2". Arturia makes both a **KeyStep 37 mk2** (37 keys, 4 knobs, released 2026-02-26, $229) and a 32-key **KeyStep mk2** ($169). 37 keys + "mk2" = KeyStep 37 mk2. Same ports, power and menus on both; the 32-key one has no 4 knobs / Control / MIDI CC buttons.

### SAVE / presets
- 64 patterns = 4 banks × 16; up to 64 steps, 8 notes per step. Select: Shift + Bank key (lowest 4 keys) + Pattern key (next 16). Save: Shift + Seq/Save → encoder → press. Shift + Reload = back to the saved version.
- Length: Shift + Length (metronome button) → encoder, 1–64; repeated presses add 16. Shift + Double doubles it.
- Step record: Record, play, lift all fingers. Hold = rest; key held + Hold = tie; Hold kept down = legato. Shift + Undo = remove last step.
- Chain: Shift + Chain, add patterns with Shift + Bank/Pattern keys. **Chains are lost at power-off.** Chord memory is lost at power-off unless used in a saved pattern.
- Reset: encoder → Misc → Reset Settings (global only; patterns kept). Long-press Seq → All Patterns Init wipes patterns.
- MIDI Control Center (still the editor, 1.23.0.134): Recall From / Store To, templates (.keystep), Device Settings export (.keystep_ds), firmware update (.ks2fw; current 1.0.4).

### MIDI
- 5-pin DIN In + Out, USB-C class compliant. No separate Thru jack.
- Encoder → MIDI: Output Channel 1–16; Input Channel 1–16 / All (notes there drive the sequencer/arp); Keyboard Play Channel Auto / 1–16; Send Program Change; MIDI Thru On/Off; ModWheel CC; CC Bank A–D.
- MIDI Thru On: MIDI In is merged into MIDI Out. Either way, data on the Input Channel is consumed by the sequencer/arp and not forwarded. Whether the forwarded clock doubles the re-sent clock is not stated (**UNVERIFIED**).
- Shortcut for the channel: Shift + Stop, then the encoder (§1.1.10).
- Transpose: playing a key while a pattern runs transposes it; Hold keeps it playing after release. The original's "Transposition Latch" and "transpose channel 16" are not in the mk2 manual (**UNVERIFIED** whether a latch exists).
- CC knobs: MIDI CC button (white) = 4 banks of 4 CCs; defaults A 16–19, B 74/71/76/77, C 73/75/97/72, D 80–83. Long-press MIDI CC to edit. No per-knob channel mentioned.

### CLOCK
- Encoder → Sync → Clock Receive: Internal / USB / MIDI / Clock / Auto (**default Auto**: master or slave depending on incoming clock). Menu only; no DIP switches, no reboot.
- As slave it passes clock to MIDI Out, USB and Sync Out. Clock Send On/Off; Transport Send / Receive On/Off.
- Sync In/Out: 3.5 mm TRS (clock tip, start/stop ring). Types 1, 4, 24, 48 PPQ, Korg.
- Use Pattern Tempo is ignored with external clock.

### CV
- Four 3.5 mm outs: Pitch, Gate, Mod 1, Mod 2 (the original had one Mod). Pitch V/Oct (0–10 V) or Hz/V; 0 V reference C–2…C3. Gate S-trig, V-trig 5 V, V-trig 12 V. Legato Retrig Off / Retrig / Slide. Mod sources: Velocity, Aftertouch, Mod strip, Random, Pulse, LFO, Envelope, Cycling Envelope; max 1–10 V. Pitch bend range 1–24.

### EXPRESSION
- TRS sustain/expression pedal input. Controls → Pedal Input (switch or continuous), Sustain Polarity (Normal / Inverted / AutoDetect; sensed at power-up), Calibrate Pedal.

### POWER
- USB-C bus power only; no DC jack. Arturia PSU sheet: **5 V DC 500 mA**. Manual: a phone charger or tablet works; lower LED intensity if the supply is marginal. Power switch on the back. Box includes USB-C → USB-A.

### CORRECTIONS (gear.ts `keystep37`, applied)
- Name → KeyStep 37 mk2; I/O → USB-C, 4 CV jacks, TRS sustain/expression; power → USB-C only (no DC fallback); clock → menu, Auto; channel → menu / Shift + Stop; transpose channel 16 → MIDI Input Channel 16.
- Board cable: USB-C → USB-B became USB-C ↔ USB-C. MIDI cables unchanged (both DIN).

---

## volca-keys — Korg volca keys (owner's manual; MIDI implementation Rev 0.01, 2013-06-23)

Files: `volca-keys/manual.pdf`, `volca-keys/midi-implementation.txt`

### SAVE / presets
- 8 sequence memories M1–M8. **Load**: press MEMORY, then key M1–M8. **Save**: hold FUNC + MEMORY, then press M1–M8.
- **Reset sequences to factory**: hold FUNC + MEMORY while powering on → REC and PLAY blink → press REC (PLAY = cancel).
- Clear: FUNC + ALL erases all sequence data; FUNC + ACT.STP turns all active steps back on; FUNC + CLEAR erases motion data.

### MIDI
- **Channel**: hold MEMORY while powering on → press key 1–16 (the LED under the key lights) ✔.
- **Global parameters**: hold FUNC while powering on → keys 1–7 → REC saves and restarts (PLAY cancels). 1 Auto power-off (default enabled), 2 Battery type (alkaline / Ni-MH), 3 Sync Out polarity (default Fall), 4 Sync In polarity (default Fall), 5 Tempo range (default Full 10…600), **6 MIDI Clock Src (default Auto)**, **7 MIDI RX ShortMessage (default On)**. (The alternative values were lost in text extraction; **UNVERIFIED**.)
- Receives Note On/Off (velocity), **Pitch Bend**, Song Position Pointer (step 1–16), Clock / Start / Continue / Stop (only when MIDI Clock Src = Auto), Active Sensing. **Transmits nothing** (no MIDI Out).
- CCs (only if "MIDI RX ShortMessage" = On): 5 Portamento, 11 Expression, 40 Voice (0–12 Poly, 13–37 Unison, 38–62 Octave, 63–87 Fifth, 88–112 Unison Ring, 113–127 Poly Ring), 41 Octave (0–21 32', 22–43 16', 44–65 8', 66–87 4', 88–109 2', 110–127 1'), 42 Detune, 43 VCO EG Int, 44 Cutoff, 45 VCF EG Int, 46 LFO Rate, 47 LFO Pitch Int, 48 LFO Cutoff Int, 49 EG Attack, 50 EG Decay/Release, 51 EG Sustain, 52 Delay Time, 53 Delay Feedback. ✔ identical to gear.ts.
- **Sync**: SYNC OUT sends a 5 V, 15 ms pulse at each step. "If the SYNC IN jack is connected, the internal step clock will be ignored." SYNC IN max 20 V. FUNC + 1/1, 1/2, 1/4 divides the tempo from the knob, MIDI or Sync In.

### POWER
- 6× AA (alkaline or Ni-MH; about 10 h on alkaline) or the optional **DC 9 V** AC adapter ("Only use the specified AC adapter"). Korg's specified adapter is the **KA-350: 9 V, 1700 mA**, listed for volca keys on korg.com; retailers / Korg shop give the polarity as **centre-positive** ("negative outside, positive inside").
- Current draw and plug size: not published (**UNVERIFIED**).
- Auto power-off after about 4 h without sound (global parameter 1). The battery gauge is wrong while the adapter is connected.

### GOTCHAS
- **Centre-positive**: on a CS11 output it needs the CYR, and the plug size is unconfirmed.
- If MIDI RX ShortMessage is Off, CCs **and notes** are ignored (all channel messages carry footnote *1).
- Clock is only followed when MIDI Clock Src = Auto.

### CORRECTIONS (gear.ts `volca-keys`)
- `io` power "9 V or 6× AA" → add "centre-positive (Korg KA-350, 9 V 1.7 A)". The owner's manual shows only the polarity symbol; centre-positive is per Korg-shop / Thomann KA-350 listings.
- `clock` ✔ (setting 6, default Auto). Add setting 7 "MIDI RX ShortMessage" (default On), which gates every note and CC.
- `gotchas: 'Feed it MIDI clock OR a Sync In pulse, not both.'` → the manual only says a connected SYNC IN makes it ignore the internal step clock; "not both" is an inference (**UNVERIFIED**).
- Pitch bend is also received (missing from gear.ts).

---

## vt12 — Roland VT-12 Vocal Trainer (owner's manual egfispd02)

Files: `vt12/manual.pdf`, `vt12/usb-bus-power.pdf`

### SAVE / user tracks
- 10 user tracks U01–U10 recorded via REC IN (common to all modes). Recording into a used slot overwrites it; stopping within 3 s records nothing. **"When you've finished recording a song, you must unplug the cable from the REC IN jack. The VT-12 will not perform any other operations while a cable is plugged into the REC IN jack."**
- Practice takes are recorded automatically while the metronome or a track plays (Review). Metronome mode records up to 10 min, and each new start overwrites the last take.
- **Factory reset** ("Returning to the Factory Settings"): hold three buttons together and power on → "Factory reset" → press the confirm button (WARM-UP / EXERCISE cancel). The button icons did not survive text extraction (**UNVERIFIED** which three; see the manual page). It erases all recordings and user tracks, and will not run on a low battery.

### MIDI
- None.

### Other
- Reference pitch 415–465 Hz (default 440; fixed at 440 during preset tracks). Metronome 30–250 BPM with tap tempo; no time-signature setting.
- Auto power-off after 30 min without button presses or after playback stops.
- REC IN: stereo mini, 0 dBu nominal, 9.5 kΩ. OUTPUT/PHONES: stereo mini, 15 mW + 15 mW into 16 Ω. Don't use resistor cables.

### POWER
- 2× AA (alkaline, about **6 h**, or Ni-MH), the **Roland PSB-6U** adapter (sold separately), or USB via the **UDC-25** USB-DC cable (sold separately; it cannot charge batteries, and power may stop while the computer sleeps).
- **Current draw: 380 mA** (Main Specifications).
- PSB-6U output: **DC 3 V, 0.8 A** (Roland Japan PSB6U-100 page). Polarity and plug size not stated (**UNVERIFIED**).
- Plugging or unplugging the adapter while on switches it off even with batteries fitted. Remove the adapter when running on batteries.

### GOTCHAS
- **3 V device: never on a 9 V pedal-supply output.**

### CORRECTIONS (gear.ts `vt12`)
- No `power` field → add "2× AA (≈ 6 h) or Roland PSB-6U (3 V DC, sold separately) or UDC-25 USB cable; 380 mA".
- `io: 'Internal mic only; 3.5 mm REC IN; 3.5 mm OUTPUT/PHONES'` ✔ (both stereo mini) + DC IN.
- `role: '… 10 user tracks'` ✔.
- `manual` link ✔ (it is a click-through page; the direct PDF is `https://static.roland.com/assets/media/pdf/VT-12_egfispd02_W.pdf`).

---

## frfr-go — HeadRush FRFR-GO (user guide v1.0, quickstart v1.1)

Files: `frfr-go/user-guide.pdf`, `frfr-go/quick-start.pdf`

### Setup / operation
- With the power off, connect the power cable; set the modeler's line out near unity (0 dB) "without going over". "Do not connect a guitar directly", because the input is line-level for amp modelers.
- Power on the sources first, then the FRFR-GO. Then raise Input Volume, then Main Volume.
- Stereo: two FRFR-GOs (L → one, R → the other), or one unit with a 2× 1/4" TS → 1/8" TRS Y-cable into AUX (Example C).
- Bluetooth: hold the BT button 1.5 s → LED flashes → pair "FRFR-GO" (code 0000 if asked). Hold 1.5 s again to unpair.
- Phones (1/8" stereo) **mutes the speaker**; level = MAIN VOLUME.

### POWER
- **Mains via a C7 (figure-8) power cable**, 100–120 V or 220–240 V 50/60 Hz, **45 W** consumption. No external DC adapter.
- Internal Li-ion battery: up to **13 h**; **recharge up to 3 h** (fastest with the speaker switched off). Charge LED: green 15–100 %, red 5–15 %; below 5 % it shuts down. Store at about 50 %; recharge at least every 6 months. Don't charge below 0 °C or above 32 °C.
- Output: 30 W peak (2 × 15 W) on mains, 24 W (2 × 12 W) on battery. 2× 3" drivers at 4 Ω, 75 Hz – 20 kHz (−10 dB), 109.4 dB SPL peak.
- **Not on the pedal power supply**: it has no DC input at all.

### GOTCHAS
- Amp-modeler max input level 0 dB: keep the RC-505 MAIN out at or below unity, or it distorts.
- Hum: try balanced cabling and a common ground for all outlets.

### CORRECTIONS (gear.ts `frfr-go` / `headphones`)
- `power: 'Battery up to 13 h; 30 W peak on AC / 24 W battery'` ✔ → add "mains via C7 cable (100–240 V, 45 W); internal Li-ion, recharge ≤ 3 h; not on the pedal supply".
- `headphones.settings: '… the FRFR-GO headphone out … is fed by the mono 1/4" path'` → the guide says only that Phones "will mute the internal speaker" and is controlled by MAIN VOLUME; which inputs feed it is not stated (**UNVERIFIED**).
- `unverified: Whether the 1/4" input feeds both drivers equally` → still not stated.

---

## alesis-kit — Alesis electronic drum kit (MODEL UNKNOWN)

File: `alesis-kit/nitro-max-module-user-guide.pdf` (Nitro Max module user guide v1.1). The other candidates are recorded as URLs only: Nitro Pro module guide v1.2, Surge module guide v1.2 (Surge Mesh SE). **Read the module name on the brain to confirm the model.**

### Comparison (all from the official guides)
| | Nitro Max | Nitro Pro | Surge (Mesh SE) |
| --- | --- | --- | --- |
| Kits | 32 factory (01–32) + 16 user (33–48) | (see guide) | 24 preset (01–24) + 16 user (25–40) |
| MIDI | USB-B (MIDI only, no audio) | USB-B (MIDI only) | **5-pin MIDI In + Out** + USB (MIDI only) |
| Audio out | **one** 1/4" TRS **stereo** output jack + 1/8" phones | 2× 1/4" (main L/R) + 1/8" phones | 1/4" L/MONO + R + phones |
| Bluetooth | yes (audio in, A2DP) | yes (guide §4.5) | not listed in the guide |
| Power | 9 V DC 500 mA centre-positive (included adapter) | same | same |

### SAVE / presets (Nitro Max)
- Edit in Normal Mode with Kit or Voice lit. Save: press **Save** → –/+ to pick a user slot (33–48) → **Save** again. Press Kit / Voice / Song to cancel.
- Utility settings (SEN, THR, CRO, CUR, R-S, S-S, LOC, GM): "To save the settings, press Save. Otherwise, they will return to their default settings when you power the module off." Metronome and recording settings save automatically.
- Factory reset: **not documented** in the Nitro Max guide (**UNVERIFIED**).

### MIDI (Nitro Max)
- Utility → **LOC** (Local): On = pads play internal sounds; Off = only a USB-connected computer sounds.
- **GM**: On = channel 10 uses General MIDI percussion sounds. The DAW track uses **channel 10**. Pad note numbers are in Appendix 5.2; set per pad with the MID kit parameter.
- USB carries MIDI only; BFD Player audio does not come out of the module's headphone jack.

### POWER
- 9 V DC, 500 mA, **centre-positive**, included adapter (all three candidates). Auto shutdown after 30 min (Utility → POW: 30–60 min or OFF).
- Not for the CS11: centre-positive, and it already has its own adapter.

### CORRECTIONS (gear.ts `alesis-kit`)
- `settings: 'Nitro Max ($450, USB-MIDI only) or Nitro Pro / Surge Mesh SE (~$600; Surge Mesh SE also has 5-pin MIDI In/Out)'` → USB-MIDI only on the Nitro Max ✔ and 5-pin on the Surge ✔ (Surge guide: "MIDI Out: Use a standard five-pin MIDI cable…"). The Nitro Pro guide's connector list has no 5-pin MIDI either. Prices are not in any guide (**UNVERIFIED**).
- Add: power 9 V DC 500 mA centre-positive (all candidates). Nitro Max audio out is a single 1/4" TRS stereo jack, so it needs a TRS → 2× TS insert / Y cable for the RC-505 INST 2 L/R.
