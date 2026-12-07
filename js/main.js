// The page: the track list, setup (MIDI, key learn, the tap test), and playing a track.

import { Engine } from './audio.js';
import { Input } from './input.js';
import { compile, LEVELS } from './song.js';
import { Game } from './game.js';
import { Renderer } from './render.js';
import { FM1_COLORS } from './fm1-colors.js';
import { allSongs, importLevel, removeLevel } from './library.js';

const $ = (id) => document.getElementById(id);
const store = {
  get: (k, d) => { const v = localStorage.getItem(`beatboxed.${k}`); return v == null ? d : JSON.parse(v); },
  set: (k, v) => localStorage.setItem(`beatboxed.${k}`, JSON.stringify(v)),
};

let engine = null;
const getEngine = () => {
  if (!engine) {
    engine = window.bbEngine = new Engine();
    engine.ctx.onerror = () => overlay(`<h3>The sound stopped</h3><p>The audio device reported an error (unplugged, or
      switched?). Reload the page to start the sound again.</p><button onclick="location.reload()">Reload</button>`);
  }
  engine.ctx.resume();
  return engine;
};
const input = window.bbInput = new Input();   // (window.*: for poking at from the console)
input.channel = store.get('channel', 1);
input.knobMode = store.get('knobmode', 'rel');
const renderer = new Renderer($('stage'));
let game = null, raf = 0;

// ------------------------------------------------------------------ menu ---
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);   // (levels are other people's text)

function drawTracks() {
  $('tracks').innerHTML = '';
  for (const s of allSongs()) {
    const b = document.createElement('button');
    b.className = 'track' + (s.origin === 'user' ? ' user' : '');
    const best = store.get(`best.${s.id}.${level}`, null);
    b.innerHTML = `<span class="genre">${esc(s.genre || 'Level')} · ${esc(s.bpm)} BPM${s.origin === 'user' ? ' · your level' : ''}</span>
      <b>${esc(s.title)}</b><div class="vibe">${esc(s.vibe)}</div>
      ${best ? `<div class="best">best ${best.score.toLocaleString()} · fullest ${Math.round(best.peak * 100)}%</div>` : ''}`;
    b.onclick = () => play(s);
    if (s.origin === 'user') {
      const x = document.createElement('span');
      x.className = 'remove'; x.textContent = '×'; x.title = 'Remove this level';
      x.onclick = (e) => { e.stopPropagation(); if (confirm(`Remove "${s.title}"?`)) { removeLevel(s.id); drawTracks(); } };
      b.append(x);
    }
    $('tracks').append(b);
  }
}

// A level file (JSON) dropped on the page joins the track list. (The creator, later, makes them.)
window.addEventListener('dragover', (e) => { if (!game) e.preventDefault(); });
window.addEventListener('drop', async (e) => {
  if (game) return;
  e.preventDefault();
  const file = e.dataTransfer?.files?.[0];
  if (!file) return;
  if (file.size > 2e6) { overlay('<h3>Too big</h3><p>A level file is at most 2 MB.</p><button id="ok">OK</button>'); $('ok').onclick = () => overlay(''); return; }
  const bad = importLevel(await file.text());
  overlay(bad.length
    ? `<h3>That level didn't load</h3><p>${bad.map(esc).join('<br>')}</p><button id="ok">OK</button>`
    : '<h3>Level added</h3><p>It is in the track list now.</p><button id="ok">OK</button>');
  $('ok').onclick = () => overlay('');
  drawTracks();
});

for (let c = 1; c <= 15; c++) $('channel').append(new Option(`${c} (black keys on ${c + 1})`, c));
$('channel').value = input.channel;
$('channel').onchange = () => { input.channel = +$('channel').value; store.set('channel', input.channel); };
$('knobmode').value = input.knobMode;
$('knobmode').onchange = () => { input.knobMode = $('knobmode').value; store.set('knobmode', input.knobMode); };
$('speed').value = store.get('speed', 1.4);
$('speed').oninput = () => store.set('speed', +$('speed').value);
// Your FM-1's finish: the drawn one matches it.
let finish = store.get('fm1color', 'black');
renderer.setColor(finish);
function drawFinishes() {
  $('finishes').innerHTML = '';
  for (const [id, c] of Object.entries(FM1_COLORS)) {
    const b = document.createElement('button');
    b.className = 'finish' + (id === finish ? ' on' : '');
    const knobs = [[6, 6], [16, 6], [6, 15], [16, 15]].map(([x, y]) => `<i class="knob" style="left:${x}px;top:${y}px;background:${c.knob}"></i>`).join('');
    b.innerHTML = `<span class="mini" style="background:${c.body}">${knobs}<i class="scr"></i>
      <i class="btns" style="background:${c.btn}"></i><i class="kb" style="background:${c.key}"></i></span>${c.name}`;
    b.onclick = () => { finish = id; store.set('fm1color', id); renderer.setColor(id); drawFinishes(); };
    $('finishes').append(b);
  }
}
drawFinishes();

