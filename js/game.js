// One play of one song: the clock, judging hits and turns, the fullness meter, the score.

import { Sequencer } from './sequencer.js';
import { KNOB_LANE } from './song.js';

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
    this.laneHits = new Array(6).fill(-1);
    this.seq = new Sequencer(engine, song, () => this.fullness);
    this.turnWin = 0.5 * song.spb;     // a knob tick counts toward the turn slice it falls in, +/- this
  }

  start() {
    const ctx = this.e.ctx;
    this.t0 = ctx.currentTime + LEAD_IN;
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
    if (j === 'miss') { this.combo = 0; }
    else { this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo); }
    this.score += POINTS[j] * (1 + Math.min(this.combo, 50) / 50);
    this.flashes.push({ j, lane: note.lane, at: performance.now(), dt: dtSec });
    if (this.flashes.length > 12) this.flashes.shift();
  }

  /** A key or lane press from Input. */
  press(lane, perfMs) {
    if (this.ended) return;
    this.laneHits[lane] = performance.now();
    const b = this.beatAt(perfMs, true), spb = this.song.spb;
    let best = null, bestDt = 1e9;
    for (const n of this.song.chart) {
      if (n.judged || n.kind !== 'tap' || n.lane !== lane) continue;
      const dt = (b - n.beat) * spb;
      if (dt < -WINDOWS.ok) break;     // the chart is in time order: everything after is later still
      if (Math.abs(dt) < Math.abs(bestDt)) { best = n; bestDt = dt; }
    }
    if (!best || Math.abs(bestDt) > WINDOWS.ok) return;   // a stray press: no penalty, no sound
    const a = Math.abs(bestDt);
    this.judge(best, a <= WINDOWS.perfect ? 'perfect' : a <= WINDOWS.good ? 'good' : 'ok', bestDt);
    this.seq.playLead(best, this.e.ctx.currentTime);
  }

  /** A knob tick from Input. */
  turn(dir, perfMs) {
    if (this.ended) return;
    this.laneHits[KNOB_LANE] = performance.now();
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
