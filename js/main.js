// The page: the track list, setup (the FM-1 and its controller firmware, the tap test), and playing a track.

import { Engine } from './audio.js';
import { Input, FM1Link, KEY_OF } from './input.js';
import { Updater } from './vendor/fm1ota.js';
import { productOf, logicalImage } from './vendor/fm1pkg.js';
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
const link = new FM1Link(input);                 // lights and screen back to the FM-1
const renderer = window.bbRenderer = new Renderer($('stage'));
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
  const pill = $('midi-status'), fw = $('fw-status');
  if (input.fm1) {
    pill.textContent = 'FM-1: BeatBoxed controller'; pill.classList.add('ok');
    fw.textContent = 'Your FM-1 is running the BeatBoxed controller firmware. Ready to play.';
  } else if (input.otherFm1) {
    pill.textContent = 'FM-1: other firmware'; pill.classList.remove('ok');
    fw.textContent = `Your FM-1 ("${input.otherFm1}") runs other firmware. Install the BeatBoxed controller to play on it.`;
  } else {
    pill.textContent = input.midiError || 'No FM-1 (keyboard play)'; pill.classList.remove('ok');
    fw.textContent = 'No FM-1 found. Plug it in over USB, or play with the computer keyboard.';
  }
  const off = store.get('offset', null);
  $('calib-status').textContent = off == null ? 'Latency not tested yet (0 ms assumed).' : `Latency offset: ${off} ms.`;
}

async function connect() {
  await input.connectMidi();
  input.onDevices = () => { showStatus(); link.allOff(); };
  input.onRaw = (m) => { $('midi-last').textContent = m; };
  showStatus();
  link.allOff();
  link.screen({ state: 0 });
}
connect();   // Chrome asks once; after that it connects by itself

// ------------------------------------------------------------- overlays ---
function overlay(html) {
  $('overlay-card').innerHTML = html;
  $('overlay').hidden = !html;
}

// Install the controller firmware onto the FM-1 (Felucca's web installer protocol, as Penumbra's installer uses).
// Going back to the firmware it had before is the player's own job: its maker's installer.
const FIRMWARE = 'firmware/beatboxed-fm1.fwsc';
$('btn-install').onclick = async () => {
  overlay(`<h3>Install the BeatBoxed controller</h3>
    <p>This replaces the firmware on your FM-1 (Penumbra, M-VAVE's own, or another) with BeatBoxed's controller.
    To go back later, use that firmware's own installer: for M-VAVE's, Penumbra's web installer can put it back.</p>
    <p class="dim">Keep the USB cable in and the page open until it says done (about a minute). Close other apps that use the FM-1.</p>
    <div class="row" style="justify-content:center"><button class="primary" id="go">Install</button><button id="no">Cancel</button></div>`);
  $('no').onclick = () => overlay('');
  $('go').onclick = async () => {
    const say = (t) => { overlay(`<h3>Installing</h3><p>${esc(t)}</p><p class="dim">Don't unplug the FM-1.</p>`); };
    try {
      say('Fetching the firmware...');
      const fwsc = new Uint8Array(await (await fetch(FIRMWARE, { cache: 'no-store' })).arrayBuffer());
      const product = productOf(fwsc);
      const access = await navigator.requestMIDIAccess({ sysex: true });
      const up = new Updater(access);
      const steps = { start: 'Talking to the FM-1...', verify: 'The FM-1 is checking the package...', loader: 'Starting the installer on the FM-1...',
        write: 'Writing the firmware...', reboot: 'Restarting the FM-1...', done: 'Done.' };
      let last = '';
      await up.install(logicalImage(fwsc), product, (step, n) => {
        const t = steps[step] ?? step;
        if (t !== last || step === 'write') { last = t; say(step === 'write' ? `${t} (${n})` : t); }
      });
      overlay('<h3>Installed</h3><p>Your FM-1 is now a BeatBoxed controller. Pick a track and play.</p><button id="ok">OK</button>');
    } catch (err) {
      overlay(`<h3>It didn't install</h3><p>${esc(err.message || err)}</p>
        <p class="dim">If the FM-1 is stuck in update mode, press Install again: it carries on where it stopped.</p><button id="ok">OK</button>`);
    }
    $('ok').onclick = () => overlay('');
    input.hook();                                // (the installer borrowed the ports: take them back)
  };
};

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
let lastPlayed = null;
function play(def) {
  const e = getEngine();
  e.out.gain.value = 0.8 * masterVol;
  lastPlayed = def;
  overlay('');
  const song = compile(def, { level });
  $('menu').hidden = true; document.querySelector('header').hidden = true;
  $('stage').hidden = false;
  renderer.resize();
  renderer.lookSec = 2.5 / (+$('speed').value || 1.4);
  input.wheelOn = true;
  // with no FM-1 connected, the knob turns play themselves (a keyboard has no K1-K4); the level decides otherwise
  game = new Game(e, song, { offsetMs: store.get('offset', 0), onEnd: (r) => results(def, r), knobs: input.fm1 || FORCE_KNOBS ? undefined : 'auto' });
  window.bbGame = game;   // (for poking at from the console)
  game.start(+new URLSearchParams(location.search).get('from') || 0);   // ?from=<bar>: start partway in
  const frame = () => {
    if (!game) return;
    const now = performance.now();
    if (AUTOPLAY) autoplay(game, now);
    game.update(now);
    renderer.draw(game, now);
    toFM1(game, now);
    raf = requestAnimationFrame(frame);
  };
  link.screen({ state: 1, full: game.fullness, combo: 0 });
  seenJudge = performance.now();
  raf = requestAnimationFrame(frame);
}

