// One play of one song: the clock, judging hits and turns, the fullness meter, the score. The sound is the song's
// stems (player.js): the song starts full, as recorded, and only a real run of misses takes tiers away (the miss
// pressure below); a turn sweeps the knobs' filters.

import { StemPlayer } from './player.js';
import { BLACK_GROUP, bonusOf, STRAY, strayOf } from './song.js';

const MILESTONES = [10, 25, 50, 75, 100, 150, 200];

// Hit windows, seconds either side of the note (GOOD's is generous on purpose: see DESIGN.md).
export const WINDOWS = { marvelous: 0.025, perfect: 0.05, great: 0.1, good: 0.15 };
export const TIERS = ['marvelous', 'perfect', 'great', 'good', 'miss'];
// Accuracy: 1,000,000 shared out evenly over everything judged (each tap, each turn, each hold's end), each worth
// this much of its share. The grade comes from it, so it says how well, whatever the song's length.
// The score (David, 2026-12-16: "a combo based multiplier"): each judgement earns POINTS times its value times the
// combo's multiplier: x2 from 10 in a row, x3 from 25, x4 from 50 (the picture's heat steps), back to x1 on a miss.
// The playing style's bonus (song.js STYLE) is added on top, up to half as much again. (The densest Expert chart,
// all marvelous at x4 and +50%, comes to about a million: well inside the FM-1 screen's 2,097,151.)
const VALUE = { marvelous: 1, perfect: 0.98, great: 0.6, good: 0.2, miss: 0, ok: 1, ng: 0 };
export const MAX_SCORE = 1000000;
const POINTS = 100;
/** The combo's multiplier. */
export const multFor = (combo) => (combo >= 50 ? 4 : combo >= 25 ? 3 : combo >= 10 ? 2 : 1);
/** The grade for a final score before the bonus (E: the song was failed). */
export function gradeFor(score, failed) {
  if (failed) return 'E';
  return score >= 990000 ? 'AAA' : score >= 950000 ? 'AA' : score >= 900000 ? 'A' : score >= 800000 ? 'B' : score >= 700000 ? 'C' : 'D';
}
// The miss pressure: a miss adds 1, a hit drains 0.6 (stray presses and holds cost nothing), and it drains a little
// by itself. It takes the top tier away at 8, the next at 10 and the last at 12, and each comes back 3 below where it
// left; the core always plays, and so does the part being played (player.js). Getting back is meant to be quick: while
// anything is missing, each hit in a row drains more than the one before, so about seven bring everything back.
const MISS_ADD = 1, HIT_DRAIN = 0.6, PRESSURE_MAX = 13, DROP_AT = [8, 10, 12], DROP_BACK = 3;
const COMEBACK = 0.2, COMEBACK_MAX = 2, REST_DRAIN = 0.3;   // (more for each hit in a row, at most this much a hit; a second)
// A hold: held to its end it is OK (its share of the score, and a little fullness); let go early it is NG, which
// scores nothing for the hold but never breaks the combo (fun first).
// Letting go isn't timed (as in StepMania): a key let go within HOLD_GRACE of the end counts as held to it, and
// one let go sooner can be pressed again within HOLD_GRACE to carry on. Only then is the hold dropped.
const HOLD_GRACE = 0.25;   // seconds
// Failure (Setup, off unless chosen): 'life' drains a gauge on misses and fills it on good hits, and the song
// ends when it empties; 'sudden' ends it on the first miss or dropped hold.
const LIFE = { marvelous: 0.012, perfect: 0.01, great: 0.004, good: 0, miss: -0.08, ok: 0.006, ng: -0.04 };
const LIFE_START = 0.6;
const FAIL_SECS = 2.4, FINISH_SECS = { none: 0.6, fc: 2.8 };   // (the fail and the full-combo moments, before the results)
/** The picture's heat for a combo: tiers at 10, 25, 50 and 100 (render.js turns it into intensity). */
const heatFor = (c) => (c >= 100 ? 1 : c >= 50 ? 0.8 : c >= 25 ? 0.6 : c >= 10 ? 0.4 : c * 0.03);
const LEAD_IN = 2.0;          // seconds from START to the first beat played

