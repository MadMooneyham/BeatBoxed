// The page: the menu (songs, the FM-1 and its controller firmware, setup), and playing a song.

import { StemEngine } from './stems.js';
import { Input, FM1Link, KEY_OF } from './input.js';
import { Updater } from './vendor/fm1ota.js';
import { productOf, logicalImage } from './vendor/fm1pkg.js';
import { compile, STYLE, PRESETS, styleOf, bonusOf, STRAY, strayOf } from './song.js';
import { Game } from './game.js';
import { Renderer, GFX } from './render.js';
import { FM1_COLORS } from './fm1-colors.js';
import { loadLibrary } from './library.js';
import { Menu } from './menu.js';
import { Nav } from './nav.js';
import { Records, LAMP_SHORT } from './records.js';
import { SCENE_NAMES } from './scenes.js';
import { practicePanel, practiceStems, hardestBars, nextRate, slowed, SPEEDS } from './practice.js';
import { TIERS } from './game.js';

const $ = (id) => document.getElementById(id);
const store = {
  prefix: 'bbnext.',      // (kept apart from BeatBoxed 1.x's scores: the same song ids, other charts)
  get: (k, d) => { const v = localStorage.getItem(`bbnext.${k}`); return v == null ? d : JSON.parse(v); },
  set: (k, v) => localStorage.setItem(`bbnext.${k}`, JSON.stringify(v)),
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);   // (levels are other people's text)
const params = new URLSearchParams(location.search);

let engine = null, masterVol = 1;
const getEngine = () => {
  if (!engine) {
    engine = window.bbEngine = new StemEngine();
    engine.ctx.onerror = () => overlay(`<h3>The sound stopped</h3><p>The audio device reported an error (unplugged, or
      switched?). Reload the page to start the sound again.</p><button onclick="location.reload()">Reload</button>`);
    engine.setVolume(masterVol);
  }
  engine.ctx.resume();
  return engine;
};
const input = window.bbInput = new Input();   // (window.*: for poking at from the console)
const link = new FM1Link(input);                 // lights and screen back to the FM-1
const renderer = window.bbRenderer = new Renderer($('stage'));
let game = null, raf = 0, lastPlayed = null, playLevel = 'normal', playStart = 0;
const records = window.bbRecords = new Records(store);
// Scores became combo-multiplied on 2026-12-16 (game.js); the scores from before don't compare, so they go once (David: "clear the old scores").
if (store.get('scoring', 1) < 2) { records.clear(); store.set('scoring', 2); }

// ------------------------------------------------------------------ overlays ---
function overlay(html) {
  $('overlay-card').innerHTML = html;
  $('overlay').hidden = !html;
}

// The playing style (song.js STYLE): what counts as the right key or knob, and what that adds to the score. The
// menu has the three presets, Setup each setting. With no FM-1 the knobs play themselves, so they add nothing.
const styleNow = () => styleOf(store.get('style', null));
const strayNow = () => strayOf(store.get('stray', 'free'));
/** The score's bonus now: the playing style's (its knobs add nothing without an FM-1), and stray presses' (Setup, Challenge). */
const styleBonus = () => bonusOf({ ...styleNow(), ...(input.fm1 || params.has('knobs') ? {} : { knobs: 'auto' }) });
const bonusNow = () => Math.round(100 * (styleBonus() + STRAY[strayNow()].bonus)) / 100;
function setStyle(s) { store.set('style', styleOf({ ...styleNow(), ...s })); drawStyle(); menu.refresh(); }
function drawStyle() {
  const now = styleNow(), pct = (b) => `+${Math.round(b * 100)}%`;
  $('styles').innerHTML = `<div class="row presets">${Object.entries(PRESETS).map(([id, p]) => `<button data-preset="${id}" class="${Object.keys(STYLE).every((k) => p[k] === now[k]) ? 'on' : ''}">${p.name} <i>${pct(bonusOf(p))}</i></button>`).join('')}</div>`
    + Object.entries(STYLE).map(([k, g]) => `<div class="row"><label>${g.name} <select data-style="${k}">${Object.entries(g.options).map(([id, o]) => `<option value="${id}" ${id === now[k] ? 'selected' : ''}>${o.name} (${pct(o.bonus)})</option>`).join('')}</select></label></div>`).join('')
    + `<p class="dim">Score ${pct(bonusNow())}${styleBonus() !== bonusOf(now) ? ' (without an FM-1 the knobs play themselves and add nothing)' : ''}${strayNow() !== 'free' ? `, stray presses ${pct(STRAY[strayNow()].bonus)} of it` : ''}. Grades count accuracy only; the score adds the combo's multiplier.</p>`;
  $('styles').querySelectorAll('[data-preset]').forEach((b) => { b.onclick = () => setStyle(PRESETS[b.dataset.preset]); });
  $('styles').querySelectorAll('[data-style]').forEach((el) => { el.onchange = () => setStyle({ [el.dataset.style]: el.value }); });
}

