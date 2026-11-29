// Web Audio engine: Karplus-Strong plucked-string synth + strum + transport.
// No external dependencies.

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class AudioEngine {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  private buffers = new Map<number, AudioBuffer>();

  ensure(): AudioContext {
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  now(): number {
    return this.ensure().currentTime;
  }

  /** Build (and cache) a plucked-string buffer for a MIDI note via Karplus-Strong. */
  private pluckBuffer(midi: number, seconds = 2.2): AudioBuffer {
    const cached = this.buffers.get(midi);
    if (cached) return cached;
    const ctx = this.ensure();
    const sr = ctx.sampleRate;
    const freq = midiToFreq(midi);
    const n = Math.max(2, Math.round(sr / freq));
    const len = Math.floor(seconds * sr);
    const buffer = ctx.createBuffer(1, len, sr);
    const data = buffer.getChannelData(0);

    const delay = new Float32Array(n);
    for (let i = 0; i < n; i++) delay[i] = Math.random() * 2 - 1;

    const decay = 0.9965;
    let ptr = 0;
    for (let i = 0; i < len; i++) {
      const cur = delay[ptr];
      const next = delay[(ptr + 1) % n];
      const avg = 0.5 * (cur + next) * decay;
      data[i] = cur;
      delay[ptr] = avg;
      ptr = (ptr + 1) % n;
    }
    // gentle fade out at the very end to avoid clicks
    const fade = Math.min(len, Math.floor(0.05 * sr));
    for (let i = 0; i < fade; i++) data[len - 1 - i] *= i / fade;

    this.buffers.set(midi, buffer);
    return buffer;
  }

  playNote(midi: number, when = 0, gain = 0.5): void {
    const ctx = this.ensure();
    const t = when || ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.pluckBuffer(midi);
    const g = ctx.createGain();
    g.gain.value = gain;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 3800;
    src.connect(lp);
    lp.connect(g);
    g.connect(this.master!);
    src.start(t);
    src.stop(t + 2.2);
  }

  /** Strum a set of MIDI notes with a small time spread. */
  strum(midis: number[], when = 0, direction: "down" | "up" = "down", gain = 0.42): void {
    const ctx = this.ensure();
    const t = when || ctx.currentTime;
    const ordered = [...midis].sort((a, b) => a - b);
    if (direction === "up") ordered.reverse();
    const spread = 0.02;
    ordered.forEach((m, i) => this.playNote(m, t + i * spread, gain));
  }

  /** Short metronome click. */
  click(when = 0, accent = false): void {
    const ctx = this.ensure();
    const t = when || ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.value = accent ? 1800 : 1200;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.3, t + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    osc.connect(g);
    g.connect(this.master!);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  /** Haunting music-box / celesta bell chime for melodies so they cut cleanly over guitar. */
  playBell(midi: number, when = 0, gain = 0.44, holdSec = 1.9): void {
    const ctx = this.ensure();
    const t = when || ctx.currentTime;
    const f = midiToFreq(midi);

    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(gain, t + 0.004);
    out.gain.exponentialRampToValueAtTime(0.0001, t + holdSec);
    out.connect(this.master!);

    // Warm fundamental + eerie slight detune shimmer
    const o1 = ctx.createOscillator();
    o1.type = "triangle";
    o1.frequency.setValueAtTime(f, t);

    const o2 = ctx.createOscillator();
    o2.type = "sine";
    o2.frequency.setValueAtTime(f * 1.0035, t);
    const g2 = ctx.createGain();
    g2.gain.value = 0.45;

    // Metallic music-box tine ping on the attack
    const tine = ctx.createOscillator();
    tine.type = "sine";
    tine.frequency.setValueAtTime(f * 3.0, t);
    const gTine = ctx.createGain();
    gTine.gain.setValueAtTime(0.28, t);
    gTine.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);

    o1.connect(out);
    o2.connect(g2);
    g2.connect(out);
    tine.connect(gTine);
    gTine.connect(out);

    o1.start(t);
    o2.start(t);
    tine.start(t);
    const end = t + holdSec + 0.05;
    o1.stop(end);
    o2.stop(end);
    tine.stop(t + 0.25);
  }

  playVoice(voice: "pluck" | "box", midi: number, when = 0, gain = 0.54): void {
    if (voice === "box") this.playBell(midi, when, gain * 0.82);
    else this.playNote(midi, when, gain);
  }
}

export type StepFn = (time: number) => void;

/**
 * Lookahead step sequencer / transport. Walks a flat array of steps, looping.
 */
export class Sequencer {
  private engine: AudioEngine;
  private steps: StepFn[] = [];
  private stepsPerLoop = 0;
  secondsPerStep = 0.25;
  private current = 0;
  private nextTime = 0;
  private timer: number | null = null;
  private lookahead = 0.1;
  onStep: ((index: number) => void) | null = null;

  constructor(engine: AudioEngine) {
    this.engine = engine;
  }

  get playing(): boolean {
    return this.timer !== null;
  }

  setProgram(steps: StepFn[], secondsPerStep: number): void {
    this.steps = steps;
    this.stepsPerLoop = steps.length;
    this.secondsPerStep = secondsPerStep;
  }

  start(startTime?: number): void {
    if (this.timer !== null || this.stepsPerLoop === 0) return;
    const ctx = this.engine.ensure();
    this.current = 0;
    this.nextTime = startTime ?? ctx.currentTime + 0.08;
    const tick = () => {
      const ctx2 = this.engine.ensure();
      while (this.nextTime < ctx2.currentTime + this.lookahead) {
        const idx = this.current % this.stepsPerLoop;
        const time = this.nextTime;
        this.steps[idx]?.(time);
        if (this.onStep) {
          const uiIdx = idx;
          const delay = (time - ctx2.currentTime) * 1000;
          window.setTimeout(() => this.onStep && this.onStep(uiIdx), Math.max(0, delay));
        }
        this.nextTime += this.secondsPerStep;
        this.current++;
      }
    };
    tick();
    this.timer = window.setInterval(tick, 25);
  }

  stop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.onStep) this.onStep(-1);
  }
}

