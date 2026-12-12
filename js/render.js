// The picture: an eclipse on the horizon, a highway pouring out of it, and the whole FM-1 at the bottom with
// the highway landing on its real keys. The FM-1 is drawn after the product photos, in the finish the player
// picks (fm1-colors.js): a rounded slab, a recessed keybed of silicone keys with light stripes, the screen in
// its thick bezel, small knurled knobs, the recessed button tray.
//
// It is distorted so the lanes stay clear: the top panel is split into two wings that lean along the highway's
// edges (MASTER, SELECT, PRESETS, ALGORITHM, OCT and the screen on the left; KNOB1-4 and the twelve buttons on
// the right), so every key and control sits on its own side, as on the instrument.
//
// Colour and flash are the point (DESIGN.md): fullness drives the corona, the beams, the clouds, the stars and
// the lights; the eclipse's rays follow the music's own spectrum.

import { BLACK_AFTER, BLACK_GROUP } from './song.js';
import { FM1_COLORS } from './fm1-colors.js';
import { shade, isLight, hexA, hslToHex } from './color.js';
import { SCENES, themeOf } from './scenes.js';

// Graphics (Setup): how sharp and how often the canvases are drawn. Everything is canvas 2D, which the browser
// draws on its GPU; at a high refresh rate and 2x resolution that kept a GPU busy even on the menu (David,
// 2026-12-10: audio artifacts, one GPU under heavy load at idle). Judging uses the key's own timestamp, so a
// lower frame rate changes only how smooth it looks, never the timing.
//   dpr:  the most pixels per CSS pixel;  game / menu: frames a second while playing / on the menu
export const GFX = {
  levels: { high: { dpr: 2, game: 0, menu: 60 }, balanced: { dpr: 1.25, game: 60, menu: 30 }, low: { dpr: 1, game: 60, menu: 15 } },
  level: 'balanced',
  now() { return this.levels[this.level] ?? this.levels.balanced; },
  /** A frame limiter: call each animation frame; true when it's time to draw (fps 0: every frame). */
  limiter() {
    let last = -1e9;
    return (now, fps) => { if (!fps || now - last >= 1000 / fps - 2) { last = now; return true; } return false; };
  },
};

// The levels where each turn names its knob (K1-K4 in its colour): Hard (either way) and Expert (the right way).
const PER_KNOB = new Set(['knob', 'named']);

const ZONE = ['#2ee6ff', '#6bff5e', '#ffd23f', '#ff4fb0'];     // white keys 1-4, 5-8, 9-12, 13-16
// White-key notes are light and coloured (their group's colour); black-key notes are dark, like the keys: ink
// with a white rim and white light. Light against dark tells the two rows apart at a glance, whatever the colours.
const BLACK = '#f2eeff', INK = '#120e1c', KNOB_C = '#ff9a2e', GOLD = '#fff3a0';
const J_COLOR = { marvelous: '#ffffff', perfect: '#fff3a0', great: '#7ff0ff', good: '#c7a6ff', miss: '#ff5d7a', ok: '#ffd27a', ng: '#8a8299' };
const J_WORD = { marvelous: 'MARVELOUS', perfect: 'PERFECT', great: 'GREAT', good: 'GOOD', miss: 'MISS', ok: 'OK!', ng: 'NG' };
const TOP = (j) => j === 'marvelous' || j === 'perfect';
const LAMP_WORD = { mfc: 'MARVELOUS FULL COMBO', pfc: 'PERFECT FULL COMBO', fc: 'FULL COMBO' };
const BTN_NAMES = ['FX', 'SEL', 'ENV', 'LFO', 'EDIT', 'GLO', 'HOME', 'SAVE', 'ARP', 'SEQ', 'PLAY', 'REC'];
const BLACK_LABELS = ['OP1', 'OP2', 'OP3', 'OP4', 'OP5', 'OP6', 'PIT', 'GLO', 'MONO', 'POLY', ''];   // as printed
const NO_BLACK_AFTER = [3, 6, 10, 13];   // the gaps in the black row: the FM-1 marks them with a dot
const WHITE_KEYS = 'QWERTYUIASDFGHJK';
const BLACK_KEYS = '1234567890-';

export class Renderer {
  constructor(canvas) {
    this.c = canvas; this.g = canvas.getContext('2d');
    this.lookSec = 1.8;
    // The player's settings (Setup, "Notes"): when a note's key lights (a share of the highway's length: 1 = as
    // the note appears), how big the notes are, their light trails, how strong the effects are (1 full, 0.4 calm).
    this.lightLead = 0.9; this.noteScale = 1; this.trails = true; this.fx = 1;
    this.sprites = new Map();
    this.particles = [];
    this.banners = [];
    this.seenFlash = 0;
    this.scene = null; this.sceneName = '';
    this.last = performance.now();
    this.setColor('black');
  }

  setColor(id) { this.pal = FM1_COLORS[id] ?? FM1_COLORS.black; }

  resize() {
    const force = +new URLSearchParams(location.search).get('dpr');   // (?dpr=1: for screenshots)
    const dpr = force || Math.min(GFX.now().dpr, window.devicePixelRatio || 1), r = this.c.getBoundingClientRect();
    this.c.width = Math.round(r.width * dpr); this.c.height = Math.round(r.height * dpr);
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = (this.w = r.width), H = (this.h = r.height);

    // The keybed: 16 white keys in front, 11 behind (the last one tall), as on the FM-1.
    const kbW = Math.min(W * 0.92, H * 1.85), kbX = (W - kbW) / 2;
    const trayTop = H * 0.785, trayH = H * 0.19, m = kbW * 0.014, pitch = (kbW - 2 * m) / 16;
    this.k = {
      kbW, kbX, trayTop, trayH, m, pitch, kw: Math.min(pitch * 0.74, trayH * 0.24),
      by: trayTop + trayH * 0.07, bh: trayH * 0.27,
      wy: trayTop + trayH * 0.44, wh: trayH * 0.48,
    };
    const k = this.k;
    k.byc = k.by + k.bh / 2; k.wyc = k.wy + k.wh / 2;
    this.vx = W / 2; this.vy = H * 0.1;
    this.wingTop = H * 0.4;
    this.joinY = trayTop - trayH * 0.07;          // where the highway meets the FM-1's body
  }

  wx(i) { return this.k.kbX + this.k.m + i * this.k.pitch + this.k.pitch / 2; }   // a white key's centre
  bx(k) { return this.k.kbX + this.k.m + (BLACK_AFTER[k] + 1) * this.k.pitch; }  // a black key's centre
  zx(z) { return this.k.kbX + this.k.m + (z * 4 + 2) * this.k.pitch; }           // a zone's centre

  /** Perspective: a point on the floor at column xb (its x at the key row hy), z seconds ahead. */
  P(xb, hy, z) {
    const f = 1 / (1 + Math.max(-0.08, z) * (9 / this.lookSec));
    return { x: this.vx + (xb - this.vx) * f, y: this.vy + (hy - this.vy) * f, f };
  }
  /** The highway's edge x at screen height y. */
  edgeX(y, side) {
    const f = (y - this.vy) / (this.k.wyc - this.vy), xb = side < 0 ? this.k.kbX : this.k.kbX + this.k.kbW;
    return this.vx + (xb - this.vx) * f;
  }

