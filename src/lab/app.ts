// Client app: wires controls, rendering, melody looper, and audio for Guitar Lab.
import {
  SCALES,
  SCALE_BY_ID,
  ALL_ROOTS,
  diatonicChords,
  spellScale,
  scalePitchClasses,
  suggestScales,
  parseNote,
  mod,
  intervalLabel,
  noteName,
  preferFlats,
  type ScaleDef,
  type ChordInfo,
} from "./lib/theory";
import {
  TUNINGS,
  TUNING_BY_ID,
  generateVoicings,
  voicingMidi,
  scaleOnFretboard,
  STRING_COUNT,
  type Tuning,
  type Voicing,
} from "./lib/fretboard";
import { PROGRESSIONS, STRUM_PATTERNS, BASS_PATTERNS } from "./lib/data";
import { AudioEngine, MelodyLooper, Sequencer } from "./lib/audio";
import {
  CREEPY_WHITE_CHRISTMAS,
  CREEPY_WHITE_CHRISTMAS_TEXT,
  MELODY_PRESETS,
  buildScalePads,
  finalizeTapRecording,
  midiNoteLabel,
  parseMelodyText,
  sliceClipPhrase,
  type MelodyClip,
  type MelodyNote,
  type RawTap,
  type ScalePad,
} from "./lib/melody";

interface ProgChord {
  symbol: string;
  roman: string;
  rootName: string;
  rootPc: number;
  notePcs: number[];
}

const STORAGE_KEY = "rig.lab.melodies.v1";
const PAD_KEY_ORDER = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

function escHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export class App {
  rootName = "C";
  scaleId = "major";
  tuningId = "standard";
  sevenths = false;
  bpm = 96;
  strumId = "folk";
  bassOn = true;
  bassId = "roots";
  metro = false;
  showIntervals = false;
  progression: ProgChord[] = [];
  vizRootName = "C";
  vizScaleId = "majorPent";

  // Melody recorder & looper state
  melody: MelodyClip | null = null;
  savedMelodies: MelodyClip[] = [];
  activePhrase: number | null = null;
  melVoice: "box" | "pluck" = "box";
  melWithChords = true;
  melSnap = false;
  scalePads: ScalePad[] = [];

  recMode: "off" | "free" | "rhythm" = "off";
  recTaps: RawTap[] = [];
  recFirstTime: number | null = null;
  rhythmSourceNotes: MelodyNote[] = [];
  rhythmPhrases: string[] | undefined = undefined;
  private recClickTimer: number | null = null;
  private activeIndexMap: number[] = [];

  engine = new AudioEngine();
  seq = new Sequencer(this.engine);
  melodyLooper = new MelodyLooper(this.engine);

  get scale(): ScaleDef {
    return SCALE_BY_ID[this.scaleId];
  }
  get tuning(): Tuning {
    return TUNING_BY_ID[this.tuningId];
  }
  get isMinorKey(): boolean {
    return this.scale.intervals[2] === 3;
  }

  /** A 7-note scale to derive diatonic chords from (pentatonics borrow parent). */
  chordScale(): ScaleDef {
    if (this.scale.intervals.length === 7) return this.scale;
    return ["majorPent", "bluesMajor"].includes(this.scaleId)
      ? SCALE_BY_ID.major
      : SCALE_BY_ID.minor;
  }

  currentDiatonic(): ChordInfo[] {
    return diatonicChords(this.rootName, this.chordScale(), this.sevenths);
  }

  init(): void {
    this.loadSavedMelodies();
    const { presetId, melodyId } = this.readUrlParams();
    this.buildControls();
    this.attachListeners();
    $<HTMLInputElement>("seventhsToggle").checked = this.sevenths;
    // default viz to the first suggested noodling scale
    const first = suggestScales(this.rootName, this.scale)[0];
    this.vizRootName = first.rootName;
    this.vizScaleId = first.scale.id;
    if (presetId) this.loadPreset(presetId);
    if (melodyId) {
      this.loadMelodyById(melodyId);
    } else {
      // Pre-fill the paste box with Creepy White Christmas as a ready example
      $<HTMLTextAreaElement>("melText").value = CREEPY_WHITE_CHRISTMAS_TEXT;
    }
    this.renderAll();
    // Content above the anchor only exists after rendering, so re-apply #shapes / #fretboard-card / #melody-card.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  /** /lab?key=F%23&scale=minor&prog=minorpop&tuning=dropD&sevenths=1&melody=creepy-white-christmas */
  readUrlParams(): { presetId: string | null; melodyId: string | null } {
    const q = new URLSearchParams(location.search);
    const key = q.get("key");
    if (key) {
      const pc = parseNote(key);
      const root = ALL_ROOTS.find((r) => parseNote(r) === pc);
      if (root && /^[A-Ga-g][#b]?$/.test(key)) this.rootName = root;
    }
    const scale = q.get("scale");
    if (scale && SCALE_BY_ID[scale]) this.scaleId = scale;
    const tuning = q.get("tuning");
    if (tuning && TUNING_BY_ID[tuning]) this.tuningId = tuning;
    if (q.get("sevenths") === "1") this.sevenths = true;
    const prog = q.get("prog");
    const presetId = prog && PROGRESSIONS.some((p) => p.id === prog) ? prog : null;
    const mel = q.get("melody");
    const melodyId =
      mel && (MELODY_PRESETS.some((m) => m.id === mel) || this.savedMelodies.some((m) => m.id === mel))
        ? mel
        : null;
    return { presetId, melodyId };
  }

  buildControls(): void {
    // roots
    $("roots").innerHTML = ALL_ROOTS.map(
      (r) =>
        `<button class="root-btn${r === this.rootName ? " active" : ""}" data-root="${r}">${r}</button>`,
    ).join("");

    // scales grouped by category
    const groups = new Map<string, ScaleDef[]>();
    for (const s of SCALES) {
      if (!groups.has(s.category)) groups.set(s.category, []);
      groups.get(s.category)!.push(s);
    }
    let scaleHtml = "";
    for (const [cat, list] of groups) {
      scaleHtml += `<optgroup label="${cat}">`;
      for (const s of list)
        scaleHtml += `<option value="${s.id}"${s.id === this.scaleId ? " selected" : ""}>${s.name}</option>`;
      scaleHtml += "</optgroup>";
    }
    $<HTMLSelectElement>("scaleSelect").innerHTML = scaleHtml;

    $<HTMLSelectElement>("tuningSelect").innerHTML = TUNINGS.map(
      (t) => `<option value="${t.id}"${t.id === this.tuningId ? " selected" : ""}>${t.name}</option>`,
    ).join("");

    $<HTMLSelectElement>("strumSelect").innerHTML = STRUM_PATTERNS.map(
      (p) => `<option value="${p.id}"${p.id === this.strumId ? " selected" : ""}>${p.name}</option>`,
    ).join("");

    $<HTMLSelectElement>("bassSelect").innerHTML = BASS_PATTERNS.map(
      (p) => `<option value="${p.id}"${p.id === this.bassId ? " selected" : ""}>${p.name}</option>`,
    ).join("");
  }

  syncControlSelections(): void {
    document.querySelectorAll<HTMLElement>("#roots .root-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.root === this.rootName);
    });
    $<HTMLSelectElement>("scaleSelect").value = this.scaleId;
    $<HTMLInputElement>("tempo").value = String(this.bpm);
    $("tempoVal").textContent = String(this.bpm);
  }

  attachListeners(): void {
    $("roots").addEventListener("click", (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-root]");
      if (!btn) return;
      this.rootName = btn.dataset.root!;
      this.syncControlSelections();
      this.syncVizToKey();
      this.renderAll();
    });
    $<HTMLSelectElement>("scaleSelect").addEventListener("change", (e) => {
      this.scaleId = (e.target as HTMLSelectElement).value;
      this.syncVizToKey();
      this.renderAll();
    });
    $<HTMLSelectElement>("tuningSelect").addEventListener("change", (e) => {
      this.tuningId = (e.target as HTMLSelectElement).value;
      this.renderShapes();
      this.renderFretboard();
      $("shapesTuning").textContent = `· ${this.tuning.note}`;
      if (this.seq.playing) this.buildProgram();
    });
    $<HTMLInputElement>("tempo").addEventListener("input", (e) => {
      this.bpm = Number((e.target as HTMLInputElement).value);
      $("tempoVal").textContent = String(this.bpm);
      this.seq.secondsPerStep = 60 / this.bpm / 2;
      this.melodyLooper.bpm = this.bpm;
    });
    $<HTMLSelectElement>("strumSelect").addEventListener("change", (e) => {
      this.strumId = (e.target as HTMLSelectElement).value;
      if (this.seq.playing) this.buildProgram();
    });
    $<HTMLInputElement>("bassToggle").addEventListener("change", (e) => {
      this.bassOn = (e.target as HTMLInputElement).checked;
      if (this.seq.playing) this.buildProgram();
    });
    $<HTMLSelectElement>("bassSelect").addEventListener("change", (e) => {
      this.bassId = (e.target as HTMLSelectElement).value;
      if (this.seq.playing) this.buildProgram();
    });
    $<HTMLInputElement>("metroToggle").addEventListener("change", (e) => {
      this.metro = (e.target as HTMLInputElement).checked;
      this.melodyLooper.clickOnBeat = this.metro && !this.seq.playing;
    });
    $<HTMLInputElement>("seventhsToggle").addEventListener("change", (e) => {
      this.sevenths = (e.target as HTMLInputElement).checked;
      this.renderDiatonic();
    });
    $<HTMLInputElement>("labelToggle").addEventListener("change", (e) => {
      this.showIntervals = (e.target as HTMLInputElement).checked;
      this.renderFretboard();
    });
    $("playBtn").addEventListener("click", () => this.play());
    $("stopBtn").addEventListener("click", () => this.stop());
    $("clearProg").addEventListener("click", () => {
      this.progression = [];
      if (this.seq.playing) {
        this.seq.stop();
        $("playBtn").classList.remove("on");
        this.melodyLooper.clickOnBeat = this.metro;
      }
      this.renderProgression();
      this.renderShapes();
    });

    // diatonic chord click -> add + play
    $("diatonic").addEventListener("click", (e) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>("[data-degree]");
      if (!card) return;
      const chords = this.currentDiatonic();
      const chord = chords[Number(card.dataset.degree)];
      if (chord) this.addChord(chord);
    });

    // progression strip: remove or play
    $("progStrip").addEventListener("click", (e) => {
      const rm = (e.target as HTMLElement).closest<HTMLElement>("[data-remove]");
      if (rm) {
        this.progression.splice(Number(rm.dataset.remove), 1);
        this.renderProgression();
        this.renderShapes();
        if (this.seq.playing) this.buildProgram();
        return;
      }
      const cell = (e.target as HTMLElement).closest<HTMLElement>("[data-prog]");
      if (cell) this.playChord(this.progression[Number(cell.dataset.prog)]);
    });

    // presets
    $("presets").addEventListener("click", (e) => {
      const chip = (e.target as HTMLElement).closest<HTMLElement>("[data-preset]");
      if (!chip) return;
      this.loadPreset(chip.dataset.preset!);
    });

    // scale suggestion chips
    $("scaleChips").addEventListener("click", (e) => {
      const chip = (e.target as HTMLElement).closest<HTMLElement>("[data-scale]");
      if (!chip) return;
      this.vizRootName = chip.dataset.root!;
      this.vizScaleId = chip.dataset.scale!;
      this.renderFretboard();
      this.renderScaleInfo();
      this.markActiveChip();
    });

    // fretboard note tap (plays AND records when in free record mode!)
    $("fretboard").addEventListener("click", (e) => {
      const dot = (e.target as HTMLElement).closest<SVGElement>("[data-midi]");
      if (!dot) return;
      const midi = Number(dot.getAttribute("data-midi"));
      const name = midiNoteLabel(midi, this.rootName, this.isMinorKey);
      this.handleNoteInput(midi, name);
    });

    // chord shape tap
    $("shapesArea").addEventListener("click", (e) => {
      const dia = (e.target as HTMLElement).closest<HTMLElement>("[data-midis]");
      if (!dia) return;
      const midis = dia.dataset.midis!.split(",").map(Number).filter((n) => !isNaN(n));
      this.engine.strum(midis, 0, "down", 0.5);
    });

    // ---- Melody recorder & looper listeners ----
    $("melRecBtn").addEventListener("click", () => this.toggleFreeRecord());
    $("melRhythmBtn").addEventListener("click", () => this.toggleRhythmTap());
    $("melTapHit").addEventListener("click", () => this.advanceRhythmTap());
    $("melPlayBtn").addEventListener("click", () => this.playMelody());
    $("melStopBtn").addEventListener("click", () => this.stop());

    $<HTMLSelectElement>("melVoice").addEventListener("change", (e) => {
      this.melVoice = (e.target as HTMLSelectElement).value as "box" | "pluck";
      this.melodyLooper.voice = this.melVoice;
    });
    $<HTMLInputElement>("melWithChords").addEventListener("change", (e) => {
      this.melWithChords = (e.target as HTMLInputElement).checked;
      if (this.melodyLooper.playing) {
        this.stop();
        this.playMelody();
      }
    });
    $<HTMLInputElement>("melSnap").addEventListener("change", (e) => {
      this.melSnap = (e.target as HTMLInputElement).checked;
    });

    $("melPads").addEventListener("click", (e) => {
      const pad = (e.target as HTMLElement).closest<HTMLElement>("[data-pad-idx]");
      if (!pad) return;
      const p = this.scalePads[Number(pad.dataset.padIdx)];
      if (!p) return;
      pad.classList.add("hit");
      window.setTimeout(() => pad.classList.remove("hit"), 110);
      this.handleNoteInput(p.midi, p.name);
    });

    $("melPresets").addEventListener("click", (e) => {
      const del = (e.target as HTMLElement).closest<HTMLElement>("[data-del-mel]");
      if (del) {
        e.stopPropagation();
        this.deleteSavedMelody(del.dataset.delMel!);
        return;
      }
      const matchChords = (e.target as HTMLElement).closest<HTMLElement>("[data-load-mel-chords]");
      if (matchChords) {
        this.loadMatchingMelodyChords();
        return;
      }
      const chip = (e.target as HTMLElement).closest<HTMLElement>("[data-mel-id]");
      if (chip) this.loadMelodyById(chip.dataset.melId!);
    });

    $("melPhrases").addEventListener("click", (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-phrase]");
      if (!btn) return;
      const raw = btn.dataset.phrase!;
      this.activePhrase = raw === "all" ? null : Number(raw);
      this.renderMelodyPhrases();
      if (this.melodyLooper.playing) {
        this.stop();
        this.playMelody();
      }
    });

    $("melStrip").addEventListener("click", (e) => {
      const pill = (e.target as HTMLElement).closest<HTMLElement>("[data-mel-idx]");
      if (!pill || !this.melody) return;
      const note = this.melody.notes[Number(pill.dataset.melIdx)];
      if (note) this.engine.playVoice(this.melVoice, note.midi, 0, 0.56);
    });

    $("melSaveBtn").addEventListener("click", () => this.saveCurrentMelody());
    $("melUndoBtn").addEventListener("click", () => this.undoMelodyNote());
    $("melClearBtn").addEventListener("click", () => {
      this.cancelRecording();
      this.melodyLooper.stop();
      $("melPlayBtn").classList.remove("on");
      this.melody = null;
      this.activePhrase = null;
      this.renderMelodySection();
    });

    $("melLoadEvenBtn").addEventListener("click", () => {
      const raw = $<HTMLTextAreaElement>("melText").value;
      const parsed = parseMelodyText(raw, "Pasted melody", 1);
      if (!parsed.notes.length) return;
      this.cancelRecording();
      this.melody = parsed;
      this.activePhrase = null;
      this.renderMelodySection();
      this.playMelody();
    });

    $("melLoadTapBtn").addEventListener("click", () => {
      const raw = $<HTMLTextAreaElement>("melText").value;
      const parsed = parseMelodyText(raw, "Tapped sheet melody", 1);
      if (!parsed.notes.length) return;
      this.melody = parsed;
      this.activePhrase = null;
      $<HTMLDetailsElement>("melPasteDetails").open = false;
      this.renderMelodySection();
      this.startRhythmTap();
    });

    // Keyboard shortcuts: 1..9,0 play/record scale pads; Space taps next rhythm note when in rhythm mode.
    window.addEventListener("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target as HTMLElement | null)?.isContentEditable) {
        return;
      }
      if (e.code === "Space" && this.recMode === "rhythm") {
        e.preventDefault();
        this.advanceRhythmTap();
        return;
      }
      const padIdx = PAD_KEY_ORDER.indexOf(e.key);
      if (padIdx >= 0 && padIdx < this.scalePads.length) {
        e.preventDefault();
        const padEl = document.querySelector<HTMLElement>(`#melPads [data-pad-idx="${padIdx}"]`);
        if (padEl) {
          padEl.classList.add("hit");
          window.setTimeout(() => padEl.classList.remove("hit"), 110);
        }
        const p = this.scalePads[padIdx];
        this.handleNoteInput(p.midi, p.name);
      }
    });
  }

  syncVizToKey(): void {
    // When Harmonic Minor or another 7-note scale is chosen directly, map that exact scale on the neck if it's exotic!
    if (this.scaleId === "harmonicMinor" || this.scaleId === "melodicMinor" || this.scaleId === "phrygian") {
      this.vizRootName = this.rootName;
      this.vizScaleId = this.scaleId;
      return;
    }
    const first = suggestScales(this.rootName, this.scale)[0];
    this.vizRootName = first.rootName;
    this.vizScaleId = first.scale.id;
  }

  addChord(chord: ChordInfo): void {
    this.progression.push({
      symbol: chord.symbol,
      roman: chord.roman,
      rootName: chord.rootName,
      rootPc: chord.rootPc,
      notePcs: chord.notePcs,
    });
    this.playChord(this.progression[this.progression.length - 1]);
    this.renderProgression();
    this.renderShapes();
    if (this.seq.playing) this.buildProgram();
  }

  chordVoicingMidis(chord: ProgChord): number[] {
    const v = generateVoicings(chord.notePcs, chord.rootPc, this.tuning, 1)[0];
    if (v) return voicingMidi(v, this.tuning);
    return chord.notePcs.map((pc, i) => 52 + mod(pc - 4, 12) + (i > 2 ? 12 : 0));
  }

  playChord(chord: ProgChord | undefined): void {
    if (!chord) return;
    this.engine.strum(this.chordVoicingMidis(chord), 0, "down", 0.5);
  }

  loadPreset(id: string): void {
    const preset = PROGRESSIONS.find((p) => p.id === id);
    if (!preset) return;
    const chords = this.currentDiatonic();
    if (!chords.length) return;
    this.progression = preset.degrees.map((d) => {
      const c = chords[(d - 1) % chords.length];
      return {
        symbol: c.symbol,
        roman: c.roman,
        rootName: c.rootName,
        rootPc: c.rootPc,
        notePcs: c.notePcs,
      };
    });
    this.renderProgression();
    this.renderShapes();
    if (this.seq.playing) this.buildProgram();
  }

  // ---- Melody Recorder & Looper Methods ----

  loadSavedMelodies(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        this.savedMelodies = parsed.filter((m) => m && Array.isArray(m.notes) && typeof m.loopBeats === "number");
      }
    } catch {
      this.savedMelodies = [];
    }
  }

  persistSavedMelodies(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.savedMelodies));
    } catch {
      // ignore storage quota errors
    }
  }

  loadMelodyById(id: string): void {
    const found = MELODY_PRESETS.find((m) => m.id === id) ?? this.savedMelodies.find((m) => m.id === id);
    if (!found) return;
    this.stop();
    this.melody = structuredClone(found);
    this.activePhrase = null;
    if (found.rootName && ALL_ROOTS.includes(found.rootName)) this.rootName = found.rootName;
    if (found.scaleId && SCALE_BY_ID[found.scaleId]) this.scaleId = found.scaleId;
    if (found.bpm) this.bpm = found.bpm;
    if (found.id === "creepy-white-christmas") {
      $<HTMLTextAreaElement>("melText").value = CREEPY_WHITE_CHRISTMAS_TEXT;
    }
    this.syncControlSelections();
    this.syncVizToKey();
    this.renderAll();
  }

  loadMatchingMelodyChords(): void {
    if (!this.melody?.chordDegrees?.length) return;
    const chords = this.currentDiatonic();
    if (!chords.length) return;
    this.progression = this.melody.chordDegrees.map((d) => {
      const c = chords[(d - 1) % chords.length];
      return {
        symbol: c.symbol,
        roman: c.roman,
        rootName: c.rootName,
        rootPc: c.rootPc,
        notePcs: c.notePcs,
      };
    });
    this.renderProgression();
    this.renderShapes();
    if (this.melodyLooper.playing) {
      this.stop();
      this.playMelody();
    }
  }

  handleNoteInput(midi: number, name: string): void {
    this.engine.playVoice(this.melVoice, midi, 0, 0.58);
    if (this.recMode !== "free") return;

    const now = this.engine.now();
    if (this.recFirstTime === null) {
      this.recFirstTime = now;
      this.recTaps = [{ midi, name, atSec: 0 }];
      if (this.metro) this.startRecordClick();
    } else {
      this.recTaps.push({ midi, name, atSec: Math.max(0, now - this.recFirstTime) });
    }
    this.renderMelodyControls();
    this.renderLiveRecordingStrip();
  }

  toggleFreeRecord(): void {
    if (this.recMode === "free") {
      this.finishRecordingAndLoop();
      return;
    }
    if (this.recMode === "rhythm") {
      this.finishRecordingAndLoop();
      return;
    }
    this.stop();
    this.engine.ensure();
    this.recMode = "free";
    this.recTaps = [];
    this.recFirstTime = null;
    this.activePhrase = null;
    this.renderMelodySection();
  }

  toggleRhythmTap(): void {
    if (this.recMode === "rhythm") {
      this.finishRecordingAndLoop();
      return;
    }
    if (!this.melody?.notes.length) {
      const raw = $<HTMLTextAreaElement>("melText").value.trim();
      if (raw) {
        const parsed = parseMelodyText(raw, "Tapped sheet melody", 1);
        if (parsed.notes.length) this.melody = parsed;
      }
    }
    if (!this.melody?.notes.length) {
      $("melStatus").textContent = "Load or paste notes first, or use ● Record to tap notes freely.";
      return;
    }
    this.startRhythmTap();
  }

  startRhythmTap(): void {
    if (!this.melody?.notes.length) return;
    this.stop();
    this.engine.ensure();
    const sliced = sliceClipPhrase(this.melody, this.activePhrase).clip;
    this.recMode = "rhythm";
    this.rhythmSourceNotes = [...sliced.notes];
    this.rhythmPhrases = sliced.phrases;
    this.recTaps = [];
    this.recFirstTime = null;
    this.renderMelodySection();
  }

  advanceRhythmTap(): void {
    if (this.recMode !== "rhythm") return;
    // If all notes have already been tapped, this final tap closes the loop on the beat!
    if (this.recTaps.length >= this.rhythmSourceNotes.length) {
      this.finishRecordingAndLoop();
      return;
    }
    const idx = this.recTaps.length;
    const target = this.rhythmSourceNotes[idx];
    this.engine.playVoice(this.melVoice, target.midi, 0, 0.58);
    const now = this.engine.now();
    if (this.recFirstTime === null) {
      this.recFirstTime = now;
      this.recTaps.push({ midi: target.midi, name: target.name, atSec: 0, phrase: target.phrase });
      if (this.metro) this.startRecordClick();
    } else {
      this.recTaps.push({
        midi: target.midi,
        name: target.name,
        atSec: Math.max(0, now - this.recFirstTime),
        phrase: target.phrase,
      });
    }
    this.renderMelodyControls();
    this.renderMelodyStrip();
  }

  finishRecordingAndLoop(): void {
    const wasRhythm = this.recMode === "rhythm";
    const taps = [...this.recTaps];
    const first = this.recFirstTime;
    const phrases = wasRhythm ? this.rhythmPhrases : undefined;
    const prevTitle = wasRhythm && this.melody ? this.melody.title : `Tapped in ${this.rootName} ${this.scale.name}`;
    this.cancelRecording();

    if (!taps.length || first === null) {
      this.renderMelodySection();
      return;
    }
    const endSec = Math.max(0.25, this.engine.now() - first);
    this.melody = finalizeTapRecording(taps, endSec, this.bpm, {
      quantizeGridBeats: this.melSnap ? 0.5 : 0,
      title: prevTitle,
      phrases,
      rootName: this.rootName,
      scaleId: this.scaleId,
    });
    this.activePhrase = null;
    this.renderMelodySection();
    this.playMelody();
  }

  cancelRecording(): void {
    this.recMode = "off";
    this.recTaps = [];
    this.recFirstTime = null;
    if (this.recClickTimer !== null) {
      clearInterval(this.recClickTimer);
      this.recClickTimer = null;
    }
  }

  private startRecordClick(): void {
    if (this.recClickTimer !== null) clearInterval(this.recClickTimer);
    const beatMs = (60 / Math.max(30, this.bpm)) * 1000;
    let beatCount = 0;
    this.engine.click(0, true);
    this.recClickTimer = window.setInterval(() => {
      beatCount++;
      this.engine.click(0, beatCount % 4 === 0);
    }, beatMs);
  }

  undoMelodyNote(): void {
    if (this.recMode === "free" && this.recTaps.length > 0) {
      this.recTaps.pop();
      if (this.recTaps.length === 0) this.recFirstTime = null;
      this.renderMelodyControls();
      this.renderLiveRecordingStrip();
      return;
    }
    if (this.recMode === "rhythm" && this.recTaps.length > 0) {
      this.recTaps.pop();
      if (this.recTaps.length === 0) this.recFirstTime = null;
      this.renderMelodyControls();
      this.renderMelodyStrip();
      return;
    }
    if (this.melody && this.melody.notes.length > 0) {
      this.melody.notes.pop();
      this.renderMelodySection();
      if (this.melodyLooper.playing) {
        this.stop();
        if (this.melody.notes.length) this.playMelody();
      }
    }
  }

  saveCurrentMelody(): void {
    if (!this.melody?.notes.length) return;
    const defaultName = this.melody.title || `${this.rootName} ${this.scale.name} loop`;
    const entered = window.prompt("Name this melody loop:", defaultName);
    if (!entered) return;
    const copy: MelodyClip = {
      ...structuredClone(this.melody),
      id: `saved-${Date.now()}`,
      title: entered.trim(),
      rootName: this.rootName,
      scaleId: this.scaleId,
      bpm: this.bpm,
    };
    this.savedMelodies.push(copy);
    this.melody = copy;
    this.persistSavedMelodies();
    this.renderMelodyPresets();
  }

  deleteSavedMelody(id: string): void {
    this.savedMelodies = this.savedMelodies.filter((m) => m.id !== id);
    this.persistSavedMelodies();
    this.renderMelodyPresets();
  }

  // ---- Rendering ----

  renderAll(): void {
    $("keyName").textContent = `${this.rootName} ${this.scale.name}`;
    $("shapesTuning").textContent = `· ${this.tuning.note}`;
    this.renderDiatonic();
    this.renderScaleNotes();
    this.renderPresets();
    this.renderProgression();
    this.renderShapes();
    this.renderMelodySection();
    this.renderFretboard();
    this.renderScaleChips();
    this.renderScaleInfo();
  }

  renderMelodySection(): void {
    this.renderScalePads();
    this.renderMelodyPresets();
    this.renderMelodyControls();
    this.renderMelodyPhrases();
    if (this.recMode === "free") {
      this.renderLiveRecordingStrip();
    } else {
      this.renderMelodyStrip();
    }
  }

  renderScalePads(): void {
    this.scalePads = buildScalePads(this.rootName, this.scale, intervalLabel);
    $("melScaleLabel").textContent = `${this.rootName} ${this.scale.name}`;
    $("melPads").innerHTML = this.scalePads
      .map(
        (p, idx) => `
      <button class="mel-pad${p.isRoot ? " root" : ""}" data-pad-idx="${idx}" type="button">
        <span class="mel-pad-note">${escHtml(p.name)}</span>
        <span class="mel-pad-meta">${escHtml(p.interval)}</span>
        <span class="mel-pad-key">${escHtml(p.keyHint)}</span>
      </button>`,
      )
      .join("");
  }

  renderMelodyPresets(): void {
    const presetHtml = MELODY_PRESETS.map((p) => {
      const active = this.melody?.id === p.id;
      return `<button class="mel-chip${active ? " active" : ""}" data-mel-id="${escHtml(p.id)}" type="button">🎄 ${escHtml(p.title)}</button>`;
    }).join("");

    const matchChordBtn =
      this.melody?.chordDegrees?.length
        ? `<button class="mel-chip" data-load-mel-chords="1" type="button" title="Load matching ${this.melody.chordDegrees.length}-bar chord progression underneath">+ Load spooky chords (${this.melody.chordDegrees.length} bars)</button>`
        : "";

    const savedHtml = this.savedMelodies
      .map((m) => {
        const active = this.melody?.id === m.id;
        return `<button class="mel-chip${active ? " active" : ""}" data-mel-id="${escHtml(m.id)}" type="button">
          <span>${escHtml(m.title)}</span>
          <span class="del" data-del-mel="${escHtml(m.id)}" title="Delete saved melody">×</span>
        </button>`;
      })
      .join("");

    $("melPresets").innerHTML = presetHtml + matchChordBtn + savedHtml;
  }

  renderMelodyControls(): void {
    const recBtn = $("melRecBtn");
    const rhythmBtn = $("melRhythmBtn");
    const status = $("melStatus");
    const banner = $("melTapBanner");

    recBtn.classList.remove("armed", "recording");
    rhythmBtn.classList.remove("rhythm-on");
    status.classList.remove("rec");

    if (this.recMode === "free") {
      banner.hidden = true;
      status.classList.add("rec");
      if (this.recTaps.length === 0) {
        recBtn.classList.add("armed");
        recBtn.textContent = "✕ Cancel rec";
        status.textContent = "● Armed — tap your 1st pad (1–0) or fretboard note to start timer…";
      } else {
        recBtn.classList.add("recording");
        recBtn.textContent = `↻ Loop now (${this.recTaps.length})`;
        status.textContent = `● Recording (${this.recTaps.length} notes) — click "↻ Loop now" right on the beat to loop!`;
      }
      rhythmBtn.textContent = "🥁 Tap rhythm";
      return;
    }

    if (this.recMode === "rhythm") {
      banner.hidden = false;
      rhythmBtn.classList.add("rhythm-on");
      status.classList.add("rec");
      const done = this.recTaps.length;
      const total = this.rhythmSourceNotes.length;
      recBtn.classList.add("recording");
      recBtn.textContent = done > 0 ? "↻ Loop now" : "✕ Cancel";
      rhythmBtn.textContent = done > 0 ? `↻ Finish (${done}/${total})` : "✕ Cancel tap";

      if (done < total) {
        const next = this.rhythmSourceNotes[done];
        const lyric =
          next.phrase !== undefined && this.rhythmPhrases?.[next.phrase]
            ? ` · "${this.rhythmPhrases[next.phrase]}"`
            : "";
        $("melTapPrompt").textContent = `Note ${done + 1} of ${total}: ${next.name}${lyric}`;
        status.textContent = `● Tap Spacebar or the blue pad in rhythm (${done}/${total})`;
      } else {
        $("melTapPrompt").textContent = `All ${total} notes tapped! Tap Spacebar once more on the beat to close & loop!`;
        status.textContent = `● Tap Spacebar on the downbeat to loop!`;
      }
      return;
    }

    banner.hidden = true;
    recBtn.textContent = "● Record";
    rhythmBtn.textContent = "🥁 Tap rhythm";
    if (this.melodyLooper.playing && this.melody) {
      const bars = (sliceClipPhrase(this.melody, this.activePhrase).clip.loopBeats / 4).toFixed(1).replace(/\.0$/, "");
      status.textContent = `↻ Looping (${bars} bars at ${this.bpm} bpm)`;
    } else if (this.melody?.notes.length) {
      const bars = (this.melody.loopBeats / 4).toFixed(1).replace(/\.0$/, "");
      status.textContent = `${this.melody.notes.length} notes · ${bars} bars ready`;
    } else {
      status.textContent = "";
    }
  }

  renderMelodyPhrases(): void {
    const wrap = $("melPhrases");
    if (!this.melody?.phrases?.length || this.recMode !== "off") {
      wrap.hidden = true;
      wrap.innerHTML = "";
      return;
    }
    wrap.hidden = false;
    const allActive = this.activePhrase === null;
    let html = `<span class="mini-label">Loop section:</span>`;
    html += `<button class="chip${allActive ? " active" : ""}" data-phrase="all" type="button">All ${this.melody.phrases.length} lines</button>`;
    this.melody.phrases.forEach((line, idx) => {
      const short = line.length > 26 ? line.slice(0, 25) + "…" : line;
      html += `<button class="chip${this.activePhrase === idx ? " active" : ""}" data-phrase="${idx}" title="${escHtml(line)}" type="button">${idx + 1}. ${escHtml(short)}</button>`;
    });
    wrap.innerHTML = html;
  }

  renderLiveRecordingStrip(): void {
    if (!this.recTaps.length) {
      $("melStrip").innerHTML = `<p class="empty">Waiting for your first note — tap any pad above (keys <b>1–0</b>) or any dot on the fretboard below.</p>`;
      return;
    }
    $("melStrip").innerHTML = `<div class="mel-notes-row">${this.recTaps
      .map((t, i) => `<span class="mel-note${i === this.recTaps.length - 1 ? " active" : ""}">${escHtml(t.name)}</span>`)
      .join("")}</div>`;
  }

  renderMelodyStrip(): void {
    if (this.recMode === "rhythm" && this.rhythmSourceNotes.length) {
      const nextIdx = this.recTaps.length;
      $("melStrip").innerHTML = `<div class="mel-notes-row">${this.rhythmSourceNotes
        .map(
          (n, i) =>
            `<span class="mel-note${i === nextIdx - 1 ? " active" : ""}${i === nextIdx ? " next-tap" : ""}">${escHtml(n.name)}</span>`,
        )
        .join("")}</div>`;
      return;
    }

    if (!this.melody?.notes.length) {
      $("melStrip").innerHTML = `<p class="empty">No melody loaded yet — hit <b>● Record</b> to tap one out, click <b>🎄 Creepy White Christmas</b> above, or open <b>Paste or edit note sheet</b> below.</p>`;
      return;
    }

    if (this.melody.phrases?.length) {
      const groups = new Map<number, { idx: number; note: MelodyNote }[]>();
      this.melody.notes.forEach((note, idx) => {
        const p = note.phrase ?? 0;
        if (this.activePhrase !== null && p !== this.activePhrase) return;
        if (!groups.has(p)) groups.set(p, []);
        groups.get(p)!.push({ idx, note });
      });
      let html = "";
      for (const [pIdx, items] of groups) {
        const lyric = this.melody.phrases[pIdx] ?? `Line ${pIdx + 1}`;
        html += `<div class="mel-line">
          <span class="mel-lyric">${escHtml(lyric)}</span>
          <div class="mel-notes-row">${items
            .map(({ idx, note }) => `<button class="mel-note" data-mel-idx="${idx}" type="button">${escHtml(note.name)}</button>`)
            .join("")}</div>
        </div>`;
      }
      $("melStrip").innerHTML = html;
      return;
    }

    $("melStrip").innerHTML = `<div class="mel-notes-row">${this.melody.notes
      .map((note, idx) => `<button class="mel-note" data-mel-idx="${idx}" type="button">${escHtml(note.name)}</button>`)
      .join("")}</div>`;
  }

  renderDiatonic(): void {
    const chords = this.currentDiatonic();
    $("keyName").textContent = `${this.rootName} ${this.scale.name}`;
    if (!chords.length) {
      $("diatonic").innerHTML = `<p class="empty">This scale has no standard diatonic chords.</p>`;
      return;
    }
    $("diatonic").innerHTML = chords
      .map(
        (c, i) => `
      <button class="chord-card fn-${c.func}" data-degree="${i}">
        <span class="roman">${c.roman}</span>
        <span class="sym">${c.symbol}</span>
        <span class="notes">${c.noteNames.join(" ")}</span>
      </button>`,
      )
      .join("");
  }

  renderScaleNotes(): void {
    const names = spellScale(this.rootName, this.scale, this.isMinorKey);
    $("scaleNotes").innerHTML = this.scale.intervals
      .map((semi, i) => {
        const isRoot = semi % 12 === 0;
        return `<span class="note-pill${isRoot ? " root" : ""}"><b>${names[i]}</b><small>${intervalLabel(semi)}</small></span>`;
      })
      .join("");
  }

  renderPresets(): void {
    const minor = this.isMinorKey;
    const list = PROGRESSIONS.filter(
      (p) => p.mode === "any" || (minor ? p.mode === "minor" : p.mode === "major"),
    );
    $("presets").innerHTML = list
      .map(
        (p) => `
      <button class="preset" data-preset="${p.id}">
        <span class="preset-name">${p.name}</span>
        <span class="preset-genre">${p.genre}</span>
        <span class="preset-note">${p.note}</span>
      </button>`,
      )
      .join("");
  }

  renderProgression(): void {
    if (!this.progression.length) {
      $("progStrip").innerHTML = `<p class="empty">Click chords above (or load a starter progression) to build your loop, then press <b>Play</b>.</p>`;
      return;
    }
    $("progStrip").innerHTML = this.progression
      .map(
        (c, i) => `
      <div class="prog-cell" data-prog="${i}" data-bar="${i}">
        <button class="remove" data-remove="${i}" title="Remove">×</button>
        <span class="prog-roman">${c.roman}</span>
        <span class="prog-sym">${c.symbol}</span>
      </div>`,
      )
      .join("");
  }

  renderShapes(): void {
    const source: ProgChord[] = this.progression.length
      ? dedupeChords(this.progression)
      : this.currentDiatonic().map((c) => ({
          symbol: c.symbol,
          roman: c.roman,
          rootName: c.rootName,
          rootPc: c.rootPc,
          notePcs: c.notePcs,
        }));
    if (!source.length) {
      $("shapesArea").innerHTML = `<p class="empty">No chords to show.</p>`;
      return;
    }
    const flats = preferFlats(this.rootName, this.isMinorKey);
    $("shapesArea").innerHTML = source
      .map((chord) => {
        const voicings = generateVoicings(chord.notePcs, chord.rootPc, this.tuning, 3);
        const diagrams = voicings.length
          ? voicings.map((v) => this.chordDiagramSVG(v)).join("")
          : `<p class="empty small">No easy voicing found in this tuning.</p>`;
        const noteNames = chord.notePcs.map((pc) => noteName(pc, flats)).join(" · ");
        return `
        <div class="shape-block">
          <div class="shape-title"><b>${chord.symbol}</b> <span class="muted">${noteNames}</span></div>
          <div class="shape-diagrams">${diagrams}</div>
        </div>`;
      })
      .join("");
  }

  chordDiagramSVG(v: Voicing): string {
    const W = 118;
    const H = 152;
    const left = 18;
    const right = W - 14;
    const sx = (right - left) / (STRING_COUNT - 1);
    const nutY = 36;
    const rows = 5;
    const sy = (H - nutY - 22) / rows;
    const midis = voicingMidi(v, this.tuning).join(",");

    let svg = `<svg class="diagram" data-midis="${midis}" viewBox="0 0 ${W} ${H}" role="img">`;
    if (v.baseFret > 1) {
      svg += `<text class="fr" x="4" y="${nutY + sy * 0.7}">${v.baseFret}fr</text>`;
    }
    if (v.baseFret === 1) {
      svg += `<rect x="${left}" y="${nutY - 3}" width="${right - left}" height="4" class="nut" />`;
    }
    for (let f = 0; f <= rows; f++) {
      const y = nutY + f * sy;
      svg += `<line x1="${left}" y1="${y}" x2="${right}" y2="${y}" class="fretline" />`;
    }
    for (let s = 0; s < STRING_COUNT; s++) {
      const x = left + s * sx;
      svg += `<line x1="${x}" y1="${nutY}" x2="${x}" y2="${nutY + rows * sy}" class="stringline" />`;
    }
    for (let s = 0; s < STRING_COUNT; s++) {
      const x = left + s * sx;
      if (v.frets[s] === -1)
        svg += `<text class="mark mute" x="${x}" y="${nutY - 8}">×</text>`;
      else if (v.frets[s] === 0)
        svg += `<text class="mark open" x="${x}" y="${nutY - 8}">○</text>`;
    }
    if (v.barreFret > 0 && v.barreFrom >= 0) {
      const row = v.barreFret - v.baseFret + 1;
      const cy = nutY + (row - 0.5) * sy;
      const x1 = left + v.barreFrom * sx;
      const x2 = left + v.barreTo * sx;
      svg += `<rect x="${x1 - 7}" y="${cy - 7}" width="${x2 - x1 + 14}" height="14" rx="7" class="barre" />`;
    }
    for (let s = 0; s < STRING_COUNT; s++) {
      const f = v.frets[s];
      if (f <= 0) continue;
      const row = f - v.baseFret + 1;
      if (row < 1 || row > rows) continue;
      const x = left + s * sx;
      const cy = nutY + (row - 0.5) * sy;
      const isRoot = v.labels[s] === "R";
      svg += `<circle cx="${x}" cy="${cy}" r="8" class="dot${isRoot ? " root" : ""}" />`;
      svg += `<text class="dot-lbl" x="${x}" y="${cy}">${v.labels[s]}</text>`;
    }
    svg += `</svg>`;
    return svg;
  }

  renderFretboard(): void {
    const scale = SCALE_BY_ID[this.vizScaleId];
    const rootPc = parseNote(this.vizRootName);
    const flats = preferFlats(this.vizRootName, scale.intervals[2] === 3);
    const pcs = scalePitchClasses(this.vizRootName, scale);
    const maxFret = 15;
    const notes = scaleOnFretboard(this.tuning, rootPc, pcs, maxFret, flats);

    $("vizName").textContent = `${this.vizRootName} ${scale.name}`;

    const leftPad = 40;
    const fw = 46;
    const rowH = 30;
    const topPad = 14;
    const W = leftPad + (maxFret + 1) * fw + 10;
    const H = topPad + STRING_COUNT * rowH + 24;
    const rowY = (s: number) => topPad + (STRING_COUNT - 1 - s) * rowH + rowH / 2;
    const colX = (fret: number) => leftPad + fret * fw + fw / 2;

    let svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" class="fb-svg">`;
    for (const fm of [3, 5, 7, 9, 15]) {
      svg += `<circle cx="${colX(fm)}" cy="${topPad + (STRING_COUNT * rowH) / 2}" r="5" class="inlay" />`;
    }
    svg += `<circle cx="${colX(12)}" cy="${rowY(4) - 4}" r="5" class="inlay" /><circle cx="${colX(12)}" cy="${rowY(1) + 4}" r="5" class="inlay" />`;
    for (let s = 0; s < STRING_COUNT; s++) {
      const y = rowY(s);
      svg += `<line x1="${leftPad}" y1="${y}" x2="${leftPad + (maxFret + 1) * fw}" y2="${y}" class="fb-string" />`;
      const openName = noteName(mod(this.tuning.midi[s], 12), flats);
      svg += `<text class="fb-open" x="${leftPad - 8}" y="${y}">${openName}</text>`;
    }
    for (let f = 0; f <= maxFret + 1; f++) {
      const x = leftPad + f * fw;
      svg += `<line x1="${x}" y1="${topPad}" x2="${x}" y2="${topPad + STRING_COUNT * rowH - rowH}" class="fb-fret${f === 1 ? " nut" : ""}" />`;
    }
    for (let f = 0; f <= maxFret; f++) {
      svg += `<text class="fb-num" x="${colX(f)}" y="${H - 8}">${f}</text>`;
    }
    for (const n of notes) {
      const x = colX(n.fret);
      const y = rowY(n.stringIndex);
      const label = this.showIntervals ? n.label : n.name;
      svg += `<g class="fb-note" data-midi="${n.midi}"><circle cx="${x}" cy="${y}" r="11" class="fb-dot${n.isRoot ? " root" : ""}" /><text class="fb-lbl" x="${x}" y="${y}">${label}</text></g>`;
    }
    svg += `</svg>`;
    $("fretboard").innerHTML = svg;
  }

  renderScaleChips(): void {
    const suggestions = suggestScales(this.rootName, this.scale);
    $("scaleChips").innerHTML = suggestions
      .map((s) => {
        const active = s.rootName === this.vizRootName && s.scale.id === this.vizScaleId;
        return `<button class="chip${active ? " active" : ""}" data-scale="${s.scale.id}" data-root="${s.rootName}" title="${s.reason}">
          ${s.rootName} ${s.scale.name}
        </button>`;
      })
      .join("");
  }

  markActiveChip(): void {
    document.querySelectorAll<HTMLElement>("#scaleChips .chip").forEach((chip) => {
      const active = chip.dataset.root === this.vizRootName && chip.dataset.scale === this.vizScaleId;
      chip.classList.toggle("active", active);
    });
  }

  renderScaleInfo(): void {
    const s = SCALE_BY_ID[this.vizScaleId];
    $("scaleInfo").innerHTML = `
      <div class="info-grid">
        <div><span class="mini-label">Character</span><p>${s.character}</p></div>
        <div><span class="mini-label">Signature move</span><p>${s.signature}</p></div>
        <div><span class="mini-label">You've heard it in</span><p>${s.examples}</p></div>
      </div>`;
  }

  // ---- Playback ----

  play(): void {
    this.cancelRecording();
    const ctx = this.engine.ensure();
    if (!this.progression.length && this.melody?.notes.length) {
      this.playMelody();
      return;
    }
    if (!this.progression.length) {
      $("progStrip").classList.add("flash");
      setTimeout(() => $("progStrip").classList.remove("flash"), 500);
      return;
    }
    this.seq.stop();
    this.melodyLooper.stop();
    const startTime = ctx.currentTime + 0.08;
    this.buildProgram();
    this.seq.start(startTime);
    $("playBtn").classList.add("on");

    if (this.melWithChords && this.melody?.notes.length) {
      this.startMelodyEngine(startTime, false);
    }
    this.renderMelodyControls();
  }

  playMelody(): void {
    this.cancelRecording();
    if (!this.melody?.notes.length) {
      $("melStrip").classList.add("flash");
      setTimeout(() => $("melStrip").classList.remove("flash"), 500);
      return;
    }
    const ctx = this.engine.ensure();
    this.seq.stop();
    this.melodyLooper.stop();
    const startTime = ctx.currentTime + 0.08;
    const runChords = this.melWithChords && this.progression.length > 0;
    if (runChords) {
      this.buildProgram();
      this.seq.start(startTime);
      $("playBtn").classList.add("on");
    }
    this.startMelodyEngine(startTime, this.metro && !runChords);
    this.renderMelodyControls();
  }

  private startMelodyEngine(startTime: number, clickOnBeat: boolean): void {
    if (!this.melody?.notes.length) return;
    const { clip, indexMap } = sliceClipPhrase(this.melody, this.activePhrase);
    this.activeIndexMap = indexMap;
    this.melodyLooper.bpm = this.bpm;
    this.melodyLooper.voice = this.melVoice;
    this.melodyLooper.clickOnBeat = clickOnBeat;
    this.melodyLooper.setClip(clip.notes, clip.loopBeats);
    this.melodyLooper.onNote = (idx, midi) => {
      const fullIdx = idx >= 0 ? (this.activeIndexMap[idx] ?? idx) : -1;
      this.highlightMelodyNote(fullIdx, midi);
    };
    this.melodyLooper.start(startTime);
    $("melPlayBtn").classList.add("on");
  }

  stop(): void {
    this.cancelRecording();
    this.seq.stop();
    this.melodyLooper.stop();
    $("playBtn").classList.remove("on");
    $("melPlayBtn").classList.remove("on");
    this.highlightBar(-1);
    this.highlightMelodyNote(-1, null);
    this.renderMelodySection();
  }

  bassMidi(pc: number): number {
    return 40 + mod(pc - 4, 12);
  }

  buildProgram(): void {
    const strum = STRUM_PATTERNS.find((p) => p.id === this.strumId) ?? STRUM_PATTERNS[0];
    const secondsPerStep = 60 / this.bpm / 2;
    const steps: Array<(t: number) => void> = [];

    // When looping a single 4-bar phrase of a 32-bar song with 32 matching bars loaded, slice those 4 bars!
    let activeProg = this.progression;
    if (
      this.activePhrase !== null &&
      this.melody?.chordDegrees &&
      this.progression.length === this.melody.chordDegrees.length
    ) {
      const { clip } = sliceClipPhrase(this.melody, this.activePhrase);
      if (clip.chordDegrees?.length) {
        const startBar = this.activePhrase * 4;
        activeProg = this.progression.slice(startBar, startBar + clip.chordDegrees.length);
      }
    }

    activeProg.forEach((chord, bar) => {
      const midis = this.chordVoicingMidis(chord);
      const rootPc = chord.rootPc;
      const fifthPc = mod(rootPc + 7, 12);
      const thirdPc = chord.notePcs[1] ?? mod(rootPc + 4, 12);
      const next = activeProg[(bar + 1) % activeProg.length];
      const approachPc = next ? mod(next.rootPc - 1, 12) : rootPc;

      for (let slot = 0; slot < 8; slot++) {
        const strumChar = strum.pattern[slot];
        const isBeat = slot % 2 === 0;
        const beat = slot / 2;
        steps.push((t: number) => {
          if (this.metro && isBeat) this.engine.click(t, slot === 0);
          if (strumChar !== "-") this.engine.strum(midis, t, strumChar === "U" ? "up" : "down");
          if (this.bassOn && isBeat) {
            let pc = rootPc;
            if (this.bassId === "rootFifth") pc = beat % 2 === 0 ? rootPc : fifthPc;
            else if (this.bassId === "walking")
              pc = [rootPc, thirdPc, fifthPc, approachPc][beat];
            else if (this.bassId === "octaves") pc = rootPc;
            let bmidi = this.bassMidi(pc);
            if (this.bassId === "octaves" && beat % 2 === 1) bmidi += 12;
            this.engine.playNote(bmidi, t, 0.5);
          }
        });
      }
    });

    const barOffset =
      this.activePhrase !== null && activeProg !== this.progression ? this.activePhrase * 4 : 0;
    this.seq.setProgram(steps, secondsPerStep);
    this.seq.onStep = (idx) => this.highlightBar(idx < 0 ? -1 : barOffset + Math.floor(idx / 8));
  }

  highlightBar(bar: number): void {
    document.querySelectorAll<HTMLElement>("#progStrip .prog-cell").forEach((cell) => {
      cell.classList.toggle("active", Number(cell.dataset.bar) === bar);
    });
  }

  highlightMelodyNote(melIdx: number, midi: number | null): void {
    document.querySelectorAll<HTMLElement>("#melStrip .mel-note").forEach((el) => {
      el.classList.toggle("active", Number(el.dataset.melIdx) === melIdx);
    });
    document.querySelectorAll<SVGElement>("#fretboard .fb-note").forEach((el) => {
      el.classList.toggle("playing", midi !== null && Number(el.getAttribute("data-midi")) === midi);
    });
  }
}

function dedupeChords(list: ProgChord[]): ProgChord[] {
  const seen = new Set<string>();
  const out: ProgChord[] = [];
  for (const c of list) {
    if (seen.has(c.symbol)) continue;
    seen.add(c.symbol);
    out.push(c);
  }
  return out;
}
