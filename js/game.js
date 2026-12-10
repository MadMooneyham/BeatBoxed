// One play of one song: the clock, judging hits and turns, the fullness meter, the score.

import { Sequencer } from './sequencer.js';
import { BLACK_GROUP } from './song.js';

const MILESTONES = [10, 25, 50, 75, 100, 150, 200];

// Hit windows, seconds either side of the note (GOOD's is generous on purpose: see DESIGN.md).
export const WINDOWS = { marvelous: 0.025, perfect: 0.05, great: 0.1, good: 0.15 };
export const TIERS = ['marvelous', 'perfect', 'great', 'good', 'miss'];
// The score: 1,000,000 shared out evenly over everything judged (each tap, each turn, each hold's end), each
// worth this much of its share. The combo doesn't multiply anything: the score is how well, not how long.
const VALUE = { marvelous: 1, perfect: 0.98, great: 0.6, good: 0.2, miss: 0, ok: 1, ng: 0 };
export const MAX_SCORE = 1000000;
/** The grade for a final score (E: the song was failed). */
export function gradeFor(score, failed) {
  if (failed) return 'E';
  return score >= 990000 ? 'AAA' : score >= 950000 ? 'AA' : score >= 900000 ? 'A' : score >= 800000 ? 'B' : score >= 700000 ? 'C' : 'D';
}
// What each judgement does to fullness. Tuned so that hitting about half the notes holds the music where it
// is and anything better fills it up. Stray presses cost nothing.
const GAIN = { marvelous: 0.035, perfect: 0.035, great: 0.028, good: 0.018, miss: -0.035 };
// A hold (a note written with '='): held to its end it is OK (its share of the score, and a little fullness);
// let go early it is NG, which scores nothing for the hold but never breaks the combo (fun first).
const HOLD_GAIN = 0.015, HOLD_SLACK = 0.25;   // (slack: beats short of the end that still count)
// What each judgement does to the effects mix (wet): misses dry it out faster than hits fill it.
const WET = { marvelous: 0.05, perfect: 0.05, great: 0.035, good: 0.015, miss: -0.12 };
// Failure (Setup, off unless chosen): 'life' drains a gauge on misses and fills it on good hits, and the song
// ends when it empties; 'sudden' ends it on the first miss or dropped hold.
const LIFE = { marvelous: 0.012, perfect: 0.01, great: 0.004, good: 0, miss: -0.08, ok: 0.006, ng: -0.04 };
const LIFE_START = 0.6;
const FAIL_SECS = 2.4, FINISH_SECS = { none: 0.6, fc: 2.8 };   // (the fail and the full-combo moments, before the results)
/** The picture's heat for a combo: tiers at 10, 25, 50 and 100 (render.js turns it into intensity). */
const heatFor = (c) => (c >= 100 ? 1 : c >= 50 ? 0.8 : c >= 25 ? 0.6 : c >= 10 ? 0.4 : c * 0.03);
const START_FULLNESS = 0.22;
const LEAD_IN = 2.0;          // seconds from START to the first bar