export class Game {
  /** stems: StemEngine.load's result. knobs: what a turn asks, if not the song's style; main passes 'auto' when no
   *  FM-1 is connected, so a keyboard player never meets a knob they can't turn. */
  constructor(engine, song, stems, { offsetMs = 0, onEnd, knobs, fail = 'off', practice = null, thin = true, stray = 'free' } = {}) {
    this.practice = practice;          // (practice.js: { rate, a, b, pass, last } for the picture; the end comes straight away)
    this.e = engine; this.song = song; this.offset = offsetMs / 1000; this.onEnd = onEnd;
    this.failMode = fail;              // 'off' | 'life' | 'sudden'
    this.life = fail === 'sudden' ? 1 : LIFE_START;
    this.failed = false;
    this.knobMode = knobs ?? song.knobs ?? 'any';
    this.pressure = 0;                 // the miss pressure (above)
    this.drop = 0;                     // how many tiers it has taken away
    this.target = 1;                   // where the picture's fullness meter is heading (it follows the pressure)
    this.fullness = 1;                 // the slow-moving meter itself
    this.peak = 1;
    this.base = 0; this.combo = 0;        // (base: the accuracy, out of MAX_SCORE)
    this.points = 0;                      // (the score before the playing style's bonus)
    this.stray = practice ? 'free' : strayOf(stray);   // what a press matching no note costs (song.js STRAY)
    this.bonus = Math.round(100 * (bonusOf({ match: song.match, black: song.black, knobs: this.knobMode }) + STRAY[this.stray].bonus)) / 100;
    this.maxCombo = 0;
    this.counts = { marvelous: 0, perfect: 0, great: 0, good: 0, miss: 0, ok: 0, ng: 0, stray: 0 };
    this.flashes = [];                 // recent judgements, for the screen
    this.keyHits = { white: new Array(16).fill(-1e9), black: new Array(11).fill(-1e9) };   // when each key went down
    this.knobs = [0, 1, 2, 3].map(() => ({ angle: 0, at: -1e9 }));
    this.holds = [];                   // notes being held down now: { note, row, index, letGo: the beat it was let go at, or null }
    this.milestone = null;
    this.heat = 0; this.lastMiss = -1e9;
    // (seq: the picture reads its states and changes. thin false, Setup's "Misses thin out the music" off: the
    // pressure still moves the picture's meter, but no instrument leaves.)
    this.seq = new StemPlayer(engine, song, stems, () => (thin ? this.drop : 0));
  }

  /** fromBar: start partway in; the notes before it are left out. toBar: end there (practice). lead: start the music
   *  this many bars earlier; wait: seconds before it starts. */
  start(fromBar = 0, { toBar = null, lead = 0, wait = LEAD_IN } = {}) {
    const ctx = this.e.ctx, song = this.song, from = song.bars[fromBar]?.startBeat ?? fromBar * 4;
    this.toBeat = toBar == null ? song.totalBeats : song.bars[toBar]?.startBeat ?? song.totalBeats;
    let parts = 0;
    for (const n of song.chart) {
      if (n.beat < from || n.beat >= this.toBeat - 1e-6) n.judged = 'skip';
      else if (n.kind === 'turn' && this.knobMode === 'auto') n.judged = 'auto';   // (plays itself: update)
      else parts += n.end && n.kind === 'tap' ? 2 : 1;   // (a hold is its hit and its end)
    }
    this.unit = MAX_SCORE / Math.max(1, parts);
    // the first beat played is heard `wait` from now; from the top, the audio's own lead-in (before beat 0) plays whole
    const first = song.bars[Math.max(0, fromBar - lead)]?.startBeat ?? from;
    this.t0 = ctx.currentTime + wait - song.secAt(first);
    if (first <= 0) this.t0 = Math.max(this.t0, ctx.currentTime + 0.1 + song.offset);
    this.seq.start(this.t0, first);
    this.lastFrame = performance.now();
    this.ended = false;
  }
  stop() { if (!this.ended) this.seq.stop(); this.ended = true; }

