// SPDX-License-Identifier: GPL-3.0-only
// The Juno-106 in the engine: FM-106's sound engine by PatttF (a Juno-106 for the FM-1, after Ultramaster KR-106 by
// Kayrock Screenprinting; GPL-3.0), only the engine (dsp/wasm/juno.c -> js/wasm/juno.wasm: its six voices, filter,
// envelopes, LFO and chorus, none of the firmware around it), run in an AudioWorklet (js/worklets/juno.js) and played
// with MIDI-style events. One six-voice Juno per channel and patch.
//
//   const host = await JunoHost.load(ctx)        // null where the browser can't (the synth voices stand in)
//   const j = host.get(dest, PATCH.pad)           // A14 Flutes, made the first time
//   j.cc(t, 74, 60); j.note(t, 60, 100, 1.5)      // a knob (FM-106's MIDI CC numbers), a note (start, length in seconds)

// Its factory patches by index (fm106_presets.h). The pad is A14 Flutes: the patch the first BeatBoxed Juno, the
// whole firmware, really played (its program change 4 counts slot 0 as Init, so it loaded A14, not the A15 Moving
// Strings its notes named); David heard that one and liked it, so it stays.
export const PATCH = { pad: 3 };
// its knobs (fm-106's default MIDI CC map)
export const CC = { cutoff: 74, reso: 71, envmod: 76, attack: 73, decay: 75, sustain: 70, release: 72, level: 11, chorus: 93 };
const TRIM_DB = 9;                                 // (measured: a held chord, sustain full, meets the synth pad's level)

// The knobs in seconds, from the firmware's own tables (fm106_tables.h, the Juno-106's D7811G envelope at 236.2 Hz):
// the attack's ramp to full, and the release's fall by 60 dB (knob 0..65; past that, longer than any song wants).
const ATK_S = [0.004, 0.008, 0.017, 0.025, 0.034, 0.047, 0.055, 0.064, 0.068, 0.08, 0.089, 0.093, 0.102, 0.114, 0.123, 0.131, 0.135, 0.144, 0.157, 0.165, 0.169, 0.182, 0.191, 0.199, 0.207, 0.212, 0.224, 0.233, 0.237, 0.25, 0.258, 0.267, 0.271, 0.284, 0.288, 0.301, 0.305, 0.318, 0.322, 0.334, 0.339, 0.347, 0.36, 0.364, 0.377, 0.385, 0.394, 0.402, 0.406, 0.419, 0.423, 0.432, 0.44, 0.449, 0.457, 0.466, 0.478, 0.483, 0.495, 0.5, 0.508, 0.521, 0.529, 0.538, 0.542, 0.559, 0.572, 0.584, 0.601, 0.61, 0.627, 0.643, 0.665, 0.677, 0.694, 0.715, 0.741, 0.766, 0.783, 0.809, 0.838, 0.868, 0.893, 0.927, 0.965, 1.008, 1.054, 1.084, 1.105, 1.139, 1.16, 1.198, 1.219, 1.262, 1.287, 1.338, 1.363, 1.418, 1.448, 1.511, 1.545, 1.613, 1.655, 1.736, 1.782, 1.875, 1.93, 2.041, 2.104, 2.104, 2.168, 2.168, 2.24, 2.24, 2.316, 2.316, 2.392, 2.392, 2.481, 2.481, 2.57, 2.57, 2.671, 2.777, 2.891, 3.018, 3.154, 3.306];
const REL_S = [0.011, 0.017, 0.025, 0.035, 0.051, 0.062, 0.069, 0.078, 0.089, 0.102, 0.118, 0.141, 0.172, 0.219, 0.297, 0.453, 0.468, 0.484, 0.502, 0.52, 0.54, 0.561, 0.584, 0.609, 0.636, 0.666, 0.698, 0.734, 0.773, 0.817, 0.866, 0.921, 0.984, 1.055, 1.137, 1.233, 1.347, 1.483, 1.649, 1.857, 2.124, 2.481, 2.98, 3.729, 3.818, 3.913, 4.012, 4.116, 4.225, 4.341, 4.463, 4.592, 4.729, 4.874, 5.029, 5.193, 5.369, 5.557, 5.758, 5.975, 6.208, 6.46, 6.734, 7.031, 7.357, 7.713];
const nearest = (tab, s) => tab.reduce((best, v, i) => (Math.abs(Math.log(v / s)) < Math.abs(Math.log(tab[best] / s)) ? i : best), 0);
export const knob = {
  attack: (secs) => nearest(ATK_S, Math.max(0.004, secs)),
  // release by the time to fall 20 dB, what the ear follows (measured on the firmware: through its VCA the fall starts
  // quick, 20 dB in 0.22 of the envelope's own 60 dB time, from 0.14 s at knob 20 to 1.56 s at 64)
  release: (secs) => nearest(REL_S, Math.max(0.011, secs / 0.22)),
  // the cutoff: the measured voice card's curve (kV4Hz, via FM106_VCF_G1) is close to 6 Hz x 2^(knob / 9.1)
  cutoffShift: (fromHz, toHz) => 9.1 * Math.log2(toHz / fromHz),
};
let compiled = null;

