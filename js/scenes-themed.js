// Backgrounds made for particular songs and styles (scenes.js says what a scene is). In play the FM-1 covers the
// screen from 0.4 of its height down at the sides and the highway runs up the middle to (vx, vy), so each picture
// lives in the top 0.4, its horizon at HZ; the ground goes on to the bottom for the menu, where all of it shows.
// Whatever doesn't move is painted once to a canvas of its own (still) and copied every frame.

const HZ = 0.3;
const TAU = Math.PI * 2;
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
const band = (spec, u) => (spec ? spec[Math.min(spec.length - 1, Math.floor(2 + Math.pow(Math.max(0, Math.min(1, u)), 1.5) * spec.length * 0.6))] / 255 : 0.3);
const bassOf = (spec) => (spec ? (spec[1] + spec[2] + spec[3] + spec[4]) / 1020 : 0.3);

class Scene {
  constructor(r) { this.r = r; this.stills = new Map(); this.t = 0; this.init?.(); }
  /** What never moves: painted once at this size, then copied. */
  still(key, paint) {
    const { w, h, c } = this.r, dpr = c.width / w, at = `${c.width}x${c.height}`;
    let s = this.stills.get(key);
    if (s?.at !== at) {
      const cv = document.createElement('canvas'); cv.width = c.width; cv.height = c.height;
      const g = cv.getContext('2d'); g.scale(dpr, dpr);
      let seed = 7;
      paint(g, w, h, () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; });   // (the same picture every time)
      s = { at, cv }; this.stills.set(key, s);
    }
    this.r.g.drawImage(s.cv, 0, 0, w, h);
  }
  draw(s) {
    this.t += s.dt * (0.4 + 0.9 * s.f);          // (its own time: everything moves more as the music fills)
    const beat = s.pulse > (this.lastPulse ?? 1) + 0.25; this.lastPulse = s.pulse;
    this.paint(this.r.g, this.r.w, this.r.h, { ...s, beat, bass: bassOf(s.spec) });
  }
  sky(g, W, H, stops, to = HZ) {
    const gr = g.createLinearGradient(0, 0, 0, H * to);
    stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c));
    g.fillStyle = gr; g.fillRect(-10, -10, W + 20, H + 20);
  }
  stars(g, W, H, now, n = 120, to = HZ, a = 0.8) {
    this.star ??= Array.from({ length: n }, () => [Math.random(), Math.random(), rnd(6), rnd(2, 0.6)]);
    g.fillStyle = '#fff';
    for (const [x, y, tw, s] of this.star) { g.globalAlpha = a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now / 700 + tw))); g.fillRect(x * W, y * H * to, s, s); }
    g.globalAlpha = 1;
  }
  /** Small things drifting: make() one, move(p, dt) it (false: gone), at most n of them. */
  drift(n, make, dt, move) {
    this.bits ??= [];
    while (this.bits.length < n) this.bits.push(make(!this.begun));
    this.begun = true;
    this.bits = this.bits.filter((p) => move(p, dt));
    return this.bits;
  }
}

// ------------------------------------------------------------------------------------------ shared drawing ---
function ridge(g, W, H, rand, base, tall, color, rough = 0.5, steps = 40) {
  g.beginPath(); g.moveTo(-10, H + 10);
  for (let i = 0; i <= steps; i++) {
    const x = i / steps, side = Math.min(1, Math.abs(x - 0.5) * 2.6);
    g.lineTo(x * W, H * (base - tall * (0.25 + 0.75 * side) * (1 - rough + rough * rand())));
  }
  g.lineTo(W + 10, H + 10); g.closePath(); g.fillStyle = color; g.fill();
}
function palm(g, x, y, size, lean, color, rim) {
  const tx = x + lean * size * 0.3, ty = y - size;
  g.lineCap = 'round';
  const trunk = (dx, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + lean * size * 0.02, y - size * 0.6, tx + dx, ty); g.stroke(); };
  trunk(0, size * 0.055, color);
  if (rim) trunk(lean * -size * 0.022, Math.max(1, size * 0.008), rim);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.98 + (i / 8) * Math.PI * 1.16 - 0.1, len = size * (0.42 + 0.08 * Math.sin(i * 2.3));
    const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.55 + len * 0.42, cx = tx + Math.cos(a) * len * 0.55, cy = ty + Math.sin(a) * len * 0.75 - size * 0.05;
    g.fillStyle = color; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(cx, cy - size * 0.03, ex, ey); g.quadraticCurveTo(cx, cy + size * 0.075, tx, ty + size * 0.02); g.fill();
    if (rim) { g.strokeStyle = rim; g.lineWidth = Math.max(1, size * 0.007); g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(cx, cy - size * 0.03, ex, ey); g.stroke(); }
  }
}
function swan(g, x, y, s, dir) {
  g.save(); g.translate(x, y); g.scale(dir * s, s);
  g.beginPath(); g.moveTo(-1, -0.25); g.quadraticCurveTo(-0.5, -0.75, 0.15, -0.5); g.quadraticCurveTo(0.5, -0.35, 0.5, -0.75);
  g.quadraticCurveTo(0.45, -1.25, 0.72, -1.45); g.quadraticCurveTo(0.95, -1.5, 0.98, -1.28); g.lineTo(1.18, -1.2); g.lineTo(0.95, -1.15);
  g.quadraticCurveTo(0.7, -1.2, 0.74, -0.8); g.quadraticCurveTo(0.85, -0.1, 0.3, 0); g.lineTo(-0.6, 0); g.quadraticCurveTo(-0.9, -0.05, -1, -0.25); g.fill();
  g.restore();
}
const radial = (g, x, y, r0, r1, a, b) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
function vignette(g, W, H, color) { g.fillStyle = radial(g, W / 2, H * 0.3, H * 0.3, W * 0.75, 'rgba(0,0,0,0)', color); g.fillRect(0, 0, W, H); }

// ---------------------------------------------------------------------------------------------- synthwave ---
/** The whole 1984: a striped sun sinking into the highway, wireframe mountains, a neon grid rushing in on the beat,
 *  palms, and an organ of neon pipes either side that plays the spectrum. Scan lines and a tracking glitch on top. */
class Synthwave extends Scene {
  init() { this.roll = 0; this.glitch = 0; }
  paint(g, W, H, { f, pulse, dt, now, spec, beat, bass }) {
    const r = this.r, hz = H * HZ, { vx } = r;
    this.still('sky', (q) => {
      const gr = q.createLinearGradient(0, 0, 0, hz);
      [[0, '#0a0126'], [0.3, '#2a0a66'], [0.62, '#8a0f86'], [0.86, '#ff2f7e'], [1, '#ff9a5c']].forEach(([p, c]) => gr.addColorStop(p, c));
      q.fillStyle = gr; q.fillRect(0, 0, W, hz + 1);
      const fl = q.createLinearGradient(0, hz, 0, H); fl.addColorStop(0, '#3b0560'); fl.addColorStop(0.25, '#12022e'); fl.addColorStop(1, '#05010f');
      q.fillStyle = fl; q.fillRect(0, hz, W, H - hz);
    });
    this.stars(g, W, H, now, 130, 0.2);
    if (beat && Math.random() < 0.12) this.shoot = { x: rnd(0.9, 0.1) * W, y: rnd(0.08) * H, d: Math.random() < 0.5 ? -1 : 1, a: 1 };
    if (this.shoot?.a > 0) {
      const s = this.shoot; s.x += s.d * W * 0.6 * dt; s.y += H * 0.16 * dt; s.a -= dt * 1.4;
      const gr = g.createLinearGradient(s.x, s.y, s.x - s.d * 130, s.y - 34); gr.addColorStop(0, `rgba(160,255,255,${Math.max(0, s.a)})`); gr.addColorStop(1, 'rgba(255,80,220,0)');
      g.strokeStyle = gr; g.lineWidth = 2.5; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.d * 130, s.y - 34); g.stroke();
    }
    // the sun: hot yellow to magenta, its stripes sliding down and widening
    const R = H * (0.165 + 0.008 * pulse), cy = H * 0.185;
    r.add(() => { r.glow(vx, cy, R * (2.3 + 0.7 * f + 0.2 * pulse), '#ff2a8c', 0.75); r.glow(vx, cy, R * 1.5, '#ffb03a', 0.5); });
    g.save(); g.beginPath(); g.rect(0, 0, W, hz); g.clip(); g.beginPath(); g.arc(vx, cy, R, 0, TAU); g.clip();
    const sg = g.createLinearGradient(0, cy - R, 0, hz); sg.addColorStop(0, '#fff36b'); sg.addColorStop(0.4, '#ffab2e'); sg.addColorStop(0.72, '#ff3f7f'); sg.addColorStop(1, '#f01ec4');
    g.fillStyle = sg;
    const top = cy - R * 0.25, span = hz - top, n = 8, slide = (this.t * 0.35) % 1;
    g.fillRect(vx - R, cy - R, R * 2, R * 0.75);
    for (let i = -1; i < n; i++) {               // (only the bands between the stripes are painted)
      const a = (i + slide) / n, b = (i + 1 + slide) / n, gap = 0.12 + 0.5 * Math.max(0, a);
      const y0 = top + Math.max(0, a + (gap / n)) * span, y1 = top + Math.max(0, Math.min(1, b)) * span;
      if (y1 > y0) g.fillRect(vx - R, y0, R * 2, y1 - y0);
    }
    g.restore();
    // two ranges of wireframe mountains, cyan behind magenta
    this.still('mountains', (q, w, h, rand) => {
      for (const [tall, base, line, fill, cols] of [[0.2, HZ, '#31e6ff', '#14063c', 30], [0.11, HZ + 0.004, '#ff4fd8', '#1d0442', 38]]) {
        const pts = Array.from({ length: cols + 1 }, (_, i) => {
          const x = i / cols, side = Math.max(0, Math.abs(x - 0.5) * 2 - 0.2) / 0.8;
          return [x * w, h * (base - tall * side ** 0.8 * (0.35 + 0.65 * rand()))];
        });
        const b = h * base;
        q.beginPath(); q.moveTo(0, b); for (const [x, y] of pts) q.lineTo(x, y); q.lineTo(w, b); q.closePath(); q.fillStyle = fill; q.fill();
        q.shadowColor = line; q.shadowBlur = 7; q.strokeStyle = line; q.lineWidth = 1.6;
        q.beginPath(); pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.stroke();
        q.shadowBlur = 0; q.lineWidth = 0.8; q.globalAlpha = 0.55;
        for (const part of [0.34, 0.67]) { q.beginPath(); pts.forEach(([x, y], i) => { const yy = b - (b - y) * part * (0.8 + 0.4 * rand()); i ? q.lineTo(x, yy) : q.moveTo(x, yy); }); q.stroke(); }
        q.beginPath(); pts.forEach(([x, y], i) => { q.moveTo(x, y); q.lineTo(pts[Math.min(cols, i + (i % 2 ? 1 : 0))][0], b); }); q.stroke();
        q.globalAlpha = 1;
      }
    });
    // the organ: neon pipes in two ranks, tallest to the outside, filled by the spectrum
    const pipes = 13, pw = (W * 0.27) / pipes;
    for (let i = 0; i < pipes; i++) {
      const u = i / (pipes - 1), v = band(spec, u), tall = H * (0.1 + 0.13 * Math.abs(Math.cos(u * Math.PI * 1.5)) * (1 - u * 0.5)), fill = tall * Math.min(1, v * (0.75 + 0.5 * f));
      const hue = 185 + 145 * u;
      for (const side of [-1, 1]) {
        const x = side < 0 ? W * 0.035 + i * pw : W * 0.965 - (i + 1) * pw, w = pw * 0.7, y = hz + H * 0.035;
        g.fillStyle = 'rgba(10, 1, 34, 0.82)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - tall); g.arc(x + w / 2, y - tall, w / 2, Math.PI, 0); g.lineTo(x + w, y); g.fill();
        const pg = g.createLinearGradient(0, y - fill, 0, y); pg.addColorStop(0, `hsla(${hue}, 100%, 75%, 0.95)`); pg.addColorStop(1, `hsla(${hue + 50}, 100%, 50%, 0.25)`);
        g.fillStyle = pg; g.fillRect(x + 1.5, y - fill, w - 3, fill);
        g.strokeStyle = `hsl(${hue}, 100%, ${62 + 18 * pulse}%)`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - tall); g.arc(x + w / 2, y - tall, w / 2, Math.PI, 0); g.lineTo(x + w, y); g.stroke();
        if (v > 0.35) r.add(() => r.glow(x + w / 2, y - fill, pw * (1 + v), `hsl(${hue}, 100%, 60%)`, v * 0.7));
      }
    }
    // the grid, rushing toward us
    this.roll = (this.roll + dt * (0.5 + 1.6 * f + 1.2 * pulse)) % 1;
    const floor = new Path2D();
    for (let i = 0; i < 22; i++) { const z = (i + 1 - this.roll) / 2.2, y = hz + (H * 0.16) / Math.max(0.16, z); if (y < H + 20) { floor.moveTo(0, y); floor.lineTo(W, y); } }
    for (let i = -26; i <= 26; i++) { floor.moveTo(vx + i * W * 0.012, hz); floor.lineTo(vx + i * W * 0.16, H); }
    r.add(() => {
      g.strokeStyle = `rgba(255, 30, 200, ${0.16 + 0.2 * pulse})`; g.lineWidth = 5; g.stroke(floor);
      g.strokeStyle = `rgba(${120 + 100 * pulse}, 220, 255, ${0.5 + 0.35 * pulse})`; g.lineWidth = 1.2; g.stroke(floor);
      const hg = g.createLinearGradient(0, hz - H * 0.03, 0, hz + H * 0.04); hg.addColorStop(0, 'rgba(255,60,180,0)'); hg.addColorStop(0.45, `rgba(255,140,220,${0.6 + 0.4 * pulse})`); hg.addColorStop(1, 'rgba(120,40,255,0)');
      g.fillStyle = hg; g.fillRect(0, hz - H * 0.03, W, H * 0.07);
      for (let i = 0; i < Math.floor(f * 7); i++) {         // lasers fanning from the horizon
        const a = -Math.PI / 2 + (i - 3) * 0.36 + 0.12 * Math.sin(now / 900 + i), L = H * 0.7;
        const lg = g.createLinearGradient(vx, hz, vx + Math.cos(a) * L, hz + Math.sin(a) * L); const c = i % 2 ? '60,240,255' : '255,60,220';
        lg.addColorStop(0, `rgba(${c},${0.25 + 0.4 * pulse})`); lg.addColorStop(1, `rgba(${c},0)`); g.strokeStyle = lg; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(vx, hz); g.lineTo(vx + Math.cos(a) * L, hz + Math.sin(a) * L); g.stroke();
      }
    });
    this.still('palms', (q) => {
      palm(q, W * 0.015, H * 0.46, H * 0.36, 0.9, '#08011c', '#ff4fd8'); palm(q, W * 0.985, H * 0.46, H * 0.36, -0.9, '#08011c', '#31e6ff');
      palm(q, W * 0.335, H * 0.39, H * 0.15, -0.7, '#08011c', '#31e6ff'); palm(q, W * 0.665, H * 0.39, H * 0.15, 0.7, '#08011c', '#ff4fd8');
    });
    // an old tape: scan lines, and the tracking slipping on a heavy beat
    this.still('scan', (q) => { q.fillStyle = 'rgba(0,0,0,0.17)'; for (let y = 0; y < H; y += 3) q.fillRect(0, y, W, 1); });
    if (beat && bass > 0.8 && Math.random() < 0.25) this.glitch = 0.16;
    if (this.glitch > 0) {
      this.glitch -= dt;
      const c = r.c, k = c.width / W;
      for (let i = 0; i < 4; i++) { const y = rnd(0.4) * H, h = rnd(14, 3); g.drawImage(c, 0, y * k, c.width, h * k, rnd(26, -26), y, W, h); }
    }
  }
}

