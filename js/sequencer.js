// Plays a compiled song's layers ahead of time on the audio clock, and opens or closes each layer on
// bar lines from the fullness meter. A core layer never closes: the music never falls silent.

import { machineVoice } from './audio.js';

// A voice's opts, or a lasting empty one of its own: the same object every note (a monophonic X0X 303 is one box per
// voice, told apart by its opts)
const EMPTY = new WeakMap();
const optsOf = (v) => v.opts ?? EMPTY.get(v) ?? (EMPTY.set(v, {}), EMPTY.get(v));

const LOOKAHEAD = 0.15;   // seconds scheduled ahead
const HYST = 0.06;
const DIRECT_FX = new Set(['shout', 'airhorn', 'revswell']);   // (heard over the backing's gaps and stutters)        // a layer leaves only when fullness falls this far below where it entered

export class Sequencer {
  constructor(engine, song, getFullness) {
    this.e = engine; this.song = song; this.getFullness = getFullness;
    engine.warm(song);                            // (the piano's and guitar's notes, rendered ahead)
    // The sidechain pump (song.duck, how deep: 0.3-0.5 on the dance tracks): every layer but the drums dips
    // under each kick. Pads, keys and supersaws get some chorus unless their bus says otherwise.
    const duck = song.def.duck ?? 0;
    this.layers = song.layers.map((l) => {
      const chorus = l.bus?.chorus ?? ((engine.juno ? ['keys', 'supersaw'] : ['pad', 'keys', 'supersaw']).includes(l.inst) ? 0.3 : 0);
      const bus = engine.bus({ ...l.bus, chorus, duck: l.part === 'drums' ? 0 : duck });
      const gate = engine.ctx.createGain();
      const swell = engine.ctx.createGain();      // the continuous part of fullness (shape)
      swell.gain.value = 0.7;
      gate.connect(swell).connect(bus.input);
      const on = !!l.core;
      gate.gain.value = on ? 1 : 0;
      return { def: l, gate, swell, bus, on, liveUntil: on ? Infinity : -1, next: 0 };
    });
    this.lead = engine.bus({ reverb: 0.3, delay: 0.2, ...song.def.lead.bus, direct: true });
    this.voiceBuses = new Map();                  // (a section's voice with a bus of its own: busFor)
    this.fx = engine.bus({ gain: 0.8, reverb: 0.45, delay: 0.15 });   // (builds and crashes: song.js fx)
    this.fxDirect = engine.bus({ gain: 0.8, reverb: 0.35, delay: 0.25, direct: true });   // (shouts and horns: heard through a gap)
    this.autoNext = 0;
    this.fxNext = 0;
    this.changes = [];
    this.nextBar = 0;
    if (song.def.delay) engine.setDelay(song.def.delay.beats, song.bpm, song.def.delay.feedback);
    engine.setMix(song.def.mix);                  // (its room, glue and delay; the defaults when it has none)
  }

  start(t0) {
    this.t0 = t0;
    this.timer = setInterval(() => this.tick(), 25);
    this.tick();
  }
  stop() {
    clearInterval(this.timer);
    const now = this.e.ctx.currentTime;
    for (const l of this.layers) { l.gate.gain.cancelScheduledValues(now); l.gate.gain.setTargetAtTime(0, now, 0.3); }
    // (stopped in a gap, a stutter, a tape stop or a dive: the backing's path back at rest for whatever plays next)
    for (const [p, v] of [[this.e.musicCut?.gain, 1], [this.e.musicTape?.delayTime, 0], [this.e.musicLp?.frequency, 20000]]) {
      if (p) { p.cancelScheduledValues(now); p.setValueAtTime(v, now); }
    }
    // let the tails ring out, then give the channels back (off the pump's list, disconnected)
    const buses = [...this.layers.map((l) => l.bus), this.lead, this.fx, this.fxDirect, ...this.voiceBuses.values()];
    const places = [...this.layers.map((l) => l.gate), ...buses.map((b) => b.input)];
    setTimeout(() => { buses.forEach((b) => b.release()); this.e.x0x?.drop(places); this.e.juno?.drop(places); this.e.mono?.drop(places); }, 4000);   // (and the X0X instruments)
  }

  time(beat) { return this.t0 + this.song.secAt(beat); }   // (the tempo map: steady, or speeding up)

