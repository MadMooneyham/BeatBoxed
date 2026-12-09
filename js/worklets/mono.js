// SPDX-License-Identifier: GPL-3.0-only
// Monohull (Mark Termini's monosynth firmware for the FM-1; GPL-3.0) in the audio thread: js/wasm/mono.wasm, eight
// copies of its one-voice synth (dsp/wasm/mono.c). processorOptions { module, params: [[name, value], ...], poly }.
// poly: each note gets a copy of its own (a chord, overlapping plucks); else every note goes to the one copy, as on
// the unit: its note stack, legato and glide decide. Events, in seconds on the context's clock, on their exact
// sample: { t, on: [note, vel 0..1] } or { t, off: note }. { sync: id } is answered once every event before it has
// arrived; { end: true } stops the node for good.

const VOICES = 8;

class MonoProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const { module, params, poly } = options.processorOptions;
    this.w = new WebAssembly.Instance(module, {}).exports;
    this.w.mono_init(sampleRate);
    for (const [name, value] of params) {           // (names are ASCII; an AudioWorklet has no TextEncoder)
      const b = new Uint8Array(this.w.memory.buffer, this.w.mono_name(), 64);
      b.fill(0); for (let i = 0; i < name.length && i < 63; i++) b[i] = name.charCodeAt(i);
      const i = this.w.mono_find();
      if (i >= 0) this.w.mono_set(i, value);
    }
    this.poly = !!poly;
    this.held = new Array(VOICES).fill(-1);       // the note each copy plays (poly)
    this.since = new Array(VOICES).fill(0);       // when it started (the oldest is stolen when all are busy)
    this.q = [];
    this.alive = true;
    this.views();
    this.port.onmessage = (m) => {
      const d = m.data;
      if (d.sync) { this.port.postMessage({ sync: d.sync }); return; }
      if (d.end) { this.alive = false; return; }
      for (const ev of d) {
        ev.f = Math.round(ev.t * sampleRate);
        let i = this.q.length;
        while (i > 0 && this.q[i - 1].f > ev.f) i--;
        this.q.splice(i, 0, ev);
      }
    };
  }

  views() {
    this.mem = this.w.memory.buffer;
    this.L = new Float32Array(this.mem, this.w.mono_out_l(), 128);
    this.R = new Float32Array(this.mem, this.w.mono_out_r(), 128);
  }

  play(ev, frame) {
    const w = this.w;
    if (!this.poly) { if (ev.on) w.mono_on(0, ev.on[0], ev.on[1]); else w.mono_off(0, ev.off); return; }
    if (ev.on) {
      const [note, vel] = ev.on;
      let v = this.held.indexOf(note);                                   // (the same note again: the same copy)
      if (v < 0) for (let i = 0; i < VOICES; i++) if (this.held[i] < 0 && !w.mono_active(i)) { v = i; break; }
      if (v < 0) for (let i = 0; i < VOICES; i++) if (this.held[i] < 0) { v = i; break; }   // (a releasing one)
      if (v < 0) v = this.since.indexOf(Math.min(...this.since));         // (all held: the oldest)
      if (this.held[v] >= 0 && this.held[v] !== note) w.mono_off(v, this.held[v]);
      this.held[v] = note; this.since[v] = frame;
      w.mono_on(v, note, vel);
    } else {
      const v = this.held.indexOf(ev.off);
      if (v >= 0) { w.mono_off(v, ev.off); this.held[v] = -1; }
    }
  }

  process(_in, outputs) {
    if (!this.alive) return false;
    const out = outputs[0], n = out[0].length, f0 = currentFrame;
    let done = 0;
    while (done < n) {
      while (this.q.length && this.q[0].f <= f0 + done) this.play(this.q.shift(), f0 + done);
      const next = this.q.length ? Math.min(n, this.q[0].f - f0) : n, k = Math.max(1, next - done);
      this.w.mono_render(k);
      if (this.w.memory.buffer !== this.mem) this.views();
      out[0].set(this.L.subarray(0, k), done);
      if (out[1]) out[1].set(this.R.subarray(0, k), done);
      done += k;
    }
    return true;
  }
}
registerProcessor('mono', MonoProcessor);
