// The FM-1 as the menu's only hands (the ?v2 mock-up of the new menu, 2026-12-16). One meaning per control, on
// every screen:
//   SELECT       moves the highlight (any knob K1-K4 too)    ALGORITHM   changes it (on the song list: the level)
//   PLAY         confirms, plays                              HOME        back one step
//   OCT- / OCT+  the tabs                                     PRESETS     the playing style (on the song list)
// The guide along the bottom is the FM-1's own panel in your finish: the controls that do something here are lit and
// say what they do; a knob turns when you turn it, a button dips when you press it.

import { FM1_COLORS } from './fm1-colors.js';
import { PRESETS, STYLE } from './song.js';

const TABS = ['play', 'fm1', 'stats', 'setup'];
const KNOBS = ['K1', 'K2', 'K3', 'K4', 'SELECT', 'ALGORITHM', 'PRESETS'];
const FOCUSABLE = 'select, input[type=range], input[type=checkbox], button, summary';

// what each control does, screen by screen ('' = nothing here, drawn unlit)
const ACTS = {
  play:    { SELECT: 'Song', ALGORITHM: 'Level', PRESETS: 'Style', OCT: 'Tabs', HOME: '', PLAY: 'Play' },
  tab:     { SELECT: 'Move', ALGORITHM: 'Change', PRESETS: '', OCT: 'Tabs', HOME: 'Songs', PLAY: 'Press' },
  stats:   { SELECT: 'Scroll', ALGORITHM: '', PRESETS: '', OCT: 'Tabs', HOME: 'Songs', PLAY: '' },
  results: { SELECT: '', ALGORITHM: '', PRESETS: '', OCT: '', HOME: 'Songs', PLAY: 'Again' },
  overlay: { SELECT: '', ALGORITHM: '', PRESETS: '', OCT: '', HOME: 'Close', PLAY: 'OK' },
  paused:  { SELECT: '', ALGORITHM: '', PRESETS: '', OCT: '', HOME: 'Leave', PLAY: 'Carry on' },
};

export class Nav {
  /** menu: the Menu; store: the page's store; context(): 'play' | 'tab' | 'stats' | 'results' | 'overlay' | 'song' */
  constructor(menu, store, context) {
    Object.assign(this, { menu, store, context });
    this.idx = {};            // the highlighted item, tab by tab
    this.angle = {};          // each drawn knob's turn
    this.el = document.getElementById('guide');
    this.build();
    setInterval(() => this.update(), 200);
    window.addEventListener('resize', () => this.centre());
    setTimeout(() => this.centre(), 300);
  }
  /** The highlighted song in the middle of the wheel (after the window or the list changes size). */
  centre() {
    document.querySelector('#songlist .sel')?.scrollIntoView({ block: 'center' });
  }

  get tab() { return this.menu.tabName ?? 'play'; }

  // ---- the hands. Returns true when the event was the menu's.
  handle(ev) {
    const ctx = this.context();
    this.flash(ev);
    if (ctx === 'song' || ctx === 'results') return false;           // (the page's own handling)
    if (ctx === 'overlay') {
      if (ev.kind !== 'button' || !ev.down) return true;
      const card = document.getElementById('overlay-card');
      if (ev.name === 'PLAY') { (card.querySelector('#pgo, .primary, button') ?? null)?.click(); return true; }
      if (ev.name === 'HOME') return false;                          // (the page closes it, or answers no)
      return true;
    }
    if (ev.kind === 'button' && ev.down) {
      if (ev.name === 'OCT-' || ev.name === 'OCT+') { this.stepTab(ev.name === 'OCT+' ? 1 : -1); return true; }
      if (ctx === 'play') return false;                              // PLAY plays, as before
      if (ev.name === 'PLAY') { this.press(); return true; }
      if (ev.name === 'HOME') { this.menu.tab('play'); this.mark(); return true; }
      return true;
    }
    if (ev.kind === 'turn') {
      const knob = KNOBS[ev.knob ?? 4];
      if (ctx === 'play') {
        if (knob === 'PRESETS') { this.stepStyle(ev.dir); return true; }
        return false;                                                // SELECT / K1-K4 scroll, ALGORITHM levels
      }
      if (ctx === 'stats') { document.getElementById('tab-stats').scrollBy({ top: ev.dir * 140, behavior: 'smooth' }); return true; }
      if (knob === 'ALGORITHM') this.change(ev.dir);
      else if (knob !== 'PRESETS') this.move(ev.dir);
      return true;
    }
    return false;
  }

  stepTab(d) {
    const i = TABS.indexOf(this.tab);
    this.menu.tab(TABS[(i + d + TABS.length) % TABS.length]);
    this.mark();
  }

  stepStyle(d) {
    const ids = Object.keys(PRESETS), st = this.menu.style();
    let i = ids.findIndex((id) => Object.keys(STYLE).every((k) => PRESETS[id][k] === st[k]));
    i = i < 0 ? 1 : Math.max(0, Math.min(ids.length - 1, i + d));
    this.menu.setStyle(PRESETS[ids[i]]);
  }

