// SPDX-License-Identifier: GPL-3.0-only
// Monohull in the engine: Mark Termini's monosynth firmware for the FM-1 (github.com/markterm/monohull, GPL-3.0),
// its DSP unchanged in dsp/monohull/, built to js/wasm/mono.wasm and run in an AudioWorklet (js/worklets/mono.js).
// Its analogue-modelled oscillators, transistor ladder and envelopes play the lead, bass, reese, pluck and hoover,
// each starting from one of Monohull's own factory patches (dsp/monohull/presets.h) with the song's settings on top.
//
//   const host = await MonoHost.load(ctx)                   // null where the browser can't (the synth voices stand in)
//   const m = host.get(dest, 'lead', params, { poly, trimDb })   // made the first time for that place and key
//   m.note(t, 60, 0.8, 0.5)                                 // a note: start, velocity 0..1, length (seconds)

// Monohull's factory patches (presets.h), the parameters each changes from the default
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
// the effects stay off: the song's bus has its own
const NO_FX = { reverb_mix: 0, delay_mix: 0 };
let compiled = null;

export class MonoHost {
  static async load(ctx) {
    if (!ctx.audioWorklet || typeof WebAssembly === 'undefined') return null;
    try {
      compiled ??= WebAssembly.compileStreaming(fetch(new URL('./wasm/mono.wasm', import.meta.url)));
      const module = await compiled;
      await ctx.audioWorklet.addModule(new URL('./worklets/mono.js', import.meta.url));
      return new MonoHost(ctx, module);
    } catch (err) {
      console.warn('Monohull is unavailable; the synth voices stand in.', err);
      compiled = null;
      return null;
    }
  }

  constructor(ctx, module) { this.ctx = ctx; this.module = module; this.insts = new Map(); this.syncs = 0; }

  get(dest, key, params, opts = {}) {
    let m = this.insts.get(dest);
    if (!m) this.insts.set(dest, (m = new Map()));
    let s = m.get(key);
    if (!s) m.set(key, (s = new Mono(this, dest, { ...params, ...NO_FX }, opts)));
    return s;
  }

  sync() {
    const all = [...this.insts.values()].flatMap((m) => [...m.values()]);
    return Promise.all(all.map((s) => new Promise((res) => {
      const id = ++this.syncs, port = s.node.port;
      const on = (msg) => { if (msg.data.sync === id) { port.removeEventListener('message', on); res(); } };
      port.addEventListener('message', on); port.start();
      port.postMessage({ sync: id });
      setTimeout(res, 2000);
    })));
  }

  drop(dests) {
    for (const d of dests) {
      for (const s of this.insts.get(d)?.values() ?? []) { s.node.port.postMessage({ end: true }); s.out.disconnect(); }
      this.insts.delete(d);
    }
  }
}

class Mono {
  constructor(host, dest, params, { poly = false, trimDb = 0 }) {
    const ctx = host.ctx;
    this.node = new AudioWorkletNode(ctx, 'mono', { numberOfInputs: 0, outputChannelCount: [2],
      processorOptions: { module: host.module, params: Object.entries(params), poly } });
    this.out = ctx.createGain(); this.out.gain.value = 10 ** (trimDb / 20);
    this.node.connect(this.out).connect(dest);
  }
  note(t, note, vel, dur) {
    this.node.port.postMessage([{ t, on: [note, Math.max(0.01, Math.min(1, vel))] }, { t: t + dur, off: note }]);
  }
}
