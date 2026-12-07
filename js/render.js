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

import { BLACK_AFTER } from './song.js';
import { FM1_COLORS, shade, isLight } from './fm1-colors.js';

const ZONE = ['#2ee6ff', '#6bff5e', '#ffd23f', '#ff4fb0'];     // white keys 1-4, 5-8, 9-12, 13-16
const BLACK = '#b56bff', KNOB_C = '#ff9a2e', GOLD = '#fff3a0';
const J_COLOR = { perfect: '#fff3a0', good: '#7ff0ff', ok: '#c7a6ff', miss: '#ff5d7a' };
const J_WORD = { perfect: 'PERFECT', good: 'GOOD', ok: 'OK', miss: 'MISS' };
const BTN_NAMES = ['FX', 'SEL', 'ENV', 'LFO', 'EDIT', 'GLO', 'HOME', 'SAVE', 'ARP', 'SEQ', 'PLAY', 'REC'];
const BLACK_LABELS = ['OP1', 'OP2', 'OP3', 'OP4', 'OP5', 'OP6', 'PIT', 'GLO', 'MONO', 'POLY', ''];   // as printed
const NO_BLACK_AFTER = [3, 6, 10, 13];   // the gaps in the black row: the FM-1 marks them with a dot
const WHITE_KEYS = 'QWERTYUIASDFGHJK';
const BLACK_KEYS = '1234567890-';

export class Renderer {
  constructor(canvas) {
    this.c = canvas; this.g = canvas.getContext('2d');
    this.lookSec = 1.8;
    this.sprites = new Map();
    this.particles = [];
    this.banners = [];
    this.seenFlash = 0;
    this.stars = Array.from({ length: 260 }, () => this.newStar(Math.random()));
    this.clouds = Array.from({ length: 7 }, (_, i) => ({
      x: Math.random(), y: 0.05 + Math.random() * 0.4, r: 0.18 + Math.random() * 0.22,
      vx: (Math.random() - 0.5) * 0.004, hue: i % 3,
    }));
    this.last = performance.now();
    this.setColor('black');
  }

  setColor(id) { this.pal = FM1_COLORS[id] ?? FM1_COLORS.black; }

  newStar(z = 1) {
    return { x: (Math.random() - 0.5) * 2.4, y: (Math.random() - 0.5) * 1.4 - 0.25, z: 0.05 + z, hue: Math.random() };
  }

  resize() {
    const force = +new URLSearchParams(location.search).get('dpr');   // (?dpr=1: for screenshots)
    const dpr = force || Math.min(2, window.devicePixelRatio || 1), r = this.c.getBoundingClientRect();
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
    const dt = Math.min(0.1, (perfNow - this.last) / 1000); this.last = perfNow;
    const b = game.beatAt(perfNow), f = game.fullness;
    const pulse = b >= 0 ? Math.exp(-(b - Math.floor(b)) * 5) : 0;
    const th = song.def.theme ?? { hues: [260, 190], corona: 280 };
    const fever = f >= 0.86;
    this.zones = song.match === 'zones';
    const an = game.e.analyser;
    if (an) { an.getByteFrequencyData(game.e.spectrum); this.spec = game.e.spectrum; }

    const ms = game.milestone, msAge = ms ? perfNow - ms.at : 1e9;
    const shake = msAge < 260 ? (1 - msAge / 260) * 7 : 0;
    g.save();
    if (shake) g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    this.drawSky(th, f, pulse, dt, b, perfNow);
    this.drawHighway(game, b, spb, f, pulse, fever, th, perfNow);
    this.drawBody(th, f, pulse);
    this.drawKeys(game, b, perfNow);
    this.drawWings(game, b, f, pulse, fever, th, perfNow);
    this.drawNotes(game, b, spb, perfNow);
    this.spawnFromFlashes(game);
    this.drawParticles(dt);
    this.drawJudgements(game, perfNow);
    this.drawBanners(game, th, perfNow);
    this.drawHud(game, b, pulse, th);
    g.restore();

    if (msAge < 1400) this.drawMilestone(ms, msAge, th);
  }

