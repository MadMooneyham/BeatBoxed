// One play of one song: the clock, judging hits and turns, the fullness meter, the score.

import { Sequencer } from './sequencer.js';

const MILESTONES = [10, 25, 50, 75, 100, 150, 200];

// Hit windows, seconds either side of the note (generous on purpose: see DESIGN.md).
export const WINDOWS = { perfect: 0.05, good: 0.1, ok: 0.15 };
// What each judgement does to fullness. Tuned so that hitting about half the notes holds the music where it
// is and anything better fills it up. Stray presses cost nothing.
const GAIN = { perfect: 0.035, good: 0.028, ok: 0.018, miss: -0.035 };
const POINTS = { perfect: 300, good: 200, ok: 100, miss: 0 };
// A hold (a note written with '='): points for each beat the key stays down, and a little fullness for one held
// to the end. Letting go early only ends the bonus: it is never a miss (fun first).
const HOLD_POINTS = 80, HOLD_GAIN = 0.015, HOLD_SLACK = 0.25;   // (slack: beats short of the end that still count)
// What each judgement does to the effects mix (wet): misses dry it out faster than hits fill it.
const WET = { perfect: 0.05, good: 0.035, ok: 0.015, miss: -0.12 };
/** The picture's heat for a combo: tiers at 10, 25, 50 and 100 (render.js turns it into intensity). */
const heatFor = (c) => (c >= 100 ? 1 : c >= 50 ? 0.8 : c >= 25 ? 0.6 : c >= 10 ? 0.4 : c * 0.03);
const START_FULLNESS = 0.22;
const LEAD_IN = 2.0;          // seconds from START to the first bar

export class Game {
  /** knobs: what a turn asks (song.js LEVELS); main passes 'auto' when no FM-1 is connected, so a keyboard
   *  player never meets a knob they can't turn. */
  constructor(engine, song, { offsetMs = 0, onEnd, knobs } = {}) {
    this.e = engine; this.song = song; this.offset = offsetMs / 1000; this.onEnd = onEnd;
    this.knobMode = knobs ?? song.knobs ?? 'any';
    this.target = START_FULLNESS;      // where the meter is heading
    this.fullness = START_FULLNESS;    // the slow-moving meter itself
    this.peak = START_FULLNESS;
    this.score = 0; this.combo = 0; this.maxCombo = 0;
    this.counts = { perfect: 0, good: 0, ok: 0, miss: 0 };
    this.flashes = [];                 // recent judgements, for the screen
    this.keyHits = { white: new Array(16).fill(-1e9), black: new Array(11).fill(-1e9) };   // when each key went down
    this.knobs = [0, 1, 2, 3].map(() => ({ angle: 0, at: -1e9 }));
    this.holds = [];                   // notes being held down now: { note, row, index }
    this.counts.held = 0;
    this.milestone = null;
    // Reward and punishment you can feel, on top of fullness (which decides what plays):
    //   wet   how lush it sounds: a run of hits opens the room, the delay, the chorus and the stereo field;
    //         misses dry it out and narrow it (Engine.setWet). 0..1, eased.
    //   heat  how intense the picture is: it climbs with the combo (tiers at 10, 25, 50, 100) and cools fast on
    //         a miss (render.js). 0..1, eased.
    this.wetTarget = this.wet = 0.6;
    this.heat = 0; this.lastMiss = -1e9;
    this.seq = new Sequencer(engine, song, () => this.fullness);
    this.turnWin = 0.5 * song.spb;     // a knob tick counts toward the turn slice it falls in, +/- this
  }

  /** fromBar (debugging, track writing): start partway in; the notes before it are left out. */
  start(fromBar = 0) {
    const ctx = this.e.ctx, from = fromBar * 4;
    for (const n of this.song.chart) {
      if (n.beat < from) n.judged = 'skip';
      else if (n.kind === 'turn' && this.knobMode === 'auto') n.judged = 'auto';   // (plays itself: update)
    }
    this.t0 = ctx.currentTime + LEAD_IN - this.song.secAt(from);
    this.seq.start(this.t0);
    this.lastFrame = performance.now();
    this.ended = false;
  }
  stop() { this.seq.stop(); this.ended = true; this.e.setWet(0.6); }

  heardAt(perfMs) { return this.e.heardAt(perfMs); }
  /** Song position in beats as heard at perfMs. `input` applies the tap calibration offset. */
  beatAt(perfMs, input = false) {
    return this.song.beatAt(this.heardAt(perfMs) - this.t0 - (input ? this.offset : 0));   // (through the tempo map)
  }