let level = store.get('level', 'normal');
function drawLevels() {
  $('levels').innerHTML = '';
  for (const [id, L] of Object.entries(LEVELS)) {
    const b = document.createElement('button');
    b.className = id === level ? 'on' : '';
    b.innerHTML = `<b>${L.name}</b><span>${L.about}</span>`;
    b.onclick = () => { level = id; store.set('level', id); drawLevels(); drawTracks(); };
    $('levels').append(b);
  }
}
drawLevels();

function showStatus() {
  $('learn-status').textContent = input.keymap ? 'Keys learned.' : 'Keys not learned yet: press Key learn after connecting the FM-1.';
  const off = store.get('offset', null);
  $('calib-status').textContent = off == null ? 'Latency not tested yet (0 ms assumed).' : `Latency offset: ${off} ms.`;
}

async function connect() {
  const ok = await input.connectMidi();
  const pill = $('midi-status');
  if (!ok) { pill.textContent = input.midiError; return; }
  const show = (devs) => {
    pill.textContent = devs.length ? `MIDI: ${devs.join(', ')}` : 'MIDI: no devices (plug in the FM-1)';
    pill.classList.toggle('ok', devs.length > 0);
  };
  input.onDevices = show; show(input.devices);
  input.onRaw = (m) => { $('midi-last').textContent = m; };
}
$('btn-midi').onclick = connect;
connect();   // Chrome asks once; after that it connects by itself

// ------------------------------------------------------------- overlays ---
function overlay(html) {
  $('overlay-card').innerHTML = html;
  $('overlay').hidden = !html;
}

/** Key learn: the sixteen white keys, left to right. Resolves with the map, or null if cancelled. */
async function learnKeys(why = '') {
  if (!input.midi) await connect();
  if (store.get('holdScene', true)) input.holdScene();      // (learn on the scene the game will stay on)
  overlay(`<h3>Key learn</h3>${why ? `<p class="dim">${why}</p>` : ''}<p>Play the sixteen white keys once each, left to right.</p>
    <div class="keys">${'<span></span>'.repeat(16)}</div><button id="learn-cancel">Cancel</button>`);
  $('learn-cancel').onclick = () => { input.cancelLearn(); overlay(''); };
  const map = await input.learnKeys((i) => {
    document.querySelectorAll('.keys span').forEach((s, k) => s.classList.toggle('done', k < i));
  });
  showStatus();
  return map;
}
$('btn-learn').onclick = async () => {
  const map = await learnKeys();
  overlay(map ? '<h3>Got them</h3><p>All sixteen keys learned.</p><button id="ok">OK</button>' : '');
  if (map) $('ok').onclick = () => overlay('');
};

// Penumbra's white keys play in its scene's key, so the learned keys only hold while that key does.
$('holdscene').checked = store.get('holdScene', true);
$('holdscene').onchange = () => store.set('holdScene', $('holdscene').checked);
input.onStale = () => game?.warn('Your FM-1 changed key (a scene change, or OCT), so keys may be off. Esc, then Key learn.');
input.onNeedLearn = () => game?.warn('Keys not learned yet: white keys need Key learn first (Esc, then Key learn).');

// The tap test: clicks at 100 BPM; tap along on any key, lane or knob. The median of how far the taps land
// from the clicks (as heard) is the offset taken off every hit in the game.
$('btn-calib').onclick = () => {
  const e = getEngine(), bpm = 100, spb = 60 / bpm, count = 4, taps = 16;
  const t0 = e.ctx.currentTime + 0.6, clicks = [];
  const bus = e.bus({ reverb: 0, direct: true });
  for (let i = 0; i < count + taps; i++) {
    const t = t0 + i * spb;
    e.play('click', bus.input, t, i < count ? 96 : 84, 0.05, i < count ? 0.6 : 0.8);
    if (i >= count) clicks.push(t);
  }
  overlay(`<h3>Latency tap test</h3><p>Four clicks to count in, then tap along with the clicks
    (a key on the FM-1, or Space), 16 times.</p><div class="beat-dot" id="dot"></div><div id="tapn" class="dim">0 taps</div>
    <button id="calib-cancel">Cancel</button>`);
  const offs = [];
  let done = false;
  const dotTimer = setInterval(() => {
    const now = e.heardAt(performance.now()), k = (now - t0) / spb;
    $('dot')?.classList.toggle('on', k >= 0 && k - Math.floor(k) < 0.15);
    if (now > clicks.at(-1) + 1 && !done) finish();
  }, 16);
  const off = input.on((ev) => {
    const h = e.heardAt(ev.t);
    let best = 1e9;
    for (const c of clicks) if (Math.abs(h - c) < Math.abs(best)) best = h - c;
    if (Math.abs(best) < 0.3) offs.push(best);
    if ($('tapn')) $('tapn').textContent = `${offs.length} taps`;
  });
  const stop = () => { clearInterval(dotTimer); off(); };
  $('calib-cancel').onclick = () => { done = true; stop(); overlay(''); };
  function finish() {
    done = true; stop();
    if (offs.length < 6) { overlay('<h3>Not enough taps</h3><p>Try again and tap along with every click.</p><button id="ok">OK</button>'); }
    else {
      offs.sort((a, b) => a - b);
      const ms = Math.round(offs[Math.floor(offs.length / 2)] * 1000);
      store.set('offset', ms);
      overlay(`<h3>Done</h3><div class="big">${ms > 0 ? '+' : ''}${ms} ms</div>
        <p class="dim">Your taps land this far after the clicks you hear; the game allows for it.</p><button id="ok">OK</button>`);
    }
    $('ok').onclick = () => overlay('');
    showStatus();
  }
};

