// Plays a song's stems together on the audio clock, and shapes them from the playing:
//   the tiers (core, tier 2, tier 3, full) all play from the first sample, so a song starts as it was recorded;
//             only a real run of misses takes them away, the top one first, on bar lines (the core never goes), and
//             they come back on the next beat. Two things stay, so there is always something to play along to: the
//             tier with the instrument the notes follow just then, and the drums, only quieter
//   the knobs filter the music (native BiquadFilters): a turn sweeps them with the player's hand
// As in DDR, a miss never mutes the music: the chart follows whichever stem leads a section, and every stem
// (the vocals too) plays in its tier.
// Every source starts at the same audio-clock time, so the stems stay sample-locked for the whole song.

import { TIERS, TIER_ENTER, TIER_NAMES } from './song.js';

const LOOKAHEAD = 0.15;   // seconds of beats decided ahead
const DRUMS_DOWN = 0.45;  // how loud the drums stay when the misses have taken their tier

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
  /** stems: StemEngine.load's result; getDrop: () => how many tiers the misses have taken away (0: all play) */
  constructor(engine, song, stems, getDrop = () => 0) {
    this.e = engine; this.song = song; this.getDrop = getDrop;
    const ctx = engine.ctx, def = song.def;
    this.out = ctx.createGain();                       // (everything; a failed song slows and fades out here)
    // the knobs' filters, on everything
    this.hp = Object.assign(ctx.createBiquadFilter(), { type: 'highpass' });
    this.lp = Object.assign(ctx.createBiquadFilter(), { type: 'lowpass' });
    this.pk = Object.assign(ctx.createBiquadFilter(), { type: 'peaking' });
    this.setKnobFilters(NEUTRAL, 0);
    this.mix = ctx.createGain();
    this.mix.connect(this.hp).connect(this.lp).connect(this.pk).connect(this.out).connect(engine.out);
    this.backing = ctx.createGain();
    this.backing.connect(this.mix);
    const enter = { ...TIER_ENTER, ...(def.fullness ?? {}) };
    this.tiers = TIERS.filter((t) => stems[t]?.length).map((t) => {
      const gate = ctx.createGain(), swell = ctx.createGain();
      const core = t === 'core';
      gate.gain.value = 1; swell.gain.value = 1;          // (every tier from the start: the song as recorded)
      gate.connect(swell).connect(this.backing);
      const names = stems[t].flatMap((s) => s.from ?? []);
      return { tier: t, name: names.length ? names.join(' & ') : TIER_NAMES[t], core, enter: core ? 0 : enter[t], gate, swell, on: true, level: 1, names, drums: names.some((n) => /drum|perc/i.test(n)), stems: stems[t] };
    });
    // which tier goes first: the top (full), then tier 3, then tier 2
    this.tiers.filter((t) => !t.core).reverse().forEach((t, i) => { t.rank = i + 1; });
    if (!this.tiers.some((t) => t.core) && this.tiers[0]) Object.assign(this.tiers[0], { core: true, enter: 0, on: true });
    this.leadStems = stems.lead ?? [];                 // (BeatBoxed Next's first format had a lead stem: it always plays)
    this.sources = [];
    this.changes = [];                                 // tier changes, for the picture's banners: { name, on, t }
    this.nextBeat = 0;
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
    // (where in the audio we start: from the top, its very first sample, the lead-in before beat 0 included)
    const from = fromBeat > 0 ? Math.max(0, song.offset + song.secAt(fromBeat)) : 0;
    const at = Math.max(ctx.currentTime + 0.02, audioZero + from);
    const pos = at - audioZero;
    const play = (s, dest) => {
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = s.buffer; g.gain.value = s.gain ?? 1;
      src.connect(g).connect(dest);
      const into = pos - (s.skip ?? 0);                 // (practice: the buffer holds only part of the song)
      src.start(at + Math.max(0, -into), Math.max(0, into));
      this.sources.push(src);
    };
    for (const t of this.tiers) for (const s of t.stems) play(s, t.gate);
    for (const s of this.leadStems) play(s, this.mix);
    this.barStarts = new Set(song.bars.map((b) => b.startBeat));
    this.nextBeat = Math.max(0, Math.ceil(fromBeat));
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

  /** (Fullness no longer filters the sound: the stems play as recorded.) */
  shape() {}

  /** Which tiers are playing, for the picture (the drawn screen's dots). */
  states() { return this.tiers.map((t) => ({ name: t.name, core: t.core, enter: t.enter, on: t.on })); }

  tick() {
    const ctx = this.e.ctx, song = this.song, horizon = ctx.currentTime + LOOKAHEAD;
    while (this.nextBeat < song.totalBeats && this.time(this.nextBeat) < horizon) {
      const beat = this.nextBeat++, bar = this.barStarts.has(beat), t = Math.max(ctx.currentTime, this.time(beat)), drop = this.getDrop();
      const leads = song.leadsAt(beat);
      for (const l of this.tiers) {
        if (l.core) continue;
        const want = l.rank > drop || l.names.some((n) => leads.has(n)) ? 1 : l.drums ? DRUMS_DOWN : 0;
        if (want === l.level || (want < l.level && !bar)) continue;   // (away on a bar line, back on the beat)
        const g = l.gate.gain;
        if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { g.cancelScheduledValues(t); g.setValueAtTime(l.level, t); }
        g.linearRampToValueAtTime(want, t + song.spbAt(beat) * (want > l.level ? 0.25 : 1));   // (gently away, promptly back)
        l.level = want;
        if ((want === 1) !== l.on) { l.on = want === 1; this.changes.push({ name: l.name, on: l.on, t, beat }); }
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
