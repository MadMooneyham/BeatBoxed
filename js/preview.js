// The menu's preview: the highlighted song's own stems from its preview point (song.json "preview", else its
// first chorus or drop, else a third of the way in), every tier in, round and round, fading in and out. The
// stems it decodes stay ready, so pressing Play starts at once.

import { StemPlayer } from './player.js';
import { compile } from './song.js';

const FULL = 0.9, FADE = 0.6;

export class Preview {
  constructor(engine, onState) { this.e = engine; this.onState = onState; this.player = null; this.token = 0; }

  /** Where a preview starts, in beats: song.json's preview.start (seconds into the audio), else the first
   *  section called chorus or drop, else a third of the way in, on a bar line. */
  static startBeat(song) {
    const p = song.def.preview;
    if (p?.start != null) return song.beatAt(p.start - song.offset);
    for (const name of ['chorus', 'drop']) {
      const bar = song.bars.find((b) => b.section.toLowerCase().startsWith(name));
      if (bar) return bar.startBeat;
    }
    const bar = song.bars[Math.floor(song.bars.length / 3)];
    return bar?.startBeat ?? 0;
  }

  async play(def) {
    this.stop();
    const token = ++this.token;
    this.onState?.('loading');
    let stems;
    try { stems = await this.e.load(def); } catch (err) { if (token === this.token) this.onState?.('error'); console.warn(err); return; }
    if (token !== this.token) return;
    this.onState?.('playing');
    const song = compile(def, { level: 'normal' });
    const from = Preview.startBeat(song);
    const secs = def.preview?.length ?? Math.min(24, song.secAt(from + 64) - song.secAt(from));
    const round = () => {
      if (token !== this.token) return;
      this.player?.stop(FADE);
      const pl = (this.player = new StemPlayer(this.e, song, stems, () => FULL));
      for (const t of pl.tiers) { t.on = true; t.gate.gain.value = 1; }
      pl.shape(FULL);
      const now = this.e.ctx.currentTime, t0 = now + 0.1 - song.secAt(from);
      pl.out.gain.setValueAtTime(0, now); pl.out.gain.linearRampToValueAtTime(1, now + 0.1 + FADE);
      pl.start(t0, from);
      clearInterval(pl.timer);                    // (no bar-line decisions: every tier stays in)
      this.song = song; this.t0 = t0;
      this.timer = setTimeout(round, secs * 1000);
    };
    round();
  }

  /** The beat heard now (for the menu's scene to pulse with), or null when nothing plays. */
  beat() { return this.player ? this.song.beatAt(this.e.heardAt(performance.now()) - this.t0) : null; }

  stop() {
    this.token++;
    clearTimeout(this.timer);
    this.player?.stop(FADE / 2);
    this.player = null;
  }
}
