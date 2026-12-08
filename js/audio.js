// The Web Audio side: one context, a master chain (reverb, tape-ish delay, glue compressor) and the
// instruments, every one of them synthesized from oscillators and noise. No samples anywhere.

import { mtof } from './theory.js';

export class Engine {
  constructor() {
    // 48 kHz whatever the device runs at (some run 192 kHz): a quarter of the work for the reverb.
    const ctx = (this.ctx = new AudioContext({ latencyHint: 'interactive', sampleRate: 48000 }));
    this.out = ctx.createGain();
    this.out.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.2;
    this.out.connect(comp).connect(ctx.destination);
    // what the music is doing, for the picture (the eclipse's rays follow the spectrum)
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256; this.analyser.smoothingTimeConstant = 0.7;
    comp.connect(this.analyser);
    this.spectrum = new Uint8Array(this.analyser.frequencyBinCount);

    // The backing music goes through `music`: fullness itself, as sound. Low fullness is darker, drier and
    // narrower in space; high fullness opens the filter and the room. The player's notes skip it (always clear).
    this.music = ctx.createGain();
    this.fullTone = ctx.createBiquadFilter();
    this.fullTone.type = 'lowpass'; this.fullTone.Q.value = 0.6; this.fullTone.frequency.value = 2000;
    this.music.connect(this.fullTone).connect(this.out);
    this.musicRev = ctx.createGain(); this.musicRev.gain.value = 0.5;

    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulse(3.2, 2.6);
    this.revIn = ctx.createGain();
    this.musicRev.connect(this.revIn);
    const revOut = ctx.createGain(); revOut.gain.value = 0.9;
    this.revIn.connect(this.reverb).connect(revOut).connect(this.out);

    this.delay = ctx.createDelay(2);
    this.delay.delayTime.value = 0.43;
    this.dlyIn = ctx.createGain();
    const fb = (this.delayFb = ctx.createGain()); fb.gain.value = 0.38;
    const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 3200;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 250;
    this.dlyIn.connect(hp).connect(this.delay).connect(tone).connect(fb).connect(this.delay);
    const dlyOut = ctx.createGain(); dlyOut.gain.value = 0.6;
    tone.connect(dlyOut).connect(this.out);
    tone.connect(this.revIn);

    this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  impulse(seconds, decay) {
    const { ctx } = this, n = Math.floor(ctx.sampleRate * seconds);
    const b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay);
    }
    return b;
  }

  setDelay(beats, bpm, feedback = 0.38) {
    this.delay.delayTime.value = Math.min(1.9, (beats * 60) / bpm);
    this.delayFb.gain.value = feedback;
  }

  /** The audio-clock time being heard at performance time `perfMs` (output latency taken off). */
  heardAt(perfMs) {
    const ctx = this.ctx, ts = ctx.getOutputTimestamp?.();
    if (ts && ts.performanceTime > 0 && ts.contextTime > 0) return ts.contextTime + (perfMs - ts.performanceTime) / 1000;
    return ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) + (perfMs - performance.now()) / 1000;
  }

  /** Fullness 0..1 as sound: the music's brightness and room. Called every frame (smoothed). */
  setFullness(f) {
    const now = this.ctx.currentTime;
    this.fullTone.frequency.setTargetAtTime(600 * Math.pow(30, f), now, 0.25);    // 600 Hz .. 18 kHz
    this.musicRev.gain.setTargetAtTime(0.35 + 0.9 * f, now, 0.4);
  }

  /** A mixer channel: a gain into the master, with reverb and delay sends. `direct` skips the fullness tone. */
  bus({ gain = 1, reverb = 0.2, delay = 0, pan = 0, direct = false } = {}) {
    const { ctx } = this;
    const input = ctx.createGain();
    const fader = ctx.createGain(); fader.gain.value = gain;
    const p = ctx.createStereoPanner(); p.pan.value = pan;
    input.connect(fader).connect(p).connect(direct ? this.out : this.music);
    if (reverb) { const s = ctx.createGain(); s.gain.value = reverb; p.connect(s).connect(direct ? this.revIn : this.musicRev); }
    if (delay) { const s = ctx.createGain(); s.gain.value = delay; p.connect(s).connect(this.dlyIn); }
    return { input, fader };
  }

  noise(t, dur) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuf; s.loop = true;
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
    return s;
  }

  /** Play instrument `inst` (a name in INST) on `dest` at time t. */
  play(inst, dest, t, note, dur, vel = 1, opts = {}) {
    const f = INST[inst];
    if (!f) throw new Error(`Unknown instrument "${inst}"`);
    f(this, dest, t, note, dur, vel, opts);
  }
}

