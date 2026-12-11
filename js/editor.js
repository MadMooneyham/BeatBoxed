// The chart editor (editor.html), after StepMania's editor and ArrowVortex: the chart scrolls down a lane for each
// key, with the lead stem's and the whole song's waveforms beside it, bar and beat lines, and a cursor that moves
// by the snap. Notes go in from the mouse, the game's keyboard keys or an FM-1; the stems play from the cursor with
// beat and note ticks. Saving writes the level's chart (and the timing) back into the song folder through
// serve.py. The four levels are made by the import; "Make the easier levels from Expert" remakes three from one.

import { LEVELS, LEVEL_IDS, BLACK_AFTER, BLACK_GROUP, tempoMap, totalBeats, loadSong, stemFiles } from './song.js';
import { deriveLevel, makeExpert, checkChart, chartText } from './levels.js';
import { StemEngine } from './stems.js';
import { Input } from './input.js';

const $ = (id) => document.getElementById(id);
const ZONE = ['#2ee6ff', '#6bff5e', '#ffd23f', '#ff4fb0'];
const KNOB_C = ['#2ee6ff', '#6bff5e', '#ffd23f', '#ff4fb0'];
const SNAPS = [1, 2, 3, 4, 6, 8, 12, 16, 24, 48];
const CURSOR_AT = 0.3;                 // the cursor's height on the canvas (a share of it, from the top)
let WAVE_W = 110;     // (set by lanes(), to fit the window)

const canvas = $('chart'), g = canvas.getContext('2d');
let engine = null;                     // made on the first click (browsers ask for a gesture before sound)
const S = {
  def: null, level: localStorage.getItem('bbed.level') || 'expert', cur: 0, snap: 4, ppb: 112,
  charts: {}, saved: {}, dirty: new Set(), timingDirty: false, undo: {}, redo: {},
  sel: new Set(), clip: null, tm: null, total: 0, waves: null, play: null, drag: null,
};

// ------------------------------------------------------------------------------------------------ the songs ---
async function songList() {
  const r = await fetch('songs/index.json', { cache: 'no-cache' });
  const ids = r.ok ? await r.json() : [];
  $('song').innerHTML = ids.map((id) => `<option value="${id}">${id}</option>`).join('');
  const want = new URLSearchParams(location.search).get('song') || localStorage.getItem('bbed.song');
  if (want && ids.includes(want)) $('song').value = want;
  if (ids.length) openSong($('song').value);
}
$('song').onchange = () => {
  if (S.dirty.size || S.timingDirty) { if (!confirm('Leave this song without saving?')) { $('song').value = S.def.id; return; } }
  openSong($('song').value);
};

async function openSong(id) {
  stop();
  localStorage.setItem('bbed.song', id);
  const def = await loadSong(`songs/${id}/`);
  S.def = def; S.dirty.clear(); S.timingDirty = false; S.sel.clear(); S.undo = {}; S.redo = {};
  for (const lv of LEVEL_IDS) { S.charts[lv] = clone(def.charts[lv]); S.saved[lv] = JSON.stringify(def.charts[lv].notes); }
  retime();
  S.cur = 0;
  document.title = `${def.title} · chart editor`;
  drawLevels(); drawTiming(); drawSide();
  S.waves = null;
  ensureEngine();       // (decoding needs no click: the context stays suspended until Play)
  loadWaves();
  draw();
}

function retime() {
  S.tm = tempoMap(S.def.timing?.bpms);
  S.total = totalBeats(S.def, S.tm);
}
const clone = (x) => JSON.parse(JSON.stringify(x));
const notes = () => S.charts[S.level].notes;
const zonesLevel = (lv = S.level) => LEVELS[lv].match === 'zones';

