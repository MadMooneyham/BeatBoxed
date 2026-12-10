// A mix check without ears: render part of a track offline (faster than real time) and measure it.
// In the browser console, on the game page:
//   const { renderTrack, checkAll } = await import('./js/render-test.js');
//   await checkAll()                       // every track: peak, loudness, clipping, at full and at low fullness
//   await renderTrack(def, { seconds: 20, fullness: 1, from: 16 })   // one track; returns the stats and the buffer

import { Engine, SAMPLE_RATE } from './audio.js';
import { Sequencer } from './sequencer.js';
import { compile } from './song.js';
import { allSongs } from './library.js';

const db = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);

/** Render `seconds` of a track from beat `from` with fullness held at `fullness`; the melody played too. */
export async function renderTrack(def, { seconds = 16, fullness = 1, from = 32 } = {}) {
  const sr = SAMPLE_RATE, ctx = new OfflineAudioContext(2, sr * seconds, sr);
  const e = new Engine(ctx), song = compile(def);
  await e.prepare(song);                             // (the X0X instruments, the recordings it uses)
  const seq = new Sequencer(e, song, () => fullness);
  seq.t0 = -song.secAt(from);                        // so beat `from` is at time 0
  // skip what comes before `from`
  seq.nextBar = song.bars.findIndex((b) => b.startBeat >= from);
  for (const l of seq.layers) { l.next = l.def.events.findIndex((ev) => ev.beat >= from); if (l.next < 0) l.next = l.def.events.length; }
  seq.fxNext = (() => { const i = (song.fx ?? []).findIndex((x) => x.beat >= from); return i < 0 ? (song.fx ?? []).length : i; })();
  e.setFullness(fullness);
  seq.shape(fullness);
  seq.tick(seconds);
  for (const n of song.chart) {                     // the player's melody, as if every note were hit
    const t = seq.time(n.beat);
    if (n.kind === 'tap' && t >= 0 && t < seconds) seq.playLead(n, t);
  }
  await Promise.all([e.x0x?.sync(), e.juno?.sync(), e.mono?.sync(), e.fx?.sync()]);   // (every note they were sent has arrived first)
  const buf = await ctx.startRendering();
  let peak = 0, sum = 0, clip = 0, bad = 0, n = 0;
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = sr * 0.5; i < d.length; i++) {      // (the first half second: layers fading in)
      const v = d[i];
      if (!Number.isFinite(v)) { bad++; continue; }
      const a = Math.abs(v);
      if (a > peak) peak = a;
      if (a > 0.995) clip++;
      sum += v * v; n++;
    }
  }
  const rms = Math.sqrt(sum / Math.max(1, n));
  return { id: def.id, fullness, peakDb: +db(peak).toFixed(1), rmsDb: +db(rms).toFixed(1), clipped: clip, broken: bad, buffer: buf };
}

/** Every track at full and at low fullness: a table of peak and loudness, and any trouble. */
export async function checkAll({ seconds = 12 } = {}) {
  const rows = [];
  for (const def of allSongs()) {
    for (const fullness of [1, 0.2]) {
      const r = await renderTrack(def, { seconds, fullness });
      delete r.buffer;
      rows.push(r);
    }
  }
  return rows;
}

/** Every voice on its own: a short phrase rendered offline; peak and loudness each, and whether it is silent or
 *  broken (NaN). Run checkVoices() in the console. */
export async function checkVoices(names) {
  const { INST } = await import("./audio.js");
  const out = [];
  for (const name of names ?? Object.keys(INST)) {
    const sr = SAMPLE_RATE, ctx = new OfflineAudioContext(2, sr * 3, sr), e = new Engine(ctx);
    await e.ready;
    try {
      for (const [i, n] of [[0, 48], [0, 55], [0, 64], [1, 60], [1.5, 67], [2, 72]]) INST[name](e, ctx.destination, 0.05 + i * 0.6, n, 0.5, 0.9, {});
    } catch (err) { out.push({ name, error: String(err) }); continue; }
    await Promise.all([e.x0x?.sync(), e.juno?.sync(), e.mono?.sync(), e.fx?.sync()]);
    const buf = await ctx.startRendering();
    let peak = 0, sum = 0, bad = 0, n = 0;
    for (let c = 0; c < 2; c++) for (const v of buf.getChannelData(c)) { if (!Number.isFinite(v)) { bad++; continue; } peak = Math.max(peak, Math.abs(v)); sum += v * v; n++; }
    out.push({ name, peak: +db(peak).toFixed(1), rms: +db(Math.sqrt(sum / n)).toFixed(1), bad });
  }
  console.table(out);
  return out;
}