// The songs: every folder in songs/index.json (song.json and its charts; the audio loads when a song is chosen)
const libBad = await loadLibrary();
if (libBad.length) console.warn('Songs that did not load:', libBad);
const menu = window.bbMenu = new Menu({
  store, records, getEngine, sceneRenderer: new Renderer($('menubg')),
  onPlay: (def, level) => play(def, level), onPractice: (def, level) => practiceOpen(def, level),
  style: () => ({ ...styleNow(), bonus: bonusNow() }), setStyle: (s) => setStyle(s),
});

// The new menu (2026-12-16, the default since that evening): the scene first, the FM-1 as the whole menu's hands
// (nav.js). ?v1 shows the old one, for comparing.
const V2 = !new URLSearchParams(location.search).has('v1');
if (V2) document.body.classList.add('v2');
const nav = V2 ? new Nav(menu, store, () => {
  if (paused) return 'paused';
  if (game && !game.ended) return 'song';
  if (game?.ended && $('again')) return 'results';
  if (!$('overlay').hidden) return 'overlay';
  const t = menu.tabName ?? 'play';
  return t === 'play' || t === 'stats' ? t : 'tab';
}) : null;

// ------------------------------------------------------------------ setup ---
$('speed').value = store.get('speed', 1.4);
$('speed').oninput = () => store.set('speed', +$('speed').value);
// Note settings (Setup, "Notes"): each control kept in localStorage and handed to the renderer at play()
const NOTE_SETTINGS = { lightLead: ['lights', 0.9], noteScale: ['notesize', 1], trails: ['trails', true], fx: ['fx', 1] };
for (const [, [id, def]] of Object.entries(NOTE_SETTINGS)) {
  const el = $(id), v = store.get(id, def);
  if (el.type === 'checkbox') { el.checked = v; el.onchange = () => store.set(id, el.checked); }
  else { el.value = v; el.oninput = el.onchange = () => store.set(id, +el.value); }
}
// (Setup's "Audio buffer" left on 2026-12-16: since 2.0 every sound is a recording played back, so nothing crackles under
// load, and judging takes the output latency off whatever the size. The sound always uses stems.js's medium buffer.)
// Backgrounds: each song has its own; the menu can pick another for one song, Setup for all of them.
$('bgall').innerHTML = '<option value="">Each song\'s own</option>' + Object.entries(SCENE_NAMES).sort((a, b) => a[1].localeCompare(b[1])).map(([id, n]) => `<option value="${id}">${n}</option>`).join('');
$('bgall').value = store.get('bgall', '');
$('bgall').onchange = () => store.set('bgall', $('bgall').value);
renderer.pick = (def) => menu.background(def);
// Graphics (Setup): resolution and frame rate (render.js GFX)
GFX.level = store.get('gfx', 'balanced');
$('gfx').value = GFX.level;
$('gfx').onchange = () => { GFX.level = $('gfx').value; store.set('gfx', GFX.level); renderer.resize(); menu.sceneRenderer.resize(); };
// Failure (Setup, "Challenge"): off unless the player turns it on; their name goes on the score boards.
$('failmode').value = store.get('failmode', 'off');
$('failmode').onchange = () => store.set('failmode', $('failmode').value);
// and whether a run of misses takes instruments away (on unless turned off; off, the song always plays whole)
// stray presses: free (the default: vibing along costs nothing), break the combo, or count as misses (song.js STRAY)
$('stray').innerHTML = Object.entries(STRAY).map(([id, o]) => `<option value="${id}">${o.name} (+${Math.round(o.bonus * 100)}%)</option>`).join('');
$('stray').value = strayNow();
$('stray').onchange = () => { store.set('stray', $('stray').value); drawStyle(); menu.refresh(); };
$('thinout').checked = store.get('thinout', true);
$('thinout').onchange = () => store.set('thinout', $('thinout').checked);
$('playername').value = records.name;
$('playername').onchange = () => { records.name = $('playername').value.trim(); $('playername').value = records.name; menu.refresh(); };
function applyNoteSettings(r) {
  for (const [key, [id, def]] of Object.entries(NOTE_SETTINGS)) r[key] = store.get(id, def);
}