// ------------------------------------------------------------------------------------------------ the lanes ---
/** The lanes for a level: zones (and a black bar, but for Easy) on the zone levels, else every key; the knobs. */
function lanes(lv = S.level) {
  const out = [];
  if (zonesLevel(lv)) {
    for (let z = 1; z <= 4; z++) out.push({ id: `z${z}`, label: `Z${z}`, w: 46, color: ZONE[z - 1] });
    if (lv !== 'easy') out.push({ id: 'blk', label: 'BLK', w: 46, color: '#f2eeff', dark: true });
  } else {
    for (let k = 1; k <= 16; k++) out.push({ id: `w${k}`, label: String(k), w: 25, color: ZONE[(k - 1) >> 2] });
    out.push({ gap: 10 });
    for (let k = 1; k <= 11; k++) out.push({ id: `b${k}`, label: String(k), w: 22, color: '#f2eeff', dark: true, group: BLACK_GROUP[k - 1] });
  }
  out.push({ gap: 10 });
  for (let k = 1; k <= 4; k++) out.push({ id: `k${k}`, label: `K${k}`, w: 32, color: KNOB_C[k - 1], knob: true });
  // fitted to the window: the waveforms narrow first (to 36 px), then the lanes
  const want = out.reduce((s, l) => s + (l.gap ?? l.w), 0), room = (canvas.clientWidth || 1200) - 46 - 12;
  WAVE_W = Math.max(36, Math.min(110, (room - want) / 2));
  const k = Math.max(0.55, Math.min(1, (room - WAVE_W * 2) / want));
  let x = WAVE_W * 2 + 46;
  for (const l of out) { if (l.w) l.w *= k; if (l.gap) l.gap *= k; l.x = x; x += l.gap ?? l.w; }
  return out.filter((l) => !l.gap);
}
function laneOf(f, lv = S.level) {
  if (f.turn != null) return `k${f.turn}`;
  if (zonesLevel(lv)) return f.b != null ? 'blk' : `z${f.z ?? (((f.w ?? 1) - 1) >> 2) + 1}`;
  return f.b != null ? `b${f.b}` : `w${f.w ?? ((f.z ?? 1) - 1) * 4 + 2}`;
}
function noteFor(lane, beat) {
  const n = +lane.slice(1);
  if (lane[0] === 'k') return { beat, end: beat + 2, turn: n, dir: 'cw' };
  if (lane === 'blk') return { beat, b: 6 };
  if (lane[0] === 'z') return { beat, w: (n - 1) * 4 + 2, z: n };
  if (lane[0] === 'b') return { beat, b: n };
  return { beat, w: n };
}

// ----------------------------------------------------------------------------------------------- geometry ---
const cursorY = () => canvas.clientHeight * CURSOR_AT;
const yOf = (beat) => cursorY() + (beat - S.cur) * S.ppb;
const beatOfY = (y) => S.cur + (y - cursorY()) / S.ppb;
const snapBeat = (b) => Math.round(b * S.snap) / S.snap;
const audioSec = (beat) => S.def.timing.offset + S.tm.secAt(beat);

// --------------------------------------------------------------------------------------------- the picture ---
function resize() {
  const dpr = window.devicePixelRatio || 1, r = canvas.getBoundingClientRect();
  canvas.width = r.width * dpr; canvas.height = r.height * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw();
}
window.addEventListener('resize', resize);

