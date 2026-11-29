import { test } from "node:test";
import assert from "node:assert/strict";
import { SCALE_BY_ID, intervalLabel, mod, scalePitchClasses } from "../src/lab/lib/theory.ts";
import {
  CREEPY_WHITE_CHRISTMAS,
  CREEPY_WHITE_CHRISTMAS_TEXT,
  buildScalePads,
  finalizeTapRecording,
  parseMelodyText,
  sliceClipPhrase,
} from "../src/lab/lib/melody.ts";

test("parseMelodyText extracts all 8 lyric lines and all 67 notes from Steven's Creepy White Christmas sheet", () => {
  const parsed = parseMelodyText(CREEPY_WHITE_CHRISTMAS_TEXT, "Test");
  assert.equal(parsed.phrases?.length, 8);
  assert.equal(parsed.phrases?.[0], "I'm dreaming of a white Christmas");
  assert.equal(parsed.phrases?.[7], "And may all your Christmases be white");
  assert.equal(parsed.notes.length, 67);

  // Every note name matches the preset's 67 notes in exact order.
  assert.deepEqual(
    parsed.notes.map((n) => n.name),
    CREEPY_WHITE_CHRISTMAS.notes.map((n) => n.name),
  );
});

test("CREEPY_WHITE_CHRISTMAS preset stays 100% in B Harmonic Minor across 32 bars (128 beats)", () => {
  const bHarmMinPcs = new Set(scalePitchClasses("B", SCALE_BY_ID.harmonicMinor));
  assert.equal(CREEPY_WHITE_CHRISTMAS.rootName, "B");
  assert.equal(CREEPY_WHITE_CHRISTMAS.scaleId, "harmonicMinor");
  assert.equal(CREEPY_WHITE_CHRISTMAS.loopBeats, 128);
  assert.equal(CREEPY_WHITE_CHRISTMAS.chordDegrees?.length, 32);

  let prevOffset = -1;
  for (const note of CREEPY_WHITE_CHRISTMAS.notes) {
    assert.ok(bHarmMinPcs.has(mod(note.midi, 12)), `${note.name} (${note.midi}) is in B Harmonic Minor`);
    assert.ok(note.offsetBeats > prevOffset, `strictly increasing beat offset at ${note.offsetBeats}`);
    assert.ok(note.offsetBeats + note.durationBeats <= 128);
    prevOffset = note.offsetBeats;
  }
});

test("buildScalePads in B Harmonic Minor spans A#3..C#5 (covering every note of Creepy White Christmas on keys 1-0)", () => {
  const pads = buildScalePads("B", SCALE_BY_ID.harmonicMinor, intervalLabel);
  assert.equal(pads.length, 10);
  assert.deepEqual(
    pads.map((p) => [p.keyHint, p.name, p.midi]),
    [
      ["1", "A#", 58],
      ["2", "B", 59],
      ["3", "C#", 61],
      ["4", "D", 62],
      ["5", "E", 64],
      ["6", "F#", 66],
      ["7", "G", 67],
      ["8", "A#", 70],
      ["9", "B", 71],
      ["0", "C#", 73],
    ],
  );
  const padMidis = new Set(pads.map((p) => p.midi));
  for (const note of CREEPY_WHITE_CHRISTMAS.notes) {
    assert.ok(padMidis.has(note.midi), `MIDI ${note.midi} (${note.name}) is directly playable on the 10 pads`);
  }
});

test("finalizeTapRecording supports both unquantized human timing and 1/8-note snap", () => {
  // 120 bpm => 0.5 sec per beat
  const taps = [
    { midi: 62, name: "D", atSec: 0 },
    { midi: 64, name: "E", atSec: 0.52 },
    { midi: 62, name: "D", atSec: 1.01 },
    { midi: 61, name: "C#", atSec: 1.49 },
  ];

  const free = finalizeTapRecording(taps, 2.02, 120, { quantizeGridBeats: 0 });
  assert.equal(free.loopBeats, 4); // within 0.22 beats of 4, snaps loop seam cleanly
  assert.equal(free.notes[0].offsetBeats, 0);
  assert.ok(free.notes[1].offsetBeats > 1.0 && free.notes[1].offsetBeats < 1.1);

  const snapped = finalizeTapRecording(taps, 2.08, 120, { quantizeGridBeats: 0.5 });
  assert.deepEqual(
    snapped.notes.map((n) => n.offsetBeats),
    [0, 1, 2, 3],
  );
  assert.equal(snapped.loopBeats, 4);
});

test("sliceClipPhrase isolates any single lyric line into a clean 4-bar loop with matching chords and indexMap", () => {
  for (let p = 0; p < 8; p++) {
    const { clip, indexMap } = sliceClipPhrase(CREEPY_WHITE_CHRISTMAS, p);
    assert.equal(clip.loopBeats, 16, `phrase ${p} is 4 bars (16 beats)`);
    assert.equal(clip.chordDegrees?.length, 4, `phrase ${p} gets its 4 chord bars`);
    assert.equal(clip.notes[0].offsetBeats, 0, `phrase ${p} starts right on beat 0`);
    assert.equal(clip.notes.length, indexMap.length);
    for (let i = 0; i < clip.notes.length; i++) {
      assert.equal(CREEPY_WHITE_CHRISTMAS.notes[indexMap[i]].name, clip.notes[i].name);
    }
  }
});
