// The menu's preview: the highlighted song's chorus (or its drop, or a third of the way in) at nearly full
// fullness, the melody included, 16 bars round and round. Scheduled a little at a time, so switching songs
// stops it at once.

import { Sequencer } from './sequencer.js';
import { compile } from './song.js';

const BARS = 16, FULL = 0.85;

export class Preview {
  constructor(engine) { this.e = engine; this.seq = null; }

  /** Where a preview starts: the first chorus, drop or B section, else a third of the way in (in beats). */
  static startBeat(song) {
    for (const name of ['chorus', 'drop', 'b', 'build']) {
      const bar = song.bars.find((b) => b.section === name);
      if (bar) return bar.startBeat;
    }
    return Math.floor((song.totalBeats / 3) / 4) * 4;
  }

  play(def) {
    this.stop();
    const e = this.e, song = compile(def, { level: 'normal' });
    e.prepare(song);                              // (its recordings start loading: ready by the time Play is pressed)
    const from = Preview.startBeat(song), to = Math.min(song.totalBeats, from + BARS * 4);
    const seq = (this.seq = new Sequencer(e, song, () => FULL));
    seq.t0 = e.ctx.currentTime + 0.15 - song.secAt(from);
    seq.nextBar = Math.max(0, song.bars.findIndex((b) => b.startBeat >= from));
    for (const l of seq.layers) { const i = l.def.events.findIndex((ev) => ev.beat >= from); l.next = i < 0 ? l.def.events.length : i; }
    seq.fxNext = (() => { const i = (song.fx ?? []).findIndex((x) => x.beat >= from); return i < 0 ? (song.fx ?? []).length : i; })();
    e.setFullness(FULL); e.setWet(0.7);
    seq.shape(FULL);
    this.song = song; this.from = from;
    let note = song.chart.findIndex((n) => n.beat >= from);
    if (note < 0) note = song.chart.length;
    this.timer = setInterval(() => {
      const now = e.ctx.currentTime, horizon = now + 0.15;
      if (seq.time(to) < horizon) {                  // the 16 bars are done: round again
        this.play(def);
        return;
      }
      seq.tick();
      while (note < song.chart.length && seq.time(song.chart[note].beat) < horizon) {   // the tune, as if played
        const n = song.chart[note++];
        if (n.kind === 'tap' && n.beat < to) seq.playLead(n, Math.max(now, seq.time(n.beat)), 0.8);
      }
    }, 25);
  }

  /** The beat heard now (for the menu's scene to pulse with), or null when nothing plays. */
  beat() { return this.seq ? this.song.beatAt(this.e.heardAt(performance.now()) - this.seq.t0) : null; }

  stop() {
    clearInterval(this.timer);
    this.seq?.stop();
    this.seq = null;
  }
}
