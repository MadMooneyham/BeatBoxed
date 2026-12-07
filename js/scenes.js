// Scenes: everything behind the highway and the FM-1. A song picks one in its theme (theme.scene, default
// 'eclipse') and colours it with theme.hues and theme.corona. The game draws the highway and the FM-1 on top,
// so a scene is free to be anything, and the creator (later) can add scenes and custom animated backgrounds
// here without touching the rest.
//
// A scene is a class: new Scene(renderer), then draw(s) every frame with
//   s = { th: the theme, f: fullness 0..1, pulse: the beat (1 on it, falling), dt: seconds since the last
//         frame, now: ms, spec: the music's spectrum (0..255 per band, lows first) or null }
// and the renderer's helpers: r.g (the 2D context), r.w, r.h, r.vx, r.vy (where the highway starts),
// r.glow(x, y, radius, colour, alpha), r.add(fn) (draws fn additively).
// Every scene puts its bright thing (an eclipse, a moon) at (r.vx, r.vy): the highway pours out of it.

import { hexA } from './color.js';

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

export const SCENES = { eclipse: Eclipse, aurora: Aurora };
