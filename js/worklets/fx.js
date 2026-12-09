// SPDX-License-Identifier: GPL-3.0-only
// An effect from js/wasm/fx.wasm (built from dsp/: X0X's room, delay and master, FM-106's Juno chorus, hall and
// Dimension) running in the audio thread. One per node, stereo in and out; processorOptions { module, kind } (see
// dsp/wasm/fx.c for the kinds and their knobs). Messages: { set: [param, value] }, { bpm }, { end: true }.

class FxProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const { module, kind } = options.processorOptions;
    this.w = new WebAssembly.Instance(module, {}).exports;
    this.w.fx_init(kind);
    this.alive = true;
    this.views();
    this.port.onmessage = (m) => {
      const d = m.data;
      if (d.end) { this.alive = false; return; }
      if (d.set) this.w.fx_set(d.set[0], d.set[1]);
      if (d.bpm) this.w.fx_bpm(d.bpm);
    };
  }

  views() {
    const b = (this.mem = this.w.memory.buffer);
    this.IL = new Float32Array(b, this.w.fx_in_l(), 128); this.IR = new Float32Array(b, this.w.fx_in_r(), 128);
    this.OL = new Float32Array(b, this.w.fx_out_l(), 128); this.OR = new Float32Array(b, this.w.fx_out_r(), 128);
  }

  process(inputs, outputs) {
    if (!this.alive) return false;
    if (this.w.memory.buffer !== this.mem) this.views();
    const inp = inputs[0], out = outputs[0], n = out[0].length;
    const l = inp[0], r = inp[1] ?? inp[0];
    if (l) { this.IL.set(l); this.IR.set(r); } else { this.IL.fill(0); this.IR.fill(0); }
    this.w.fx_process(n);
    out[0].set(this.OL.subarray(0, n));
    if (out[1]) out[1].set(this.OR.subarray(0, n));
    return true;
  }
}
registerProcessor('bbfx', FxProcessor);