// ------------------------------------------------------------------------------------------------ cavern ---
/** The mountain king's hall: rock and dripping stone, torches, crystals lit by the music, gold at the far end,
 *  and eyes in the dark, more of them the louder it gets. */
class Cavern extends Scene {
  init() { this.eyes = Array.from({ length: 34 }, () => ({ x: Math.random() < 0.5 ? rnd(0.36, 0.02) : rnd(0.98, 0.64), y: rnd(0.36, 0.1), s: rnd(1.3, 0.6), at: Math.random(), ph: rnd(9), hue: Math.random() < 0.7 ? 52 : 110 })); }
  paint(g, W, H, { f, pulse, dt, now, spec, bass }) {
    const r = this.r, { vx, vy } = r, flick = 0.85 + 0.1 * Math.sin(now / 70) + 0.05 * Math.sin(now / 31);
    this.still('rock', (q, w, h, rand) => {
      q.fillStyle = radial(q, vx, h * 0.16, h * 0.02, w * 0.62, '#6b4318', '#07060c'); q.fillRect(0, 0, w, h);
      for (const [tall, c] of [[0.3, '#1c1512'], [0.2, '#120e10']]) ridge(q, w, h, rand, 0.42, tall, c, 0.75, 34);
      for (const [n, len, c] of [[34, 0.24, '#221a17'], [26, 0.17, '#0d0a0e']]) for (let i = 0; i < n; i++) {
        const x = ((i + rand() * 0.8) / n) * w, side = Math.min(1, Math.abs(x / w - 0.5) * 2.4), L = h * len * (0.2 + 0.8 * rand()) * (0.25 + 0.75 * side), hw = w * (0.008 + 0.014 * rand());
        q.fillStyle = c; q.beginPath(); q.moveTo(x - hw * 1.8, -2); q.quadraticCurveTo(x - hw * 0.5, L * 0.5, x, L); q.quadraticCurveTo(x + hw * 0.5, L * 0.5, x + hw * 1.8, -2); q.fill();
        q.strokeStyle = 'rgba(255,170,80,0.12)'; q.lineWidth = 1; q.beginPath(); q.moveTo(x + hw * 1.2, 0); q.quadraticCurveTo(x + hw * 0.4, L * 0.5, x, L); q.stroke();
      }
    });
    r.add(() => {                                        // the hoard, glowing at the end of the hall
      r.glow(vx, vy * 1.3, H * (0.22 + 0.16 * f + 0.04 * pulse), '#ffab2e', 0.75 * flick); r.glow(vx, vy, H * 0.07, '#fff2b0', 0.9);
      for (let i = 0; i < 5; i++) { const a = 0.5 + 0.5 * Math.sin(now / 260 + i * 2); r.glow(vx + (i - 2) * H * 0.045, vy + H * 0.03 + (i % 2) * 8, H * 0.012, '#fff6c8', a); }
    });
    // crystals: clusters growing from both walls, each lit by its own band of the music
    this.gems ??= Array.from({ length: 22 }, (_, i) => ({ side: i % 2 ? 1 : -1, u: Math.floor(i / 2) / 11, y: rnd(0.41, 0.3), len: rnd(0.13, 0.05), tilt: rnd(0.5, -0.5), hue: [165, 190, 280, 320][i % 4] }));
    for (const c of this.gems) {
      const x = c.side < 0 ? W * (0.02 + c.u * 0.3) : W * (0.98 - c.u * 0.3), y = H * c.y, L = H * c.len, v = band(spec, c.u), w = L * 0.17;
      g.save(); g.translate(x, y); g.rotate(c.tilt);
      const cg = g.createLinearGradient(0, -L, 0, 0); cg.addColorStop(0, `hsla(${c.hue}, 100%, ${55 + 35 * v}%, 0.95)`); cg.addColorStop(1, `hsla(${c.hue}, 80%, 18%, 0.9)`);
      g.fillStyle = cg; g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w, -L * 0.75); g.lineTo(0, -L); g.lineTo(w, -L * 0.75); g.lineTo(w, 0); g.fill();
      g.fillStyle = `rgba(255,255,255,${0.1 + 0.35 * v})`; g.beginPath(); g.moveTo(-w, -L * 0.75); g.lineTo(0, -L); g.lineTo(-w * 0.2, 0); g.lineTo(-w, 0); g.fill();
      g.restore();
      r.add(() => r.glow(x, y - L * 0.6, L * (0.7 + v), `hsl(${c.hue}, 100%, 55%)`, 0.15 + 0.6 * v * f));
    }
    for (const e of this.eyes) {                         // the trolls
      const blink = Math.sin(now / 900 + e.ph) > -0.93 && e.at < 0.15 + 0.85 * f; if (!blink) continue;
      const x = e.x * W, y = e.y * H, s = H * 0.0065 * e.s, look = Math.sin(now / 1600 + e.ph) * s * 0.3;
      for (const d of [-1, 1]) { g.fillStyle = `hsl(${e.hue}, 100%, ${60 + 20 * pulse}%)`; g.beginPath(); g.ellipse(x + d * s * 1.8, y, s * 1.25, s * (0.75 + 0.3 * bass), d * 0.25, 0, TAU); g.fill(); g.fillStyle = '#140a00'; g.beginPath(); g.ellipse(x + d * s * 1.8 + look, y, s * 0.3, s * 0.75, 0, 0, TAU); g.fill(); }
    }
    for (const [tx, ty] of [[0.07, 0.25], [0.21, 0.2], [0.33, 0.17], [0.67, 0.17], [0.79, 0.2], [0.93, 0.25]]) {
      const x = tx * W, y = ty * H, s = H * 0.03 * (0.6 + Math.abs(tx - 0.5) * 1.4), k = flick + 0.15 * Math.sin(now / 90 + tx * 40) + 0.25 * pulse;
      g.fillStyle = '#2a1608'; g.fillRect(x - s * 0.12, y, s * 0.24, s * 1.5);
      r.add(() => { r.glow(x, y - s * 0.4, s * (3.6 + 2 * f) * k, '#ff7a1c', 0.55); r.glow(x, y - s * 0.5 * k, s * 1.1, '#ffd873', 0.95); r.glow(x, y - s * 1.2 * k, s * 0.7, '#ff9a2c', 0.8); });
    }
    r.add(() => { for (const p of this.drift(50, (any) => ({ x: rnd(W), y: any ? rnd(0.42 * H) : 0.44 * H, v: rnd(46, 14), ph: rnd(6) }), dt, (q, d) => { q.y -= q.v * d * (0.6 + f); q.x += Math.sin(now / 500 + q.ph) * 12 * d; return q.y > 0; })) r.glow(p.x, p.y, 3.5, '#ff9a3c', 0.5 + 0.5 * Math.sin(now / 120 + p.ph)); });
    vignette(g, W, H, 'rgba(0,0,0,0.6)');
  }
}