let finish = store.get('fm1color', 'black');     // your FM-1's finish: the drawn one matches it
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

drawStyle();

let hadFm1 = false;
function showStatus() {
  if (!!input.fm1 !== hadFm1) { hadFm1 = !!input.fm1; drawStyle(); menu.refresh(); }   // (the knobs' bonus comes and goes with it)
  const pill = $('midi-status'), fw = $('fw-status');
  if (input.fm1) {
    pill.textContent = 'FM-1: BeatBoxed controller'; pill.classList.add('ok');
    fw.textContent = input.proto === 1
      ? 'Your FM-1 runs BeatBoxed controller 1.0. It plays fine; install the new one (below) for the score, the life gauge and the results on its screen.'
      : 'Your FM-1 is running the BeatBoxed controller firmware. Ready to play.';
    if (input.fm1.renamed) fw.textContent += ` (Your computer still calls it "${input.fm1.input.name}", the name it first saw: that's fine.)`;
    if (input.proto === 1) { pill.textContent = 'FM-1: controller update available'; pill.classList.remove('ok'); }
  } else if (input.otherFm1) {
    pill.textContent = 'FM-1: other firmware'; pill.classList.remove('ok');
    fw.textContent = `Your FM-1 ("${input.otherFm1}") runs other firmware. Install the BeatBoxed controller to play on it.`;
  } else {
    pill.textContent = input.midiError || 'No FM-1 (keyboard play)'; pill.classList.remove('ok');
    fw.textContent = 'No FM-1 found. Plug it in over USB, or play with the computer keyboard.';
  }
  const off = store.get('tapOffset', null);
  $('calib-status').textContent = off == null ? 'Not tested yet (0 ms assumed).' : `Latency offset: ${off} ms.`;
}

async function connect() {
  await input.connectMidi();
  input.onDevices = () => { showStatus(); link.allOff(); lightButtons(); };
  input.onRaw = (m) => { $('midi-last').textContent = m; };
  showStatus();
  link.allOff();
  link.screen({ state: 0 });
  lightButtons();
}
connect();

/** The FM-1's buttons that do something here light up: PLAY and HOME on the menu and the results, HOME in a song. */
function lightButtons() {
  const inSong = game && !game.ended && !paused;
  link.button('PLAY', !inSong);
  link.button('HOME', true);
}   // Chrome asks once; after that it connects by itself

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
      menu.stopPreview();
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
      overlay('<h3>Installed</h3><p>Your FM-1 is now a BeatBoxed controller. Pick a song and play.</p><button id="ok">OK</button>');
    } catch (err) {
      overlay(`<h3>It didn't install</h3><p>${esc(err.message || err)}</p>
        <p class="dim">If the FM-1 is stuck in update mode, press Install again: it carries on where it stopped.</p><button id="ok">OK</button>`);
    }
    $('ok').onclick = () => overlay('');
    input.hook();                                // (the installer borrowed the ports: take them back)
    for (const ms of [2500, 6000, 12000]) input.hello(ms);   // (and ask again as the new controller starts up)
  };
};

