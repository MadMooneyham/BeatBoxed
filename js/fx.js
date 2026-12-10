// SPDX-License-Identifier: GPL-3.0-only
// The effects in the engine, written in Faust (dsp/faust/), compiled to WebAssembly (js/wasm/fx.wasm) and run in an
// AudioWorklet (js/worklets/fx.js), all in 32-bit float: a Zita-Rev1 hall and room, a tape/ping-pong tempo delay, a
// Juno-style BBD chorus, a Dimension D style widener and a master glue. They keep the knobs (names, 0..127 ranges
// and switch positions) of the FM-1 firmware effects they replaced (X0X's ROOM, delay and master; FM-106's chorus,
// hall and Dimension), so the engine and the songs set them as before. GPL-3.0.
//
//   const fx = await FxHost.load(ctx)          // null where the browser can't (the engine's own effects stay)
//   const hall = fx.make('hall')               // an AudioWorkletNode, stereo in and out
//   fx.set(hall, 'decay', 70)                  // a knob by name (0..127, or a switch position)

export const FX = {
  chorus: { kind: 0, knobs: { mode: 0 } },
  hall: { kind: 1, knobs: { decay: 0, shimmer: 1 } },
  // X0X's fxbus knobs, by their place in its enum (dsp/x0x/fxbus.h)
  room: { kind: 2, knobs: { decay: 4, tone: 5, hpf: 6, level: 7 } },
  delay: { kind: 3, knobs: { time: 8, feedback: 9, tone: 10, level: 11, hpf: 12, type: 13, wear: 14, ping: 15, tape: 16, width: 17 } },
  glue: { kind: 4, knobs: { dist: 1, drive: 2, comp: 3 } },
  dimension: { kind: 5, knobs: { mode: 0, mix: 1, width: 2, color: 3 } },
};
// X0X's delay times: note divisions, in beats (fxbus.c fx_div_names)
export const DELAY_DIV = [1 / 8, 1 / 6, 1 / 4, 1 / 3, 3 / 8, 1 / 2, 2 / 3, 3 / 4, 1, 4 / 3, 3 / 2, 2, 3];

let compiled = null;

export class FxHost {
  static async load(ctx) {
    if (!ctx.audioWorklet || typeof WebAssembly === 'undefined') return null;
    try {
      compiled ??= WebAssembly.compileStreaming(fetch(new URL('./wasm/fx.wasm', import.meta.url)));
      const module = await compiled;
      await ctx.audioWorklet.addModule(new URL('./worklets/fx.js', import.meta.url));
      return new FxHost(ctx, module);
    } catch (err) {
      console.warn('The firmware effects are unavailable; the engine\'s own stand in.', err);
      compiled = null;
      return null;
    }
  }

  constructor(ctx, module) { this.ctx = ctx; this.module = module; this.nodes = []; this.syncs = 0; }

  make(name) {
    const n = new AudioWorkletNode(this.ctx, 'bbfx', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2],
      channelCount: 2, channelCountMode: 'explicit', processorOptions: { module: this.module, kind: FX[name].kind } });
    n.fxName = name;
    this.nodes.push(n);
    return n;
  }

  set(node, knob, value) {
    const i = FX[node.fxName].knobs[knob];
    if (i == null) throw new Error(`${node.fxName} has no knob ${knob}`);
    node.port.postMessage({ set: [i, Math.round(value)] });
  }

  bpm(node, bpm) { node.port.postMessage({ bpm }); }

  /** Every knob set so far has arrived (an offline render waits for this before it starts). */
  sync() {
    return Promise.all(this.nodes.map((n) => new Promise((res) => {
      const id = ++this.syncs, port = n.port;
      const on = (m) => { if (m.data.sync === id) { port.removeEventListener('message', on); res(); } };
      port.addEventListener('message', on); port.start();
      port.postMessage({ sync: id });
      setTimeout(res, 2000);                   // (a worklet that never started: give up on it, never hang)
    })));
  }
}
