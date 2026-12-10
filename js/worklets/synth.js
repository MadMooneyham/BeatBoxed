// SPDX-License-Identifier: GPL-3.0-only
// BeatBoxed's synths in the audio thread: js/wasm/synth.wasm (dsp/faust/voice.dsp, super.dsp, juno.dsp through
// dsp/wasm/synth.c), one channel per node, up to 16 notes at once (20 voices: room for a stolen note's fade).
// processorOptions { module, kind (0 the analogue voice, 1 the supersaw, 2 the Juno pad), params: [[name, value],
// ...], poly }. Events, in seconds on the context's clock, on their exact sample: { t, on: [note, vel 0..1] },
// { t, off: note }, { t, set: [name, value] }. { sync: id } is answered once every event before it has arrived;
// { end: true } stops the node for good.

class SynthProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const { module, kind, params, poly } = options.processorOptions;
    this.w = new WebAssembly.Instance(module, {}).exports;
    this.w._initialize?.();
    this.w.synth_init(kind ?? 0, sampleRate);
    this.index = new Map();
    for (const [name, value] of params ?? []) this.set(name, value);
    this.w.synth_start(poly ? 1 : 0);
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

  set(name, value) {
    let i = this.index.get(name);
    if (i === undefined) {                          // (names are ASCII; an AudioWorklet has no TextEncoder)
      const b = new Uint8Array(this.w.memory.buffer, this.w.synth_name(), 64);
      b.fill(0); for (let k = 0; k < name.length && k < 63; k++) b[k] = name.charCodeAt(k);
      this.index.set(name, (i = this.w.synth_find()));
    }
    if (i >= 0) this.w.synth_set(i, value);
  }

  views() {
    this.mem = this.w.memory.buffer;
    this.L = new Float32Array(this.mem, this.w.synth_out_l(), 128);
    this.R = new Float32Array(this.mem, this.w.synth_out_r(), 128);
  }

  play(ev) {
    if (ev.on) this.w.synth_on(ev.on[0], ev.on[1]);
    else if (ev.off !== undefined) this.w.synth_off(ev.off);
    else if (ev.set) this.set(ev.set[0], ev.set[1]);
  }

  process(_in, outputs) {
    if (!this.alive) return false;
    const out = outputs[0], n = out[0].length, f0 = currentFrame;
    let done = 0;
    while (done < n) {
      while (this.q.length && this.q[0].f <= f0 + done) this.play(this.q.shift());
      const next = this.q.length ? Math.min(n, this.q[0].f - f0) : n, k = Math.max(1, next - done);
      this.w.synth_render(k);
      if (this.w.memory.buffer !== this.mem) this.views();
      out[0].set(this.L.subarray(0, k), done);
      if (out[1]) out[1].set(this.R.subarray(0, k), done);
      done += k;
    }
    return true;
  }
}
registerProcessor('bbsynth', SynthProcessor);