// The tap test: clicks at 100 BPM; tap along on any key. The median of how far the taps land from the
// clicks (as heard) is the offset taken off every hit in the game. (Kept as 'tapOffset': the test up to 2.0 took
// letting go for a tap too, so what it saved, as 'offset', is wrong and isn't read any more.)
$('btn-calib').onclick = () => {
  menu.stopPreview();
  const e = getEngine(), bpm = 100, spb = 60 / bpm, count = 4, taps = 16;
  const t0 = e.ctx.currentTime + 0.6, clicks = [];
  const srcs = [];
  for (let i = 0; i < count + taps; i++) {
    const t = t0 + i * spb;
    srcs.push(e.playBuffer(e.click(i < count), t, i < count ? 0.6 : 0.8));
    if (i >= count) clicks.push(t);
  }
  const bus = { release: () => srcs.forEach((s) => { try { s.stop(); } catch { /* */ } }) };
  overlay(`<h3>Latency tap test</h3><p>Four clicks to count in, then tap along with the clicks
    (a key on the FM-1, or one on the keyboard), 16 times.</p><div class="beat-dot" id="dot"></div><div id="tapn" class="dim">0 taps</div>
    <button id="calib-cancel">Cancel</button>`);
  const offs = [];
  let done = false;
  const dotTimer = setInterval(() => {
    const now = e.heardAt(performance.now()), k = (now - t0) / spb;
    $('dot')?.classList.toggle('on', k >= 0 && k - Math.floor(k) < 0.15);
    if (now > clicks.at(-1) + 1 && !done) finish();
  }, 16);
  const off = input.on((ev) => {
    if (ev.kind !== 'key') return;                  // presses only: letting go of a key is an event too, and not a tap
    const h = e.heardAt(ev.t);
    let best = 1e9;
    for (const c of clicks) if (Math.abs(h - c) < Math.abs(best)) best = h - c;
    if (Math.abs(best) < 0.3) offs.push(best);
    if ($('tapn')) $('tapn').textContent = `${offs.length} taps`;
  });
  const stop = () => { clearInterval(dotTimer); off(); setTimeout(() => bus.release(), 1000); };
  $('calib-cancel').onclick = () => { done = true; stop(); overlay(''); };
  function finish() {
    done = true; stop();
    if (offs.length < 6) { overlay('<h3>Not enough taps</h3><p>Try again and tap along with every click.</p><button id="ok">OK</button>'); }
    else {
      offs.sort((a, b) => a - b);
      const ms = Math.round(offs[Math.floor(offs.length / 2)] * 1000);
      store.set('tapOffset', ms);
      overlay(`<h3>Done</h3><div class="big">${ms > 0 ? '+' : ''}${ms} ms</div>
        <p class="dim">Your taps land this far after the clicks you hear; the game allows for it.</p><button id="ok">OK</button>`);
    }
    $('ok').onclick = () => overlay('');
    showStatus();
  }
};

// ------------------------------------------------------------------ play ---
let playToken = 0;
function play(def, level = menu.level) {
  const e = getEngine();
  menu.stopPreview();
  lastPlayed = def; playLevel = level;
  overlay('');
  const song = compile(def, { level, style: styleNow() });   // (fixed from here: a change in Setup is for the next song)
  // its stems first: usually decoded already by the menu's preview; a note on screen only if it takes a moment
  const token = ++playToken;
  let pct = 0;
  const say = () => token === playToken && overlay(`<p>Loading the stems… ${Math.round(pct * 100)}%</p>`);
  const slow = setTimeout(say, 250);
  e.pinned = def.id;
  e.load(def, (p) => { pct = p; if (!$('overlay').hidden) say(); }).then((stems) => {
    clearTimeout(slow);
    if (token !== playToken) return;
    overlay('');
    begin(def, song, level, e, stems);
  }, (err) => {
    clearTimeout(slow);
    overlay(`<h3>The song didn't load</h3><p>${esc(err.message || err)}</p><button id="ok">OK</button>`);
    $('ok').onclick = () => overlay('');
  });
}

