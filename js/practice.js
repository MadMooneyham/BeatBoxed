// Practice: part of a song, or all of it, slower and round again. The panel (speed, a strip of the song's bars to drag
// over, its sections as buttons) and the sound for it (stretch.js). main.js runs the passes.

import { compile, tempoMap, totalBeats, barsOf } from './song.js';
import { stretched } from './stretch.js';

export const SPEEDS = [0.5, 0.6, 0.7, 0.8, 0.9, 1];
const GOOD = 0.9;                    // a pass this accurate makes the next one faster, when asked to
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ZONE = ['#2ee6ff', '#6bff5e', '#ffd23f', '#ff4fb0'];

/** The song at another speed: the same beats, further apart. */
export function slowed(def, rate) {
  if (rate === 1) return def;
  const t = def.timing ?? {};
  return { ...def, length: (def.length ?? 120) / rate, timing: { ...t, offset: (t.offset ?? 0) / rate, bpms: (t.bpms ?? [{ beat: 0, bpm: 120 }]).map((b) => ({ ...b, bpm: b.bpm * rate })) } };
}

/** The faster speed after a good pass, if the player wants that; else the same. */
export function nextRate(p, accuracy) {
  return p.faster && accuracy >= GOOD ? SPEEDS.find((s) => s > p.rate + 1e-6) ?? p.rate : p.rate;
}

/** The sound for bars [a, b) at a speed, shaped as StemEngine.load's result: one buffer, every tier in it (practice
 *  never thins), `skip` being where in the slowed song it starts. A bar of music comes before the loop. */
export async function practiceStems(engine, def, stems, { rate, a, b }, onProgress) {
  const tm = tempoMap(def.timing?.bpms), total = totalBeats(def, tm), bars = barsOf(def.timing?.meter, total), off = def.timing?.offset ?? 0;
  const from = a > 0 ? Math.max(0, off + tm.secAt(bars[a - 1].startBeat) - 0.1) : 0;
  const to = Math.min(def.length ?? 1e9, off + tm.secAt(bars[b]?.startBeat ?? total) + 1.5);
  const parts = Object.values(stems).flat(), [l, r] = await stretched(parts, from, to, rate, engine.ctx.sampleRate, onProgress);
  const buffer = engine.ctx.createBuffer(2, l.length, engine.ctx.sampleRate);
  buffer.copyToChannel(l, 0); buffer.copyToChannel(r, 1);
  return { core: [{ tier: 'core', buffer, gain: 1, skip: from / rate }], tier2: [], tier3: [], full: [], lead: [] };
}

/** The four bars (or so) where most was missed: [a, b), or null. */
export function hardestBars(song) {
  const miss = song.bars.map(() => 0), at = (beat) => Math.max(0, song.bars.findLastIndex((x) => x.startBeat <= beat + 1e-6));
  for (const n of song.chart) if (n.judged === 'miss' || n.held === 'dropped') miss[at(n.beat)]++;
  let best = 0, from = -1;
  for (let i = 0; i < miss.length; i++) { const s = miss.slice(i, i + 4).reduce((x, y) => x + y, 0); if (s > best) { best = s; from = i; } }
  return from < 0 ? null : [from, Math.min(miss.length, from + 4)];
}