function draw() {
  const W = canvas.clientWidth, H = canvas.clientHeight;
  g.fillStyle = '#0d0b14'; g.fillRect(0, 0, W, H);
  if (!S.def) return;
  const L = lanes(), x0 = L[0].x, x1 = L.at(-1).x + L.at(-1).w;
  const b0 = beatOfY(0), b1 = beatOfY(H);
  // the lanes
  for (const l of L) {
    g.fillStyle = l.dark ? 'rgba(255,255,255,0.025)' : l.knob ? 'rgba(255,154,46,0.04)' : 'rgba(255,255,255,0.05)';
    g.fillRect(l.x + 1, 0, l.w - 2, H);
  }
  // the waveforms: the lead, then everything
  if (S.waves) {
    drawWave(S.waves.lead, 8, '#ffd23f');
    drawWave(S.waves.mix, 8 + WAVE_W + 8, '#8f7bff');
  }
  g.font = '11px system-ui'; g.textAlign = 'left';
  g.fillStyle = '#8f88ad';
  g.fillText('lead', 10, 14); g.fillText('song', 18 + WAVE_W, 14);
  // the grid: snap lines, beats, bars (with numbers), tempo changes
  const bpb = (b) => { let n = 4; for (const m of S.def.timing.meter ?? []) if (m.beat <= b + 1e-6) n = m.beats; return n; };
  for (let k = Math.ceil(b0 * S.snap); k <= b1 * S.snap; k++) {
    const b = k / S.snap, y = yOf(b);
    const isBeat = Math.abs(b - Math.round(b)) < 1e-6;
    g.fillStyle = isBeat ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.06)';
    g.fillRect(x0, y, x1 - x0, 1);
  }
  let barBeat = 0, barN = 1;
  while (barBeat < b1 && barN < 5000) {
    if (barBeat >= b0 - 8) {
      const y = yOf(barBeat);
      g.fillStyle = 'rgba(255,210,63,0.55)'; g.fillRect(0, y, x1, 2);
      g.fillStyle = '#ffd23f'; g.textAlign = 'right'; g.fillText(String(barN), x0 - 6, y + 12);
    }
    barBeat += bpb(barBeat); barN++;
  }
  g.textAlign = 'left';
  for (const t of S.tm.bpms) {
    const y = yOf(t.beat);
    if (y < -20 || y > H + 20) continue;
    g.fillStyle = '#ff4fb0'; g.fillRect(x1 + 2, y, 8, 2);
    g.fillText(`${+t.bpm.toFixed(2)} BPM`, x1 + 12, y + 4);
  }
  for (const s of S.def.sections ?? []) {
    const y = yOf(s.beat);
    if (y > -20 && y < H + 20) { g.fillStyle = '#6bff5e'; g.fillText(s.name, x1 + 12, y + 16); }
  }
  const endY = yOf(S.total);
  if (endY < H) { g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, endY, W, H - endY); g.fillStyle = '#ff4fb0'; g.fillText('end of the audio', x0, endY + 14); }
  // the lane heads
  g.textAlign = 'center';
  for (const l of L) { g.fillStyle = l.color; g.fillText(l.label, l.x + l.w / 2, 14); }
  // the notes
  const byId = new Map(L.map((l) => [l.id, l]));
  for (const f of notes()) {
    const end = f.end ?? f.beat;
    if (end < b0 - 1 || f.beat > b1 + 1) continue;
    const l = byId.get(laneOf(f));
    if (!l) continue;
    const y = yOf(f.beat), sel = S.sel.has(f);
    if (f.end != null) {                       // a hold's tail, or a turn's band
      const y2 = yOf(f.end);
      g.fillStyle = f.turn != null ? hexA(l.color, 0.35) : hexA(l.color, 0.45);
      g.fillRect(l.x + l.w * 0.3, y, l.w * 0.4, y2 - y);
      if (f.turn != null) { g.fillStyle = '#fff'; g.font = '700 14px system-ui'; g.fillText(f.dir === 'ccw' ? '↺' : '↻', l.x + l.w / 2, (y + y2) / 2 + 5); g.font = '11px system-ui'; }
    }
    g.fillStyle = l.dark ? '#120e1c' : l.color;
    g.strokeStyle = sel ? '#fff' : l.dark ? '#f2eeff' : 'rgba(0,0,0,0.5)';
    g.lineWidth = sel ? 3 : 1.5;
    roundRect(l.x + 2, y - 6, l.w - 4, 12, 5); g.fill(); g.stroke();
  }
  // the selection box
  if (S.drag?.box) {
    const { x, y, x2, y2 } = S.drag.box;
    g.strokeStyle = '#fff'; g.setLineDash([4, 4]); g.lineWidth = 1;
    g.strokeRect(Math.min(x, x2), Math.min(y, y2), Math.abs(x2 - x), Math.abs(y2 - y)); g.setLineDash([]);
  }
  // the cursor
  const cy = cursorY();
  g.fillStyle = S.play ? '#ff4fb0' : '#2ee6ff'; g.fillRect(0, cy - 1, W, 2);
  g.textAlign = 'left'; g.fillStyle = '#fff';
  const sec = audioSec(S.cur);
  g.fillText(`beat ${S.cur.toFixed(3)} · ${Math.floor(sec / 60)}:${(sec % 60).toFixed(2).padStart(5, '0')} · 1/${S.snap * 4} notes`, x1 + 12, cy - 6);
}

function drawWave(env, x, color) {
  const H = canvas.clientHeight, rate = env.rate, data = env.data, mid = x + WAVE_W / 2;
  g.fillStyle = color;
  for (let y = 0; y < H; y += 2) {
    const b = beatOfY(y), s = audioSec(b), s2 = audioSec(beatOfY(y + 2));
    const i0 = Math.floor(s * rate), i1 = Math.max(i0 + 1, Math.floor(s2 * rate));
    let v = 0;
    for (let i = Math.max(0, i0); i < Math.min(data.length, i1); i++) v = Math.max(v, data[i]);
    const w = Math.min(1, v) * (WAVE_W / 2);
    if (w > 0.3) g.fillRect(mid - w, y, w * 2, 2);
  }
}