function begin(def, song, level, e, stems, pr = null) {
  $('menu').hidden = true; document.querySelector('header').hidden = true; $('menubg').hidden = true;
  $('stage').hidden = false;
  renderer.resize();
  renderer.lookSec = 2.5 / (+$('speed').value || 1.4);
  applyNoteSettings(renderer);
  input.wheelOn = true;
  // with no FM-1 connected, the knob turns play themselves (a keyboard has no K1-K4); the playing style decides otherwise
  game = new Game(e, song, stems, { offsetMs: store.get('tapOffset', 0), practice: pr, onEnd: (r) => (pr ? practiceAgain(r) : results(def, r)), knobs: input.fm1 || FORCE_KNOBS ? undefined : 'auto',
    fail: pr ? 'off' : params.get('fail') ?? store.get('failmode', 'off'), thin: store.get('thinout', true), stray: strayNow() });
  playStart = performance.now();
  window.bbGame = game;
  if (pr) game.start(pr.a, { toBar: pr.b, lead: 1, wait: pr.pass > 1 ? 0.35 : 1.5 });
  else game.start(+params.get('from') || 0);    // ?from=<bar>: start partway in
  const due = GFX.limiter();
  const mine = game, frame = () => {
    if (game !== mine) return;
    const now = performance.now();
    if (AUTOPLAY) autoplay(game, now);
    game.update(now);
    if (game !== mine) return;                  // (a practice pass just ended: the next one has its own frames)
    if (due(now, GFX.now().game)) { renderer.draw(game, now); toFM1(game, now); }
    raf = requestAnimationFrame(frame);
  };
  link.screen({ state: 1, full: game.fullness, combo: 0, failMode: game.failMode, life: game.life, score: 0 });
  lightButtons();
  seenJudge = performance.now(); seenMilestone = null; sentMoment = false;
  raf = requestAnimationFrame(frame);
}

/** Every frame, to the FM-1: the keys the next notes land on light up (dim as they come, lit just before),
 *  and its screen gets the combo, the fullness and each judgement. (Extra colour: never needed to play.) */
let seenJudge = 0, seenMilestone = null, sentMoment = false;
function toFM1(g, now) {
  if (!input.fm1) return;
  if (!sentMoment && (g.failed || g.finishing)) {   // the song's end: FAILED, CLEAR or the full-combo lamp
    sentMoment = true;
    link.setLights(new Array(27).fill(0));
    link.moment(g.failed ? 1 : { fc: 3, pfc: 4, mfc: 5 }[g.finishing.lamp] ?? 2);
  }
  if (sentMoment) return;
  const want = new Array(27).fill(0), b = g.beatAt(now), zones = g.song.match === 'zones';
  const lead = renderer.leadBeats(g.song.spbAt(b));   // (the same as the drawn keys: Setup's "Lights come on")
  for (const n of g.song.chart) {
    if (n.beat > b + lead) break;
    if (n.judged || n.kind !== 'tap' || n.beat < b - 0.25) continue;
    const lvl = n.beat - b < Math.max(0.5, lead * 0.3) ? 2 : 1;   // bright as it lands
    let keys;
    if (n.row === 'black') keys = [KEY_OF.black[n.key]];
    else keys = zones ? [0, 1, 2, 3].map((i) => KEY_OF.white[n.zone * 4 + i]) : [KEY_OF.white[n.key]];
    for (const k of keys) want[k] = Math.max(want[k], lvl);
  }
  for (const h of g.holds) {                          // a key being held stays lit until its hold ends
    const k = h.row === 'black' ? KEY_OF.black[h.index] : KEY_OF.white[h.index];
    want[k] = 2;
  }
  link.setLights(want);
  link.screen({ full: g.fullness, combo: g.combo, life: g.life, score: g.score });
  for (const fl of g.flashes) if (fl.at > seenJudge) { seenJudge = fl.at; link.judge(fl.j); }
  if (g.milestone && g.milestone !== seenMilestone) { seenMilestone = g.milestone; link.moment(6); }
}

// Debug: ?autoplay plays the chart by itself (?autoplay=0.6 hits only 60% of the notes, to hear the tiers go).
// ?from=<bar> starts a song partway in. ?knobs keeps the playing style's knob turns without an FM-1.
const AUTOPLAY = params.has('autoplay') ? params.get('autoplay') || '1' : null;   // (a bare ?autoplay: every note)
const FORCE_KNOBS = params.has('knobs');
function autoplay(g, now) {
  const b = g.beatAt(now, true), rate = parseFloat(AUTOPLAY) || 1;
  for (const n of g.song.chart) {
    if (n.beat > b) break;
    if (n.judged || n.auto) continue;
    const at = now - (g.song.secAt(b) - g.song.secAt(n.beat)) * 1000;   // stamped at the note's own time, as MIDI events are
    if (n.kind === 'tap') {
      n.auto = true;
      if (Math.random() < rate) g.press(n.row, g.song.match === 'zones' && n.row === 'white' ? n.zone * 4 + ((n.key + 1) % 4) : n.key, at);
    } else {
      n.lastAuto ??= n.beat - 0.25;
      while (n.lastAuto + 0.25 <= Math.min(b, n.end - 0.01)) {
        n.lastAuto += 0.25;
        if (Math.random() < rate) g.turn(n.dir, now - (g.song.secAt(b) - g.song.secAt(n.lastAuto)) * 1000, n.knob ?? 0);
      }
    }
  }
}