// ------------------------------------------------------------------------------------------------- beach ---
/** A Havana evening: the sun on the sea, palms, strings of lanterns swaying, rose petals on the wind. */
class Beach extends Scene {
  init() { this.veil = 0.5; }
  paint(g, W, H, { f, pulse, dt, now, spec }) {
    const r = this.r, { vx } = r, hz = H * HZ;
    this.sky(g, W, H, ['#2b0b4f', '#8c1a62', '#f0424f', '#ff9d3c', '#ffd86b']);
    this.stars(g, W, H, now, 60, 0.12, 0.6);
    const R = H * (0.115 + 0.006 * pulse), cy = H * 0.22;
    r.add(() => { r.glow(vx, cy, R * (3 + f), '#ff6a2c', 0.7); r.glow(vx, cy, R * 1.7, '#ffd45c', 0.7); });
    g.fillStyle = '#fff0a8'; g.beginPath(); g.arc(vx, cy, R, 0, TAU); g.fill();
    g.fillStyle = 'rgba(120, 20, 90, 0.35)';
    for (let i = 0; i < 6; i++) { const x = ((i * 0.23 + this.t * 0.004 * (1 + i % 3)) % 1.3 - 0.15) * W, y = H * (0.06 + 0.035 * i); g.beginPath(); g.ellipse(x, y, W * 0.12, H * 0.008, 0, 0, TAU); g.ellipse(x + W * 0.04, y - H * 0.008, W * 0.06, H * 0.008, 0, 0, TAU); g.fill(); }
    const sea = g.createLinearGradient(0, hz, 0, H); sea.addColorStop(0, '#d9485c'); sea.addColorStop(0.15, '#6a1e6e'); sea.addColorStop(1, '#0d0a35');
    g.fillStyle = sea; g.fillRect(0, hz, W, H - hz);
    r.add(() => {
      for (let i = 0; i < 46; i++) {                    // the light on the water
        const u = i / 46, y = hz + 2 + u * u * H * 0.5, w = R * (0.5 + u * 5) * (0.7 + 0.4 * Math.sin(this.t * 3 + i * 1.7)), v = band(spec, (i % 20) / 20);
        g.fillStyle = `rgba(255, ${190 - u * 80}, 110, ${(0.5 - u * 0.4) * (0.4 + v)})`; g.fillRect(vx - w / 2 + Math.sin(this.t * 2 + i) * 8, y, w, 1.5 + u * 3);
        if (i % 3 === 0) { g.fillStyle = `rgba(255,170,170,${0.16 * (0.5 + v)})`; const x = ((i * 0.37 + this.t * 0.02) % 1) * W; g.fillRect(x, y, W * 0.05, 1.5); }
      }
    });
    this.still('shore', (q) => {
      q.fillStyle = '#1a0630'; for (const [x, w, h] of [[0.02, 0.3, 0.05], [0.7, 0.32, 0.06]]) { q.beginPath(); q.moveTo(x * W, hz + 1); q.quadraticCurveTo((x + w * 0.4) * W, hz - h * H * 1.6, (x + w) * W, hz + 1); q.fill(); }
      for (const [x, s, l] of [[0.03, 0.34, 0.8], [0.115, 0.25, 0.5], [0.97, 0.34, -0.8], [0.885, 0.24, -0.5], [0.19, 0.16, -0.5], [0.81, 0.17, 0.5]]) palm(q, x * W, H * 0.45, H * s, l, '#14041f', 'rgba(255,150,80,0.45)');
    });
    const cols = ['#ff4f5e', '#ffd23f', '#3fe0c5', '#ff8a2c', '#ff5fb8'];
    for (const [y0, sag, ph] of [[0.02, 0.1, 0], [0.005, 0.17, 2]]) {       // lanterns on a line
      const at = (u) => [u * W, H * (y0 + sag * 4 * u * (1 - u) * 0.55) + Math.sin(now / 1100 + u * 7 + ph) * 4];
      g.strokeStyle = 'rgba(30,6,40,0.9)'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i <= 40; i++) g.lineTo(...at(i / 40)); g.stroke();
      for (let i = 1; i < 18; i++) {
        const [x, y] = at(i / 18), v = band(spec, i / 18), c = cols[i % 5], s = H * 0.011;
        r.add(() => r.glow(x, y + s * 1.6, s * (3 + 4 * v * f + pulse), c, 0.45 + 0.5 * v)); g.fillStyle = c; g.beginPath(); g.ellipse(x, y + s * 1.5, s, s * 1.25, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,230,0.7)'; g.beginPath(); g.ellipse(x, y + s * 1.5, s * 0.4, s * 0.7, 0, 0, TAU); g.fill();
      }
    }
    for (const p of this.drift(26, (any) => ({ x: any ? rnd(W) : -20, y: rnd(0.3 * H), v: rnd(70, 25), ph: rnd(6), s: rnd(7, 3) }), dt, (q, d) => { q.x += q.v * d * (0.6 + f); q.y += (10 + 22 * Math.sin(now / 700 + q.ph)) * d; return q.x < W + 20; })) {
      g.save(); g.translate(p.x, p.y); g.rotate(now / 600 + p.ph); g.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(now / 400 + p.ph))); g.fillStyle = '#e3173e'; g.beginPath(); g.ellipse(0, 0, p.s, p.s * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,150,160,0.5)'; g.beginPath(); g.ellipse(-p.s * 0.2, -p.s * 0.15, p.s * 0.5, p.s * 0.25, 0, 0, TAU); g.fill(); g.restore();
    }
  }
}

// ------------------------------------------------------------------------------------------------ meadow ---
/** Morning over green hills: the sun's rays turning, mist between the trees, seeds and birds in the light. */
class Meadow extends Scene {
  init() { this.veil = 0.72; this.birds = Array.from({ length: 11 }, (_, i) => ({ dx: -Math.abs(i - 5) * 26 + rnd(8), dy: Math.abs(i - 5) * 9 * (i % 2 ? 1 : 0.8), ph: rnd(6) })); }
  paint(g, W, H, { f, pulse, dt, now, spec }) {
    const r = this.r, { vx } = r, cy = H * 0.15, R = H * 0.07;
    this.sky(g, W, H, ['#2f6fa8', '#6fb7c9', '#ffd9a0', '#fff0c4'], 0.34);
    r.add(() => {
      for (let i = 0; i < 24; i++) {                   // sunbeams, one to a band of the music
        const a = (i / 24) * TAU + this.t * 0.06, v = band(spec, (i % 12) / 12), L = H * (0.35 + 0.5 * v * (0.5 + f)), hw = 0.045 + 0.03 * v;
        const lg = g.createRadialGradient(vx, cy, R, vx, cy, L); lg.addColorStop(0, `rgba(255,225,140,${0.16 + 0.22 * v})`); lg.addColorStop(1, 'rgba(255,200,110,0)');
        g.fillStyle = lg; g.beginPath(); g.moveTo(vx, cy); g.lineTo(vx + Math.cos(a - hw) * L, cy + Math.sin(a - hw) * L); g.lineTo(vx + Math.cos(a + hw) * L, cy + Math.sin(a + hw) * L); g.fill();
      }
      r.glow(vx, cy, R * (3.5 + 1.5 * f + 0.4 * pulse), '#ffb84a', 0.6);
    });
    g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(vx, cy, R * (1 + 0.03 * pulse), 0, TAU); g.fill();
    this.still('hills', (q, w, h, rand) => {
      const hill = (base, amp, c0, c1, k, ph) => {
        const yAt = (x) => h * (base - amp * (0.5 + 0.5 * Math.sin((x / w) * k + ph)) * (0.45 + 0.55 * Math.min(1, Math.abs(x / w - 0.5) * 3)));
        const gr = q.createLinearGradient(0, h * (base - amp), 0, h * (base + 0.12)); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
        q.fillStyle = gr; q.beginPath(); q.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) q.lineTo(x, yAt(x)); q.lineTo(w, h); q.fill(); return yAt;
      };
      hill(0.28, 0.1, '#8fb7a8', '#a9c9a0', 9, 0.5); hill(0.315, 0.09, '#5f9c72', '#7fb56c', 7, 2.4);
      const tree = (x, y, s) => { q.fillStyle = '#22452f'; q.fillRect(x - s * 0.04, y - s * 0.5, s * 0.08, s * 0.5); for (const [dx, dy, k] of [[0, -0.75, 0.32], [-0.2, -0.58, 0.24], [0.2, -0.58, 0.24]]) { q.beginPath(); q.arc(x + dx * s, y + dy * s, k * s, 0, TAU); q.fillStyle = dx > 0 ? '#3f7a45' : '#2c5c39'; q.fill(); } };
      const y3 = hill(0.355, 0.08, '#3f8a4e', '#4f9c48', 6, 4.4);
      for (let i = 0; i < 26; i++) { const x = rand() * w; if (Math.abs(x / w - 0.5) > 0.12) tree(x, y3(x) + 3, h * (0.04 + 0.05 * rand())); }
      const y4 = hill(0.41, 0.05, '#2c7040', '#133d27', 5, 1.2);
      for (let i = 0; i < 420; i++) { const x = rand() * w, y = y4(x) + 4 + rand() * h * 0.1; q.fillStyle = ['#ffe36b', '#ff8fb0', '#ffffff', '#c79bff'][Math.floor(rand() * 4)]; q.beginPath(); q.arc(x, y, 1 + rand() * 1.8, 0, TAU); q.fill(); }
    });
    r.add(() => { for (let i = 0; i < 5; i++) r.glow(((i * 0.27 + this.t * 0.008) % 1.3 - 0.15) * W, H * (0.3 + 0.015 * (i % 3)), W * 0.13, '#fff1cf', 0.13); });
    const bx = ((this.t * 0.035) % 1.4 - 0.2) * W, by = H * 0.07 + Math.sin(this.t * 0.5) * H * 0.02;
    g.strokeStyle = '#2a3e52'; g.lineWidth = 2; g.beginPath();
    for (const b of this.birds) { const x = bx + b.dx, y = by + b.dy, k = 4 * Math.sin(now / 130 + b.ph); g.moveTo(x - 8, y - k); g.quadraticCurveTo(x - 3, y - 3, x, y); g.quadraticCurveTo(x + 3, y - 3, x + 8, y - k); } g.stroke();
    r.add(() => { for (const p of this.drift(60, (any) => ({ x: rnd(W), y: any ? rnd(0.42 * H) : 0.42 * H, v: rnd(26, 8), ph: rnd(6) }), dt, (q, d) => { q.y -= q.v * d * (0.5 + f); q.x += (14 + 14 * Math.sin(now / 900 + q.ph)) * d; return q.y > -10; })) r.glow(p.x, p.y, 4 + 3 * pulse, '#fff6cf', 0.6); });
  }
}

