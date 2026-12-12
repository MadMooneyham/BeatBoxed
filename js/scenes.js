// Scenes: everything behind the highway and the FM-1. A song picks one in its theme (theme.scene, default
// 'eclipse') and colours it with theme.hues and theme.corona. The game draws the highway and the FM-1 on top,
// so a scene is free to be anything. The ones made for particular songs are in scenes-themed.js; the player can
// choose another for any song (themeOf, below).
//
// A scene is a class: new Scene(renderer), then draw(s) every frame with
//   s = { th: the theme, f: fullness 0..1, pulse: the beat (1 on it, falling), dt: seconds since the last
//         frame, now: ms, spec: the music's spectrum (0..255 per band, lows first) or null }
// and the renderer's helpers: r.g (the 2D context), r.w, r.h, r.vx, r.vy (where the highway starts),
// r.glow(x, y, radius, colour, alpha), r.add(fn) (draws fn additively).
// Every scene puts its bright thing (an eclipse, a moon) at (r.vx, r.vy): the highway pours out of it.

import { hexA } from './color.js';
import { THEMED } from './scenes-themed.js';

const ZONE = ['#2ee6ff', '#6bff5e', '#ffd23f', '#ff4fb0'];

/** Night sky, nebula clouds, searchlights, stars streaming out of an eclipse whose rays are the spectrum. */
class Eclipse {
  constructor(r) {
    this.r = r;
    this.stars = Array.from({ length: 260 }, () => this.star(Math.random()));
    this.clouds = Array.from({ length: 7 }, (_, i) => ({
      x: Math.random(), y: 0.05 + Math.random() * 0.4, rad: 0.18 + Math.random() * 0.22, vx: (Math.random() - 0.5) * 0.004, hue: i % 3,
    }));
  }
  star(z = 1) { return { x: (Math.random() - 0.5) * 2.4, y: (Math.random() - 0.5) * 1.4 - 0.25, z: 0.05 + z, hue: Math.random() }; }

  draw({ th, f, pulse, dt, now, spec }) {
    const r = this.r, { g, w: W, h: H, vx, vy } = r, [h1, h2] = th.hues, hc = th.corona;
    sky(g, W, H, h1, h2, f);
    r.add(() => {
      for (const c of this.clouds) {
        c.x += c.vx * dt; if (c.x < -0.3) c.x = 1.3; if (c.x > 1.3) c.x = -0.3;
        r.glow(c.x * W, c.y * H, c.rad * W * (1 + 0.05 * pulse), `hsl(${[h1, h2, hc][c.hue]}, 90%, 45%)`, 0.16 + 0.28 * f);
      }
      horizonGlow(g, W, H, vy, hc, f);
      beams(g, W, H, f, pulse, now);
      const speed = 0.12 + f * 0.9 + pulse * 0.25 * f;
      for (const s of this.stars) {
        const z0 = s.z;
        s.z -= speed * dt * 0.6;
        if (s.z <= 0.05) Object.assign(s, this.star(1));
        const sx = vx + (s.x / s.z) * W * 0.25, sy = vy + (s.y / s.z) * H * 0.25;
        const px = vx + (s.x / z0) * W * 0.25, py = vy + (s.y / z0) * H * 0.25;
        if (sx < -20 || sx > W + 20 || sy < -20 || sy > H) { Object.assign(s, this.star(1)); continue; }
        g.strokeStyle = `hsla(${s.hue < 0.5 ? h1 : h2}, 100%, ${75 + s.hue * 20}%, ${Math.min(1, (1.1 - s.z) * 1.2)})`;
        g.lineWidth = Math.max(0.6, 2.2 - s.z * 2);
        g.beginPath(); g.moveTo(px, py); g.lineTo(sx, sy); g.stroke();
      }
      const R = H * 0.055, cy = vy - H * 0.01;
      r.glow(vx, cy, R * (2.4 + 3.4 * f) * (1 + 0.12 * pulse), `hsl(${hc}, 100%, 62%)`, 0.55 + 0.45 * f);
      r.glow(vx, cy, R * (1.5 + f) * (1 + 0.08 * pulse), `hsl(${hc + 30}, 100%, 78%)`, 0.85);
      spectrumRays(g, vx, cy, R, hc, f, spec, now);
    });
    const R = H * 0.055, cy = vy - H * 0.01;
    g.fillStyle = '#05040b'; g.beginPath(); g.arc(vx, cy, R, 0, Math.PI * 2); g.fill();
    g.strokeStyle = `hsla(${hc + 30}, 100%, 88%, ${0.7 + 0.3 * pulse})`; g.lineWidth = 2;
    g.beginPath(); g.arc(vx, cy, R, 0, Math.PI * 2); g.stroke();
  }
}