function roundRect(x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

// ------------------------------------------------------------------------------------------------- editing ---
function change(fn, level = S.level) {
  (S.undo[level] ??= []).push(JSON.stringify(S.charts[level].notes));
  if (S.undo[level].length > 200) S.undo[level].shift();
  S.redo[level] = [];
  fn();
  sortNotes(level);
  markDirty(level);
}
function sortNotes(level = S.level) {
  S.charts[level].notes.sort((a, b) => a.beat - b.beat || laneOrder(a) - laneOrder(b));
}
const laneOrder = (f) => (f.turn != null ? 100 + f.turn : f.b != null ? 50 + f.b : f.w ?? f.z ?? 0);
function markDirty(level) {
  if (JSON.stringify(S.charts[level].notes) === S.saved[level]) S.dirty.delete(level); else S.dirty.add(level);
  drawLevels(); drawSide(); draw();
}
function undo(redo = false) {
  const from = (redo ? S.redo : S.undo)[S.level], to = ((redo ? S.undo : S.redo)[S.level] ??= []);
  if (!from?.length) return;
  to.push(JSON.stringify(S.charts[S.level].notes));
  S.charts[S.level].notes = JSON.parse(from.pop());
  S.sel.clear();
  markDirty(S.level);
}

/** A note at a lane and beat: put it there, or take away the one that is there. */
function toggle(lane, beat) {
  const there = notes().find((f) => laneOf(f) === lane && Math.abs(f.beat - beat) < 1e-4);
  change(() => {
    if (there) { notes().splice(notes().indexOf(there), 1); S.sel.delete(there); }
    else notes().push(noteFor(lane, beat));
  });
  if (!there) tickNow();
}

function hit(x, y) {
  const L = lanes(), l = L.find((q) => x >= q.x && x < q.x + q.w);
  if (!l) return null;
  const b = beatOfY(y);
  const note = notes().find((f) => laneOf(f) === l.id && b >= f.beat - 7 / S.ppb && b <= (f.end ?? f.beat) + 7 / S.ppb);
  return { lane: l.id, beat: b, note };
}

canvas.addEventListener('mousedown', (e) => {
  ensureEngine();
  const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if (e.shiftKey || e.button === 2) { S.drag = { box: { x, y, x2: x, y2: y } }; return; }
  const h = hit(x, y);
  if (!h) { S.sel.clear(); draw(); return; }
  if (h.note) {
    const onHead = Math.abs(yOf(h.note.beat) - y) <= 8;
    S.drag = { note: h.note, head: onHead, y0: y, moved: false, before: JSON.stringify(notes()) };
  } else {
    const beat = snapBeat(h.beat);
    if (beat < 0) return;                         // (before beat 0 is the lead-in: no notes there)
    const f = noteFor(h.lane, beat);
    change(() => notes().push(f));
    tickNow();
    S.drag = { note: f, head: true, y0: y, moved: true, created: true, before: null };
  }
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('mousemove', (e) => {
  if (!S.drag) return;
  const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if (S.drag.box) { Object.assign(S.drag.box, { x2: x, y2: y }); draw(); return; }
  const f = S.drag.note;
  if (Math.abs(y - S.drag.y0) < 4 && !S.drag.moved) return;
  if (!S.drag.moved && S.drag.before) { (S.undo[S.level] ??= []).push(S.drag.before); S.redo[S.level] = []; }
  S.drag.moved = true;
  const end = snapBeat(beatOfY(y));
  if (f.turn != null) f.end = Math.max(f.beat + 1 / S.snap, end);
  else if (end > f.beat + 1e-6) f.end = end; else delete f.end;
  markDirty(S.level);
});
window.addEventListener('mouseup', () => {
  const d = S.drag;
  S.drag = null;
  if (!d) return;
  if (d.box) {
    const L = lanes(), { x, y, x2, y2 } = d.box;
    const xa = Math.min(x, x2), xb = Math.max(x, x2), ba = beatOfY(Math.min(y, y2)), bb = beatOfY(Math.max(y, y2));
    const ids = new Set(L.filter((l) => l.x + l.w > xa && l.x < xb).map((l) => l.id));
    S.sel = new Set(notes().filter((f) => ids.has(laneOf(f)) && f.beat >= ba && f.beat <= bb));
    draw(); drawSide();
    return;
  }
  if (!d.moved && !d.created) {                // a click on a note: take it away
    change(() => { notes().splice(notes().indexOf(d.note), 1); S.sel.delete(d.note); });
  } else { sortNotes(); markDirty(S.level); }
});
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (e.ctrlKey) { setZoom(S.ppb * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); return; }
  if (S.play) return;
  moveCursor(Math.sign(e.deltaY) / S.snap * (e.shiftKey ? 4 : 1));
}, { passive: false });

function moveCursor(d) {
  S.cur = Math.max(-8, Math.min(S.total + 4, snapBeat(S.cur + d + 1e-9)));
  draw();
}
function setZoom(ppb) { S.ppb = Math.max(32, Math.min(480, ppb)); $('zoom').value = S.ppb; draw(); }
$('zoom').oninput = () => setZoom(+$('zoom').value);
$('snap').innerHTML = SNAPS.map((s) => `<option value="${s}">1/${s * 4}${s % 3 === 0 ? ' (triplets)' : ''}</option>`).join('');
$('snap').value = S.snap;
$('snap').onchange = () => { S.snap = +$('snap').value; draw(); };
function stepSnap(d) {
  const i = SNAPS.indexOf(S.snap);
  S.snap = SNAPS[Math.max(0, Math.min(SNAPS.length - 1, i + d))];
  $('snap').value = S.snap; draw();
}

// the selection
function moveSel(dBeat, dKey) {
  if (!S.sel.size) return;
  change(() => {
    for (const f of S.sel) {
      if (dBeat) { f.beat += dBeat; if (f.end != null) f.end += dBeat; }
      if (dKey) {
        if (f.turn != null) f.turn = Math.max(1, Math.min(4, f.turn + dKey));
        else if (f.b != null) f.b = Math.max(1, Math.min(11, f.b + dKey));
        else if (zonesLevel() && f.z != null) { f.z = Math.max(1, Math.min(4, f.z + dKey)); f.w = (f.z - 1) * 4 + 2; }
        else if (f.w != null) f.w = Math.max(1, Math.min(16, f.w + dKey));
      }
    }
  });
}
function copySel(cut) {
  if (!S.sel.size) return;
  const list = [...S.sel], first = Math.min(...list.map((f) => f.beat));
  S.clip = list.map((f) => ({ ...f, beat: f.beat - first, ...(f.end != null ? { end: f.end - first } : {}) }));
  if (cut) change(() => { S.charts[S.level].notes = notes().filter((f) => !S.sel.has(f)); S.sel.clear(); });
  toast(`${list.length} note${list.length > 1 ? 's' : ''} ${cut ? 'cut' : 'copied'}`);
}
function paste() {
  if (!S.clip) return;
  const add = S.clip.map((f) => ({ ...f, beat: f.beat + S.cur, ...(f.end != null ? { end: f.end + S.cur } : {}) }));
  change(() => { notes().push(...add); S.sel = new Set(add); });
}

// --------------------------------------------------------------------------------------------- the keyboard ---
const input = new Input();
input.connectMidi();
input.on((ev) => {
  if (!S.def) return;
  if (ev.kind === 'key') {
    const lane = zonesLevel() ? (ev.row === 'black' ? 'blk' : `z${(ev.index >> 2) + 1}`) : `${ev.row === 'black' ? 'b' : 'w'}${ev.index + 1}`;
    if (S.level === 'easy' && ev.row === 'black') return;
    const beat = S.play ? (S.recording() ? snapBeat(playBeat()) : null) : S.cur;
    if (beat == null || beat < 0) return;      // (before beat 0 is the lead-in: no notes there)
    if (S.play) {                               // recording: put it in (never take one away while playing)
      if (!notes().some((f) => laneOf(f) === lane && Math.abs(f.beat - beat) < 1e-4)) change(() => notes().push(noteFor(lane, beat)));
    } else toggle(lane, beat);
  } else if (ev.kind === 'turn' && ev.src === 'midi' && ev.knob < 4 && !S.play) {
    const lane = `k${ev.knob + 1}`;
    if (S.cur >= 0 && !notes().some((f) => laneOf(f) === lane && Math.abs(f.beat - S.cur) < 1e-4)) {
      const f = noteFor(lane, S.cur); f.dir = ev.dir > 0 ? 'cw' : 'ccw';
      change(() => notes().push(f));
    }
  }
});
S.recording = () => $('record').checked;
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  ensureEngine();
  const k = e.code, ctrl = e.ctrlKey || e.metaKey;
  const done = () => e.preventDefault();
  if (ctrl && k === 'KeyS') { done(); save(); }
  else if (ctrl && k === 'KeyZ') { done(); undo(e.shiftKey); }
  else if (ctrl && k === 'KeyY') { done(); undo(true); }
  else if (ctrl && k === 'KeyC') { done(); copySel(false); }
  else if (ctrl && k === 'KeyX') { done(); copySel(true); }
  else if (ctrl && k === 'KeyV') { done(); paste(); }
  else if (ctrl && k === 'KeyA') { done(); S.sel = new Set(notes()); draw(); drawSide(); }
  else if (ctrl) return;
  else if (e.altKey && (k === 'ArrowUp' || k === 'ArrowDown')) { done(); moveSel((k === 'ArrowDown' ? 1 : -1) / S.snap, 0); }
  else if (k === 'ArrowUp' || k === 'ArrowDown') { done(); if (!S.play) moveCursor((k === 'ArrowDown' ? 1 : -1) / S.snap); }
  else if (k === 'ArrowLeft' || k === 'ArrowRight') { done(); stepSnap(k === 'ArrowRight' ? 1 : -1); }
  else if (k === 'PageUp' || k === 'PageDown') { done(); if (!S.play) moveCursor((k === 'PageDown' ? 4 : -4)); }
  else if (k === 'Home') { done(); S.cur = 0; draw(); }
  else if (k === 'End') { done(); S.cur = Math.floor(S.total); draw(); }
  else if (k === 'Space') { done(); S.play ? stop() : play(); }
  else if (k === 'KeyP' && !e.repeat) { $('record').checked = !$('record').checked; toast($('record').checked ? 'Recording: keys go in as you play' : 'Recording off'); }
  else if (['KeyZ', 'KeyX', 'KeyC', 'KeyV'].includes(k) && !S.play) { done(); toggle(`k${['KeyZ', 'KeyX', 'KeyC', 'KeyV'].indexOf(k) + 1}`, S.cur); }
  else if (k === 'Delete' || k === 'Backspace') { done(); if (S.sel.size) change(() => { S.charts[S.level].notes = notes().filter((f) => !S.sel.has(f)); S.sel.clear(); }); }
  else if (k === 'BracketLeft' || k === 'BracketRight') { done(); moveSel(0, k === 'BracketRight' ? 1 : -1); }
  else if (k === 'KeyB') { done(); const t = [...S.sel].filter((f) => f.turn != null); if (t.length) change(() => t.forEach((f) => { f.dir = f.dir === 'ccw' ? 'cw' : 'ccw'; })); }
  else if (k === 'Escape') { S.sel.clear(); draw(); drawSide(); }
});

