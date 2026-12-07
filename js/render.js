// The picture: an eclipse on the horizon, a highway pouring out of it, and the whole FM-1 at the bottom with
// the highway landing on its real keys. The FM-1's top panel is split into two wings that lean along the
// highway's edges (the screen, MASTER, SELECT, PRESETS, ALGORITHM and OCT on the left; the four knobs and the
// twelve buttons on the right), so the lanes stay clear and every key sits where it sits on the instrument.
//
// Colour and flash are the point (DESIGN.md): fullness drives the corona, the stars, the sky and the lights.

import { BLACK_AFTER } from './song.js';

const ZONE = ['#2ee6ff', '#6bff5e', '#ffd23f', '#ff4fb0'];     // white keys 1-4, 5-8, 9-12, 13-16
const BLACK = '#b56bff', KNOB_C = '#ff9a2e', GOLD = '#fff3a0';
const J_COLOR = { perfect: '#fff3a0', good: '#7ff0ff', ok: '#c7a6ff', miss: '#ff5d7a' };
const J_WORD = { perfect: 'PERFECT', good: 'GOOD', ok: 'OK', miss: 'MISS' };
const BODY = '#262836', BODY_EDGE = '#3a3d52', TRAY = '#181a24', KEY_W = '#d9dae2', KEY_B = '#b9bac6';
const BTN_NAMES = ['FX', 'SEL', 'ENV', 'LFO', 'EDIT', 'GLO', 'HOME', 'SAVE', 'ARP', 'SEQ', 'PLAY', 'REC'];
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
    this.last = performance.now();
  }

  newStar(z = 1) {
    return { x: (Math.random() - 0.5) * 2.4, y: (Math.random() - 0.5) * 1.4 - 0.25, z: 0.05 + z, hue: Math.random() };
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), r = this.c.getBoundingClientRect();
    this.c.width = Math.round(r.width * dpr); this.c.height = Math.round(r.height * dpr);
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = (this.w = r.width), H = (this.h = r.height);

    // The keybed: 16 white pills in front, 11 black behind, as on the FM-1.
    const kbW = Math.min(W * 0.94, H * 1.9), kbX = (W - kbW) / 2;
    const trayTop = H * 0.79, trayH = H * 0.185, m = kbW * 0.012, pitch = (kbW - 2 * m) / 16;
    this.k = {
      kbW, kbX, trayTop, trayH, m, pitch, kw: pitch * 0.78,
      by: trayTop + trayH * 0.07, bh: trayH * 0.3,
      wy: trayTop + trayH * 0.42, wh: trayH * 0.5,
    };
    const k = this.k;
    k.byc = k.by + k.bh / 2; k.wyc = k.wy + k.wh / 2;
    this.vx = W / 2; this.vy = H * 0.1;
    this.wingTop = H * 0.4;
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

  // ------------------------------------------------------------------------------------------ frame ---
  draw(game, perfNow) {
    const { g, w: W, h: H } = this, song = game.song, spb = song.spb;
    const dt = Math.min(0.1, (perfNow - this.last) / 1000); this.last = perfNow;
    const b = game.beatAt(perfNow), f = game.fullness;
    const pulse = b >= 0 ? Math.exp(-(b - Math.floor(b)) * 5) : 0;
    const th = song.def.theme ?? { hues: [260, 190], corona: 280 };
    const fever = f >= 0.86;
    this.zones = song.match === 'zones';

    // shake: combo milestones
    const ms = game.milestone, msAge = ms ? perfNow - ms.at : 1e9;
    const shake = msAge < 260 ? (1 - msAge / 260) * 7 : 0;
    g.save();
    if (shake) g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    this.drawSky(th, f, pulse, dt, perfNow);
    this.drawHighway(game, b, spb, f, pulse, fever, perfNow);
    this.drawBody(th, f, pulse);
    this.drawKeys(game, b, spb, perfNow);
    this.drawWings(game, b, f, pulse, fever, th, perfNow);
    this.drawNotes(game, b, spb, perfNow);
    this.spawnFromFlashes(game, perfNow);
    this.drawParticles(dt);
    this.drawJudgements(game, perfNow);
    this.drawBanners(game, th, perfNow);
    this.drawHud(game, b, pulse, th, perfNow);
    g.restore();

    if (msAge < 1400) this.drawMilestone(ms, msAge, th);
  }

  // --------------------------------------------------------------------------------- the sky ---
  drawSky(th, f, pulse, dt, now) {
    const { g, w: W, h: H, vx, vy } = this;
    const [h1, h2] = th.hues;
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, `hsl(${h1}, 70%, ${4 + f * 9}%)`);
    sky.addColorStop(0.35, `hsl(${(h1 + h2) / 2}, 75%, ${7 + f * 14}%)`);
    sky.addColorStop(1, `hsl(${h2}, 80%, ${5 + f * 10}%)`);
    g.fillStyle = sky; g.fillRect(-10, -10, W + 20, H + 20);

    // stars, streaming out of the eclipse; faster as the music fills
    g.globalCompositeOperation = 'lighter';
    const speed = 0.12 + f * 0.9 + pulse * 0.25 * f;
    for (const s of this.stars) {
      const z0 = s.z;
      s.z -= speed * dt * 0.6;
      if (s.z <= 0.05) Object.assign(s, this.newStar(1));
      const sx = vx + (s.x / s.z) * W * 0.25, sy = vy + (s.y / s.z) * H * 0.25;
      const px = vx + (s.x / z0) * W * 0.25, py = vy + (s.y / z0) * H * 0.25;
      if (sx < -20 || sx > W + 20 || sy < -20 || sy > H) { Object.assign(s, this.newStar(1)); continue; }
      const a = Math.min(1, (1.1 - s.z) * 1.2);
      g.strokeStyle = `hsla(${s.hue < 0.5 ? h1 : h2}, 100%, ${75 + s.hue * 20}%, ${a})`;
      g.lineWidth = Math.max(0.6, 2.2 - s.z * 2);
      g.beginPath(); g.moveTo(px, py); g.lineTo(sx, sy); g.stroke();
    }

    // the eclipse: a dark moon, its corona growing with fullness, breathing with the beat
    const R = H * 0.055, cy = vy - H * 0.01, hue = th.corona, rot = now / 9000;
    this.glow(vx, cy, R * (2.4 + 3.2 * f) * (1 + 0.12 * pulse), `hsl(${hue}, 100%, 62%)`, 0.55 + 0.45 * f);
    this.glow(vx, cy, R * (1.5 + f) * (1 + 0.08 * pulse), `hsl(${hue + 30}, 100%, 78%)`, 0.8);
    const rays = 36;
    for (let i = 0; i < rays; i++) {
      const a = rot * (i % 2 ? 1 : -1.3) + (i / rays) * Math.PI * 2;
      const len = R * (1.25 + (0.6 + 2.4 * f) * (0.5 + 0.5 * Math.sin(i * 7.3 + now / 600))) * (1 + 0.2 * pulse);
      g.fillStyle = `hsla(${hue + (i % 3) * 20}, 100%, 75%, ${0.18 + 0.4 * f})`;
      g.beginPath();
      g.moveTo(vx + Math.cos(a - 0.03) * R, cy + Math.sin(a - 0.03) * R);
      g.lineTo(vx + Math.cos(a) * len, cy + Math.sin(a) * len);
      g.lineTo(vx + Math.cos(a + 0.03) * R, cy + Math.sin(a + 0.03) * R);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#05040b'; g.beginPath(); g.arc(vx, cy, R, 0, Math.PI * 2); g.fill();
    g.strokeStyle = `hsla(${hue + 30}, 100%, 88%, ${0.7 + 0.3 * pulse})`; g.lineWidth = 2;
    g.beginPath(); g.arc(vx, cy, R, 0, Math.PI * 2); g.stroke();
  }

  // ----------------------------------------------------------------------------- the highway ---
  strip(x0, x1, hy, z0, z1) {
    const a = this.P(x0, hy, z0), b2 = this.P(x1, hy, z0), c = this.P(x1, hy, z1), d = this.P(x0, hy, z1);
    const g = this.g;
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b2.x, b2.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath();
  }

  drawHighway(game, b, spb, f, pulse, fever, now) {
    const { g, k } = this, look = this.lookSec, L = k.kbX, R = k.kbX + k.kbW;
    const near = (k.trayTop - this.vy) / (k.wyc - this.vy);           // where the highway meets the keybed
    const zNear = (1 / near - 1) * look / 9;
    // floor
    this.strip(L, R, k.wyc, zNear, look * 1.05);
    const fl = g.createLinearGradient(0, this.vy, 0, k.trayTop);
    fl.addColorStop(0, 'rgba(10,8,24,0.2)'); fl.addColorStop(1, 'rgba(8,6,20,0.88)');
    g.fillStyle = fl; g.fill();

    g.globalCompositeOperation = 'lighter';
    const match = game.song.match;
    if (match === 'zones') {                     // four coloured zones over the white keys
      for (let z = 0; z < 4; z++) {
        const x0 = k.kbX + k.m + z * 4 * k.pitch, x1 = x0 + 4 * k.pitch;
        const hit = Math.max(...game.keyHits.white.slice(z * 4, z * 4 + 4));
        const since = now - hit;
        this.strip(x0 + 3, x1 - 3, k.wyc, zNear, look * 1.05);
        const zg = g.createLinearGradient(0, this.vy, 0, k.trayTop);
        const a = 0.1 + 0.06 * f + pulse * 0.05 + (since < 180 ? 0.3 * (1 - since / 180) : 0);
        zg.addColorStop(0, hexA(ZONE[z], a * 0.3)); zg.addColorStop(1, hexA(ZONE[z], a));
        g.fillStyle = zg; g.fill();
      }
    } else {                                     // exact keys: a guide per white key
      for (let i = 0; i < 16; i++) {
        const since = now - game.keyHits.white[i];
        this.strip(this.wx(i) - k.pitch * 0.45, this.wx(i) + k.pitch * 0.45, k.wyc, zNear, look * 1.05);
        g.fillStyle = hexA(ZONE[i >> 2], 0.035 + (since < 180 ? 0.3 * (1 - since / 180) : 0));
        g.fill();
      }
      for (let i = 0; i < 11; i++) {
        const since = now - game.keyHits.black[i];
        if (since > 180) continue;
        this.strip(this.bx(i) - k.pitch * 0.3, this.bx(i) + k.pitch * 0.3, k.byc, zNear, look * 1.05);
        g.fillStyle = hexA(BLACK, 0.3 * (1 - since / 180)); g.fill();
      }
    }

    // beat lines rushing in; bar lines brighter
    for (let beat = Math.ceil(b); beat < b + look / spb + 1; beat++) {
      const z = (beat - b) * spb;
      if (z < zNear) continue;
      const p0 = this.P(L, k.wyc, z), p1 = this.P(R, k.wyc, z);
      const bar = beat % 4 === 0;
      g.strokeStyle = bar ? `rgba(255,255,255,${0.35 * p0.f + 0.05})` : `rgba(255,255,255,${0.12 * p0.f})`;
      g.lineWidth = bar ? 2 * p0.f + 0.5 : 1;
      g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke();
    }

    // neon edges (rainbow when the music is full)
    for (const side of [-1, 1]) {
      const xb = side < 0 ? L : R, p0 = this.P(xb, k.wyc, look * 1.05), p1 = this.P(xb, k.wyc, zNear);
      const col = fever ? `hsl(${(now / 6 + (side > 0 ? 180 : 0)) % 360}, 100%, 65%)` : side < 0 ? ZONE[0] : ZONE[3];
      g.strokeStyle = col; g.lineWidth = 3 + pulse * 3 * f;
      g.globalAlpha = 0.8;
      g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke();
      g.lineWidth = 10; g.globalAlpha = 0.15 + 0.2 * f;
      g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke();
      g.globalAlpha = 1;
    }
    g.globalCompositeOperation = 'source-over';
    this.zNear = zNear;
  }

  // ---------------------------------------------------------------------------- the FM-1 body ---
  wingPath(side) {
    const { g, k, h: H } = this, y0 = this.wingTop, y1 = k.trayTop + 4, gap = 10;
    const outer = side < 0 ? k.kbX - k.m * 1.5 : k.kbX + k.kbW + k.m * 1.5;
    const in0 = this.edgeX(y0, side) - side * gap, in1 = this.edgeX(y1, side) - side * gap;
    g.beginPath();
    g.moveTo(outer, y0 + 30 * 0); g.lineTo(in0, y0); g.lineTo(in1, y1); g.lineTo(outer, y1); g.closePath();
    void H;
  }

  drawBody(th, f, pulse) {
    const { g, k, h: H } = this;
    const x0 = k.kbX - k.m * 1.5, x1 = k.kbX + k.kbW + k.m * 1.5, y1 = H * 0.992;
    const rim = `hsl(${th.hues[1]}, 100%, ${55 + 15 * pulse}%)`;
    for (const side of [-1, 1]) {
      this.wingPath(side);
      g.fillStyle = BODY; g.fill();
      g.strokeStyle = BODY_EDGE; g.lineWidth = 2; g.stroke();
    }
    roundRect(g, x0, k.trayTop - k.trayH * 0.06, x1 - x0, y1 - k.trayTop + k.trayH * 0.06, 22);
    g.fillStyle = BODY; g.fill();
    // a rim light in the track's colour, brighter as the music fills
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = rim; g.globalAlpha = 0.25 + 0.5 * f; g.lineWidth = 2; g.stroke();
    for (const side of [-1, 1]) { this.wingPath(side); g.stroke(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    roundRect(g, k.kbX, k.trayTop, k.kbW, k.trayH * 0.97, 16);
    g.fillStyle = TRAY; g.fill();
  }

  /** Where the upcoming notes will land, lit before they get there. */
  upcoming(game, b, spb) {
    const lit = { white: new Array(16).fill(0), black: new Array(11).fill(0), knob: 0 };
    const zones = game.song.match === 'zones';
    for (const n of game.song.chart) {
      if (n.beat > b + 1.5) break;
      if (n.judged) continue;
      const a = Math.max(0, Math.min(1, 1 - (n.beat - b) / 1.5));
      if (n.kind === 'turn') { if (b > n.beat - 1.5 && b < n.end) lit.knob = Math.max(lit.knob, b >= n.beat ? 1 : a); continue; }
      if (n.row === 'black') {
        if (zones) for (let i = 0; i < 11; i++) lit.black[i] = Math.max(lit.black[i], a * 0.6);
        else lit.black[n.key] = Math.max(lit.black[n.key], a);
      } else if (zones) for (let i = n.zone * 4; i < n.zone * 4 + 4; i++) lit.white[i] = Math.max(lit.white[i], a);
      else lit.white[n.key] = Math.max(lit.white[n.key], a);
    }
    void spb;
    return lit;
  }

  drawKeys(game, b, spb, now) {
    const { g, k } = this, lit = (this.lit = this.upcoming(game, b, spb));
    const labels = game.lastSrc === 'key';
    const key = (x, y, w, h, base, color, litA, hitAge, label) => {
      const down = hitAge < 120;
      roundRect(g, x - w / 2, y + (down ? 2 : 0), w, h, w / 2);
      g.fillStyle = base; g.fill();
      if (litA > 0) { g.fillStyle = hexA(color, 0.25 + 0.55 * litA); g.fill(); }
      if (hitAge < 350) {
        const a = 1 - hitAge / 350;
        g.fillStyle = hexA('#ffffff', 0.7 * a); g.fill();
        g.globalCompositeOperation = 'lighter';
        this.glow(x, y + h / 2, w * 1.6, color, a);
        g.globalCompositeOperation = 'source-over';
      }
      if (litA > 0.6) {
        g.globalCompositeOperation = 'lighter';
        this.glow(x, y + h / 2, w * 1.1, color, (litA - 0.6) * 1.5);
        g.globalCompositeOperation = 'source-over';
      }
      if (labels && w > 22) {
        g.fillStyle = 'rgba(20,20,30,0.55)'; g.font = `600 ${Math.round(w * 0.32)}px system-ui`; g.textAlign = 'center';
        g.fillText(label, x, y + h - w * 0.35);
      }
    };
    for (let i = 0; i < 11; i++) key(this.bx(i), k.by, k.kw, k.bh, KEY_B, BLACK, lit.black[i], now - game.keyHits.black[i], BLACK_KEYS[i]);
    for (let i = 0; i < 16; i++) key(this.wx(i), k.wy, k.kw, k.wh, KEY_W, ZONE[i >> 2], lit.white[i], now - game.keyHits.white[i], WHITE_KEYS[i]);
    // zone markers along the front edge
    if (game.song.match === 'zones') {
      for (let z = 0; z < 4; z++) {
        const x0 = k.kbX + k.m + z * 4 * k.pitch + 6;
        g.fillStyle = hexA(ZONE[z], 0.85);
        roundRect(g, x0, k.wy + k.wh + 4, 4 * k.pitch - 12, 4, 2); g.fill();
      }
    }
  }

  // --------------------------------------------------------------------------------- the wings ---
  drawWings(game, b, f, pulse, fever, th, now) {
    const { g, k, h: H } = this, y0 = this.wingTop;
    const leftOuter = k.kbX - k.m * 1.5 + 14, rightOuter = k.kbX + k.kbW + k.m * 1.5 - 14;
    const roomL = (y) => this.edgeX(y, -1) - 20 - leftOuter, roomR = (y) => rightOuter - (this.edgeX(y, 1) + 20);

    // LEFT: the screen, then MASTER SELECT / PRESETS ALGORITHM, then OCT- OCT+
    const s = Math.min(H * 0.2, roomL(y0 + H * 0.2) * 0.62);
    const sx = leftOuter + 4, sy = y0 + H * 0.025;
    this.drawScreen(game, sx, sy, s, f, pulse, th, now);
    const kr = Math.min(H * 0.026, s * 0.13);
    const kx0 = sx + s + kr * 2.2, ky0 = sy + kr * 2;
    const leftKnobs = [['MASTER', 0, 0], ['SELECT', 1, 0], ['PRESETS', 0, 1], ['ALGO', 1, 1]];
    for (const [name, cx, cy] of leftKnobs) {
      const x = kx0 + cx * kr * 3.2, y = ky0 + cy * kr * 3.4;
      if (x + kr < this.edgeX(y, -1) - 12) this.drawKnob(x, y, kr, name, 0, 0, th);
    }
    const oy = sy + s + H * 0.03, ow = Math.min(s * 0.42, roomL(oy + 20) * 0.45);
    if (ow > 18) ['OCT-', 'OCT+'].forEach((t, i) => this.drawButton(sx + i * (ow + 8), oy, ow, H * 0.035, t, 0, '#888'));

    // RIGHT: K1-K4, then the two rows of six buttons
    const r2 = Math.min(H * 0.028, roomR(y0 + H * 0.05) / 9.5);
    for (let i = 0; i < 4; i++) {
      const x = rightOuter - r2 * 1.6 - (3 - i) * r2 * 3.1, y = y0 + H * 0.05;
      const kn = game.knobs[i], since = now - kn.at;
      const glowA = Math.max(this.lit?.knob ?? 0, since < 300 ? 1 - since / 300 : 0);
      this.drawKnob(x, y, r2, `K${i + 1}`, kn.angle, glowA, th);
    }
    const by0 = y0 + H * 0.11, bh = H * 0.04;
    const room = roomR(by0 + bh * 2.4);
    const bw = Math.min(H * 0.05, (room - 5 * 6) / 6), step = Math.floor(b * 2);
    const nLit = fever ? 12 : 1 + Math.floor(f * 4);
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 6; i++) {
        const idx = r * 6 + i, x = rightOuter - (6 - i) * (bw + 6) + 6, y = by0 + r * (bh + 8);
        // a light chase running round the twelve buttons on the eighth notes
        const pos = (idx < 6 ? idx : 17 - idx), d = ((step - pos) % 12 + 12) % 12;
        let a = b >= 0 && d < nLit ? 1 - d / Math.max(1, nLit) : 0;
        if (fever) a = 0.5 + 0.5 * pulse;
        const col = fever ? `hsl(${(idx * 30 + now / 5) % 360}, 100%, 62%)` : ZONE[idx % 4];
        this.drawButton(x, y, bw, bh, BTN_NAMES[idx], a, col);
      }
    }
  }

  drawKnob(x, y, r, label, angle, glowA, th) {
    const g = this.g;
    if (glowA > 0) { g.globalCompositeOperation = 'lighter'; this.glow(x, y, r * 3, KNOB_C, glowA); g.globalCompositeOperation = 'source-over'; }
    g.fillStyle = '#14151c'; g.beginPath(); g.arc(x, y, r + 4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#101117'; g.strokeStyle = glowA > 0.2 ? KNOB_C : '#3c3f4c'; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = glowA > 0.2 ? '#fff' : '#d9d8e6'; g.lineWidth = Math.max(2, r * 0.12); g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x + Math.sin(angle) * r * 0.35, y - Math.cos(angle) * r * 0.35);
    g.lineTo(x + Math.sin(angle) * r * 0.8, y - Math.cos(angle) * r * 0.8); g.stroke();
    if (r > 12) {
      g.fillStyle = 'rgba(230,229,240,0.6)'; g.font = `600 ${Math.max(9, Math.round(r * 0.42))}px system-ui`; g.textAlign = 'center';
      g.fillText(label, x, y - r - 7);
    }
    void th;
  }

  drawButton(x, y, w, h, label, a, color) {
    const g = this.g;
    roundRect(g, x, y, w, h, Math.min(8, h * 0.25));
    g.fillStyle = '#20222d'; g.fill();
    if (a > 0) {
      g.fillStyle = hexA(color, 0.35 * a); g.fill();
      g.globalCompositeOperation = 'lighter';
      this.glow(x + w / 2, y + h / 2, Math.max(w, h) * 1.1, color, a * 0.9);
      g.globalCompositeOperation = 'source-over';
      roundRect(g, x, y, w, h, Math.min(8, h * 0.25));
    }
    g.strokeStyle = a > 0.3 ? color : '#434656'; g.lineWidth = 1.5; g.stroke();
    if (w > 26) {
      g.fillStyle = a > 0.3 ? '#fff' : 'rgba(230,229,240,0.55)'; g.font = `600 ${Math.max(9, Math.round(h * 0.3))}px system-ui`;
      g.textAlign = 'center'; g.fillText(label, x + w / 2, y + h / 2 + h * 0.11);
    }
  }

  /** The FM-1's own 240x240 screen, drawn: the combo, and fullness as a ring. */
  drawScreen(game, x, y, s, f, pulse, th, now) {
    const g = this.g;
    roundRect(g, x - 6, y - 6, s + 12, s + 12, s * 0.1); g.fillStyle = '#08080d'; g.fill();
    roundRect(g, x, y, s, s, s * 0.06); g.fillStyle = '#0d0c18'; g.fill();
    const cx = x + s / 2, cy = y + s * 0.52, R = s * 0.36;
    g.lineWidth = s * 0.06; g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
    const ring = g.createLinearGradient(cx - R, cy + R, cx + R, cy - R);
    ring.addColorStop(0, `hsl(${th.hues[0]}, 100%, 60%)`); ring.addColorStop(1, `hsl(${th.corona}, 100%, 70%)`);
    g.strokeStyle = ring;
    g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.01, f)); g.stroke();
    g.globalCompositeOperation = 'lighter';
    const a = -Math.PI / 2 + Math.PI * 2 * f;
    this.glow(cx + Math.cos(a) * R, cy + Math.sin(a) * R, s * 0.12 * (1 + pulse * 0.5), `hsl(${th.corona}, 100%, 70%)`, 0.9);
    g.globalCompositeOperation = 'source-over';
    g.textAlign = 'center'; g.fillStyle = '#fff';
    g.font = `800 ${Math.round(s * 0.24 * (1 + pulse * 0.06))}px system-ui`;
    g.fillText(game.combo, cx, cy + s * 0.07);
    g.font = `600 ${Math.round(s * 0.075)}px system-ui`; g.fillStyle = 'rgba(255,255,255,0.6)';
    g.fillText('COMBO', cx, cy + s * 0.17);
    g.fillText(`${Math.round(f * 100)}% FULL`, cx, y + s * 0.11);
    // the layers playing, as dots
    const st = game.seq.states(), dw = s * 0.07;
    st.forEach((l, i) => {
      g.fillStyle = l.on ? `hsl(${th.hues[i % 2]}, 100%, 65%)` : 'rgba(255,255,255,0.12)';
      g.beginPath(); g.arc(cx + (i - (st.length - 1) / 2) * dw * 1.5, y + s * 0.94, dw / 2, 0, Math.PI * 2); g.fill();
    });
    void now;
  }

  // ---------------------------------------------------------------------------------- the notes ---
  /** A note's colour: the colour of the keys it lands on (zones: its zone; exact: its key's group of four). */
  noteColor(n, zones) { return n.row === 'black' ? BLACK : ZONE[zones ? n.zone : n.key >> 2]; }

  drawNotes(game, b, spb, now) {
    const { g, k } = this, look = this.lookSec, zones = game.song.match === 'zones';
    const L = k.kbX + k.m, R = k.kbX + k.kbW - k.m;
    const list = [];
    for (const n of game.song.chart) {
      const z = (n.beat - b) * spb;
      if (z > look) break;
      if (n.kind === 'turn' ? (n.end - b) * spb < -0.3 : z < -0.25) continue;
      if (n.judged && n.judged !== 'miss' && n.kind === 'tap') continue;
      list.push(n);
    }
    // far to near
    for (let i = list.length - 1; i >= 0; i--) {
      const n = list[i], z = (n.beat - b) * spb;
      const missed = n.judged === 'miss';
      if (n.kind === 'turn') { this.drawTurn(n, b, spb, now); continue; }
      const col = missed ? '#5a5a66' : this.noteColor(n, zones);
      let xb, wb, hy = n.row === 'black' ? k.byc : k.wyc;
      if (n.row === 'black') { if (zones) { xb = (L + R) / 2; wb = R - L; } else { xb = this.bx(n.key); wb = k.kw * 0.95; } }
      else if (zones) { xb = this.zx(n.zone); wb = 4 * k.pitch * 0.9; }
      else { xb = this.wx(n.key); wb = k.kw * 0.95; }
      const p = this.P(xb, hy, z), ww = wb * p.f;
      const hh = (n.row === 'black' && zones ? k.bh * 0.28 : k.kw * 0.42) * p.f;
      const a = missed ? Math.max(0, 0.6 + z * 2) : 1;
      if (!missed) {
        g.globalCompositeOperation = 'lighter';
        this.glow(p.x, p.y, Math.max(ww, hh) * 0.75, col, 0.6 * a);
        g.globalCompositeOperation = 'source-over';
      }
      g.globalAlpha = a;
      if (n.row === 'black' && !zones) {               // a gem
        g.fillStyle = col; g.beginPath();
        g.moveTo(p.x, p.y - hh * 0.9); g.lineTo(p.x + ww / 2, p.y); g.lineTo(p.x, p.y + hh * 0.9); g.lineTo(p.x - ww / 2, p.y);
        g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath();
        g.moveTo(p.x, p.y - hh * 0.6); g.lineTo(p.x + ww * 0.18, p.y - hh * 0.1); g.lineTo(p.x - ww * 0.18, p.y - hh * 0.1); g.fill();
      } else {
        roundRect(g, p.x - ww / 2, p.y - hh / 2, ww, hh, hh / 2); g.fillStyle = col; g.fill();
        roundRect(g, p.x - ww / 2 + hh * 0.3, p.y - hh / 2 + hh * 0.15, ww - hh * 0.6, hh * 0.28, hh * 0.14);
        g.fillStyle = 'rgba(255,255,255,0.7)'; g.fill();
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
    // chevrons sweeping the way to turn, lit by the hand
    const slices = Math.ceil((n.end - n.beat) / 0.5);
    g.textAlign = 'center';
    for (let s = 0; s < slices; s++) {
      const zz = (n.beat + s * 0.5 + 0.25 - b) * spb;
      if (zz < (this.zNear ?? 0) || zz > this.lookSec) continue;
      const p = this.P((L + R) / 2, k.wyc, zz);
      const on = n.ticks?.has(s);
      const sweep = ((now / 300) * n.dir + s) % 3;
      g.fillStyle = on ? '#ffffff' : hexA('#ffe0b8', 0.55 + 0.3 * (sweep < 1 ? 1 : 0));
      g.font = `800 ${Math.round(34 * p.f)}px system-ui`;
      const arrow = n.dir > 0 ? '↻' : '↺';
      for (const off of [-0.3, 0, 0.3]) g.fillText(arrow, p.x + off * (R - L) * p.f, p.y + 12 * p.f);
      if (on) { g.globalCompositeOperation = 'lighter'; this.glow(p.x, p.y, 70 * p.f, KNOB_C, 0.7); g.globalCompositeOperation = 'source-over'; }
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

  spawnFromFlashes(game, now) {
    for (const fl of game.flashes) {
      if (fl.at <= this.seenFlash) continue;
      this.seenFlash = fl.at;
      if (fl.j === 'miss') continue;
      const { x, y } = this.flashPos(fl);
      const col = fl.row === 'knob' ? KNOB_C : fl.row === 'black' ? BLACK : ZONE[game.song.match === 'zones' ? fl.zone : fl.key >> 2];
      const n = fl.j === 'perfect' ? 34 : fl.j === 'good' ? 22 : 12;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * (fl.j === 'perfect' ? 520 : 320);
        this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, life: 1, decay: 1.1 + Math.random() * 1.2,
          col: i % 4 === 0 ? (fl.j === 'perfect' ? GOLD : '#ffffff') : col, r: 2 + Math.random() * 3 });
      }
      this.particles.push({ ring: true, x, y, life: 1, decay: 2.6, col: J_COLOR[fl.j], r: 8 });
    }
    void now;
  }

  drawParticles(dt) {
    const g = this.g;
    g.globalCompositeOperation = 'lighter';
    for (const p of this.particles) {
      p.life -= p.decay * dt;
      if (p.life <= 0) continue;
      if (p.ring) {
        p.r += 380 * dt;
        g.strokeStyle = hexA(p.col, p.life); g.lineWidth = 4 * p.life;
        g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * 0.45, 0, 0, Math.PI * 2); g.stroke();
        continue;
      }
      p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985;
      this.glow(p.x, p.y, p.r * 3.5, p.col, p.life);
    }
    g.globalCompositeOperation = 'source-over';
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
      const yy = y - this.k.trayH * 0.55 - age * 0.06;
      g.strokeText(J_WORD[fl.j], x, yy);
      g.fillStyle = J_COLOR[fl.j]; g.fillText(J_WORD[fl.j], x, yy);
      if (fl.j === 'good' || fl.j === 'ok') {
        g.font = '700 12px system-ui'; g.fillStyle = 'rgba(255,255,255,0.75)';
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
        g.font = '900 30px system-ui';
        g.fillStyle = `hsl(${th.corona + i * 40}, 100%, 72%)`;
        g.globalCompositeOperation = 'lighter';
        this.glow(x, y - 10, 120, `hsl(${th.corona}, 100%, 60%)`, 0.5 * (1 - t));
        g.globalCompositeOperation = 'source-over';
      } else {
        g.font = '600 18px system-ui'; g.fillStyle = 'rgba(255,255,255,0.55)';
      }
      g.fillText(bn.text, x, y);
      g.globalAlpha = 1;
    });
  }

  drawHud(game, b, pulse, th, now) {
    const { g, w: W, h: H } = this;
    g.textAlign = 'left';
    g.font = '900 30px system-ui'; g.fillStyle = '#fff';
    g.fillText(Math.round(game.score).toLocaleString(), 24, 44);
    g.font = '600 12px system-ui'; g.fillStyle = 'rgba(255,255,255,0.6)';
    const c = game.counts;
    g.fillText(`PERFECT ${c.perfect}   GOOD ${c.good}   OK ${c.ok}   MISS ${c.miss}`, 24, 64);
    g.fillText(`${game.song.def.title} · ${game.song.level.toUpperCase()} · Esc to leave`, 24, 82);

    if (game.combo >= 10) {                      // the combo, over the highway, breathing with the beat
      const s = 1 + pulse * 0.08;
      g.textAlign = 'center';
      g.font = `900 ${Math.round(56 * s)}px system-ui`;
      g.fillStyle = `hsla(${th.corona}, 100%, 80%, 0.9)`;
      g.fillText(game.combo, W / 2, H * 0.42);
      g.font = '800 13px system-ui'; g.fillStyle = 'rgba(255,255,255,0.65)';
      g.fillText('COMBO', W / 2, H * 0.42 + 20);
    }
    if (b < 0) {
      g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '900 40px system-ui';
      g.fillText(game.song.def.title, W / 2, H * 0.36);
      g.font = '600 16px system-ui'; g.fillStyle = 'rgba(255,255,255,0.7)';
      g.fillText(`${game.song.def.genre} · ${game.song.bpm} BPM · ${game.song.level}`, W / 2, H * 0.36 + 28);
      const n = Math.ceil(-b);
      if (n <= 4) { g.font = '900 64px system-ui'; g.fillStyle = `hsl(${th.corona}, 100%, 75%)`; g.fillText(n, W / 2, H * 0.52); }
    }
    void now;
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

function roundRect(g, x, y, w, h, r) {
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
