// SPDX-License-Identifier: GPL-3.0-only
// The Juno-106 pad in the engine: dsp/faust/juno.dsp (an antialiased saw DCO, the Juno's high-pass, a transistor
// ladder, the ADSR with the Juno's own envelope times and its chorus I), built to js/wasm/synth.wasm and run in an
// AudioWorklet (js/worklets/synth.js), 16 notes at once, a stolen note fading over 5 ms. Its knobs, their 0..127
// ranges and the patch are those of FM-106's sound engine by PatttF (a Juno-106 for the FM-1, after Ultramaster KR-106
// by Kayrock Screenprinting; GPL-3.0), which played the pad before; its source stays in dsp/fm106/.
//
//   const host = await JunoHost.load(ctx)        // null where the browser can't (the synth voices stand in)
//   const j = host.get(dest, PATCH.pad)           // A14 Flutes, made the first time
//   j.cc(t, 74, 60); j.note(t, 60, 100, 1.5)      // a knob (FM-106's MIDI CC numbers), a note (start, length in seconds)

import { loadSynth, synthNode, syncAll } from './synth.js';

// FM-106's factory patches by index (fm106_presets.h). The pad is A14 Flutes: the patch the first BeatBoxed Juno, the
// whole firmware, really played (its program change 4 counts slot 0 as Init, so it loaded A14, not the A15 Moving
// Strings its notes named); David heard that one and liked it, so it stays. dsp/faust/juno.dsp's defaults are A14.
export const PATCH = { pad: 3 };
// its knobs (FM-106's default MIDI CC map)
export const CC = { cutoff: 74, reso: 71, envmod: 76, attack: 73, decay: 75, sustain: 70, release: 72, level: 11, chorus: 93 };
const NAME = { 74: 'cutoff', 71: 'reso', 76: 'envmod', 73: 'attack', 75: 'decay', 70: 'sustain', 72: 'release', 11: 'level' };
const TRIM_DB = -3.9;                              // (measured: a held chord, sustain full, meets FM-106's level)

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
export class JunoHost {
  static async load(ctx) {
    try {
      const module = await loadSynth(ctx);
      return module ? new JunoHost(ctx, module) : null;
    } catch (err) {
      console.warn('The Juno pad is unavailable; the synth voices stand in.', err);
      return null;
    }
  }

  constructor(ctx, module) { this.ctx = ctx; this.module = module; this.insts = new Map(); this.syncs = 0; }

  get(dest, patch) {
    let m = this.insts.get(dest);
    if (!m) this.insts.set(dest, (m = new Map()));
    let j = m.get(patch);
    if (!j) m.set(patch, (j = new Juno(this, dest)));
    return j;
  }

  sync() { return syncAll(this, [...this.insts.values()].flatMap((m) => [...m.values()])); }

  drop(dests) {
    for (const d of dests) {
      for (const j of this.insts.get(d)?.values() ?? []) { j.node.port.postMessage({ end: true }); j.out.disconnect(); }
      this.insts.delete(d);
    }
  }
}

class Juno {
  constructor(host, dest) {
    Object.assign(this, synthNode(host.ctx, host.module, dest, 2, {}, true, TRIM_DB));
    this.knobs = {};
  }
  cc(t, num, v) {
    v = Math.max(0, Math.min(127, Math.round(v)));
    if (this.knobs[num] === v) return;
    this.knobs[num] = v;
    // the chorus button: off, I, II (as FM-106 reads CC 93)
    const set = num === CC.chorus ? ['chorus', v < 1 ? 0 : v < 64 ? 1 : 2] : NAME[num] ? [NAME[num], v] : null;
    if (set) this.node.port.postMessage([{ t, set }]);
  }
  // (a Juno has no velocity: the note plays at the level knob, as on the real one)
  note(t, note, vel, dur) {
    this.node.port.postMessage([{ t, on: [note, 1] }, { t: t + dur, off: note }]);
  }
}