// ---------------------------------------------------------------- building blocks ---
function env(g, t, { a = 0.005, d = 0.1, s = 0.7, r = 0.2, peak = 1 }, dur) {
  const p = g.gain;
  p.setValueAtTime(0.0001, t);
  p.linearRampToValueAtTime(peak, t + a);
  p.setTargetAtTime(peak * s, t + a, d / 3);
  const end = t + Math.max(dur, a);
  p.setTargetAtTime(0.0001, end, r / 4);
  return end + r * 1.5;
}

function osc(ctx, type, freq, t, stop, detune = 0) {
  const o = ctx.createOscillator();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = detune;
  o.start(t); o.stop(stop);
  return o;
}

function lp(ctx, freq, q = 0.7, type = 'lowpass') {
  const f = ctx.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  return f;
}

let pulseWaves = null;
function pulseWave(ctx, duty) {
  pulseWaves ??= new Map();
  if (!pulseWaves.has(duty)) {
    const n = 64, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
    pulseWaves.set(duty, ctx.createPeriodicWave(re, im));
  }
  return pulseWaves.get(duty);
}

// ---------------------------------------------------------------- the instruments ---
// Each: (engine, dest, time, midiNote, durationSeconds, velocity 0..1, opts)
export const INST = {
  kick(e, dest, t, _n, _d, vel, o) {
    const { ctx } = e, g = ctx.createGain();
    const o1 = osc(ctx, 'sine', o.start ?? 150, t, t + 0.6);
    o1.frequency.exponentialRampToValueAtTime(o.end ?? 46, t + (o.drop ?? 0.11));
    g.gain.setValueAtTime(vel, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (o.decay ?? 0.45));
    o1.connect(g).connect(dest);
    const c = ctx.createGain(), n = e.noise(t, 0.02), f = lp(ctx, 3000, 0.5, 'highpass');
    c.gain.setValueAtTime(vel * (o.click ?? 0.25), t); c.gain.exponentialRampToValueAtTime(0.001, t + 0.015);
    n.connect(f).connect(c).connect(dest);
  },
  snare(e, dest, t, _n, _d, vel, o) {
    const { ctx } = e;
    const n = e.noise(t, 0.3), f = lp(ctx, o.freq ?? 1900, 0.8, 'bandpass'), g = ctx.createGain();
    g.gain.setValueAtTime(vel * 0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + (o.decay ?? 0.2));
    n.connect(f).connect(g).connect(dest);
    const b = osc(ctx, 'triangle', 190, t, t + 0.2), bg = ctx.createGain();
    b.frequency.exponentialRampToValueAtTime(140, t + 0.08);
    bg.gain.setValueAtTime(vel * 0.6, t); bg.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    b.connect(bg).connect(dest);
  },
  clap(e, dest, t, _n, _d, vel) {
    const { ctx } = e, n = e.noise(t, 0.3), f = lp(ctx, 1300, 1.2, 'bandpass'), g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    for (let i = 0; i < 3; i++) {
      g.gain.setValueAtTime(vel, t + i * 0.011);
      g.gain.exponentialRampToValueAtTime(0.05, t + i * 0.011 + 0.009);
    }
    g.gain.setValueAtTime(vel * 0.7, t + 0.034);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    n.connect(f).connect(g).connect(dest);
  },
  hat(e, dest, t, _n, _d, vel, o) {
    const { ctx } = e, open = o.open, n = e.noise(t, 0.4);
    const f = lp(ctx, o.freq ?? 7500, 0.6, 'highpass'), g = ctx.createGain();
    g.gain.setValueAtTime(vel * 0.45, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (open ? 0.28 : 0.045));
    n.connect(f).connect(g).connect(dest);
  },
  shaker(e, dest, t, _n, _d, vel) {
    const { ctx } = e, n = e.noise(t, 0.15), f = lp(ctx, 5200, 1.5, 'bandpass'), g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.4, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    n.connect(f).connect(g).connect(dest);
  },
  tick(e, dest, t, _n, _d, vel) {
    const { ctx } = e, o1 = osc(ctx, 'square', 1650, t, t + 0.05), g = ctx.createGain(), f = lp(ctx, 2500, 4, 'bandpass');
    g.gain.setValueAtTime(vel * 0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    o1.connect(f).connect(g).connect(dest);
  },
  click(e, dest, t, n, _d, vel) {          // the calibration metronome
    const { ctx } = e, o1 = osc(ctx, 'sine', mtof(n || 84), t, t + 0.1), g = ctx.createGain();
    g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    o1.connect(g).connect(dest);
  },

  // A sustained pad: detuned saws (or softer waves) through a slow low-pass.
  pad(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), f = lp(ctx, o.cutoff ?? 1400, o.q ?? 0.5);
    const end = env(g, t, { a: o.a ?? 0.4, d: 0.5, s: 0.85, r: o.r ?? 1.2, peak: vel * 0.22 }, dur);
    const wave = o.wave ?? 'sawtooth', det = o.detune ?? 9;
    for (const dt of [-det, 0, det]) osc(ctx, wave, mtof(n), t, end, dt).connect(f);
    if (o.sweep) { f.frequency.setValueAtTime((o.cutoff ?? 1400) * 0.6, t); f.frequency.linearRampToValueAtTime((o.cutoff ?? 1400) * 1.3, t + dur); }
    f.connect(g).connect(dest);
  },
  // Bass: a saw or square with a filter blip, plus a sine sub.
  bass(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), f = lp(ctx, o.cutoff ?? 500, o.q ?? 4);
    const end = env(g, t, { a: 0.004, d: 0.15, s: o.sustain ?? 0.6, r: 0.08, peak: vel * 0.35 }, dur);
    f.frequency.setValueAtTime((o.cutoff ?? 500) * (o.blip ?? 4), t);
    f.frequency.setTargetAtTime(o.cutoff ?? 500, t, 0.06);
    osc(ctx, o.wave ?? 'sawtooth', mtof(n), t, end).connect(f);
    f.connect(g).connect(dest);
    const s = ctx.createGain();
    env(s, t, { a: 0.004, d: 0.2, s: 0.8, r: 0.08, peak: vel * (o.sub ?? 0.35) }, dur);
    osc(ctx, 'sine', mtof(n), t, end).connect(s).connect(dest);
  },
  // A soft sine sub for ambient tracks.
  sub(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain();
    const end = env(g, t, { a: o.a ?? 0.25, d: 0.5, s: 0.9, r: 0.8, peak: vel * 0.45 }, dur);
    osc(ctx, 'sine', mtof(n), t, end).connect(g).connect(dest);
    const h = ctx.createGain();
    env(h, t, { a: 0.3, d: 0.5, s: 0.8, r: 0.8, peak: vel * 0.08 }, dur);
    osc(ctx, 'triangle', mtof(n + 12), t, end).connect(h).connect(dest);
  },
  pluck(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), f = lp(ctx, o.cutoff ?? 900, o.q ?? 3);
    const end = env(g, t, { a: 0.003, d: o.decay ?? 0.18, s: 0.0, r: 0.1, peak: vel * 0.25 }, Math.min(dur, 0.3));
    f.frequency.setValueAtTime((o.cutoff ?? 900) * 5, t);
    f.frequency.setTargetAtTime(o.cutoff ?? 900, t, 0.05);
    osc(ctx, o.wave ?? 'sawtooth', mtof(n), t, end, -6).connect(f);
    osc(ctx, o.wave ?? 'sawtooth', mtof(n), t, end, 6).connect(f);
    f.connect(g).connect(dest);
  },
  // A two-operator FM bell.
  bell(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, fr = mtof(n), car = osc(ctx, 'sine', fr, t, t + (o.decay ?? 2.2) + 0.2);
    const mod = osc(ctx, 'sine', fr * (o.ratio ?? 3.5), t, t + (o.decay ?? 2.2) + 0.2);
    const mi = ctx.createGain();
    mi.gain.setValueAtTime(fr * (o.index ?? 2.2), t);
    mi.gain.exponentialRampToValueAtTime(fr * 0.05, t + (o.decay ?? 2.2) * 0.6);
    mod.connect(mi).connect(car.frequency);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.22, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0005, t + (o.decay ?? 2.2));
    car.connect(g).connect(dest);
  },
  // The player's lead voices.
  lead(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), f = lp(ctx, o.cutoff ?? 2600, o.q ?? 1.5);
    const end = env(g, t, { a: o.a ?? 0.008, d: 0.25, s: 0.65, r: o.r ?? 0.25, peak: vel * 0.2 }, dur);
    f.frequency.setValueAtTime((o.cutoff ?? 2600) * 2, t);
    f.frequency.setTargetAtTime(o.cutoff ?? 2600, t, 0.12);
    const vib = osc(ctx, 'sine', 5.5, t, end), vg = ctx.createGain();
    vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(o.vibrato ?? 12, t + 0.45);
    vib.connect(vg);
    for (const [w, dt] of o.voices ?? [['sawtooth', -7], ['sawtooth', 7], ['square', 0]]) {
      const v = osc(ctx, w, mtof(n), t, end, dt); vg.connect(v.detune); v.connect(f);
    }
    f.connect(g).connect(dest);
  },
  // Soft, breathy flute-ish lead for slow tracks: sine + triangle and a puff of filtered noise.
  flute(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain();
    const end = env(g, t, { a: o.a ?? 0.05, d: 0.3, s: 0.75, r: o.r ?? 0.6, peak: vel * 0.25 }, dur);
    const vib = osc(ctx, 'sine', 4.8, t, end), vg = ctx.createGain();
    vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(10, t + 0.6); vib.connect(vg);
    for (const [w, lvl] of [['sine', 1], ['triangle', 0.35]]) {
      const v = osc(ctx, w, mtof(n), t, end), vgain = ctx.createGain(); vgain.gain.value = lvl;
      vg.connect(v.detune); v.connect(vgain).connect(g);
    }
    const ns = e.noise(t, dur + 0.5), nf = lp(ctx, mtof(n) * 2, 6, 'bandpass'), ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(vel * 0.12, t + 0.03);
    ng.gain.setTargetAtTime(vel * 0.02, t + 0.05, 0.1); ng.gain.setTargetAtTime(0.0001, t + dur, 0.1);
    ns.connect(nf).connect(ng).connect(dest);
    g.connect(dest);
  },
  // Chiptune voices: a pulse with a chosen duty, and a triangle.
  chip(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain();
    const end = env(g, t, { a: 0.002, d: 0.08, s: o.sustain ?? 0.6, r: 0.03, peak: vel * 0.15 }, dur);
    const v = ctx.createOscillator();
    if ((o.wave ?? 'pulse') === 'pulse') v.setPeriodicWave(pulseWave(ctx, o.duty ?? 0.25)); else v.type = o.wave;
    v.frequency.setValueAtTime(mtof(n), t); v.start(t); v.stop(end);
    v.connect(g).connect(dest);
  },
  // Trance's supersaw: seven saws spread in pitch and across the stereo field, through a bright low-pass.
  supersaw(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), f = lp(ctx, o.cutoff ?? 3500, o.q ?? 0.7);
    const end = env(g, t, { a: o.a ?? 0.01, d: 0.3, s: 0.75, r: o.r ?? 0.35, peak: vel * 0.12 }, dur);
    const spread = o.detune ?? 22;
    for (let i = 0; i < 7; i++) {
      const dt = (i - 3) * (spread / 3), p = ctx.createStereoPanner(), v = osc(ctx, 'sawtooth', mtof(n), t, end, dt);
      p.pan.value = (i - 3) / 3 * 0.7;
      v.connect(p).connect(f);
    }
    f.connect(g).connect(dest);
  },
  // Drum & bass's reese: two saws detuned against each other, through a low-pass that breathes.
  reese(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), f = lp(ctx, o.cutoff ?? 600, o.q ?? 2);
    const end = env(g, t, { a: 0.01, d: 0.2, s: 0.85, r: 0.12, peak: vel * 0.3 }, dur);
    const wob = osc(ctx, 'sine', o.rate ?? 0.6, t, end), wg = ctx.createGain();
    wg.gain.value = (o.cutoff ?? 600) * 0.6; wob.connect(wg).connect(f.frequency);
    for (const dt of [-(o.detune ?? 14), o.detune ?? 14]) osc(ctx, 'sawtooth', mtof(n), t, end, dt).connect(f);
    f.connect(g).connect(dest);
    const s = ctx.createGain();
    env(s, t, { a: 0.01, d: 0.2, s: 0.9, r: 0.12, peak: vel * 0.3 }, dur);
    osc(ctx, 'sine', mtof(n), t, end).connect(s).connect(dest);
  },
  // An electric piano: a soft FM tine (ratio 1, low index) with a bell-ish attack, a little tremolo.
  keys(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, fr = mtof(n), end = t + Math.max(dur, 0.2) + (o.r ?? 0.8);
    const car = osc(ctx, 'sine', fr, t, end), mod = osc(ctx, 'sine', fr * (o.ratio ?? 1), t, end), mi = ctx.createGain();
    mi.gain.setValueAtTime(fr * (o.index ?? 1.4), t);
    mi.gain.exponentialRampToValueAtTime(fr * 0.15, t + 0.4);
    mod.connect(mi).connect(car.frequency);
    const tine = osc(ctx, 'sine', fr * 4, t, t + 0.3), tg = ctx.createGain();
    tg.gain.setValueAtTime(vel * 0.05, t); tg.gain.exponentialRampToValueAtTime(0.0005, t + 0.25);
    tine.connect(tg).connect(dest);
    const g = ctx.createGain(), trem = osc(ctx, 'sine', o.trem ?? 4.5, t, end), tr = ctx.createGain();
    tr.gain.value = vel * 0.03; trem.connect(tr).connect(g.gain);
    env(g, t, { a: 0.005, d: 0.6, s: 0.55, r: o.r ?? 0.8, peak: vel * 0.2 }, Math.max(dur, 0.2));
    car.connect(g).connect(dest);
  },
  // Vinyl crackle: a few clicks and a hiss, a short burst per hit (a drums voice, scattered by its pattern).
  crackle(e, dest, t, _n, _d, vel) {
    const { ctx } = e;
    for (let i = 0; i < 3; i++) {
      const at = t + Math.random() * 0.2, s = e.noise(at, 0.01), f = lp(ctx, 2500 + Math.random() * 3000, 2, 'bandpass'), g = ctx.createGain();
      g.gain.setValueAtTime(vel * (0.2 + Math.random() * 0.4), at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.006);
      s.connect(f).connect(g).connect(dest);
    }
    const h = e.noise(t, 0.5), hf = lp(ctx, 6000, 0.5, 'highpass'), hg = ctx.createGain();
    hg.gain.setValueAtTime(vel * 0.02, t); hg.gain.linearRampToValueAtTime(0.0001, t + 0.5);
    h.connect(hf).connect(hg).connect(dest);
  },
  // Chip drums: stepped noise (a kick pitched down fast, or a snare), as old sound chips made them.
  chipnoise(e, dest, t, _n, _d, vel, o) {
    const { ctx } = e, kind = o.kind ?? 'snare';
    if (kind === 'kick') {
      const v = ctx.createOscillator(); v.setPeriodicWave(pulseWave(ctx, 0.5));
      v.frequency.setValueAtTime(180, t); v.frequency.exponentialRampToValueAtTime(40, t + 0.09);
      const g = ctx.createGain(); g.gain.setValueAtTime(vel * 0.25, t); g.gain.setValueAtTime(0.0001, t + 0.12);
      v.start(t); v.stop(t + 0.13); v.connect(g).connect(dest);
      return;
    }
    const s = e.noise(t, 0.3), f = lp(ctx, kind === 'hat' ? 9000 : 3000, 0.7, kind === 'hat' ? 'highpass' : 'lowpass'), g = ctx.createGain();
    const len = kind === 'hat' ? 0.04 : 0.16;
    g.gain.setValueAtTime(vel * (kind === 'hat' ? 0.18 : 0.3), t);
    for (let i = 1; i <= 4; i++) g.gain.setValueAtTime(vel * (kind === 'hat' ? 0.18 : 0.3) * (1 - i / 5), t + (len * i) / 5);
    g.gain.setValueAtTime(0.0001, t + len);
    s.connect(f).connect(g).connect(dest);
  },
  // The turn-note riser: band-passed noise whose filter is moved by the knob (opts.ctl returns the filter).
  // The turn notes' sounds, moved by the hand (game.js sweep): opts.kind picks one, opts.ctl gets its nodes
  // { f: the filter, g: the level, o: an oscillator whose pitch sweeps too (or none), lo/hi: the filter's range,
  // olo/ohi: the pitch's }. noise: band-passed noise; zap: a resonant saw; swell: a chord of fifths opening up;
  // tone: a sine climbing, with vibrato.
  riser(e, dest, t, _n, dur, vel, o) {
    const { ctx } = e, kind = o.kind ?? 'noise', g = ctx.createGain(), end = t + dur + 0.6;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel * 0.5, t + 0.05);
    g.gain.setTargetAtTime(0.0001, t + dur, 0.25);
    g.connect(dest);
    if (kind === 'zap') {
      const f = lp(ctx, 300, 9), v = osc(ctx, 'sawtooth', 110, t, end);
      v.connect(f).connect(g);
      o.ctl?.({ f, g, o: v, lo: 300, hi: 6000, olo: 55, ohi: 440 });
    } else if (kind === 'swell') {
      const f = lp(ctx, 300, 0.8);
      for (const [r, dt] of [[1, -7], [1.5, 6], [2, 0], [3, -4]]) osc(ctx, 'sawtooth', 220 * r, t, end, dt).connect(f);
      f.connect(g);
      o.ctl?.({ f, g, o: null, lo: 300, hi: 5000 });
    } else if (kind === 'tone') {
      const f = lp(ctx, 2000, 0.5), v = osc(ctx, 'sine', 220, t, end), vib = osc(ctx, 'sine', 7, t, end), vg = ctx.createGain();
      vg.gain.value = 18; vib.connect(vg).connect(v.detune);
      const h = osc(ctx, 'triangle', 440, t, end), hg = ctx.createGain(); hg.gain.value = 0.3;
      v.connect(f); h.connect(hg).connect(f); f.connect(g);
      o.ctl?.({ f, g, o: v, lo: 1500, hi: 8000, olo: 220, ohi: 1760 });
    } else {
      const ns = e.noise(t, dur + 0.6), f = lp(ctx, 400, 5, 'bandpass');
      ns.connect(f).connect(g);
      o.ctl?.({ f, g, o: null, lo: 400, hi: 7200 });
    }
  },
};