/** The panel. box: the element to fill; p: { def, level, rate, a, b, faster } as it was last; start(p), close(). */
export function practicePanel(box, p, { start, close }) {
  const song = compile(p.def, { level: p.level }), bars = song.bars, N = bars.length;
  p.b = Math.min(N, p.b ?? N); p.a = Math.max(0, Math.min(p.b - 1, p.a ?? 0)); p.rate ??= 0.7; p.faster ??= true;
  const at = (beat) => Math.max(0, bars.findLastIndex((x) => x.startBeat <= beat + 1e-6));
  const count = bars.map(() => [0, 0, 0, 0]);
  for (const n of song.chart) if (n.kind === 'tap') count[at(n.beat)][n.zone]++;
  const secs = (p.def.sections?.length ? p.def.sections : [{ beat: 0, name: 'song' }]).map((s, i, all) => ({ name: s.name, a: at(s.beat), b: all[i + 1] ? at(all[i + 1].beat) : N })).filter((s) => s.b > s.a);
  box.innerHTML = `<div class="practice"><h3>Practice <span class="dim">${esc(p.def.title)} · ${esc(p.level)}</span></h3>
    <div class="prow"><span>Speed</span>${SPEEDS.map((s) => `<button data-rate="${s}">${Math.round(s * 100)}%</button>`).join('')}</div>
    <canvas id="pbars"></canvas>
    <p class="prange"></p>
    <div class="prow psecs"><button data-a="0" data-b="${N}">Whole song</button>${secs.map((s) => `<button data-a="${s.a}" data-b="${s.b}">${esc(s.name)} ${s.a + 1}</button>`).join('')}</div>
    <label class="pfast"><input type="checkbox" ${p.faster ? 'checked' : ''}> Speed up after a pass at ${GOOD * 100}% or better</label>
    <p class="dim">Drag over the bars to choose a part: it loops, with a bar to lead in. While playing, ↑ and ↓ change the speed; Esc (HOME on the FM-1) pauses, and again comes back here. Practice isn't scored.</p>
    <div class="row" style="justify-content:center"><button class="primary" id="pgo">Start</button><button id="pno">Close</button></div></div>`;
  const $ = (q) => box.querySelector(q), cv = $('#pbars'), most = Math.max(1, ...count.map((c) => c.reduce((x, y) => x + y, 0)));
  const draw = () => {
    const w = cv.clientWidth || 640, h = cv.clientHeight || 96, dpr = devicePixelRatio || 1;
    cv.width = w * dpr; cv.height = h * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const bw = w / N;
    g.fillStyle = 'rgba(159, 255, 224, 0.16)'; g.fillRect(p.a * bw, 0, (p.b - p.a) * bw, h);
    count.forEach((c, i) => {
      let y = h - 16; g.globalAlpha = i >= p.a && i < p.b ? 1 : 0.3;
      c.forEach((n, z) => { const hh = (n / most) * (h - 24); g.fillStyle = ZONE[z]; g.fillRect(i * bw + 0.5, y - hh, Math.max(1, bw - 1), hh); y -= hh; });
    });
    g.globalAlpha = 1; g.font = '10px system-ui'; g.fillStyle = 'rgba(255,255,255,0.6)';
    let free = 0;
    for (const s of secs) { g.fillRect(s.a * bw, h - 14, 1, 14); if (s.a * bw >= free) { g.fillText(s.name, s.a * bw + 4, h - 4); free = s.a * bw + g.measureText(s.name).width + 10; } }
    g.strokeStyle = '#9fffe0'; g.lineWidth = 2; g.strokeRect(p.a * bw + 1, 1, Math.max(3, (p.b - p.a) * bw - 2), h - 2);
    const len = song.secAt(bars[p.b]?.startBeat ?? song.totalBeats) - song.secAt(bars[p.a].startBeat);
    $('.prange').textContent = `${p.a === 0 && p.b === N ? 'The whole song' : p.b - p.a === 1 ? `Bar ${p.a + 1}` : `Bars ${p.a + 1} to ${p.b}`}, ${Math.round(len / p.rate)} seconds at ${Math.round(p.rate * 100)}%`;
    box.querySelectorAll('[data-rate]').forEach((b) => b.classList.toggle('on', +b.dataset.rate === p.rate));
    box.querySelectorAll('[data-a]').forEach((b) => b.classList.toggle('on', +b.dataset.a === p.a && +b.dataset.b === p.b));
  };
  let from = null;
  const barAt = (e) => { const r = cv.getBoundingClientRect(); return Math.max(0, Math.min(N - 1, Math.floor(((e.clientX - r.left) / r.width) * N))); };
  const pick = (e) => { const i = barAt(e); p.a = Math.min(from, i); p.b = Math.max(from, i) + 1; draw(); };
  cv.onpointerdown = (e) => { from = barAt(e); try { cv.setPointerCapture(e.pointerId); } catch { /* */ } pick(e); };
  cv.onpointermove = (e) => { if (from != null) pick(e); };
  cv.onpointerup = cv.onpointercancel = () => { from = null; };
  box.querySelectorAll('[data-rate]').forEach((b) => { b.onclick = () => { p.rate = +b.dataset.rate; draw(); }; });
  box.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => { p.a = +b.dataset.a; p.b = +b.dataset.b; draw(); }; });
  $('.pfast input').onchange = (e) => { p.faster = e.target.checked; };
  $('#pgo').onclick = () => start(p); $('#pno').onclick = close;
  draw();
}