  // --------------------------------------------------------------------------------- the sky ---
  drawSky(th, f, pulse, dt, b, now) {
    const { g, w: W, h: H, vx, vy } = this;
    const [h1, h2] = th.hues, hc = th.corona;
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, `hsl(${h1}, 70%, ${5 + f * 9}%)`);
    sky.addColorStop(0.4, `hsl(${(h1 + h2) / 2}, 80%, ${9 + f * 14}%)`);
    sky.addColorStop(1, `hsl(${h2}, 85%, ${6 + f * 12}%)`);
    g.fillStyle = sky; g.fillRect(-10, -10, W + 20, H + 20);

    this.add(() => {
      // nebula clouds drifting, brighter as the music fills
      for (const c of this.clouds) {
        c.x += c.vx * dt; if (c.x < -0.3) c.x = 1.3; if (c.x > 1.3) c.x = -0.3;
        const hue = [h1, h2, hc][c.hue];
        this.glow(c.x * W, c.y * H, c.r * W * (1 + 0.05 * pulse), `hsl(${hue}, 90%, 45%)`, 0.16 + 0.28 * f);
      }
      // a horizon glow
      const hz = g.createLinearGradient(0, vy - H * 0.06, 0, vy + H * 0.12);
      hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(0.5, `hsla(${hc}, 100%, 60%, ${0.12 + 0.25 * f})`); hz.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = hz; g.fillRect(0, vy - H * 0.06, W, H * 0.18);

      // searchlight beams sweeping up from below, switching on as fullness rises
      const beams = Math.max(0, Math.min(4, Math.floor((f - 0.25) * 8)));
      for (let i = 0; i < beams; i++) {
        const side = i % 2 ? 1 : -1, bx = side < 0 ? W * (0.05 + i * 0.06) : W * (0.95 - (i - 1) * 0.06);
        const ang = -Math.PI / 2 + side * (0.35 + 0.3 * Math.sin(now / (1700 + i * 300) + i));
        const len = H * 1.1, wdt = 0.07;
        const col = ZONE[i % 4];
        const gr = g.createLinearGradient(bx, H * 0.75, bx + Math.cos(ang) * len, H * 0.75 + Math.sin(ang) * len);
        gr.addColorStop(0, hexA(col, 0.22 + 0.25 * pulse)); gr.addColorStop(1, hexA(col, 0));
        g.fillStyle = gr; g.beginPath(); g.moveTo(bx, H * 0.75);
        g.lineTo(bx + Math.cos(ang - wdt) * len, H * 0.75 + Math.sin(ang - wdt) * len);
        g.lineTo(bx + Math.cos(ang + wdt) * len, H * 0.75 + Math.sin(ang + wdt) * len); g.fill();
      }

      // stars, streaming out of the eclipse; faster as the music fills
      const speed = 0.12 + f * 0.9 + pulse * 0.25 * f;
      for (const s of this.stars) {
        const z0 = s.z;
        s.z -= speed * dt * 0.6;
        if (s.z <= 0.05) Object.assign(s, this.newStar(1));
        const sx = vx + (s.x / s.z) * W * 0.25, sy = vy + (s.y / s.z) * H * 0.25;
        const px = vx + (s.x / z0) * W * 0.25, py = vy + (s.y / z0) * H * 0.25;
        if (sx < -20 || sx > W + 20 || sy < -20 || sy > H) { Object.assign(s, this.newStar(1)); continue; }
        g.strokeStyle = `hsla(${s.hue < 0.5 ? h1 : h2}, 100%, ${75 + s.hue * 20}%, ${Math.min(1, (1.1 - s.z) * 1.2)})`;
        g.lineWidth = Math.max(0.6, 2.2 - s.z * 2);
        g.beginPath(); g.moveTo(px, py); g.lineTo(sx, sy); g.stroke();
      }

      // the eclipse: corona growing with fullness; rays that are the music's spectrum
      const R = H * 0.055, cy = vy - H * 0.01, rot = now / 12000;
      this.glow(vx, cy, R * (2.4 + 3.4 * f) * (1 + 0.12 * pulse), `hsl(${hc}, 100%, 62%)`, 0.55 + 0.45 * f);
      this.glow(vx, cy, R * (1.5 + f) * (1 + 0.08 * pulse), `hsl(${hc + 30}, 100%, 78%)`, 0.85);
      const rays = 64, spec = this.spec;
      for (let i = 0; i < rays; i++) {
        const mirror = i < rays / 2 ? i : rays - 1 - i;                  // symmetric: lows at the top
        const bin = spec ? spec[Math.min(spec.length - 1, Math.floor(Math.pow(mirror / (rays / 2), 1.6) * spec.length * 0.7))] / 255 : 0.3;
        const a = rot - Math.PI / 2 + (i / rays) * Math.PI * 2;
        const len = R * (1.12 + bin * (0.9 + 2.6 * f));
        g.strokeStyle = `hsla(${hc + (mirror / rays) * 160}, 100%, ${62 + bin * 25}%, ${0.35 + 0.6 * bin})`;
        g.lineWidth = Math.max(2, R * 0.07);
        g.beginPath(); g.moveTo(vx + Math.cos(a) * R * 1.05, cy + Math.sin(a) * R * 1.05);
        g.lineTo(vx + Math.cos(a) * len, cy + Math.sin(a) * len); g.stroke();
      }
    });
    const R = H * 0.055, cy = vy - H * 0.01;
    g.fillStyle = '#05040b'; g.beginPath(); g.arc(vx, cy, R, 0, Math.PI * 2); g.fill();
    g.strokeStyle = `hsla(${hc + 30}, 100%, 88%, ${0.7 + 0.3 * pulse})`; g.lineWidth = 2;
    g.beginPath(); g.arc(vx, cy, R, 0, Math.PI * 2); g.stroke();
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
    fl.addColorStop(0, `hsla(${th.hues[0]}, 70%, 12%, 0.3)`); fl.addColorStop(1, `hsla(${th.hues[1]}, 70%, ${9 + 6 * f}%, 0.9)`);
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
        for (let i = 0; i < 11; i++) {
          const since = now - game.keyHits.black[i];
          if (since > 180) continue;
          this.strip(this.bx(i) - k.pitch * 0.3, this.bx(i) + k.pitch * 0.3, k.byc, zNear, look * 1.05);
          g.fillStyle = hexA(BLACK, 0.3 * (1 - since / 180)); g.fill();
        }
      }
      // beat lines rushing in, in the track's colour; bar lines brighter
      for (let beat = Math.ceil(b); beat < b + look / spb + 1; beat++) {
        const z = (beat - b) * spb;
        if (z < zNear) continue;
        const p0 = this.P(L, k.wyc, z), p1 = this.P(R, k.wyc, z), bar = beat % 4 === 0;
        g.strokeStyle = bar ? `hsla(${th.corona}, 100%, 75%, ${0.45 * p0.f + 0.05})` : `hsla(${th.hues[1]}, 100%, 70%, ${0.16 * p0.f})`;
        g.lineWidth = bar ? 2.5 * p0.f + 0.5 : 1;
        g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke();
      }
      // neon edges (rainbow when the music is full)
      for (const side of [-1, 1]) {
        const xb = side < 0 ? L : R, p0 = this.P(xb, k.wyc, look * 1.05), p1 = this.P(xb, k.wyc, zNear);
        const col = fever ? `hsl(${(now / 6 + (side > 0 ? 180 : 0)) % 360}, 100%, 65%)` : side < 0 ? ZONE[0] : ZONE[3];
        g.strokeStyle = col;
        for (const [lw, al] of [[3 + pulse * 3 * f, 0.85], [12, 0.15 + 0.2 * f]]) {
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

  /** Where the upcoming notes will land, lit before they get there. */
  upcoming(game, b) {
    const lit = { white: new Array(16).fill(0), black: new Array(11).fill(0), knob: 0 };
    for (const n of game.song.chart) {
      if (n.beat > b + 1.5) break;
      if (n.judged) continue;
      const a = Math.max(0, Math.min(1, 1 - (n.beat - b) / 1.5));
      if (n.kind === 'turn') { if (b < n.end) lit.knob = Math.max(lit.knob, b >= n.beat ? 1 : a); continue; }
      if (n.row === 'black') {
        if (this.zones) for (let i = 0; i < 11; i++) lit.black[i] = Math.max(lit.black[i], a * 0.6);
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
      const kn = game.knobs[i], since = now - kn.at;
      const glowA = Math.max(this.lit?.knob ?? 0, since < 300 ? 1 - since / 300 : 0);
      this.drawKnob(x, y, r2, `KNOB${i + 1}`, kn.angle, glowA, labelFont(r2 * 0.5));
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

  drawKnob(x, y, r, label, angle, glowA, font) {
    const g = this.g, pal = this.pal;
    if (glowA > 0) this.add(() => this.glow(x, y, r * 3.2, KNOB_C, glowA));
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(x + 1, y + 3, r + 1, 0, Math.PI * 2); g.fill();
    const kg = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    kg.addColorStop(0, shade(pal.knob, 0.25)); kg.addColorStop(1, pal.knob);
    g.fillStyle = kg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = glowA > 0.2 ? KNOB_C : shade(pal.knob, 0.3); g.lineWidth = 1.5;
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

  noteGeom(n, k) {
    const L = k.kbX + k.m, R = k.kbX + k.kbW - k.m, hy = n.row === 'black' ? k.byc : k.wyc;
    if (n.row === 'black') return this.zones ? { xb: (L + R) / 2, wb: R - L, hy } : { xb: this.bx(n.key), wb: k.kw * 0.95, hy };
    return this.zones ? { xb: this.zx(n.zone), wb: 4 * k.pitch * 0.9, hy } : { xb: this.wx(n.key), wb: k.kw * 0.95, hy };
  }

  drawNotes(game, b, spb, now) {
    const { g, k } = this, look = this.lookSec;
    const list = [];
    for (const n of game.song.chart) {
      const z = (n.beat - b) * spb;
      if (z > look) break;
      if (n.kind === 'turn' ? (n.end - b) * spb < -0.3 : z < -0.25) continue;
      if (n.judged && n.judged !== 'miss' && n.kind === 'tap') continue;
      list.push(n);
    }
    for (let i = list.length - 1; i >= 0; i--) {     // far to near
      const n = list[i], z = (n.beat - b) * spb, missed = n.judged === 'miss';
      if (n.kind === 'turn') { this.drawTurn(n, b, spb, now); continue; }
      const col = missed ? '#5a5a66' : this.noteColor(n);
      const { xb, wb, hy } = this.noteGeom(n, k);
      const p = this.P(xb, hy, z), ww = wb * p.f;
      const hh = (n.row === 'black' && this.zones ? k.bh * 0.3 : k.kw * 0.42) * p.f;
      const a = missed ? Math.max(0, 0.6 + z * 2) : 1;
      if (!missed) {
        this.add(() => {
          // a light trail behind it, back toward the eclipse
          const pt = this.P(xb, hy, z + 0.16), tw = wb * pt.f * 0.5;
          const tg = g.createLinearGradient(0, pt.y, 0, p.y);
          tg.addColorStop(0, hexA(col, 0)); tg.addColorStop(1, hexA(col, 0.5));
          g.fillStyle = tg; g.beginPath();
          g.moveTo(pt.x - tw / 2, pt.y); g.lineTo(pt.x + tw / 2, pt.y); g.lineTo(p.x + ww * 0.3, p.y); g.lineTo(p.x - ww * 0.3, p.y); g.fill();
          this.glow(p.x, p.y, Math.max(ww, hh) * 0.8, col, 0.65);
        });
      }
      g.globalAlpha = a;
      if (n.row === 'black' && !this.zones) {         // a gem
        g.fillStyle = col; g.beginPath();
        g.moveTo(p.x, p.y - hh * 0.9); g.lineTo(p.x + ww / 2, p.y); g.lineTo(p.x, p.y + hh * 0.9); g.lineTo(p.x - ww / 2, p.y);
        g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath();
        g.moveTo(p.x, p.y - hh * 0.6); g.lineTo(p.x + ww * 0.18, p.y - hh * 0.1); g.lineTo(p.x - ww * 0.18, p.y - hh * 0.1); g.fill();
      } else {
        roundRect(g, p.x - ww / 2, p.y - hh / 2, ww, hh, hh / 2); g.fillStyle = col; g.fill();
        roundRect(g, p.x - ww / 2 + hh * 0.3, p.y - hh / 2 + hh * 0.15, ww - hh * 0.6, hh * 0.28, hh * 0.14);
        g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill();
      }
      g.globalAlpha = 1;
    }
  }

  drawTurn(n, b, spb, now) {
    const { g, k } = this, L = k.kbX + k.m, R = k.kbX + k.kbW - k.m;
    const z0 = Math.max(this.zNear ?? 0, (n.beat - b) * spb), z1 = (n.end - b) * spb;
    if (z1 <= z0) return;
    const active = b >= n.beat && b <= n.end, missed = n.judged === 'miss';
    this.strip(L, R, k.wyc, z0, Math.min(z1, this.lookSec));
    g.fillStyle = missed ? 'rgba(90,90,100,0.3)' : hexA(KNOB_C, active ? 0.42 : 0.26); g.fill();
    g.strokeStyle = missed ? '#666' : KNOB_C; g.lineWidth = 2.5; g.stroke();
    const slices = Math.ceil((n.end - n.beat) / 0.5);
    g.textAlign = 'center';
    for (let s = 0; s < slices; s++) {
      const zz = (n.beat + s * 0.5 + 0.25 - b) * spb;
      if (zz < (this.zNear ?? 0) || zz > this.lookSec) continue;
      const p = this.P((L + R) / 2, k.wyc, zz), on = n.ticks?.has(s);
      const sweep = (((now / 300) * n.dir + s) % 3 + 3) % 3;
      g.fillStyle = on ? '#ffffff' : hexA('#ffe0b8', 0.55 + 0.3 * (sweep < 1 ? 1 : 0));
      g.font = `800 ${Math.round(34 * p.f)}px system-ui`;
      const arrow = n.dir > 0 ? '↻' : '↺';
      for (const off of [-0.3, 0, 0.3]) g.fillText(arrow, p.x + off * (R - L) * p.f, p.y + 12 * p.f);
      if (on) this.add(() => this.glow(p.x, p.y, 70 * p.f, KNOB_C, 0.7));
    }
    if (active) {
      const p = this.P((L + R) / 2, k.wyc, z0);
      g.fillStyle = '#fff'; g.font = `800 ${Math.round(18 + 4 * Math.sin(now / 90))}px system-ui`;
      g.fillText('TURN A KNOB', p.x, p.y - 26);
    }
  }

  // ------------------------------------------------------------------------- hits and sparkle ---
  flashPos(fl) {
    const k = this.k;
    if (fl.row === 'knob') return { x: this.w / 2, y: k.wyc - 30 };
    if (fl.row === 'black') return { x: this.zones ? this.w / 2 : this.bx(fl.key), y: k.byc };
    return { x: this.zones ? this.zx(fl.zone) : this.wx(fl.key), y: k.wyc };
  }
  flashColor(fl) { return fl.row === 'knob' ? KNOB_C : fl.row === 'black' ? BLACK : ZONE[this.zones ? fl.zone : fl.key >> 2]; }

  spawnFromFlashes(game) {
    for (const fl of game.flashes) {
      if (fl.at <= this.seenFlash) continue;
      this.seenFlash = fl.at;
      if (fl.j === 'miss') continue;
      const { x, y } = this.flashPos(fl), col = this.flashColor(fl);
      const n = fl.j === 'perfect' ? 34 : fl.j === 'good' ? 22 : 12;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * (fl.j === 'perfect' ? 520 : 320);
        this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, life: 1, decay: 1.1 + Math.random() * 1.2,
          col: i % 4 === 0 ? (fl.j === 'perfect' ? GOLD : '#ffffff') : col, r: 2 + Math.random() * 3 });
      }
      this.particles.push({ ring: true, x, y, life: 1, decay: 2.6, col: J_COLOR[fl.j], r: 8 });
      if (fl.j === 'perfect') this.particles.push({ column: true, x, y, life: 1, decay: 3, col });   // a beam up the lane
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
      g.font = `900 ${Math.round((fl.j === 'perfect' ? 26 : 21) * pop)}px system-ui`;
      g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,0.55)';
      const yy = y - this.k.trayH * 0.6 - age * 0.06;
      g.strokeText(J_WORD[fl.j], x, yy);
      g.fillStyle = J_COLOR[fl.j]; g.fillText(J_WORD[fl.j], x, yy);
      if (fl.j === 'good' || fl.j === 'ok') {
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

  drawHud(game, b, pulse, th) {
    const { g, w: W, h: H } = this;
    g.textAlign = 'left';
    g.font = '900 30px system-ui'; g.fillStyle = '#fff';
    g.fillText(Math.round(game.score).toLocaleString(), 24, 44);
    g.font = '600 12px system-ui'; g.fillStyle = 'rgba(255,255,255,0.65)';
    const c = game.counts;
    g.fillText(`PERFECT ${c.perfect}   GOOD ${c.good}   OK ${c.ok}   MISS ${c.miss}`, 24, 64);
    g.fillText(`${game.song.def.title} · ${game.song.level.toUpperCase()} · Esc to leave`, 24, 82);
    if (game.combo >= 10) {
      const s = 1 + pulse * 0.08;
      g.textAlign = 'center';
      g.font = `900 ${Math.round(56 * s)}px system-ui`;
      g.fillStyle = `hsla(${th.corona}, 100%, 82%, 0.92)`;
      g.fillText(game.combo, W / 2, H * 0.42);
      g.font = '800 13px system-ui'; g.fillStyle = 'rgba(255,255,255,0.7)';
      g.fillText('COMBO', W / 2, H * 0.42 + 20);
    }
    if (b < 0) {
      g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 40px system-ui';
      g.fillText(game.song.def.title, W / 2, H * 0.36);
      g.font = '600 16px system-ui'; g.fillStyle = 'rgba(255,255,255,0.75)';
      g.fillText(`${game.song.def.genre} · ${game.song.bpm} BPM · ${game.song.level}`, W / 2, H * 0.36 + 28);
      const n = Math.ceil(-b);
      if (n <= 4) { g.font = '900 64px system-ui'; g.fillStyle = `hsl(${th.corona}, 100%, 75%)`; g.fillText(n, W / 2, H * 0.52); }
    }
  }

  drawMilestone(ms, age, th) {
    const { g, w: W, h: H } = this, t = age / 1400;
    if (age < 220) { g.fillStyle = `rgba(255,255,255,${0.28 * (1 - age / 220)})`; g.fillRect(0, 0, W, H); }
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
}

export function roundRect(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function hexA(c, a) {
  if (!c.startsWith('#')) c = hslToHex(c);
  const n = parseInt(c.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${Math.max(0, Math.min(1, a))})`;
}

/** "hsl(h, s%, l%)" -> "#rrggbb" (the glow sprites and hexA want hex). */
function hslToHex(s) {
  const m = /hsla?\(\s*([-\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%/.exec(s);
  if (!m) return '#ffffff';
  const h = (((+m[1] % 360) + 360) % 360) / 360, sat = +m[2] / 100, l = +m[3] / 100;
  const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat, p = 2 * l - q;
  const ch = (t) => {
    t = (t + 1) % 1;
    const v = t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
    return Math.round(v * 255).toString(16).padStart(2, '0');
  };
  return `#${ch(h + 1 / 3)}${ch(h)}${ch(h - 1 / 3)}`;
}