function quit() {
  ++playToken;                                   // (a song still loading its instruments does not start after all)
  practice = null;
  unfreeze();
  if (!game) { overlay(''); return; }
  game.stop(); game = null;
  cancelAnimationFrame(raf);
  input.wheelOn = false;
  $('stage').hidden = true; $('menu').hidden = false; document.querySelector('header').hidden = false; $('menubg').hidden = false;
  overlay('');
  link.allOff();
  link.screen({ state: 0 });
  lightButtons();
  menu.shown();
}

// ---- practice (practice.js): part of a song, slower, round and round; nothing is scored or kept
let practice = null;                                // the part being practised: { def, level, rate, a, b, faster, pass, last }
const practiceLast = new Map();                     // what was chosen last for each song and level
function practiceOpen(def, level = menu.level, part = null) {
  if (game) quit();
  menu.stopPreview();
  const key = `${def.id}|${level}`, p = practiceLast.get(key) ?? { def, level };
  if (part) [p.a, p.b] = part;
  practiceLast.set(key, p);
  overlay('<div></div>');
  practicePanel($('overlay-card'), p, { start: (q) => practiceStart({ ...q, pass: 1, last: null }), close: () => { overlay(''); menu.shown(); } });
}
let practiceSound = { key: null, stems: null };     // (kept from pass to pass)
async function practiceStart(p) {
  const e = getEngine(), token = ++playToken, key = [p.def.id, p.rate, p.a, p.b].join('|');
  unfreeze();
  if (game) { game.stop(); game = null; cancelAnimationFrame(raf); }
  practice = p;
  if (practiceLast.has(`${p.def.id}|${p.level}`)) practiceLast.get(`${p.def.id}|${p.level}`).rate = p.rate;
  try {
    if (practiceSound.key !== key) {
      let what = 'Loading the song', pct = 0;
      const say = () => token === playToken && overlay(`<p>${what}… ${Math.round(pct * 100)}%</p>`), slow = setInterval(say, 200);
      try {
        e.pinned = p.def.id;
        const stems = await e.load(p.def, (x) => { pct = x; });
        what = `Getting it ready at ${Math.round(p.rate * 100)}%`; pct = 0;
        practiceSound = { key: null, stems: null };
        const made = await practiceStems(e, p.def, stems, p, (x) => { pct = x; });
        if (token !== playToken) return;
        practiceSound = { key, stems: made };
      } finally { clearInterval(slow); }
    }
    if (token !== playToken) return;
    overlay('');
    const def = slowed(p.def, p.rate);
    begin(p.def, compile(def, { level: p.level, style: styleNow() }), p.level, e, practiceSound.stems, p);
  } catch (err) {
    overlay(`<h3>The song didn't load</h3><p>${esc(err.message || err)}</p><button id="ok">OK</button>`);
    $('ok').onclick = () => overlay('');
  }
}
function practiceAgain(r) {
  const acc = r.base / 1e6;
  practiceStart({ ...practice, rate: nextRate(practice, acc), pass: practice.pass + 1, last: acc });
}
/** ↑ and ↓ while practising: the next speed up or down, from the top of the part. */
function practiceSpeed(d) {
  const i = SPEEDS.indexOf(practice.rate), rate = SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, i + d))];
  if (rate !== practice.rate) practiceStart({ ...practice, rate, pass: 1, last: null });
}
/** Leaving a song: practice goes back to its panel, a song to the menu. */
function leave() {
  const p = practice; quit();
  if (p) practiceOpen(p.def, p.level);
}

