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

  start(): void {
    if (this.timer !== null || this.stepsPerLoop === 0) return;
    const ctx = this.engine.ensure();
    this.current = 0;
    this.nextTime = ctx.currentTime + 0.08;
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