  heardAt(perfMs) { return this.e.heardAt(perfMs); }
  /** Song position in beats as heard at perfMs. `input` applies the tap calibration offset. */
  beatAt(perfMs, input = false) {
    return this.song.beatAt(this.heardAt(perfMs) - this.t0 - (input ? this.offset : 0));   // (through the tempo map)
  }

  get score() { return this.points * (1 + this.bonus); }
  /** The combo's multiplier now: 1-4. */
  get mult() { return multFor(this.combo); }

  /** The score and the life gauge for one judgement (taps, turns, and holds' ends: 'ok' or 'ng'). */
  account(j) {
    this.counts[j]++;
    this.base += this.unit * VALUE[j];
    this.points += POINTS * VALUE[j] * this.mult;
    if (this.failMode === 'off' || this.failed) return;
    if (this.failMode === 'sudden') { if (j === 'miss' || j === 'ng') this.life = 0; }
    else this.life = Math.min(1, Math.max(0, this.life + LIFE[j]));
    if (this.life <= 0) this.fail();
  }

  /** The gauge ran out: the music slows to a halt like a stopping tape, then the results (failed, grade E). */
  fail() {
    this.failed = true; this.failAt = performance.now();
    this.seq.tapeStop();
    for (const h of this.holds) h.note.holding = false;
    this.holds = [];
  }