// ------------------------------------------------------------------------------------------------ the sound ---
function ensureEngine() {
  if (engine) return;
  engine = new StemEngine();
}

/** The waveforms: each stem's loudness 400 times a second, from the decoded stems. */
async function loadWaves() {
  const def = S.def;
  const stems = await engine.load(def);
  if (S.def !== def) return;
  const env = (buffers) => {
    const rate = 400, n = Math.ceil(Math.max(...buffers.map((b) => b.duration)) * rate), out = new Float32Array(n);
    for (const b of buffers) {
      const step = b.sampleRate / rate;
      for (let c = 0; c < b.numberOfChannels; c++) {
        const d = b.getChannelData(c);
        for (let i = 0; i < n; i++) {
          let m = 0;
          for (let j = Math.floor(i * step), e = Math.min(d.length, Math.floor((i + 1) * step)); j < e; j += 4) { const v = Math.abs(d[j]); if (v > m) m = v; }
          if (m > out[i]) out[i] = m;
        }
      }
    }
    let peak = 0; for (const v of out) peak = Math.max(peak, v);
    for (let i = 0; i < n; i++) out[i] /= peak || 1;
    return { rate, data: out };
  };
  const back = ['core', 'tier2', 'tier3', 'full'].flatMap((t) => stems[t].map((s) => s.buffer));
  S.waves = { lead: env(stems.lead.map((s) => s.buffer)), mix: env([...back, ...stems.lead.map((s) => s.buffer)]) };
  S.stems = stems;
  draw();
}

