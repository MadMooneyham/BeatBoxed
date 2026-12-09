// SPDX-License-Identifier: GPL-3.0-only
// An X0X instrument (js/wasm/x0x.wasm, built from dsp/: Charles Vestal's 303, 808 and 909) running in the audio
// thread. One per node; processorOptions { module: the compiled WebAssembly.Module, kind: 0 303, 1 808, 2 909 }.
// The engine posts batches of timed events (seconds on the context's clock), played on the exact sample:
//   { t, op: 'set', track, param, value }   a knob (0..127; track ignored on the 303)
//   { t, op: 'on', note, accent, slide, cancel }   the 303 plays a note (cancel: drop the queued note-off at that
//                                            time: a slide keeps the gate open)
//   { t, op: 'off' }                         the 303's gate closes
//   { t, op: 'trig', track, vel }            a drum (vel 0..1, 1 an accent)
//   { op: 'settle' }                         the kit's pans to where they are going, at once
// { sync: id } is answered with { sync: id } once every event before it has arrived (an offline render waits for
// it before it starts); { end: true } stops the node for good.

class X0XProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const { module, kind } = options.processorOptions;
    this.w = new WebAssembly.Instance(module, {}).exports;
    this.w.x0x_init(kind);
    this.q = [];
    this.alive = true;
    this.views();
    this.port.onmessage = (m) => {
      const d = m.data;
      if (d.sync) { this.port.postMessage({ sync: d.sync }); return; }
      if (d.end) { this.alive = false; return; }
      for (const ev of d) {
        if (ev.op === 'settle') { this.w.x0x_pan_settle(); continue; }
        ev.f = Math.round(ev.t * sampleRate);
        let i = this.q.length;
        while (i > 0 && this.q[i - 1].f > ev.f) i--;   // (sorted by frame; equal frames keep their order)
        this.q.splice(i, 0, ev);
      }
    };
  }

  views() {
    this.mem = this.w.memory.buffer;
    this.L = new Float32Array(this.mem, this.w.x0x_out_l(), 128);
    this.R = new Float32Array(this.mem, this.w.x0x_out_r(), 128);
  }

  apply(ev) {
    const w = this.w;
    switch (ev.op) {
      case 'set': w.x0x_set(ev.track ?? 0, ev.param, ev.value); break;
      case 'trig': w.x0x_trigger(ev.track, ev.vel); break;
      case 'off': w.x0x_note_off(); break;
      case 'on':
        if (ev.cancel != null) {
          const cf = Math.round(ev.cancel * sampleRate);
          this.q = this.q.filter((x) => !(x.op === 'off' && Math.abs(x.f - cf) <= 1));
        }
        w.x0x_note_on(ev.note, ev.accent ? 1 : 0, ev.slide ? 1 : 0);
        break;
    }
  }

  process(_inputs, outputs) {
    if (!this.alive) return false;
    const out = outputs[0], L = out[0], R = out[1] ?? out[0], start = currentFrame, N = L.length;
    let pos = 0;
    while (pos < N) {
      while (this.q.length && this.q[0].f <= start + pos) this.apply(this.q.shift());
      const next = this.q.length ? Math.min(N, Math.max(pos + 1, this.q[0].f - start)) : N, n = next - pos;
      this.w.x0x_render(n);
      if (this.w.memory.buffer !== this.mem) this.views();
      L.set(this.L.subarray(0, n), pos);
      if (R !== L) R.set(this.R.subarray(0, n), pos);
      pos = next;
    }
    return true;
  }
}

registerProcessor('x0x', X0XProcessor);