// ------------------------------------------------------------------------------------------------- dunes ---
/** A desert night: domes and minarets under a crescent, dunes, braziers, sand running off the crests. */
class Dunes extends Scene {
  paint(g, W, H, { f, pulse, dt, now, spec }) {
    const r = this.r, { vx } = r, cy = H * 0.12, R = H * 0.085;
    this.sky(g, W, H, ['#0a0930', '#2b1a5e', '#8a2f62', '#e8824a']);
    this.stars(g, W, H, now, 220, 0.24);
    r.add(() => r.glow(vx, cy, R * (3 + f + 0.3 * pulse), '#ffcf7a', 0.45));
    g.save(); g.beginPath(); g.arc(vx, cy, R, 0, TAU); g.clip();
    g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(vx, cy, R, 0, TAU); g.arc(vx + R * 0.42, cy - R * 0.12, R * 0.84, 0, TAU, true); g.fill('evenodd'); g.restore();
    this.still('palace', (q) => {
      q.fillStyle = '#2a1140';
      const dome = (x, s) => { q.fillRect(x - s * 0.5, H * 0.33 - s * 0.6, s, s); q.beginPath(); q.moveTo(x - s * 0.5, H * 0.33 - s * 0.6); q.bezierCurveTo(x - s * 0.75, H * 0.33 - s * 1.15, x - s * 0.12, H * 0.33 - s * 1.2, x, H * 0.33 - s * 1.55); q.bezierCurveTo(x + s * 0.12, H * 0.33 - s * 1.2, x + s * 0.75, H * 0.33 - s * 1.15, x + s * 0.5, H * 0.33 - s * 0.6); q.fill(); };
      const tower = (x, h) => { q.fillRect(x - H * 0.006, H * 0.33 - h, H * 0.012, h); q.fillRect(x - H * 0.011, H * 0.33 - h * 0.82, H * 0.022, H * 0.008); q.beginPath(); q.moveTo(x - H * 0.009, H * 0.33 - h); q.quadraticCurveTo(x - H * 0.01, H * 0.33 - h - H * 0.018, x, H * 0.33 - h - H * 0.035); q.quadraticCurveTo(x + H * 0.01, H * 0.33 - h - H * 0.018, x + H * 0.009, H * 0.33 - h); q.fill(); };
      for (const m of [0, 1]) { const X = (u) => (m ? 1 - u : u) * W; dome(X(0.17), H * 0.1); dome(X(0.115), H * 0.065); dome(X(0.225), H * 0.065); dome(X(0.29), H * 0.045); for (const [u, h] of [[0.075, 0.17], [0.14, 0.23], [0.2, 0.23], [0.262, 0.16]]) tower(X(u), h * H); }
    });
    for (let i = 0; i < 18; i++) { const v = band(spec, i / 18), u = 0.085 + i * 0.011, y = H * (0.3 + 0.011 * (i % 2)); for (const x of [u * W, (1 - u) * W]) { g.fillStyle = `rgba(255,${170 + 60 * v},90,${0.35 + 0.65 * v})`; g.beginPath(); g.arc(x, y, H * 0.0035, Math.PI, 0); g.fillRect(x - H * 0.0035, y, H * 0.007, H * 0.007); g.fill(); } }
    this.still('dunes', (q) => {
      [[0.33, 0.03, '#b0553c', '#5a2248', 5, 1], [0.36, 0.04, '#8c3b3a', '#3d1640', 4, 3.2], [0.4, 0.045, '#5b2440', '#180a28', 3.4, 5.1]].forEach(([b, a, c0, c1, k, ph]) => {
        const y = (x) => H * (b - a * Math.abs(Math.sin((x / W) * k + ph)) ** 1.4), gr = q.createLinearGradient(0, H * (b - a), 0, H * (b + 0.15)); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
        q.fillStyle = gr; q.beginPath(); q.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) q.lineTo(x, y(x)); q.lineTo(W, H); q.fill(); q.strokeStyle = 'rgba(255,200,140,0.35)'; q.lineWidth = 1.5; q.beginPath(); for (let x = 0; x <= W + 6; x += 6) q.lineTo(x, y(x)); q.stroke();
      });
      q.fillStyle = '#12061c';                           // a caravan crossing the near crest
      for (let i = 0; i < 4; i++) { const x = W * (0.07 + i * 0.045), y = H * 0.372, s = H * 0.02; q.beginPath(); q.ellipse(x, y - s, s * 0.8, s * 0.4, 0, 0, TAU); q.ellipse(x - s * 0.1, y - s * 1.35, s * 0.3, s * 0.35, 0, 0, TAU); q.fill(); for (const d of [-0.55, -0.35, 0.35, 0.55]) q.fillRect(x + d * s, y - s, s * 0.1, s * 1.15); q.lineWidth = s * 0.2; q.strokeStyle = '#12061c'; q.beginPath(); q.moveTo(x + s * 0.65, y - s * 1.1); q.quadraticCurveTo(x + s * 1.15, y - s * 0.9, x + s * 1.1, y - s * 1.75); q.lineTo(x + s * 1.45, y - s * 1.7); q.stroke(); }
    });
    r.add(() => {
      for (const u of [0.04, 0.31, 0.69, 0.96]) { const k = 0.85 + 0.15 * Math.sin(now / 80 + u * 30) + 0.3 * pulse; r.glow(u * W, H * 0.355, H * 0.09 * k * (0.7 + 0.6 * f), '#ff6a1c', 0.6); r.glow(u * W, H * 0.345, H * 0.02 * k, '#ffe08a', 1); }
      for (const p of this.drift(90, (any) => ({ x: any ? rnd(W) : -10, y: rnd(0.43, 0.29) * H, v: rnd(220, 90), l: rnd(34, 8), a: rnd(0.4, 0.1) }), dt, (q, d) => { q.x += q.v * d * (0.5 + f); return q.x < W + 40; })) { g.strokeStyle = `rgba(255,190,130,${p.a})`; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.l, p.y + 1); g.stroke(); }
    });
  }
}

// ------------------------------------------------------------------------------------------------- storm ---
/** Fate at the door: black clouds over iron spires, rain, and lightning on the heavy beats. */
class Storm extends Scene {
  bolt(W, H) {
    const pts = [[rnd(1) < 0.5 ? rnd(0.36, 0.04) * W : rnd(0.96, 0.64) * W, 0]], forks = [];
    while (pts.at(-1)[1] < H * 0.3) { const [x, y] = pts.at(-1); pts.push([x + rnd(34, -34), y + rnd(H * 0.035, H * 0.012)]); if (Math.random() < 0.2) forks.push([pts.at(-1), [x + rnd(120, -120), y + H * rnd(0.12, 0.05)]]); }
    return { pts, forks, a: 1 };
  }
  paint(g, W, H, { f, pulse, dt, now, spec, beat, bass }) {
    const r = this.r, { vx } = r;
    this.sky(g, W, H, ['#10131f', '#2b3350', '#7a2438', '#ff4a3c'], 0.4);
    if (beat && Math.random() < 0.2 + 0.5 * f * bass) this.flash = this.bolt(W, H);
    const fl = Math.max(0, this.flash?.a ?? 0); if (this.flash) this.flash.a -= dt * 3.2;
    r.add(() => { r.glow(vx, H * 0.16, H * (0.3 + 0.15 * f + 0.05 * pulse), '#d8202c', 0.6); r.glow(vx, H * 0.11, H * 0.08, '#ffb0a0', 0.75); });
    this.clouds ??= Array.from({ length: 30 }, () => ({ x: Math.random(), y: rnd(0.13, -0.02), s: rnd(0.14, 0.06), v: rnd(0.012, 0.003) }));
    for (const c of this.clouds) { c.x = (c.x + c.v * dt * (1 + 2 * f)) % 1.2; const l = 40 + 90 * fl + 14 * pulse; r.glow((c.x - 0.1) * W, c.y * H, c.s * W, `rgb(${l},${l + 4},${l + 18})`.replace(/rgb\((.*)\)/, (_, v) => '#' + v.split(',').map((q) => Math.round(+q).toString(16).padStart(2, '0')).join('')), 0.5); }
    r.add(() => r.glow(vx, H * 0.12, H * (0.16 + 0.04 * pulse), '#ff6a5c', 0.75));
    if (fl > 0) r.add(() => {
      const b = this.flash, line = () => { g.beginPath(); b.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (const [p, q] of b.forks) { g.moveTo(...p); g.lineTo((p[0] + q[0]) / 2 + 8, (p[1] + q[1]) / 2); g.lineTo(...q); } g.stroke(); };
      g.strokeStyle = `rgba(130,160,255,${0.35 * fl})`; g.lineWidth = 12; line(); g.strokeStyle = `rgba(240,245,255,${fl})`; g.lineWidth = 2.5; line();
      g.fillStyle = `rgba(150,170,255,${0.13 * fl})`; g.fillRect(0, 0, W, H);
    });
    this.still('spires', (q, w, h, rand) => {
      for (const [c, n, top] of [['#1a0f1c', 22, 0.2], ['#08060c', 16, 0.15]]) for (let i = 0; i < n; i++) {
        const x = ((i + rand() * 0.6) / n) * w, side = Math.min(1, Math.abs(x / w - 0.5) * 2.3), t = h * (0.04 + top * rand() * side), ww = w * (0.012 + 0.016 * rand()), b = h * 0.42;
        q.fillStyle = c; q.fillRect(x - ww, b - t, ww * 2, t); q.beginPath(); q.moveTo(x - ww, b - t); q.lineTo(x, b - t - ww * 3.2); q.lineTo(x + ww, b - t); q.fill(); for (const d of [-1, 1]) { q.beginPath(); q.moveTo(x + d * ww - 3, b - t); q.lineTo(x + d * ww, b - t - ww * 1.2); q.lineTo(x + d * ww + 3, b - t); q.fill(); }
      }
      q.fillStyle = '#08060c'; q.fillRect(0, h * 0.4, w, h);
    });
    for (let i = 0; i < 26; i++) { const v = band(spec, i / 26), u = 0.03 + i * 0.0125; for (const x of [u * W, (1 - u) * W]) { g.fillStyle = `rgba(255,${60 + 80 * v},50,${0.2 + 0.8 * v * (0.5 + f / 2)})`; g.fillRect(x - 2, H * (0.36 + 0.012 * (i % 3)), 4, 9); } }
    g.strokeStyle = `rgba(170,190,230,${0.22 + 0.3 * fl})`; g.lineWidth = 1; g.beginPath();
    for (const p of this.drift(170, () => ({ x: rnd(1.1) * W, y: rnd(0.5, -0.1) * H, v: rnd(900, 560), l: rnd(26, 12) }), dt, (q, d) => { q.y += q.v * d; q.x -= q.v * 0.18 * d; return q.y < H * 0.5; })) { g.moveTo(p.x, p.y); g.lineTo(p.x + p.l * 0.18, p.y - p.l); } g.stroke();
    void now;
  }
}

// ---------------------------------------------------------------------------------------------- festival ---
/** The main stage at night: light towers, a wall of spectrum, fireworks on the beat, the crowd jumping. */
class Festival extends Scene {
  init() { this.fire = []; this.crowd = Array.from({ length: 120 }, () => ({ x: Math.random(), s: rnd(1.25, 0.75), ph: rnd(0.6), arms: Math.random() < 0.55 })); }
  paint(g, W, H, { f, pulse, dt, now, spec, beat }) {
    const r = this.r, { vx, vy } = r;
    this.sky(g, W, H, ['#0b0730', '#2a1470', '#6a1e9a', '#ff5aa0'], 0.4);
    this.stars(g, W, H, now, 90, 0.2, 0.7);
    if (beat && this.fire.length < 7 && Math.random() < 0.3 + 0.7 * f) { const x = (Math.random() < 0.5 ? rnd(0.4, 0.06) : rnd(0.94, 0.6)) * W, y = rnd(0.17, 0.04) * H, hue = rnd(360), n = 34; this.fire.push({ x, y, hue, a: 1, p: Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * rnd(1, 0.55), Math.sin((i / n) * TAU) * rnd(1, 0.55)]) }); }
    r.add(() => {
      for (const b of this.fire) {
        b.a -= dt * 0.75; const k = (1 - Math.max(0, b.a) ** 2.5) * H * 0.13;
        r.glow(b.x, b.y, H * 0.12, `hsl(${b.hue}, 100%, 60%)`, 0.5 * Math.max(0, b.a) ** 2);
        g.strokeStyle = `hsla(${b.hue}, 100%, 75%, ${Math.max(0, b.a)})`; g.lineWidth = 2; g.beginPath(); for (const [dx, dy] of b.p) { const y = b.y + dy * k + (1 - b.a) ** 2 * H * 0.04; g.moveTo(b.x + dx * k * 0.8, b.y + dy * k * 0.8 + (1 - b.a) ** 2 * H * 0.025); g.lineTo(b.x + dx * k, y); } g.stroke();
      }
      this.fire = this.fire.filter((b) => b.a > 0);
      for (let i = 0; i < 10; i++) {                   // the moving heads
        const side = i % 2 ? 1 : -1, x = vx + side * W * (0.13 + 0.08 * (i >> 1)), a = -Math.PI / 2 + side * 0.25 + 0.5 * Math.sin(now / (900 + i * 90) + i), L = H * 0.5, hue = (i * 47 + this.t * 20) % 360;
        const lg = g.createLinearGradient(x, H * 0.34, x + Math.cos(a) * L, H * 0.34 + Math.sin(a) * L); lg.addColorStop(0, `hsla(${hue},100%,70%,${0.14 + 0.4 * pulse * f})`); lg.addColorStop(1, `hsla(${hue},100%,60%,0)`);
        g.fillStyle = lg; g.beginPath(); g.moveTo(x, H * 0.34); g.lineTo(x + Math.cos(a - 0.06) * L, H * 0.34 + Math.sin(a - 0.06) * L); g.lineTo(x + Math.cos(a + 0.06) * L, H * 0.34 + Math.sin(a + 0.06) * L); g.fill();
      }
      r.glow(vx, vy * 1.2, H * (0.2 + 0.12 * f + 0.05 * pulse), '#ff8ad0', 0.75); r.glow(vx, vy, H * 0.06, '#ffffff', 0.9);
    });
    this.still('truss', (q) => { q.strokeStyle = '#1c1038'; q.lineWidth = 2; for (const u of [0.05, 0.34, 0.66, 0.95]) { const x = u * W, w = H * 0.016; q.fillStyle = 'rgba(12,6,30,0.85)'; q.fillRect(x - w, H * 0.1, w * 2, H * 0.3); q.strokeStyle = '#5b489a'; q.beginPath(); for (let y = 0.1; y < 0.4; y += 0.02) { q.moveTo(x - w, y * H); q.lineTo(x + w, (y + 0.02) * H); q.lineTo(x - w, (y + 0.02) * H); } q.moveTo(x - w, H * 0.1); q.lineTo(x - w, H * 0.4); q.moveTo(x + w, H * 0.1); q.lineTo(x + w, H * 0.4); q.stroke(); } });
    const n = 22, w = (W * 0.25) / n, at = (s, i) => (s < 0 ? W * 0.07 + i * w : W * 0.93 - (i + 1) * w);   // the screens: the spectrum in blocks
    this.still('screens', (q) => { q.fillStyle = 'rgba(40,20,80,0.6)'; for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (let j = 0; j < 12; j++) q.fillRect(at(s, i) + 1, H * 0.345 - j * H * 0.0135, w - 2, H * 0.0105); });
    const lit = Array.from({ length: n }, (_, i) => Math.round(band(spec, i / n) * 12 * (0.6 + 0.5 * f)));
    for (let j = 0; j < 12; j++) { g.fillStyle = `hsl(${190 + j * 13}, 100%, 62%)`; g.beginPath(); for (let i = 0; i < n; i++) if (j < lit[i]) for (const s of [-1, 1]) g.rect(at(s, i) + 1, H * 0.345 - j * H * 0.0135, w - 2, H * 0.0105); g.fill(); }
    g.fillStyle = '#07041a'; g.fillRect(0, H * 0.405, W, H);
    g.strokeStyle = '#07041a'; g.lineCap = 'round';
    for (const c of this.crowd) { const jump = Math.max(0, pulse - c.ph * 0.4) * H * 0.018 * (0.4 + f), x = c.x * W, y = H * 0.4 - jump, s = H * 0.011 * c.s; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.fillRect(x - s * 1.4, y + s * 0.9, s * 2.8, H * 0.05); if (c.arms) { g.lineWidth = s * 0.7; g.beginPath(); g.moveTo(x - s, y + s * 1.6); g.lineTo(x - s * 1.8, y - s * 2.2 * (0.6 + f)); g.moveTo(x + s, y + s * 1.6); g.lineTo(x + s * 1.8, y - s * 2.2 * (0.6 + f)); g.stroke(); } }
  }
}