  /** Every frame: fullness shapes the sound continuously, between the bar-line layer changes. The music
   *  opens up (Engine.setFullness), and each layer swells from 70% at its threshold to full 0.25 above it. */
  shape(f) {
    this.e.setFullness(f);
    for (const l of this.layers) {
      const from = l.def.core ? 0 : l.def.enter;
      const swell = 0.7 + 0.3 * Math.min(1, Math.max(0, (f - from) / 0.25));
      l.swell.gain.setTargetAtTime(swell, this.e.ctx.currentTime, 0.3);
    }
  }

  /** Which layers are playing (or fading in), for the screen. */
  states() { return this.layers.map((l) => ({ name: l.def.name, core: !!l.def.core, enter: l.def.enter ?? 0, on: l.on })); }

  /** horizonAt: schedule up to this time instead of a lookahead from now (an offline render schedules it all). */
  tick(horizonAt) {
    const { ctx } = this.e, song = this.song, horizon = horizonAt ?? ctx.currentTime + LOOKAHEAD;

    // Bar lines inside the horizon: decide who plays this bar.
    while (this.nextBar < song.bars.length && this.time(song.bars[this.nextBar].startBeat) < horizon) {
      const bar = song.bars[this.nextBar++], t = Math.max(ctx.currentTime, this.time(bar.startBeat)), f = this.getFullness();
      this.automate(bar, t);
      for (const l of this.layers) {
        if (l.def.core) continue;
        const want = l.on ? f >= l.def.enter - HYST : f >= l.def.enter;
        if (want === l.on) continue;
        l.on = want;
        const g = l.gate.gain;
        // (from wherever the gain is: a layer still fading when the player's fullness turns it back used to jump to
        // 0 or 1 first, a click at a moment that depends on the playing: David's "random crackle", 2026-12-10)
        if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { g.cancelScheduledValues(t); g.setValueAtTime(want ? 0 : 1, t); }
        const fade = (want ? l.def.fadeIn ?? 1 : l.def.fadeOut ?? 2) * song.spbAt(bar.startBeat);
        g.linearRampToValueAtTime(want ? 1 : 0, t + fade);
        l.liveUntil = want ? Infinity : t + fade;
        this.changes.push({ name: l.def.name, on: want, t });   // for the screen, shown when heard
      }
    }

    // Each layer's notes, while it plays or fades.
    for (const l of this.layers) {
      const ev = l.def.events;
      while (l.next < ev.length && this.time(ev[l.next].beat) < horizon) {
        const e = ev[l.next++], t = this.time(e.beat);
        if (t < ctx.currentTime - 0.02 || t > l.liveUntil) continue;
        if (l.def.part === 'drums') {
          const k = l.def.kit?.[e.voice] ?? { inst: e.voice };
          // a song on a drum machine (def.drums, or a layer's own drums): the synth kit's pieces become its voices;
          // k.machine: that piece's knobs on it (tune, decay, ...); k.synth: true keeps the piece a synth voice
          let inst = k.inst ?? e.voice, opts = k.opts;
          const machine = l.def.drums ?? song.def.drums, mv = machine && !k.synth ? machineVoice(machine, inst, k.opts, e.voice) : null;
          if (mv) { inst = machine; opts = { voice: mv, ...k.machine }; }
          // (_vel and _gain apart as well: a drum machine hears the accent and sets its level knob from the gain)
          this.e.play(inst, l.gate, t, 0, 0.1, e.vel * (k.gain ?? 1), { ...opts, open: e.open, _vel: e.vel, _gain: k.gain ?? 1 });
          const kick = inst === 'kick' || (/^tr[89]0[89]$/.test(inst) && (opts?.voice ?? 'bd') === 'bd') || opts?.voice === 'kick';
          if (kick && song.def.duck) this.e.duckAt(t, song.spbAt(e.beat));   // (the pump)
        } else {
          this.e.play(l.def.inst, l.gate, t, e.note, e.dur * song.spbAt(e.beat), e.vel, optsOf(l.def));
        }
      }
    }

    // The sections' build-ups and drops (song.fx): risers, crashes, impacts. Always played (they're the song's
    // shape), louder the fuller it is.
    const fx = song.fx ?? [];
    while (this.fxNext < fx.length && this.time(fx[this.fxNext].beat) < horizon) {
      const f = fx[this.fxNext++], t = this.time(f.beat);
      if (t < ctx.currentTime - 0.02) continue;
      const bus = DIRECT_FX.has(f.inst) ? this.fxDirect : this.fx;
      this.e.play(f.inst, bus.input, t, 60, song.secAt(f.beat + f.dur) - song.secAt(f.beat), f.vel * (0.45 + 0.55 * this.getFullness()), {});
    }

    // The melody notes left out of the chart (Easy's thinning; a chord's other notes on the zone levels) play by
    // themselves; any already past (a start partway in) are skipped.
    const auto = song.auto;
    while (this.autoNext < auto.length && this.time(auto[this.autoNext].beat) < horizon) {
      const n = auto[this.autoNext++], t = this.time(n.beat);
      if (t >= ctx.currentTime - 0.02) this.playLead(n, Math.max(ctx.currentTime, t), 0.7);
    }
  }