// ---- pausing (2026-12-16): HOME (or Esc) in a song stops the sound's clock, so the music and the notes stop together
// where they are. PLAY carries on after a count of three, HOME again leaves. Not during the fail or full-combo moment.
let paused = false, countdown = 0;                  // paused: false | 'held' | 'counting'
function pause() {
  if (!game || game.ended || game.failed || game.finishing) return;
  clearTimeout(countdown);
  if (paused !== 'counting') engine.ctx.suspend();
  paused = 'held';
  overlay(`<div class="pausecard"><h3>Paused</h3><p class="dim">PLAY carries on · HOME leaves</p>
    <div class="row" style="justify-content:center"><button class="primary" id="resume">Carry on</button>
    ${practice ? '' : '<button id="restart">Start over</button>'}<button id="pleave">${practice ? 'Practice panel' : 'Songs'}</button></div></div>`);
  $('resume').onclick = resume;
  if ($('restart')) $('restart').onclick = () => { quit(); play(lastPlayed, playLevel); };
  $('pleave').onclick = leave;
  lightButtons();
}
/** Carry on: 3, 2, 1 with the song still held, then the clock runs again. */
function resume() {
  if (paused !== 'held') return;
  paused = 'counting';
  let n = 3;
  const step = () => {
    if (n === 0) { overlay(''); paused = false; engine.ctx.resume(); lightButtons(); return; }
    overlay(`<div class="count">${n--}</div>`);
    countdown = setTimeout(step, 500);
  };
  step();
}
/** Leaving or restarting while paused: the clock runs again for the menu's previews. */
function unfreeze() {
  if (!paused) return;
  clearTimeout(countdown);
  paused = false;
  engine?.ctx.resume();
}

