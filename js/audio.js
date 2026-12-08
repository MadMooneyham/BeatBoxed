// The Web Audio side: one context, a master chain and the instruments, every one of them synthesized from
// oscillators and noise. No samples anywhere. Not limited by the FM-1's hardware, the voices spend what a
// browser can: stereo unison, drive, a real room, chorus, a mastering chain, sidechain pumping.
//
// The signal path:
//   layers -> buses (fader, pan; sends to the room, the delay, the chorus; a ducker on the dance tracks)
//          -> music (fullness's own filter and room send) --+
//   the player's notes (direct buses) ----------------------+-> out -> EQ -> glue compressor -> warmth -> limiter

import { mtof } from './theory.js';

export class Engine {
  /** ctx: an AudioContext to use (an OfflineAudioContext for render tests); else a 48 kHz one of its own. */
  constructor(ctx) {
    // 48 kHz whatever the device runs at (some run 192 kHz): a quarter of the work for the room.
    ctx = this.ctx = ctx ?? new AudioContext({ latencyHint: 'interactive', sampleRate: 48000 });
    this.out = ctx.createGain();
    this.out.gain.value = 0.42;                     // (headroom: the glue and the limiter only kiss the peaks)

    // mastering: a little weight and air, glue, warmth (soft saturation), then a limiter so nothing clips
    const low = ctx.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 90; low.gain.value = 2;
    const mudCut = ctx.createBiquadFilter(); mudCut.type = 'peaking'; mudCut.frequency.value = 320; mudCut.Q.value = 0.8; mudCut.gain.value = -2;
    const air = ctx.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 9000; air.gain.value = 2.5;
    const glue = ctx.createDynamicsCompressor();
    glue.threshold.value = -18; glue.knee.value = 8; glue.ratio.value = 2.5; glue.attack.value = 0.02; glue.release.value = 0.25;
    const warm = ctx.createWaveShaper(); warm.curve = softClip(1.6); warm.oversample = '2x';
    const trim = ctx.createGain(); trim.gain.value = 0.9;
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -2; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = 0.002; limit.release.value = 0.12;
    this.out.connect(low).connect(mudCut).connect(air).connect(glue).connect(warm).connect(trim).connect(limit).connect(ctx.destination);
    this.master = limit;
    // what the music is doing, for the picture (the eclipse's rays follow the spectrum)
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256; this.analyser.smoothingTimeConstant = 0.7;
    limit.connect(this.analyser);
    this.spectrum = new Uint8Array(this.analyser.frequencyBinCount);

    // The backing music goes through `music`: fullness itself, as sound. Low fullness is darker, drier and
    // narrower in space; high fullness opens the filter and the room. The player's notes skip it (always clear).
    this.music = ctx.createGain();
    this.fullTone = ctx.createBiquadFilter();
    this.fullTone.type = 'lowpass'; this.fullTone.Q.value = 0.6; this.fullTone.frequency.value = 2000;
    this.music.connect(this.fullTone).connect(this.out);
    this.musicRev = ctx.createGain(); this.musicRev.gain.value = 0.5;

    // the room: a stereo hall, pre-delay and early reflections, a tail that darkens as it fades
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.hall(3.4);
    this.revIn = ctx.createGain();
    this.musicRev.connect(this.revIn);
    const revHp = ctx.createBiquadFilter(); revHp.type = 'highpass'; revHp.frequency.value = 180;   // (no boom in the room)
    const revOut = ctx.createGain(); revOut.gain.value = 0.8;
    this.revIn.connect(revHp).connect(this.reverb).connect(revOut).connect(this.out);

    // a tape-ish delay: darker and dirtier each repeat
    this.delay = ctx.createDelay(2);
    this.delay.delayTime.value = 0.43;
    this.dlyIn = ctx.createGain();
    const fb = (this.delayFb = ctx.createGain()); fb.gain.value = 0.38;
    const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 3200;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 250;
    const wear = ctx.createWaveShaper(); wear.curve = softClip(1.3);
    this.dlyIn.connect(hp).connect(this.delay).connect(tone).connect(wear).connect(fb).connect(this.delay);
    const dlyOut = ctx.createGain(); dlyOut.gain.value = 0.55;
    const dlyPan = ctx.createStereoPanner(); dlyPan.pan.value = 0;
    tone.connect(dlyOut).connect(dlyPan).connect(this.out);
    tone.connect(this.revIn);

    // a stereo chorus: two short delays swaying out of step, one each side
    this.chIn = ctx.createGain();
    const merge = ctx.createChannelMerger(2), chOut = ctx.createGain(); chOut.gain.value = 0.8;
    [[0.012, 0.31, 0], [0.017, 0.43, 1]].forEach(([base, rate, side]) => {
      const d = ctx.createDelay(0.05), lfo = ctx.createOscillator(), depth = ctx.createGain();
      d.delayTime.value = base; lfo.frequency.value = rate; depth.gain.value = 0.0035;
      lfo.connect(depth).connect(d.delayTime); lfo.start();
      this.chIn.connect(d).connect(merge, 0, side);
    });
    merge.connect(chOut).connect(this.music);

    this.duckers = [];                               // buses that duck under the kick (duckAt)

    this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.hats = { closed: this.metalHat(0.09), open: this.metalHat(0.5) };
  }