/** A low moon over still water, aurora curtains waving with the music, twinkling stars. */
class Aurora {
  constructor(r) {
    this.r = r;
    this.stars = Array.from({ length: 180 }, () => ({ x: Math.random(), y: Math.random() * 0.55, tw: Math.random() * 6, s: 0.5 + Math.random() * 1.5 }));
  }

  draw({ th, f, pulse, dt, now, spec }) {
    const r = this.r, { g, w: W, h: H, vx, vy } = r, [h1, h2] = th.hues, hc = th.corona;
    sky(g, W, H, h1, h2, f * 0.7);
    // stars, twinkling
    for (const s of this.stars) {
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now / 700 + s.tw));
      g.fillStyle = `rgba(255,255,255,${a * (0.5 + 0.5 * (1 - f * 0.5))})`;
      g.fillRect(s.x * W, s.y * H, s.s, s.s);
    }
    // still water below the horizon (translucent: the lights play over it), the moon's path trembling on it
    const wy = vy + H * 0.03, R0 = H * 0.05;
    const water = g.createLinearGradient(0, wy, 0, H);
    water.addColorStop(0, `hsla(${h2}, 60%, ${10 + 8 * f}%, 0.75)`); water.addColorStop(1, `hsla(${h1}, 60%, 4%, 0.9)`);
    g.fillStyle = water; g.fillRect(0, wy, W, H - wy);
    r.add(() => {
      for (let i = 0; i < 22; i++) {
        const y = wy + 4 + i * i * 1.2, ww = R0 * (0.6 + i * 0.25) * (1 + 0.3 * Math.sin(now / 300 + i));
        g.fillStyle = `hsla(${hc}, 100%, 75%, ${(0.35 - i * 0.014) * (0.6 + 0.4 * f)})`;
        g.fillRect(vx - ww / 2, y, ww, 2);
      }
    });
    r.add(() => {
      // the curtains: ribbons of light whose height follows the music, more of them as it fills
      const curtains = 2 + Math.round(f * 3), bass = spec ? (spec[2] + spec[4] + spec[6]) / 765 : 0.3;
      for (let c = 0; c < curtains; c++) {
        const hue = [h1, h2, hc][c % 3] + c * 12, base = H * (0.3 + c * 0.04), amp = H * (0.05 + 0.03 * c);
        const tall = H * (0.1 + 0.18 * f + 0.12 * bass) * (1 - c * 0.12);
        for (let x = -20; x < W + 20; x += 7) {
          const t = now / (2600 + c * 700), y = base + Math.sin(x / (W * 0.18) + t + c) * amp + Math.sin(x / (W * 0.07) - t * 1.7) * amp * 0.3;
          const band = spec ? spec[Math.min(spec.length - 1, 3 + Math.floor((x / W) * 40))] / 255 : 0.4;
          const len = tall * (0.5 + 0.7 * band);
          const gr = g.createLinearGradient(0, y - len, 0, y + 8);
          gr.addColorStop(0, `hsla(${hue}, 100%, 60%, 0)`);
          gr.addColorStop(0.7, `hsla(${hue}, 100%, 62%, ${0.07 + 0.12 * f})`);
          gr.addColorStop(1, `hsla(${hue + 40}, 100%, 75%, ${0.18 + 0.25 * f})`);
          g.fillStyle = gr; g.fillRect(x, y - len, 8, len + 8);
        }
      }
      horizonGlow(g, W, H, vy + H * 0.02, hc, f);
      beams(g, W, H, f * 0.8, pulse, now);
      // the moon, breathing with the beat
      const R = H * 0.05, cy = vy - H * 0.005;
      r.glow(vx, cy, R * (2.6 + 3 * f) * (1 + 0.1 * pulse), `hsl(${hc}, 100%, 65%)`, 0.5 + 0.4 * f);
      spectrumRays(g, vx, cy, R, hc, f * 0.7, spec, now);
    });
    const R = H * 0.05, cy = vy - H * 0.005;
    const mg = g.createRadialGradient(vx - R * 0.3, cy - R * 0.3, R * 0.1, vx, cy, R);
    mg.addColorStop(0, '#fffbe8'); mg.addColorStop(1, `hsl(${hc}, 80%, 72%)`);
    g.fillStyle = mg; g.beginPath(); g.arc(vx, cy, R, 0, Math.PI * 2); g.fill();
    void dt;
  }
}

