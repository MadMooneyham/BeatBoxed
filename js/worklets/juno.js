// SPDX-License-Identifier: GPL-3.0-only
// The Juno-106 in the audio thread: FM-106's sound engine (PatttF's Juno-106 for the FM-1, after Ultramaster KR-106;
// GPL-3.0), only the engine, js/wasm/juno.wasm (dsp/wasm/juno.c): no firmware, no boot, nothing running but the
// voices. One per node; processorOptions { module, patch (a factory patch, fm106_presets.h), cc: { number: value } }.
// Events, timed in seconds on the context's clock, played on their exact sample: { t, midi: [status, d1, d2] }
// (note on 0x90, note off 0x80, a knob 0xB0 by FM-106's CC numbers). { sync: id } is answered once every event
// before it has arrived; { end: true } stops the node for good.

// FM-106's CC numbers (its default map, firmware/src/fm106.c CC_ENTRIES) -> the engine's parameters (fm106_param_set)
const PARAM = { 74: 10, 71: 11, 76: 12, 77: 13, 78: 14, 73: 16, 75: 17, 70: 18, 72: 19, 11: 15, 1: 5, 79: 6, 9: 7, 13: 8, 80: 3, 81: 4 };

class JunoProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const { module, patch, cc } = options.processorOptions;
    try { this.init(module, patch, cc); } catch (err) { this.port.postMessage({ error: String(err && err.stack || err) }); throw err; }
  }

  init(module, patch, cc) {
    this.w = new WebAssembly.Instance(module, {}).exports;
    this.w.juno_init();
    this.w.juno_preset(patch ?? 3);                // (its reverb off: the song's channel has the room)
    for (const [k, v] of Object.entries(cc ?? {})) this.midi(0xB0, +k, v);
    this.views();
    this.q = [];
    this.alive = true;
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

  midi(s, a, b) {
    const kind = s & 0xF0;
    if (kind === 0x90 && b > 0) this.w.juno_on(a, b);
    else if (kind === 0x80 || kind === 0x90) this.w.juno_off(a);
    else if (kind === 0xB0 && a in PARAM) this.w.juno_param(PARAM[a], b);
    else if (kind === 0xC0) this.w.juno_preset(a);
  }

  views() {
    this.mem = this.w.memory.buffer;
    this.L = new Float32Array(this.mem, this.w.juno_out_l(), 128);
    this.R = new Float32Array(this.mem, this.w.juno_out_r(), 128);
  }

  process(_in, outputs) {
    if (!this.alive) return false;
    const out = outputs[0], n = out[0].length, f0 = currentFrame;
    let done = 0;
    while (done < n) {
      while (this.q.length && this.q[0].f <= f0 + done) this.midi(...this.q.shift().midi);
      const next = this.q.length ? Math.min(n, this.q[0].f - f0) : n, k = Math.max(1, next - done);
      this.w.juno_render(k);
      if (this.w.memory.buffer !== this.mem) this.views();
      out[0].set(this.L.subarray(0, k), done);
      if (out[1]) out[1].set(this.R.subarray(0, k), done);
      done += k;
    }
    return true;
  }
}
registerProcessor('juno', JunoProcessor);