  // ---- the highlight on the other tabs
  items() {
    const root = document.getElementById(`tab-${this.tab}`);
    return [...root.querySelectorAll(FOCUSABLE)].filter((el) => !el.disabled && el.offsetParent !== null);
  }
  cur() {
    const it = this.items(), i = Math.max(0, Math.min(it.length - 1, this.idx[this.tab] ?? 0));
    return { it, i, el: it[i] };
  }
  mark() {
    document.querySelectorAll('.navfocus').forEach((e) => e.classList.remove('navfocus'));
    if (this.tab === 'play' || this.tab === 'stats') return;
    const { el } = this.cur();
    if (!el) return;
    const box = el.tagName === 'BUTTON' || el.tagName === 'SUMMARY' ? el : el.closest('label') ?? el;
    box.classList.add('navfocus');
    box.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  move(d) {
    const { it, i } = this.cur();
    this.idx[this.tab] = Math.max(0, Math.min(it.length - 1, i + d));
    this.mark();
  }
  /** ALGORITHM: the highlighted setting's value; in a row of buttons (the finishes, the styles), the next one. */
  change(d) {
    const { el, it, i } = this.cur();
    if (!el) return;
    if (el.tagName === 'SELECT') {
      el.selectedIndex = Math.max(0, Math.min(el.options.length - 1, el.selectedIndex + d));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    } else if (el.type === 'range') {
      d > 0 ? el.stepUp() : el.stepDown();
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    } else if (el.type === 'checkbox') {
      if (el.checked !== d > 0) el.click();
    } else if (el.tagName === 'BUTTON') {
      const group = [...el.parentElement.children].filter((b) => b.tagName === 'BUTTON');
      if (group.length < 2) return;
      const j = Math.max(0, Math.min(group.length - 1, group.indexOf(el) + d));
      this.idx[this.tab] = i + (j - group.indexOf(el));
      group[j].click();
      void it;
    }
    setTimeout(() => this.mark(), 0);      // (some rows redraw themselves)
  }
  /** PLAY: press the highlighted button, open the highlighted section, tick the box, step a list along. */
  press() {
    const { el } = this.cur();
    if (!el) return;
    if (el.tagName === 'SELECT' || el.type === 'range') this.change(1);
    else el.click();
    setTimeout(() => this.mark(), 0);
  }

  // ---- the guide: the FM-1's panel along the bottom
  build() {
    const knob = (id) => `<div class="gc" data-c="${id}"><i class="gknob"></i><span class="nm">${id}</span><b class="act"></b></div>`;
    const btn = (id, label = id) => `<div class="gc" data-c="${id}"><i class="gbtn">${label}</i><b class="act"></b></div>`;
    this.el.innerHTML = `${knob('SELECT')}${knob('ALGORITHM')}${knob('PRESETS')}<span class="gsep"></span>
      <div class="gc" data-c="OCT"><span class="gpair"><i class="gbtn">OCT−</i><i class="gbtn">OCT+</i></span><b class="act"></b></div>
      ${btn('HOME')}${btn('PLAY')}`;
    setTimeout(() => this.update(true), 0);     // (after the page's own start-up: context() reads its state)
  }
  update(force) {
    const ctx = this.context(), fin = this.store.get('fm1color', 'black');
    if (!force && ctx === this.lastCtx && fin === this.lastFin) return;
    this.lastCtx = ctx; this.lastFin = fin;
    const c = FM1_COLORS[fin] ?? FM1_COLORS.black;
    for (const [k, v] of Object.entries({ body: c.body, btn: c.btn, btnLabel: c.btnLabel, label: c.label, knob: c.knob, tray: c.btnTray })) {
      this.el.style.setProperty(`--g-${k}`, v);
    }
    this.el.classList.toggle('hide', ctx === 'song' || ctx === 'paused');   // (in a song the drawn FM-1 is there already)
    const acts = ACTS[ctx] ?? {};
    this.el.querySelectorAll('.gc').forEach((g) => {
      const a = acts[g.dataset.c] ?? '';
      g.classList.toggle('on', !!a);
      g.querySelector('.act').textContent = a || '·';
    });
    if (ctx !== 'song') this.mark();
  }
  /** A control was used: its drawn twin turns or dips. */
  flash(ev) {
    let id = null;
    if (ev.kind === 'turn') {
      id = KNOBS[ev.knob ?? 4];
      if (id.startsWith('K')) id = 'SELECT';
      this.angle[id] = (this.angle[id] ?? 0) + ev.dir * 24;
      const k = this.el.querySelector(`[data-c="${id}"] .gknob`);
      if (k) k.style.transform = `rotate(${this.angle[id]}deg)`;
    } else if (ev.kind === 'button' && ev.down) id = ev.name.startsWith('OCT') ? 'OCT' : ev.name;
    const g = id && this.el.querySelector(`[data-c="${id}"]`);
    if (!g) return;
    g.classList.add('hit');
    clearTimeout(g._t); g._t = setTimeout(() => g.classList.remove('hit'), 160);
  }
}
