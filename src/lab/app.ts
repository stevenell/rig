// Client app: wires controls, rendering, and audio for Guitar Lab.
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
import { AudioEngine, Sequencer } from "./lib/audio";

interface ProgChord {
  symbol: string;
  roman: string;
  rootName: string;
  rootPc: number;
  notePcs: number[];
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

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

  engine = new AudioEngine();
  seq = new Sequencer(this.engine);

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
    const presetId = this.readUrlParams();
    this.buildControls();
    this.attachListeners();
    $<HTMLInputElement>("seventhsToggle").checked = this.sevenths;
    // default viz to the first suggested noodling scale
    const first = suggestScales(this.rootName, this.scale)[0];
    this.vizRootName = first.rootName;
    this.vizScaleId = first.scale.id;
    if (presetId) this.loadPreset(presetId);
    this.renderAll();
    // Content above the anchor only exists after rendering, so re-apply #shapes / #fretboard-card.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  /** /lab?key=F%23&scale=minor&prog=minorpop&tuning=dropD&sevenths=1 (links from /learn). Returns the preset id. */
  readUrlParams(): string | null {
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
    return prog && PROGRESSIONS.some((p) => p.id === prog) ? prog : null;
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

  attachListeners(): void {
    $("roots").addEventListener("click", (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-root]");
      if (!btn) return;
      this.rootName = btn.dataset.root!;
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

    // fretboard note tap
    $("fretboard").addEventListener("click", (e) => {
      const dot = (e.target as HTMLElement).closest<SVGElement>("[data-midi]");
      if (!dot) return;
      this.engine.playNote(Number(dot.getAttribute("data-midi")), 0, 0.55);
    });

    // chord shape tap
    $("shapesArea").addEventListener("click", (e) => {
      const dia = (e.target as HTMLElement).closest<HTMLElement>("[data-midis]");
      if (!dia) return;
      const midis = dia.dataset.midis!.split(",").map(Number).filter((n) => !isNaN(n));
      this.engine.strum(midis, 0, "down", 0.5);
    });
  }

  syncVizToKey(): void {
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
    // fallback: build a mid-register voicing from the chord tones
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

  // ---- Rendering ----

  renderAll(): void {
    $("keyName").textContent = `${this.rootName} ${this.scale.name}`;
    $("shapesTuning").textContent = `· ${this.tuning.note}`;
    this.renderDiatonic();
    this.renderScaleNotes();
    this.renderPresets();
    this.renderProgression();
    this.renderShapes();
    this.renderFretboard();
    this.renderScaleChips();
    this.renderScaleInfo();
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
    // fret number label
    if (v.baseFret > 1) {
      svg += `<text class="fr" x="4" y="${nutY + sy * 0.7}">${v.baseFret}fr</text>`;
    }
    // nut / top
    if (v.baseFret === 1) {
      svg += `<rect x="${left}" y="${nutY - 3}" width="${right - left}" height="4" class="nut" />`;
    }
    // frets
    for (let f = 0; f <= rows; f++) {
      const y = nutY + f * sy;
      svg += `<line x1="${left}" y1="${y}" x2="${right}" y2="${y}" class="fretline" />`;
    }
    // strings
    for (let s = 0; s < STRING_COUNT; s++) {
      const x = left + s * sx;
      svg += `<line x1="${x}" y1="${nutY}" x2="${x}" y2="${nutY + rows * sy}" class="stringline" />`;
    }
    // open / mute markers
    for (let s = 0; s < STRING_COUNT; s++) {
      const x = left + s * sx;
      if (v.frets[s] === -1)
        svg += `<text class="mark mute" x="${x}" y="${nutY - 8}">×</text>`;
      else if (v.frets[s] === 0)
        svg += `<text class="mark open" x="${x}" y="${nutY - 8}">○</text>`;
    }
    // barre
    if (v.barreFret > 0 && v.barreFrom >= 0) {
      const row = v.barreFret - v.baseFret + 1;
      const cy = nutY + (row - 0.5) * sy;
      const x1 = left + v.barreFrom * sx;
      const x2 = left + v.barreTo * sx;
      svg += `<rect x="${x1 - 7}" y="${cy - 7}" width="${x2 - x1 + 14}" height="14" rx="7" class="barre" />`;
    }
    // dots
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
    const rowY = (s: number) => topPad + (STRING_COUNT - 1 - s) * rowH + rowH / 2; // low string bottom
    const colX = (fret: number) => leftPad + fret * fw + fw / 2;

    let svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" class="fb-svg">`;
    // inlays
    for (const fm of [3, 5, 7, 9, 15]) {
      svg += `<circle cx="${colX(fm)}" cy="${topPad + (STRING_COUNT * rowH) / 2}" r="5" class="inlay" />`;
    }
    svg += `<circle cx="${colX(12)}" cy="${rowY(4) - 4}" r="5" class="inlay" /><circle cx="${colX(12)}" cy="${rowY(1) + 4}" r="5" class="inlay" />`;
    // strings
    for (let s = 0; s < STRING_COUNT; s++) {
      const y = rowY(s);
      svg += `<line x1="${leftPad}" y1="${y}" x2="${leftPad + (maxFret + 1) * fw}" y2="${y}" class="fb-string" />`;
      const openName = noteName(mod(this.tuning.midi[s], 12), flats);
      svg += `<text class="fb-open" x="${leftPad - 8}" y="${y}">${openName}</text>`;
    }
    // fret lines + numbers
    for (let f = 0; f <= maxFret + 1; f++) {
      const x = leftPad + f * fw;
      svg += `<line x1="${x}" y1="${topPad}" x2="${x}" y2="${topPad + STRING_COUNT * rowH - rowH}" class="fb-fret${f === 1 ? " nut" : ""}" />`;
    }
    for (let f = 0; f <= maxFret; f++) {
      svg += `<text class="fb-num" x="${colX(f)}" y="${H - 8}">${f}</text>`;
    }
    // notes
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
    this.engine.ensure();
    if (!this.progression.length) {
      $("progStrip").classList.add("flash");
      setTimeout(() => $("progStrip").classList.remove("flash"), 500);
      return;
    }
    this.buildProgram();
    this.seq.start();
    $("playBtn").classList.add("on");
  }

  stop(): void {
    this.seq.stop();
    $("playBtn").classList.remove("on");
    this.highlightBar(-1);
  }

  bassMidi(pc: number): number {
    return 40 + mod(pc - 4, 12); // E2..Eb3 range
  }

  buildProgram(): void {
    const strum = STRUM_PATTERNS.find((p) => p.id === this.strumId) ?? STRUM_PATTERNS[0];
    const secondsPerStep = 60 / this.bpm / 2;
    const steps: Array<(t: number) => void> = [];

    this.progression.forEach((chord, bar) => {
      const midis = this.chordVoicingMidis(chord);
      const rootPc = chord.rootPc;
      const fifthPc = mod(rootPc + 7, 12);
      const thirdPc = chord.notePcs[1] ?? mod(rootPc + 4, 12);
      const next = this.progression[(bar + 1) % this.progression.length];
      const approachPc = next ? mod(next.rootPc - 1, 12) : rootPc;

      for (let slot = 0; slot < 8; slot++) {
        const strumChar = strum.pattern[slot];
        const isBeat = slot % 2 === 0;
        const beat = slot / 2; // 0..3 on beats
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

    this.seq.setProgram(steps, secondsPerStep);
    this.seq.onStep = (idx) => this.highlightBar(idx < 0 ? -1 : Math.floor(idx / 8));
  }

  highlightBar(bar: number): void {
    document.querySelectorAll<HTMLElement>("#progStrip .prog-cell").forEach((cell) => {
      cell.classList.toggle("active", Number(cell.dataset.bar) === bar);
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
