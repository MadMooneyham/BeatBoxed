// SPDX-License-Identifier: GPL-3.0-only
// FM-106 (PatttF's Juno-106 firmware for the FM-1, after Ultramaster KR-106; GPL-3.0) in the audio thread: its own
// browser build, js/wasm/fm106.wasm, the whole firmware against a simulated FM-1, played over MIDI. One per node;
// processorOptions { module, patch (bank A: 0..64), cc: { number: value } (set once it has booted) }.
// Events, timed in seconds on the context's clock, played on their exact sample: { t, midi: [status, d1, d2] }.
// { sync: id } is answered once every event before it has arrived; { end: true } stops the node for good.

const BOOT_SECS = 2.4;                            // (the firmware's boot and splash, run silently before it plays,
const BOOT_STEP = 60;                             //  60 of its blocks each audio block, so the audio thread never stalls)

class JunoProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const { module, patch, cc } = options.processorOptions;
    try { this.init(module, patch, cc); } catch (err) { this.port.postMessage({ error: String(err && err.stack || err) }); throw err; }
  }

  init(module, patch, cc) {
    this.w = new WebAssembly.Instance(module, {}).exports;
    this.w._initialize?.();
    this.w.web_nor_erase();                        // its flash blank (0xFF), as FM-106's own page boots it: the
    this.w.web_boot();                             // factory patches and settings (a zeroed flash reads as saved ones)
    this.views();
    this.boot = Math.ceil(BOOT_SECS * sampleRate / 128);
    this.setup = () => {
      this.w.web_midi(0xB0, 20, 0);                // its reverb off: the song's channel has the room
      this.w.web_midi(0xC0, patch ?? 4, 0);
      for (let i = 0; i < 20; i++) this.w.web_render(128);   // (the patch settles)
      for (const [k, v] of Object.entries(cc ?? {})) this.w.web_midi(0xB0, +k, v);
    };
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

  views() {
    this.mem = this.w.memory.buffer;
    this.L = new Float32Array(this.mem, this.w.web_out_l(), 128);
    this.R = new Float32Array(this.mem, this.w.web_out_r(), 128);
  }

  process(_in, outputs) {
    if (!this.alive) return false;
    if (this.boot > 0) {                           // (still booting: silence; what arrives meanwhile plays when it's up)
      for (let i = Math.min(BOOT_STEP, this.boot); i > 0; i--) this.w.web_render(128);
      this.boot -= BOOT_STEP;
      if (this.boot <= 0) this.setup();
      return true;
    }
    const out = outputs[0], n = out[0].length, f0 = currentFrame;
    let done = 0;
    while (done < n) {
      while (this.q.length && this.q[0].f <= f0 + done) { const [s, a, b] = this.q.shift().midi; this.w.web_midi(s, a, b); }
      const next = this.q.length ? Math.min(n, this.q[0].f - f0) : n, k = Math.max(1, next - done);
      this.w.web_render(k);
      if (this.w.memory.buffer !== this.mem) this.views();
      out[0].set(this.L.subarray(0, k), done);
      if (out[1]) out[1].set(this.R.subarray(0, k), done);
      done += k;
    }
    return true;
  }
}
registerProcessor('juno', JunoProcessor);
