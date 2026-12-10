// SPDX-License-Identifier: GPL-3.0-only
// The analogue synth in the engine: dsp/faust/voice.dsp (two antialiased morphing oscillators, a sub and noise, a
// transistor ladder, three envelopes, two LFOs and a mod slot) and dsp/faust/super.dsp (two stacks of seven detuned
// saws for the supersaw), built to js/wasm/synth.wasm and run in an AudioWorklet (js/worklets/synth.js). They play the
// lead, bass, reese, pluck and hoover. Their knobs keep Monohull's names and ranges (Mark Termini's monosynth for the
// FM-1, github.com/markterm/monohull, GPL-3.0, which played these voices before; its source stays in dsp/monohull/),
// so its factory patches below and the songs' settings on top still mean what they meant.
// 16 notes at once with { poly }, a stolen note fading over 5 ms; one gliding voice without it.
//
//   const host = await MonoHost.load(ctx)                   // null where the browser can't (the synth voices stand in)
//   const m = host.get(dest, 'lead', params, { poly, trimDb })   // made the first time for that place and key
//   m.note(t, 60, 0.8, 0.5)                                 // a note: start, velocity 0..1, length (seconds)

import { loadSynth, synthNode, syncAll } from './synth.js';

// Monohull's factory patches (its presets.h), the parameters each changes from the default
export const PRESET = {
  sawLead: { cutoff: 2000, resonance: 0.3, volume: 0.48 },
  fatBass: { osc2_shape: 0.333, osc2_level: 0.6, osc2_semi: -12, osc2_fine: 4, sub_level: 0.4, cutoff: 220, resonance: 0.45,
    drive: 0.45, fenv_amount: 3.5, fenv_decay: 0.25, fenv_sustain: 0.1, aenv_decay: 0.4, aenv_sustain: 0.7, aenv_release: 0.06,
    key_track: 0.3, bass_comp: 0.6, vintage: 0.4, volume: 0.47 },
  supersaw: { osc1_unison: 7, osc2_unison: 7, osc2_level: 0.7, osc2_semi: 12, detune: 0.42, unison_mix: 0.7, spread: 1, stereo: 1,
    cutoff: 2400, resonance: 0.15, drive: 0.15, fenv_amount: 1, fenv_attack: 0.6, fenv_decay: 1.5, fenv_sustain: 0.5,
    aenv_attack: 0.25, aenv_sustain: 1, aenv_release: 0.9, chorus: 4, chorus_mix: 0.6, volume: 0.45 },
  pwmChorus: { filter: 3, osc1_shape: 0.333, osc1_pw: 0.5, lfo1_rate: 0.6, lfo1_pwm: 0.7, sub_level: 0.45, cutoff: 1400,
    resonance: 0.45, drive: 0.3, fenv_amount: 2, fenv_decay: 0.6, fenv_sustain: 0.4, aenv_attack: 0.01, aenv_sustain: 0.85,
    aenv_release: 0.4, chorus: 1, chorus_mix: 0.8, volume: 0.46 },
};

export class MonoHost {
  static async load(ctx) {
    try {
      const module = await loadSynth(ctx);
      return module ? new MonoHost(ctx, module) : null;
    } catch (err) {
      console.warn('The analogue synth is unavailable; the synth voices stand in.', err);
      return null;
    }
  }

  constructor(ctx, module) { this.ctx = ctx; this.module = module; this.insts = new Map(); this.syncs = 0; }

  get(dest, key, params, opts = {}) {
    let m = this.insts.get(dest);
    if (!m) this.insts.set(dest, (m = new Map()));
    let s = m.get(key);
    if (!s) m.set(key, (s = new Mono(this, dest, params ?? {}, opts)));
    return s;
  }

  sync() { return syncAll(this, [...this.insts.values()].flatMap((m) => [...m.values()])); }

  drop(dests) {
    for (const d of dests) {
      for (const s of this.insts.get(d)?.values() ?? []) { s.node.port.postMessage({ end: true }); s.out.disconnect(); }
      this.insts.delete(d);
    }
  }
}

class Mono {
  constructor(host, dest, params, { poly = false, trimDb = 0 }) {
    const kind = (params.osc1_unison > 1 || params.osc2_unison > 1) ? 1 : 0;   // the supersaw has its own engine
    Object.assign(this, synthNode(host.ctx, host.module, dest, kind, params, poly, trimDb));
  }
  note(t, note, vel, dur) {
    this.node.port.postMessage([{ t, on: [note, Math.max(0.01, Math.min(1, vel))] }, { t: t + dur, off: note }]);
  }
}