  /** A stereo hall impulse: a short pre-delay, a few early reflections (each side its own), then a dense tail
   *  whose highs die faster than its lows (a one-pole low-pass closing as it goes). */
  hall(seconds) {
    const { ctx } = this, sr = ctx.sampleRate, n = Math.floor(sr * seconds), pre = Math.floor(sr * 0.018);
    const b = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let k = 0; k < 7; k++) {                  // early reflections in the first 90 ms
        const at = pre + Math.floor(sr * (0.007 + Math.random() * 0.08));
        d[at] += (Math.random() < 0.5 ? -1 : 1) * (0.55 - k * 0.06);
      }
      let y = 0;
      for (let i = pre; i < n; i++) {
        const t = (i - pre) / (n - pre), a = 0.85 * Math.pow(1 - t, 2.2) + 0.06;   // brightness, closing
        y += a * ((Math.random() * 2 - 1) - y);
        d[i] += y * Math.pow(1 - t, 2.4) * Math.min(1, (i - pre) / (sr * 0.03)) * 0.9;
      }
    }
    return b;
  }

  /** An 808-style metallic hat, rendered once: six square waves at inharmonic pitches, band-limited high. */
  metalHat(seconds) {
    const { ctx } = this, sr = ctx.sampleRate, n = Math.floor(sr * seconds), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
    const fr = [205.3, 304.4, 369.6, 522.7, 540, 800].map((f) => f * 1.95);
    let hp1 = 0, lpY = 0, prev = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      let s = 0;
      for (const f of fr) s += ((t * f) % 1) < 0.5 ? 1 : -1;
      s /= fr.length;
      const hi = s - prev; prev = s;                 // a differentiator: the highs only
      hp1 = 0.6 * hp1 + hi;
      lpY += 0.55 * (hp1 - lpY);
      const envv = Math.exp(-t / (seconds * 0.28)) * Math.min(1, t / 0.0008);
      d[i] = lpY * envv * 1.6;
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

  /** A mixer channel: a gain into the master, with sends to the room, the delay and the chorus. `direct` skips
   *  the fullness tone (the player's notes); `duck` dips it under each kick (duckAt). */
  bus({ gain = 1, reverb = 0.2, delay = 0, chorus = 0, pan = 0, direct = false, duck = 0 } = {}) {
    const { ctx } = this;
    const input = ctx.createGain();
    const fader = ctx.createGain(); fader.gain.value = gain;
    const ducker = ctx.createGain();
    const p = ctx.createStereoPanner(); p.pan.value = pan;
    input.connect(fader).connect(ducker).connect(p).connect(direct ? this.out : this.music);
    if (reverb) { const s = ctx.createGain(); s.gain.value = reverb; p.connect(s).connect(direct ? this.revIn : this.musicRev); }
    if (delay) { const s = ctx.createGain(); s.gain.value = delay; p.connect(s).connect(this.dlyIn); }
    if (chorus) { const s = ctx.createGain(); s.gain.value = chorus; p.connect(s).connect(this.chIn); }
    if (duck) this.duckers.push({ g: ducker.gain, depth: duck });
    return { input, fader };
  }

  /** The sidechain pump: every ducking bus dips at a kick and swells back over most of a beat. */
  duckAt(t, spb) {
    for (const d of this.duckers) {
      d.g.cancelScheduledValues(t);
      d.g.setValueAtTime(1, t);
      d.g.linearRampToValueAtTime(1 - d.depth, t + 0.012);
      d.g.setTargetAtTime(1, t + 0.03, spb * 0.22);
    }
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

/** A soft-clipping curve (tanh), `drive` > 1 pushes harder: warmth, not distortion, at the gains used here. */
function softClip(drive) {
  const n = 2048, c = new Float32Array(n), norm = Math.tanh(drive);
  for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(x * drive) / norm; }
  return c;
}
const DRIVE = new Map();
function driver(ctx, amount) {                      // a waveshaper for a voice's own grit (curves shared)
  const key = Math.round(amount * 10);
  if (!DRIVE.has(key)) DRIVE.set(key, softClip(1 + amount * 3));
  const w = ctx.createWaveShaper(); w.curve = DRIVE.get(key);
  return w;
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
  // A layered kick: a sine sub falling in pitch, a short body a fifth up, a click, all through a little drive.
  kick(e, dest, t, _n, _d, vel, o) {
    const { ctx } = e, drv = driver(ctx, o.drive ?? 0.5), out = ctx.createGain();
    out.gain.value = 0.9; drv.connect(out).connect(dest);
    const dec = o.decay ?? 0.45, start = o.start ?? 150, endF = o.end ?? 46;
    const sub = osc(ctx, 'sine', start, t, t + dec + 0.1), sg = ctx.createGain();
    sub.frequency.exponentialRampToValueAtTime(endF, t + (o.drop ?? 0.11));
    sg.gain.setValueAtTime(vel, t); sg.gain.setTargetAtTime(0.0001, t + dec * 0.35, dec * 0.3);
    sub.connect(sg).connect(drv);
    const body = osc(ctx, 'triangle', start * 1.5, t, t + 0.12), bg = ctx.createGain();
    body.frequency.exponentialRampToValueAtTime(endF * 1.5, t + 0.05);
    bg.gain.setValueAtTime(vel * 0.35, t); bg.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    body.connect(bg).connect(drv);
    const n = e.noise(t, 0.02), cf = lp(ctx, 4500, 0.7, 'bandpass'), cg = ctx.createGain();
    cg.gain.setValueAtTime(vel * (o.click ?? 0.25) * 1.4, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.012);
    n.connect(cf).connect(cg).connect(drv);
  },
  // A snare: two tuned shells falling a little, a bright noise rattle with its own decay, a crack on top.
  snare(e, dest, t, _n, _d, vel, o) {
    const { ctx } = e, dec = o.decay ?? 0.2, out = ctx.createGain();
    out.gain.value = 0.85; out.connect(dest);
    for (const [fq, lvl] of [[185, 0.55], [330, 0.3]]) {
      const s = osc(ctx, 'triangle', fq, t, t + 0.2), g = ctx.createGain();
      s.frequency.exponentialRampToValueAtTime(fq * 0.8, t + 0.06);
      g.gain.setValueAtTime(vel * lvl, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      s.connect(g).connect(out);
    }
    const n = e.noise(t, dec + 0.1), hp = lp(ctx, 1200, 0.7, 'highpass'), bp = lp(ctx, o.freq ?? 4200, 0.6, 'peaking'), ng = ctx.createGain();
    bp.gain.value = 6;
    ng.gain.setValueAtTime(vel * 0.75, t); ng.gain.setTargetAtTime(0.0001, t + 0.01, dec * 0.35);
    n.connect(hp).connect(bp).connect(ng).connect(out);
    const c = e.noise(t, 0.01), cf = lp(ctx, 7000, 0.5, 'highpass'), cg = ctx.createGain();
    cg.gain.setValueAtTime(vel * 0.5, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.008);
    c.connect(cf).connect(cg).connect(out);
  },
  clap(e, dest, t, _n, _d, vel) {
    const { ctx } = e, n = e.noise(t, 0.4), f = lp(ctx, 1300, 1.2, 'bandpass'), g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    for (let i = 0; i < 3; i++) {
      g.gain.setValueAtTime(vel, t + i * 0.011);
      g.gain.exponentialRampToValueAtTime(0.05, t + i * 0.011 + 0.009);
    }
    g.gain.setValueAtTime(vel * 0.7, t + 0.034);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    n.connect(f).connect(g).connect(dest);
  },
  // Hats: the metallic hat rendered once (Engine.metalHat); `freq` tunes it, `open` lets it ring.
  hat(e, dest, t, _n, _d, vel, o) {
    const { ctx } = e, s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = o.open ? e.hats.open : e.hats.closed;
    s.playbackRate.value = (o.freq ?? 7500) / 7500;
    g.gain.value = vel * 0.55;
    s.connect(g).connect(dest);
    s.start(t);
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

  // A sustained pad: five voices spread in pitch and across the stereo field, through a low-pass that drifts
  // slowly on its own (so a held chord breathes).
  pad(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), cut = o.cutoff ?? 1400, f = lp(ctx, cut, o.q ?? 0.5);
    const end = env(g, t, { a: o.a ?? 0.4, d: 0.5, s: 0.85, r: o.r ?? 1.2, peak: vel * 0.16 }, dur);
    const wave = o.wave ?? 'sawtooth', det = o.detune ?? 9;
    [-1, -0.5, 0, 0.5, 1].forEach((k) => {
      const v = osc(ctx, wave, mtof(n), t, end, k * det * 1.2), p = ctx.createStereoPanner();
      p.pan.value = k * 0.6;
      v.connect(p).connect(f);
    });
    const drift = osc(ctx, 'sine', 0.13 + Math.random() * 0.1, t, end), dg = ctx.createGain();
    dg.gain.value = cut * 0.25; drift.connect(dg).connect(f.frequency);
    if (o.sweep) { f.frequency.setValueAtTime(cut * 0.6, t); f.frequency.linearRampToValueAtTime(cut * 1.3, t + dur); }
    f.connect(g).connect(dest);
  },
  // Bass: a saw (or square) with a filter blip and a little drive, a sine sub under it.
  bass(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), cut = o.cutoff ?? 500, f = lp(ctx, cut, o.q ?? 4), drv = driver(ctx, o.drive ?? 0.6);
    const end = env(g, t, { a: 0.004, d: 0.15, s: o.sustain ?? 0.6, r: 0.08, peak: vel * 0.3 }, dur);
    f.frequency.setValueAtTime(cut * (o.blip ?? 4), t);
    f.frequency.setTargetAtTime(cut, t, 0.06);
    osc(ctx, o.wave ?? 'sawtooth', mtof(n), t, end).connect(f);
    osc(ctx, o.wave ?? 'sawtooth', mtof(n), t, end, 7).connect(f);
    f.connect(drv).connect(g).connect(dest);
    const s = ctx.createGain();
    env(s, t, { a: 0.004, d: 0.2, s: 0.85, r: 0.08, peak: vel * (o.sub ?? 0.35) }, dur);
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
  // A pluck: two detuned voices, one each side, a fast filter snap, a breath of noise on the attack.
  pluck(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), cut = o.cutoff ?? 900, f = lp(ctx, cut, o.q ?? 3);
    const end = env(g, t, { a: 0.003, d: o.decay ?? 0.18, s: 0.0, r: 0.12, peak: vel * 0.22 }, Math.min(dur, 0.35));
    f.frequency.setValueAtTime(cut * 6, t);
    f.frequency.setTargetAtTime(cut, t, 0.045);
    [[-7, -0.5], [7, 0.5]].forEach(([dt, pan]) => {
      const v = osc(ctx, o.wave ?? 'sawtooth', mtof(n), t, end, dt), p = ctx.createStereoPanner();
      p.pan.value = pan; v.connect(p).connect(f);
    });
    const nz = e.noise(t, 0.02), nf = lp(ctx, mtof(n) * 4, 2, 'bandpass'), ng = ctx.createGain();
    ng.gain.setValueAtTime(vel * 0.06, t); ng.gain.exponentialRampToValueAtTime(0.0005, t + 0.015);
    nz.connect(nf).connect(ng).connect(dest);
    f.connect(g).connect(dest);
  },
  // A two-operator FM bell, a slightly detuned twin on the other side for width.
  bell(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, fr = mtof(n), dec = o.decay ?? 2.2;
    [[0, -0.35], [4, 0.35]].forEach(([dt, pan], i) => {
      const car = osc(ctx, 'sine', fr, t, t + dec + 0.2, dt), mod = osc(ctx, 'sine', fr * (o.ratio ?? 3.5), t, t + dec + 0.2, dt);
      const mi = ctx.createGain();
      mi.gain.setValueAtTime(fr * (o.index ?? 2.2), t);
      mi.gain.exponentialRampToValueAtTime(fr * 0.05, t + dec * 0.6);
      mod.connect(mi).connect(car.frequency);
      const g = ctx.createGain(), p = ctx.createStereoPanner();
      p.pan.value = pan;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vel * (i ? 0.1 : 0.16), t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0005, t + dec);
      car.connect(g).connect(p).connect(dest);
    });
  },
  // The player's lead: its voices spread across the stereo field, a filter that opens on each note and settles,
  // vibrato that comes in late, a touch of drive.
  lead(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), cut = o.cutoff ?? 2600, f = lp(ctx, cut, o.q ?? 1.5), drv = driver(ctx, 0.4);
    const end = env(g, t, { a: o.a ?? 0.008, d: 0.25, s: 0.65, r: o.r ?? 0.25, peak: vel * 0.17 }, dur);
    f.frequency.setValueAtTime(cut * 2.2, t);
    f.frequency.setTargetAtTime(cut, t, 0.12);
    const vib = osc(ctx, 'sine', 5.5, t, end), vg = ctx.createGain();
    vg.gain.setValueAtTime(0, t); vg.gain.setValueAtTime(0, t + 0.15); vg.gain.linearRampToValueAtTime(o.vibrato ?? 12, t + 0.5);
    vib.connect(vg);
    const voices = o.voices ?? [['sawtooth', -7], ['sawtooth', 7], ['square', 0]];
    voices.forEach(([w, dt], i) => {
      const v = osc(ctx, w, mtof(n), t, end, dt), p = ctx.createStereoPanner();
      p.pan.value = voices.length > 1 ? (i / (voices.length - 1) - 0.5) * 0.8 : 0;
      vg.connect(v.detune); v.connect(p).connect(f);
    });
    f.connect(drv).connect(g).connect(dest);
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
    const end = env(g, t, { a: 0.002, d: 0.08, s: o.sustain ?? 0.6, r: 0.03, peak: vel * 0.6 }, dur);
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
  // An electric piano: an FM tine (ratio 1) whose brightness follows how hard it's played, a high "bark"
  // partial on the attack, a gentle drive, and stereo tremolo (left and right out of step).
  keys(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, fr = mtof(n), end = t + Math.max(dur, 0.2) + (o.r ?? 0.8);
    const car = osc(ctx, 'sine', fr, t, end), mod = osc(ctx, 'sine', fr * (o.ratio ?? 1), t, end), mi = ctx.createGain();
    mi.gain.setValueAtTime(fr * (o.index ?? 1.4) * (0.6 + 0.6 * vel), t);
    mi.gain.exponentialRampToValueAtTime(fr * 0.12, t + 0.5);
    mod.connect(mi).connect(car.frequency);
    const bark = osc(ctx, 'sine', fr * 14, t, t + 0.12), bi = ctx.createGain();   // the tine's metallic bite
    bi.gain.setValueAtTime(fr * 0.8 * vel, t); bi.gain.exponentialRampToValueAtTime(fr * 0.01, t + 0.08);
    bark.connect(bi).connect(car.frequency);
    const tine = osc(ctx, 'sine', fr * 4, t, t + 0.3), tg = ctx.createGain();
    tg.gain.setValueAtTime(vel * 0.045, t); tg.gain.exponentialRampToValueAtTime(0.0005, t + 0.25);
    const g = ctx.createGain(), drv = driver(ctx, 0.3);
    env(g, t, { a: 0.005, d: 0.6, s: 0.55, r: o.r ?? 0.8, peak: vel * 0.18 }, Math.max(dur, 0.2));
    car.connect(drv).connect(g);
    tine.connect(tg).connect(g);
    // stereo tremolo: two sides, the same wobble half a cycle apart
    const rate = o.trem ?? 4.5, merge = ctx.createChannelMerger(2);
    [0, 1].forEach((side) => {
      const sg = ctx.createGain(); sg.gain.value = 0.8;
      if (rate) {
        const lfo = osc(ctx, 'sine', rate, t, end), d = ctx.createGain();
        d.gain.value = side ? -0.2 : 0.2; lfo.connect(d).connect(sg.gain);
      }
      g.connect(sg).connect(merge, 0, side);
    });
    merge.connect(dest);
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
      const g = ctx.createGain(); g.gain.setValueAtTime(vel * 0.6, t); g.gain.setValueAtTime(0.0001, t + 0.12);
      v.start(t); v.stop(t + 0.13); v.connect(g).connect(dest);
      return;
    }
    const s = e.noise(t, 0.3), f = lp(ctx, kind === 'hat' ? 9000 : 3000, 0.7, kind === 'hat' ? 'highpass' : 'lowpass'), g = ctx.createGain();
    const len = kind === 'hat' ? 0.04 : 0.16;
    g.gain.setValueAtTime(vel * (kind === 'hat' ? 0.35 : 0.6), t);
    for (let i = 1; i <= 4; i++) g.gain.setValueAtTime(vel * (kind === 'hat' ? 0.35 : 0.6) * (1 - i / 5), t + (len * i) / 5);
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
