// The song menu: every song, filtered by genre and sorted by difficulty, BPM or title; the highlighted one
// previewed (its chorus playing, its scene animating behind the menu); played from the mouse, the keyboard
// (up / down, enter) or the FM-1 (SELECT or K1-K4 scroll, ALGORITHM picks the level, PRESETS the genre, PLAY plays).

import { compile, LEVELS, STYLE, PRESETS, bpmText } from './song.js';
import { rateChart } from './levels.js';
import { GFX } from './render.js';
import { allSongs } from './library.js';
import { Preview } from './preview.js';
import { SCENE_NAMES, themeOf } from './scenes.js';
import { LAMP_SHORT, GRADES } from './records.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);   // (levels are other people's text)
const RATING = new Map();

/** How demanding a song is at a level, 1-10, worked out from its chart (levels.js rateChart): a fixed scale, so a new
 *  song doesn't move the others. Also its length. */
export function rate(def, level = 'normal') {
  const key = `${def.id}|${level}`;
  if (!RATING.has(key)) {
    let r = { level: 1, value: 0, secs: 0 };
    try { r = { ...rateChart(def.charts[level].notes, def), secs: compile(def, { level }).secs }; } catch { /* a broken level: 1 */ }
    RATING.set(key, r);
  }
  return RATING.get(key);
}