// ----------------------------------------------------------------------------------------------- cabaret ---
/** A Paris cabaret: velvet curtains, a marquee of running bulbs, two spotlights, confetti. */
class Cabaret extends Scene {
  paint(g, W, H, { f, pulse, dt, now, spec }) {
    const r = this.r, { vx, vy } = r;
    this.still('hall', (q, w, h) => { q.fillStyle = radial(q, vx, h * 0.2, h * 0.04, w * 0.5, '#b8452c', '#22040f'); q.fillRect(0, 0, w, h); for (let i = -9; i <= 9; i++) { q.fillStyle = i % 2 ? 'rgba(255,190,90,0.13)' : 'rgba(80,0,30,0.15)'; q.beginPath(); q.moveTo(vx, h * 0.34); q.lineTo(vx + Math.sin(i * 0.17 - 0.085) * w, h * 0.34 - Math.cos(i * 0.17 - 0.085) * w); q.lineTo(vx + Math.sin(i * 0.17 + 0.085) * w, h * 0.34 - Math.cos(i * 0.17 + 0.085) * w); q.fill(); } });
    r.add(() => {
      for (const s of [-1, 1]) { const x = vx + s * W * 0.36, a = Math.atan2(H * 0.3, -s * W * (0.25 + 0.1 * Math.sin(now / 800 + s))), L = H * 0.75; const lg = g.createLinearGradient(x, 0, x + Math.cos(a) * L, Math.sin(a) * L); lg.addColorStop(0, `rgba(255,240,190,${0.4 + 0.25 * pulse})`); lg.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(x, -5); g.lineTo(x + Math.cos(a - 0.1) * L, Math.sin(a - 0.1) * L); g.lineTo(x + Math.cos(a + 0.1) * L, Math.sin(a + 0.1) * L); g.fill(); }
      r.glow(vx, vy * 1.3, H * (0.2 + 0.1 * f + 0.04 * pulse), '#ffb04a', 0.7); r.glow(vx, vy, H * 0.05, '#fff4d0', 0.9);
    });
    this.still('curtain', (q, w, h) => {                 // drawn back either side, a swag across the top
      for (const s of [-1, 1]) { const X = (u) => (s < 0 ? u : 1 - u) * w; for (let i = 0; i < 13; i++) { const a = i / 13, b = (i + 1.25) / 13, gr = q.createLinearGradient(X(a * 0.36), 0, X(b * 0.36), 0); gr.addColorStop(0, '#4a0312'); gr.addColorStop(0.45, '#d3172f'); gr.addColorStop(0.6, '#ff4a50'); gr.addColorStop(1, '#5c0416'); q.fillStyle = gr; q.beginPath(); q.moveTo(X(a * 0.36), -5); q.lineTo(X(b * 0.36), -5); q.quadraticCurveTo(X(b * 0.31), h * 0.2, X(b * 0.14), h * 0.31); q.quadraticCurveTo(X(b * 0.15), h * 0.4, X(b * 0.17), h); q.lineTo(X(a * 0.17), h); q.quadraticCurveTo(X(a * 0.15), h * 0.4, X(a * 0.14), h * 0.31); q.quadraticCurveTo(X(a * 0.31), h * 0.2, X(a * 0.36), -5); q.fill(); } q.strokeStyle = '#ffcf5a'; q.lineWidth = h * 0.011; q.beginPath(); q.moveTo(X(0), h * 0.31); q.quadraticCurveTo(X(0.08), h * 0.33, X(0.152), h * 0.305); q.stroke(); }
      for (let i = 0; i < 8; i++) { const x0 = (i / 8) * w, ww = w / 8, gr = q.createLinearGradient(0, 0, 0, h * 0.075); gr.addColorStop(0, '#6a0618'); gr.addColorStop(0.6, '#e0203a'); gr.addColorStop(1, '#7c0a1e'); q.fillStyle = gr; q.beginPath(); q.moveTo(x0, -2); q.quadraticCurveTo(x0 + ww / 2, h * 0.13, x0 + ww, -2); q.fill(); q.strokeStyle = '#ffcf5a'; q.lineWidth = 3; q.beginPath(); q.moveTo(x0, -2); q.quadraticCurveTo(x0 + ww / 2, h * 0.13, x0 + ww, -2); q.stroke(); }
    });
    const step = Math.floor(now / 110), n = 26;          // the bulbs run round an arch
    for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI, x = vx + Math.cos(a) * W * 0.3, y = H * 0.37 + Math.sin(a) * H * 0.31, on = (i + step) % 3 === 0, v = band(spec, Math.abs(i / n - 0.5) * 2); g.fillStyle = on ? '#fff6c8' : '#b8742c'; g.beginPath(); g.arc(x, y, H * 0.0065, 0, TAU); g.fill(); r.add(() => r.glow(x, y, H * (0.014 + 0.03 * v * f + 0.01 * pulse), '#ffc04a', on ? 0.95 : 0.3 + 0.4 * v)); }
    const C = ['#ffd23f', '#2ee6ff', '#ff4fb0', '#6bff5e', '#ffffff'];
    for (const p of this.drift(Math.round(16 + 80 * f), (any) => ({ x: rnd(W), y: any ? rnd(0.5 * H) : -10, v: rnd(90, 35), ph: rnd(6), c: Math.floor(rnd(5)) }), dt, (q, d) => { q.y += q.v * d; q.x += Math.sin(now / 400 + q.ph) * 24 * d; return q.y < H * 0.5; })) { g.fillStyle = C[p.c]; g.save(); g.translate(p.x, p.y); g.rotate(now / 300 + p.ph); g.scale(1, Math.cos(now / 170 + p.ph)); g.fillRect(-4, -2.5, 8, 5); g.restore(); }
  }
}