// ------------------------------------------------------------------ play ---
async function play(def) {
  const e = getEngine();
  // With the FM-1 connected, the white keys must be learned first (no guessing which key is which), and
  // Penumbra asked to stay on its scene so its key, and so the learned keys, hold for the whole track.
  if (input.devices.length && !input.keymap) {
    const map = await learnKeys('The game needs to know your white keys before the first track.');
    overlay('');
    if (!map) return;
  }
  if (input.devices.length && store.get('holdScene', true)) input.holdScene();
  const song = compile(def, { level });
  $('menu').hidden = true; document.querySelector('header').hidden = true;
  $('stage').hidden = false;
  renderer.resize();
  renderer.lookSec = 2.5 / (+$('speed').value || 1.4);
  input.wheelOn = true;
  game = new Game(e, song, { offsetMs: store.get('offset', 0), onEnd: (r) => results(def, r) });
  window.bbGame = game;   // (for poking at from the console)
  game.start(+new URLSearchParams(location.search).get('from') || 0);   // ?from=<bar>: start partway in
  const frame = () => {
    if (!game) return;
    const now = performance.now();
    if (AUTOPLAY) autoplay(game, now);
    game.update(now);
    renderer.draw(game, now);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
}

// Debug: ?autoplay plays the chart by itself (?autoplay=0.6 hits only 60% of the notes, to hear fullness fall).
// ?from=<bar> starts a track partway in.
const AUTOPLAY = new URLSearchParams(location.search).get('autoplay');
function autoplay(g, now) {
  const b = g.beatAt(now, true), rate = parseFloat(AUTOPLAY) || 1;
  for (const n of g.song.chart) {
    if (n.beat > b) break;
    if (n.judged || n.auto) continue;
    const at = now - (b - n.beat) * g.song.spb * 1000;   // stamped at the note's own time, as MIDI events are
    if (n.kind === 'tap') {
      n.auto = true;
      if (Math.random() < rate) g.press(n.row, g.song.match === 'zones' && n.row === 'white' ? n.zone * 4 + ((n.key + 1) % 4) : n.key, at);
    }
    else {
      n.lastAuto ??= n.beat - 0.25;
      while (n.lastAuto + 0.25 <= Math.min(b, n.end - 0.01)) {
        n.lastAuto += 0.25;
        if (Math.random() < rate) g.turn(n.dir, now - (b - n.lastAuto) * g.song.spb * 1000);
      }
    }
  }
}

function quit() {
  if (!game) return;
  game.stop(); game = null;
  cancelAnimationFrame(raf);
  input.wheelOn = false;
  $('stage').hidden = true; $('menu').hidden = false; document.querySelector('header').hidden = false;
  overlay('');
  drawTracks();
}

function results(def, r) {
  const best = store.get(`best.${def.id}.${level}`, null);
  if (!best || r.score > best.score) store.set(`best.${def.id}.${level}`, { score: r.score, peak: Math.max(r.peak, best?.peak ?? 0) });
  const word = r.accuracy >= 0.9 ? 'Radiant' : r.accuracy >= 0.75 ? 'Glowing' : r.accuracy >= 0.55 ? 'Bright' : 'Warm';
  overlay(`<h3>${esc(def.title)}</h3><div class="big">${word}</div>
    <p>${r.score.toLocaleString()} points · fullest ${Math.round(r.peak * 100)}% · best combo ${r.maxCombo}</p>
    <p class="dim">perfect ${r.counts.perfect} · good ${r.counts.good} · ok ${r.counts.ok} · missed ${r.counts.miss}</p>
    <div class="row" style="justify-content:center"><button class="primary" id="again">Play again</button><button id="back">Tracks</button></div>`);
  $('again').onclick = () => { quit(); play(def); };
  $('back').onclick = quit;
}

input.on((ev) => {
  if (!game) return;
  game.lastSrc = ev.src;
  if (ev.kind === 'key') game.press(ev.row, ev.index, ev.t);
  else if (ev.kind === 'turn') game.turn(ev.dir, ev.t, ev.knob ?? 0);
});
input.onOtherKey = (e) => { if (e.code === 'Escape') quit(); };
window.addEventListener('resize', () => game && renderer.resize());

drawTracks();
showStatus();