  judge(note, j, dtSec) {
    note.judged = j;
    if (j === 'miss') this.pressure = Math.min(PRESSURE_MAX, this.pressure + MISS_ADD);
    else this.relieve(this.drop ? Math.min(COMEBACK_MAX, HIT_DRAIN + COMEBACK * (this.combo + 1)) : HIT_DRAIN);
    while (this.drop < DROP_AT.length && this.pressure >= DROP_AT[this.drop]) this.drop++;
    this.target = 1 - this.pressure / PRESSURE_MAX;
    const now = performance.now();
    if (j === 'miss') {
      this.combo = 0; this.lastMiss = now;               // (the music plays on: DDR's way, a miss mutes nothing)
    } else {
      this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo);
      if (MILESTONES.includes(this.combo) || (this.combo > 200 && this.combo % 100 === 0)) this.milestone = { n: this.combo, at: now };
    }
    this.account(j);                                    // (after the combo: the 10th in a row already earns x2)
    this.flashes.push({ j, row: note.row, key: note.key, zone: note.zone, group: note.group, knob: note.knob, at: now, dt: dtSec });
    if (this.flashes.length > 16) this.flashes.shift();
  }

  /** The miss pressure going down: tiers come back, the meter climbs. */
  relieve(x) {
    this.pressure = Math.max(0, this.pressure - x);
    while (this.drop > 0 && this.pressure < DROP_AT[this.drop - 1] - DROP_BACK) this.drop--;
    this.target = 1 - this.pressure / PRESSURE_MAX;
  }

  /** A message for the player, shown on screen for a few seconds (the same one isn't repeated meanwhile). */
  warn(text) {
    const now = performance.now();
    if (this.warning?.text === text && now - this.warning.at < 6000) return;
    this.warning = { text, at: now };
  }

  /** Does a press of (row, index) play note n in this style? 0: no, 1: yes, 2: yes but capped at great. */
  matches(n, row, index) {
    if (n.row !== row) return 0;
    if (row === 'black') {             // (black keys by style: any, the note's group, exact)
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
    for (const h of this.holds) {      // a hold let go a moment ago, pressed again: it carries on
      if (h.letGo != null && this.matches(h.note, row, index) && bs - this.song.secAt(h.letGo) <= HOLD_GRACE) {
        h.letGo = null; h.row = row; h.index = index; h.note.holding = true;
      }
    }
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
    if (!best) { this.strayPress(row, index, bs); return; }   // (a stray press: free, unless Setup says otherwise)
    const a = Math.abs(bestDt);
    let j = a <= WINDOWS.marvelous ? 'marvelous' : a <= WINDOWS.perfect ? 'perfect' : a <= WINDOWS.great ? 'great' : 'good';
    if (bestM === 2 && (j === 'marvelous' || j === 'perfect')) j = 'great';   // (the key next to it: capped)
    this.judge(best, j, bestDt);
    if (best.end) { best.holding = true; this.holds.push({ note: best, row, index, letGo: null }); }
  }

  /** A press that matched no note. Free: nothing. 'combo': the combo and its multiplier start again. 'miss': that,
   *  and a note's share of the accuracy, the miss pressure and the life gauge too. Not before the first note comes
   *  into reach or after the last (warming up, the last chord ringing), and not on a hold carried on (press). */
  strayPress(row, index, bs) {
    if (this.stray === 'free' || this.failed) return;
    const ch = this.song.chart.filter((n) => n.judged !== 'skip' && n.kind === 'tap');
    if (!ch.length || bs < this.song.secAt(ch[0].beat) - 1 || bs > this.song.secAt(ch.at(-1).end ?? ch.at(-1).beat) + 0.5) return;
    if (this.holds.some((h) => h.row === row && h.index === index && h.letGo == null)) return;
    const now = performance.now();
    this.counts.stray++;
    this.combo = 0; this.lastMiss = now;
    if (this.stray === 'miss') {
      this.base = Math.max(0, this.base - this.unit);
      this.pressure = Math.min(PRESSURE_MAX, this.pressure + MISS_ADD);
      while (this.drop < DROP_AT.length && this.pressure >= DROP_AT[this.drop]) this.drop++;
      this.target = 1 - this.pressure / PRESSURE_MAX;
      if (this.failMode === 'sudden') this.life = 0;
      else if (this.failMode === 'life') this.life = Math.max(0, this.life + LIFE.miss);
      if (this.failMode !== 'off' && this.life <= 0) this.fail();
    }
    this.flashes.push({ j: 'stray', row, key: index, zone: index >> 2, group: row === 'black' ? BLACK_GROUP[index] : undefined, at: now, dt: 0 });
    if (this.flashes.length > 16) this.flashes.shift();
  }

  /** A key let go (Input): a hold on that key has HOLD_GRACE left to reach its end or be pressed again (update). */
  release(row, index, perfMs) {
    if (this.ended || this.failed) return;
    const b = this.beatAt(perfMs, true);
    for (const h of this.holds) if (h.letGo == null && h.row === row && h.index === index) { h.letGo = b; h.note.holding = false; }
  }

  /** Holds that are over by beat b: dropped (let go, and the grace ran out before the end), or held to the end. */
  checkHolds(b) {
    const bs = this.song.secAt(b);
    for (const h of [...this.holds]) {
      const until = h.letGo == null ? Infinity : this.song.secAt(h.letGo) + HOLD_GRACE;
      if (until < Math.min(bs, this.song.secAt(h.note.end))) this.endHold(h, h.letGo, false);
      else if (b >= h.note.end) this.endHold(h, b, true);
    }
  }

  endHold(h, b, full) {
    const n = h.note;
    this.holds.splice(this.holds.indexOf(h), 1);
    n.holding = false; n.holdEnd = full ? n.end : Math.max(n.beat, b); n.held = full ? 'full' : 'dropped';
    this.account(full ? 'ok' : 'ng');
    this.flashes.push({ j: full ? 'ok' : 'ng', row: n.row, key: n.key, zone: n.zone, group: n.group, at: performance.now(), dt: 0 });
    if (this.flashes.length > 16) this.flashes.shift();
  }

  /** Does this tick count for turn n? any: any knob, either way; knob: the named knob (K1-K4: knob 0-3), either
   *  way; named: the named knob, the right way. (SELECT, ALGORITHM, PRESETS are knobs 4-6.) */
  turnCounts(n, dir, knob) {
    switch (this.knobMode) {
      case 'named': return knob === n.knob && dir === n.dir;
      case 'knob': return knob === n.knob;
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
      this.sweep(n, Math.min(1, n.ticks.size / Math.ceil((n.end - n.beat) / 0.5)));   // the sound follows the hand
    }
  }

  /** A turn's sound at progress 0..1 (the hand's, or on 'auto' the music's own). When turns name their knob each has
   *  its own (player.js KNOB_SOUNDS); elsewhere K1's. */
  sweep(n, prog) {
    if (n.released) return;
    const k = this.knobMode === 'named' || this.knobMode === 'knob' ? n.knob : 0;
    this.seq.knob(k, n.dir, prog);
  }
  releaseTurn(n) {
    if (n.released) return;
    n.released = true;
    this.seq.knobRelease(this.song.spbAt(n.end));
  }

  /** Called every animation frame: misses, turn endings, the meter, the end. */
  update(perfNow) {
    if (this.ended) return;
    const dt = Math.min(0.1, (perfNow - this.lastFrame) / 1000);
    this.lastFrame = perfNow;
    if (this.failed) {                             // the fail moment plays out, then the results
      this.heat += (0 - this.heat) * (1 - Math.exp(-dt / 0.3));
      if (perfNow - this.failAt > FAIL_SECS * 1000) { this.ended = true; this.onEnd?.(this.results()); }
      return;
    }
    if (this.finishing) {                          // the song is over: a moment for the full combo, then the results
      if (perfNow - this.finishing.at > (this.finishing.lamp ? FINISH_SECS.fc : FINISH_SECS.none) * 1000) {
        this.stop(); this.onEnd?.(this.results());
      }
      return;
    }
    const b = this.beatAt(perfNow, true), bs = this.song.secAt(b);
    this.checkHolds(b);

    for (const n of this.song.chart) {
      if (n.beat > b + 2) break;
      if (n.kind === 'turn' && b > n.end && !n.released && n.judged !== 'skip') this.releaseTurn(n);
      if (n.judged === 'auto') {                   // a turn that plays itself: its sweep moves with the music
        if (b >= n.beat && b <= n.end) this.sweep(n, (b - n.beat) / (n.end - n.beat));
        continue;
      }
      if (n.judged) continue;
      if (n.kind === 'tap' && bs - this.song.secAt(n.beat) > WINDOWS.good) this.judge(n, 'miss', 0);
      if (this.failed) return;
      if (n.kind === 'turn' && b > n.end + 0.25) {
        const slices = Math.ceil((n.end - n.beat) / 0.5);
        const frac = (n.ticks?.size ?? 0) / slices;
        this.judge(n, frac >= 0.9 ? 'marvelous' : frac >= 0.7 ? 'perfect' : frac >= 0.45 ? 'great' : frac >= 0.2 ? 'good' : 'miss', 0);
        if (this.failed) return;
      }
    }

    this.relieve(REST_DRAIN * dt);
    // The meter moves slowly toward where the playing has put it (time constant ~1.2 s).
    this.fullness += (this.target - this.fullness) * (1 - Math.exp(-dt / 1.2));
    this.peak = Math.max(this.peak, this.fullness);
    this.seq.shape(this.fullness);
    // the heat climbs over ~1.5 s and cools in ~0.4 s
    const h = heatFor(this.combo);
    this.heat += (h - this.heat) * (1 - Math.exp(-dt / (h > this.heat ? 1.5 : 0.4)));

    if (this.practice) {                           // a part: over as soon as its last note can't be hit any more
      if (bs > this.song.secAt(this.toBeat) + (this.toBeat < this.song.totalBeats ? WINDOWS.good + 0.05 : 0)) { for (const h of [...this.holds]) this.endHold(h, b, true); this.stop(); this.onEnd?.(this.results()); }
      return;
    }
    if (b > this.song.totalBeats) this.finishing = { at: perfNow, lamp: this.lamp() };
  }

  /** The full-combo lamp so far: 'mfc' (all marvelous), 'pfc' (nothing under perfect), 'fc' (no miss and no
   *  dropped hold), or null. */
  lamp() {
    const c = this.counts;
    if (c.miss || c.ng || c.stray) return null;
    if (c.great || c.good) return 'fc';
    return c.perfect ? 'pfc' : 'mfc';
  }

  results() {
    const base = Math.min(MAX_SCORE, Math.round(this.base));
    return { score: Math.round(this.score), points: Math.round(this.points), base, accuracy: base / MAX_SCORE, bonus: this.bonus, grade: gradeFor(base, this.failed), lamp: this.failed ? null : this.lamp(), failed: this.failed,
      failMode: this.failMode, stray: this.stray, maxCombo: this.maxCombo, counts: this.counts, peak: this.peak };
  }
}
