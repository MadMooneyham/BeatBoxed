// The song menu: every song, filtered by genre and sorted by difficulty, BPM or title; the highlighted one
// previewed (its chorus playing, its scene animating behind the menu); played from the mouse, the keyboard
// (up / down, enter) or the FM-1 (SELECT or K1-K4 scroll, ALGORITHM picks the level, PRESETS the genre, PLAY plays).

import { compile, LEVELS } from './song.js';
import { allSongs } from './library.js';
import { Preview } from './preview.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);   // (levels are other people's text)
const RATING = new Map();

/** How demanding a song is, 1-5 stars, worked out from its chart (notes a second at Normal) and its tempo, so it
 *  stays honest as songs are added. Also its length. */
export function rate(def) {
  if (RATING.has(def.id)) return RATING.get(def.id);
  let r = { stars: 1, secs: 0, nps: 0 };
  try {
    const s = compile(def, { level: 'normal' }), secs = s.secs;
    const taps = s.chart.filter((n) => n.kind === 'tap').length, nps = taps / Math.max(1, secs);
    const score = nps * 2 + (def.bpm - 70) / 60;
    r = { stars: Math.max(1, Math.min(5, Math.round(score))), secs, nps };
  } catch { /* a broken level: 1 star */ }
  RATING.set(def.id, r);
  return r;
}

const stars = (n) => `<span class="on">${'★'.repeat(n)}</span><span class="off">${'★'.repeat(5 - n)}</span>`;
/** The tempo as shown: one number, or a range when sections change it (bpm: 150, or a ramp [120, 160]). */
export function bpmText(def) {
  const all = [def.bpm];
  for (const s of Object.values(def.sections ?? {})) if (s.bpm != null) all.push(...[].concat(s.bpm));
  const lo = Math.min(...all), hi = Math.max(...all);
  return lo === hi ? String(lo) : `${lo}–${hi}`;
}
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

export class Menu {
  /** opts: { store, getEngine, onPlay(def, level), sceneRenderer, onRemove(def) } */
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
  }

  songs() {
    const all = allSongs().filter((s) => this.genre === 'All' || s.genre === this.genre);
    const by = {
      difficulty: (a, b) => rate(a).stars - rate(b).stars || rate(a).nps - rate(b).nps,
      bpm: (a, b) => a.bpm - b.bpm,
      title: (a, b) => a.title.localeCompare(b.title),
      genre: (a, b) => (a.genre || '').localeCompare(b.genre || '') || rate(a).stars - rate(b).stars,
    }[this.sort];
    return all.sort(by);
  }

  genres() { return ['All', ...[...new Set(allSongs().map((s) => s.genre || 'Level'))].sort()]; }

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
      const r = rate(s), best = this.store.get(`best.${s.id}.${this.level}`, null), li = document.createElement('li');
      li.className = 'song' + (s.id === this.selId ? ' sel' : '') + (s.origin === 'user' ? ' user' : '');
      li.innerHTML = `<span class="t">${esc(s.title)}${s.after ? '<i class="classic">classic</i>' : ''}</span><span class="g">${esc(s.genre || 'Level')}</span>
        <span class="bpm">${esc(bpmText(s))}</span><span class="st" title="${r.stars} of 5">${stars(r.stars)}</span>
        <span class="bs">${best ? best.score.toLocaleString() : ''}</span>`;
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
    const r = rate(s);
    const levels = Object.entries(LEVELS).map(([id, L]) => {
      const best = this.store.get(`best.${s.id}.${id}`, null);
      return `<button class="lvl${id === this.level ? ' on' : ''}" data-lvl="${id}"><b>${L.name}</b>
        <span>${best ? `best ${best.score.toLocaleString()}` : L.about}</span></button>`;
    }).join('');
    box.innerHTML = `<div class="pgenre">${esc(s.genre || 'Level')}${s.origin === 'user' ? ' · your level' : ''}</div>
      <h2 class="ptitle">${esc(s.title)}</h2>
      ${s.after ? `<p class="pafter">after ${esc(s.after)}</p>` : ''}
      <p class="pvibe">${esc(s.vibe)}</p>
      <div class="stats"><div><b>${esc(bpmText(s))}</b><span>BPM</span></div><div><b>${esc(s.key || '')}</b><span>key</span></div>
        <div><b>${mmss(r.secs)}</b><span>length</span></div><div><b class="stars">${stars(r.stars)}</b><span>difficulty</span></div></div>
      <div class="levels">${levels}</div>
      <button class="play primary" id="play-sel">Play</button>
      ${s.origin === 'user' ? '<button class="remove-level" id="remove-sel">Remove this level</button>' : ''}
      <p class="hint">${this.armed ? 'Playing a preview' : 'Click anywhere to hear previews'} · FM-1: SELECT or K1-K4 scroll, ALGORITHM level,
        PRESETS genre, PLAY plays · keyboard: ↑ ↓, Enter</p>`;
    box.querySelectorAll('.lvl').forEach((b) => { b.onclick = () => this.setLevel(b.dataset.lvl); });
    this.$('play-sel').onclick = () => this.playSel();
    if (this.$('remove-sel')) this.$('remove-sel').onclick = () => this.onRemove?.(s);
  }

  // ---- the preview: audio (debounced, after the first touch) and the scene behind the menu
  previewSoon() {
    clearTimeout(this.pt);
    if (!this.armed || !this.visible) return;
    this.pt = setTimeout(() => {
      const s = this.sel;
      if (!s || !this.visible) return;
      this.preview ??= new Preview(this.getEngine());
      this.preview.play(s);
      this.drawPreview();
    }, 350);
  }
  stopPreview() { clearTimeout(this.pt); this.preview?.stop(); }
  shown() { this.refresh(); this.previewSoon(); }    // (back from a track)

  loop() {
    const r = this.sceneRenderer;
    let last = performance.now();
    const frame = () => {
      requestAnimationFrame(frame);
      if (!this.visible) return;
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
      const c = r.c, rect = c.getBoundingClientRect();
      if (Math.abs(rect.width - (r.w ?? 0)) > 1 || Math.abs(rect.height - (r.h ?? 0)) > 1) r.resize();
      const s = this.sel, th = s?.theme ?? { hues: [260, 190], corona: 280 };
      const b = this.preview?.beat() ?? now / 600;
      const frac = ((b % 1) + 1) % 1, pulse = Math.exp(-frac * 5);
      const e = this.preview?.e;
      if (e) { e.analyser.getByteFrequencyData(e.spectrum); r.spec = e.spectrum; }
      r.drawSky(th, 0.75, pulse, dt, b, now);
    };
    requestAnimationFrame(frame);
  }
}