export class Game {
  /** knobs: what a turn asks (song.js LEVELS); main passes 'auto' when no FM-1 is connected, so a keyboard
   *  player never meets a knob they can't turn. */
  constructor(engine, song, { offsetMs = 0, onEnd, knobs, fail = 'off' } = {}) {
    this.e = engine; this.song = song; this.offset = offsetMs / 1000; this.onEnd = onEnd;
    this.failMode = fail;              // 'off' | 'life' | 'sudden'
    this.life = fail === 'sudden' ? 1 : LIFE_START;
    this.failed = false;
    this.knobMode = knobs ?? song.knobs ?? 'any';
    this.target = START_FULLNESS;      // where the meter is heading
    this.fullness = START_FULLNESS;    // the slow-moving meter itself
    this.peak = START_FULLNESS;
    this.score = 0; this.combo = 0; this.maxCombo = 0;
    this.counts = { marvelous: 0, perfect: 0, great: 0, good: 0, miss: 0, ok: 0, ng: 0 };
    this.flashes = [];                 // recent judgements, for the screen
    this.keyHits = { white: new Array(16).fill(-1e9), black: new Array(11).fill(-1e9) };   // when each key went down
    this.knobs = [0, 1, 2, 3].map(() => ({ angle: 0, at: -1e9 }));
    this.holds = [];                   // notes being held down now: { note, row, index }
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
    const ctx = this.e.ctx, from = this.song.bars[fromBar]?.startBeat ?? fromBar * 4;
    let parts = 0;
    for (const n of this.song.chart) {
      if (n.beat < from) n.judged = 'skip';
      else if (n.kind === 'turn' && (this.knobMode === 'auto' || n.self)) n.judged = 'auto';   // (plays itself: update; '^' in the chart)
      else parts += n.end && n.kind === 'tap' ? 2 : 1;   // (a hold is its hit and its end)
    }
    this.unit = MAX_SCORE / Math.max(1, parts);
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

  /** The score and the life gauge for one judgement (taps, turns, and holds' ends: 'ok' or 'ng'). */
  account(j) {
    this.counts[j]++;
    this.score += this.unit * VALUE[j];
    if (this.failMode === 'off' || this.failed) return;
    if (this.failMode === 'sudden') { if (j === 'miss' || j === 'ng') this.life = 0; }
    else this.life = Math.min(1, Math.max(0, this.life + LIFE[j]));
    if (this.life <= 0) this.fail();
  }

  /** The gauge ran out: the music falls away, then the results (failed, grade E). */
  fail() {
    this.failed = true; this.failAt = performance.now();
    const now = this.e.ctx.currentTime;
    this.e.play('downlifter', this.seq.fx.input, now, 0, 2, 1);
    this.e.play('impact', this.seq.fx.input, now, 0, 0.1, 0.8);
    this.seq.stop();
    for (const h of this.holds) h.note.holding = false;
    this.holds = [];
  }

  judge(note, j, dtSec) {
    note.judged = j;
    this.account(j);
    this.target = Math.min(1, Math.max(0, this.target + GAIN[j]));
    const now = performance.now();
    this.wetTarget = Math.min(1, Math.max(0.05, this.wetTarget + WET[j]));
    if (j === 'miss') { this.combo = 0; this.lastMiss = now; }
    else {
      this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo);
      if (MILESTONES.includes(this.combo) || (this.combo > 200 && this.combo % 100 === 0)) this.milestone = { n: this.combo, at: now };
    }
    this.flashes.push({ j, row: note.row, key: note.key, zone: note.zone, group: note.group, knob: note.knob, at: now, dt: dtSec });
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
    if (row === 'black') {             // (black keys by level: any (Normal), the note's group (Hard), exact (Expert))
      const bm = this.song.black;
      return bm === 'bar' || (bm === 'group' && BLACK_GROUP[index] === n.group) || n.key === index ? 1 : 0;
    }
    const m = this.song.match;
    if (m === 'zones') return n.zone === index >> 2 ? 1 : 0;
    if (n.key === index) return 1;
    return m === 'near' && Math.abs(n.key - index) === 1 ? 2 : 0;
  }

  /** A key press from Input. */
  press(row, index, perfMs) {
    if (this.ended || this.failed || this.finishing) return;
    this.keyHits[row][index] = performance.now();
    const b = this.beatAt(perfMs, true), bs = this.song.secAt(b);
    let best = null, bestDt = 0, bestM = 0, bestScore = 1e9;
    for (const n of this.song.chart) {
      if (n.judged || n.kind !== 'tap') continue;
      const dt = bs - this.song.secAt(n.beat);
      if (dt < -WINDOWS.good) break;   // the chart is in time order: everything after is later still
      const m = this.matches(n, row, index);
      if (!m || Math.abs(dt) > WINDOWS.good) continue;
      const score = Math.abs(dt) + (m === 2 ? 0.04 : 0);   // the closest in time, the exact key preferred
      if (score < bestScore) { best = n; bestDt = dt; bestM = m; bestScore = score; }
    }
    if (!best) return;                 // a stray press: no penalty, no sound
    const a = Math.abs(bestDt);
    let j = a <= WINDOWS.marvelous ? 'marvelous' : a <= WINDOWS.perfect ? 'perfect' : a <= WINDOWS.great ? 'great' : 'good';
    if (bestM === 2 && (j === 'marvelous' || j === 'perfect')) j = 'great';   // (the key next to it: capped)
    this.judge(best, j, bestDt);
    this.seq.playLead(best, this.e.ctx.currentTime);
    if (best.end) { best.holding = true; this.holds.push({ note: best, row, index }); }
  }

  /** A key let go (Input): a hold on that key ends; short of its end, the bonus stops there. */
  release(row, index, perfMs) {
    if (this.ended || this.failed) return;
    const b = this.beatAt(perfMs, true);
    for (const h of [...this.holds]) if (h.row === row && h.index === index) this.endHold(h, b);
  }