async function play() {
  ensureEngine();
  await engine.ctx.resume();
  const stems = S.stems ?? await engine.load(S.def);
  S.stems = stems;
  const ctx = engine.ctx, rate = +$('rate').value, at = ctx.currentTime + 0.08;
  const pos = Math.max(0, audioSec(S.cur));
  const out = ctx.createGain(); out.connect(engine.out);
  const lead = ctx.createGain(), back = ctx.createGain();
  lead.gain.value = $('hearlead').checked ? 1 : 0; back.gain.value = $('hearback').checked ? 1 : 0;
  lead.connect(out); back.connect(out);
  const srcs = [];
  for (const [tier, list] of Object.entries(stems)) {
    for (const s of list) {
      const src = ctx.createBufferSource();
      src.buffer = s.buffer; src.playbackRate.value = rate;
      src.connect(tier === 'lead' ? lead : back);
      src.start(at, pos);
      srcs.push(src);
    }
  }
  S.play = { at, pos, rate, srcs, out, lead, back, tickedTo: S.cur - 1e-6 };
  $('play').textContent = '■ Stop';
  S.play.timer = setInterval(scheduleTicks, 25);
  const frame = () => {
    if (!S.play) return;
    S.cur = playBeat();
    draw();
    if (S.cur > S.total + 1) { stop(); return; }
    S.play.raf = requestAnimationFrame(frame);
  };
  S.play.raf = requestAnimationFrame(frame);
}
$('hearlead').onchange = () => S.play && (S.play.lead.gain.value = $('hearlead').checked ? 1 : 0);
$('hearback').onchange = () => S.play && (S.play.back.gain.value = $('hearback').checked ? 1 : 0);

