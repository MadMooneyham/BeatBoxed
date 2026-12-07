// One play of one song: the clock, judging hits and turns, the fullness meter, the score.

import { Sequencer } from './sequencer.js';

const MILESTONES = [10, 25, 50, 75, 100, 150, 200];

// Hit windows, seconds either side of the note (generous on purpose: see DESIGN.md).
export const WINDOWS = { perfect: 0.05, good: 0.1, ok: 0.15 };
// What each judgement does to fullness. Tuned so that hitting about half the notes holds the music where it
// is and anything better fills it up. Stray presses cost nothing.
const GAIN = { perfect: 0.035, good: 0.028, ok: 0.018, miss: -0.035 };
const POINTS = { perfect: 300, good: 200, ok: 100, miss: 0 };
const START_FULLNESS = 0.22;
const LEAD_IN = 2.0;          // seconds from START to the first bar

export class Game {
  constructor(engine, song, { offsetMs = 0, onEnd } = {}) {
    this.e = engine; this.song = song; this.offset = offsetMs / 1000; this.onEnd = onEnd;
    this.target = START_FULLNESS;      // where the meter is heading
    this.fullness = START_FULLNESS;    // the slow-moving meter itself
    this.peak = START_FULLNESS;
    this.score = 0; this.combo = 0; this.maxCombo = 0;
    this.counts = { perfect: 0, good: 0, ok: 0, miss: 0 };
    this.flashes = [];                 // recent judgements, for the screen
    this.keyHits = { white: new Array(16).fill(-1e9), black: new Array(11).fill(-1e9) };   // when each key went down
    this.knobs = [0, 1, 2, 3].map(() => ({ angle: 0, at: -1e9 }));
    this.milestone = null;
    this.seq = new Sequencer(engine, song, () => this.fullness);
    this.turnWin = 0.5 * song.spb;     // a knob tick counts toward the turn slice it falls in, +/- this
  }

  /** fromBar (debugging, track writing): start partway in; the notes before it are left out. */
  start(fromBar = 0) {
    const ctx = this.e.ctx, from = fromBar * 4;
    for (const n of this.song.chart) if (n.beat < from) n.judged = 'skip';
    this.t0 = ctx.currentTime + LEAD_IN - from * this.song.spb;
    this.seq.start(this.t0);
    this.lastFrame = performance.now();
    this.ended = false;
  }
  stop() { this.seq.stop(); this.ended = true; }

  heardAt(perfMs) { return this.e.heardAt(perfMs); }
  /** Song position in beats as heard at perfMs. `input` applies the tap calibration offset. */
  beatAt(perfMs, input = false) {
    return (this.heardAt(perfMs) - this.t0 - (input ? this.offset : 0)) / this.song.spb;
  }

  judge(note, j, dtSec) {
    note.judged = j;
    this.counts[j]++;
    this.target = Math.min(1, Math.max(0, this.target + GAIN[j]));
    const now = performance.now();
    if (j === 'miss') { this.combo = 0; }
    else {
      this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo);
      if (MILESTONES.includes(this.combo) || (this.combo > 200 && this.combo % 100 === 0)) this.milestone = { n: this.combo, at: now };
    }
    this.score += POINTS[j] * (1 + Math.min(this.combo, 50) / 50);
    this.flashes.push({ j, row: note.row, key: note.key, zone: note.zone, at: now, dt: dtSec });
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
    const b = this.beatAt(perfMs, true), spb = this.song.spb;
    let best = null, bestDt = 0, bestM = 0, bestScore = 1e9;
    for (const n of this.song.chart) {
      if (n.judged || n.kind !== 'tap') continue;
      const dt = (b - n.beat) * spb;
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
  }

  /** A knob tick from Input. */
  turn(dir, perfMs, knob = 0) {
    if (this.ended) return;
    this.knobs[knob % 4].angle += dir * 0.35;
    this.knobs[knob % 4].at = performance.now();
    const b = this.beatAt(perfMs, true);
    for (const n of this.song.chart) {
      if (n.kind !== 'turn' || n.judged) continue;
      if (b < n.beat - 0.5 || b > n.end + 0.25) continue;
      n.ticks ??= new Set();
      const slice = Math.floor(Math.max(0, Math.min(b, n.end - 0.01) - n.beat) / 0.5);   // half-beat slices
      n.ticks.add(slice);
      n.wrongWay = (n.wrongWay ?? 0) + (dir === n.dir ? 0 : 1);
      n.rightWay = (n.rightWay ?? 0) + (dir === n.dir ? 1 : 0);
      if (n.riser) {               // the sweep follows the hand
        const prog = Math.min(1, n.ticks.size / Math.ceil((n.end - n.beat) / 0.5));
        const now = this.e.ctx.currentTime;
        n.riser.f.frequency.setTargetAtTime(400 * Math.pow(18, n.dir > 0 ? prog : 1 - prog), now, 0.08);
        n.riser.g.gain.setTargetAtTime(0.25 + 0.35 * prog, now, 0.05);
      }
    }
  }

  /** Called every animation frame: misses, turn endings, the meter, the end. */
  update(perfNow) {
    if (this.ended) return;
    const dt = Math.min(0.1, (perfNow - this.lastFrame) / 1000);
    this.lastFrame = perfNow;
    const b = this.beatAt(perfNow, true), spb = this.song.spb;

    for (const n of this.song.chart) {
      if (n.beat > b + 2) break;
      if (n.judged) continue;
      if (n.kind === 'tap' && (b - n.beat) * spb > WINDOWS.ok) this.judge(n, 'miss', 0);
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

    if (b > this.song.totalBeats + 2 && !this.ended) {
      this.stop();
      this.onEnd?.(this.results());
    }
  }

  startRiser(n) {
    const t = Math.max(this.e.ctx.currentTime, this.seq.time(n.beat));
    const dur = (n.end - n.beat) * this.song.spb;
    this.e.play('riser', this.seq.lead.input, t, 0, dur, 0.6, {
      ctl: (f, g) => { n.riser = { f, g }; f.frequency.value = n.dir > 0 ? 400 : 7200; },
    });
  }

  results() {
    const total = this.song.chart.length || 1;
    const acc = (this.counts.perfect + this.counts.good * 0.7 + this.counts.ok * 0.4) / total;
    return { score: Math.round(this.score), maxCombo: this.maxCombo, counts: this.counts, accuracy: acc, peak: this.peak, total };
  }
}
