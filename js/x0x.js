// SPDX-License-Identifier: GPL-3.0-only
// The X0X instruments in the engine: Charles Vestal's TB-303, TR-808 and TR-909 (dsp/x0x, GPL-3.0), compiled to
// WebAssembly (js/wasm/x0x.wasm) and run in an AudioWorklet (js/worklets/x0x.js). One instrument per place it
// plays into (a layer's channel): a drum layer's whole kit is one 808 or 909, so its hats choke each other.
//
//   const host = await X0XHost.load(ctx)         // null where the browser can't (the synth voices stand in)
//   const inst = host.get(dest, 'tr909')          // made the first time, connected to dest
//   inst.knob(t, track, 'Decay', 0.7)             // a knob by its X0X name, 0..1 (or a switch position)
//   inst.post([{ t, op: 'trig', track, vel }])    // see js/worklets/x0x.js for the events
//   await host.sync()                             // every event posted so far has arrived (offline renders)

const KIND = { tb303: 0, tr808: 1, tr909: 2 };
// the tracks, in the order of the X0X engines' enums
export const TRACKS = {
  tr808: ['bd', 'sd', 'lt', 'mt', 'ht', 'rs', 'cp', 'cb', 'cy', 'oh', 'ch'],
  tr909: ['bd', 'sd', 'lt', 'mt', 'ht', 'rs', 'cp', 'ch', 'oh', 'cr', 'rd'],
  tb303: [''],
};

const SLOTS = new WeakMap();
let slots = 0;
const slotId = (s) => (typeof s === 'object' ? (SLOTS.get(s) ?? (SLOTS.set(s, ++slots), slots)) : String(s));
const TRIM_DB ={ tb303: 8, tr808: 14, tr909: 2 };
let compiled = null;                            // (the module, compiled once for every engine)
const cstr = (mem, p) => { const b = new Uint8Array(mem.buffer, p); let s = ''; for (let i = 0; b[i]; i++) s += String.fromCharCode(b[i]); return s; };

export class X0XHost {
  static async load(ctx) {
    if (!ctx.audioWorklet || typeof WebAssembly === 'undefined') return null;
    try {
      compiled ??= (async () => {
        const module = await WebAssembly.compileStreaming(fetch(new URL('./wasm/x0x.wasm', import.meta.url)));
        // the knob tables, read once from a throwaway instance of each kind
        const knobs = {};
        for (const [name, kind] of Object.entries(KIND)) {
          const w = (await WebAssembly.instantiate(module, {})).exports;
          w.x0x_init(kind);
          knobs[name] = TRACKS[name].map((_, track) => {
            const m = {};
            for (let i = 0, n = w.x0x_nparams(track); i < n; i++) m[cstr(w.memory, w.x0x_param_name(track, i))] = { i, max: w.x0x_param_max(track, i), def: w.x0x_param_def(track, i) };
            return m;
          });
        }
        return { module, knobs };
      })();
      const c = await compiled;
      await ctx.audioWorklet.addModule(new URL('./worklets/x0x.js', import.meta.url));
      return new X0XHost(ctx, c);
    } catch (err) {
      console.warn('X0X instruments unavailable; the synth voices stand in.', err);
      compiled = null;
      return null;
    }
  }

  constructor(ctx, { module, knobs }) {
    this.ctx = ctx; this.module = module; this.knobs = knobs;
    this.insts = new Map();                      // dest -> { tb303, tr808, tr909 }
    this.syncs = 0;
  }

  /** slot: tells apart instruments of a kind on one channel (a lead's 303 and the 303 doubling it an octave down:
   *  each its own monophonic box); any value, compared by identity (the voice's opts object, say). */
  get(dest, name, slot = null) {
    let byKind = this.insts.get(dest);
    if (!byKind) this.insts.set(dest, (byKind = {}));
    const key = slot === null ? name : `${name}#${slotId(slot)}`;
    return (byKind[key] ??= new X0XInst(this, dest, name));
  }

  /** Resolves once every instrument has received everything posted so far. */
  sync() {
    const all = [...this.insts.values()].flatMap((k) => Object.values(k));
    return Promise.all(all.map((inst) => new Promise((res) => {
      const id = ++this.syncs, port = inst.node.port;
      const on = (m) => { if (m.data.sync === id) { port.removeEventListener('message', on); res(); } };
      port.addEventListener('message', on); port.start();
      port.postMessage({ sync: id });
      setTimeout(res, 2000);                   // (an instrument whose worklet never started: give up on it, never hang)
    })));
  }

  /** The instruments playing into these places stop for good (a song over, its channels given back). */
  drop(dests) {
    for (const d of dests) {
      const byKind = this.insts.get(d);
      if (!byKind) continue;
      for (const inst of Object.values(byKind)) { inst.node.port.postMessage({ end: true }); inst.node.disconnect(); inst.trim.disconnect(); }
      this.insts.delete(d);
    }
  }
}

class X0XInst {
  constructor(host, dest, name) {
    this.host = host; this.name = name; this.knobs = host.knobs[name];
    this.node = new AudioWorkletNode(host.ctx, 'x0x', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2],
      processorOptions: { module: host.module, kind: KIND[name] } });
    // (each machine's level into BeatBoxed's mix: the 808's kick at its loudest knob is still 20 dB under the synth
    // kick the songs were mixed with)
    this.trim = host.ctx.createGain();
    this.trim.gain.value = 10 ** ((TRIM_DB[name] ?? 0) / 20);
    this.node.connect(this.trim).connect(dest);
    this.pots = new Map();                       // (what each knob was last set to: only changes are sent)
    this.queue = [];
    this.gateUntil = -1;                         // (the 303: when its gate closes, for slides)
    if (name !== 'tb303') this.node.port.postMessage([{ op: 'settle' }]);
  }

  /** A knob, by its X0X name: v 0..1 for a pot, or a switch's position (an integer). Unknown names are ignored. */
  knob(t, track, name, v) {
    const k = this.knobs[track]?.[name];
    if (!k || v == null) return;
    const value = k.max === 127 ? Math.round(Math.min(1, Math.max(0, v)) * 127) : Math.min(k.max, Math.max(0, Math.round(v)));
    const key = track * 64 + k.i;
    if (this.pots.get(key) === value) return;
    this.pots.set(key, value);
    this.queue.push({ t, op: 'set', track, param: k.i, value });
  }

  post(events = []) {
    this.queue.push(...events);
    if (this.queue.length) { this.node.port.postMessage(this.queue); this.queue = []; }
  }
}
