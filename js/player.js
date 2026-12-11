// Plays a song's stems together on the audio clock, and shapes them from the playing:
//   fullness  the tiers (core, tier 2, tier 3, full) come in and go out on bar lines; the core always plays
//   the lead  drops out on a miss and comes back on the next hit (Guitar Hero's way: Suno's audio can't be cut
//             into a sound for each note, so the lead stem is the player's part)
//   the knobs filter the music (native BiquadFilters): a turn sweeps them with the player's hand
// Every source starts at the same audio-clock time, so the stems stay sample-locked for the whole song.

import { TIERS, TIER_ENTER, TIER_NAMES } from './song.js';

const LOOKAHEAD = 0.15;   // seconds of bar lines decided ahead
const HYST = 0.06;        // a tier leaves only when fullness falls this far below where it comes in
const LEAD_DROP = 0.012, LEAD_BACK = 0.006;   // (time constants: the lead cuts out fast on a miss, back at once on a hit)

// The knobs' sounds. Each turn starts from the music as it is and sweeps one way, then the filters glide back
// once the turn is over. ↻ (dir 1) lifts, ↺ (dir -1) sinks. Each knob its own, so learning the knobs is also
// learning what they do (on Normal every knob sounds like K1).
//   K1  ↻ a high-pass climbing (the build's thinning)      ↺ a low-pass falling (under water)
//   K2  the same, resonant (a squelch on top)
//   K3  a wah: a resonant peak sweeping up or down
//   K4  ↻ the radio: the band closing in from both ends    ↺ a deep resonant low-pass (a dive)
const exp = (a, b, p) => a * Math.pow(b / a, p);
export const KNOB_SOUNDS = [
  (p, up) => (up ? { hp: exp(20, 1400, p), hpQ: 0.7 } : { lp: exp(20000, 320, p), lpQ: 0.7 }),
  (p, up) => (up ? { hp: exp(30, 2200, p), hpQ: 7 } : { lp: exp(18000, 260, p), lpQ: 7 }),
  (p, up) => ({ pk: up ? exp(250, 5000, p) : exp(5000, 250, p), pkGain: 14 * Math.min(1, p * 6), pkQ: 5 }),
  (p, up) => (up ? { hp: exp(20, 700, p), lp: exp(20000, 2600, p), hpQ: 1, lpQ: 1 } : { lp: exp(16000, 180, p), lpQ: 11 }),
];
const NEUTRAL = { hp: 20, hpQ: 0.7, lp: 20000, lpQ: 0.7, pk: 1000, pkGain: 0, pkQ: 1 };

export class StemPlayer {
  /** stems: StemEngine.load's result; getFullness: () => 0..1 */
  constructor(engine, song, stems, getFullness) {
    this.e = engine; this.song = song; this.getFullness = getFullness;
    const ctx = engine.ctx, def = song.def;
    this.out = ctx.createGain();                       // (everything; a failed song slows and fades out here)
    // the knobs' filters, on everything (the lead too: turns sit where the lead rests)
    this.hp = Object.assign(ctx.createBiquadFilter(), { type: 'highpass' });
    this.lp = Object.assign(ctx.createBiquadFilter(), { type: 'lowpass' });
    this.pk = Object.assign(ctx.createBiquadFilter(), { type: 'peaking' });
    this.setKnobFilters(NEUTRAL, 0);
    this.mix = ctx.createGain();
    this.mix.connect(this.hp).connect(this.lp).connect(this.pk).connect(this.out).connect(engine.out);
    // the backing: fullness is also its brightness (a low-pass that opens as the music fills); the lead skips it
    this.backing = ctx.createGain();
    this.tone = Object.assign(ctx.createBiquadFilter(), { type: 'lowpass' });
    this.tone.Q.value = 0.5; this.tone.frequency.value = 20000;
    this.backing.connect(this.tone).connect(this.mix);
    const enter = { ...TIER_ENTER, ...(def.fullness ?? {}) };
    this.tiers = TIERS.filter((t) => stems[t]?.length).map((t) => {
      const gate = ctx.createGain(), swell = ctx.createGain();
      const core = t === 'core';
      gate.gain.value = core ? 1 : 0; swell.gain.value = 0.75;
      gate.connect(swell).connect(this.backing);
      const names = stems[t].flatMap((s) => s.from ?? []);
      return { tier: t, name: names.length ? names.join(' & ') : TIER_NAMES[t], core, enter: core ? 0 : enter[t], gate, swell, on: core, stems: stems[t] };
    });
    if (!this.tiers.some((t) => t.core) && this.tiers[0]) Object.assign(this.tiers[0], { core: true, enter: 0, on: true });
    this.leadGain = ctx.createGain();
    this.leadGain.connect(this.mix);
    this.leadStems = stems.lead ?? [];
    this.leadOn = true;
    this.sources = [];
    this.changes = [];                                 // tier changes, for the picture's banners: { name, on, t }
    this.nextBar = 0;
    this.turn = null;                                  // the turn sounding now: { n, knob, up }
  }

  /** The audio-clock time a beat is heard at. */
  time(beat) { return this.t0 + this.song.secAt(beat); }