/** A difficulty as a badge: the number, green (1) through gold and red to magenta (10). */
const badge = (n, levelName) => `<span class="diff" style="--h:${130 - (n - 1) * 20}" title="Difficulty ${n} of 10 at ${esc(levelName)}">${n}</span>`;
/** The tempo as shown: one number, or a range when sections change it (bpm: 150, or a ramp [120, 160]). */
export { bpmText };
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export class Menu {
  /** opts: { store, records, getEngine, onPlay(def, level), onPractice(def, level), style(), setStyle(style), sceneRenderer, onRemove(def) } */
  constructor(opts) {
    Object.assign(this, opts);
    this.$ = (id) => document.getElementById(id);
    this.genre = this.store.get('genre', 'All');
    this.sort = this.store.get('sort', 'difficulty');
    this.level = this.store.get('level', 'normal');
    this.selId = this.store.get('selected', null);
    this.armed = false;                              // (audio previews start after the first touch: browsers ask)
    this.preview = null;
    this.$('sort').value = this.sort;
    this.$('sort').onchange = () => { this.sort = this.$('sort').value; this.store.set('sort', this.sort); this.refresh(); };
    document.querySelectorAll('.tabs button').forEach((b) => { b.onclick = () => this.tab(b.dataset.tab); });
    const arm = () => { if (!this.armed) { this.armed = true; this.previewSoon(); } };
    window.addEventListener('pointerdown', arm); window.addEventListener('keydown', arm);
    this.refresh();
    this.loop();
  }

  get visible() { return !this.$('menu').hidden; }

  tab(name) {
    document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t.id === `tab-${name}`));
    this.tabName = name;
    if (name === 'stats') this.drawStats();
  }

  songs() {
    const all = allSongs().filter((s) => this.genre === 'All' || (s.genre || 'Other') === this.genre);
    const by = {
      difficulty: (a, b) => rate(a, this.level).value - rate(b, this.level).value,
      bpm: (a, b) => a.bpm - b.bpm,
      title: (a, b) => a.title.localeCompare(b.title),
      genre: (a, b) => (a.genre || '').localeCompare(b.genre || '') || rate(a, this.level).value - rate(b, this.level).value,
    }[this.sort];
    return all.sort(by);
  }

  genres() { return ['All', ...[...new Set(allSongs().map((s) => s.genre || 'Other'))].sort()]; }

  refresh() {
    const list = this.songs();
    if (!list.length && this.genre !== 'All') { this.genre = 'All'; return this.refresh(); }
    if (!list.some((s) => s.id === this.selId)) this.selId = list[0]?.id ?? null;
    this.list = list;
    // genres
    const chips = this.$('genres');
    chips.innerHTML = '';
    for (const g of this.genres()) {
      const b = document.createElement('button');
      b.className = 'chip' + (g === this.genre ? ' on' : '');
      b.textContent = g;
      b.onclick = () => { this.genre = g; this.store.set('genre', g); this.refresh(); };
      chips.append(b);
    }
    // the list
    const ol = this.$('songlist');
    ol.innerHTML = '';
    for (const s of list) {
      const r = rate(s, this.level), best = this.records.best(s, this.level), li = document.createElement('li');
      li.className = 'song' + (s.id === this.selId ? ' sel' : '') + (s.origin === 'user' ? ' user' : '');
      li.innerHTML = `<span class="t">${esc(s.title)}${s.after ? '<i class="classic">classic</i>' : ''}</span><span class="g">${esc(s.genre || 'Other')}</span>
        <span class="bpm">${esc(bpmText(s))}</span><span class="st">${badge(r.level, LEVELS[this.level]?.name ?? this.level)}</span>
        <span class="bs">${best ? `<b class="gr g-${best.grade}">${best.grade}</b> ${best.score.toLocaleString()}` : ''}</span>`;
      li.onclick = () => this.select(s.id);
      li.ondblclick = () => this.playSel();
      ol.append(li);
    }
    this.$('count').textContent = `${list.length} song${list.length === 1 ? '' : 's'}`;
    this.drawPreview();
    ol.querySelector('.sel')?.scrollIntoView({ block: 'nearest' });
  }

  get sel() { return this.list.find((s) => s.id === this.selId) ?? null; }

  select(id) {
    if (id === this.selId) return;
    this.selId = id; this.store.set('selected', id);
    this.refresh();
    this.previewSoon();
  }
  move(d) {
    const i = this.list.findIndex((s) => s.id === this.selId);
    const j = Math.max(0, Math.min(this.list.length - 1, i + d));
    if (this.list[j]) this.select(this.list[j].id);
  }
  stepGenre(d) {
    const gs = this.genres(), i = gs.indexOf(this.genre);
    this.genre = gs[(i + d + gs.length) % gs.length]; this.store.set('genre', this.genre);
    this.refresh(); this.previewSoon();
  }
  setLevel(id) { this.level = id; this.store.set('level', id); this.refresh(); }
  stepLevel(d) {
    const ids = Object.keys(LEVELS), i = ids.indexOf(this.level);
    this.setLevel(ids[Math.max(0, Math.min(ids.length - 1, i + d))]);
  }
  playSel() { const s = this.sel; if (s) { this.stopPreview(); this.onPlay(s, this.level); } }

  drawPreview() {
    const s = this.sel, box = this.$('preview');
    if (!s) { box.innerHTML = '<p class="dim">No songs here.</p>'; return; }
    const r = rate(s, this.level);
    const levels = Object.entries(LEVELS).map(([id, L]) => {
      const best = this.records.best(s, id);
      return `<button class="lvl${id === this.level ? ' on' : ''}" data-lvl="${id}"><b>${L.name}</b>
        <span>${best ? `${best.grade}${best.lamp ? ` ${LAMP_SHORT[best.lamp]}` : ''} · ${best.score.toLocaleString()}` : L.about}</span></button>`;
    }).join('');
    const board = this.records.board(s, this.level).slice(0, 5);
    const boardHtml = board.length ? `<ol class="board">${board.map((e) => `<li><span class="nm">${esc(e.name)}</span>
        <b class="gr g-${e.grade}">${e.grade}</b><span class="sc">${e.score.toLocaleString()}</span>
        <span class="bn">${e.bonus ? `+${Math.round(e.bonus * 100)}%` : ''}</span>
        <span class="lp">${e.lamp ? LAMP_SHORT[e.lamp] : ''}${e.fail !== 'off' ? ' ♥' : ''}</span></li>`).join('')}</ol>`
      : '<p class="dim board-none">No scores at this level yet.</p>';
    const st = this.style(), shorts = Object.entries(STYLE).map(([k, g]) => g.options[st[k]].short).join(', ');
    const styles = Object.entries(PRESETS).map(([id, p]) => `<button data-preset="${id}" class="${Object.keys(STYLE).every((k) => p[k] === st[k]) ? 'on' : ''}">${p.name}</button>`).join('');
    box.innerHTML = `<div class="pgenre">${esc(s.genre || 'Other')}${s.origin === 'user' ? ' · your level' : ''}</div>
      <h2 class="ptitle">${esc(s.title)}</h2>
      ${s.artwork ? `<img class="part" src="${esc(s.base + s.artwork)}" alt="">` : ''}
      ${s.artist || s.credit ? `<p class="pafter">${[s.artist, s.credit].filter(Boolean).map(esc).join(' · ')}</p>` : s.after ? `<p class="pafter">after ${esc(s.after)}</p>` : ''}
      <p class="pvibe">${esc(s.vibe)}</p>
      <p class="dim pstate">${esc(this.previewState === 'loading' ? 'Loading the stems…' : this.previewState === 'error' ? 'The stems did not load.' : '')}</p>
      <div class="stats"><div><b>${esc(bpmText(s))}</b><span>BPM</span></div><div><b>${esc(s.key || '')}</b><span>key</span></div>
        <div><b>${mmss(r.secs)}</b><span>length</span></div><div><b>${badge(r.level, LEVELS[this.level]?.name ?? this.level)}</b><span>difficulty · ${esc(LEVELS[this.level]?.name ?? '')}</span></div></div>
      <div class="levels">${levels}</div>
      <div class="stylebar"><div class="presets">${styles}</div><b>Score +${Math.round(st.bonus * 100)}%</b></div>
      <p class="dim stylenote">${shorts[0].toUpperCase() + shorts.slice(1)}. Each can be changed in Setup.</p>
      <h4 class="boardh">Top scores · ${esc(LEVELS[this.level]?.name ?? this.level)}</h4>${boardHtml}
      <div class="playrow"><button class="play primary" id="play-sel">Play</button><button id="practice-sel">Practice</button></div>
      <label class="bgpick">Background <select id="bg-sel"><option value="">${esc(`The song's own: ${SCENE_NAMES[themeOf(s).scene]}`)}</option>
        ${Object.entries(SCENE_NAMES).sort((a, b) => a[1].localeCompare(b[1])).map(([id, n]) => `<option value="${id}" ${this.store.get(`bg.${s.id}`, '') === id ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      ${s.origin === 'user' ? '<button class="remove-level" id="remove-sel">Remove this level</button>' : ''}
      <p class="hint">${this.armed ? 'Playing a preview' : 'Click anywhere to hear previews'} · FM-1: SELECT or K1-K4 scroll, ALGORITHM level,
        PRESETS genre, PLAY plays · keyboard: ↑ ↓, Enter</p>`;
    box.querySelectorAll('.lvl').forEach((b) => { b.onclick = () => this.setLevel(b.dataset.lvl); });
    this.$('bg-sel').onchange = () => this.store.set(`bg.${s.id}`, this.$('bg-sel').value);
    box.querySelectorAll('[data-preset]').forEach((b) => { b.onclick = () => this.setStyle(PRESETS[b.dataset.preset]); });
    this.$('practice-sel').onclick = () => this.onPractice(s, this.level);
    this.$('play-sel').onclick = () => this.playSel();
    if (this.$('remove-sel')) this.$('remove-sel').onclick = () => this.onRemove?.(s);
  }

  /** The background picked for a song here, or the one picked for every song in Setup; '' for the song's own. */
  background(s) { return this.store.get(`bg.${s.id}`, '') || this.store.get('bgall', ''); }

  // ---- the preview: audio (debounced, after the first touch) and the scene behind the menu
  previewSoon() {
    clearTimeout(this.pt);
    if (!this.armed || !this.visible) return;
    this.pt = setTimeout(() => {
      const s = this.sel;
      if (!s || !this.visible) return;
      this.preview ??= new Preview(this.getEngine(), (st) => {
        this.previewState = st;
        const el = document.querySelector('#preview .pstate');
        if (el) el.textContent = st === 'loading' ? 'Loading the stems…' : st === 'error' ? 'The stems did not load.' : '';
      });
      this.preview.play(s);
      this.drawPreview();
    }, 350);
  }
  stopPreview() { clearTimeout(this.pt); this.preview?.stop(); }

  /** The Stats tab: totals over every play, the grades and lamps, each song's best, the latest plays. */
  drawStats() {
    const t = this.records.totals(), box = this.$('statsbox');
    if (!t.plays) { box.innerHTML = '<h2>Stats</h2><p class="dim">Play a song and your stats start here.</p>'; return; }
    const hm = (s) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min` : `${Math.round(s / 60)} min`);
    const judged = Object.values(t.j).reduce((a, b) => a + b, 0) || 1;
    const jrow = Object.entries(t.j).map(([k, v]) => `<div class="jbar j-${k}"><span>${k.toUpperCase()}</span>
      <i style="width:${(100 * v / judged).toFixed(1)}%"></i><b>${v.toLocaleString()}</b></div>`).join('');
    const grades = GRADES.map((g) => `<div><b class="gr g-${g}">${g}</b><span>${t.grades[g] ?? 0}</span></div>`).join('');
    const lamps = ['mfc', 'pfc', 'fc'].map((l) => `<div><b>${LAMP_SHORT[l]}</b><span>${t.lamps[l]}</span></div>`).join('');
    const songs = allSongs().filter((s) => t.songs.has(s.id)).map((s) => {
      const cells = Object.keys(LEVELS).map((id) => { const b = this.records.best(s, id);
        return `<td>${b ? `<b class="gr g-${b.grade}">${b.grade}</b> ${b.score.toLocaleString()}${b.lamp ? ` <i>${LAMP_SHORT[b.lamp]}</i>` : ''}` : '<span class="dim">–</span>'}</td>`; }).join('');
      return `<tr><td>${esc(s.title)}</td><td>${t.songs.get(s.id).plays}</td>${cells}</tr>`;
    }).join('');
    const recent = this.records.plays().slice(-10).reverse().map((p) => `<li><span>${esc(p.title)}</span>
      <span class="dim">${esc(LEVELS[p.level]?.name ?? p.level)}</span><b class="gr g-${p.grade}">${p.grade}</b>
      <span>${p.score.toLocaleString()}</span><span class="dim">${new Date(p.at).toLocaleDateString()}</span></li>`).join('');
    box.innerHTML = `<h2>Stats</h2>
      <div class="stats big4"><div><b>${t.plays}</b><span>plays</span></div><div><b>${t.clears}</b><span>clears</span></div>
        <div><b>${hm(t.secs)}</b><span>played</span></div><div><b>${t.best}</b><span>best combo</span></div></div>
      <h2>Every judgement · ${t.notes.toLocaleString()} notes hit</h2><div class="jbars">${jrow}</div>
      <h2>Grades and full combos</h2><div class="stats grades">${grades}${lamps}</div>
      <h2>Your best, song by song</h2>
      <table class="songstats"><tr><th>Song</th><th>Plays</th>${Object.values(LEVELS).map((L) => `<th>${L.name}</th>`).join('')}</tr>${songs}</table>
      <h2>Latest plays</h2><ol class="recent">${recent}</ol>
      <p><button id="stats-clear">Clear scores and stats</button></p>`;
    this.$('stats-clear').onclick = () => {
      if (confirm('Clear every score and stat in this browser? This can\'t be undone.')) { this.records.clear(); this.drawStats(); this.refresh(); }
    };
  }
  shown() { this.refresh(); this.previewSoon(); }    // (back from a track)

  loop() {
    const r = this.sceneRenderer;
    let last = performance.now();
    const due = GFX.limiter();
    const frame = () => {
      requestAnimationFrame(frame);
      if (!this.visible) return;
      // (the menu's sky at the graphics setting's rate; barely moving while the window isn't in front)
      if (!due(performance.now(), document.hasFocus() ? GFX.now().menu : 4)) return;
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
      const c = r.c, rect = c.getBoundingClientRect();
      if (Math.abs(rect.width - (r.w ?? 0)) > 1 || Math.abs(rect.height - (r.h ?? 0)) > 1) r.resize();
      const s = this.sel, th = themeOf(s, s && this.background(s));
      const b = this.preview?.beat() ?? now / 600;
      const frac = ((b % 1) + 1) % 1, pulse = Math.exp(-frac * 5);
      const e = this.preview?.e;
      if (e) { e.analyser.getByteFrequencyData(e.spectrum); r.spec = e.spectrum; }
      r.drawSky(th, 0.75, pulse, dt, b, now);
    };
    requestAnimationFrame(frame);
  }
}