/** Rings of light rushing out of a bright core, laser streaks, the spectrum round the core: fast tracks. */
class Tunnel {
  constructor(r) {
    this.r = r;
    this.rings = Array.from({ length: 16 }, (_, i) => ({ z: (i + 1) / 16, hue: i }));
    this.streaks = Array.from({ length: 40 }, () => ({ a: Math.random() * Math.PI * 2, z: Math.random(), w: 0.5 + Math.random() }));
  }

  draw({ th, f, pulse, dt, now, spec }) {
    const r = this.r, { g, w: W, h: H, vx, vy } = r, [h1, h2] = th.hues, hc = th.corona;
    sky(g, W, H, h1, h2, f * 0.6);
    const speed = 0.25 + 0.9 * f + 0.3 * pulse;
    r.add(() => {
      // the rings: born small at the core, growing as they come; a flash on the beat
      for (const ring of this.rings) {
        ring.z -= speed * dt * 0.45;
        if (ring.z <= 0.04) { ring.z += 1; ring.hue++; }
        const rad = (H * 0.05) / ring.z, a = Math.min(1, (1 - ring.z) * 1.4) * (0.35 + 0.5 * f + 0.3 * pulse);
        if (rad > W * 1.2) continue;
        g.strokeStyle = `hsla(${[h1, h2, hc][ring.hue % 3] + ring.hue * 7}, 100%, ${60 + 20 * pulse}%, ${a})`;
        g.lineWidth = Math.max(1, 6 / ring.z * 0.25);
        g.beginPath();
        g.ellipse(vx, vy, rad * 1.5, rad, 0, 0, Math.PI * 2);
        g.stroke();
      }
      // laser streaks flying out
      for (const s of this.streaks) {
        const z0 = s.z;
        s.z -= speed * dt * 0.7;
        if (s.z <= 0.03) { s.z = 1; s.a = Math.random() * Math.PI * 2; }
        const r0 = (H * 0.04) / z0, r1 = (H * 0.04) / s.z;
        g.strokeStyle = `hsla(${hc + s.w * 60}, 100%, 75%, ${0.25 + 0.5 * f})`;
        g.lineWidth = s.w * (1.5 - s.z);
        g.beginPath();
        g.moveTo(vx + Math.cos(s.a) * r0 * 1.5, vy + Math.sin(s.a) * r0);
        g.lineTo(vx + Math.cos(s.a) * r1 * 1.5, vy + Math.sin(s.a) * r1);
        g.stroke();
      }
      beams(g, W, H, f, pulse, now);
      const R = H * 0.045;
      r.glow(vx, vy, R * (3 + 3 * f) * (1 + 0.2 * pulse), `hsl(${hc}, 100%, 60%)`, 0.6 + 0.4 * f);
      r.glow(vx, vy, R * 1.6, '#ffffff', 0.8);
      spectrumRays(g, vx, vy, R, hc, f, spec, now);
    });
  }
}

/** An 8-bit sky: banded colours, a blocky striped sun, square stars twinkling, pixel sparks rising. */
class Pixel {
  constructor(r) {
    this.r = r;
    this.stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random() * 0.6, ph: Math.random() * 6 }));
    this.sparks = [];
  }

  draw({ th, f, pulse, dt, now, spec }) {
    const r = this.r, { g, w: W, h: H, vx, vy } = r, [h1, h2] = th.hues, hc = th.corona;
    const P = Math.max(4, Math.round(H / 120));          // the size of one "pixel"
    for (let i = 0; i < 8; i++) {                        // the sky in bands, as an 8-bit palette would
      g.fillStyle = `hsl(${h1 + (h2 - h1) * (i / 7)}, 70%, ${8 + i * 3 + f * 10}%)`;
      g.fillRect(0, (i * H) / 8, W, H / 8 + 1);
    }
    for (const s of this.stars) {                        // square stars, blinking in steps
      if (Math.floor(now / 250 + s.ph * 3) % 4 === 0) continue;
      g.fillStyle = '#fff';
      g.fillRect(Math.floor((s.x * W) / P) * P, Math.floor((s.y * H) / P) * P, P, P);
    }
    // the sun: a disc built of pixels, with stripes cut through its lower half; it swells with the beat
    const R = Math.round((H * (0.07 + 0.015 * pulse)) / P) * P, bass = spec ? spec[3] / 255 : 0.3;
    r.add(() => r.glow(vx, vy, R * (2.5 + 2 * f + bass), `hsl(${hc}, 100%, 60%)`, 0.5 + 0.4 * f));
    for (let y = -R; y < R; y += P) {
      for (let x = -R; x < R; x += P) {
        if (x * x + y * y > R * R) continue;
        if (y > 0 && Math.floor(y / P) % 3 === 0) continue;   // the stripes
        g.fillStyle = `hsl(${hc + 40 - (y / R) * 40}, 100%, ${60 + (y < 0 ? 15 : 0)}%)`;
        g.fillRect(vx + x, vy + y, P, P);
      }
    }
    // sparks rising, more of them as the music fills
    if (Math.random() < 0.15 + f * 0.8) this.sparks.push({ x: Math.random() * W, y: H * 0.75, v: 40 + Math.random() * 80, hue: Math.floor(Math.random() * 4) });
    r.add(() => {
      for (const s of this.sparks) {
        s.y -= s.v * dt;
        g.fillStyle = ['#2ee6ff', '#6bff5e', '#ffd23f', '#ff4fb0'][s.hue];
        g.fillRect(Math.floor(s.x / P) * P, Math.floor(s.y / P) * P, P, P);
      }
    });
    this.sparks = this.sparks.filter((s) => s.y > 0).slice(-200);
    beams(g, W, H, f * 0.7, pulse, now);
  }
}

