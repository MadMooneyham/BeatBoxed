// The Web Audio side: one context, a master chain and the instruments. Most are synthesized here from oscillators
// and noise; the TB-303, TR-808 and TR-909 are X0X's own engines, compiled to WebAssembly (js/x0x.js). Not
// limited by the FM-1's hardware, the voices spend what a browser can: stereo unison, a real room, chorus, a
// mastering chain, sidechain pumping.
//
// The signal path:
//   layers -> buses (fader, pan; sends to the room, the delay, the chorus; a ducker on the dance tracks)
//          -> music (fullness's own filter and room send) --+
//   the player's notes (direct buses) ----------------------+-> out -> EQ -> glue compressor -> warmth -> limiter

import { mtof } from './theory.js';
import { X0XHost, TRACKS } from './x0x.js';
import { JunoHost, PATCH as JUNO, CC as JCC, knob as jknob } from './juno.js';
import { MonoHost, PRESET as MH } from './mono.js';
import { loadSets, loaded, playSet, playHit } from './samples.js';
import { FxHost, DELAY_DIV } from './fx.js';
// ?fx=off: the engine's own effects instead of the firmwares' (for comparing)
const FX_OFF = typeof location !== 'undefined' && new URLSearchParams(location.search).get('fx') === 'off';

export const SAMPLE_RATE = 44100;
// The audio buffer (Setup, "Sound"): how far ahead the browser works. The smallest (10 ms) crackles whenever anything
// else on the computer stalls the audio for a moment (David, 2026-12-10: random crackles); a bigger one rides it out.
// Judging takes the output latency off (heardAt), so the timing is the same on every size.
export const BUFFERS = { small: 'interactive', medium: 0.03, large: 0.06 };
export const AUDIO = { buffer: 'medium' };
const OUT_GAIN = 0.42;
// Rendered notes (the guitar's strings, the piano's), shared by every engine at a sample rate: the game, the menu's
// previews and the offline checks render each pitch once.
const RENDERED = new Map();
const cached = (key, make) => {
  if (!RENDERED.has(key)) { if (RENDERED.size > 600) RENDERED.clear(); RENDERED.set(key, make()); }
  return RENDERED.get(key);
};              // into the master chain: headroom, so the glue and the limiter only kiss the peaks