  judge(note, j, dtSec) {
    note.judged = j;
    this.counts[j]++;
    this.target = Math.min(1, Math.max(0, this.target + GAIN[j]));
    const now = performance.now();
    this.wetTarget = Math.min(1, Math.max(0.05, this.wetTarget + WET[j]));
    if (j === 'miss') { this.combo = 0; this.lastMiss = now; }
    else {
      this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo);
      if (MILESTONES.includes(this.combo) || (this.combo > 200 && this.combo % 100 === 0)) this.milestone = { n: this.combo, at: now };
    }
    this.score += POINTS[j] * (1 + Math.min(this.combo, 50) / 50);
    this.flashes.push({ j, row: note.row, key: note.key, zone: note.zone, knob: note.knob, at: now, dt: dtSec });
    if (this.flashes.length > 16) this.flashes.shift();
  }

  /** A message for the player, shown on screen for a few seconds (the same one isn't repeated meanwhile). */
  warn(text) {
    const now = performance.now();
    if (this.warning?.text === text && now - this.warning.at < 6000) return;
    this.warning = { text, at: now };
  }

  /** Does a press of (row, index) play note n at this difficulty? 0: no, 1: yes, 2: yes but capped at good. */
  matches(n, row, index) {
    if (n.row !== row) return 0;
    const m = this.song.match;
    if (m === 'zones') return row === 'black' || n.zone === index >> 2 ? 1 : 0;
    if (n.key === index) return 1;
    return m === 'near' && Math.abs(n.key - index) === 1 ? 2 : 0;
  }

  /** A key press from Input. */
  press(row, index, perfMs) {
    if (this.ended) return;
    this.keyHits[row][index] = performance.now();
    const b = this.beatAt(perfMs, true), bs = this.song.secAt(b);
    let best = null, bestDt = 0, bestM = 0, bestScore = 1e9;
    for (const n of this.song.chart) {
      if (n.judged || n.kind !== 'tap') continue;
      const dt = bs - this.song.secAt(n.beat);
      if (dt < -WINDOWS.ok) break;     // the chart is in time order: everything after is later still
      const m = this.matches(n, row, index);
      if (!m || Math.abs(dt) > WINDOWS.ok) continue;
      const score = Math.abs(dt) + (m === 2 ? 0.04 : 0);   // the closest in time, the exact key preferred
      if (score < bestScore) { best = n; bestDt = dt; bestM = m; bestScore = score; }
    }
    if (!best) return;                 // a stray press: no penalty, no sound
    const a = Math.abs(bestDt);
    let j = a <= WINDOWS.perfect ? 'perfect' : a <= WINDOWS.good ? 'good' : 'ok';
    if (bestM === 2 && j === 'perfect') j = 'good';
    this.judge(best, j, bestDt);
    this.seq.playLead(best, this.e.ctx.currentTime);
    if (best.end) { best.holding = true; this.holds.push({ note: best, row, index }); }
  }

  /** A key let go (Input): a hold on that key ends; short of its end, the bonus stops there. */
  release(row, index, perfMs) {
    if (this.ended) return;
    const b = this.beatAt(perfMs, true);
    for (const h of [...this.holds]) if (h.row === row && h.index === index) this.endHold(h, b);
  }

  endHold(h, b) {
    const n = h.note, full = b >= n.end - HOLD_SLACK;
    this.holds.splice(this.holds.indexOf(h), 1);
    n.holding = false; n.holdEnd = full ? n.end : Math.max(n.beat, b); n.held = full ? 'full' : 'dropped';
    this.score += HOLD_POINTS * (n.holdEnd - n.beat) * (1 + Math.min(this.combo, 50) / 50);
    if (!full) return;
    this.counts.held++;
    this.target = Math.min(1, this.target + HOLD_GAIN);
    this.flashes.push({ j: 'held', row: n.row, key: n.key, zone: n.zone, at: performance.now(), dt: 0 });
    if (this.flashes.length > 16) this.flashes.shift();
  }

  /** Does this tick count for turn n? any: any knob, either way; direction: the right way; named: the named
   *  knob (K1-K4: knob 0-3) the right way. (SELECT, ALGORITHM, PRESETS are knobs 4-6.) */
  turnCounts(n, dir, knob) {
    switch (this.knobMode) {
      case 'named': return knob === n.knob && dir === n.dir;
      case 'direction': return dir === n.dir;
      case 'auto': return false;
      default: return true;
    }
  }

  /** A knob tick from Input. */
  turn(dir, perfMs, knob = 0) {
    if (this.ended) return;
    if (knob < 4) {
      this.knobs[knob].angle += dir * 0.35;
      this.knobs[knob].at = performance.now();
    }
    const b = this.beatAt(perfMs, true);
    for (const n of this.song.chart) {
      if (n.kind !== 'turn' || n.judged) continue;
      if (b < n.beat - 0.5 || b > n.end + 0.25) continue;
      if (!this.turnCounts(n, dir, knob)) { n.wrongTurns = (n.wrongTurns ?? 0) + 1; continue; }   // (no cost)
      n.ticks ??= new Set();
      const slice = Math.floor(Math.max(0, Math.min(b, n.end - 0.01) - n.beat) / 0.5);   // half-beat slices
      n.ticks.add(slice);
      n.wrongWay = (n.wrongWay ?? 0) + (dir === n.dir ? 0 : 1);
      n.rightWay = (n.rightWay ?? 0) + (dir === n.dir ? 1 : 0);
      this.sweep(n, Math.min(1, n.ticks.size / Math.ceil((n.end - n.beat) / 0.5)));   // the sound follows the hand
    }
  }

  /** Move a turn's sound to progress 0..1 (the hand's, or on 'auto' the music's own). */
  sweep(n, prog) {
    const r = n.riser, now = this.e.ctx.currentTime;
    if (!r) return;
    const p = n.dir > 0 ? prog : 1 - prog;
    r.f.frequency.setTargetAtTime((r.lo ?? 400) * Math.pow((r.hi ?? 7200) / (r.lo ?? 400), p), now, 0.08);
    r.g.gain.setTargetAtTime(0.25 + 0.35 * prog, now, 0.05);
    if (r.o) r.o.frequency.setTargetAtTime((r.olo ?? 110) * Math.pow((r.ohi ?? 880) / (r.olo ?? 110), p), now, 0.06);
  }

  /** Called every animation frame: misses, turn endings, the meter, the end. */
  update(perfNow) {
    if (this.ended) return;
    const dt = Math.min(0.1, (perfNow - this.lastFrame) / 1000);
    this.lastFrame = perfNow;
    const b = this.beatAt(perfNow, true), bs = this.song.secAt(b);
    for (const h of [...this.holds]) if (b >= h.note.end) this.endHold(h, b);   // held to the end

    for (const n of this.song.chart) {
      if (n.beat > b + 2) break;
      if (n.judged === 'auto') {                   // a turn that plays itself: its sweep moves with the music
        if (!n.riser && b >= n.beat - 0.05 && b < n.end) this.startRiser(n);
        if (n.riser && b <= n.end + 0.1) this.sweep(n, Math.max(0, Math.min(1, (b - n.beat) / (n.end - n.beat))));
        continue;
      }
      if (n.judged) continue;
      if (n.kind === 'tap' && bs - this.song.secAt(n.beat) > WINDOWS.ok) this.judge(n, 'miss', 0);
      if (n.kind === 'turn') {
        if (!n.riser && b >= n.beat - 0.05) this.startRiser(n);
        if (b > n.end + 0.25) {
          const slices = Math.ceil((n.end - n.beat) / 0.5);
          let frac = (n.ticks?.size ?? 0) / slices;
          if ((n.wrongWay ?? 0) > (n.rightWay ?? 0)) frac *= 0.7;   // the wrong way still counts, a little less
          this.judge(n, frac >= 0.7 ? 'perfect' : frac >= 0.45 ? 'good' : frac >= 0.2 ? 'ok' : 'miss', 0);
        }
      }
    }

    // The meter moves slowly toward where the playing has put it (time constant ~1.2 s).
    this.fullness += (this.target - this.fullness) * (1 - Math.exp(-dt / 1.2));
    this.peak = Math.max(this.peak, this.fullness);
    this.seq.shape(this.fullness);
    // the effects mix eases toward the run (0.6 s); the heat climbs over ~1.5 s and cools in ~0.4 s
    this.wet += (this.wetTarget - this.wet) * (1 - Math.exp(-dt / 0.6));
    this.e.setWet(this.wet);
    const h = heatFor(this.combo);
    this.heat += (h - this.heat) * (1 - Math.exp(-dt / (h > this.heat ? 1.5 : 0.4)));

    if (b > this.song.totalBeats + 2 && !this.ended) {
      this.stop();
      this.onEnd?.(this.results());
    }
  }

  /** A turn's sound. On Expert each knob has its own (K1 a noise sweep, K2 a saw zap, K3 a swelling chord,
   *  K4 a rising tone), so learning the knobs is also learning what they do; elsewhere, the noise sweep. */
  startRiser(n) {
    const t = Math.max(this.e.ctx.currentTime, this.seq.time(n.beat));
    const dur = this.song.secAt(n.end) - this.song.secAt(n.beat);
    const kind = this.knobMode === 'named' ? ['noise', 'zap', 'swell', 'tone'][n.knob] : 'noise';
    this.e.play('riser', this.seq.lead.input, t, 0, dur, 0.6, {
      kind,
      ctl: (nodes) => { n.riser = nodes; this.sweep(n, 0); },
    });
  }

  results() {
    const total = this.song.chart.filter((n) => n.judged !== 'auto' && n.judged !== 'skip').length || 1;
    const acc = (this.counts.perfect + this.counts.good * 0.7 + this.counts.ok * 0.4) / total;
    return { score: Math.round(this.score), maxCombo: this.maxCombo, counts: this.counts, accuracy: acc, peak: this.peak, total };
  }
}