/** A city at night either side of the highway: towers with windows that light up as the music fills, neon
 *  strips on the roofs pulsing with the beat, searchlights, a bright moon where the highway starts. */
class Skyline {
  constructor(r) {
    this.r = r;
    this.towers = [];
    let x = -0.02;
    while (x < 1.02) {                                   // (positions in screen fractions: they fit any size)
      const w = 0.03 + Math.random() * 0.05;
      this.towers.push({ x, w, h: 0.08 + Math.random() * 0.24, seed: Math.random() * 1000, neon: Math.random() < 0.35 ? Math.floor(Math.random() * 4) : -1 });
      x += w + 0.004;
    }
    this.stars = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * 0.3, tw: Math.random() * 6 }));
  }

  draw({ th, f, pulse, dt, now, spec }) {
    const r = this.r, { g, w: W, h: H, vx, vy } = r, [h1, h2] = th.hues, hc = th.corona;
    sky(g, W, H, h1, h2, f * 0.8);
    for (const s of this.stars) {
      g.fillStyle = `rgba(255,255,255,${0.3 + 0.5 * (0.5 + 0.5 * Math.sin(now / 600 + s.tw))})`;
      g.fillRect(s.x * W, s.y * H, 1.5, 1.5);
    }
    r.add(() => {
      const R = H * 0.05;
      r.glow(vx, vy, R * (2.6 + 3 * f) * (1 + 0.12 * pulse), `hsl(${hc}, 100%, 62%)`, 0.55 + 0.4 * f);
      spectrumRays(g, vx, vy, R, hc, f * 0.8, spec, now);
      horizonGlow(g, W, H, H * 0.38, hc, f);
      beams(g, W, H, f, pulse, now);
    });
    g.fillStyle = '#fff6e8'; g.beginPath(); g.arc(vx, vy, H * 0.05, 0, Math.PI * 2); g.fill();
    // the towers, standing behind the FM-1's wings
    const base = H * 0.42, beat = Math.floor(now / 400);
    for (const t of this.towers) {
      const x = t.x * W, w = t.w * W, top = base - t.h * H;
      g.fillStyle = `hsl(${h1}, 35%, ${7 + 4 * f}%)`;
      g.fillRect(x, top, w, base - top);
      // windows: a grid, more of them lit as the music fills, a few changing every so often
      const cols = Math.max(2, Math.floor(w / 9)), rows = Math.floor((base - top) / 11), cw = w / cols;
      for (let row = 0; row < rows; row++) for (let c = 0; c < cols; c++) {
        const hsh = Math.sin(t.seed + row * 12.9898 + c * 78.233 + Math.floor((beat + row) / 8) * 0.37) * 43758.5453;
        if (hsh - Math.floor(hsh) > 0.12 + 0.6 * f) continue;
        g.fillStyle = `hsla(${(hsh * 7) % 1 < 0.5 ? 45 : hc}, 90%, ${60 + 15 * pulse}%, ${0.55 + 0.35 * f})`;
        g.fillRect(x + c * cw + cw * 0.25, top + 6 + row * 11, cw * 0.5, 5);
      }
      if (t.neon >= 0) {                                 // a neon strip on the roof, in a key group's colour
        r.add(() => {
          g.fillStyle = hexA(ZONE[t.neon], 0.5 + 0.5 * pulse * f + 0.2);
          g.fillRect(x + 2, top - 3, w - 4, 3);
          r.glow(x + w / 2, top - 2, w * 0.7, ZONE[t.neon], 0.25 + 0.4 * f * pulse);
        });
      }
    }
    void dt;
  }
}