export class Engine {
  /** ctx: an AudioContext to use (an OfflineAudioContext for render tests, at SAMPLE_RATE); else one of its own. */
  constructor(ctx) {
    // 44.1 kHz whatever the device runs at (some run 192 kHz): a quarter of the work for the room, and the rate the
    // FM-1's engines are written for (the X0X instruments run exactly as on the unit).
    ctx = this.ctx = ctx ?? new AudioContext({ latencyHint: BUFFERS[AUDIO.buffer] ?? BUFFERS.medium, sampleRate: SAMPLE_RATE });
    // the X0X instruments load in the background; until they have (or where they can't), the synth voices play
    this.x0x = null;
    // the Juno-106 pad (js/juno.js, FM-106's knobs and patch) plays the pads, the same way
    this.juno = null;
    // and the analogue synth (js/mono.js, Monohull's knobs) the lead, bass, reese, pluck and hoover
    this.mono = null;
    // and the effects from the firmwares (js/fx.js): until they have (or where they can't), the engine's own
    this.fx = null;
    this.ready = Promise.all([X0XHost.load(ctx).then((h) => (this.x0x = h)), JunoHost.load(ctx).then((h) => (this.juno = h)), MonoHost.load(ctx).then((h) => (this.mono = h)),
      FX_OFF ? null : FxHost.load(ctx).then((h) => h && this.useFx(h))]);
    this.out = ctx.createGain();
    this.out.gain.value = OUT_GAIN;

    // mastering: a little weight and air, glue, warmth (soft saturation), then a limiter so nothing clips
    const low = ctx.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 90; low.gain.value = 2;
    const mudCut = ctx.createBiquadFilter(); mudCut.type = 'peaking'; mudCut.frequency.value = 320; mudCut.Q.value = 0.8; mudCut.gain.value = -2;
    const air = ctx.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 9000; air.gain.value = 2.5;
    const glue = ctx.createDynamicsCompressor();
    glue.threshold.value = -18; glue.knee.value = 8; glue.ratio.value = 2.5; glue.attack.value = 0.02; glue.release.value = 0.25;
    const warm = ctx.createWaveShaper(); warm.curve = softClip(1.6); warm.oversample = '4x'; const warmIn = padded(ctx, warm);
    this.glue = glue; this.sat = warm;               // (a song's mix sets them: setMix)
    const trim = ctx.createGain(); trim.gain.value = 0.9;
    const pre = this.pre = ctx.createGain();          // (the song's level, before the glue and the saturation: setMix)
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -2; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = 0.002; limit.release.value = 0.12;
    // stereo width (setWet): L' = aL + bR, R' = bL + aR, a = (1 + w) / 2, b = (1 - w) / 2; w 0 is mono, 1 as mixed
    const split = ctx.createChannelSplitter(2), join = ctx.createChannelMerger(2);
    this.widthGains = [0, 1, 2, 3].map(() => ctx.createGain());
    const [ll, rl, lr, rr] = this.widthGains;              // (left to left, right to left, left to right, right to right)
    this.out.connect(split);
    split.connect(ll, 0); split.connect(rl, 1); split.connect(lr, 0); split.connect(rr, 1);
    ll.connect(join, 0, 0); rl.connect(join, 0, 0); lr.connect(join, 0, 1); rr.connect(join, 0, 1);
    this.setWidth(1);
    join.connect(pre).connect(low).connect(mudCut).connect(air).connect(glue).connect(warmIn).connect(trim).connect(limit);
    // (and 0.2 dB under it: the limiter's 2 ms attack lets a fast transient overshoot to about -0.4 dBFS, and the
    // ceiling is -0.5)
    const ceiling = ctx.createGain(); ceiling.gain.value = 10 ** (-0.2 / 20);
    limit.connect(ceiling).connect(ctx.destination);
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
    this.musicHp = ctx.createBiquadFilter();             // (a build's sweep lifts it: INST.sweep)
    this.musicHp.type = 'highpass'; this.musicHp.frequency.value = 20; this.musicHp.Q.value = 0.9;
    // the backing's own moves (song.js fx): `musicCut` gaps and stutters it, `musicTape` (a delay whose time
    // bends) slows it to a stop, `musicLp` dives it under water; all at rest between them
    this.musicCut = ctx.createGain();
    this.musicTape = ctx.createDelay(1.2); this.musicTape.delayTime.value = 0;
    this.musicLp = lp(ctx, 20000, 0.9);
    this.music.connect(this.musicCut).connect(this.musicTape).connect(this.musicLp).connect(this.musicHp).connect(this.fullTone).connect(this.out);
    this.musicRev = ctx.createGain(); this.musicRev.gain.value = 0.5;

    // the room: a stereo hall, pre-delay and early reflections, a tail that darkens as it fades
    this.reverb = ctx.createConvolver();
    this.rooms = new Map();
    this.reverb.buffer = this.room('hall', 3.4); this.roomKey = 'hall|3.4';
    this.revIn = ctx.createGain();
    this.musicRev.connect(this.revIn);
    const revHp = ctx.createBiquadFilter(); revHp.type = 'highpass'; revHp.frequency.value = 180;   // (no boom in the room)
    const revOut = (this.revOut = ctx.createGain()); revOut.gain.value = 0.8;
    this.revHp = revHp;
    this.revIn.connect(revHp).connect(this.reverb).connect(revOut).connect(this.out);

    // a tape-ish delay: darker and dirtier each repeat
    this.delay = ctx.createDelay(2);
    this.delay.delayTime.value = 0.43;
    this.dlyIn = ctx.createGain();
    const fb = (this.delayFb = ctx.createGain()); fb.gain.value = 0.38;
    const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 3200;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 250;
    const wear = padded(ctx, Object.assign(ctx.createWaveShaper(), { curve: softClip(1.3) }));
    this.monoIn = ctx.createGain();                  // (the mono tape delay, or the ping-pong instead: setMix)
    this.dlyIn.connect(this.monoIn).connect(hp).connect(this.delay).connect(tone).connect(wear).connect(fb).connect(this.delay);
    // a ping-pong delay: each repeat on the other side, darker each time
    this.ppIn = ctx.createGain(); this.ppIn.gain.value = 0;
    const dl = ctx.createDelay(2), dr = ctx.createDelay(2), ppHp = lp(ctx, 300, 0.7, 'highpass'), ppTone = lp(ctx, 5000, 0.5);
    const ppFb = (this.ppFb = ctx.createGain()), ppMerge = ctx.createChannelMerger(2), ppOut = ctx.createGain();
    this.pp = [dl, dr]; ppFb.gain.value = 0.4; ppOut.gain.value = 0.6;
    this.dlyIn.connect(this.ppIn).connect(ppHp).connect(dl);
    dl.connect(ppTone); ppTone.connect(ppMerge, 0, 0); ppTone.connect(dr); dr.connect(ppMerge, 0, 1); dr.connect(ppFb).connect(dl);
    ppMerge.connect(ppOut).connect(this.out);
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
      this.chOld ??= ctx.createGain(); this.chIn.connect(this.chOld);
      this.chOld.connect(d).connect(merge, 0, side);
    });
    merge.connect(chOut).connect(this.music);
    this.chOut = chOut;

    this.duckers = [];                               // buses that duck under the kick (duckAt)

    this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.hats = { closed: this.metalHat(0.09), open: this.metalHat(0.5) };
    this.cymbals = { crash: this.cymbal('crash'), ride: this.cymbal('ride') };
  }

  /** A room's impulse, made once per kind and length: 'hall' (a pre-delay, early reflections, a dark tail),
   *  'plate' (no pre-delay, dense and bright: trance, pop), 'room' (short), 'gated' (the eighties snare: a flat
   *  burst of room, cut dead). */
  room(kind, seconds) {
    const key = `${kind}|${seconds}`;
    if (!this.rooms.has(key)) this.rooms.set(key, kind === 'hall' ? this.hall(seconds) : this.space(kind, seconds));
    return this.rooms.get(key);
  }
  space(kind, seconds) {
    const { ctx } = this, sr = ctx.sampleRate, n = Math.floor(sr * seconds), b = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      let y = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n, bright = kind === 'plate' ? 0.95 - 0.5 * t : 0.7 - 0.4 * t;
        y += bright * ((Math.random() * 2 - 1) - y);
        const env = kind === 'gated' ? (t < 0.8 ? 1 : Math.max(0, 1 - (t - 0.8) / 0.2) ** 2) : Math.pow(1 - t, kind === 'plate' ? 1.8 : 2.6);
        d[i] = y * env * Math.min(1, i / (sr * 0.004)) * 0.8;
      }
    }
    return b;
  }

  /** The song's mix (def.mix), set when its sequencer starts; every field optional, the defaults otherwise:
   *  room 'hall' | 'plate' | 'room' | 'gated', size (s), wet (the room's level), glue (the bus compressor's
   *  threshold, dB), ratio, warmth (the master's saturation), pingpong (the delay bounces side to side),
   *  level (the mix going into the master, 1 as is: dense mixes sit lower, so the glue and saturation stay gentle
   *  and nothing grits up). */
  /** The Faust effects in place of the engine's own (FxHost: js/fx.js): the Zita hall for 'hall' and 'plate', the
   *  short Zita room for 'room' (the gated room stays an impulse: it's an effect, not a space), the Juno chorus, the
   *  tape delay (its ping-pong for pingpong). Each one's trim: as loud as the one it replaces (measured). */
  useFx(h) {
    const { ctx } = this;
    this.fx = h;
    const node = (name, trim) => { const n = h.make(name), g = ctx.createGain(), t = ctx.createGain(); g.gain.value = 0; t.gain.value = trim; return { n, g, t }; };
    // the rooms: the send through one of three, picked by setMix
    this.revConv = ctx.createGain();
    this.revHp.disconnect(); this.revHp.connect(this.revConv).connect(this.reverb);
    this.rv = { hall: node('hall', FX_TRIM.hall), room: node('room', FX_TRIM.room) };
    for (const r of Object.values(this.rv)) this.revHp.connect(r.g).connect(r.n).connect(r.t).connect(this.revOut);
    // the chorus
    this.chOld.gain.value = 0;
    const ch = node('chorus', FX_TRIM.chorus); ch.g.gain.value = 1;
    this.chIn.connect(ch.g).connect(ch.n).connect(ch.t).connect(this.chOut);
    // the delay: its repeats to the out and into the room, as the old one's
    this.monoIn.gain.value = 0; this.ppIn.gain.value = 0;
    const dl = (this.dl = node('delay', FX_TRIM.delay)); dl.g.gain.value = 1;
    h.set(dl.n, 'type', 1);                          // TAPE
    this.dlyIn.connect(dl.g).connect(dl.n).connect(dl.t).connect(this.out);
    dl.t.connect(this.revIn);
    if (this.mix) this.setMix(this.mix);
    if (this.delayArgs) this.setDelay(...this.delayArgs);
  }

  setMix(m = {}) {
    this.mix = m;
    const room = m.room ?? 'hall', size = m.size ?? { hall: 3.4, plate: 2.6, room: 1.2, gated: 0.5 }[room], key = `${room}|${size}`;
    if (key !== this.roomKey) { this.reverb.buffer = this.room(room, size); this.roomKey = key; }
    if (this.fx) {
      const which = room === 'gated' ? null : room === 'room' ? 'room' : 'hall';
      this.revConv.gain.value = which ? 0 : 1;
      for (const [k, r] of Object.entries(this.rv)) r.g.gain.value = k === which ? 1 : 0;
      // the hall's DECAY: 0.9 s .. 14 s over 0..127 (FM-106's range), the room's RvDec by its size
      this.fx.set(this.rv.hall.n, 'decay', Math.max(0, Math.min(127, 127 * Math.log(size / 0.9) / Math.log(14 / 0.9))));
      this.fx.set(this.rv.room.n, 'decay', Math.max(0, Math.min(127, 30 + 25 * size)));
      this.fx.set(this.dl.n, 'width', m.pingpong ? 100 : 0);
      this.rv.hall.t.gain.value = room === 'plate' ? FX_TRIM.plate : FX_TRIM.hall;
      this.dl.t.gain.value = m.pingpong ? FX_TRIM.pingpong : FX_TRIM.delay;
    }
    this.revOut.gain.value = m.wet ?? 0.8;
    this.glue.threshold.value = m.glue ?? -18; this.glue.ratio.value = m.ratio ?? 2.5;
    this.sat.curve = softClip(m.warmth ?? 1.6);
    this.pre.gain.value = m.level ?? 1;
    if (!this.fx) { this.monoIn.gain.value = m.pingpong ? 0 : 1; this.ppIn.gain.value = m.pingpong ? 1 : 0; }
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

  /** A plucked string (Karplus-Strong), rendered once per pitch, brightness and length: a noise burst
   *  (darker for less bright) circulating in a delay line one period long, averaged each pass (the string's
   *  loss), with a fractional delay so the pitch is true. */
  string(n, bright, decay) {
    return cached(`${this.ctx.sampleRate}|s|${n}|${bright.toFixed(2)}|${decay.toFixed(2)}`, () => this.renderString(n, bright, decay));
  }
  renderString(n, bright, decay) {
    const { ctx } = this, sr = ctx.sampleRate, f = mtof(n), period = sr / f, N = Math.floor(period), frac = period - N;
    const len = Math.floor(sr * Math.min(4, decay + 0.5)), b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0);
    // the loss per pass, for a -60 dB fall over `decay` seconds
    const passes = decay * f, loss = Math.pow(0.001, 1 / Math.max(1, passes));
    let lpY = 0;
    for (let i = 0; i < N + 2; i++) {                 // the pluck: noise, lowpassed by brightness
      lpY += (0.15 + 0.85 * bright) * ((Math.random() * 2 - 1) - lpY);
      d[i] = lpY;
    }
    for (let i = N + 2; i < len; i++) {
      const a = d[i - N] * (1 - frac) + d[i - N - 1] * frac, c = d[i - N - 1] * (1 - frac) + d[i - N - 2] * frac;
      d[i] = loss * (0.5 * a + 0.5 * c);
    }
    let peak = 0;
    for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(d[i]));
    if (peak) for (let i = 0; i < len; i++) d[i] /= peak;
    return b;
  }

  /** A piano note, rendered once per pitch and loudness: ten partials stretched by the string's stiffness
   *  (inharmonicity), the high ones dying first, two strings a hair apart (the slow beating of a real piano), a
   *  hammer's felt thump. Louder notes are brighter. */
  pianoNote(n, vel) {
    const vb = Math.round(Math.max(0.1, Math.min(1, vel)) * 4) / 4;
    return cached(`${this.ctx.sampleRate}|p|${n}|${vb}`, () => this.renderPiano(n, vb));
  }
  renderPiano(n, vb) {
    const { ctx } = this, sr = ctx.sampleRate, f0 = mtof(n), secs = Math.min(4, 1.2 + 2.5 * (440 / f0) ** 0.5);
    const len = Math.floor(sr * secs), b = ctx.createBuffer(2, len, sr);
    const B = 0.00035, parts = [];
    for (let k = 1; k <= 10; k++) {
      const fk = f0 * k * Math.sqrt(1 + B * k * k);
      if (fk > sr * 0.45) break;
      const amp = Math.pow(k, -(1.6 - 0.8 * vb)) * (k === 1 ? 1 : 0.9), tau = (2.2 * Math.pow(220 / f0, 0.4)) / (1 + 0.45 * (k - 1));
      parts.push([fk, amp, tau]);
    }
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c), det = c ? 1.0007 : 0.9993;
      for (const [fk, amp, tau] of parts) {   // (a rotating phasor, its length shrinking: no sin or exp a sample)
        const w = 2 * Math.PI * fk * det / sr, ph = Math.random() * 6.28, k = Math.exp(-1 / (sr * tau));
        const c = Math.cos(w) * k, sn = Math.sin(w) * k;
        let re = amp * Math.cos(ph), im = amp * Math.sin(ph);
        for (let i = 0; i < len; i++) {
          d[i] += im;
          const r2 = re * c - im * sn; im = re * sn + im * c; re = r2;
          if ((i & 1023) === 1023 && Math.abs(re) + Math.abs(im) < 1e-6) break;
        }
      }
      let y = 0;                                       // the hammer: a short, felted thump
      for (let i = 0; i < sr * 0.02; i++) { y += 0.2 * ((Math.random() * 2 - 1) - y); d[i] += y * 0.6 * vb * (1 - i / (sr * 0.02)); }
      for (let i = 0; i < Math.min(len, sr * 0.003); i++) d[i] *= i / (sr * 0.003);   // (no click)
    }
    let peak = 0;
    for (let c = 0; c < 2; c++) for (const v of b.getChannelData(c)) peak = Math.max(peak, Math.abs(v));
    const norm = (0.25 + 0.55 * vb) / (peak || 1);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] *= norm; }
    return b;
  }

  /** Render ahead the notes a song's piano and guitar layers (and its lead) will play, so none is computed in
   *  the middle of the music. */
  /** Everything a song needs before it plays: the X0X instruments and the recordings it uses. Resolves when they
   *  have loaded or given up (their synth voices play then); a song can start without waiting, synth voices first. */
  prepare(song) {
    return Promise.all([this.ready, loadSets(sampleSetsFor(song))]);
  }

  warm(song) {
    const parts = [...song.layers.map((l) => ({ inst: l.inst, opts: l.opts ?? {}, notes: l.events.map((e) => [e.note, e.vel]) })),
      ...song.chart.filter((n) => n.kind === 'tap').map((n) => { const L = n.voice ?? song.def.lead ?? {}; return [L, ...(L.with ?? [])].map((v) => ({ inst: v.inst, opts: v.opts ?? {}, notes: [1, 0.8, 0.5, 0.4].map((g) => [n.pitch + (v.octave ?? 0) * 12, g * (v === L ? 1 : v.gain ?? 0.5)]) })); }).flat()];
    for (const { inst, opts, notes } of parts) {
      if (inst === 'piano') for (const [n, v] of notes) this.pianoNote(n, v);
      else if (inst === 'guitar') for (const [n] of notes) this.string(n, opts.bright ?? 0.6, opts.mute ? 0.35 : opts.decay ?? 2.2);
      else if (inst === 'upright') for (const [n] of notes) this.string(n, opts.bright ?? 0.3, opts.decay ?? 1.1);
    }
  }

  /** Cymbals, rendered once: a crash (a long metallic wash over noise) and a ride (a ping on a bell tone). */
  cymbal(kind) {
    const { ctx } = this, sr = ctx.sampleRate, secs = kind === 'crash' ? 2.2 : 1.4, len = Math.floor(sr * secs);
    const b = ctx.createBuffer(2, len, sr);
    const fr = [205.3, 304.4, 369.6, 522.7, 540, 800, 1106, 1450].map((x) => x * (kind === 'crash' ? 2.6 : 3.4));
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      let prev = 0, hp = 0, lpY = 0;
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        let s = 0;
        for (const f of fr) s += ((t * f * (c ? 1.003 : 1)) % 1) < 0.5 ? 1 : -1;
        s = s / fr.length * 0.6 + (Math.random() * 2 - 1) * (kind === 'crash' ? 0.5 : 0.15);
        const hi = s - prev; prev = s; hp = 0.7 * hp + hi; lpY += 0.5 * (hp - lpY);
        const env = kind === 'crash' ? Math.exp(-t / 0.7) * Math.min(1, t / 0.002) : Math.exp(-t / 0.45) * (0.6 + 0.4 * Math.exp(-t / 0.05));
        d[i] = lpY * env * (kind === 'crash' ? 0.9 : 0.7) + (kind === 'ride' ? Math.sin(2 * Math.PI * 3150 * t) * Math.exp(-t / 0.3) * 0.12 : 0);
      }
    }
    return b;
  }

  setDelay(beats, bpm, feedback = 0.38) {
    this.delayArgs = [beats, bpm, feedback];
    if (this.fx) {                                   // X0X's: the nearest note division, its feedback 0..0.85
      let best = 0;
      DELAY_DIV.forEach((b, i) => { if (Math.abs(b - beats) < Math.abs(DELAY_DIV[best] - beats)) best = i; });
      this.fx.bpm(this.dl.n, bpm);
      this.fx.set(this.dl.n, 'time', best);
      this.fx.set(this.dl.n, 'feedback', Math.min(127, (feedback / 0.85) * 127));
    }
    this.delay.delayTime.value = Math.min(1.9, (beats * 60) / bpm);
    this.delayFb.gain.value = feedback;
    for (const d of this.pp) d.delayTime.value = Math.min(1.9, (beats * 60) / bpm);
    this.ppFb.gain.value = feedback;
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

  /** The FM-1's MASTER (0..1): the output level, keeping the mastering chain's headroom. */
  setVolume(v) { this.out.gain.setTargetAtTime(OUT_GAIN * v, this.ctx.currentTime, 0.05); }

  setWidth(w, at = this.ctx.currentTime) {
    const a = (1 + w) / 2, b = (1 - w) / 2, [ll, rl, lr, rr] = this.widthGains;
    for (const [g, v] of [[ll, a], [rl, b], [lr, b], [rr, a]]) g.gain.setTargetAtTime(v, at, 0.2);
  }

  /** The effects mix as reward and punishment (Game.wet, 0..1): a run of hits opens the room, the delay, the
   *  chorus and the stereo field; misses dry it out and narrow it toward mono. 0.6 is the mix as written. */
  setWet(w) {
    const now = this.ctx.currentTime, k = w / 0.6;
    this.revIn.gain.setTargetAtTime(Math.min(1.5, 0.15 + 0.85 * k), now, 0.25);
    this.dlyIn.gain.setTargetAtTime(Math.min(1.5, 0.05 + 0.95 * k), now, 0.25);
    this.chIn.gain.setTargetAtTime(Math.min(1.5, 0.2 + 0.8 * k), now, 0.25);
    this.setWidth(Math.min(1.25, 0.3 + 0.7 * k), now);
  }

  /** A mixer channel: a gain into the master, with sends to the room, the delay and the chorus. `direct` skips
   *  the fullness tone (the player's notes); `duck` dips it under each kick (duckAt).
   *  Inserts, in this order: `lofi` (true, or [low, high] Hz: an old record's band, a gramophone's honk), `hp` and
   *  `lp` (Hz), `drive` (0..3: saturation to distortion), `crush` (bits: a cheap sampler's grit). */
  bus({ gain = 1, reverb = 0.2, delay = 0, chorus = 0, pan = 0, direct = false, duck = 0, lofi = null, hp = 0, lp: top = 0, drive = 0, crush = 0,
        phaser = 0, lpMove = null, gate = null, autopan = 0 } = {}) {
    const { ctx } = this;
    const input = ctx.createGain();
    const fader = ctx.createGain(); fader.gain.value = gain;
    const ducker = ctx.createGain();
    const p = ctx.createStereoPanner(); p.pan.value = pan;
    if (autopan) {                                    // (autopan: Hz, the channel swinging side to side)
      const lfo = ctx.createOscillator(), depth = ctx.createGain();
      lfo.frequency.value = autopan; depth.gain.value = 0.75; lfo.connect(depth).connect(p.pan); lfo.start();
    }
    let head = input.connect(fader);
    const insert = (node) => (head = head.connect(node));
    if (lofi) {
      const [lo, hi] = lofi === true ? [320, 3400] : lofi, honk = lp(ctx, 1400, 0.9, 'peaking');
      honk.gain.value = 5;
      insert(lp(ctx, lo, 0.8, 'highpass')); insert(lp(ctx, hi, 0.8)); insert(honk);
    }
    if (hp) insert(lp(ctx, hp, 0.7, 'highpass'));
    if (top) insert(lp(ctx, top, 0.7));
    if (drive) {
      const pre = ctx.createGain(), post = ctx.createGain();
      pre.gain.value = 1 + drive * 1.5; post.gain.value = 1 / (1 + drive);   // (saturation is denser: take back more than went in)
      insert(pre); insert(driver(ctx, drive)); insert(post);
    }
    if (crush) insert(crusher(ctx, crush));
    if (phaser) {                                     // four all-passes swept by a slow wave, mixed with the dry
      const sum = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
      dry.gain.value = 0.6; wet.gain.value = 0.6; lfo.frequency.value = phaser; depth.gain.value = 700; lfo.connect(depth); lfo.start();
      let ap = head;
      for (const f of [400, 900, 1700, 3000]) { const a = lp(ctx, f, 0.6, 'allpass'); depth.connect(a.frequency); ap = ap.connect(a); }
      head.connect(dry).connect(sum); ap.connect(wet).connect(sum); head = sum;
    }
    let lpf = null;                                   // a low-pass the song moves, section by section (Sequencer)
    if (lpMove) lpf = insert(lp(ctx, 20000, 1.2));
    let gateNode = null;                              // the trance gate's chop (Sequencer, from the pattern)
    if (gate) gateNode = insert(ctx.createGain());
    head.connect(ducker).connect(p).connect(direct ? this.out : this.music);
    if (reverb) { const s = ctx.createGain(); s.gain.value = reverb; p.connect(s).connect(direct ? this.revIn : this.musicRev); }
    if (delay) { const s = ctx.createGain(); s.gain.value = delay; p.connect(s).connect(this.dlyIn); }
    if (chorus) { const s = ctx.createGain(); s.gain.value = chorus; p.connect(s).connect(this.chIn); }
    const dk = duck ? { g: ducker.gain, depth: duck } : null;
    if (dk) this.duckers.push(dk);
    // release: done with this channel (a preview, a track that ended): off the pump's list, disconnected
    const release = () => { if (dk) this.duckers = this.duckers.filter((d) => d !== dk); p.disconnect(); };
    return { input, fader, release, lpf, gate: gateNode };
  }

  /** The sidechain pump: every ducking bus dips at a kick and swells back over most of a beat. */
  duckAt(t, spb) {
    for (const d of this.duckers) {
      // (from wherever the gain is: a fast run of kicks catches it still swelling back, and a jump up to 1
      // there would click)
      if (d.g.cancelAndHoldAtTime) d.g.cancelAndHoldAtTime(t); else { d.g.cancelScheduledValues(t); d.g.setValueAtTime(1, t); }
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
    // (a note a hair late, as when a track starts partway in, plays now: Web Audio refuses a start in the past)
    f(this, dest, Math.max(t, this.ctx.currentTime), note, dur, vel, opts);
  }
}

/** A soft-clipping curve (tanh), `drive` > 1 pushes harder: warmth, not distortion, at the gains used here. */
// A waveshaper only maps -1..1 and clamps the rest flat: a hard clip, the harsh kind. So every shaper here is fed
// through a quarter-gain pad (PAD) and its curve spans -4..4 of the real signal: the same soft tanh in range, and
// a loud note pushed in has four times the room before anything clamps.
const PAD = 0.25;
function softClip(drive) {
  const n = 8192, c = new Float32Array(n), norm = Math.tanh(drive);
  for (let i = 0; i < n; i++) { const x = ((i / (n - 1)) * 2 - 1) / PAD; c[i] = Math.tanh(x * drive) / norm; }
  return c;
}
/** A pad in front of a shaper, used as one node: connect into it, connect on from it (the shaper's output). */
/** One kick at a time on a channel: a new one fades the last out over 5 ms (overlapping kicks pile their low end
 *  up into the limiter, and a fast fill becomes a crackle). `level`: the gain the old one is fading from. */
function choke(e, dest, out, t, end, level) {
  const kicks = (e.kicks ??= new Map()), prev = kicks.get(dest);
  if (prev && prev.end > t) {
    const g = prev.out.gain;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { g.cancelScheduledValues(t); g.setValueAtTime(prev.level, t); }
    g.linearRampToValueAtTime(0, t + 0.005);
  }
  kicks.set(dest, { out, end, level });
}

function padded(ctx, shaper) {
  const pad = ctx.createGain(); pad.gain.value = PAD;
  AudioNode.prototype.connect.call(pad, shaper);
  pad.connect = (...a) => shaper.connect(...a);
  pad.disconnect = (...a) => shaper.disconnect(...a);
  pad.shaper = shaper;
  return pad;
}
const DRIVE = new Map();
// The Faust effects' return trims: each as loud as the FM-1 firmware effect it replaced was (measured on the same
// test signal, old against new, at the settings the engine uses)
const FX_TRIM = { hall: 1.58, plate: 1.42, room: 1.70, chorus: 1.00, delay: 1.01, pingpong: 0.59 };

// The analogue synth's oscillator shape (Monohull's knob) for a Web Audio wave name (saw 0, pulse 1/3, triangle 2/3, sine 1), on both oscillators
const SHAPE = { sawtooth: 0, square: 0.333, triangle: 0.667, sine: 1 };
function monoWave(w) {
  const s = w === 'sawtooth' ? null : SHAPE[w];
  return s == null ? {} : { osc1_shape: s, osc2_shape: s };
}
// The analogue synth's voices against the synth voices they replace (dB, measured: Monohull, which played them
// before, was matched to them, and these to Monohull)
const MONO_TRIM = { bass: -2.8, lead: -5.3, reese: -2.1, pluck: -6.3, hoover: -2.7 };   // (bass: +4.3 more for a sine or triangle)

// the guitar's distortion (metal): pushed hard into the shaper, then a speaker cabinet's top cut and a mid bump;
// [input, output]
function guitarAmp(ctx, drive) {
  const pre = ctx.createGain(), cab = lp(ctx, 4200, 0.9), mid = ctx.createBiquadFilter(), post = ctx.createGain();
  pre.gain.value = 1 + drive * 2.5;
  mid.type = 'peaking'; mid.frequency.value = 900; mid.gain.value = 4; mid.Q.value = 0.8;
  post.gain.value = 0.55 / Math.sqrt(1 + drive);
  pre.connect(driver(ctx, drive)).connect(mid).connect(cab).connect(post);
  return [pre, post];
}

function driver(ctx, amount) {                      // a waveshaper for a voice's own grit (curves shared)
  const key = Math.round(amount * 10);
  if (!DRIVE.has(key)) DRIVE.set(key, softClip(1 + amount * 3));
  // (oversampled: distorting a bright saw makes overtones past half the sample rate, and without it they fold
  // back as inharmonic grit only 20-30 dB under the note; 4x pushes that down another 20 dB)
  const w = ctx.createWaveShaper(); w.curve = DRIVE.get(key); w.oversample = '4x';
  return padded(ctx, w);
}

const CRUSH = new Map();
function crusher(ctx, bits) {                       // a bit crusher: the wave on a staircase of 2^bits steps
  if (!CRUSH.has(bits)) {
    const n = 8192, c = new Float32Array(n), q = 2 ** (bits - 1);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.round(x * q) / q; }
    CRUSH.set(bits, c);
  }
  const w = ctx.createWaveShaper(); w.curve = CRUSH.get(bits);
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

// The JP-8000's super saw, after Adam Szabo's measurements of it ("How to Emulate the Super Saw", 2010): seven saws
// at uneven offsets (SZ_OFF, a fraction of the note's frequency, times the detune curve SZ_CURVE of the knob), the
// centre one louder than the six beside it, each free-running (a random phase every note: never the phasey
// attack of saws all starting together), a high-pass at the note's own pitch after.
const SZ_OFF = [-0.11002313, -0.06288439, -0.01952356, 0, 0.01991221, 0.06216538, 0.10745242];
const SZ_POLY = [0.0030115596, 0.6717417634, -24.1878824391, 404.2703938388, -3425.0836591318, 17019.9518580080,
  -53046.9642751875, 106649.6679158292, -138150.6761080548, 111363.4808729368, -50818.8652045924, 10028.7312891634];
const szCurve = (x) => SZ_POLY.reduce((acc, c, i) => acc + c * x ** i, 0);
/** The detune knob (0..1) whose outermost saw sits `cents` above the note (our songs give the spread in cents). */
function szKnob(cents) {
  const want = 2 ** (cents / 1200) - 1;
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; (szCurve(m) * 0.10745242 < want ? (lo = m) : (hi = m)); }
  return (lo + hi) / 2;
}
const szWaves = new WeakMap();                    // ctx -> 16 saws at random phases
function randomSaw(ctx) {
  let w = szWaves.get(ctx);
  if (!w) {
    const H = 1024; w = [];
    for (let j = 0; j < 16; j++) {
      const ph = Math.random() * 2 * Math.PI, re = new Float32Array(H), im = new Float32Array(H);
      for (let k = 1; k < H; k++) { const c = (k % 2 ? 1 : -1) * 2 / (Math.PI * k); re[k] = c * Math.sin(k * ph); im[k] = c * Math.cos(k * ph); }
      w.push(ctx.createPeriodicWave(re, im));
    }
    szWaves.set(ctx, w);
  }
  return w[Math.floor(Math.random() * w.length)];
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
    const dec = o.decay ?? 0.45, start = o.start ?? 150, endF = o.end ?? 46;
    out.gain.setValueAtTime(0.9, t); out.gain.setValueAtTime(0.9, t + dec); out.gain.linearRampToValueAtTime(0, t + dec + 0.09);
    drv.connect(out).connect(dest);
    choke(e, dest, out, t, t + dec + 0.1, 0.9);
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
    if (o.gated) {                                    // the eighties gated snare: a flat burst of room, cut dead
      const gn = e.noise(t, 0.5), gf = lp(ctx, 2200, 0.5, 'bandpass'), gg = ctx.createGain(), hold = o.gated === true ? 0.26 : o.gated;
      gg.gain.setValueAtTime(0.0001, t); gg.gain.linearRampToValueAtTime(vel * 0.5, t + 0.01);
      gg.gain.setValueAtTime(vel * 0.42, t + hold); gg.gain.linearRampToValueAtTime(0.0001, t + hold + 0.015);
      gn.connect(gf).connect(gg).connect(out);
    }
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
  // The pad is a Juno-106 (js/juno.js) on FM-106's A14 Flutes, chorus I, the song's cutoff moving the
  // patch's own (from the 1400 Hz the synth voice starts at) and its attack and release set to the song's in seconds.
  // (A Juno has no velocity, as on the real one.) The synth voice stands in where it can't, or for a triangle or swept pad.
  pad(e, dest, t, n, dur, vel, o) {
    if (!e.juno || o.synth || o.wave || o.sweep) return INST.padSynth(e, dest, t, n, dur, vel, o);
    const j = e.juno.get(dest, JUNO.pad), a = o.a ?? 0.4, r = o.r ?? 1.2;
    j.cc(t, JCC.sustain, 127);                         // (held at full: the patch's own slow fade would sink a long chord)
    j.cc(t, JCC.attack, jknob.attack(a));
    j.cc(t, JCC.release, jknob.release(0.576 * r));   // (the synth voice's 20 dB: r/4 x ln 10)
    j.cc(t, JCC.cutoff, 77 + jknob.cutoffShift(1400, o.cutoff ?? 1400));
    j.note(t, n, vel * 127, Math.max(dur, a));
    return t + Math.max(dur, a) + r * 1.5;
  },

  padSynth(e, dest, t, n, dur, vel, o) {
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
  // ---- The analogue synth's voices (js/mono.js, Monohull's knobs): its factory patches, the song's settings on top; the synth voices (the same
  // names + 'Synth') stand in where it can't, or for opts: { synth: true }. Times: the synth voices' d and r are
  // RC time constants (60 dB in 2.3 d and 1.73 r); Monohull's are to -60 dB. Trims measured against the synth voices.
  bass(e, dest, t, n, dur, vel, o) {
    if (!e.mono || o.synth) return INST.bassSynth(e, dest, t, n, dur, vel, o);
    // FAT BASS, the song's cutoff moving the patch's own (a sine or triangle bass, soft already, takes it as it is);
    // q the resonance, blip how far the filter opens on each note (the synth's default, x4, gives FAT BASS's own 3.5 octaves)
    const P = MH.fatBass, smooth = o.wave === 'sine' || o.wave === 'triangle';
    const params = { ...P, ...monoWave(o.wave), cutoff: smooth ? o.cutoff ?? 500 : P.cutoff * (o.cutoff ?? 500) / 500,
      resonance: Math.min(0.85, 0.11 * (o.q ?? 4)), fenv_amount: P.fenv_amount * Math.log2(o.blip ?? 4) / 2,
      drive: Math.min(0.6, P.drive * (o.drive ?? 0.6) / 0.6), aenv_sustain: Math.min(1, P.aenv_sustain * (o.sustain ?? 0.6) / 0.6),
      sub_level: P.sub_level * (o.sub ?? 0.35) / 0.35, ...(smooth ? { osc2_level: 0.3 } : {}),
      ...(o.glide ? { glide: o.glide, glide_legato: 1 } : {}) };
    e.mono.get(dest, 'bass' + JSON.stringify(params), params, { trimDb: MONO_TRIM.bass + (smooth ? 4.3 : 0) }).note(t, n, vel, dur);
  },

  bassSynth(e, dest, t, n, dur, vel, o) {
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
    if (!e.mono || o.synth) return INST.pluckSynth(e, dest, t, n, dur, vel, o);
    const params = { osc1_fine: -7, osc2_level: 1, osc2_fine: 7, ...monoWave(o.wave), cutoff: o.cutoff ?? 900, resonance: Math.min(0.85, 0.11 * (o.q ?? 3)),
      drive: 0.12, fenv_amount: 2.6, fenv_attack: 0.001, fenv_decay: 0.3, fenv_sustain: 0, aenv_attack: 0.002,
      aenv_decay: 2.3 * (o.decay ?? 0.18), aenv_sustain: 0, aenv_release: 0.2, amp_velocity: 0.5, volume: 0.45 };
    e.mono.get(dest, 'pluck' + JSON.stringify(params), params, { poly: true, trimDb: MONO_TRIM.pluck }).note(t, n, vel, Math.min(dur, 0.35));
  },

  pluckSynth(e, dest, t, n, dur, vel, o) {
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
  // The lead: SAW LEAD, the song's voices (o.voices: [wave, cents] pairs, the synth voice's two saws by default) on
  // its two oscillators, its filter opening on each note, vibrato coming in late.
  lead(e, dest, t, n, dur, vel, o) {
    if (!e.mono || o.synth) return INST.leadSynth(e, dest, t, n, dur, vel, o);
    const [v1, v2] = o.voices ?? [['sawtooth', -7], ['sawtooth', 7]], shape = (w) => SHAPE[w] ?? 0;
    const params = { ...MH.sawLead, osc1_shape: shape(v1[0]), osc1_fine: v1[1] ?? 0,
      ...(v2 ? { osc2_shape: shape(v2[0]), osc2_fine: v2[1] ?? 0, osc2_level: 0.8 } : {}),
      cutoff: o.cutoff ?? 2600, fenv_amount: 1.1, fenv_decay: 0.36, fenv_sustain: 0, aenv_attack: o.a ?? 0.008, aenv_decay: 0.58,
      aenv_sustain: 0.65, aenv_release: 1.73 * (o.r ?? 0.25), vibrato: (o.vibrato ?? 12) / 100, lfo1_rate: 5.5, lfo1_delay: 0.15,
      lfo1_fade: 0.35, ...(o.glide ? { glide: o.glide } : {}) };
    e.mono.get(dest, 'lead' + JSON.stringify(params), params, { poly: true, trimDb: MONO_TRIM.lead }).note(t, n, vel, dur);
  },

  leadSynth(e, dest, t, n, dur, vel, o) {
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
    const cut = o.cutoff ?? 3500, x = szKnob(o.detune ?? 22), N = o.voices ?? 7, fr = mtof(n);
    // the mix knob (o.mix, 0..1): how loud the six beside the centre are (Szabo's curves); 0.5 the JP's middle
    const m = o.mix ?? 0.5, centre = -0.55366 * m + 0.99785, side = -0.73764 * m * m + 1.2841 * m + 0.044372;
    const pick = { 7: [0, 1, 2, 3, 4, 5, 6], 5: [0, 1, 3, 5, 6], 3: [0, 3, 6] }[N] ?? [0, 1, 2, 3, 4, 5, 6];
    const hp = lp(ctx, fr, 0.5, 'highpass');
    for (const i of pick) {
      const v = ctx.createOscillator(), vg = ctx.createGain(), p = ctx.createStereoPanner();
      v.setPeriodicWave(randomSaw(ctx));
      const dt = 1200 * Math.log2(1 + SZ_OFF[i] * szCurve(x));
      v.frequency.setValueAtTime(fr, t); v.detune.value = dt;
      if (o.bend) { v.detune.setValueAtTime(dt + o.bend, t); v.detune.linearRampToValueAtTime(dt, t + (o.bendTime ?? 0.12)); }   // (bend: cents it slides in from)
      v.start(t); v.stop(end);
      vg.gain.value = (i === 3 ? centre : side) * 1.85;   // (x 1.85: as loud as the old even seven)
      p.pan.value = SZ_OFF[i] / 0.11 * 0.8;
      v.connect(vg).connect(p).connect(hp);
    }
    hp.connect(f);
    // opts.wubs: the filter wobbles that many times across the note (future bass chords, a wobble lead)
    if (o.wubs) { const w = osc(ctx, 'sine', o.wubs / Math.max(0.05, dur), t, end), wg = ctx.createGain(); wg.gain.value = cut * 0.6; w.connect(wg).connect(f.frequency); }
    // opts.env: the filter starts env times open and snaps shut (a stab's bite); sub: a square an octave down;
    // drive: pushed into saturation (the electro-house lead)
    if (o.env) { f.frequency.setValueAtTime(Math.min(18000, cut * o.env), t); f.frequency.setTargetAtTime(cut, t, o.snap ?? 0.07); }
    if (o.sub) { const sg = ctx.createGain(); sg.gain.value = o.sub; osc(ctx, 'square', mtof(n) / 2, t, end).connect(sg).connect(f); }
    // (eased to 0.6 of the song's drive: at full, chords went past warm into grit)
    if (o.drive) { const d = o.drive * 0.6, pre = ctx.createGain(); pre.gain.value = 1 + d; f.connect(pre).connect(driver(ctx, d)).connect(g); }
    else f.connect(g);
    g.connect(dest);
  },
  // Drum & bass's reese: two saws detuned against each other, through a low-pass that breathes.
  // The reese: two saws against each other through the ladder, its cutoff breathing on the second LFO, a sub under.
  reese(e, dest, t, n, dur, vel, o) {
    if (!e.mono || o.synth) return INST.reeseSynth(e, dest, t, n, dur, vel, o);
    const det = o.detune ?? 14;
    const params = { osc1_fine: -det, osc2_level: 1, osc2_fine: det, sub_level: 0.5, cutoff: o.cutoff ?? 600, resonance: 0.3,
      fenv_amount: 0, lfo2_rate: o.rate ?? 0.6, lfo2_shape: 1, lfo2_cutoff: 0.7, aenv_attack: 0.01, aenv_decay: 0.46,
      aenv_sustain: 0.85, aenv_release: 0.2, bass_comp: 0.6, volume: 0.45 };
    e.mono.get(dest, 'reese' + JSON.stringify(params), params, { trimDb: MONO_TRIM.reese }).note(t, n, vel, dur);
  },

  reeseSynth(e, dest, t, n, dur, vel, o) {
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
  // ---- genre voices: real-instrument models, still all synthesis ----

  // A plucked string (Karplus-Strong), rendered once per pitch and brightness, then played back. Chords strum:
  // each note a few ms apart. opts: bright 0..1, decay (s), mute (palm-muted: short and dull).
  guitar(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, buf = e.string(n, o.bright ?? 0.6, o.mute ? 0.35 : o.decay ?? 2.2);
    const s = ctx.createBufferSource(), g = ctx.createGain(), at = t + Math.random() * (o.strum ?? 0.018);
    s.buffer = buf;
    const len = o.mute ? Math.min(dur, 0.25) : dur + 0.4;
    g.gain.setValueAtTime(vel * (o.gain ?? 0.55), at);
    g.gain.setTargetAtTime(0.0001, at + len, o.mute ? 0.03 : 0.12);
    const body = lp(ctx, 3000 + (o.bright ?? 0.6) * 4000, 0.5);
    if (o.drive) { const [pre, post] = guitarAmp(ctx, o.drive); s.connect(pre); post.connect(g).connect(dest); }
    else s.connect(body).connect(g).connect(dest);
    s.start(at); s.stop(at + len + 1);
  },
  // A piano: rendered once per pitch and loudness (Engine.pianoNote): stretched partials, two strings a hair
  // apart, a hammer's thump; the damper falls when the note ends.
  piano(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, buf = e.pianoNote(n, vel), s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf;
    g.gain.setValueAtTime(o.gain ?? 0.7, t);
    g.gain.setTargetAtTime(0.0001, t + Math.max(0.12, dur), o.r ?? 0.18);
    s.connect(g).connect(dest);
    s.start(t); s.stop(t + Math.max(0.12, dur) + 1.5);
  },
  // A string ensemble: six saws spread wide, a slow bow (attack), vibrato that comes in late, a soft top.
  strings(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), f = lp(ctx, o.cutoff ?? 3200, 0.4), f2 = lp(ctx, 220, 0.5, 'highpass');
    const end = env(g, t, { a: o.a ?? 0.35, d: 0.6, s: 0.9, r: o.r ?? 0.9, peak: vel * 0.12 }, dur);
    const vib = osc(ctx, 'sine', 5.2, t, end), vg = ctx.createGain();
    vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(o.vibrato ?? 9, t + 0.8);
    vib.connect(vg);
    [-15, -9, -3, 3, 9, 15].forEach((dt, i) => {
      const v = osc(ctx, 'sawtooth', mtof(n) * (i === 5 ? 0.5 : 1), t, end, dt), p = ctx.createStereoPanner();
      p.pan.value = (i / 5 - 0.5) * 1.2; vg.connect(v.detune); v.connect(p).connect(f);
    });
    f.connect(f2).connect(g).connect(dest);
  },
  // A brass section: saws whose filter swells open (the blat) as the pitch scoops up into the note, vibrato.
  brass(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), cut = o.cutoff ?? 2600, f = lp(ctx, cut * 0.25, 1.2), drv = driver(ctx, 0.5);
    const end = env(g, t, { a: o.a ?? 0.03, d: 0.3, s: 0.75, r: o.r ?? 0.15, peak: vel * 0.16 }, dur);
    f.frequency.setValueAtTime(cut * 0.25, t);
    f.frequency.linearRampToValueAtTime(cut * (0.9 + 0.4 * vel), t + 0.07);
    f.frequency.setTargetAtTime(cut * 0.7, t + 0.07, 0.25);
    const vib = osc(ctx, 'sine', 5.5, t, end), vg = ctx.createGain();
    vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(o.vibrato ?? 10, t + 0.5); vib.connect(vg);
    [[-8, -0.4], [0, 0], [8, 0.4]].forEach(([dt, pan]) => {
      const v = osc(ctx, 'sawtooth', mtof(n), t, end, dt - 35), p = ctx.createStereoPanner();
      v.detune.linearRampToValueAtTime(dt, t + 0.05);     // the scoop up into the note
      p.pan.value = pan; vg.connect(v.detune); v.connect(p).connect(f);
    });
    f.connect(drv).connect(g).connect(dest);
  },
  // A drawbar organ: sines at the footages (16' 8' 5 1/3' 4' 2 2/3' 2'), a key click, a rotary speaker's
  // wobble in level and across the field. opts: bars [6 levels 0..8], rotor 'fast' | 'slow'.
  organ(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), end = t + dur + 0.08, fr = mtof(n);
    const bars = o.bars ?? [6, 8, 4, 6, 2, 3], ratios = [0.5, 1, 1.5, 2, 3, 4];
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.08, t + 0.006);
    g.gain.setValueAtTime(vel * 0.08, end - 0.03); g.gain.linearRampToValueAtTime(0.0001, end);
    ratios.forEach((r, i) => {
      if (!bars[i]) return;
      const v = osc(ctx, 'sine', fr * r, t, end + 0.05), vg = ctx.createGain();
      vg.gain.value = bars[i] / 8; v.connect(vg).connect(g);
    });
    const ck = e.noise(t, 0.01), cf = lp(ctx, 2500, 1, 'bandpass'), cg = ctx.createGain();
    cg.gain.setValueAtTime(vel * 0.05, t); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.006);
    ck.connect(cf).connect(cg).connect(dest);
    const rate = o.rotor === 'slow' ? 0.8 : 6.2, rot = osc(ctx, 'sine', rate, t, end + 0.05);
    const am = ctx.createGain(), ad = ctx.createGain(), pan = ctx.createStereoPanner(), pd = ctx.createGain();
    ad.gain.value = 0.25; rot.connect(ad).connect(am.gain); pd.gain.value = 0.6; rot.connect(pd).connect(pan.pan);
    g.connect(am).connect(pan).connect(dest);
  },
  // A choir: two voices a few cents apart through the formants of a vowel (opts.vowel 'ah' | 'oo' | 'eh'),
  // a slow breath in, vibrato.
  choir(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, end = t + dur + (o.r ?? 0.8), g = ctx.createGain();
    env(g, t, { a: o.a ?? 0.25, d: 0.5, s: 0.9, r: o.r ?? 0.8, peak: vel * 1.2 }, dur);
    const F = { ah: [[800, 1], [1150, 0.5], [2900, 0.25]], oo: [[350, 1], [600, 0.4], [2700, 0.1]], eh: [[530, 1], [1850, 0.45], [2500, 0.25]] }[o.vowel ?? 'ah'];
    const src = ctx.createGain(), vib = osc(ctx, 'sine', 5, t, end), vg = ctx.createGain();
    vg.gain.value = 14; vib.connect(vg);
    [-6, 6].forEach((dt) => { const v = osc(ctx, 'sawtooth', mtof(n), t, end, dt); vg.connect(v.detune); v.connect(src); });
    for (const [fq, amp] of F) {
      const bp = lp(ctx, fq, 8, 'bandpass'), a = ctx.createGain();
      a.gain.value = amp * 0.35; src.connect(bp).connect(a).connect(g);
    }
    const breath = e.noise(t, dur + 0.5), bf = lp(ctx, F[1][0], 3, 'bandpass'), bg = ctx.createGain();
    bg.gain.value = vel * 0.01; breath.connect(bf).connect(bg).connect(g);
    g.connect(dest);
  },
  // An 808 bass: a sine that drops into its note from above, rings long, and is pushed into drive.
  bass808(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, g = ctx.createGain(), drv = driver(ctx, o.drive ?? 1.2), fr = mtof(n);
    const dec = o.decay ?? 1.2, end = t + Math.min(dur, dec) + 0.2;
    const v = osc(ctx, 'sine', fr * (o.glide ?? 1.5), t, end);
    v.frequency.exponentialRampToValueAtTime(fr, t + 0.05);
    g.gain.setValueAtTime(vel * 0.4, t);
    g.gain.setTargetAtTime(0.0001, t + Math.min(dur, dec) * 0.7, dec * 0.25);
    v.connect(drv).connect(g).connect(dest);
    const ck = osc(ctx, 'triangle', fr * 4, t, t + 0.03), cg = ctx.createGain();
    cg.gain.setValueAtTime(vel * 0.15, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.02);
    ck.connect(cg).connect(dest);
  },
  // Toms: a sine dropping in pitch, a skin's noise; opts.pitch the start (Hz): low 90, mid 140, high 200.
  tom(e, dest, t, _n, _d, vel, o) {
    const { ctx } = e, p = o.pitch ?? 140, v = osc(ctx, 'sine', p * 1.6, t, t + 0.6), g = ctx.createGain();
    v.frequency.exponentialRampToValueAtTime(p, t + 0.08);
    g.gain.setValueAtTime(vel * 0.75, t); g.gain.exponentialRampToValueAtTime(0.001, t + (o.decay ?? 0.45));
    v.connect(g).connect(dest);
    const nz = e.noise(t, 0.05), nf = lp(ctx, p * 6, 1, 'bandpass'), ng = ctx.createGain();
    ng.gain.setValueAtTime(vel * 0.15, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    nz.connect(nf).connect(ng).connect(dest);
  },
  // A rimshot: a hard, short knock and click.
  rim(e, dest, t, _n, _d, vel) {
    const { ctx } = e, v = osc(ctx, 'triangle', 1700, t, t + 0.05), g = ctx.createGain();
    g.gain.setValueAtTime(vel * 0.45, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    v.connect(g).connect(dest);
    const nz = e.noise(t, 0.02), nf = lp(ctx, 3500, 2, 'bandpass'), ng = ctx.createGain();
    ng.gain.setValueAtTime(vel * 0.4, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.015);
    nz.connect(nf).connect(ng).connect(dest);
  },
  // An 808 cowbell: two square waves a fifth-ish apart, through a band-pass. opts.pitched plays the note (phonk's
  // cowbell melodies): the pair moved so the lower square is the note, the band-pass following.
  cowbell(e, dest, t, n, _d, vel, o = {}) {
    const k = o.pitched && n ? (440 * Math.pow(2, (n - 69) / 12)) / 540 : 1;
    const { ctx } = e, f = lp(ctx, 900 * k, 3, 'bandpass'), g = ctx.createGain();
    for (const fq of [540, 800]) osc(ctx, 'square', fq * k, t, t + 0.4).connect(f);
    g.gain.setValueAtTime(vel * 0.3, t); g.gain.exponentialRampToValueAtTime(0.06 * vel, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    f.connect(g).connect(dest);
  },
  // A conga: a tuned skin with a slap; opts.pitch (Hz), 'slap' for the open slap.
  conga(e, dest, t, _n, _d, vel, o) {
    const { ctx } = e, p = o.pitch ?? 220, v = osc(ctx, 'sine', p * 1.15, t, t + 0.4), g = ctx.createGain();
    v.frequency.exponentialRampToValueAtTime(p, t + 0.03);
    g.gain.setValueAtTime(vel * 0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + (o.slap ? 0.12 : 0.28));
    v.connect(g).connect(dest);
    const nz = e.noise(t, 0.03), nf = lp(ctx, o.slap ? 3000 : 1500, 1.5, 'bandpass'), ng = ctx.createGain();
    ng.gain.setValueAtTime(vel * (o.slap ? 0.4 : 0.15), t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.025);
    nz.connect(nf).connect(ng).connect(dest);
  },
  // Cymbals, rendered once (Engine.cymbal): a crash that washes, a ride that pings.
  crash(e, dest, t, _n, _d, vel) {
    const { ctx } = e, s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = e.cymbals.crash; g.gain.value = vel * 0.5;
    s.connect(g).connect(dest); s.start(t);
  },
  ride(e, dest, t, _n, _d, vel) {
    const { ctx } = e, s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = e.cymbals.ride; g.gain.value = vel * 0.4;
    s.connect(g).connect(dest); s.start(t);
  },
  // Build and drop effects (song.js fx): white noise rising (uplifter) or falling (downlifter) through a
  // sweeping band-pass over `dur`; an impact: a deep boom and a burst.
  uplifter(e, dest, t, _n, dur, vel) {
    const { ctx } = e, ns = e.noise(t, dur + 0.2), f = lp(ctx, 300, 2.5, 'bandpass'), g = ctx.createGain();
    f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(9000, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel * 0.35, t + dur); g.gain.setTargetAtTime(0.0001, t + dur, 0.04);
    ns.connect(f).connect(g).connect(dest);
  },
  downlifter(e, dest, t, _n, dur, vel) {
    const { ctx } = e, ns = e.noise(t, dur + 0.2), f = lp(ctx, 8000, 2, 'bandpass'), g = ctx.createGain();
    f.frequency.setValueAtTime(8000, t); f.frequency.exponentialRampToValueAtTime(200, t + dur);
    g.gain.setValueAtTime(vel * 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    ns.connect(f).connect(g).connect(dest);
  },
  impact(e, dest, t, _n, _d, vel) {
    const { ctx } = e, v = osc(ctx, 'sine', 90, t, t + 1.6), g = ctx.createGain(), drv = driver(ctx, 1);
    v.frequency.exponentialRampToValueAtTime(38, t + 0.4);
    g.gain.setValueAtTime(vel * 0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
    v.connect(drv).connect(g).connect(dest);
    const ns = e.noise(t, 0.6), nf = lp(ctx, 1200, 0.7), ng = ctx.createGain();
    ng.gain.setValueAtTime(vel * 0.4, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    ns.connect(nf).connect(ng).connect(dest);
  },
  // ---- the X0X instruments (js/x0x.js): Charles Vestal's engines, as on the FM-1 ----
  // The TB-303 (Open303, with the Devilfish ranges). One per channel, monophonic: a note that starts before the last
  // one's gate closes slides into it, as on the box (or opts.slide forces it). Knobs 0..1: cutoff (314-2394 Hz),
  // reso, envmod, decay (200-2000 ms), accent, drive (0 off), slideTime, accDecay; wave 'saw' | 'square'; driveType
  // 'soft' | 'rat'; volume (0..1, 0.75 the unit's default). Velocity 0.95 or more is an accent.
  tb303(e, dest, t, n, dur, vel, o) {
    if (!e.x0x) return INST.acidSynth(e, dest, t, n, dur, vel, {});
    const x = e.x0x.get(dest, 'tb303', o._slot ?? o);
    const K = [['Cutoff', o.cutoff ?? 0.5], ['Reso', o.reso ?? 0.6], ['EnvMod', o.envmod ?? 0.5], ['Decay', o.decay ?? 0.3],
      ['Accent', o.accent ?? 0.6], ['Wave', o.wave === 'square' ? 1 : 0], ['Volume', o.volume ?? 0.75], ['Drive', o.drive ?? 0],
      ['DrvTyp', o.driveType === 'rat' ? 2 : 1], ['Slide', o.slideTime ?? 0.17], ['AccDec', o.accDecay ?? 0.055]];
    for (const [k, v] of K) x.knob(t, 0, k, v);
    const slide = o.slide ?? x.gateUntil > t + 0.002;
    x.post([{ t, op: 'on', note: n, accent: vel >= 0.95, slide, cancel: slide ? x.gateUntil : null }, { t: t + dur, op: 'off' }]);
    x.gateUntil = t + dur;
  },
  // The TR-808 and TR-909 (X0X's 8W8 and 9W9 ports). opts.voice: bd sd lt mt ht rs cp cb cy oh ch (808); bd sd lt mt
  // ht rs cp ch oh cr rd (909); a hat with opts.open plays open. Knobs (0..1) by their X0X names, lower-cased:
  // tune, decay, level, tone, snappy, attack, ... (opts.knobs: { Name: v } for any other). One kit per channel, so
  // its hats choke each other. Velocity: 'X' (1) an accent; the kit's gain sets the level knob.
  tr808(e, dest, t, n, dur, vel, o) { drumMachine(e, dest, t, vel, o, 'tr808'); },
  tr909(e, dest, t, n, dur, vel, o) { drumMachine(e, dest, t, vel, o, 'tr909'); },
  // ---- dance-music voices ----
  // A TB-303 acid line: one saw (or square) through two resonant low-passes, a filter envelope that snaps shut,
  // drive. Accents (velocity 1: a '!' note) open it further and squelch harder. opts: cutoff, q, env, decay,
  // drive, wave.
  acidSynth(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, acc = vel >= 0.95, cut = o.cutoff ?? 380, len = Math.max(0.06, dur), end = t + len + 0.12;
    const f1 = lp(ctx, cut, (o.q ?? 14) * (acc ? 1.25 : 1)), f2 = lp(ctx, cut, 2), drv = driver(ctx, o.drive ?? 1.4), g = ctx.createGain();
    const top = Math.min(16000, cut * (o.env ?? 7) * (acc ? 1.8 : 1));
    for (const f of [f1, f2]) { f.frequency.setValueAtTime(top, t); f.frequency.setTargetAtTime(cut, t, (o.decay ?? 0.14) / (acc ? 2.2 : 3)); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.24, t + 0.003);
    g.gain.setValueAtTime(vel * 0.24, t + len); g.gain.setTargetAtTime(0.0001, t + len, 0.012);
    osc(ctx, o.wave ?? 'sawtooth', mtof(n), t, end).connect(f1);
    f1.connect(f2).connect(drv).connect(g).connect(dest);
  },
  // The dirty electro-house bass: detuned saws and a square, a resonant filter that barks open on each note (or
  // wobbles: opts.wobble Hz), hard distortion, the fizz cut off; a clean sine under it for the weight.
  electro(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, fr = mtof(n), cut = o.cutoff ?? 700, end = t + dur + 0.1;
    const f = lp(ctx, cut, o.q ?? 9), pre = ctx.createGain(), drv = driver(ctx, o.drive ?? 2.5), tame = lp(ctx, o.top ?? 4200, 0.7), g = ctx.createGain();
    pre.gain.value = 3;
    env(g, t, { a: 0.003, d: 0.2, s: 0.85, r: 0.04, peak: vel * 0.13 }, dur);
    f.frequency.setValueAtTime(Math.min(16000, cut * (o.env ?? 5)), t); f.frequency.setTargetAtTime(cut, t, o.decay ?? 0.07);
    if (o.wobble) { const w = osc(ctx, 'sine', o.wobble, t, end), wg = ctx.createGain(); wg.gain.value = cut * 0.9; w.connect(wg).connect(f.frequency); }
    for (const dt of [-14, 14]) osc(ctx, 'sawtooth', fr, t, end, dt).connect(f);
    osc(ctx, 'square', fr * 2, t, end, 5).connect(f);
    f.connect(pre).connect(drv).connect(tame).connect(g).connect(dest);
    const s = ctx.createGain();
    env(s, t, { a: 0.003, d: 0.2, s: 0.9, r: 0.04, peak: vel * (o.sub ?? 0.3) }, dur);
    osc(ctx, 'sine', fr, t, end).connect(s).connect(dest);
  },
  // A dubstep growl / wobble bass: saws and an FM grind through a resonant low-pass and a talking formant, both
  // swung by one wave `wubs` times across the note (so it's in time at any tempo), crushed by distortion; a
  // clean sub under. opts: wubs, lo/hi (the filter's swing, Hz), fm (the grind), drive, shape ('sine', 'square',
  // 'sawtooth': the wobble's shape), sub.
  wub(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, fr = mtof(n), end = t + dur + 0.05, rate = (o.wubs ?? 2) / Math.max(0.05, dur);
    const lo = o.lo ?? 180, hi = o.hi ?? 2600, src = ctx.createGain();
    const mod = osc(ctx, 'sine', fr * (o.ratio ?? 1), t, end), mi = ctx.createGain(); mi.gain.value = fr * (o.fm ?? 1.5);
    for (const dt of [-12, 12]) { const v = osc(ctx, 'sawtooth', fr, t, end, dt); mod.connect(mi).connect(v.frequency); v.connect(src); }
    const sq = osc(ctx, 'square', fr / 2, t, end), sg = ctx.createGain(); sg.gain.value = 0.5; sq.connect(sg).connect(src);
    const f = lp(ctx, (lo + hi) / 2, o.q ?? 7), form = lp(ctx, 900, 4, 'bandpass'), fg = ctx.createGain(), dry = ctx.createGain(), sum = ctx.createGain();
    fg.gain.value = 2.2; dry.gain.value = 0.7;
    const lfo = ctx.createOscillator(); lfo.type = o.shape ?? 'sine'; lfo.frequency.value = rate; lfo.start(t); lfo.stop(end);
    const d1 = ctx.createGain(), d2 = ctx.createGain(); d1.gain.value = (hi - lo) / 2; d2.gain.value = 500;
    lfo.connect(d1).connect(f.frequency); lfo.connect(d2).connect(form.frequency);
    src.connect(f); f.connect(dry).connect(sum); f.connect(form).connect(fg).connect(sum);
    const pre = ctx.createGain(), tame = lp(ctx, o.top ?? 7000, 0.7), g = ctx.createGain();
    pre.gain.value = 3;
    env(g, t, { a: 0.004, d: 0.1, s: 0.9, r: 0.04, peak: vel * 0.14 }, dur);
    sum.connect(pre).connect(driver(ctx, o.drive ?? 3)).connect(tame).connect(g).connect(dest);
    const s = ctx.createGain();
    env(s, t, { a: 0.004, d: 0.2, s: 0.9, r: 0.04, peak: vel * (o.sub ?? 0.32) }, dur);
    osc(ctx, 'sine', fr / (o.subOct ?? 1), t, end).connect(s).connect(dest);
  },
  // The Melbourne-bounce lead: a squeaky, rubbery pluck. A saw and a narrow pulse dive into the note from above,
  // a screaming resonant filter snaps shut, a whistle on top. opts: dive (semitones), q, decay, len.
  bounce(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, fr = mtof(n), len = Math.min(dur, o.len ?? 0.3), end = t + len + 0.15;
    const f = lp(ctx, fr * 3, o.q ?? 11), g = ctx.createGain(), drv = driver(ctx, 0.9), dive = 2 ** ((o.dive ?? 7) / 12);
    env(g, t, { a: 0.002, d: o.decay ?? 0.14, s: 0.35, r: 0.06, peak: vel * 0.2 }, len);
    f.frequency.setValueAtTime(Math.min(16000, fr * 14), t); f.frequency.setTargetAtTime(fr * 2.5, t, (o.decay ?? 0.14) / 3);
    const saw = osc(ctx, 'sawtooth', fr * dive, t, end), pul = ctx.createOscillator();
    pul.setPeriodicWave(pulseWave(ctx, 0.2)); pul.frequency.setValueAtTime(fr * dive, t); pul.start(t); pul.stop(end);
    for (const v of [saw, pul]) { v.frequency.exponentialRampToValueAtTime(fr, t + 0.035); v.connect(f); }
    f.connect(drv).connect(g).connect(dest);
    const wh = osc(ctx, 'sine', fr * 2 * dive, t, end), wg = ctx.createGain();
    wh.frequency.exponentialRampToValueAtTime(fr * 2, t + 0.03);
    env(wg, t, { a: 0.002, d: 0.1, s: 0.2, r: 0.05, peak: vel * 0.05 }, len);
    wh.connect(wg).connect(dest);
  },
  // The hardstyle screech: a stack of saws bent up into the note, a formant sweeping through them, and a lot of
  // distortion. opts: bend (cents), sweep (Hz the formant opens to), drive.
  screech(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, fr = mtof(n), end = t + dur + 0.1, src = ctx.createGain();
    [-25, -10, 0, 10, 25].forEach((dt) => {
      const v = osc(ctx, 'sawtooth', fr, t, end, dt - (o.bend ?? 250));
      v.detune.linearRampToValueAtTime(dt, t + 0.07); v.connect(src);
    });
    const form = lp(ctx, 700, 3, 'bandpass'), body = lp(ctx, fr * 1.5, 0.7, 'highpass'), pre = ctx.createGain(), tame = lp(ctx, 7500, 0.6), g = ctx.createGain();
    form.frequency.setValueAtTime(600, t); form.frequency.exponentialRampToValueAtTime(o.sweep ?? 2600, t + Math.min(0.25, dur));
    pre.gain.value = 6;
    env(g, t, { a: 0.005, d: 0.2, s: 0.85, r: 0.06, peak: vel * 0.11 }, dur);
    src.connect(body).connect(form).connect(pre).connect(driver(ctx, o.drive ?? 3.5)).connect(tame).connect(g).connect(dest);
  },
  // A hardstyle / hardcore kick: a sine falling from high onto a tuned note, pushed into heavy distortion so the
  // tail rings as a tone (the "tok"), a click on top. opts: note (Hz of the tail), decay, drive.
  hardkick(e, dest, t, _n, _d, vel, o) {
    const { ctx } = e, note = o.note ?? 55, dec = o.decay ?? 0.42, v = osc(ctx, 'sine', 320, t, t + dec + 0.1), g = ctx.createGain();
    v.frequency.exponentialRampToValueAtTime(note * 1.6, t + 0.02); v.frequency.exponentialRampToValueAtTime(note, t + 0.09);
    g.gain.setValueAtTime(vel, t); g.gain.setValueAtTime(vel, t + dec * 0.6); g.gain.exponentialRampToValueAtTime(0.001, t + dec);
    const pre = ctx.createGain(), tame = lp(ctx, 6500, 0.7), out = ctx.createGain();
    pre.gain.value = 4; out.gain.setValueAtTime(0.42, t);
    choke(e, dest, out, t, t + dec + 0.1, 0.42);
    v.connect(g).connect(pre).connect(driver(ctx, o.drive ?? 3.5)).connect(tame).connect(out).connect(dest);
    const ck = e.noise(t, 0.01), cf = lp(ctx, 3000, 0.7, 'highpass'), cg = ctx.createGain();
    cg.gain.setValueAtTime(vel * 0.5, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.006);
    ck.connect(cf).connect(cg).connect(dest);
  },
  // Hardstyle's reverse bass: the kick's distorted tone swelling up on the off-beat and cut dead. opts: note
  // (Hz), len (s), drive.
  revbass(e, dest, t, _n, _d, vel, o) {
    const { ctx } = e, len = o.len ?? 0.2, v = osc(ctx, 'sine', o.note ?? 55, t, t + len + 0.02), g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel, t + len); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.01);
    const pre = ctx.createGain(), tame = lp(ctx, 4000, 0.7), out = ctx.createGain();
    pre.gain.value = 4; out.gain.value = 0.35;
    v.connect(g).connect(pre).connect(driver(ctx, o.drive ?? 3)).connect(tame).connect(out).connect(dest);
  },
  // The rave hoover: detuned saws an octave apart swooping up into the note from below, through a warm low-pass
  // (give its bus chorus). opts: swoop (cents), cutoff.
  // The hoover: SUPERSAW's two seven-saw stacks, the second an octave down, through the Juno chorus, the mod
  // envelope swooping the pitch up into the note.
  hoover(e, dest, t, n, dur, vel, o) {
    if (!e.mono || o.synth) return INST.hooverSynth(e, dest, t, n, dur, vel, o);
    const params = { ...MH.supersaw, osc2_semi: -12, detune: 0.5, chorus: 3, chorus_mix: 0.7, cutoff: o.cutoff ?? 3200, resonance: 0.2,
      drive: 0.25, fenv_amount: 0.5, fenv_attack: 0.01, aenv_attack: 0.01, aenv_decay: 0.7, aenv_sustain: 0.8, aenv_release: 0.26,
      mod1_src: 5, mod1_dst: 1, mod1_amount: -(o.swoop ?? 700) / 2400, menv_attack: 0.001, menv_decay: 0.41, menv_sustain: 0, menv_release: 0.1 };
    e.mono.get(dest, 'hoover' + JSON.stringify(params), params, { poly: true, trimDb: MONO_TRIM.hoover }).note(t, n, vel, dur);
  },

  hooverSynth(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, fr = mtof(n), end = t + dur + 0.2, f = lp(ctx, o.cutoff ?? 3200, 1), g = ctx.createGain();
    env(g, t, { a: 0.01, d: 0.3, s: 0.8, r: 0.15, peak: vel * 0.13 }, dur);
    for (const [mul, dt] of [[1, -22], [1, 22], [0.5, 0], [0.5, 9], [2, -5]]) {
      const v = osc(ctx, 'sawtooth', fr * mul, t, end, dt - (o.swoop ?? 700));
      v.detune.setTargetAtTime(dt, t, 0.06); v.connect(f);
    }
    f.connect(driver(ctx, 0.8)).connect(g).connect(dest);
  },
  // A talk box: a buzzy saw and square "spoken" through two formants that move from oo to ah on every note (the
  // French-house robot voice). opts: from, to ('oo' 'oh' 'ah' 'eh' 'ee'), glide (s).
  talkbox(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, fr = mtof(n), end = t + dur + 0.12, src = ctx.createGain(), sum = ctx.createGain(), g = ctx.createGain();
    const V = { oo: [300, 870], oh: [500, 900], ah: [750, 1150], eh: [550, 1800], ee: [280, 2250] }, A = V[o.from ?? 'oo'], B = V[o.to ?? 'ah'];
    osc(ctx, 'sawtooth', fr, t, end).connect(src);
    const sq = osc(ctx, 'square', fr, t, end, 6), sg = ctx.createGain(); sg.gain.value = 0.5; sq.connect(sg).connect(src);
    [0, 1].forEach((k) => {
      const bp = lp(ctx, A[k], 7, 'bandpass'), a = ctx.createGain();
      bp.frequency.setValueAtTime(A[k], t); bp.frequency.exponentialRampToValueAtTime(B[k], t + (o.glide ?? 0.12));
      a.gain.value = k ? 2 : 3; src.connect(bp).connect(a).connect(sum);
    });
    env(g, t, { a: 0.008, d: 0.2, s: 0.8, r: 0.08, peak: vel * 0.3 }, dur);
    sum.connect(driver(ctx, 0.6)).connect(g).connect(dest);   // (0.6: buzz, not grit)
  },

  // ---- jazz-age voices (electro swing) ----
  // A trumpet: a saw and a narrow pulse scooping up into the note, its brightness blooming with the breath, late
  // vibrato, a breath of air. opts.mute: 'open' (bright, a bell's ring), 'harmon' (the buzzy, nasal Harmon mute
  // of the old records), 'wah' (a plunger opening on every note: wah). opts: scoop (cents), vibrato, a, r.
  trumpet(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, fr = mtof(n), mute = o.mute ?? 'open', end = t + dur + (o.r ?? 0.12) + 0.1;
    const g = ctx.createGain(), src = ctx.createGain(), drv = driver(ctx, 0.6);
    env(g, t, { a: o.a ?? 0.025, d: 0.25, s: 0.8, r: o.r ?? 0.12, peak: vel * 0.2 }, dur);
    const vib = osc(ctx, 'sine', 5.8, t, end), vg = ctx.createGain();
    vg.gain.setValueAtTime(0, t); vg.gain.setValueAtTime(0, t + 0.18); vg.gain.linearRampToValueAtTime(o.vibrato ?? 14, t + 0.5); vib.connect(vg);
    const saw = osc(ctx, 'sawtooth', fr, t, end), pul = ctx.createOscillator();
    pul.setPeriodicWave(pulseWave(ctx, 0.3)); pul.frequency.setValueAtTime(fr, t); pul.detune.value = 4; pul.start(t); pul.stop(end);
    for (const v of [saw, pul]) {
      v.detune.setValueAtTime(-(o.scoop ?? 70), t); v.detune.linearRampToValueAtTime(0, t + 0.06);
      vg.connect(v.detune); v.connect(src);
    }
    const bright = lp(ctx, fr * 2, 0.9);               // the breath opening the tone
    bright.frequency.setValueAtTime(fr * 1.5, t);
    bright.frequency.linearRampToValueAtTime(Math.min(15000, fr * (mute === 'open' ? 10 : 7) * (0.7 + 0.5 * vel)), t + 0.05);
    bright.frequency.setTargetAtTime(Math.min(12000, fr * (mute === 'open' ? 7 : 5)), t + 0.05, 0.2);
    let tail = src.connect(bright);
    if (mute === 'harmon') {
      const hpf = lp(ctx, 900, 0.9, 'highpass'), buzz = lp(ctx, 1900, 2.5, 'peaking'), nose = lp(ctx, 3600, 3, 'peaking');
      buzz.gain.value = 12; nose.gain.value = 7;
      tail = tail.connect(hpf).connect(buzz).connect(nose);
    } else if (mute === 'wah') {
      const w = lp(ctx, 500, 5, 'bandpass'), mk = ctx.createGain(); mk.gain.value = 2.2;
      w.frequency.setValueAtTime(450, t); w.frequency.exponentialRampToValueAtTime(1900, t + 0.14);
      w.frequency.setTargetAtTime(1300, t + 0.14, 0.15);
      tail = tail.connect(w).connect(mk);
    } else {
      const bell = lp(ctx, 1250, 1.2, 'peaking'); bell.gain.value = 5;
      tail = tail.connect(bell);
    }
    tail.connect(drv).connect(g).connect(dest);
    const air = e.noise(t, dur + 0.2), af = lp(ctx, 2600, 1.5, 'bandpass'), ag = ctx.createGain();
    ag.gain.setValueAtTime(vel * 0.03, t); ag.gain.setTargetAtTime(vel * 0.008, t + 0.04, 0.06); ag.gain.setTargetAtTime(0.0001, t + dur, 0.05);
    air.connect(af).connect(ag).connect(dest);
  },
  // A clarinet: a hollow square (its odd harmonics: the reed in a closed pipe), the woody top rolled off, a little
  // vibrato and breath. opts: a, r, vibrato, dark (0..1).
  clarinet(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, fr = mtof(n), end = t + dur + (o.r ?? 0.15) + 0.1, g = ctx.createGain();
    env(g, t, { a: o.a ?? 0.03, d: 0.2, s: 0.85, r: o.r ?? 0.15, peak: vel * 0.2 }, dur);
    const vib = osc(ctx, 'sine', 5, t, end), vg = ctx.createGain();
    vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(o.vibrato ?? 8, t + 0.5); vib.connect(vg);
    const f = lp(ctx, Math.min(9000, fr * (6 - 3 * (o.dark ?? 0.3))), 0.8), wood = lp(ctx, 1500, 1, 'peaking'), drv = driver(ctx, 0.4);
    wood.gain.value = 4;
    f.frequency.setValueAtTime(fr * 2, t); f.frequency.linearRampToValueAtTime(Math.min(9000, fr * (6 - 3 * (o.dark ?? 0.3))), t + 0.04);
    for (const [duty, dt] of [[0.5, 0], [0.46, 6]]) {
      const v = ctx.createOscillator(); v.setPeriodicWave(pulseWave(ctx, duty));
      v.frequency.setValueAtTime(fr, t); v.detune.value = dt; v.start(t); v.stop(end);
      vg.connect(v.detune); v.connect(f);
    }
    f.connect(wood).connect(drv).connect(g).connect(dest);
    const air = e.noise(t, dur + 0.2), af = lp(ctx, fr * 3, 2, 'bandpass'), ag = ctx.createGain();
    ag.gain.setValueAtTime(vel * 0.04, t); ag.gain.setTargetAtTime(vel * 0.012, t + 0.05, 0.05); ag.gain.setTargetAtTime(0.0001, t + dur, 0.05);
    air.connect(af).connect(ag).connect(dest);
  },
  // An upright bass: a plucked string (Karplus-Strong, Engine.string), dark and short, a wooden body's boom, the
  // finger's slap. opts: bright, decay.
  upright(e, dest, t, n, dur, vel, o) {
    const { ctx } = e, buf = e.string(n, o.bright ?? 0.3, o.decay ?? 1.1), s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf;
    const body = lp(ctx, 110, 1.2, 'peaking'), top = lp(ctx, 1600, 0.6); body.gain.value = 6;
    g.gain.setValueAtTime(vel * 0.75, t); g.gain.setTargetAtTime(0.0001, t + Math.max(0.1, dur), 0.06);
    s.connect(body).connect(top).connect(g).connect(dest);
    s.start(t); s.stop(t + Math.max(0.1, dur) + 0.5);
    const th = osc(ctx, 'sine', mtof(n) * 2, t, t + 0.06), tg = ctx.createGain();
    tg.gain.setValueAtTime(vel * 0.12, t); tg.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    th.connect(tg).connect(dest);
  },
  // A turntable scratch (big beat, hip hop): a record pushed and pulled under the needle, noise and a buzz
  // sweeping up and down. A drums voice; opts.len (s), strokes.
  scratch(e, dest, t, _n, _d, vel, o) {
    const { ctx } = e, len = o.len ?? 0.2, k = o.strokes ?? 2;
    const v = osc(ctx, 'sawtooth', 200, t, t + len + 0.05), ns = e.noise(t, len), ng = ctx.createGain(), mix = ctx.createGain();
    const bp = lp(ctx, 1200, 1.4, 'bandpass'), drv = driver(ctx, 1.2), g = ctx.createGain();
    ng.gain.value = 0.7; v.connect(mix); ns.connect(ng).connect(mix);
    g.gain.setValueAtTime(0.0001, t);
    for (let i = 0; i < k; i++) {
      const a = t + (i * len) / k, z = a + len / k, fwd = i % 2 === 0;
      v.frequency.setValueAtTime(fwd ? 140 : 900, a); v.frequency.exponentialRampToValueAtTime(fwd ? 900 : 140, z);
      bp.frequency.setValueAtTime(fwd ? 500 : 2800, a); bp.frequency.exponentialRampToValueAtTime(fwd ? 2800 : 500, z);
      g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(vel * 0.4, a + 0.008);
      g.gain.setValueAtTime(vel * 0.4, z - 0.01); g.gain.linearRampToValueAtTime(0.0001, z);
    }
    mix.connect(bp).connect(drv).connect(g).connect(dest);
  },
  // ---- The backing's moves (song.js fx), on the music's own path, not sounds of their own:
  // gap: the backing cut dead (the breath before a drop); the player's notes and the room's tail go on
  gap(e, _dest, t, _n, dur) {
    const g = e.musicCut.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(1, t); g.linearRampToValueAtTime(0, t + 0.008);
    g.setValueAtTime(0, t + dur - 0.004); g.linearRampToValueAtTime(1, t + dur);
  },
  // stutter: the backing chopped, faster and faster (eighths, sixteenths, thirty-seconds) into the next section
  stutter(e, _dest, t, _n, dur) {
    const g = e.musicCut.gain, third = dur / 3;
    g.cancelScheduledValues(t);
    [2, 4, 8].forEach((k, part) => {
      for (let i = 0; i < k; i++) {
        const a = t + part * third + (i * third) / k, len = third / k;
        g.setTargetAtTime(1, a, 0.0015); g.setTargetAtTime(0, a + len * 0.55, 0.0015);   // (edges over a few ms: instant ones click)
      }
    });
    g.setTargetAtTime(1, t + dur, 0.0015);
  },
  // tapestop: the backing slows to a stop (its delay bending longer: the pitch falls to nothing), then snaps back
  tapestop(e, _dest, t, _n, dur) {
    const T = Math.min(dur, 1.9), d = e.musicTape.delayTime, g = e.musicCut.gain, f = e.musicLp.frequency, n = 48;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * T; curve[i] = Math.min(1.15, (x * x) / (2 * T)); }   // pitch 1 - x/T
    d.cancelScheduledValues(t); d.setValueAtTime(0, t); d.setValueCurveAtTime(curve, t + 0.001, T); d.setValueAtTime(0, t + T + 0.01);
    g.cancelScheduledValues(t); g.setValueAtTime(1, t + T * 0.7); g.linearRampToValueAtTime(0, t + T); g.setValueAtTime(0, t + T + 0.012); g.linearRampToValueAtTime(1, t + T + 0.016);
    f.cancelScheduledValues(t); f.setValueAtTime(20000, t); f.exponentialRampToValueAtTime(700, t + T); f.setValueAtTime(20000, t + T + 0.01);
  },
  // dive: the backing goes under water (its low-pass closing), back up dry on the downbeat
  dive(e, _dest, t, _n, dur) {
    const f = e.musicLp.frequency;
    f.cancelScheduledValues(t); f.setValueAtTime(20000, t); f.exponentialRampToValueAtTime(320, t + dur); f.setValueAtTime(20000, t + dur);
  },

  // ---- Ear candy (voices: as fx, or in a drum kit)
  // a reverse cymbal: air swelling up to the downbeat and stopping dead on it
  revswell(e, dest, t, _n, dur, vel) {
    const { ctx } = e, ns = e.noise(t, dur + 0.05), hp = lp(ctx, 2500, 0.7, 'highpass'), bp = lp(ctx, 3000, 0.9, 'bandpass'), g = ctx.createGain();
    bp.frequency.setValueAtTime(2000, t); bp.frequency.exponentialRampToValueAtTime(9000, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel * 0.55, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.004);
    ns.connect(hp).connect(bp).connect(g).connect(dest);
  },
  // a crowd's "HEY!": three throats, a vowel sliding eh to ay, a breath of noise, slightly apart
  shout(e, dest, t, _n, _dur, vel, o) {
    const { ctx } = e, len = o.len ?? 0.2, out = ctx.createGain(), drv = driver(ctx, 1.2);
    out.gain.value = vel * 0.5; out.connect(dest);
    [[0, 0, 196], [0.012, 18, 247], [0.022, -14, 165]].forEach(([dt, cents, f0]) => {
      const at = t + dt, end = at + len + 0.05, src = ctx.createGain(), g = ctx.createGain();
      const v = osc(ctx, 'sawtooth', f0 * 1.15, at, end, cents); v.frequency.exponentialRampToValueAtTime(f0 * 0.85, at + len);
      v.connect(src);
      const ns = e.noise(at, len + 0.05), ng = ctx.createGain(); ng.gain.value = 0.25; ns.connect(ng).connect(src);
      const sum = ctx.createGain();
      [[550, 680], [1800, 2100]].forEach(([fa, fb]) => {
        const bp = lp(ctx, fa, 6, 'bandpass'); bp.frequency.linearRampToValueAtTime(fb, at + len); src.connect(bp).connect(sum);
      });
      g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(1, at + 0.012); g.gain.setTargetAtTime(0.0001, at + len * 0.6, len * 0.25);
      sum.connect(g).connect(drv);
    });
    drv.connect(out);
  },
  // an air horn: brassy squares scooping up into a blast (dur: how long), a dancehall staple
  airhorn(e, dest, t, _n, dur, vel) {
    const { ctx } = e, len = Math.max(0.12, dur), end = t + len + 0.05, src = ctx.createGain(), bp = lp(ctx, 1600, 1.2, 'bandpass'), drv = driver(ctx, 2), g = ctx.createGain();
    for (const [f, dt] of [[466, 0], [466, 14], [698, -8], [932, 6]]) {
      const v = osc(ctx, 'square', f * 0.9, t, end, dt); v.frequency.exponentialRampToValueAtTime(f, t + 0.04); v.connect(src);
    }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.18, t + 0.01); g.gain.setValueAtTime(vel * 0.18, t + len - 0.02); g.gain.linearRampToValueAtTime(0.0001, t + len);
    src.connect(bp).connect(drv).connect(g).connect(dest);
  },
  // a laser zap: a resonant square diving from the top
  laser(e, dest, t, _n, _dur, vel, o) {
    const { ctx } = e, len = o.len ?? 0.22, v = osc(ctx, 'square', o.from ?? 2600, t, t + len + 0.05), f = lp(ctx, 3000, 8), g = ctx.createGain();
    v.frequency.exponentialRampToValueAtTime(o.to ?? 110, t + len); f.frequency.exponentialRampToValueAtTime(300, t + len);
    g.gain.setValueAtTime(vel * 0.16, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    v.connect(f).connect(g).connect(dest);
  },

  // The build's filter sweep (song.js fx: sweep): the whole backing thins from the bottom up, then the drop
  // comes back full. Moves the music's own high-pass, not a sound of its own.
  sweep(e, _dest, t, _n, dur) {
    const f = e.musicHp.frequency;
    f.cancelScheduledValues(t);
    f.setValueAtTime(20, t);
    f.exponentialRampToValueAtTime(1100, t + dur);
    f.setValueAtTime(20, t + dur);
  },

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
// An acid line is the TB-303 (X0X's), its old synth knobs read as the box's: cutoff (Hz: where the filter rests),
// q (resonance), env (how far the filter opens, as a multiple), decay (s), drive, wave. The synth acid where the
// X0X instruments can't play.
const acidKnobs = new WeakMap();
INST.acid = (e, dest, t, n, dur, vel, o) => {
  if (!e.x0x) return INST.acidSynth(e, dest, t, n, dur, vel, o);
  let k = acidKnobs.get(o);
  if (!k) {
    const c = (v) => Math.min(1, Math.max(0, v));
    k = { _slot: o, wave: o.wave, cutoff: c(Math.log((o.cutoff ?? 380) / 314) / Math.log(2394 / 314)), reso: c(((o.q ?? 14) - 4) / 14),
      envmod: c(Math.log(o.env ?? 7) / Math.log(12)), decay: c(Math.log(Math.max(200, (o.decay ?? 0.14) * 1000) / 200) / Math.log(10)),
      drive: c(((o.drive ?? 1.4) - 1) * 0.5), accent: 0.6, ...o.x0x };
    acidKnobs.set(o, k);
  }
  INST.tb303(e, dest, t, n, dur, vel, k);
};

/** A song on a drum machine (def.drums 'tr808' | 'tr909'): which of its voices a kit piece written for the synth
 *  kit becomes (kick, snare, clap, hat, open, tom by its pitch, rim, cowbell, ride, crash), or null to stay a synth
 *  voice (shakers, congas, crackle: what the machine has not got). */
export function machineVoice(machine, inst, opts = {}, voiceName = '') {
  const tom = (opts.pitch ?? 120) < 105 ? 'lt' : (opts.pitch ?? 120) < 150 ? 'mt' : 'ht';
  const m808 = { kick: 'bd', snare: 'sd', clap: 'cp', hat: voiceName === 'open' ? 'oh' : 'ch', tom, rim: 'rs', cowbell: 'cb', ride: 'cy', crash: 'cy' };
  const m909 = { kick: 'bd', snare: 'sd', clap: 'cp', hat: voiceName === 'open' ? 'oh' : 'ch', tom, rim: 'rs', ride: 'rd', crash: 'cr' };
  // the recorded kits (studio, lofi): a real drummer's kit; claps, shakers and the rest stay as they were
  const kit = { kick: 'kick', snare: 'snare', rim: 'rim', hat: voiceName === 'open' ? 'open' : 'hat', ride: 'ride', crash: 'crash',
    tom: (opts.pitch ?? 120) < 130 ? 'tomlo' : 'tomhi' };
  return ({ tr808: m808, tr909: m909, studio: kit, lofi: kit }[machine] ?? {})[inst] ?? null;
}

// ---- the recorded drum kits (samples/kit-studio, kit-lofi: Virtuosity Drums) ----
// `drums: 'studio'` or `'lofi'` in a song (or a layer) plays its kit's pieces on one. Each piece's level beside the
// others (the recordings are each at full scale); KIT_LEVEL: the kit as loud as the synth kit (measured).
const KIT_SET = { studio: 'kit-studio', lofi: 'kit-lofi' };
const KIT_LEVEL = { studio: 1.3, lofi: 1.15 };
const PIECE_LEVEL = { kick: 1, snare: 0.8, rim: 0.45, hat: 0.35, open: 0.35, tomhi: 0.6, tomlo: 0.65, ride: 0.3, crash: 0.4 };
const KIT_STANDIN = { kick: 'kick', snare: 'snare', rim: 'rim', hat: 'hat', open: 'hat', tomhi: 'tom', tomlo: 'tom', ride: 'ride', crash: 'crash' };
for (const kit of Object.keys(KIT_SET)) {
  INST[kit] = (e, dest, t, n, dur, vel, o) => {
    let piece = o.voice ?? 'kick';
    if (o.open && piece === 'hat') piece = 'open';
    const set = loaded(KIT_SET[kit]);
    if (!set) return INST[KIT_STANDIN[piece]](e, dest, t, 60, 0.1, vel, { pitch: piece === 'tomlo' ? 100 : 160, open: piece === 'open' });
    const raw = o._vel ?? vel;
    playHit(e, set, dest, t, piece, Math.min(1, raw / 0.9), { level: KIT_LEVEL[kit] * PIECE_LEVEL[piece] * (o._gain ?? 1) * (o.level ?? 1), pan: o.pan });
  };
}

// ---- the sampled voices (js/samples.js): real instruments, recorded ----
// Each plays its recordings once they have loaded (Engine.prepare loads what a song uses), its synth voice until
// then or where they won't (kept as INST.<name>Synth; opts.synth: true asks for it). set: the recordings' name, or
// a function of (opts, dur) choosing; level: its loudness beside the synth voice it replaces (measured); a, r: its
// attack and release unless the song's opts give them. A voice without a synth original falls back to `standin`.
const SAMPLED = {
  piano: { set: (o) => (o.upright ? 'upright-piano' : 'piano'), sets: ['piano', 'upright-piano'], level: 2.3, gainRef: 0.7 },
  keys: { set: 'rhodes', level: 0.8, r: 0.8 },   // (a 1977 Rhodes Mark I Stage 73: jRhodes3d; measured: +1.8 dB soft, +7.3 hard at 1; the lo-fi songs play it soft)
  strings: { set: (o) => (o.pizz ? 'pizz' : 'strings'), sets: ['strings', 'pizz'], level: 2.3, a: 0.06, r: 0.45 },
  trumpet: { synthIf: (o) => o.mute, set: (o, dur) => (dur < 0.22 ? 'trumpet-stac' : 'trumpet'), sets: ['trumpet', 'trumpet-stac'], level: 1.05, a: 0.01, r: 0.15 },
  flute: { set: 'flute', level: 1.25, a: 0.03, r: 0.25 },
  clarinet: { set: 'clarinet', level: 0.95, a: 0.02, r: 0.2 },
  upright: { set: 'upright', level: 0.5 },
  // voices that are new with the recordings (their stand-ins where they haven't loaded)
  horn: { set: 'horn', level: 0.46, a: 0.03, r: 0.3, standin: 'brass' },
  trombone: { set: 'trombone', level: 1.27, a: 0.02, r: 0.25, standin: 'brass' },
  oboe: { set: 'oboe', level: 0.54, a: 0.02, r: 0.2, standin: 'clarinet' },
  sax: { set: 'sax', level: 0.69, a: 0.015, r: 0.2, standin: 'clarinet' },
  harp: { set: 'harp', level: 0.6, standin: 'pluck' },
  pipeorgan: { set: 'pipe-organ', level: 0.41, a: 0.04, r: 0.4, standin: 'organ' },
  vibes: { set: 'vibes', level: 0.35, standin: 'bell' },
  glock: { set: 'glock', level: 0.95, standin: 'bell' },
  tubular: { set: 'tubular', level: 0.55, standin: 'bell' },
  marimba: { set: 'marimba', level: 0.5, standin: 'pluck' },
  pizz: { set: 'pizz', level: 0.6, standin: 'pluck' },
  // the choir: VocalSet's singers, several on each note (opts.vowel 'ah' | 'oh' | 'oo'; 'eh' sings 'ah')
  choir: { set: (o) => ({ oo: 'choir-oo', oh: 'choir-oh' })[o.vowel] ?? 'choir-ah', sets: ['choir-ah', 'choir-oh', 'choir-oo'], level: 0.28, a: 0.2, r: 0.7 },   // (measured: 11 dB over the synth choir at 1)
};
for (const [name, v] of Object.entries(SAMPLED)) {
  const synth = INST[name] ?? ((...a) => (INST[`${v.standin}Synth`] ?? INST[v.standin])(...a));   // (the stand-in's synth: never a recording that may not be there)
  INST[`${name}Synth`] = synth;
  INST[name] = (e, dest, t, n, dur, vel, o) => {
    const set = !o.synth && !v.synthIf?.(o) && loaded(typeof v.set === 'function' ? v.set(o, dur) : v.set);
    if (!set) return synth(e, dest, t, n, dur, vel, o);
    // the synth voice's opts that mean something for a recording: its gain (piano), attack and release, a cutoff
    // (a gentle low-pass) or the clarinet's dark (the same, from 7 kHz down)
    const cutoff = o.cutoff ?? (o.dark != null ? 7000 * (1 - 0.75 * o.dark) : undefined);
    const level = v.level * (o.level ?? 1) * (v.gainRef && o.gain != null ? o.gain / v.gainRef : 1);
    playSet(e, set, dest, t, n, dur, vel, { a: o.a ?? v.a, r: o.r ?? v.r, level, cutoff, detune: o.detune, pan: o.pan });
  };
}
// The brass section: horns and trombones under the tune, trumpets on top from G3 up (each its own recording, a few
// cents apart, so it sounds like players); short notes the trumpets' staccato.
INST.brassSynth = INST.brass;
INST.brass = (e, dest, t, n, dur, vel, o) => {
  if (o.synth || !loaded('horn') || !loaded('trumpet')) return INST.brassSynth(e, dest, t, n, dur, vel, o);
  const p = { a: o.a, r: o.r, cutoff: o.cutoff };
  INST.horn(e, dest, t, n, dur, vel * 0.8, { ...p, detune: -6, pan: -0.25 });
  if (n < 62) INST.trombone(e, dest, t, n, dur, vel * 0.7, { ...p, detune: 5, pan: 0.2 });
  if (n >= 55) INST.trumpet(e, dest, t, n, dur, vel * 0.85, { ...p, detune: 4, pan: 0.25 });
};
SAMPLED.brass = { sets: ['horn', 'trombone', 'trumpet', 'trumpet-stac'] };
// The guitar, recorded: a Gretsch hollow-body (Karoryfer's Black And Green Guitars), plucked, or its muted notes for
// opts.mute; bright the tone (a gentle low-pass), decay how long a note may ring, drive the same amp as the synth's,
// chords strummed a few ms apart. The plucked string (Karplus-Strong) where they haven't loaded.
// (measured against the plucked string: +4.2 dB clean, +1.2 muted, and 5.3 dB more through the amp, which a
// recording's fuller sustain drives harder)
const GUITAR_LEVEL = 0.62, GUITAR_MUTE = 1.4, GUITAR_DRIVE = 0.54;
INST.guitarSynth = INST.guitar;
INST.guitar = (e, dest, t, n, dur, vel, o) => {
  const set = !o.synth && loaded(o.mute ? 'guitar-stac' : 'guitar');
  if (!set) return INST.guitarSynth(e, dest, t, n, dur, vel, o);
  const at = t + Math.random() * (o.strum ?? 0.018), len = o.mute ? Math.min(dur, 0.25) : Math.min(dur + 0.4, (o.decay ?? 2.2) * 1.5);
  let to = dest;
  if (o.drive) { const [pre, post] = guitarAmp(e.ctx, o.drive); post.gain.value *= GUITAR_DRIVE; post.connect(dest); to = pre; }
  playSet(e, set, to, at, n, len, vel, { r: o.mute ? 0.12 : 0.48, level: GUITAR_LEVEL * (o.mute ? GUITAR_MUTE : 1) * (o.gain ?? 0.55) / 0.55,
    cutoff: 2500 + (o.bright ?? 0.6) * 8000 });
};
SAMPLED.guitar = { sets: ['guitar', 'guitar-stac'] };

// The percussion, recorded: one-shots, the layer by velocity, round robins in turn (js/samples.js playHit). piece:
// which of the set's pieces a hit plays (from the synth voice's opts: the conga's pitch picks quinto, conga or tumba).
let shakeDir = 0;
const HIT = {
  conga: { set: 'congas', level: 0.62, piece: (o) => (o.slap ? 'slap' : (o.pitch ?? 220) >= 260 ? 'quinto' : (o.pitch ?? 220) >= 180 ? 'conga' : 'tumba') },
  bongo: { set: 'bongos', level: 1.0, piece: (o) => ((o.pitch ?? 400) >= 350 ? 'hi' : 'lo'), standin: 'conga' },
  shaker: { set: 'shaker', level: 0.3, piece: () => (shakeDir++ % 2 ? 'up' : 'down') },
  cowbell: { set: 'cowbell', level: 0.3, piece: () => 'hit' },
  tambourine: { set: 'tambourine', level: 0.25, piece: () => 'hit', standin: 'shaker' },
  claves: { set: 'claves', level: 0.5, piece: () => 'hit', standin: 'rim' },
  woodblock: { set: 'woodblock', level: 0.35, piece: () => 'hit', standin: 'rim' },
};
for (const [name, v] of Object.entries(HIT)) {
  const synth = INST[name] ?? ((...a) => (INST[`${v.standin}Synth`] ?? INST[v.standin])(...a));
  INST[`${name}Synth`] = synth;
  INST[name] = (e, dest, t, n, dur, vel, o) => {
    const set = !o.synth && loaded(v.set);
    if (!set) return synth(e, dest, t, n, dur, vel, o);
    playHit(e, set, dest, t, v.piece(o), vel, { level: v.level * (o.level ?? 1), pan: o.pan, cutoff: o.cutoff });
  };
  SAMPLED[name] = { sets: [v.set] };
}

/** The recordings a song uses: every sampled voice in its layers, leads and stacks. */
export function sampleSetsFor(song) {
  const insts = new Set(song.layers.flatMap((l) => [l.inst, ...Object.values(l.kit ?? {}).map((k) => k.inst), ...l.events.map((ev) => ev.voice)]));
  const lead = (L) => { if (!L) return; insts.add(L.inst); for (const w of L.with ?? []) insts.add(w.inst); };
  lead(song.def.lead);
  for (const s of Object.values(song.def.sections ?? {})) lead(s.lead);
  for (const n of song.chart) lead(n.voice);
  for (const d of [song.def.drums, ...song.layers.map((l) => l.drums)]) if (KIT_SET[d]) insts.add(d);
  return [...insts].flatMap((i) => KIT_SET[i] ? [KIT_SET[i]] : SAMPLED[i]?.sets ?? (SAMPLED[i] ? [SAMPLED[i].set] : []));
}

// The drum machines' voices where the X0X instruments can't play: the nearest synth voice.
const DRUM_STANDIN = { bd: 'kick', sd: 'snare', lt: 'tom', mt: 'tom', ht: 'tom', rs: 'rim', cp: 'clap', cb: 'cowbell',
  cy: 'crash', cr: 'crash', rd: 'ride', oh: 'hat', ch: 'hat' };
const TOM_PITCH = { lt: 90, mt: 130, ht: 180 };
// Each drum's level knob at a kit gain of 1: as loud as the synth voice it stands for, so a song mixed with the
// synth kit keeps its balance on a drum machine (measured: the knob is linear, 0.5 its middle; js/x0x.js trims each
// machine's output first).
const DRUM_LEVEL = {
  tr808: { bd: 0.96, sd: 0.4, lt: 0.33, mt: 0.33, ht: 0.33, rs: 0.1, cp: 0.07, cb: 0.15, cy: 0.19, oh: 0.08, ch: 0.17 },
  tr909: { bd: 1, sd: 0.45, lt: 0.23, mt: 0.23, ht: 0.23, rs: 0.24, cp: 0.35, ch: 0.65, oh: 0.5, cr: 0.32, rd: 0.3 },
};
function drumMachine(e, dest, t, vel, o, machine) {
  let voice = o.voice ?? 'bd';
  if (o.open && voice === 'ch') voice = 'oh';
  const track = TRACKS[machine].indexOf(voice);
  const raw = o._vel ?? vel, gain = o._gain ?? 1;
  if (!e.x0x || track < 0) {
    const s = DRUM_STANDIN[voice] ?? 'kick';
    return INST[s](e, dest, t, 60, 0.1, vel, { pitch: TOM_PITCH[voice], open: voice === 'oh' });
  }
  const x = e.x0x.get(dest, machine);
  const KNOB = { tune: 'Tune', decay: 'Decay', tone: 'Tone', snappy: 'Snappy', attack: 'Attack', pitch: 'Pitch', tail: 'Tail' };
  for (const [k, name] of Object.entries(KNOB)) if (o[k] != null) x.knob(t, track, name, o[k]);
  for (const [name, v] of Object.entries(o.knobs ?? {})) x.knob(t, track, name, v);
  x.knob(t, track, 'Level', o.level ?? Math.min(1, DRUM_LEVEL[machine][voice] * gain));
  // velocity: an accent at full; the rest as the unit's normal hit (0.502), scaled like the pattern's (x 0.8)
  const v = raw >= 0.95 ? 1 : Math.min(0.9, 0.502 * raw / 0.8);
  x.post([{ t, op: 'trig', track, vel: v }]);
}
