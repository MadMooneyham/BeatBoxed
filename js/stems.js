// The sound: one AudioContext whose clock is the game's clock, the song's stems decoded into buffers, and the
// output (volume, a safety limiter, the analyser the picture reads). Nothing is synthesized while a song plays:
// every sound is a recording played back, so nothing can stall, crash or crackle under load.

import { stemFiles } from './song.js';

export const SAMPLE_RATE = 48000;   // (Opus is 48 kHz: the stems decode without resampling)
// The audio buffer (Setup, "Sound"): how far ahead the browser works. Judging takes the output latency off
// (heardAt), so the timing is the same on every size.
export const BUFFERS = { small: 'interactive', medium: 0.03, large: 0.06 };
export const AUDIO = { buffer: 'medium' };
const OUT_GAIN = 0.9;
const CACHE_SONGS = 1;              // songs kept decoded besides the one playing (a song's stems take ~250 MB)

export class StemEngine {
  constructor(ctx) {
    this.ctx = ctx = ctx ?? new AudioContext({ latencyHint: BUFFERS[AUDIO.buffer] ?? BUFFERS.medium, sampleRate: SAMPLE_RATE });
    this.out = ctx.createGain();
    this.out.gain.value = OUT_GAIN;
    // (the stems are mastered already; the limiter only catches a resonant knob sweep or all the tiers at once)
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -1.5; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = 0.002; limit.release.value = 0.15;
    // ?mute (for checking a page silently): everything runs and the meters move, and nothing reaches the speakers
    this.mute = ctx.createGain();
    this.mute.gain.value = new URLSearchParams(globalThis.location?.search ?? '').has('mute') ? 0 : 1;
    this.out.connect(limit).connect(this.mute).connect(ctx.destination);
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256; this.analyser.smoothingTimeConstant = 0.7;
    limit.connect(this.analyser);
    this.spectrum = new Uint8Array(this.analyser.frequencyBinCount);
    this.cache = new Map();          // song id -> Promise<{ tier: [{ buffer, gain }] }>
    this.pinned = null;              // (the song playing: never dropped from the cache)
  }

  /** The audio-clock time being heard at performance time `perfMs` (output latency taken off). */
  heardAt(perfMs) {
    const ctx = this.ctx, ts = ctx.getOutputTimestamp?.();
    // (suspended, the pause: the clock stands still. The output timestamp would run on with performance time.)
    if (ctx.state !== 'running') return ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0);
    if (ts && ts.performanceTime > 0 && ts.contextTime > 0) return ts.contextTime + (perfMs - ts.performanceTime) / 1000;
    return ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) + (perfMs - performance.now()) / 1000;
  }

  /** The FM-1's MASTER (0..1). */
  setVolume(v) { this.out.gain.setTargetAtTime(OUT_GAIN * v, this.ctx.currentTime, 0.05); }
  setWet() {}                        // (BeatBoxed 1.x's effects mix: the stems carry their own space)

  /** A song's stems, fetched and decoded once: { core: [{ buffer, gain }], tier2, tier3, full, lead }. onProgress(0..1). */
  load(def, onProgress) {
    if (this.cache.has(def.id)) return this.cache.get(def.id);
    for (const id of [...this.cache.keys()]) {        // (memory: keep only a few songs decoded)
      if (this.cache.size < CACHE_SONGS + (this.pinned ? 1 : 0)) break;
      if (id !== this.pinned) this.cache.delete(id);
    }
    const files = stemFiles(def);
    let done = 0;
    const p = Promise.all(files.map(async (f) => {
      const r = await fetch(def.base + f.file);
      if (!r.ok) throw new Error(`${f.file}: ${r.status}`);
      const buffer = await this.ctx.decodeAudioData(await r.arrayBuffer());
      onProgress?.(++done / files.length);
      return { ...f, buffer };
    })).then((list) => {
      const out = { core: [], tier2: [], tier3: [], full: [], lead: [] };
      for (const s of list) out[s.tier].push(s);
      return out;
    });
    p.catch(() => this.cache.delete(def.id));
    this.cache.set(def.id, p);
    return p;
  }

  /** A short click (the tap test, the editor's ticks): made once into a buffer, then only played back. */
  click(hi = false) {
    const key = hi ? 'hi' : 'lo';
    this.clicks ??= {};
    if (!this.clicks[key]) {
      const sr = this.ctx.sampleRate, n = Math.round(sr * 0.04), b = this.ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
      const f = hi ? 2000 : 1200;
      for (let i = 0; i < n; i++) d[i] = Math.sin((2 * Math.PI * f * i) / sr) * Math.exp(-i / (sr * 0.006)) * 0.7;
      this.clicks[key] = b;
    }
    return this.clicks[key];
  }

  /** Play a buffer once at time t into `dest` (the output when not given). */
  playBuffer(buffer, t, gain = 1, dest = this.out) {
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    s.buffer = buffer; g.gain.value = gain;
    s.connect(g).connect(dest);
    s.start(t);
    s.onended = () => g.disconnect();
    return s;
  }
}