  sprite(color) {
    // keyed by the colour rounded to 16 steps a channel, so animated hues don't grow the cache without end
    const hex = color.startsWith('#') ? color : hslToHex(color);
    color = '#' + [1, 3, 5].map((i) => ((parseInt(hex.substr(i, 2), 16) >> 4) * 17).toString(16).padStart(2, '0')).join('');
    if (!this.sprites.has(color)) {
      if (this.sprites.size > 400) this.sprites.clear();
      const s = document.createElement('canvas'); s.width = s.height = 64;
      const g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, color); gr.addColorStop(0.35, hexA(color, 0.45)); gr.addColorStop(1, hexA(color, 0));
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      this.sprites.set(color, s);
    }
    return this.sprites.get(color);
  }
  glow(x, y, r, color, a = 1) {
    const g = this.g;
    g.globalAlpha = Math.max(0, Math.min(1, a));
    g.drawImage(this.sprite(color), x - r, y - r, r * 2, r * 2);
    g.globalAlpha = 1;
  }
  add(fn) { this.g.globalCompositeOperation = 'lighter'; fn(); this.g.globalCompositeOperation = 'source-over'; }

  // ------------------------------------------------------------------------------------------ frame ---
  draw(game, perfNow) {
    const { g } = this, song = game.song, spb = song.spb;
    const dt = Math.max(0, Math.min(0.1, (perfNow - this.last) / 1000)); this.last = perfNow;   // (never backwards)
    const b = game.beatAt(perfNow), f = game.fullness;
    if (this.song !== song) this.barStarts = new Set(song.bars.map((x) => x.startBeat));   // (bars can be 5 beats: Mars)
    if (this.song !== song) {                         // (chords: each note's partner on the same beat)
      this.partner = new Map();
      song.chart.forEach((n, i) => { const p = song.chart[i - 1]; if (p && n.kind === 'tap' && p.kind === 'tap' && Math.abs(p.beat - n.beat) < 1e-4) { this.partner.set(n, p); this.partner.set(p, n); } });
    }
    this.song = song; this.sNow = song.secAt(b);      // (zOf: how far ahead a beat is, in seconds, through the tempo map)
    const pulse = b >= 0 ? Math.exp(-(b - Math.floor(b)) * 5) : 0;
    const th = themeOf(song.def, this.pick?.(song.def));   // (pick: the background the player chose for it, if any)
    // heat (Game.heat, the combo's tiers) turns everything up: the scene, the edges, the sparks, a glow round the
    // screen; 'fever' (all-out colour) comes with a full meter or a long run
    const heat = (game.heat ?? 0) * this.fx, fever = f >= 0.86 || heat >= 0.8;
    this.heat = heat;
    this.zones = song.match === 'zones';
    this.groups = song.black === 'group';   // (a black note is a bar over its group of black keys)
    this.anyBlack = song.black === 'bar';   // (or over the whole row; else a gem on its own key)
    this.blackLanes = song.black === 'group' || song.black === 'exact';
    this.knobMode = game.knobMode;
    const an = game.e.analyser;
    if (an) { an.getByteFrequencyData(game.e.spectrum); this.spec = game.e.spectrum; }

    const ms = game.milestone, msAge = ms ? perfNow - ms.at : 1e9;
    const failAge = game.failed ? perfNow - game.failAt : 1e9;
    const shake = (msAge < 260 ? (1 - msAge / 260) * 7 * this.fx : 0) + (failAge < 500 ? (1 - failAge / 500) * 18 : 0);
    g.save();
    if (shake) g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    this.drawSky(th, Math.min(1, f + heat * 0.4), Math.min(1, pulse * (1 + heat)), dt * (1 + heat), b, perfNow);
    this.drawHighway(game, b, spb, f, pulse, fever, th, perfNow);
    this.drawBody(th, f, pulse);
    this.drawKeys(game, b, perfNow);
    this.drawWings(game, b, f, pulse, fever, th, perfNow);
    // the sparks, rings and beams go under the notes: however bright the bloom, the next notes stay readable
    this.spawnFromFlashes(game);
    this.drawParticles(dt);
    this.drawNotes(game, b, spb, perfNow);
    this.drawJudgements(game, perfNow);
    this.drawBanners(game, th, perfNow);
    this.drawHud(game, b, pulse, th);
    g.restore();

    this.drawHeat(game, th, pulse, perfNow);
    if (msAge < 1400) this.drawMilestone(ms, msAge, th, perfNow);
    if (game.failed) this.drawFail(game, perfNow);
    else if (game.finishing) this.drawFinish(game, th, perfNow, dt);
  }

  // --------------------------------------------------------------------------------- the sky ---
  /** Everything behind the highway: the song's scene (scenes.js). */
  drawSky(th, f, pulse, dt, b, now) {
    const name = SCENES[th.scene] ? th.scene : 'eclipse';
    if (name !== this.sceneName) { this.scene = new SCENES[name](this); this.sceneName = name; }
    this.scene.draw({ th, f, pulse, dt, now, spec: this.spec });
    void b;
  }

  // ----------------------------------------------------------------------------- the highway ---
  strip(x0, x1, hy, z0, z1) {
    const a = this.P(x0, hy, z0), b2 = this.P(x1, hy, z0), c = this.P(x1, hy, z1), d = this.P(x0, hy, z1);
    const g = this.g;
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b2.x, b2.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath();
  }

  drawHighway(game, b, spb, f, pulse, fever, th, now) {
    const { g, k } = this, look = this.lookSec, L = k.kbX, R = k.kbX + k.kbW;
    const near = (this.joinY - this.vy) / (k.wyc - this.vy);
    const zNear = (1 / near - 1) * look / 9;
    this.zNear = zNear;
    this.strip(L, R, k.wyc, zNear, look * 1.05);
    const fl = g.createLinearGradient(0, this.vy, 0, this.joinY);
    fl.addColorStop(0, `hsla(${th.hues[0]}, 70%, 12%, ${this.scene?.veil ?? 0.3})`);   // (veil: a bright scene asks for more, so far notes read)
    fl.addColorStop(1, `hsla(${th.hues[1]}, 70%, ${9 + 6 * f}%, 0.9)`);
    g.fillStyle = fl; g.fill();

    this.add(() => {
      if (this.zones) {                          // four coloured zones over the white keys
        for (let z = 0; z < 4; z++) {
          const x0 = k.kbX + k.m + z * 4 * k.pitch, x1 = x0 + 4 * k.pitch;
          const since = now - Math.max(...game.keyHits.white.slice(z * 4, z * 4 + 4));
          this.strip(x0 + 3, x1 - 3, k.wyc, zNear, look * 1.05);
          const zg = g.createLinearGradient(0, this.vy, 0, this.joinY);
          const a = 0.16 + 0.12 * f + pulse * 0.08 + (since < 180 ? 0.35 * (1 - since / 180) : 0);
          zg.addColorStop(0, hexA(ZONE[z], a * 0.25)); zg.addColorStop(1, hexA(ZONE[z], a));
          g.fillStyle = zg; g.fill();
        }
        for (let z = 1; z < 4; z++) {            // neon separators between the zones
          const x = k.kbX + k.m + z * 4 * k.pitch, p0 = this.P(x, k.wyc, look * 1.05), p1 = this.P(x, k.wyc, zNear);
          const sg = g.createLinearGradient(0, p0.y, 0, p1.y);
          sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(1, `rgba(255,255,255,${0.35 + 0.3 * pulse})`);
          g.strokeStyle = sg; g.lineWidth = 2;
          g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke();
        }
      } else {                                   // exact keys: a guide per white key
        for (let i = 0; i < 16; i++) {
          const since = now - game.keyHits.white[i];
          this.strip(this.wx(i) - k.pitch * 0.42, this.wx(i) + k.pitch * 0.42, k.wyc, zNear, look * 1.05);
          g.fillStyle = hexA(ZONE[i >> 2], 0.05 + 0.03 * f + (since < 180 ? 0.3 * (1 - since / 180) : 0));
          g.fill();
        }
      }
      if (this.blackLanes) {                     // the black keys' own lanes: dark slots with fine white edges, landing on the back row
        g.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 11; i++) {
          const x0 = this.bx(i) - k.pitch * 0.3, x1 = this.bx(i) + k.pitch * 0.3;
          this.strip(x0, x1, k.byc, zNear, look * 1.05);
          const sg = g.createLinearGradient(0, this.vy, 0, this.joinY);
          sg.addColorStop(0, 'rgba(6,4,12,0.15)'); sg.addColorStop(1, 'rgba(6,4,12,0.72)');
          g.fillStyle = sg; g.fill();
          // (by group: each slot edged in its group's colour, so the four black groups read down the highway)
          g.strokeStyle = this.groups ? hexA(ZONE[BLACK_GROUP[i]], 0.45) : 'rgba(255,255,255,0.22)'; g.lineWidth = this.groups ? 1.5 : 1; g.stroke();
        }
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 11; i++) {
          const since = now - game.keyHits.black[i];
          if (since > 180) continue;
          this.strip(this.bx(i) - k.pitch * 0.3, this.bx(i) + k.pitch * 0.3, k.byc, zNear, look * 1.05);
          g.fillStyle = hexA(BLACK, 0.35 * (1 - since / 180)); g.fill();
        }
      }
      // beat lines rushing in, in the track's colour; bar lines brighter
      for (let beat = Math.ceil(b); ; beat++) {
        const z = this.zOf(beat);
        if (z > look * 1.05) break;
        if (z < zNear) continue;
        const p0 = this.P(L, k.wyc, z), p1 = this.P(R, k.wyc, z), bar = this.barStarts.has(beat);
        g.strokeStyle = bar ? `hsla(${th.corona}, 100%, 75%, ${0.45 * p0.f + 0.05})` : `hsla(${th.hues[1]}, 100%, 70%, ${0.16 * p0.f})`;
        g.lineWidth = bar ? 2.5 * p0.f + 0.5 : 1;
        g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke();
      }
      // neon edges (rainbow when the music is full)
      for (const side of [-1, 1]) {
        const xb = side < 0 ? L : R, p0 = this.P(xb, k.wyc, look * 1.05), p1 = this.P(xb, k.wyc, zNear);
        const col = fever ? `hsl(${(now / 6 + (side > 0 ? 180 : 0)) % 360}, 100%, 65%)` : side < 0 ? ZONE[0] : ZONE[3];
        g.strokeStyle = col;
        for (const [lw, al] of [[(3 + pulse * 3 * f) * (1 + this.heat), 0.85], [12 * (1 + this.heat), 0.15 + 0.2 * f + 0.3 * this.heat]]) {
          g.lineWidth = lw; g.globalAlpha = al;
          g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke();
        }
        g.globalAlpha = 1;
      }
    });
  }

  // ---------------------------------------------------------------------------- the FM-1 body ---
  /** The whole body as one shape: the keybed's slab with the two wings rising along the highway. */
  bodyPath() {
    const { g, k, h: H } = this, r = 26, r2 = 10;
    const x0 = k.kbX - k.m * 2.2, x1 = k.kbX + k.kbW + k.m * 2.2, y0 = this.wingTop, y1 = H * 0.992, yj = this.joinY;
    const gap = 12;
    const iL0 = this.edgeX(y0, -1) - gap, iL1 = this.edgeX(yj, -1) - gap;
    const iR0 = this.edgeX(y0, 1) + gap, iR1 = this.edgeX(yj, 1) + gap;
    g.beginPath();
    g.moveTo(x0, y0 + r); g.arcTo(x0, y0, x0 + r, y0, r);
    g.lineTo(iL0 - r2, y0); g.arcTo(iL0, y0, iL1, yj, r2);
    g.lineTo(iL1, yj); g.lineTo(iR1, yj); g.lineTo(iR0, y0);
    g.arcTo(iR0, y0, iR0 + r2, y0, r2);
    g.lineTo(x1 - r, y0); g.arcTo(x1, y0, x1, y0 + r, r);
    g.lineTo(x1, y1 - r); g.arcTo(x1, y1, x1 - r, y1, r);
    g.lineTo(x0 + r, y1); g.arcTo(x0, y1, x0, y1 - r, r);
    g.closePath();
  }

  drawBody(th, f, pulse) {
    const { g, k, h: H } = this, pal = this.pal;
    // a drop shadow, then the slab with a soft top-lit gradient
    g.save(); g.translate(0, 8); this.bodyPath(); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fill(); g.restore();
    this.bodyPath();
    const gr = g.createLinearGradient(0, this.wingTop, 0, H);
    gr.addColorStop(0, shade(pal.body, 0.1)); gr.addColorStop(0.5, pal.body); gr.addColorStop(1, shade(pal.body, -0.12));
    g.fillStyle = gr; g.fill();
    g.strokeStyle = shade(pal.body, isLight(pal.body) ? -0.15 : 0.18); g.lineWidth = 2; g.stroke();
    // a rim light in the track's colour, brighter as the music fills
    this.add(() => {
      g.strokeStyle = `hsl(${th.hues[1]}, 100%, ${55 + 15 * pulse}%)`; g.globalAlpha = 0.2 + 0.55 * f; g.lineWidth = 2.5;
      this.bodyPath(); g.stroke(); g.globalAlpha = 1;
    });
    // the recessed keybed
    const tx = k.kbX, ty = k.trayTop, tw = k.kbW, thh = k.trayH * 0.98;
    roundRect(g, tx, ty, tw, thh, 18);
    g.fillStyle = pal.keybed; g.fill();
    const inner = g.createLinearGradient(0, ty, 0, ty + thh);
    inner.addColorStop(0, 'rgba(0,0,0,0.35)'); inner.addColorStop(0.12, 'rgba(0,0,0,0)');
    inner.addColorStop(0.9, 'rgba(255,255,255,0)'); inner.addColorStop(1, 'rgba(255,255,255,0.08)');
    g.fillStyle = inner; g.fill();
    g.strokeStyle = shade(pal.keybed, -0.35); g.lineWidth = 2; g.stroke();
  }

  zOf(beat) { return this.song.secAt(beat) - this.sNow; }

  /** How far ahead (in beats) a note's key lights: the setting's share of the highway, at least a beat. */
  leadBeats(spb) { return Math.max(1, (this.lightLead * this.lookSec) / spb); }

  /** Where the upcoming notes will land, lit before they get there. */
  upcoming(game, b) {
    // (knobs: how strongly each of K1-K4 glows for a turn coming; any knob will do unless the turns name theirs)
    const lit = { white: new Array(16).fill(0), black: new Array(11).fill(0), knobs: [0, 0, 0, 0] };
    const lead = this.leadBeats(game.song.spbAt(b));
    for (const n of game.song.chart) {
      if (n.beat > b + lead) break;
      if (n.judged) continue;
      const a = Math.max(0, Math.min(1, 1 - (n.beat - b) / lead));
      if (n.kind === 'turn') {
        if (b < n.end) for (let k = 0; k < 4; k++) if (!PER_KNOB.has(game.knobMode) || k === n.knob) lit.knobs[k] = Math.max(lit.knobs[k], b >= n.beat ? 1 : a);
        continue;
      }
      if (n.row === 'black') {
        if (this.anyBlack) for (let i = 0; i < 11; i++) lit.black[i] = Math.max(lit.black[i], a * 0.6);
        else if (this.groups) for (let i = 0; i < 11; i++) { if (BLACK_GROUP[i] === n.group) lit.black[i] = Math.max(lit.black[i], a * 0.8); }
        else lit.black[n.key] = Math.max(lit.black[n.key], a);
      } else if (this.zones) for (let i = n.zone * 4; i < n.zone * 4 + 4; i++) lit.white[i] = Math.max(lit.white[i], a);
      else lit.white[n.key] = Math.max(lit.white[n.key], a);
    }
    return lit;
  }

  /** A silicone key: a pill with a light stripe. The stripe is the key's light: it glows for the next note. */
  key(x, y, w, h, color, litA, hitAge, label) {
    const g = this.g, pal = this.pal, down = hitAge < 110, yy = y + (down ? 2 : 0);
    roundRect(g, x - w / 2, y + 3, w, h, w / 2); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fill();   // its shadow
    roundRect(g, x - w / 2, yy, w, h, w / 2);
    const kg = g.createLinearGradient(0, yy, 0, yy + h);
    kg.addColorStop(0, shade(pal.key, 0.14)); kg.addColorStop(0.5, pal.key); kg.addColorStop(1, shade(pal.key, -0.12));
    g.fillStyle = kg; g.fill();
    if (hitAge < 300) { g.fillStyle = hexA(color, 0.75 * (1 - hitAge / 300)); g.fill(); }
    // the stripe
    const sw = Math.max(3, w * 0.16), sh = h * 0.62;
    roundRect(g, x - sw / 2, yy + (h - sh) / 2, sw, sh, sw / 2);
    g.fillStyle = litA > 0 || hitAge < 300 ? (hitAge < 300 ? '#ffffff' : color) : pal.stripe;
    g.globalAlpha = litA > 0 && hitAge >= 300 ? 0.55 + 0.45 * litA : 0.92;
    g.fill(); g.globalAlpha = 1;
    if (litA > 0.05 || hitAge < 350) {
      this.add(() => {
        if (litA > 0.05) this.glow(x, yy + h / 2, w * (0.7 + 0.8 * litA), color, 0.25 + 0.75 * litA);
        if (hitAge < 350) this.glow(x, yy + h / 2, w * 1.8, color, 1 - hitAge / 350);
      });
    }
    if (label && w > 22) {
      g.fillStyle = isLight(pal.key) ? 'rgba(20,20,30,0.6)' : 'rgba(255,255,255,0.55)';
      g.font = `700 ${Math.round(w * 0.3)}px system-ui`; g.textAlign = 'center';
      g.fillText(label, x, yy + h - w * 0.2);
    }
  }

  drawKeys(game, b, now) {
    const { g, k } = this, lit = (this.lit = this.upcoming(game, b)), pal = this.pal;
    const labels = game.lastSrc === 'key';
    for (let i = 0; i < 11; i++) {
      const tall = i === 10, h = tall ? k.bh * 1.35 : k.bh;
      this.key(this.bx(i), k.by, k.kw, h, BLACK, lit.black[i], now - game.keyHits.black[i], labels ? BLACK_KEYS[i] : '');
      if (BLACK_LABELS[i] && k.trayH > 80) {
        g.fillStyle = isLight(pal.keybed) ? 'rgba(20,20,30,0.7)' : 'rgba(255,255,255,0.65)';
        g.font = `700 ${Math.max(8, Math.round(k.trayH * 0.05))}px system-ui`; g.textAlign = 'center';
        g.fillText(BLACK_LABELS[i], this.bx(i), k.by + k.bh + k.trayH * 0.065);
      }
    }
    for (let i = 0; i < 16; i++) this.key(this.wx(i), k.wy, k.kw, k.wh, ZONE[i >> 2], lit.white[i], now - game.keyHits.white[i], labels ? WHITE_KEYS[i] : '');
    // the dots in the gaps of the black row, as printed
    g.fillStyle = isLight(pal.keybed) ? 'rgba(20,20,30,0.5)' : 'rgba(255,255,255,0.6)';
    for (const a of NO_BLACK_AFTER) { g.beginPath(); g.arc(k.kbX + k.m + (a + 1) * k.pitch, k.wy - k.trayH * 0.04, 2, 0, Math.PI * 2); g.fill(); }
    // zone markers along the front edge
    if (this.zones) for (let z = 0; z < 4; z++) {
      g.fillStyle = hexA(ZONE[z], 0.9);
      roundRect(g, k.kbX + k.m + z * 4 * k.pitch + 6, k.wy + k.wh + 5, 4 * k.pitch - 12, 4, 2); g.fill();
    }
  }

  // --------------------------------------------------------------------------------- the wings ---
  drawWings(game, b, f, pulse, fever, th, now) {
    const { g, k, h: H } = this, y0 = this.wingTop, pal = this.pal;
    const leftOuter = k.kbX - k.m * 2.2 + 18, rightOuter = k.kbX + k.kbW + k.m * 2.2 - 18;
    const roomL = (y) => this.edgeX(y, -1) - 24 - leftOuter, roomR = (y) => rightOuter - (this.edgeX(y, 1) + 24);
    const labelFont = (px) => `700 ${Math.max(9, Math.round(px))}px system-ui`;

    // LEFT, as on the FM-1: MASTER SELECT / PRESETS ALGORITHM, OCT- OCT+ beneath, the screen to their right
    const kr = Math.min(H * 0.022, roomL(y0 + H * 0.1) * 0.075);
    const kx0 = leftOuter + kr * 1.6, ky0 = y0 + kr * 2.6;
    [['MASTER', 0, 0], ['SELECT', 1, 0], ['PRESETS', 0, 1], ['ALGORITHM', 1, 1]].forEach(([name, cx, cy]) => {
      this.drawKnob(kx0 + cx * kr * 3.6, ky0 + cy * kr * 4.2, kr, name, 0, 0, labelFont(kr * 0.5));
    });
    const oy = ky0 + kr * 6.2, ow = kr * 2.6, oh = kr * 1.5;
    roundRect(g, kx0 - kr * 1.3, oy - kr * 0.35, ow * 2 + kr * 1.6, oh + kr * 0.7, kr * 0.6);
    g.fillStyle = pal.btnTray; g.fill();
    ['OCT-', 'OCT+'].forEach((t, i) => this.drawButton(kx0 - kr * 1.0 + i * (ow + kr * 0.5), oy, ow, oh, t, 0, '#ffffff'));
    const sx = kx0 + kr * 6, s = Math.min(H * 0.17, this.edgeX(y0 + H * 0.12, -1) - 30 - sx);
    if (s > 40) this.drawScreen(game, sx, y0 + H * 0.02, s, f, pulse, th);

    // RIGHT: KNOB1-4, then the recessed tray of twelve buttons
    const r2 = Math.min(H * 0.022, roomR(y0 + H * 0.04) / 10);
    for (let i = 0; i < 4; i++) {
      const x = rightOuter - r2 * 1.6 - (3 - i) * r2 * 3.4, y = y0 + r2 * 2.6;
      const kn = game.knobs[i], since = now - kn.at, named = PER_KNOB.has(game.knobMode);
      const glowA = Math.max(this.lit?.knobs?.[i] ?? 0, since < 300 ? 1 - since / 300 : 0);
      // on Expert each knob wears its group's colour (K1 cyan .. K4 pink), the colour its turns come in
      this.drawKnob(x, y, r2, `KNOB${i + 1}`, kn.angle, glowA, labelFont(r2 * 0.5), named ? ZONE[i] : KNOB_C, named);
    }
    const by0 = y0 + r2 * 5.4, bh = Math.min(H * 0.04, r2 * 2);
    const room = roomR(by0 + bh * 2.4);
    const bw = Math.min(H * 0.046, (room - 7 * 6) / 6), step = Math.floor(b * 2);
    if (bw > 10) {
      const trayX = rightOuter - 6 * (bw + 6) - 6;
      roundRect(g, trayX, by0 - 8, 6 * (bw + 6) + 6, 2 * bh + 24, 12); g.fillStyle = pal.btnTray; g.fill();
      const nLit = fever ? 12 : 1 + Math.floor(f * 4);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
        const idx = r * 6 + i, x = trayX + 6 + i * (bw + 6), y = by0 + r * (bh + 8);
        // a light chase running round the twelve buttons on the eighth notes
        const pos = idx < 6 ? idx : 17 - idx, d = ((step - pos) % 12 + 12) % 12;
        let a = b >= 0 && d < nLit ? 1 - d / Math.max(1, nLit) : 0;
        if (fever) a = 0.5 + 0.5 * pulse;
        const col = fever ? hslToHex(`hsl(${(idx * 30 + now / 5) % 360}, 100%, 62%)`) : ZONE[idx % 4];
        this.drawButton(x, y, bw, bh, BTN_NAMES[idx], a, col);
      }
    }
  }

  /** A knob; col: its glow (amber, or its group's colour on Expert), ring: a coloured ring round it, always. */
  drawKnob(x, y, r, label, angle, glowA, font, col = KNOB_C, ring = false) {
    const g = this.g, pal = this.pal;
    if (!(r > 0) || !Number.isFinite(x + y)) return;   // (a layout with no room yet: the page still sizing)
    if (glowA > 0) this.add(() => this.glow(x, y, r * 3.2, col, glowA));
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(x + 1, y + 3, r + 1, 0, Math.PI * 2); g.fill();
    if (ring) { g.strokeStyle = hexA(col, 0.55 + 0.45 * glowA); g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + 4, 0, Math.PI * 2); g.stroke(); }
    const kg = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    kg.addColorStop(0, shade(pal.knob, 0.25)); kg.addColorStop(1, pal.knob);
    g.fillStyle = kg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = glowA > 0.2 ? col : shade(pal.knob, 0.3); g.lineWidth = 1.5;
    for (let i = 0; i < 24; i++) {                // the knurling
      const a = (i / 24) * Math.PI * 2;
      g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke();
    }
    g.fillStyle = '#ffffff';                      // the white dot
    g.beginPath(); g.arc(x + Math.sin(angle) * r * 0.55, y - Math.cos(angle) * r * 0.55, Math.max(1.5, r * 0.12), 0, Math.PI * 2); g.fill();
    g.fillStyle = pal.label; g.font = font; g.textAlign = 'center';
    g.fillText(label, x, y - r - 6);
  }

  drawButton(x, y, w, h, label, a, color) {
    const g = this.g, pal = this.pal, rr = Math.min(7, h * 0.25);
    roundRect(g, x, y + 2, w, h, rr); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fill();
    roundRect(g, x, y, w, h, rr);
    const bg = g.createLinearGradient(0, y, 0, y + h);
    bg.addColorStop(0, shade(pal.btn, 0.12)); bg.addColorStop(1, shade(pal.btn, -0.1));
    g.fillStyle = bg; g.fill();
    if (a > 0) {
      g.fillStyle = hexA(color, 0.5 * a); g.fill();
      this.add(() => this.glow(x + w / 2, y + h / 2, Math.max(w, h) * 1.1, color, a * 0.9));
      roundRect(g, x, y, w, h, rr);
    }
    g.strokeStyle = a > 0.3 ? color : shade(pal.btn, -0.25); g.lineWidth = 1.2; g.stroke();
    if (w > 22) {
      g.fillStyle = a > 0.3 ? '#fff' : pal.btnLabel; g.font = `700 ${Math.max(8, Math.round(h * 0.28))}px system-ui`;
      g.textAlign = 'center'; g.fillText(label, x + w / 2, y + h / 2 + h * 0.1);
    }
  }

  /** The FM-1's own screen in its thick black bezel: the combo, and fullness as a ring. */
  drawScreen(game, x, y, s, f, pulse, th) {
    const g = this.g;
    roundRect(g, x - s * 0.09, y - s * 0.09, s * 1.18, s * 1.18, s * 0.16); g.fillStyle = '#0b0b0e'; g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.08)'; g.lineWidth = 1.5; g.stroke();
    roundRect(g, x, y, s, s, s * 0.05); g.fillStyle = '#0d0c18'; g.fill();
    const cx = x + s / 2, cy = y + s * 0.52, R = s * 0.36;
    g.lineWidth = s * 0.06; g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
    const ring = g.createLinearGradient(cx - R, cy + R, cx + R, cy - R);
    ring.addColorStop(0, `hsl(${th.hues[0]}, 100%, 60%)`); ring.addColorStop(1, `hsl(${th.corona}, 100%, 70%)`);
    g.strokeStyle = ring;
    g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.01, f)); g.stroke();
    const a = -Math.PI / 2 + Math.PI * 2 * f;
    this.add(() => this.glow(cx + Math.cos(a) * R, cy + Math.sin(a) * R, s * 0.12 * (1 + pulse * 0.5), `hsl(${th.corona}, 100%, 70%)`, 0.9));
    g.textAlign = 'center'; g.fillStyle = '#fff';
    g.font = `800 ${Math.round(s * 0.24 * (1 + pulse * 0.06))}px system-ui`;
    g.fillText(game.combo, cx, cy + s * 0.07);
    g.font = `600 ${Math.round(s * 0.075)}px system-ui`; g.fillStyle = 'rgba(255,255,255,0.6)';
    g.fillText('COMBO', cx, cy + s * 0.17);
    g.fillText(`${Math.round(f * 100)}% FULL`, cx, y + s * 0.11);
    const st = game.seq.states(), dw = s * 0.07;
    st.forEach((l, i) => {
      g.fillStyle = l.on ? `hsl(${th.hues[i % 2]}, 100%, 65%)` : 'rgba(255,255,255,0.12)';
      g.beginPath(); g.arc(cx + (i - (st.length - 1) / 2) * dw * 1.5, y + s * 0.94, dw / 2, 0, Math.PI * 2); g.fill();
    });
  }

  // ---------------------------------------------------------------------------------- the notes ---
  /** A note's colour: the colour of the keys it lands on (zones: its zone; exact: its key's group of four). */
  noteColor(n) { return n.row === 'black' ? BLACK : ZONE[this.zones ? n.zone : n.key >> 2]; }

  /** A black group's first and last key (BLACK_GROUP: 0-2, 3-5, 6-8, 9-10). */
  groupSpan(gr) { return [BLACK_GROUP.indexOf(gr), BLACK_GROUP.lastIndexOf(gr)]; }

  noteGeom(n, k) {
    const L = k.kbX + k.m, R = k.kbX + k.kbW - k.m, hy = n.row === 'black' ? k.byc : k.wyc;
    if (n.row === 'black' && this.groups) { const [a, z] = this.groupSpan(n.group); return { xb: (this.bx(a) + this.bx(z)) / 2, wb: this.bx(z) - this.bx(a) + k.kw * 1.2, hy }; }
    if (n.row === 'black') return this.anyBlack ? { xb: (L + R) / 2, wb: R - L, hy } : { xb: this.bx(n.key), wb: k.kw * 0.95, hy };
    // (the size setting: a note grows every way; a zone's fills its lane at most)
    return this.zones ? { xb: this.zx(n.zone), wb: 4 * k.pitch * Math.min(0.98, 0.9 * this.noteScale), hy } : { xb: this.wx(n.key), wb: k.kw * 0.95 * this.noteScale, hy };
  }

  drawNotes(game, b, spb, now) {
    const { g, k } = this, look = this.lookSec;
    const list = [];
    for (const n of game.song.chart) {
      const z = this.zOf(n.beat);
      if (z > look) break;
      if (n.kind === 'turn' || n.end ? this.zOf(n.end) < -0.3 : z < -0.25) continue;
      // (a hit note is gone, unless it is a hold still being held, or let go early and its tail still passing)
      if (n.judged && n.judged !== 'miss' && n.kind === 'tap' && !(n.end && n.held !== 'full')) continue;
      list.push(n);
    }
    for (let i = list.length - 1; i >= 0; i--) if (list[i].kind === 'tap' && list[i].end) this.drawTail(list[i], k, now);   // tails under everything
    // Two passes: every note's light first, then every note's body, so no note's glow ever lands on another note.
    // (A glow is sized by the note's height, never by a wide bar: with any black key a black note is a bar across
    // the whole highway, and a glow as wide as that washed the lane white.)
    for (const pass of ['light', 'chord', 'body']) for (let i = list.length - 1; i >= 0; i--) {     // far to near
      const n = list[i], z = this.zOf(n.beat), missed = n.judged === 'miss';
      if (n.kind === 'turn') { if (pass === 'body') this.drawTurn(n, b, spb, now); continue; }
      const mate = this.partner.get(n), chord = mate && !mate.judged && !n.judged;
      if (pass === 'chord') { if (chord && mate.id < n.id) this.drawChord(n, mate, k, z, now); continue; }
      if (n.judged && !missed) continue;                // (a hold already hit: only its tail is left)
      const col = missed ? '#5a5a66' : this.noteColor(n);
      const { xb, wb, hy } = this.noteGeom(n, k);
      const p = this.P(xb, hy, z), black = n.row === 'black', bar = black && (this.anyBlack || this.groups), gem = black && !bar;
      // (a minimum size, so far notes still read; black gems a little larger than their key, and taller)
      const ns = this.noteScale;
      const ww = Math.max((gem ? 12 : 8) * ns, (gem ? k.pitch * 0.62 * ns : wb) * p.f);
      const hh = Math.max((black ? 9 : 6) * ns, (black ? (bar ? k.bh * 0.36 : k.pitch * 0.5) : k.kw * 0.42) * ns * ns * p.f);
      const dots = this.groups && black ? this.groupSpan(n.group) : [0, 10];   // (a bar's dots: one per black key under it)
      const nd = dots[1] - dots[0] + 1;
      const a = missed ? Math.max(0, 0.6 + z * 2) : 1;
      if (pass === 'light') {
        if (!missed) this.add(() => {
          // a light trail behind it, back toward the eclipse (a black bar's is faint: it is as wide as the lane)
          if (this.trails) {
          const pt = this.P(xb, hy, z + 0.16), tw = wb * pt.f * (bar ? 0.8 : 0.5);
          const tg = g.createLinearGradient(0, pt.y, 0, p.y);
          tg.addColorStop(0, hexA(col, 0)); tg.addColorStop(1, hexA(col, bar ? 0.12 : black ? 0.3 : 0.5));
          g.fillStyle = tg; g.beginPath();
          g.moveTo(pt.x - tw / 2, pt.y); g.lineTo(pt.x + tw / 2, pt.y); g.lineTo(p.x + ww * (bar ? 0.45 : 0.3), p.y); g.lineTo(p.x - ww * (bar ? 0.45 : 0.3), p.y); g.fill();
          }
          if (bar) for (let d = 0; d < nd; d += 2) this.glow(p.x - ww / 2 + ((d + 0.5) / nd) * ww, p.y, hh * 1.4, col, 0.3);
          else this.glow(p.x, p.y, Math.min(Math.max(ww, hh) * (black ? 1.15 : 0.8), hh * 4), col, black ? 0.55 : 0.6);
        });
        continue;
      }
      g.globalAlpha = a;
      // a dark edge round every note, so it reads on the brightest glow behind it
      if (!missed) {
        const pad = Math.max(2, 4 * p.f);
        roundRect(g, p.x - ww / 2 - pad, p.y - hh * (gem ? 1.05 : 0.5) - pad, ww + 2 * pad,
          hh * (gem ? 2.1 : 1) + 2 * pad, (hh + 2 * pad) / 2);
        g.fillStyle = 'rgba(6, 4, 16, 0.6)'; g.fill();
      }
      const rim = black ? Math.max(2.2, 3.5 * p.f) : Math.max(1.5, 3 * p.f);
      if (gem) {                                        // a dark gem, rimmed in white
        g.beginPath();
        g.moveTo(p.x, p.y - hh * 1.05); g.lineTo(p.x + ww / 2, p.y); g.lineTo(p.x, p.y + hh * 1.05); g.lineTo(p.x - ww / 2, p.y);
        g.closePath(); g.fillStyle = missed ? '#3a3a44' : INK; g.fill();
        g.strokeStyle = missed ? '#777' : '#ffffff'; g.lineWidth = rim; g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath();
        g.arc(p.x, p.y, Math.max(1.5, hh * 0.22), 0, Math.PI * 2); g.fill();
      } else if (n.row === 'black') {                   // any or by group: a dark bar across, rimmed in white, dotted like a key row
        // (by group: a shorter bar over its group's black keys, rimmed in the group's colour, a dot a key)
        roundRect(g, p.x - ww / 2, p.y - hh / 2, ww, hh, hh / 2);
        g.fillStyle = missed ? '#3a3a44' : INK; g.fill();
        g.strokeStyle = missed ? '#777' : this.groups ? ZONE[n.group] : '#ffffff'; g.lineWidth = rim * (this.groups ? 1.2 : 1); g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.9)';
        for (let d = 0; d < nd; d++) {
          const dx = p.x - ww / 2 + ((d + 0.5) / nd) * ww;
          g.beginPath(); g.arc(dx, p.y, Math.max(1.2, hh * 0.18), 0, Math.PI * 2); g.fill();
        }
      } else {                                          // a bright pill in its group's colour
        roundRect(g, p.x - ww / 2, p.y - hh / 2, ww, hh, hh / 2);
        g.fillStyle = missed ? col : shade(col, 0.45); g.fill();
        g.strokeStyle = chord ? '#ffffff' : col; g.lineWidth = chord ? rim * 1.5 : rim; g.stroke();   // (a chord's notes are rimmed in white)
        roundRect(g, p.x - ww / 2 + hh * 0.3, p.y - hh / 2 + hh * 0.15, ww - hh * 0.6, hh * 0.28, hh * 0.14);
        g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill();
      }
      g.globalAlpha = 1;
    }
  }

  /** A chord: a bright bar joining its two notes, so it reads as one thing to press from far up the highway. */
  drawChord(a, b, k, z, now) {
    const { g } = this, A = this.noteGeom(a, k), B = this.noteGeom(b, k), p = this.P(A.xb, A.hy, z), q = this.P(B.xb, B.hy, z);
    const w = Math.max(4, k.kw * 0.26 * this.noteScale * p.f), line = (width, color) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); };
    g.lineCap = 'round';
    this.add(() => line(w * 3.4, `rgba(255, 214, 110, ${0.4 + 0.12 * Math.sin(now / 110)})`));
    line(w + Math.max(3, 5 * p.f), 'rgba(6, 4, 16, 0.75)'); line(w, '#ffe9a8'); line(w * 0.4, '#ffffff');
    g.lineCap = 'butt';
  }

  /** A hold's tail: a ribbon up the lane from the note to where the key can be let go. Held: it lights up, runs
   *  from the key itself and shortens as the hold goes on. Let go early or missed: grey. */
  drawTail(n, k, now) {
    const { g } = this, { xb, wb, hy } = this.noteGeom(n, k), black = n.row === 'black';
    const held = n.holding, dead = n.judged === 'miss' || n.held === 'dropped';
    const z0 = Math.max(this.zNear ?? 0, held ? 0 : this.zOf(n.beat)), z1 = Math.min(this.zOf(n.end), this.lookSec);
    if (z1 <= z0) return;
    const col = dead ? '#5a5a66' : this.noteColor(n);
    const w = (black && !this.anyBlack && !this.groups ? this.k.pitch * 0.34 : black ? wb * 0.6 : wb * 0.42) * (black ? this.noteScale : 1);
    this.strip(xb - w / 2, xb + w / 2, hy, z0, z1);
    g.fillStyle = dead ? 'rgba(90,90,102,0.35)' : black ? hexA(INK, 0.85) : hexA(shade(col, 0.4), held ? 0.95 : 0.75); g.fill();
    g.strokeStyle = dead ? '#666' : black ? '#ffffff' : col; g.lineWidth = held ? 3 : 2; g.stroke();
    if (held) {                                       // alive: a bright core and a glow where it meets the key
      const pulse = 0.7 + 0.3 * Math.sin(now / 70);
      this.add(() => {
        this.strip(xb - w * 0.18, xb + w * 0.18, hy, z0, z1);
        g.fillStyle = hexA(black ? '#ffffff' : col, 0.55 * pulse); g.fill();
        const p = this.P(xb, hy, z0);
        this.glow(p.x, p.y, 34 * p.f, col, 0.7 * pulse);
      });
    }
  }

  /** A turn: a band across the highway. Any knob: amber. Named: its knob's quarter and colour, labelled K1-K4, with
   *  arrows when the way to turn counts. Auto (or no FM-1): a faint shimmer that plays itself. */
  drawTurn(n, b, spb, now) {
    const { g, k } = this, mode = this.knobMode;
    let L = k.kbX + k.m, R = k.kbX + k.kbW - k.m;
    if (PER_KNOB.has(mode)) { const q = (R - L) / 4; L += n.knob * q + 3; R = L + q - 6; }   // (its own quarter)
    const z0 = Math.max(this.zNear ?? 0, this.zOf(n.beat)), z1 = this.zOf(n.end);
    if (z1 <= z0) return;
    const active = b >= n.beat && b <= n.end, missed = n.judged === 'miss', auto = n.judged === 'auto';
    const col = PER_KNOB.has(mode) ? ZONE[n.knob] : KNOB_C;
    this.strip(L, R, k.wyc, z0, Math.min(z1, this.lookSec));
    g.fillStyle = missed ? 'rgba(90,90,100,0.3)' : hexA(col, auto ? 0.1 : active ? 0.42 : 0.26); g.fill();
    if (!auto) { g.strokeStyle = missed ? '#666' : col; g.lineWidth = 2.5; g.stroke(); }
    const slices = Math.ceil((n.end - n.beat) / 0.5);
    g.textAlign = 'center';
    for (let s = 0; s < slices; s++) {
      const zz = this.zOf(n.beat + s * 0.5 + 0.25);
      if (zz < (this.zNear ?? 0) || zz > this.lookSec) continue;
      const p = this.P((L + R) / 2, k.wyc, zz), on = n.ticks?.has(s);
      if (auto) { this.add(() => this.glow(p.x, p.y, 50 * p.f, col, 0.25)); continue; }
      const sweep = (((now / 300) * n.dir + s) % 3 + 3) % 3;
      g.fillStyle = on ? '#ffffff' : hexA(PER_KNOB.has(mode) ? shade(col, 0.5) : '#ffe0b8', 0.55 + 0.3 * (sweep < 1 ? 1 : 0));
      // named: the knob's name, then big arrows the way to turn; knob: its name (either way counts); any: any knob
      const arrow = n.dir > 0 ? '↻' : '↺';
      const marks = mode === 'named' ? [[0, s === 0 ? `K${n.knob + 1}` : arrow]] : mode === 'knob' ? [[0, `K${n.knob + 1}`]]
        : [[-0.3, '◎'], [0, '◎'], [0.3, '◎']];
      for (const [off, t] of marks) {
        const big = t === arrow;
        g.font = `800 ${Math.round((big ? 64 : 34) * p.f)}px system-ui`;
        g.fillText(t, p.x + off * (R - L) * p.f, p.y + (big ? 22 : 12) * p.f);
      }
      if (on) this.add(() => this.glow(p.x, p.y, 70 * p.f, col, 0.7));
    }
    if (active && !auto) {
      const p = this.P((L + R) / 2, k.wyc, z0), way = n.dir > 0 ? '↻' : '↺';
      const say = mode === 'named' ? `TURN K${n.knob + 1} ${way}` : mode === 'knob' ? `TURN K${n.knob + 1}` : 'TURN A KNOB';
      g.fillStyle = PER_KNOB.has(mode) ? col : '#fff'; g.font = `800 ${Math.round((mode === 'named' ? 28 : 20) + 4 * Math.sin(now / 90))}px system-ui`;
      g.fillText(say, p.x, p.y - 26);
    }
  }

  // ------------------------------------------------------------------------- hits and sparkle ---
  flashPos(fl) {
    const k = this.k;
    if (fl.row === 'knob') {
      if (!PER_KNOB.has(this.knobMode)) return { x: this.w / 2, y: k.wyc - 30 };
      const L = k.kbX + k.m, q = (k.kbW - 2 * k.m) / 4;
      return { x: L + ((fl.knob ?? 0) + 0.5) * q, y: k.wyc - 30 };   // (the knob's quarter)
    }
    if (fl.row === 'black' && this.groups && fl.group != null) { const [a, z] = this.groupSpan(fl.group); return { x: (this.bx(a) + this.bx(z)) / 2, y: k.byc }; }
    if (fl.row === 'black') return { x: this.anyBlack ? this.w / 2 : this.bx(fl.key), y: k.byc };
    return { x: this.zones ? this.zx(fl.zone) : this.wx(fl.key), y: k.wyc };
  }
  flashColor(fl) {
    if (fl.row === 'knob') return PER_KNOB.has(this.knobMode) ? ZONE[fl.knob ?? 0] : KNOB_C;
    return fl.row === 'black' ? BLACK : ZONE[this.zones ? fl.zone : fl.key >> 2];
  }

  spawnFromFlashes(game) {
    for (const fl of game.flashes) {
      if (fl.at <= this.seenFlash) continue;
      this.seenFlash = fl.at;
      if (fl.j === 'miss' || fl.j === 'ng') continue;
      this.lastHit = fl.at;                          // (the combo counter punches on each hit)
      const { x, y } = this.flashPos(fl), col = this.flashColor(fl), top = TOP(fl.j);
      const n = Math.round((fl.j === 'marvelous' ? 44 : top ? 34 : fl.j === 'great' ? 22 : 12) * (1 + this.heat * 1.5) * (0.4 + 0.6 * this.fx));   // (more as it heats)
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * (top ? 520 : 320);
        const rainbow = fl.j === 'marvelous' ? hslToHex(`hsl(${i * 37}, 100%, 70%)`) : null;
        this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, life: 1, decay: 1.1 + Math.random() * 1.2,
          col: rainbow ?? (i % 4 === 0 ? (top ? GOLD : '#ffffff') : col), r: 2 + Math.random() * 3 });
      }
      this.particles.push({ ring: true, x, y, life: 1, decay: 2.6, col: J_COLOR[fl.j], r: 8 });
      if (top) this.particles.push({ column: true, x, y, life: 1, decay: 3, col });   // a beam up the lane
    }
  }

  drawParticles(dt) {
    const g = this.g;
    this.add(() => {
      for (const p of this.particles) {
        p.life -= p.decay * dt;
        if (p.life <= 0) continue;
        if (p.ring) {
          p.r += 380 * dt;
          g.strokeStyle = hexA(p.col, p.life); g.lineWidth = 4 * p.life;
          g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * 0.45, 0, 0, Math.PI * 2); g.stroke();
          continue;
        }
        if (p.column) {
          const top = this.vy + (p.y - this.vy) * 0.25, xt = this.vx + (p.x - this.vx) * 0.25;
          const cg = g.createLinearGradient(0, top, 0, p.y);
          cg.addColorStop(0, hexA(p.col, 0)); cg.addColorStop(1, hexA(p.col, 0.5 * p.life));
          g.fillStyle = cg; g.beginPath();
          g.moveTo(xt - 3, top); g.lineTo(xt + 3, top); g.lineTo(p.x + 18 * p.life, p.y); g.lineTo(p.x - 18 * p.life, p.y); g.fill();
          continue;
        }
        p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985;
        this.glow(p.x, p.y, p.r * 3.5, p.col, p.life);
      }
    });
    this.particles = this.particles.filter((p) => p.life > 0);
    if (this.particles.length > 900) this.particles.splice(0, this.particles.length - 900);
  }

  drawJudgements(game, now) {
    const g = this.g;
    g.textAlign = 'center';
    for (const fl of game.flashes) {
      const age = now - fl.at;
      if (age > 650) continue;
      const { x, y } = this.flashPos(fl), t = age / 650;
      const pop = age < 90 ? 1.5 - (age / 90) * 0.5 : 1;
      g.globalAlpha = 1 - t * t;
      g.font = `900 ${Math.round((fl.j === 'marvelous' ? 27 : TOP(fl.j) ? 26 : 21) * pop)}px system-ui`;
      g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,0.55)';
      const yy = y - this.k.trayH * 0.6 - age * 0.06;
      g.strokeText(J_WORD[fl.j], x, yy);
      if (fl.j === 'marvelous') {                    // a rainbow sliding through the word
        const tw = g.measureText(J_WORD[fl.j]).width, gr = g.createLinearGradient(x - tw / 2, 0, x + tw / 2, 0), h0 = (now / 3) % 360;
        for (let i = 0; i <= 4; i++) gr.addColorStop(i / 4, `hsl(${h0 + i * 70}, 100%, 78%)`);
        g.fillStyle = gr;
      } else g.fillStyle = J_COLOR[fl.j];
      g.fillText(J_WORD[fl.j], x, yy);
      if (fl.j === 'great' || fl.j === 'good') {
        g.font = '700 12px system-ui'; g.fillStyle = 'rgba(255,255,255,0.8)';
        g.fillText(fl.dt < 0 ? 'early' : 'late', x, yy + 16);
      }
      g.globalAlpha = 1;
    }
  }

  drawBanners(game, th, now) {
    const { g, w: W, h: H } = this, heard = game.heardAt(now);
    for (const c of game.seq.changes) {
      if (c.shown || heard < c.t) continue;
      c.shown = true;
      this.banners.push({ text: c.on ? `+ ${c.name.toUpperCase()}` : `${c.name} out`, on: c.on, at: now });
    }
    this.banners = this.banners.filter((bn) => now - bn.at < 1800);
    this.banners.forEach((bn, i) => {
      const age = now - bn.at, t = age / 1800;
      const x = W / 2 + (age < 200 ? (1 - age / 200) * W * 0.3 : 0), y = H * 0.24 + i * 34;
      g.globalAlpha = t > 0.75 ? (1 - t) * 4 : 1;
      g.textAlign = 'center';
      if (bn.on) {
        this.add(() => this.glow(x, y - 10, 130, `hsl(${th.corona}, 100%, 60%)`, 0.55 * (1 - t)));
        g.font = '900 30px system-ui'; g.fillStyle = `hsl(${th.corona + i * 40}, 100%, 75%)`;
      } else {
        g.font = '600 18px system-ui'; g.fillStyle = 'rgba(255,255,255,0.55)';
      }
      g.fillText(bn.text, x, y);
      g.globalAlpha = 1;
    });
  }

  /** A title in chrome, as on the box of an old tape: blue sky over a hard horizon, neon behind it. */
  chrome(text, x, y) {
    const { g } = this, t = text.toUpperCase();
    g.save(); g.translate(x, y); g.transform(1, 0, -0.16, 1, 0, 0); g.font = 'italic 900 64px system-ui';
    g.shadowColor = '#ff2fc0'; g.shadowBlur = 26; g.lineWidth = 8; g.strokeStyle = '#3a0668'; g.strokeText(t, 0, 0); g.shadowBlur = 0;
    const c = g.createLinearGradient(0, -48, 0, 4);
    [[0, '#1a6bff'], [0.35, '#bff4ff'], [0.52, '#ffffff'], [0.54, '#4a1030'], [0.75, '#ff6ab8'], [1, '#ffe9a0']].forEach(([p, k]) => c.addColorStop(p, k));
    g.fillStyle = c; g.fillText(t, 0, 0); g.lineWidth = 1.2; g.strokeStyle = '#ffffff'; g.strokeText(t, 0, 0); g.restore();
  }

  drawHud(game, b, pulse, th) {
    const { g, w: W, h: H } = this;
    g.textAlign = 'left';
    roundRect(g, 12, 12, 372, 80, 14); g.fillStyle = 'rgba(8, 4, 20, 0.42)'; g.fill();
    g.shadowColor = 'rgba(0, 0, 0, 0.8)'; g.shadowBlur = 5;          // (readable on a bright sky too)
    this.shownScore = (this.shownScore ?? 0) + (game.score - (this.shownScore ?? 0)) * 0.25;   // (the score rolls up)
    if (game.score < 1) this.shownScore = 0;
    g.font = '900 30px system-ui'; g.fillStyle = '#fff';
    g.fillText(String(Math.round(this.shownScore)).padStart(7, '0'), 24, 44);
    g.font = '600 12px system-ui'; g.fillStyle = 'rgba(255,255,255,0.65)';
    const c = game.counts;
    g.fillText(`MARVELOUS ${c.marvelous}   PERFECT ${c.perfect}   GREAT ${c.great}   GOOD ${c.good}   MISS ${c.miss}`, 24, 64);
    if (game.failMode !== 'off') this.drawLife(game, pulse);
    g.fillText(`${game.song.def.title} · ${game.song.level.toUpperCase()}${game.bonus ? ` · SCORE +${Math.round(game.bonus * 100)}%` : ''} · Esc to leave`, 24, 82);
    g.shadowBlur = 0; g.shadowColor = 'transparent';
    if (game.practice) {                         // practice: the speed, the part, how the last pass went
      const p = game.practice, N = game.song.bars.length, part = p.a === 0 && p.b === N ? 'whole song' : p.b - p.a === 1 ? `bar ${p.a + 1}` : `bars ${p.a + 1} to ${p.b}`;
      const t = `PRACTICE  ${Math.round(p.rate * 100)}% speed  ·  ${part}  ·  pass ${p.pass}${p.last != null ? `  ·  last ${Math.round(p.last * 100)}%` : ''}`;
      g.font = '800 14px system-ui'; const tw = g.measureText(t).width + 24;
      roundRect(g, 12, 100, tw, 28, 14); g.fillStyle = 'rgba(8, 4, 20, 0.6)'; g.fill(); g.strokeStyle = '#9fffe0'; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = '#9fffe0'; g.fillText(t, 24, 119);
    }
    const wn = game.warning, wAge = wn ? performance.now() - wn.at : 1e9;
    if (wAge < 6000) {                           // a warning for the player (Game.warn)
      g.font = '700 15px system-ui'; g.textAlign = 'center';
      const tw = g.measureText(wn.text).width + 36, y = H * 0.14;
      g.globalAlpha = wAge > 5000 ? (6000 - wAge) / 1000 : 1;
      roundRect(g, W / 2 - tw / 2, y - 20, tw, 32, 10); g.fillStyle = 'rgba(70, 10, 24, 0.92)'; g.fill();
      g.strokeStyle = '#ff5d7a'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#ffe3e8'; g.fillText(wn.text, W / 2, y + 1);
      g.globalAlpha = 1;
    }
    if (game.combo >= 5 && !game.failed && !game.finishing) {      // the combo: punches on every hit; gold at 50, a rainbow at 100
      const hitAge = performance.now() - (this.lastHit ?? -1e9), punch = 1 + 0.32 * Math.exp(-hitAge / 70);
      const s = (1 + pulse * 0.08) * punch, now = performance.now();
      g.textAlign = 'center';
      g.font = `900 ${Math.round(56 * s * (1 + 0.35 * this.heat))}px system-ui`;
      g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,0.35)'; g.strokeText(game.combo, W / 2, H * 0.42);
      if (game.combo >= 100) {
        const tw = g.measureText(String(game.combo)).width, gr = g.createLinearGradient(W / 2 - tw / 2, 0, W / 2 + tw / 2, 0);
        for (let i = 0; i <= 4; i++) gr.addColorStop(i / 4, `hsl(${now / 4 + i * 60}, 100%, 75%)`);
        g.fillStyle = gr;
      } else g.fillStyle = game.combo >= 50 ? '#ffe27a' : `hsla(${th.corona}, 100%, 82%, 0.92)`;
      g.fillText(game.combo, W / 2, H * 0.42);
      g.font = '800 13px system-ui'; g.fillStyle = 'rgba(255,255,255,0.75)';
      g.fillText('COMBO', W / 2, H * 0.42 + 20);
    }
    if (b < 0) {
      g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 40px system-ui';
      if (th.scene === 'synthwave') this.chrome(game.song.def.title, W / 2, H * 0.36);
      else g.fillText(game.song.def.title, W / 2, H * 0.36);
      g.font = '600 16px system-ui'; g.fillStyle = 'rgba(255,255,255,0.75)';
      g.fillText(`${game.song.def.genre} · ${game.song.bpm} BPM · ${game.song.level}`, W / 2, H * 0.36 + 28);
      const n = Math.ceil(-b);
      if (n <= 4) { g.font = '900 64px system-ui'; g.fillStyle = `hsl(${th.corona}, 100%, 75%)`; g.fillText(n, W / 2, H * 0.52); }
    }
  }

  /** The screen's edges: a glow in shifting colours as the combo heats up; a red pulse and a moment of washed-out
   *  colour on a miss (reward and punishment you can see without reading a number). */
  drawHeat(game, th, pulse, now) {
    const { g, w: W, h: H } = this, heat = this.heat;
    if (heat > 0.3) {
      const a = (heat - 0.3) / 0.7, hue = heat >= 0.8 ? (now / 8) % 360 : th.corona;
      const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
      gr.addColorStop(0, 'rgba(0,0,0,0)');
      gr.addColorStop(1, `hsla(${hue}, 100%, 60%, ${(0.18 + 0.22 * pulse) * a})`);
      this.add(() => { g.fillStyle = gr; g.fillRect(0, 0, W, H); });
    }
    if (game.failMode === 'life' && !game.failed && game.life < 0.3) {   // danger: the edges throb red
      const k = (0.3 - game.life) / 0.3, beat = 0.5 + 0.5 * Math.sin(now / 140);
      const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.32, W / 2, H / 2, Math.max(W, H) * 0.72);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(255,20,50,${(0.18 + 0.3 * beat) * k})`);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    const age = now - (game.lastMiss ?? -1e9);
    if (age < 450) {
      const k = (1 - age / 450) * (0.35 + 0.65 * this.fx);
      g.save();
      g.globalCompositeOperation = 'saturation';     // the colour drains for a moment
      g.fillStyle = `rgba(128,128,128,${0.6 * k})`; g.fillRect(0, 0, W, H);
      g.restore();
      const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(255,40,70,${0.35 * k})`);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
  }

  drawMilestone(ms, age, th, now) {
    const { g, w: W, h: H } = this, t = age / 1400;
    if (age < 220) { g.fillStyle = `rgba(255,255,255,${0.28 * (1 - age / 220)})`; g.fillRect(0, 0, W, H); }
    if (ms.n >= 50) this.drawRays(W / 2, H * 0.31, Math.max(W, H) * (0.4 + t), now, (1 - t) * 0.5, th);
    const s = age < 160 ? 1.8 - (age / 160) * 0.8 : 1 + (age - 160) / 6000;
    g.globalAlpha = t > 0.7 ? (1 - t) / 0.3 : 1;
    g.textAlign = 'center';
    g.font = `900 ${Math.round(86 * s)}px system-ui`;
    g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,0.5)';
    g.strokeText(`${ms.n} COMBO!`, W / 2, H * 0.33);
    const gr = g.createLinearGradient(W / 2 - 250, 0, W / 2 + 250, 0);
    gr.addColorStop(0, `hsl(${th.hues[0]}, 100%, 70%)`); gr.addColorStop(0.5, '#fff'); gr.addColorStop(1, `hsl(${th.corona}, 100%, 70%)`);
    g.fillStyle = gr; g.fillText(`${ms.n} COMBO!`, W / 2, H * 0.33);
    g.globalAlpha = 1;
  }

  /** Light rays spinning out from (x, y): the big moments. */
  drawRays(x, y, R, now, a, th) {
    const g = this.g, n = 18, rot = now / 1600;
    this.add(() => {
      for (let i = 0; i < n; i++) {
        const t0 = rot + (i / n) * Math.PI * 2, w = Math.PI / n * 0.55;
        g.fillStyle = `hsla(${(th?.corona ?? 300) + i * 20}, 100%, 70%, ${a * (i % 2 ? 0.5 : 1)})`;
        g.beginPath(); g.moveTo(x, y);
        g.lineTo(x + Math.cos(t0 - w) * R, y + Math.sin(t0 - w) * R); g.lineTo(x + Math.cos(t0 + w) * R, y + Math.sin(t0 + w) * R);
        g.closePath(); g.fill();
      }
    });
  }

  /** The life gauge (failure on): a bar across the top, green to red, throbbing when low; SUDDEN DEATH a tag. */
  drawLife(game, pulse) {
    const { g, w: W } = this, bw = Math.min(520, W * 0.42), x = W / 2 - bw / 2, y = 18, h = 14;
    g.textAlign = 'center';
    if (game.failMode === 'sudden') {
      g.font = '900 13px system-ui'; g.fillStyle = '#ff5d7a';
      g.fillText('SUDDEN DEATH · ONE MISS ENDS IT', W / 2, y + 11);
      return;
    }
    const L = Math.max(0, game.life), low = L < 0.3, now = performance.now();
    roundRect(g, x - 3, y - 3, bw + 6, h + 6, 9); g.fillStyle = 'rgba(0,0,0,0.55)'; g.fill();
    g.strokeStyle = low ? `rgba(255,70,90,${0.6 + 0.4 * Math.sin(now / 120)})` : 'rgba(255,255,255,0.25)'; g.lineWidth = 2; g.stroke();
    const hue = L > 0.6 ? 130 : L > 0.3 ? 50 : 0, gr = g.createLinearGradient(x, 0, x + bw, 0);
    gr.addColorStop(0, `hsl(${hue}, 100%, 45%)`); gr.addColorStop(1, `hsl(${hue + 20}, 100%, ${65 + pulse * 10}%)`);
    roundRect(g, x, y, Math.max(h, bw * L), h, 7); g.fillStyle = gr; g.fill();
    if (L >= 1) this.add(() => this.glow(x + bw, y + h / 2, 40, '#9dff8a', 0.6 + 0.4 * pulse));
    g.font = '800 10px system-ui'; g.fillStyle = 'rgba(255,255,255,0.85)';
    g.fillText(low ? 'DANGER' : 'LIFE', W / 2, y + h + 14);
  }

  /** The song failed: the colour drains, the highway shakes, FAILED slams in. */
  drawFail(game, now) {
    const { g, w: W, h: H } = this, age = now - game.failAt, t = Math.min(1, age / 2400);
    g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${Math.min(1, age / 500)})`; g.fillRect(0, 0, W, H); g.restore();
    g.fillStyle = `rgba(20,0,6,${0.55 * Math.min(1, age / 700)})`; g.fillRect(0, 0, W, H);
    if (age < 160) { g.fillStyle = `rgba(255,40,70,${0.5 * (1 - age / 160)})`; g.fillRect(0, 0, W, H); }
    const s = age < 180 ? 2.2 - (age / 180) * 1.2 : 1 + t * 0.05;
    g.textAlign = 'center'; g.font = `900 ${Math.round(110 * s)}px system-ui`;
    g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,0.7)'; g.strokeText('FAILED', W / 2, H * 0.42);
    g.fillStyle = '#ff3d5e'; g.fillText('FAILED', W / 2, H * 0.42);
    g.font = '700 18px system-ui'; g.fillStyle = 'rgba(255,220,226,0.85)';
    g.fillText(game.failMode === 'sudden' ? 'One miss ends it in sudden death' : 'The life gauge ran out', W / 2, H * 0.42 + 40);
  }

  /** The song is over: a full combo gets rays, fireworks and its lamp; otherwise a quick CLEAR. */
  drawFinish(game, th, now, dt) {
    const { g, w: W, h: H } = this, f = game.finishing, age = now - f.at;
    const word = f.lamp ? LAMP_WORD[f.lamp] : 'CLEAR!';
    if (f.lamp) {
      if (age < 250) { g.fillStyle = `rgba(255,255,255,${0.4 * (1 - age / 250)})`; g.fillRect(0, 0, W, H); }
      this.drawRays(W / 2, H * 0.4, Math.max(W, H), now, 0.35, th);
      if (Math.random() < dt * 9) {                  // fireworks
        const x = W * (0.15 + Math.random() * 0.7), y = H * (0.12 + Math.random() * 0.4), hue = Math.random() * 360;
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * Math.PI * 2, v = 160 + Math.random() * 260;
          this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: 0.8 + Math.random() * 0.6, col: hslToHex(`hsl(${hue + i * 3}, 100%, 70%)`), r: 2 + Math.random() * 2 });
        }
      }
    }
    const s = age < 200 ? 1.8 - (age / 200) * 0.8 : 1 + Math.sin(now / 160) * 0.02;
    g.textAlign = 'center'; g.font = '900 100px system-ui';
    const fit = Math.min(f.lamp ? 72 : 90, (W * 0.88 / g.measureText(word).width) * 100);   // (fits a narrow window)
    g.font = `900 ${Math.round(fit * s)}px system-ui`;
    g.lineWidth = 9; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.strokeText(word, W / 2, H * 0.42);
    const tw = g.measureText(word).width, gr = g.createLinearGradient(W / 2 - tw / 2, 0, W / 2 + tw / 2, 0);
    if (f.lamp === 'mfc' || f.lamp === 'pfc') for (let i = 0; i <= 5; i++) gr.addColorStop(i / 5, `hsl(${now / 3 + i * 60}, 100%, ${f.lamp === 'mfc' ? 80 : 72}%)`);
    else { gr.addColorStop(0, `hsl(${th.hues[0]}, 100%, 70%)`); gr.addColorStop(0.5, '#fff'); gr.addColorStop(1, `hsl(${th.corona}, 100%, 70%)`); }
    g.fillStyle = gr; g.fillText(word, W / 2, H * 0.42);
  }
}

export function roundRect(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