/** The beat being heard now. */
function playBeat() {
  const p = S.play, heard = engine.heardAt(performance.now());
  const pos = p.pos + Math.max(0, heard - p.at) * p.rate;
  return S.tm.beatAt(pos - S.def.timing.offset);
}

/** Beat and note ticks, scheduled a little ahead on the audio clock (clicks made once into buffers). */
function scheduleTicks() {
  const p = S.play;
  if (!p) return;
  const ctx = engine.ctx, ahead = ctx.currentTime + 0.12;
  const timeOf = (beat) => p.at + (audioSec(beat) - p.pos) / p.rate;
  const upto = S.tm.beatAt(p.pos + (ahead - p.at) * p.rate - S.def.timing.offset);
  if ($('metro').checked) {
    for (let b = Math.ceil(p.tickedTo); b <= upto; b++) {
      if (b > p.tickedTo) engine.playBuffer(engine.click(true), Math.max(ctx.currentTime, timeOf(b)), 0.45, p.out);
    }
  }
  if ($('assist').checked) {
    const seen = new Set();
    for (const f of notes()) {
      if (f.beat <= p.tickedTo || f.beat > upto || seen.has(f.beat)) continue;
      seen.add(f.beat);
      engine.playBuffer(engine.click(false), Math.max(ctx.currentTime, timeOf(f.beat)), 0.6, p.out);
    }
  }
  p.tickedTo = upto;
}

function stop() {
  const p = S.play;
  if (!p) return;
  S.play = null;
  clearInterval(p.timer); cancelAnimationFrame(p.raf);
  for (const s of p.srcs) { try { s.stop(); } catch { /* */ } }
  p.out.disconnect();
  S.cur = snapBeat(S.cur);
  $('play').textContent = '▶ Play';
  draw();
}
$('play').onclick = () => (S.play ? stop() : play());
function tickNow() { if (engine && !S.play && $('assist').checked) engine.playBuffer(engine.click(false), engine.ctx.currentTime, 0.4); }

// ---------------------------------------------------------------------------------------------- the panels ---
function drawLevels() {
  $('levels').innerHTML = LEVEL_IDS.map((lv) => `<button data-lv="${lv}" class="${lv === S.level ? 'on' : ''} ${S.dirty.has(lv) ? 'dirty' : ''}">${LEVELS[lv].name}</button>`).join('');
  $('levels').querySelectorAll('button').forEach((b) => { b.onclick = () => { S.level = b.dataset.lv; localStorage.setItem('bbed.level', S.level); S.sel.clear(); drawLevels(); drawSide(); draw(); }; });
  $('save').classList.toggle('dirty', S.dirty.size > 0 || S.timingDirty);
}

function drawSide() {
  if (!S.def) return;
  const ns = notes(), taps = ns.filter((f) => f.turn == null), turns = ns.length - taps.length;
  const secs = S.tm.secAt(S.total);
  const at = taps.map((f) => S.tm.secAt(f.beat));
  let busiest = 0;
  for (let i = 0, j = 0; i < at.length; i++) { while (at[i] - at[j] > 4) j++; busiest = Math.max(busiest, i - j + 1); }
  $('stats').innerHTML = `<b>${LEVELS[S.level].name}</b>: ${LEVELS[S.level].about}<br>
    ${taps.length} notes (${taps.filter((f) => f.b != null).length} black, ${taps.filter((f) => f.end != null).length} holds), ${turns} turns<br>
    ${(taps.length / Math.max(1, secs)).toFixed(2)} notes a second, ${(busiest / 4).toFixed(1)} at the busiest<br>
    <span class="dim">${S.charts[S.level].edited ? 'Edited by hand' : 'As generated'}${S.dirty.has(S.level) ? ' · not saved' : ''}${S.sel.size ? ` · ${S.sel.size} selected` : ''}</span>`;
  const w = checkChart(ns, S.level);
  $('warnings').innerHTML = w.slice(0, 12).map((s) => `<div>${s}</div>`).join('') + (w.length > 12 ? `<div>and ${w.length - 12} more</div>` : '');
}