  /** Start: beat 0 lands at audio-clock time t0 (the audio's own offset already allowed for). fromBeat: start
   *  partway in (the bars before it are skipped). */
  start(t0, fromBeat = 0) {
    const ctx = this.e.ctx, song = this.song;
    this.t0 = t0;
    const audioZero = t0 - song.offset;                // (the clock time the audio's first sample would play at)
    const from = Math.max(0, song.offset + song.secAt(fromBeat));   // (where in the audio we start)
    const at = Math.max(ctx.currentTime + 0.02, audioZero + from);
    const pos = at - audioZero;
    const play = (s, dest) => {
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = s.buffer; g.gain.value = s.gain ?? 1;
      src.connect(g).connect(dest);
      src.start(at, Math.max(0, pos));
      this.sources.push(src);
    };
    for (const t of this.tiers) for (const s of t.stems) play(s, t.gate);
    for (const s of this.leadStems) play(s, this.leadGain);
    this.nextBar = Math.max(0, song.bars.findIndex((b) => b.startBeat >= fromBeat - 1e-6));
    this.timer = setInterval(() => this.tick(), 25);
    this.tick();
  }

  stop(fade = 0.3) {
    clearInterval(this.timer);
    const now = this.e.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setTargetAtTime(0, now, fade / 3);
    for (const s of this.sources) { try { s.stop(now + fade + 0.1); } catch { /* (never started) */ } }
    setTimeout(() => this.out.disconnect(), (fade + 0.3) * 1000);
  }

  /** A failed song: everything slows to a halt like a tape stopping, and fades. */
  tapeStop(secs = 1.6) {
    clearInterval(this.timer);
    const now = this.e.ctx.currentTime;
    for (const s of this.sources) { s.playbackRate.setValueAtTime(1, now); s.playbackRate.linearRampToValueAtTime(0.08, now + secs); }
    this.out.gain.setTargetAtTime(0, now + secs * 0.4, secs * 0.25);
    for (const s of this.sources) { try { s.stop(now + secs + 0.5); } catch { /* */ } }
  }

  /** The lead: a hit brings it back, a miss cuts it. */
  lead(on) {
    if (on === this.leadOn) return;
    this.leadOn = on;
    const g = this.leadGain.gain, now = this.e.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setTargetAtTime(on ? 1 : 0, now, on ? LEAD_BACK : LEAD_DROP);
  }
  playLead() { this.lead(true); }                      // (BeatBoxed 1.x's name: a hit plays the lead)

  /** Every frame: fullness shapes the sound between the bar lines (the backing's brightness, each tier's swell). */
  shape(f) {
    const now = this.e.ctx.currentTime;
    this.tone.frequency.setTargetAtTime(Math.min(20000, 900 * Math.pow(24, f / 0.75)), now, 0.25);   // (900 Hz .. open from 0.75)
    for (const t of this.tiers) t.swell.gain.setTargetAtTime(0.75 + 0.25 * Math.min(1, Math.max(0, (f - t.enter) / 0.25)), now, 0.3);
  }

  /** Which tiers are playing, for the picture (the drawn screen's dots). */
  states() { return this.tiers.map((t) => ({ name: t.name, core: t.core, enter: t.enter, on: t.on })); }

  tick() {
    const ctx = this.e.ctx, song = this.song, horizon = ctx.currentTime + LOOKAHEAD;
    while (this.nextBar < song.bars.length && this.time(song.bars[this.nextBar].startBeat) < horizon) {
      const bar = song.bars[this.nextBar++], t = Math.max(ctx.currentTime, this.time(bar.startBeat)), f = this.getFullness();
      for (const l of this.tiers) {
        if (l.core) continue;
        const want = l.on ? f >= l.enter - HYST : f >= l.enter;
        if (want === l.on) continue;
        l.on = want;
        const g = l.gate.gain;
        if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { g.cancelScheduledValues(t); g.setValueAtTime(want ? 0 : 1, t); }
        const fade = (want ? 1 : 2) * song.spbAt(bar.startBeat);   // (in over a beat, out over two)
        g.linearRampToValueAtTime(want ? 1 : 0, t + fade);
        this.changes.push({ name: l.name, on: want, t });
      }
    }
  }

  setKnobFilters(v, tc = 0.03) {
    const now = this.e.ctx.currentTime, s = { ...NEUTRAL, ...v };
    const set = (p, x) => (tc ? p.setTargetAtTime(x, now, tc) : p.setValueAtTime(x, now));
    set(this.hp.frequency, s.hp); set(this.hp.Q, s.hpQ);
    set(this.lp.frequency, s.lp); set(this.lp.Q, s.lpQ);
    set(this.pk.frequency, s.pk); set(this.pk.gain, s.pkGain); set(this.pk.Q, s.pkQ);
  }

  /** A turn's sound: knob k (0-3; on Normal always K1's sound) at progress 0..1 the way the turn goes. */
  knob(k, dir, prog) {
    this.turn = { k, dir };
    this.setKnobFilters(KNOB_SOUNDS[k](Math.max(0, Math.min(1, prog)), dir > 0), 0.04);
  }
  /** The turn is over: the filters glide back to the music as it is (over about half a beat). */
  knobRelease(spb = 0.5) {
    if (!this.turn) return;
    this.turn = null;
    this.setKnobFilters(NEUTRAL, spb * 0.25);
  }
}