  endHold(h, b) {
    const n = h.note, full = b >= n.end - HOLD_SLACK;
    this.holds.splice(this.holds.indexOf(h), 1);
    n.holding = false; n.holdEnd = full ? n.end : Math.max(n.beat, b); n.held = full ? 'full' : 'dropped';
    this.account(full ? 'ok' : 'ng');
    if (full) this.target = Math.min(1, this.target + HOLD_GAIN);
    this.flashes.push({ j: full ? 'ok' : 'ng', row: n.row, key: n.key, zone: n.zone, group: n.group, at: performance.now(), dt: 0 });
    if (this.flashes.length > 16) this.flashes.shift();
  }

  /** Does this tick count for turn n? any: any knob, either way; knob: the named knob (K1-K4: knob 0-3), either
   *  way; named: the named knob, the right way. (SELECT, ALGORITHM, PRESETS are knobs 4-6.) */
  turnCounts(n, dir, knob) {
    switch (this.knobMode) {
      case 'named': return knob === n.knob && dir === n.dir;
      case 'knob': return knob === n.knob;
      case 'direction': return dir === n.dir;
      case 'auto': return false;
      default: return true;
    }
  }

  /** A knob tick from Input. */
  turn(dir, perfMs, knob = 0) {
    if (this.ended || this.failed) return;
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
    if (this.failed) {                             // the fail moment plays out, then the results
      this.heat += (0 - this.heat) * (1 - Math.exp(-dt / 0.3));
      if (perfNow - this.failAt > FAIL_SECS * 1000) { this.stop(); this.onEnd?.(this.results()); }
      return;
    }
    if (this.finishing) {                          // the song is over: a moment for the full combo, then the results
      if (perfNow - this.finishing.at > (this.finishing.lamp ? FINISH_SECS.fc : FINISH_SECS.none) * 1000) {
        this.stop(); this.onEnd?.(this.results());
      }
      return;
    }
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
      if (n.kind === 'tap' && bs - this.song.secAt(n.beat) > WINDOWS.good) this.judge(n, 'miss', 0);
      if (this.failed) return;
      if (n.kind === 'turn') {
        if (!n.riser && b >= n.beat - 0.05) this.startRiser(n);
        if (b > n.end + 0.25) {
          const slices = Math.ceil((n.end - n.beat) / 0.5);
          let frac = (n.ticks?.size ?? 0) / slices;
          this.judge(n, frac >= 0.9 ? 'marvelous' : frac >= 0.7 ? 'perfect' : frac >= 0.45 ? 'great' : frac >= 0.2 ? 'good' : 'miss', 0);
          if (this.failed) return;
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

    if (b > this.song.totalBeats + 2) this.finishing = { at: perfNow, lamp: this.lamp() };
  }

  /** A turn's sound. On Hard and Expert each knob has its own (K1 a noise sweep, K2 a saw zap, K3 a swelling chord,
   *  K4 a rising tone), so learning the knobs is also learning what they do; elsewhere, the noise sweep. */
  startRiser(n) {
    const t = Math.max(this.e.ctx.currentTime, this.seq.time(n.beat));
    const dur = this.song.secAt(n.end) - this.song.secAt(n.beat);
    const kind = this.knobMode === 'named' || this.knobMode === 'knob' ? ['noise', 'zap', 'swell', 'tone'][n.knob] : 'noise';
    this.e.play('riser', this.seq.lead.input, t, 0, dur, 0.6, {
      kind,
      ctl: (nodes) => { n.riser = nodes; this.sweep(n, 0); },
    });
  }

  /** The full-combo lamp so far: 'mfc' (all marvelous), 'pfc' (nothing under perfect), 'fc' (no miss and no
   *  dropped hold), or null. */
  lamp() {
    const c = this.counts;
    if (c.miss || c.ng) return null;
    if (c.great || c.good) return 'fc';
    return c.perfect ? 'pfc' : 'mfc';
  }

  results() {
    const score = this.failed ? Math.round(this.score) : Math.min(MAX_SCORE, Math.round(this.score));
    return { score, grade: gradeFor(score, this.failed), lamp: this.failed ? null : this.lamp(), failed: this.failed,
      failMode: this.failMode, maxCombo: this.maxCombo, counts: this.counts, peak: this.peak };
  }
}
