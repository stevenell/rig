# RC-505mkII calibration pass (memory 98) + MC8 test (memory 97)

Purpose: set known values on the unit, back up, and diff the files, so the
memory files for the 5 new memories can be generated with exact encodings.
Memories 97 and 98 are empty in the 2026-11-08 backup (no audio, factory settings).

Navigation used below (Owner's Manual p.4, p.13-17):
- Menus: press the knob under a name to open it, turn the knob to change the value
  above it, [◀]/[▶] change page, [EXIT] goes back.
- Track settings: press that track's [TRACK] button (Parameter Guide p.2-3).
- Memory settings: [LOOP] → TRACK / REC / PLAY / INPUT FX / TRACK FX / RHYTHM / NAME.
- WRITE: [EXIT] + [ENTER] together → knob [1] (WRITE) → turn [1]-[4] to the
  destination number → [ENTER]. Never power off during "EXECUTING...".
- Switching memory or powering off before WRITE loses all edits.

If an option below does not exist or will not take the value, skip it and note
what the screen offered (write it in `notes.txt` next to the backup).

---

## 0. Before you start (5 min)

1. Turn the Kali monitors and the headphones DOWN (the PREFERENCE switch in step 9 can change output levels).
2. Make sure no tracks are playing and nothing is unsaved.
3. Write down the MIXER screen values ([ENTER] on the play screen, [◀]/[▶] pages):
   MIC1 IN, MIC2 IN, INST1 IN, INST2 IN, MAIN OUT, LOOP OUT, RHYTHM OUT,
   PHONES OUT, MASTER OUT. You restore these in step 33.
4. **Pre-calibration backup:** [MENU] → [▶] to the page with USB → knob [2] (USB)
   → turn knob [1] STORAGE to "PREPARING..." → USB cable to the PC → copy the whole
   `ROLAND` folder from the "BOSS RC-505mkII" drive to
   `C:\Users\Steven\Documents\RC-505 Backups\RC505mk2_<YYYYMMDD_HHMM>_pre-calibration\ROLAND`
   → eject the drive in Windows → [EXIT] on the unit (STORAGE back to OFF).

## 1. Make memory 98 from memory 01

5. On the play screen turn knob [1] to memory **01**.
6. WRITE: [EXIT] + [ENTER] → knob [1] (WRITE) → turn the knobs until the destination
   shows **98** → [ENTER]. Check the play screen now shows **98**; if it still shows
   01, turn knob [1] to 98.
7. [LOOP] → NAME: make the name `CAL98` (knob [4] moves the cursor, knob [3] picks
   the character, press knob [1] to delete the extra characters). [EXIT].
8. WRITE again to **98** (same as step 6; check the destination says 98, NOT 01).
   The procedure repeats this WRITE to 98 after each section.

## 2. System PREFERENCES (MENU, saved automatically, no WRITE)

9. [MENU] → INPUT → SETUP → [▶] to PREFERENCE:
   - MIC = **MEMORY** (INST1 and INST2 stay SYSTEM).

   [MENU] → OUTPUT → SETUP → [▶] to PREFERENCE:
   - MAIN = **MEMORY**, PHONES = **MEMORY**, RHYTHM = **MEMORY**
     (SUB1, SUB2, MFX stay SYSTEM).

   Leave CTL FUNC → PREFERENCE alone.

## 3. Input, output and mixer settings in memory 98 (now per memory)

10. [MENU] → INPUT → DYNAMICS: MIC2 COMP = **25**, MIC2 NS = **15**.
    [MENU] → INPUT → EQ → MIC2: SW = **ON**, LO CUT = **100 Hz**.
11. [MENU] → OUTPUT → ROUTING:
    - PHONES OUT → SW = **INDIVIDUAL**.
    - PHONES MONITOR = **OFF**.
    - TRACK → MAIN: track **5 OFF** (1-4 stay ON).
    - TRACK → PHONES: tracks **1 and 3 ON**, tracks 2, 4, 5 **OFF**.
    - INPUT/RHYTHM → MAIN: RHYTHM **OFF** (all inputs stay ON).
    - INPUT/RHYTHM → PHONES: MIC2 **OFF**, RHYTHM **ON** (other inputs ON).
12. [MENU] → MIXER: RHYTHM OUT = **77**, PHONES OUT = **63**, MIC2 IN = **88**.
13. WRITE to 98.

## 4. Tracks (press the track's [TRACK] button; [◀]/[▶] for pages)

Change only what is listed; everything else stays as it is.

| Track | Set |
|---|---|
| 1 | PAN **L30** · PLAY LEVEL **120** · START MODE **FADE** · STOP MODE **LOOP** · PLAY MODE **SINGLE** · MEASURE **AUTO** · LOOP SYNC MODE **IMMEDIATE** · INPUT: **INST1 ON**, everything else OFF |
| 2 | 1SHOT **ON** · STOP MODE **FADE** · DUB MODE **REPLACE1** · PLAY MODE **SINGLE** · LOOP SYNC MODE **LOOP LENGTH** · TEMPO SYNC MODE **PITCH** · INPUT: **MIC2 ON**, everything else OFF |
| 3 | REVERSE **ON** · DUB MODE **REPLACE2** · FX **OFF** · MEASURE **4** (four measures) · TEMPO SYNC SPEED **DOUBLE** · BOUNCE IN **ON** · INPUT: **MIC1 + RHYTHM ON**, everything else OFF |
| 4 | LOOP SYNC SW **OFF** · TEMPO SYNC SPEED **HALF** · INPUT: **INST2 ON**, everything else OFF |
| 5 | TEMPO SYNC SW **OFF** · MEASURE **2** · INPUT: leave all ON |

INPUT: turn knob [1] to pick the source, press knob [1] to toggle it.
If track 4's LOOP SYNC OFF hides the MEASURE/MODE lines, that is expected.

14. WRITE to 98.

## 5. REC, PLAY, RHYTHM

15. [LOOP] → REC: REC ACTION = **REC->DUB** (leave the rest).
    [LOOP] → PLAY:
    - S.TRK CHANGE = **LOOP END**
    - FADE TIME IN = **4MEAS**, FADE TIME OUT = **1MEAS**
    - ALL START TRK: tracks **1, 2, 3 ON**, 4 and 5 **OFF**
    - ALL STOP TRK: tracks **4, 5 ON**, 1, 2, 3 **OFF**
    - LOOP LENGTH = **8**
    - SPEED CHANGE = **LOOP END**
    - SYNC ADJUST = **BEAT**

    RHYTHM [EDIT] (do not start the rhythm):
    - GENRE **METAL**, PATTERN **2XBD2**, VARIATION **C**, KIT **JAZZ**
    - BEAT **3/4** (if BEAT cannot change for this pattern, note what it shows)
    - START TRIG **BEFORE LOOP**, STOP TRIG **REC END**
    - INTRO REC **ON**, INTRO PLAY **OFF**, ENDING **ON**, FILL **OFF**
    - VAR.CHANGE **LOOP END**
16. WRITE to 98.

## 6. Input FX ([LOOP] → INPUT FX; slot pages via [EDIT] + [A]-[D])

Bank-level settings are on the BANK page (BANK, SW, MODE, FX TARGET, FX A-D on/off).
Per slot: SW, SW MODE, INSERT, FX TYPE, then that type's parameters.
To change bank on the panel: hold INPUT FX [EDIT] until [A]-[D] light blue, press
the bank letter, press [EDIT].

17. **Bank A:** MODE **SINGLE**, FX TARGET **C**.
    - Slot A: TYPE **REVERB**, SW MODE **TOGGLE**, INSERT **MIC2**, TIME **6.0s**,
      E.LEVEL **70**, and slot A **ON** (FX A = ON on the bank page).
    - Slot B: TYPE **HRM MANUAL**, SW MODE **MOMENT**, INSERT **MIC1**, VOICE **-3RD**,
      KEY **E (C#m)**.
    - Slot C: TYPE **VOCODER**, INSERT **MIC1**, CARRIER **INST2-L**.
    - Slot D: TYPE **ISOLATOR**, INSERT **INST2-R**, BAND **MIDDLE**.
18. **Bank B:** change nothing (control).
19. **Bank C:** slot A: TYPE **LPF**, SW MODE **MOMENT**, INSERT **INST1-L**,
    CUTOFF **20**, RESONANCE **80**.
20. **Bank D:** slot A **TAPE ECHO2**, slot B **ROLL2**, slot C **FREEZE**, slot D
    **GRANULAR DELAY** (types only). Bank SW: flip it to the opposite of what it
    shows and note which way it was.
21. WRITE to 98.

## 7. Track FX ([LOOP] → TRACK FX; same layout)

22. **Bank A:** MODE **MULTI** (beat FX need MULTI).
    - Slot A: **BEAT REPEAT**, SW MODE **TOGGLE**, INSERT **TRACK1**, TYPE **MIX**,
      LENGTH = the shortest value.
    - Slot B: **LPF**, INSERT **TRACK2**.
    - Slot C: **ISOLATOR**, INSERT **TRACK3**, BAND **HIGH**.
    - Slot D: **REVERB**, INSERT **TRACK5**.
23. **Bank B:** MODE MULTI, FX TARGET **D**. Slot A: **BEAT SCATTER**, SW MODE
    **MOMENT**, INSERT **ALL**, TYPE **P3**.
24. **Bank C:** slot A **VINYL FLICK**, FLICK **80**.
25. **Bank D:** slot A **BEAT SHIFT**, then MODE **SINGLE**. If SINGLE is refused or
    slot A changes type, note it.
26. WRITE to 98.

## 8. ASSIGN (per memory; [MENU] → ASSIGN → ASSIGN n → TARGET page)

Sources stay as copied from 01 (ASSIGN n = MIDI CC#n, SW ON, MOMENT, 0/127).
Change only TARGET:

| ASSIGN | TARGET | Also |
|---|---|---|
| 8 | **CUR.TRK NUM** | TARGET MIN = lowest offered (track 1), MAX = highest (track 5) |
| 9 | **CUR.TRK CLEAR** | |
| 10 | **CUR.TRK PLY/STP** | |
| 11 | **CUR.TRK M.SET** | |
| 12 | **CUR.TRK M.BACK** | |
| 13 | **CUR.TRK REVERSE** | |
| 14 | **T FX A** | |
| 15 | **IN FX A** | |

ASSIGN 1-7 and 16 stay unchanged.

## 9. Final state and WRITE

Do these last, in this order, touching nothing else afterwards:

27. [LOOP] → INPUT FX → BANK = **C**.
28. [LOOP] → TRACK FX → BANK = **B**.
29. [LOOP] → PLAY → CURRENT TRACK = **TRACK4**.
30. WRITE to **98**. Check the destination says 98 before pressing [ENTER].

## 10. Calibration backup

31. Storage mode as in step 4. Copy the whole `ROLAND` folder to
    `C:\Users\Steven\Documents\RC-505 Backups\RC505mk2_<YYYYMMDD_HHMM>_calibration\ROLAND`.
    Put a `notes.txt` beside it listing anything skipped or shown differently.
    Eject, [EXIT].

## 11. Put the system back

32. [MENU] → INPUT → SETUP → PREFERENCE: MIC = **SYSTEM**.
    [MENU] → OUTPUT → SETUP → PREFERENCE: MAIN, PHONES, RHYTHM = **SYSTEM**.
33. Load memory **01**. Check against your step-3 notes:
    - MIXER values.
    - ROUTING → PHONES OUT = MAIN (not INDIVIDUAL).
    - MIC2 COMP OFF, MIC2 EQ SW OFF.

    Fix anything that changed (these are system settings, no WRITE).

---

## 12. MC8 test (memory 97: factory tracks + the new targets)

Memory 98's odd track settings would get in the way, so the test uses a second
scratch memory with factory tracks.

34. Load memory **01**, set ASSIGN 8-15 targets exactly as in step 8 (table above),
    then WRITE to **97** (check the destination says 97). Memory 01 itself stays
    untouched: never WRITE to 01 here.

In memory 97, MC8 **bank 2** sends this (all on ch 8, Press = 127, Release = 0):

| Button | CC | Target in memory 97 |
|---|---|---|
| A-E | 1-5 | TRK1-5 REC/PLY (unchanged) |
| F | 6 | ALL ST/STP |
| G | 7 | CUR.TRK UN/RED |
| H | 8 | **CUR.TRK NUM** |
| I | 9 | **CUR.TRK CLEAR** (no longer CLR1!) |
| J | 10 | **CUR.TRK PLY/STP** |
| K | 11 | **CUR.TRK M.SET** |
| L | 12 | **CUR.TRK M.BACK** |
| M | 13 | **CUR.TRK REVERSE** |
| N | 14 | **T FX A** (track FX bank A slot A = BEAT SCATTER, factory) |
| O | 15 | **IN FX A** (input FX bank A slot A = LPF, factory) |
| EX-P | 16 | CUR.TRK LEVEL |

The current track is marked in TRACK STATUS on the play screen (Owner's Manual p.8).
Write down what happens at each step.

35. Record short guitar loops: **A** (track 1), **B** (track 2), **C** (track 3).
36. **NUM with 127/0:** hold **H** and look at the current track, then release
    and look again.
    - Press shows 5 and release shows 1: the value is mapped (127 = MAX, 0 = MIN).
    - Anything else (no change, step by one, stays on 5): note it.
37. **CLEAR:** make track 3 current by pressing its [TRACK] button, then press **I**.
    - Track 3 clears: the target works.
    - Also: did recording on A/B/C already make that track current? Look before
      pressing [TRACK].
38. **PLY/STP:** with track 2 current, press **J** (stops?) and **J** again
    (restarts? at once or on the bar?).
39. **MARK:** on track 1 overdub once (**A**, play, **A**), press **K** (mark),
    overdub again, press **L**. Expected: back to the first-overdub state.
40. **REVERSE:** press and release **M**.
    - Reverses on press and back on release: level-based.
    - Stays reversed until the next press: edge toggle.
    - Press **M** again to undo.
41. **FX behaviour:** with loops playing, hold **N** for 2 s, then release.
    - On only while held: level-based (127 on / 0 off).
    - Turns on and stays on: edge toggle.

    Then change track FX bank A slot A SW MODE (MOMENT ↔ TOGGLE) on the panel
    (do NOT write) and repeat. Repeat the pair with **O** while playing guitar
    (IN FX A, LPF).
42. Leave memory 97 without writing (turn knob [1] to 01). The loops are discarded.

### Fallback NUM test (only if step 36 was not "5 then 1")

43. On the MC8, in a spare empty bank you do not use (e.g. bank 120; not part of
    the plan), make 9 presets, each with one message: **Press → Control Change,
    ch 8, CC 8**, values:

    | Preset | A | B | C | D | E | F | G | H | I |
    |---|---|---|---|---|---|---|---|---|---|
    | CC 8 value | 0 | 32 | 64 | 96 | 127 | 1 | 2 | 3 | 4 |

44. In memory 97 press A-I in turn and note the current track after each:
    - A-E give 1..5: linear scaling, so use 0/32/64/96/127.
    - F-I give 2..5: direct index, so use 0-4.
    - Only 1 and 5 ever appear: binary. Then option A falls back to option B.
45. Delete that bank afterwards (or leave it; it is not in the plan files).

Report back: the two backup folder names, `notes.txt`, and your step 36-44 notes.