// ----------------------------------------------------------------------------------------- rainy window ---
/** A window at night with the rain on it: the town out of focus, drops running down, a lamp and a plant inside. */
class Rain extends Scene {
  init() { this.lights = Array.from({ length: 70 }, () => ({ x: Math.random(), y: rnd(0.4, 0.12), s: rnd(0.028, 0.008), hue: [38, 24, 200, 340, 160][Math.floor(rnd(5))], u: Math.random(), ph: rnd(6) })); this.runs = Array.from({ length: 34 }, () => ({ x: Math.random(), y: rnd(0.5), v: rnd(0.07, 0.015), s: rnd(3.4, 1.6), tail: [] })); }
  paint(g, W, H, { f, pulse, dt, now, spec }) {
    const r = this.r, { vx, vy } = r;
    this.sky(g, W, H, ['#0c1526', '#182a44', '#3b3a5c', '#6a4a5a'], 0.4);
    r.add(() => { r.glow(vx, vy * 1.2, H * (0.17 + 0.05 * pulse + 0.06 * f), '#ffd9a0', 0.6); r.glow(vx, vy, H * 0.05, '#fff6dc', 0.85); for (const l of this.lights) { const v = band(spec, l.u), x = l.x * W, y = l.y * H, s = l.s * H * (1 + 0.4 * v); g.fillStyle = `hsla(${l.hue}, 90%, 65%, ${0.12 + 0.4 * v * (0.4 + 0.6 * f)})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); g.strokeStyle = `hsla(${l.hue}, 90%, 75%, 0.22)`; g.lineWidth = 1; g.stroke(); } });
    this.still('drops', (q, w, h, rand) => { for (let i = 0; i < 620; i++) { const x = rand() * w, y = rand() * h * 0.5, s = 0.7 + rand() * 2.2; q.fillStyle = 'rgba(190,215,240,0.2)'; q.beginPath(); q.arc(x, y, s, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,255,255,0.5)'; q.fillRect(x - s * 0.4, y - s * 0.5, 1, 1); } });
    for (const d of this.runs) {
      d.y += d.v * dt * (0.5 + 1.2 * f) * (0.4 + Math.abs(Math.sin(now / 900 + d.x * 50))); d.x += Math.sin(d.y * 90) * 0.0004;
      if (d.y > 0.5) { d.y = -0.02; d.x = Math.random(); d.tail = []; }
      d.tail.push([d.x, d.y]); if (d.tail.length > 46) d.tail.shift();
      g.strokeStyle = 'rgba(180,210,245,0.22)'; g.lineWidth = d.s * 0.9; g.beginPath(); d.tail.forEach(([x, y]) => g.lineTo(x * W, y * H)); g.stroke();
      g.fillStyle = 'rgba(215,232,255,0.75)'; g.beginPath(); g.ellipse(d.x * W, d.y * H, d.s, d.s * 1.5, 0, 0, TAU); g.fill();
    }
    this.still('frame', (q, w, h) => {
      q.fillStyle = '#1c120e'; q.fillRect(0, 0, w, h * 0.014); q.fillRect(0, 0, w * 0.018, h); q.fillRect(w * 0.982, 0, w * 0.018, h); for (const u of [0.25, 0.75]) q.fillRect(w * u - w * 0.005, 0, w * 0.01, h * 0.4); q.fillRect(0, h * 0.395, w, h);
      const top = q.createLinearGradient(0, h * 0.395, 0, h * 0.41); top.addColorStop(0, '#5a3a26'); top.addColorStop(1, '#1c120e'); q.fillStyle = top; q.fillRect(0, h * 0.395, w, h * 0.015);
      const leaf = (x, y, a, L) => { q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = '#2c5a3c'; q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(L * 0.5, -L * 0.28, L, 0); q.quadraticCurveTo(L * 0.5, L * 0.28, 0, 0); q.fill(); q.strokeStyle = '#4f8a5c'; q.lineWidth = 1; q.beginPath(); q.moveTo(0, 0); q.lineTo(L * 0.9, 0); q.stroke(); q.restore(); };
      const px = w * 0.1, py = h * 0.36; for (let i = 0; i < 11; i++) leaf(px, py, -Math.PI * 0.95 + (i / 10) * Math.PI * 0.9, h * (0.08 + 0.035 * (i % 3))); q.fillStyle = '#a8553a'; q.beginPath(); q.moveTo(px - h * 0.03, py - 2); q.lineTo(px + h * 0.03, py - 2); q.lineTo(px + h * 0.022, h * 0.398); q.lineTo(px - h * 0.022, h * 0.398); q.fill();
      const lx = w * 0.89; q.fillStyle = '#3a261a'; q.fillRect(lx - 3, h * 0.27, 6, h * 0.12); q.beginPath(); q.ellipse(lx, h * 0.393, h * 0.03, h * 0.006, 0, 0, TAU); q.fill(); q.fillStyle = '#ffd08a'; q.beginPath(); q.moveTo(lx - h * 0.025, h * 0.21); q.lineTo(lx + h * 0.025, h * 0.21); q.lineTo(lx + h * 0.048, h * 0.28); q.lineTo(lx - h * 0.048, h * 0.28); q.fill();
    });
    r.add(() => r.glow(W * 0.89, H * 0.26, H * (0.22 + 0.03 * pulse), '#ff9d3c', 0.5));
  }
}

// -------------------------------------------------------------------------------------------------- Mars ---
/** Mars at war: the red planet filling the sky, its two moons, meteors coming down on black rock. */
class Mars extends Scene {
  init() { this.rocks = []; this.boom = []; }
  paint(g, W, H, { f, pulse, dt, now, spec, beat, bass }) {
    const r = this.r, { vx } = r, R = H * 0.2, cy = H * 0.14;
    this.sky(g, W, H, ['#060208', '#1c0510', '#5a0f14', '#d8421c'], 0.38);
    this.stars(g, W, H, now, 170, 0.26, 0.7);
    r.add(() => r.glow(vx, cy, R * (1.9 + 0.5 * f + 0.15 * pulse), '#ff3a14', 0.7));
    this.still('planet', (q, w, h, rand) => {
      q.save(); q.beginPath(); q.arc(vx, cy, R, 0, TAU); q.clip(); q.fillStyle = radial(q, vx - R * 0.35, cy - R * 0.35, R * 0.1, R * 1.5, '#ff9a5c', '#4a0c0a'); q.fillRect(vx - R, cy - R, R * 2, R * 2);
      for (let i = 0; i < 26; i++) { q.fillStyle = `rgba(${90 + 60 * rand()},20,12,${0.12 + 0.16 * rand()})`; q.beginPath(); q.ellipse(vx + (rand() - 0.5) * R * 2, cy + (rand() - 0.5) * R * 2, R * (0.2 + 0.5 * rand()), R * (0.02 + 0.07 * rand()), -0.2, 0, TAU); q.fill(); }
      for (let i = 0; i < 16; i++) { const a = rand() * TAU, d = Math.sqrt(rand()) * R * 0.9, s = R * (0.02 + 0.07 * rand()), x = vx + Math.cos(a) * d, y = cy + Math.sin(a) * d; q.fillStyle = 'rgba(60,8,6,0.5)'; q.beginPath(); q.arc(x, y, s, 0, TAU); q.fill(); q.strokeStyle = 'rgba(255,170,110,0.4)'; q.lineWidth = 1; q.beginPath(); q.arc(x + 1, y + 1, s, 0, Math.PI); q.stroke(); }
      q.restore(); for (const [x, y, s] of [[0.2, 0.08, 0.018], [0.84, 0.13, 0.026]]) { q.fillStyle = radial(q, x * w - s * h * 0.4, y * h - s * h * 0.4, 1, s * h * 1.6, '#e8b8a0', '#2c100c'); q.beginPath(); q.arc(x * w, y * h, s * h, 0, TAU); q.fill(); }
    });
    if (beat && this.rocks.length < 12 && Math.random() < 0.35 + 0.65 * f) { const s = Math.random() < 0.5 ? -1 : 1; this.rocks.push({ x: vx + s * rnd(0.46, 0.2) * W, y: -20, vx: -s * rnd(60, -90), v: rnd(0.5, 0.28) * H, s: rnd(1.4, 0.6) }); }
    r.add(() => {
      for (const m of this.rocks) { m.x += m.vx * dt; m.y += m.v * dt; const k = 0.3; const lg = g.createLinearGradient(m.x, m.y, m.x - m.vx * k, m.y - m.v * k); lg.addColorStop(0, 'rgba(255,220,150,0.95)'); lg.addColorStop(0.3, 'rgba(255,90,20,0.6)'); lg.addColorStop(1, 'rgba(255,40,10,0)'); g.strokeStyle = lg; g.lineCap = 'round'; g.lineWidth = 5 * m.s; g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(m.x - m.vx * k, m.y - m.v * k); g.stroke(); r.glow(m.x, m.y, 18 * m.s, '#ffd070', 0.9); if (m.y > H * 0.35) this.boom.push({ x: m.x, y: H * 0.35, a: 1, s: m.s }); }
      this.rocks = this.rocks.filter((m) => m.y <= H * 0.35);
      for (const b of this.boom) { b.a -= dt * 2; r.glow(b.x, b.y, H * 0.12 * b.s * (1.4 - b.a * 0.5), '#ff7a24', Math.max(0, b.a)); }
      this.boom = this.boom.filter((b) => b.a > 0);
    });
    this.still('land', (q, w, h, rand) => { ridge(q, w, h, rand, 0.37, 0.15, '#3a0c10', 0.7, 46); ridge(q, w, h, rand, 0.4, 0.1, '#16050a', 0.8, 60); q.fillStyle = '#10040a'; q.fillRect(0, h * 0.395, w, h); });
    r.add(() => { for (let i = 0; i < 24; i++) { const u = i / 23, v = band(spec, u); for (const x of [u * W * 0.34, W - u * W * 0.34]) r.glow(x, H * 0.395, H * (0.015 + 0.075 * v * (0.5 + f)), `hsl(${8 + 26 * v}, 100%, 52%)`, 0.3 + 0.5 * v); } r.glow(vx, H * 0.1, H * 0.06 * (1 + 0.4 * bass), '#fff0d0', 0.6); });
  }
}

// ----------------------------------------------------------------------------------------------- mandala ---
/** A kaleidoscope: rings of petals and stars turning against each other, each as tall as its band of the music. */
class Mandala extends Scene {
  paint(g, W, H, { th, f, pulse, now, spec }) {
    const r = this.r, { vx, vy } = r, [h1, h2] = th.hues, hc = th.corona, cy = vy * 1.5;
    g.fillStyle = radial(g, vx, cy, 0, W * 0.65, `hsl(${h1}, 75%, ${16 + 8 * f}%)`, `hsl(${h2}, 80%, 4%)`); g.fillRect(-10, -10, W + 20, H + 20);
    r.add(() => {
      const rings = 9;
      for (let i = rings; i >= 1; i--) {
        const grow = ((i + this.t * 0.22) % rings) / rings, rad = H * (0.035 + 0.95 * grow ** 1.5), n = i % 3 === 0 ? 24 : i % 3 === 1 ? 12 : 16, v = band(spec, (i % rings) / rings), rot = this.t * (i % 2 ? 0.12 : -0.09) + i;
        const hue = [h1, h2, hc][i % 3] + 30 * Math.sin(now / 4000 + i), a = Math.min(1, grow * 5) * (1 - grow * 0.55) * (0.5 + 0.5 * v + 0.2 * pulse), L = rad * (0.25 + 0.4 * v * (0.6 + f)), w = (Math.PI * rad) / n;
        g.save(); g.translate(vx, cy); g.rotate(rot);
        const p = new Path2D();
        for (let k = 0; k < n; k++) { const c = Math.cos((k / n) * TAU), s = Math.sin((k / n) * TAU), at = (x, y) => [x * c - y * s, x * s + y * c]; p.moveTo(...at(rad, 0)); if (i % 2) { p.quadraticCurveTo(...at(rad + L * 0.5, w * 0.9), ...at(rad + L, 0)); p.quadraticCurveTo(...at(rad + L * 0.5, -w * 0.9), ...at(rad, 0)); } else { p.lineTo(...at(rad + L * 0.5, w * 0.6)); p.lineTo(...at(rad + L, 0)); p.lineTo(...at(rad + L * 0.5, -w * 0.6)); p.closePath(); } }
        g.fillStyle = `hsla(${hue}, 100%, 55%, ${a * 0.4})`; g.fill(p); g.strokeStyle = `hsla(${hue + 20}, 100%, 72%, ${a})`; g.lineWidth = 1 + 2.5 * grow; g.stroke(p);
        g.fillStyle = `hsla(${hue + 60}, 100%, 80%, ${a})`; for (let k = 0; k < n; k++) { const q = ((k + 0.5) / n) * TAU; g.beginPath(); g.arc(Math.cos(q) * (rad + L * 0.5), Math.sin(q) * (rad + L * 0.5), 1.5 + 4 * grow * (0.5 + v), 0, TAU); g.fill(); }
        g.restore();
      }
      r.glow(vx, cy, H * (0.12 + 0.08 * f + 0.04 * pulse), `hsl(${hc}, 100%, 62%)`, 0.8); r.glow(vx, cy, H * 0.045, '#ffffff', 0.9);
    });
  }
}

// -------------------------------------------------------------------------------------------------- lake ---
/** The lake at midnight: a huge moon, mist, reeds, swans crossing with their reflections, feathers falling. */
class Lake extends Scene {
  init() { this.swans = Array.from({ length: 7 }, (_, i) => ({ x: (i + 0.5) / 7, y: rnd(0.39, 0.33), v: rnd(0.012, 0.005) * (i % 2 ? 1 : -1), black: i === 4 })); }
  paint(g, W, H, { f, pulse, dt, now, spec }) {
    const r = this.r, { vx } = r, hz = H * 0.29, R = H * 0.13, cy = H * 0.14;
    this.sky(g, W, H, ['#040b22', '#0d2450', '#2c4f86', '#86a4d0'], 0.31);
    this.stars(g, W, H, now, 150, 0.24);
    r.add(() => { r.glow(vx, cy, R * (2.6 + 0.8 * f + 0.2 * pulse), '#7fb0ff', 0.6); for (let i = 0; i < 3; i++) { g.strokeStyle = `rgba(170,205,255,${0.2 - i * 0.05})`; g.lineWidth = 2; g.beginPath(); g.arc(vx, cy, R * (1.3 + 0.35 * i + 0.15 * pulse), 0, TAU); g.stroke(); } });
    this.still('moon', (q, w, h, rand) => { q.fillStyle = radial(q, vx - R * 0.3, cy - R * 0.3, R * 0.1, R * 1.3, '#ffffff', '#b9cdf0'); q.beginPath(); q.arc(vx, cy, R, 0, TAU); q.fill(); q.save(); q.clip(); for (let i = 0; i < 18; i++) { q.fillStyle = 'rgba(110,135,185,0.16)'; q.beginPath(); q.arc(vx + (rand() - 0.5) * R * 1.8, cy + (rand() - 0.5) * R * 1.8, R * (0.05 + 0.2 * rand()), 0, TAU); q.fill(); } q.restore(); ridge(q, w, h, rand, 0.295, 0.085, '#0b1c3c', 0.8, 90); const wt = q.createLinearGradient(0, hz, 0, h); wt.addColorStop(0, '#3d629c'); wt.addColorStop(0.12, '#14305f'); wt.addColorStop(1, '#030817'); q.fillStyle = wt; q.fillRect(0, hz, w, h); });
    r.add(() => { for (let i = 0; i < 54; i++) { const u = i / 54, v = band(spec, (i % 24) / 24), y = hz + 2 + u * u * H * 0.45, w = R * (0.4 + 3.4 * u) * (0.6 + 0.8 * v); g.fillStyle = `rgba(190,215,255,${(0.5 - 0.42 * u) * (0.35 + v)})`; g.fillRect(vx - w / 2 + Math.sin(this.t * 2.4 + i * 1.3) * (4 + 14 * u), y, w, 1.5 + 2.5 * u); } for (let i = 0; i < 6; i++) r.glow(((i * 0.23 + this.t * 0.006) % 1.3 - 0.15) * W, hz + H * 0.012, W * 0.12, '#a9c4f0', 0.16); });
    for (const s of [...this.swans].sort((a, b) => a.y - b.y)) {
      s.x += s.v * dt * (0.6 + f); if (s.x > 1.06) s.x = -0.06; if (s.x < -0.06) s.x = 1.06;
      const k = H * 0.028 * (0.5 + (s.y - 0.3) * 8), x = s.x * W, y = s.y * H + Math.sin(now / 900 + s.x * 20) * 1.5, d = Math.sign(s.v);
      g.globalAlpha = 0.28; g.fillStyle = s.black ? '#000' : '#cfe0ff'; g.save(); g.translate(0, y + 2); g.scale(1, -0.75); swan(g, x, 0, k, d); g.restore(); g.globalAlpha = 1;
      if (!s.black) r.add(() => r.glow(x, y - k * 0.5, k * 2.2, '#9fc0ff', 0.35 + 0.25 * pulse)); g.fillStyle = s.black ? '#05070f' : '#f4f8ff'; swan(g, x, y, k, d); g.fillStyle = s.black ? '#d8202c' : '#ff9a3c'; g.beginPath(); g.arc(x + d * k * 1.08, y - k * 1.21, k * 0.09, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(200,220,255,0.35)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y + 1, k * (1.4 + 0.3 * pulse), k * 0.14, 0, 0, TAU); g.stroke();
    }
    this.still('reeds', (q, w, h, rand) => { q.strokeStyle = '#030a18'; q.fillStyle = '#030a18'; q.lineCap = 'round'; for (let i = 0; i < 110; i++) { const u = rand() ** 1.6 * 0.3, x = (i % 2 ? u : 1 - u) * w, L = h * (0.05 + 0.15 * rand()) * (1 - u * 2), b = h * 0.43, lean = (rand() - 0.5) * L * 0.35; q.lineWidth = 1 + 2 * rand(); q.beginPath(); q.moveTo(x, b); q.quadraticCurveTo(x, b - L * 0.6, x + lean, b - L); q.stroke(); if (i % 4 === 0) { q.beginPath(); q.ellipse(x + lean, b - L, 3, 11, lean / L, 0, TAU); q.fill(); } } });
    for (const p of this.drift(18, (any) => ({ x: rnd(W), y: any ? rnd(0.4 * H) : -12, v: rnd(28, 12), ph: rnd(6), s: rnd(8, 4) }), dt, (q, d) => { q.y += q.v * d; q.x += Math.sin(now / 800 + q.ph) * 30 * d; return q.y < H * 0.42; })) { g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(now / 800 + p.ph) * 0.9); g.fillStyle = 'rgba(240,246,255,0.8)'; g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, -p.s * 0.5, p.s, 0); g.quadraticCurveTo(0, p.s * 0.35, -p.s, 0); g.fill(); g.restore(); }
  }
}

// --------------------------------------------------------------------------------------------- riverboat ---
/** A paddle steamer on the river, in brass and teal: its wheel turns with the music, its funnels puff on the beat. */
class Riverboat extends Scene {
  init() { this.veil = 0.65; this.puffs = []; this.wheel = 0; }
  paint(g, W, H, { f, pulse, dt, now, spec, beat }) {
    const r = this.r, { vx, vy } = r, hz = H * 0.31;
    this.sky(g, W, H, ['#0c3a44', '#1c6a68', '#e0a24a', '#ffdf94'], 0.33);
    for (let i = -12; i <= 12; i++) { const v = band(spec, Math.abs(i) / 12), a = i * 0.135 + Math.sin(this.t * 0.2) * 0.02, hw = 0.034 + 0.02 * v, L = H * (0.5 + 0.8 * v * (0.5 + f)); g.fillStyle = `rgba(255,214,120,${0.12 + 0.3 * v})`; g.beginPath(); g.moveTo(vx, H * 0.2); for (const d of [-hw, hw]) g.lineTo(vx + Math.sin(a + d) * L, H * 0.2 - Math.cos(a + d) * L * 0.7); g.fill(); }
    r.add(() => { r.glow(vx, H * 0.17, H * (0.24 + 0.07 * f + 0.03 * pulse), '#ffb84a', 0.6); r.glow(vx, vy, H * 0.06, '#fff2c8', 0.8); });
    this.still('bank', (q, w, h, rand) => { ridge(q, w, h, rand, 0.315, 0.05, '#17484a', 0.5, 70); const wt = q.createLinearGradient(0, hz, 0, h); wt.addColorStop(0, '#d9a254'); wt.addColorStop(0.08, '#3f7f78'); wt.addColorStop(1, '#04191e'); q.fillStyle = wt; q.fillRect(0, hz, w, h); });
    for (let i = 0; i < 40; i++) { const u = i / 40, y = hz + 3 + u * u * H * 0.4, x = ((i * 0.317 + this.t * 0.03 * (1 + u)) % 1.1) * W; g.fillStyle = `rgba(255,226,150,${0.32 - 0.25 * u})`; g.fillRect(x, y, W * (0.03 + 0.06 * u), 1.4 + u * 2); }
    // the boat, sailing slowly in and out on the left
    const s = H * 0.17, bx = W * 0.19 + Math.sin(this.t * 0.07) * W * 0.04, by = H * 0.37 + Math.sin(now / 900) * 2;
    if (beat) for (const d of [-0.28, -0.06]) this.puffs.push({ x: bx + d * s, y: by - s * 1.42, a: 1, s: rnd(1.2, 0.8) });
    for (const p of this.puffs) { p.a -= dt * 0.42; p.y -= H * 0.045 * dt; p.x += W * 0.022 * dt; g.globalAlpha = Math.max(0, p.a) * 0.75; g.fillStyle = '#fff3da'; const q = s * 0.1 * p.s * (2 - p.a); for (const [dx, dy, k] of [[0, 0, 1], [-0.8, 0.2, 0.7], [0.8, 0.15, 0.75], [0.2, -0.6, 0.7]]) { g.beginPath(); g.arc(p.x + dx * q, p.y + dy * q, k * q, 0, TAU); g.fill(); } } g.globalAlpha = 1; this.puffs = this.puffs.filter((p) => p.a > 0);
    g.save(); g.translate(bx, by); g.scale(s, s);
    const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    for (const x of [-0.31, -0.09]) { box(x, -1.4, 0.07, 0.6, '#20282c'); box(x - 0.015, -1.42, 0.1, 0.05, '#e8b04a'); }
    g.fillStyle = '#b8322c'; g.beginPath(); g.moveTo(-0.95, -0.2); g.lineTo(0.95, -0.2); g.quadraticCurveTo(0.9, 0.02, 0.72, 0.04); g.lineTo(-0.82, 0.04); g.fill();
    box(-0.85, -0.5, 1.6, 0.3, '#fff3dc'); box(-0.7, -0.8, 1.2, 0.28, '#fbe7c2'); box(0.12, -1.02, 0.3, 0.22, '#fff3dc'); box(-0.9, -0.53, 1.72, 0.04, '#c8862c'); box(-0.75, -0.83, 1.32, 0.04, '#c8862c'); box(0.08, -1.05, 0.38, 0.04, '#b8322c');
    for (let i = 0; i < 9; i++) { const v = band(spec, i / 9); box(-0.76 + i * 0.165, -0.42, 0.085, 0.13, `rgba(255,${170 + 70 * v},70,${0.5 + 0.5 * v})`); if (i < 7) box(-0.62 + i * 0.165, -0.71, 0.08, 0.11, `rgba(255,${170 + 70 * v},70,${0.5 + 0.5 * v})`); }
    this.wheel += dt * (1 + 3 * f + 2 * pulse); g.translate(-0.95, -0.22); g.strokeStyle = '#8a1f1c'; g.lineWidth = 0.035; g.beginPath(); g.arc(0, 0, 0.3, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, 0.18, 0, TAU); for (let i = 0; i < 10; i++) { const a = this.wheel + (i / 10) * TAU; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 0.36, Math.sin(a) * 0.36); } g.stroke(); g.restore();
    r.add(() => { for (let i = 0; i < 4; i++) r.glow(bx - s * (0.95 + 0.14 * i), by + 2, s * (0.12 + 0.06 * Math.sin(now / 90 + i * 2)), '#fff6e0', 0.6 * (0.4 + f)); });
    // the jazz on the other bank: a brass horn, notes flying out
    const hx = W * 0.83, hy = H * 0.3, k = H * 0.1 * (1 + 0.06 * pulse);
    g.save(); g.translate(hx, hy); g.scale(-k, k); g.rotate(-0.25); g.strokeStyle = '#8a5a14'; g.lineWidth = 0.13; g.lineCap = 'round'; const horn = () => { g.beginPath(); g.moveTo(-1.1, 0.1); g.lineTo(0.5, 0.1); g.moveTo(-0.5, 0.12); g.bezierCurveTo(-0.75, 0.55, 0.35, 0.55, 0.2, 0.12); g.stroke(); }; horn(); g.strokeStyle = '#ffcf5a'; g.lineWidth = 0.085; horn(); g.fillStyle = '#ffcf5a'; g.beginPath(); g.moveTo(0.45, 0.04); g.quadraticCurveTo(0.95, 0.02, 1.12, -0.36); g.lineTo(1.12, 0.56); g.quadraticCurveTo(0.95, 0.18, 0.45, 0.16); g.fill(); g.fillStyle = '#a86c1a'; g.beginPath(); g.ellipse(1.12, 0.1, 0.1, 0.46, 0, 0, TAU); g.fill(); for (const x of [-0.28, -0.12, 0.04]) { g.fillStyle = '#ffe9a8'; g.fillRect(x, -0.12 + (band(spec, 0.3 + x) > 0.5 ? 0.06 : 0), 0.07, 0.24); } g.restore();
    if (beat && f > 0.2) (this.notes ??= []).push({ x: hx - k * 1.2, y: hy, a: 1, v: rnd(1, 0.5), c: Math.floor(rnd(3)) });
    for (const n of this.notes ?? []) { n.a -= dt * 0.45; n.x -= W * 0.07 * n.v * dt; n.y -= H * 0.1 * n.v * dt; g.globalAlpha = Math.max(0, n.a); g.fillStyle = ['#ffdf94', '#ff7a5c', '#8af0dc'][n.c]; g.font = `700 ${H * 0.045}px serif`; g.textAlign = 'center'; g.fillText(n.c ? '♪' : '♫', n.x + Math.sin(n.a * 9) * 8, n.y); } g.globalAlpha = 1; this.notes = (this.notes ?? []).filter((n) => n.a > 0);
  }
}

// ----------------------------------------------------------------------------------------------- pianola ---
/** Ragtime in neon: ribbons of piano keys waving across the sky, each key lit when its note sounds, playing cards
 *  and notes tumbling through. */
class Pianola extends Scene {
  glyph(k) {
    this.glyphs ??= ['♠', '♥', '♪', '♫', '♪'].map((ch, i) => {
      const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 96; q.textAlign = 'center';
      if (i < 2) { q.fillStyle = '#fffaf0'; q.fillRect(22, 11, 52, 74); }
      q.fillStyle = ['#1a1030', '#d81e3c', '#8af0ff', '#ffd86b', '#ff9ad8'][i]; q.font = `700 ${i < 2 ? 46 : 72}px serif`; q.fillText(`${ch}\uFE0E`, 48, i < 2 ? 64 : 70); return c;
    });
    return this.glyphs[k];
  }
  ribbon(g, W, H, spec, now, y0, amp, kh, k, ph, dir, f) {
    const n = 46, at = (u) => { const x = u * W * 1.1 - W * 0.05; return [x, H * (y0 + amp * Math.sin(u * k + this.t * 0.5 * dir + ph) + 0.05 * Math.abs(u - 0.5))]; };
    for (let i = 0; i < n; i++) {
      const [x0, a] = at(i / n), [x1, b] = at((i + 1) / n), v = band(spec, Math.abs(i / n - 0.5) * 2), on = Math.max(0, v - 0.45) * 1.8 * (0.4 + f), hue = 185 + (i / n) * 150;
      g.fillStyle = on > 0.1 ? `hsl(${hue}, 100%, ${88 - 28 * Math.min(1, on)}%)` : '#b9a6e6'; g.beginPath(); g.moveTo(x0, a); g.lineTo(x1, b); g.lineTo(x1, b + kh * H); g.lineTo(x0, a + kh * H); g.fill(); g.strokeStyle = '#2a1650'; g.lineWidth = 1.2; g.stroke();
      if (on > 0.1) this.r.add(() => this.r.glow((x0 + x1) / 2, a + kh * H, kh * H * (0.7 + on), `hsl(${hue}, 100%, 60%)`, Math.min(1, on)));
    }
    for (let i = 0; i < n; i++) { if ([2, 6].includes(i % 7)) continue; const [x, a] = at((i + 1) / n), w = (W / n) * 0.28; g.fillStyle = '#150a30'; g.fillRect(x - w, a - 1, w * 2, kh * H * 0.6); }
    void now;
  }
  paint(g, W, H, { f, pulse, dt, now, spec }) {
    const r = this.r, { vx, vy } = r;
    this.sky(g, W, H, ['#12062e', '#3a1270', '#8a1c8a', '#ff6a7c', '#3a0f50', '#12062e'], 0.75);
    this.stars(g, W, H, now, 110, 0.4, 0.6);
    r.add(() => { for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + this.t * 0.1, L = W * 0.6, v = band(spec, (i % 8) / 8); g.fillStyle = `hsla(${280 + (i % 2) * 60}, 100%, 60%, ${0.05 + 0.12 * v})`; g.beginPath(); g.moveTo(vx, vy); g.lineTo(vx + Math.cos(a - 0.1) * L, vy + Math.sin(a - 0.1) * L); g.lineTo(vx + Math.cos(a + 0.1) * L, vy + Math.sin(a + 0.1) * L); g.fill(); } });
    this.ribbon(g, W, H, spec, now, 0.06, 0.028, 0.065, 5, 0, 1, f); this.ribbon(g, W, H, spec, now, 0.235, 0.035, 0.1, 4, 2, -1, f);
    r.add(() => { r.glow(vx, vy, H * (0.17 + 0.08 * f + 0.05 * pulse), '#ff9ad0', 0.8); r.glow(vx, vy, H * 0.06, '#ffffff', 0.9); });
    for (const p of this.drift(20, (any) => ({ x: rnd(W), y: any ? rnd(0.45 * H) : 0.47 * H, v: rnd(46, 16), ph: rnd(6), k: Math.floor(rnd(5)) }), dt, (q, d) => { q.y -= q.v * d * (0.6 + f); return q.y > -30; })) {
      const s = H * 0.02;
      g.save(); g.translate(p.x + Math.sin(now / 900 + p.ph) * 18, p.y); g.rotate(Math.sin(now / 1100 + p.ph) * 0.6); if (p.k < 2) g.scale(Math.cos(now / 700 + p.ph), 1);
      g.drawImage(this.glyph(p.k), -s * 1.5, -s * 1.5, s * 3, s * 3); g.restore();
    }
  }
}

// ----------------------------------------------------------------------------------------------- the hive ---
/** Inside a hive: honeycomb glowing with the spectrum, honey running down it, and bees looping about to the beat. */
class Hive extends Scene {
  init() { this.veil = 0.7; }
  cells(W, H) {                                     // [x, y, size, how far from the light]
    const key = `${W}x${H}`;
    if (this.at === key) return this.comb;
    this.at = key; this.comb = [];
    const s = H * 0.036, dx = s * Math.sqrt(3), dy = s * 1.5;
    for (let row = 0, y = -s * 0.4; y < H * 0.47; row++, y += dy) {
      for (let x = row % 2 ? dx / 2 : 0; x < W + dx; x += dx) {
        const d = Math.hypot((x - W / 2) / W, (y - H * 0.1) / H);
        if (d > 0.13) this.comb.push([x, y, s * 0.9, Math.min(1, (d - 0.13) / 0.4)]);
      }
    }
    return this.comb;
  }
  hex(g, x, y, s) { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } g.closePath(); }
  paint(g, W, H, { f, spec, pulse, now, dt, bass }) {
    this.still('comb', (c, w, h, rand) => {
      const bg = c.createRadialGradient(w / 2, h * 0.1, 0, w / 2, h * 0.1, w * 0.6);
      bg.addColorStop(0, '#ffb52e'); bg.addColorStop(0.18, '#b35a08'); bg.addColorStop(0.5, '#4a1f05'); bg.addColorStop(1, '#170902');
      c.fillStyle = bg; c.fillRect(0, 0, w, h);
      for (const [x, y, s, d] of this.cells(w, h)) {
        this.hex(c, x, y, s); c.fillStyle = `hsl(${30 + 8 * rand()}, 85%, ${15 - 8 * d + 5 * rand()}%)`; c.fill();
        c.strokeStyle = `hsla(40, 100%, ${62 - 25 * d}%, 0.75)`; c.lineWidth = Math.max(1.5, s * 0.09); c.stroke();
      }
      const fl = c.createLinearGradient(0, h * 0.44, 0, h); fl.addColorStop(0, 'rgba(23, 9, 2, 0)'); fl.addColorStop(0.25, '#1c0b03'); fl.addColorStop(1, '#0a0401');
      c.fillStyle = fl; c.fillRect(0, h * 0.44, w, h * 0.56);
    });
    g.globalCompositeOperation = 'lighter';
    const cells = this.cells(W, H);
    cells.forEach(([x, y, s, d], i) => {              // honey light: each cell its own band, the lows nearest the middle
      const v = band(spec, d * 0.9 + 0.1 * ((i * 7919) % 13) / 13), a = Math.max(0, v - 0.25) * (0.25 + 0.75 * f);
      if (a < 0.03) return;
      this.hex(g, x, y, s * 0.82); g.fillStyle = `hsla(${34 + 16 * v}, 100%, ${48 + 14 * v}%, ${a * 0.85})`; g.fill();
    });
    const R = H * (0.16 + 0.05 * pulse + 0.05 * bass), sun = g.createRadialGradient(W / 2, H * 0.1, 0, W / 2, H * 0.1, R * 1.8);
    sun.addColorStop(0, 'rgba(255, 244, 200, 0.95)'); sun.addColorStop(0.3, 'rgba(255, 196, 64, 0.6)'); sun.addColorStop(1, 'rgba(255, 140, 0, 0)');
    g.fillStyle = sun; g.fillRect(W / 2 - R * 2, H * 0.1 - R * 2, R * 4, R * 4);
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 14; i++) {                    // honey running down from the top, longer on the bass
      const x = ((i + 0.5 + 0.3 * Math.sin(i * 5.1)) / 14) * W;
      if (Math.abs(x - W / 2) < W * 0.1) continue;
      const len = H * (0.04 + 0.05 * (0.5 + 0.5 * Math.sin(this.t * 0.35 + i * 1.9)) + 0.03 * bass * (i % 3)), w = H * (0.009 + 0.004 * (i % 3));
      g.fillStyle = '#f7a51c'; g.beginPath(); g.moveTo(x - w * 2.4, -2); g.quadraticCurveTo(x - w, H * 0.01, x - w, len); g.arc(x, len, w, Math.PI, 0, true); g.quadraticCurveTo(x + w, H * 0.01, x + w * 2.4, -2); g.fill();
      g.fillStyle = 'rgba(255, 246, 205, 0.75)'; g.fillRect(x - w * 0.55, H * 0.012, w * 0.35, len * 0.7);
    }
    const n = Math.round(9 + 13 * f);
    this.bees ??= Array.from({ length: 22 }, (_, i) => ({ side: i % 2 ? 1 : -1, x: rnd(0.4, 0.17), y: rnd(0.33, 0.06), a: rnd(0.09, 0.03), b: rnd(0.07, 0.02), v: rnd(1.9, 0.8), ph: rnd(6), s: rnd(1.25, 0.7) }));
    for (const b of this.bees.slice(0, n)) {
      const pos = (u) => [W / 2 + b.side * (b.x * W) + Math.sin(u) * b.a * W, b.y * H + Math.sin(2 * u + b.ph) * b.b * H];
      const u = this.t * b.v + b.ph, [x, y] = pos(u), [px, py] = pos(u - 0.05), s = H * 0.017 * b.s * (1 + 0.18 * pulse);
      g.fillStyle = 'rgba(255, 224, 130, 0.5)';       // the dotted line it flies
      for (let k = 2; k < 13; k++) { const [tx, ty] = pos(u - k * 0.085); g.globalAlpha = 0.75 * (1 - k / 13); g.fillRect(tx - 1.2, ty - 1.2, 2.4, 2.4); }
      g.globalAlpha = 1;
      g.save(); g.translate(x, y); if (x < px) g.scale(-1, 1); g.rotate(Math.atan2(y - py, Math.abs(x - px) + 1e-3) * 0.5);
      const flap = Math.sin(now / 16 + b.ph * 9);
      g.fillStyle = 'rgba(225, 245, 255, 0.72)';
      for (const k of [-0.35, 0.25]) { g.beginPath(); g.ellipse(k * s, -s * 0.95, s * 0.42, s * (0.72 + 0.22 * flap), k, 0, TAU); g.fill(); }
      g.beginPath(); g.ellipse(0, 0, s * 1.15, s * 0.74, 0, 0, TAU); g.fillStyle = '#ffce2b'; g.fill();
      g.save(); g.clip(); g.fillStyle = '#2a1304'; for (const k of [-0.72, -0.15, 0.42]) g.fillRect(k * s, -s, s * 0.27, s * 2); g.restore();
      g.strokeStyle = '#2a1304'; g.lineWidth = Math.max(1, s * 0.09); g.stroke();
      g.fillStyle = '#2a1304'; g.beginPath(); g.arc(s * 1.12, -s * 0.06, s * 0.44, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 1.26, -s * 0.16, s * 0.14, 0, TAU); g.fill();
      g.restore();
    }
  }
}

/** id: [the scene, its name in the menu, the highway's hues, its accent] */
export const THEMED = {
  synthwave: [Synthwave, 'Synthwave', [285, 320], 318],
  cavern: [Cavern, 'Mountain hall', [25, 265], 38],
  beach: [Beach, 'Havana evening', [330, 285], 28],
  meadow: [Meadow, 'Morning hills', [150, 205], 45],
  dunes: [Dunes, 'Desert night', [270, 340], 38],
  storm: [Storm, 'Thunderstorm', [225, 350], 355],
  festival: [Festival, 'Festival stage', [265, 310], 320],
  cabaret: [Cabaret, 'Cabaret', [345, 20], 40],
  rain: [Rain, 'Rainy window', [215, 255], 35],
  mars: [Mars, 'Mars', [355, 15], 18],
  mandala: [Mandala, 'Kaleidoscope', [280, 170], 45],
  lake: [Lake, 'Swan lake', [215, 230], 210],
  riverboat: [Riverboat, 'Riverboat', [185, 30], 42],
  pianola: [Pianola, 'Ragtime neon', [270, 310], 325],
  hive: [Hive, 'Beehive', [35, 20], 45],
};