function drawTiming() {
  const t = S.def.timing;
  $('offset').value = t.offset;
  $('bpb').value = t.meter?.[0]?.beats ?? 4;
  $('bpms').innerHTML = '<tr><td class="dim">beat</td><td class="dim">BPM</td><td></td></tr>' + t.bpms.map((b, i) =>
    `<tr><td><input data-i="${i}" data-k="beat" type="number" step="0.25" value="${b.beat}" ${i === 0 ? 'disabled' : ''}></td>
     <td><input data-i="${i}" data-k="bpm" type="number" step="0.01" value="${b.bpm}"></td>
     <td>${i ? `<button data-del="${i}">×</button>` : ''}</td></tr>`).join('');
  $('bpms').querySelectorAll('input').forEach((el) => { el.onchange = () => { t.bpms[+el.dataset.i][el.dataset.k] = +el.value; timingChanged(); }; });
  $('bpms').querySelectorAll('button').forEach((el) => { el.onclick = () => { t.bpms.splice(+el.dataset.del, 1); timingChanged(); }; });
}
function timingChanged() {
  const t = S.def.timing;
  t.bpms.sort((a, b) => a.beat - b.beat);
  S.timingDirty = true;
  retime(); drawTiming(); drawLevels(); draw();
}
$('offset').onchange = () => { S.def.timing.offset = +$('offset').value; timingChanged(); };
document.querySelectorAll('.nudge button').forEach((b) => { b.onclick = () => { S.def.timing.offset = Math.round((S.def.timing.offset + +b.dataset.n) * 10000) / 10000; timingChanged(); }; });
$('bpb').onchange = () => { S.def.timing.meter = [{ beat: 0, beats: Math.max(2, Math.min(9, +$('bpb').value || 4)) }]; timingChanged(); };
$('addbpm').onclick = () => {
  const t = S.def.timing, beat = snapBeat(S.cur);
  if (beat <= 0 || t.bpms.some((b) => Math.abs(b.beat - beat) < 1e-6)) return;
  t.bpms.push({ beat, bpm: +(60 / S.tm.spbAt(beat)).toFixed(2) });
  timingChanged();
};

$('derive').onclick = () => {
  if (!confirm('Make Hard, Normal and Easy again from Expert? Their charts here are replaced (you can undo on each level, and nothing is saved until you save).')) return;
  for (const lv of ['hard', 'normal', 'easy']) {
    change(() => { S.charts[lv].notes = deriveLevel(S.charts.expert.notes, lv, S.def); }, lv);
  }
  toast('Hard, Normal and Easy made from Expert');
};
$('regen').onclick = async () => {
  if (!confirm(`Make ${LEVELS[S.level].name} again from scratch? Its chart here is replaced (undo brings it back).`)) return;
  if (S.level === 'expert') {
    const r = await fetch(`${S.def.base}analysis/source.json`, { cache: 'no-cache' });
    if (!r.ok) { toast('This song has no analysis/source.json: import it again'); return; }
    const source = await r.json();
    change(() => { S.charts.expert.notes = makeExpert(source, S.def); });
  } else change(() => { S.charts[S.level].notes = deriveLevel(S.charts.expert.notes, S.level, S.def); });
};
$('revert').onclick = () => {
  if (!S.dirty.has(S.level)) return;
  change(() => { S.charts[S.level].notes = JSON.parse(S.saved[S.level]); });
};

// ----------------------------------------------------------------------------------------------- saving ---
async function save() {
  if (!S.dirty.size && !S.timingDirty) { toast('Nothing to save'); return; }
  const base = S.def.base, bad = [];
  for (const lv of [...S.dirty]) {
    const c = { ...S.charts[lv], format: 2, level: lv, source: 'edited', edited: true, warnings: checkChart(S.charts[lv].notes, lv) };
    const r = await fetch(`${base}charts/${lv}.json`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...c, _text: chartText(c) }) }).catch(() => null);
    if (r?.ok) { S.saved[lv] = JSON.stringify(c.notes); S.charts[lv].edited = true; S.dirty.delete(lv); } else bad.push(lv);
  }
  if (S.timingDirty) {
    const timing = { ...S.def.timing, locked: true };
    const r = await fetch(`${base}song.json`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ timing }) }).catch(() => null);
    if (r?.ok) { S.timingDirty = false; S.def.timing = timing; } else bad.push('timing');
  }
  drawLevels(); drawSide();
  if (bad.length) {
    toast(`Not saved: ${bad.join(', ')}. Run ./serve.sh (it saves); the chart is downloaded instead.`);
    for (const lv of bad.filter((x) => x !== 'timing')) download(`${lv}.json`, chartText({ ...S.charts[lv], edited: true }));
  } else toast('Saved');
}
function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name; a.click();
}
$('save').onclick = save;
window.addEventListener('beforeunload', (e) => { if (S.dirty.size || S.timingDirty) { e.preventDefault(); e.returnValue = ''; } });

let toastT = 0;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }

window.bbEditor = S;   // (for poking at from the console)
void stemFiles; void BLACK_AFTER;
resize();
songList();