// ---------------------------------------------------------------------------- shared pieces ---
function sky(g, W, H, h1, h2, f) {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, `hsl(${h1}, 70%, ${5 + f * 9}%)`);
  gr.addColorStop(0.4, `hsl(${(h1 + h2) / 2}, 80%, ${9 + f * 14}%)`);
  gr.addColorStop(1, `hsl(${h2}, 85%, ${6 + f * 12}%)`);
  g.fillStyle = gr; g.fillRect(-10, -10, W + 20, H + 20);
}

function horizonGlow(g, W, H, y, hue, f) {
  const hz = g.createLinearGradient(0, y - H * 0.06, 0, y + H * 0.12);
  hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(0.5, `hsla(${hue}, 100%, 60%, ${0.12 + 0.25 * f})`); hz.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = hz; g.fillRect(0, y - H * 0.06, W, H * 0.18);
}

/** Searchlight beams sweeping up from below, one more for each step of fullness above 0.3. */
function beams(g, W, H, f, pulse, now) {
  const n = Math.max(0, Math.min(4, Math.floor((f - 0.25) * 8)));
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, bx = side < 0 ? W * (0.05 + i * 0.06) : W * (0.95 - (i - 1) * 0.06);
    const ang = -Math.PI / 2 + side * (0.35 + 0.3 * Math.sin(now / (1700 + i * 300) + i));
    const len = H * 1.1, wdt = 0.07, col = ZONE[i % 4];
    const gr = g.createLinearGradient(bx, H * 0.75, bx + Math.cos(ang) * len, H * 0.75 + Math.sin(ang) * len);
    gr.addColorStop(0, hexA(col, 0.22 + 0.25 * pulse)); gr.addColorStop(1, hexA(col, 0));
    g.fillStyle = gr; g.beginPath(); g.moveTo(bx, H * 0.75);
    g.lineTo(bx + Math.cos(ang - wdt) * len, H * 0.75 + Math.sin(ang - wdt) * len);
    g.lineTo(bx + Math.cos(ang + wdt) * len, H * 0.75 + Math.sin(ang + wdt) * len); g.fill();
  }
}

/** Rays round a disc, one per spectrum band, mirrored so the lows sit at the top. */
function spectrumRays(g, x, y, R, hue, f, spec, now) {
  const rays = 64, rot = now / 12000;
  for (let i = 0; i < rays; i++) {
    const mirror = i < rays / 2 ? i : rays - 1 - i;
    const bin = spec ? spec[Math.min(spec.length - 1, Math.floor(Math.pow(mirror / (rays / 2), 1.6) * spec.length * 0.7))] / 255 : 0.3;
    const a = rot - Math.PI / 2 + (i / rays) * Math.PI * 2, len = R * (1.12 + bin * (0.9 + 2.6 * f));
    g.strokeStyle = `hsla(${hue + (mirror / rays) * 160}, 100%, ${62 + bin * 25}%, ${0.35 + 0.6 * bin})`;
    g.lineWidth = Math.max(2, R * 0.07);
    g.beginPath(); g.moveTo(x + Math.cos(a) * R * 1.05, y + Math.sin(a) * R * 1.05);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
  }
}

/** id: [the scene, its name in the menu, the highway's hues, its accent] */
const PLAIN = {
  eclipse: [Eclipse, 'Eclipse', [280, 190], 300],
  aurora: [Aurora, 'Northern lights', [200, 160], 175],
  tunnel: [Tunnel, 'Light tunnel', [250, 190], 290],
  pixel: [Pixel, '8-bit sunset', [250, 320], 20],
  skyline: [Skyline, 'City at night', [235, 280], 45],
};
const ALL = { ...THEMED, ...PLAIN };
export const SCENES = Object.fromEntries(Object.entries(ALL).map(([id, [S]]) => [id, S]));
export const SCENE_NAMES = Object.fromEntries(Object.entries(ALL).map(([id, [, name]]) => [id, name]));

/** A song's theme { scene, hues, corona }: its own, or with the background `pick` (a scene's id) in its colours. */
export function themeOf(def, pick) {
  const own = def?.theme ?? {}, id = SCENES[pick] ? pick : SCENES[own.scene] ? own.scene : 'eclipse';
  const [, , hues, corona] = ALL[id];
  return id === own.scene ? { ...own, hues: own.hues ?? hues, corona: own.corona ?? corona } : { scene: id, hues, corona };
}