/** Every frame, to the FM-1: the keys the next notes land on light up (dim as they come, lit just before),
 *  and its screen gets the combo, the fullness and each judgement. (Extra colour: never needed to play.) */
let seenJudge = 0;
function toFM1(g, now) {
  if (!input.fm1) return;
  const want = new Array(27).fill(0), b = g.beatAt(now), zones = g.song.match === 'zones';
  for (const n of g.song.chart) {
    if (n.beat > b + 1.5) break;
    if (n.judged || n.kind !== 'tap' || n.beat < b - 0.25) continue;
    const lvl = n.beat - b < 0.5 ? 2 : 1;
    let keys;
    if (n.row === 'black') keys = zones ? KEY_OF.black : [KEY_OF.black[n.key]];
    else keys = zones ? [0, 1, 2, 3].map((i) => KEY_OF.white[n.zone * 4 + i]) : [KEY_OF.white[n.key]];
    const l = n.row === 'black' && zones ? 1 : lvl;     // (a zone's black note: every black key, dim)
    for (const k of keys) want[k] = Math.max(want[k], l);
  }
  link.setLights(want);
  link.screen({ full: g.fullness, combo: g.combo });
  for (const fl of g.flashes) if (fl.at > seenJudge) { seenJudge = fl.at; link.judge(fl.j); }
}

// Debug: ?autoplay plays the chart by itself (?autoplay=0.6 hits only 60% of the notes, to hear fullness fall).
// ?from=<bar> starts a track partway in. ?knobs keeps the level's knob turns without an FM-1.
const AUTOPLAY = new URLSearchParams(location.search).get('autoplay');
// ?knobs: play the level's knob turns even with no FM-1 connected (testing the knob levels from the keyboard)
const FORCE_KNOBS = new URLSearchParams(location.search).has('knobs');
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
        if (Math.random() < rate) g.turn(n.dir, now - (b - n.lastAuto) * g.song.spb * 1000, n.knob ?? 0);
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
  link.allOff();
  link.screen({ state: 0 });
  drawTracks();
}

function results(def, r) {
  const best = store.get(`best.${def.id}.${level}`, null);
  if (!best || r.score > best.score) store.set(`best.${def.id}.${level}`, { score: r.score, peak: Math.max(r.peak, best?.peak ?? 0) });
  const word = r.accuracy >= 0.9 ? 'Radiant' : r.accuracy >= 0.75 ? 'Glowing' : r.accuracy >= 0.55 ? 'Bright' : 'Warm';
  link.allOff();
  link.screen({ state: 2 });
  overlay(`<h3>${esc(def.title)}</h3><div class="big">${word}</div>
    <p>${r.score.toLocaleString()} points · fullest ${Math.round(r.peak * 100)}% · best combo ${r.maxCombo}</p>
    <p class="dim">perfect ${r.counts.perfect} · good ${r.counts.good} · ok ${r.counts.ok} · missed ${r.counts.miss}</p>
    <div class="row" style="justify-content:center"><button class="primary" id="again">Play again</button><button id="back">Tracks</button></div>`);
  $('again').onclick = () => { quit(); play(def); };
  $('back').onclick = quit;
}

// The FM-1's MASTER knob is the game's volume; PLAY starts a track (the last one, or the first), HOME leaves it.
let masterVol = 1;
input.on((ev) => {
  if (ev.kind === 'master') { masterVol = ev.value; if (engine) engine.out.gain.value = 0.8 * masterVol; return; }
  if (ev.kind === 'button' && ev.down) {
    const onMenu = !game && $('overlay').hidden, onResults = game?.ended && !!$('again');
    if (ev.name === 'PLAY' && (onMenu || onResults)) { if (game) quit(); play(lastPlayed ?? allSongs()[0]); }
    else if (ev.name === 'HOME' && game) quit();
    return;
  }
  if (!game) return;
  game.lastSrc = ev.src;
  if (ev.kind === 'key') game.press(ev.row, ev.index, ev.t);
  else if (ev.kind === 'turn') game.turn(ev.dir, ev.t, ev.knob ?? 0);
});
input.onOtherKey = (e) => { if (e.code === 'Escape') quit(); };
window.addEventListener('resize', () => game && renderer.resize());

drawTracks();
showStatus();