  /** A bar's automation on the layers' buses: the trance gate (bus.gate, sixteen steps a bar, however many beats it has: 'x' open, '.'
   *  shut, chopping the layer in time) and the moving low-pass (bus.lpMove: { section: [from Hz, to Hz] },
   *  swept across that section from its first bar). */
  automate(bar, t) {
    const song = this.song, spb = song.spbAt(bar.startBeat), first = bar.index === 0 || song.bars[bar.index - 1].section !== bar.section;
    for (const l of this.layers) {
      const b = l.def.bus;
      if (b?.gate && l.bus.gate) {
        const g = l.bus.gate.gain, steps = b.gate.replace(/\s/g, ''), len = steps.length, step = ((bar.beats ?? 4) * spb) / len;
        g.cancelScheduledValues(t);
        for (let i = 0; i < len; i++) {
          const at = t + i * step, on = steps[i] === 'x';
          g.setTargetAtTime(on ? 1 : 0.06, at, 0.0015);   // (each step's edge over a few ms: an instant one clicks)
          if (on) g.setTargetAtTime(0.5, at + step * 0.4, step * 0.3);
        }
      }
      const mv = b?.lpMove?.[bar.section];
      if (first && mv && l.bus.lpf) {
        let nb = 0, len = 0;
        while (song.bars[bar.index + nb]?.section === bar.section) len += song.bars[bar.index + nb++].beats ?? 4;
        const fq = l.bus.lpf.frequency, endT = this.time(bar.startBeat + len);
        fq.cancelScheduledValues(t);
        if (endT > t + 0.01) { fq.setValueAtTime(mv[0], t); fq.exponentialRampToValueAtTime(mv[1], endT); }
        else fq.setValueAtTime(mv[1], t);                // (a section already over: a start partway in)
      } else if (first && b?.lpMove && l.bus.lpf) {
        l.bus.lpf.frequency.cancelScheduledValues(t); l.bus.lpf.frequency.setValueAtTime(20000, t);
      }
    }
  }

  /** The bus a melody voice plays on: the lead's, or the voice's own when it has one (`bus` on a section's lead:
   *  its own sends and inserts, a lo-fi piano say), made the first time it's heard. */
  busFor(L) {
    if (!L.bus || L === this.song.def.lead) return this.lead;
    if (!this.voiceBuses.has(L)) this.voiceBuses.set(L, this.e.bus({ reverb: 0.3, delay: 0.2, ...L.bus, direct: true }));
    return this.voiceBuses.get(L);
  }

  /** The melody voice: what a hit (or Easy's auto notes) plays. At full fullness an octave sparkles above. */
  playLead(n, t, vel = 1) {
    const L = n.voice ?? this.song.def.lead;   // (a section can hand the tune to another instrument: sec.lead)
    const dur = Math.max(0.12, n.dur * this.song.spbAt(n.beat) * 0.95), out = this.busFor(L).input;
    this.e.play(L.inst, out, t, n.pitch + (L.octave ?? 0) * 12, dur, vel, optsOf(L));
    // the stack: other voices doubling the tune (lead.with: [{ inst, opts, octave, gain }]), so it sounds produced
    for (const w of L.with ?? []) this.e.play(w.inst, out, t, n.pitch + (w.octave ?? 0) * 12, dur, vel * (w.gain ?? 0.5), optsOf(w));
    if (this.getFullness() >= 0.85 && L.sparkle !== false)
      this.e.play('bell', out, t, n.pitch + 12, dur, vel * 0.35, { decay: 1.4, index: 1.2, ratio: 2 });
  }
}