export interface ScheduledMelodyNote {
  midi: number;
  offsetBeats: number;
  durationBeats: number;
}

/**
 * Continuous beat-horizon lookahead looper for tapped or preset melodies.
 * Preserves exact unquantized tap feel AND scales cleanly with live BPM changes.
 */
export class MelodyLooper {
  private engine: AudioEngine;
  private notes: ScheduledMelodyNote[] = [];
  private loopBeats = 4;
  bpm = 96;
  voice: "pluck" | "box" = "box";
  clickOnBeat = false;
  onNote: ((index: number, midi: number | null) => void) | null = null;
  onBeat: ((beatInLoop: number, loopBeats: number) => void) | null = null;

  private timer: number | null = null;
  private uiTimers: number[] = [];
  private scannedTime = 0;
  private scannedBeat = 0;
  private lookahead = 0.12;

  constructor(engine: AudioEngine) {
    this.engine = engine;
  }

  get playing(): boolean {
    return this.timer !== null;
  }

  setClip(notes: ScheduledMelodyNote[], loopBeats: number): void {
    this.notes = notes;
    this.loopBeats = Math.max(1, loopBeats);
  }

  start(startTime?: number): void {
    if (this.timer !== null || this.notes.length === 0) return;
    const ctx = this.engine.ensure();
    this.scannedTime = startTime ?? ctx.currentTime + 0.08;
    this.scannedBeat = 0;

    const tick = () => {
      const ctx2 = this.engine.ensure();
      const horizonTime = ctx2.currentTime + this.lookahead;
      if (horizonTime <= this.scannedTime) return;

      const secPerBeat = 60 / Math.max(30, this.bpm);
      const a = this.scannedBeat;
      const b = a + (horizonTime - this.scannedTime) / secPerBeat;
      const L = this.loopBeats;

      const firstCycle = Math.floor(a / L);
      const lastCycle = Math.floor(b / L);

      for (let c = firstCycle; c <= lastCycle; c++) {
        for (let i = 0; i < this.notes.length; i++) {
          const n = this.notes[i];
          const octOffset = n.offsetBeats % L;
          const absBeat = c * L + octOffset;
          if (absBeat >= a && absBeat < b) {
            const when = this.scannedTime + (absBeat - a) * secPerBeat;
            const holdSec = Math.max(0.35, Math.min(3.2, n.durationBeats * secPerBeat * 1.15));
            if (this.voice === "box") {
              this.engine.playBell(n.midi, when, 0.44, holdSec);
            } else {
              this.engine.playNote(n.midi, when, 0.56);
            }
            if (this.onNote) {
              const idx = i;
              const midi = n.midi;
              const delay = Math.max(0, (when - ctx2.currentTime) * 1000);
              const tid = window.setTimeout(() => {
                if (this.playing && this.onNote) this.onNote(idx, midi);
              }, delay);
              this.uiTimers.push(tid);
            }
          }
        }
      }

      // Quarter-note pulse (metronome click + progress readout)
      for (let q = Math.ceil(a - 1e-9); q < b; q++) {
        if (q < a) continue;
        const when = this.scannedTime + (q - a) * secPerBeat;
        const beatInLoop = ((q % L) + L) % L;
        if (this.clickOnBeat) {
          this.engine.click(when, Math.round(beatInLoop) % 4 === 0);
        }
        if (this.onBeat) {
          const delay = Math.max(0, (when - ctx2.currentTime) * 1000);
          const tid = window.setTimeout(() => {
            if (this.playing && this.onBeat) this.onBeat(beatInLoop, L);
          }, delay);
          this.uiTimers.push(tid);
        }
      }

      if (this.uiTimers.length > 64) this.uiTimers.splice(0, this.uiTimers.length - 32);
      this.scannedBeat = b;
      this.scannedTime = horizonTime;
    };

    tick();
    this.timer = window.setInterval(tick, 25);
  }

  stop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    for (const id of this.uiTimers) clearTimeout(id);
    this.uiTimers = [];
    if (this.onNote) this.onNote(-1, null);
    if (this.onBeat) this.onBeat(-1, this.loopBeats);
  }
}