export class JunoHost {
  static async load(ctx) {
    if (!ctx.audioWorklet || typeof WebAssembly === 'undefined') return null;
    try {
      compiled ??= WebAssembly.compileStreaming(fetch(new URL('./wasm/juno.wasm', import.meta.url)));
      const module = await compiled;
      await ctx.audioWorklet.addModule(new URL('./worklets/juno.js', import.meta.url));
      return new JunoHost(ctx, module);
    } catch (err) {
      console.warn('The Juno (FM-106) is unavailable; the synth voices stand in.', err);
      compiled = null;
      return null;
    }
  }

  constructor(ctx, module) { this.ctx = ctx; this.module = module; this.insts = new Map(); this.syncs = 0; }

  get(dest, patch) {
    let m = this.insts.get(dest);
    if (!m) this.insts.set(dest, (m = new Map()));
    let j = m.get(patch);
    if (!j) m.set(patch, (j = new Juno(this, dest, patch)));
    return j;
  }

  sync() {
    const all = [...this.insts.values()].flatMap((m) => [...m.values()]);
    return Promise.all(all.map((j) => new Promise((res) => {
      const id = ++this.syncs, port = j.node.port;
      const on = (msg) => { if (msg.data.sync === id) { port.removeEventListener('message', on); res(); } };
      port.addEventListener('message', on); port.start();
      port.postMessage({ sync: id });
      setTimeout(res, 2000);
    })));
  }

  drop(dests) {
    for (const d of dests) {
      for (const j of this.insts.get(d)?.values() ?? []) { j.node.port.postMessage({ end: true }); j.out.disconnect(); }
      this.insts.delete(d);
    }
  }
}

class Juno {
  constructor(host, dest, patch) {
    const ctx = host.ctx;
    this.node = new AudioWorkletNode(ctx, 'juno', { numberOfInputs: 0, outputChannelCount: [2], processorOptions: { module: host.module, patch } });
    this.out = ctx.createGain(); this.out.gain.value = 10 ** (TRIM_DB / 20);
    this.node.connect(this.out).connect(dest);
    this.knobs = {};
  }
  cc(t, num, v) {
    v = Math.max(0, Math.min(127, Math.round(v)));
    if (this.knobs[num] === v) return;
    this.knobs[num] = v;
    this.node.port.postMessage([{ t, midi: [0xB0, num, v] }]);
  }
  note(t, note, vel, dur) {
    this.node.port.postMessage([{ t, midi: [0x90, note, Math.max(1, Math.min(127, Math.round(vel)))] }, { t: t + dur, midi: [0x80, note, 0] }]);
  }
}