function results(def, r) {
  const prev = records.best(def, playLevel), hard = hardestBars(game.song);
  const rank = records.add(def, playLevel, r, (performance.now() - playStart) / 1000);
  const board = records.board(def, playLevel).slice(0, 5);
  link.allOff();
  link.results(r);
  lightButtons();
  const news = r.failed ? '' : rank === 1 ? `<div class="newrec">NEW RECORD${prev ? ` · +${(r.score - prev.score).toLocaleString()}` : ''}</div>`
    : rank ? `<div class="newrec soft">#${rank} on your board</div>` : '';
  const counts = TIERS.map((k) => `<div class="j-${k}"><span>${k.toUpperCase()}</span><b>${r.counts[k]}</b></div>`).join('')
    + (r.stray !== 'free' ? `<div class="j-miss"><span>STRAY</span><b>${r.counts.stray}</b></div>` : '')
    + (r.counts.ok + r.counts.ng ? `<div class="j-ok"><span>HOLDS</span><b>${r.counts.ok}/${r.counts.ok + r.counts.ng}</b></div>` : '');
  const boardHtml = board.map((e, i) => `<li class="${i + 1 === rank ? 'me' : ''}"><span>${i + 1}</span><span class="nm">${esc(e.name)}</span>
    <b class="gr g-${e.grade}">${e.grade}</b><span class="sc">${e.score.toLocaleString()}</span><span class="bn">${e.acc != null ? `${(e.acc * 100).toFixed(2)}%` : ''}</span></li>`).join('');
  overlay(`<div class="results ${r.failed ? 'failed' : ''}">
    <h3>${esc(def.title)} <span class="dim">· ${esc(playLevel)}${r.failMode !== 'off' ? ` · ${r.failMode === 'sudden' ? 'sudden death' : 'life gauge'}` : ''}${r.stray !== 'free' ? ` · ${STRAY[r.stray].short}` : ''}</span></h3>
    <div class="grade g-${r.grade}">${r.grade}</div>
    ${r.failed ? '<div class="lamp failed">FAILED</div>' : r.lamp ? `<div class="lamp l-${r.lamp}">${LAMP_SHORT[r.lamp]} · ${{ mfc: 'Marvelous full combo', pfc: 'Perfect full combo', fc: 'Full combo' }[r.lamp]}</div>` : '<div class="lamp">CLEAR</div>'}
    <div class="score">${r.score.toLocaleString()}</div>
    <p class="accline">Accuracy <b>${(r.accuracy * 100).toFixed(2)}%</b></p>
    <p class="dim">${r.points.toLocaleString()} from the notes and the combo's multiplier${r.bonus ? `, and the playing style's ${Math.round(r.bonus * 100)}%` : ''}</p>${news}
    <div class="jgrid">${counts}</div>
    <p class="dim">best combo ${r.maxCombo} · fullest ${Math.round(r.peak * 100)}%</p>
    ${boardHtml ? `<ol class="board">${boardHtml}</ol>` : ''}
    <div class="row" style="justify-content:center"><button class="primary" id="again">Play again</button>${hard ? `<button id="drill">Practice bars ${hard[0] + 1} to ${hard[1]}</button>` : ''}<button id="back">Songs</button></div></div>`);
  $('again').onclick = () => { quit(); play(def, playLevel); };
  if (hard) $('drill').onclick = () => practiceOpen(def, playLevel, hard);
  $('back').onclick = quit;
}

// ------------------------------------------------------------------ the hands ---
// In the menu: SELECT or K1-K4 scroll, ALGORITHM picks the level, PLAY plays; the arrows and
// Enter do the same from the keyboard. In a song: keys and knobs play, HOME (or Esc) pauses, and again leaves. MASTER: the volume.
input.on((ev) => {
  if (ev.kind === 'master') { masterVol = ev.value; engine?.setVolume(masterVol); return; }
  const onResults = game?.ended && !!$('again'), inMenu = !game && $('overlay').hidden;
  if (nav && !game && nav.handle(ev)) return;
  if (nav && game) nav.flash(ev);
  if (paused && ev.kind === 'button' && ev.down) {     // (paused: PLAY carries on, HOME leaves)
    if (ev.name === 'PLAY') resume();
    else if (ev.name === 'HOME') paused === 'counting' ? pause() : leave();
    return;
  }
  if (paused && ev.kind !== 'release') return;          // (a key let go still counts: a hold isn't kept by the pause)
  if (ev.kind === 'button' && ev.down) {
    if (ev.name === 'PLAY' && onResults) { quit(); play(lastPlayed, playLevel); }
    else if (ev.name === 'PLAY' && inMenu) { menu.tab('play'); menu.playSel(); }
    else if (ev.name === 'PLAY' && $('pgo')) $('pgo').click();
    else if (ev.name === 'HOME' && $('pno')) $('pno').click();
    else if (ev.name === 'HOME' && game && !game.ended && !game.failed && !game.finishing) pause();
    else if (ev.name === 'HOME' && game) leave();
    else if (ev.name === 'HOME' && inMenu) menu.tab('play');
    return;
  }
  if (inMenu && ev.kind === 'turn') {
    if (ev.knob === 5) menu.stepLevel(ev.dir);
    else menu.move(ev.dir);
    return;
  }
  if (!game) return;
  game.lastSrc = ev.src;
  if (ev.kind === 'key') game.press(ev.row, ev.index, ev.t);
  else if (ev.kind === 'release') game.release(ev.row, ev.index, ev.t);
  else if (ev.kind === 'turn') game.turn(ev.dir, ev.t, ev.knob ?? 0);
});
input.onOtherKey = (e) => {
  if (paused === 'held' && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); resume(); return; }
  if (e.code === 'Escape' && game && !paused && !game.ended && !game.failed && !game.finishing) { pause(); return; }
  if (e.code === 'Escape') { if (game || practice) leave(); else if ($('pno')) $('pno').click(); else overlay(''); return; }
  if (practice && game && (e.code === 'ArrowUp' || e.code === 'ArrowDown')) { e.preventDefault(); practiceSpeed(e.code === 'ArrowUp' ? 1 : -1); return; }
  if (game || !$('overlay').hidden) return;
  if (e.code === 'ArrowDown') { e.preventDefault(); menu.move(1); }
  else if (e.code === 'ArrowUp') { e.preventDefault(); menu.move(-1); }
  else if (e.code === 'Enter') { e.preventDefault(); menu.playSel(); }
};
window.addEventListener('resize', () => game && renderer.resize());
window.addEventListener('pagehide', () => { link.allOff(); link.screen({ state: 0 }); });   // (the FM-1 goes back to its idle screen)

showStatus();
