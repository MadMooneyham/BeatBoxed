// The note highway and the fullness meter, drawn on one canvas.

import { LANES, BLACK_LANE, KNOB_LANE } from './song.js';

const LANE_COLOR = ['#9fe7ff', '#a8f0d0', '#ffe6a0', '#ffb3c8', '#b69cff', '#ffae5c'];
const LANE_LABEL = ['WHITE 1-4', 'WHITE 5-8', 'WHITE 9-12', 'WHITE 13-16', 'BLACK', 'KNOB'];
const KEY_LABEL = ['D', 'F', 'J', 'K', 'SPACE', '← →'];
const J_COLOR = { perfect: '#9fffe0', good: '#9fd4ff', ok: '#ffe08a', miss: '#ff7a8a' };

export class Renderer {
  constructor(canvas) {
    this.c = canvas; this.g = canvas.getContext('2d');
    this.lookSec = 1.8;   // how far ahead the highway shows
  }

  resize() {
    const dpr = window.devicePixelRatio || 1, r = this.c.getBoundingClientRect();
    this.c.width = Math.round(r.width * dpr); this.c.height = Math.round(r.height * dpr);
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = r.width; this.h = r.height;
  }

  draw(game, perfNow) {
    const { g, w, h } = this, song = game.song, spb = song.spb;
    const b = game.beatAt(perfNow);           // what is being heard now
    const f = game.fullness;

    // Background: a glow that grows with the music.
    g.fillStyle = '#07060f'; g.fillRect(0, 0, w, h);
    const glow = g.createRadialGradient(w / 2, h * 0.9, 10, w / 2, h * 0.9, h * (0.5 + f * 0.7));
    glow.addColorStop(0, `rgba(120, 80, 255, ${0.12 + f * 0.3})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = glow; g.fillRect(0, 0, w, h);

    const hwW = Math.min(w * 0.62, 640), x0 = (w - hwW) / 2 - 40, laneW = hwW / LANES;
    const hitY = h * 0.84, pxPerSec = hitY / this.lookSec;
    const yOf = (beat) => hitY - (beat - b) * spb * pxPerSec;

    // Lanes
    for (let l = 0; l < LANES; l++) {
      const x = x0 + l * laneW;
      const since = perfNow - game.laneHits[l];
      g.fillStyle = l === BLACK_LANE ? 'rgba(60,40,110,0.45)' : l === KNOB_LANE ? 'rgba(90,50,10,0.35)' : 'rgba(255,255,255,0.04)';
      g.fillRect(x + 2, 0, laneW - 4, h);
      if (since < 160) {
        g.fillStyle = hexA(LANE_COLOR[l], 0.25 * (1 - since / 160));
        g.fillRect(x + 2, 0, laneW - 4, hitY);
      }
    }
    // Bar lines and beats
    for (const bar of song.bars) {
      for (let k = 0; k < 4; k++) {
        const y = yOf(bar.startBeat + k);
        if (y < -10 || y > hitY) continue;
        g.fillStyle = k === 0 ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.05)';
        g.fillRect(x0, y, hwW, k === 0 ? 2 : 1);
      }
    }
    // Hit line
    g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(x0, hitY - 1, hwW, 3);

    // Notes
    for (const n of song.chart) {
      if (n.kind === 'turn') {
        const yTop = yOf(n.end), yBot = yOf(n.beat);
        if (yBot < -20 || yTop > h) continue;
        if (n.judged && n.judged !== 'miss' && yTop > hitY) continue;
        const x = x0 + n.lane * laneW + 6, ww = laneW - 12;
        const filled = n.ticks ? n.ticks.size : 0;
        g.fillStyle = n.judged === 'miss' ? 'rgba(120,120,120,0.35)' : 'rgba(255,174,92,0.35)';
        roundRect(g, x, yTop, ww, Math.max(8, yBot - yTop), 10); g.fill();
        g.strokeStyle = LANE_COLOR[KNOB_LANE]; g.lineWidth = 2; g.stroke();
        // chevrons along the ribbon, lit as the hand turns
        const slices = Math.ceil((n.end - n.beat) / 0.5);
        for (let s = 0; s < slices; s++) {
          const yy = yOf(n.beat + s * 0.5 + 0.25);
          if (yy < -10 || yy > h) continue;
          g.fillStyle = n.ticks?.has(s) ? '#fff' : 'rgba(255,220,180,0.6)';
          g.font = 'bold 18px system-ui'; g.textAlign = 'center';
          g.fillText(n.dir > 0 ? '↻' : '↺', x + ww / 2, yy + 6);
        }
        void filled;
        continue;
      }
      const y = yOf(n.beat);
      if (y < -30) break;
      if (y > h + 20) continue;
      if (n.judged && n.judged !== 'miss') continue;
      const x = x0 + n.lane * laneW + 5, ww = laneW - 10, hh = 16;
      g.fillStyle = n.judged === 'miss' ? 'rgba(130,130,140,0.4)' : LANE_COLOR[n.lane];
      roundRect(g, x, y - hh / 2, ww, hh, 7); g.fill();
      if (!n.judged) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(x + 6, y - hh / 2 + 3, ww - 12, 3); }
    }

    // Lane labels
    g.textAlign = 'center';
    for (let l = 0; l < LANES; l++) {
      const cx = x0 + l * laneW + laneW / 2;
      g.fillStyle = hexA(LANE_COLOR[l], 0.9); g.font = '600 11px system-ui';
      g.fillText(LANE_LABEL[l], cx, hitY + 22);
      g.fillStyle = 'rgba(255,255,255,0.4)'; g.font = '11px system-ui';
      g.fillText(KEY_LABEL[l], cx, hitY + 38);
    }

    // Judgement flashes
    for (const fl of game.flashes) {
      const age = perfNow - fl.at;
      if (age > 600) continue;
      const cx = x0 + fl.lane * laneW + laneW / 2, a = 1 - age / 600;
      g.fillStyle = hexA(J_COLOR[fl.j], a);
      g.font = `bold ${14 + (1 - a) * 4}px system-ui`;
      g.fillText(fl.j.toUpperCase(), cx, hitY - 30 - age * 0.04);
      if (fl.j !== 'miss' && fl.j !== 'perfect' && fl.dt) {
        g.font = '10px system-ui'; g.fillText(fl.dt < 0 ? 'early' : 'late', cx, hitY - 16 - age * 0.04);
      }
      if (fl.j !== 'miss' && age < 200) {
        g.strokeStyle = hexA(J_COLOR[fl.j], 1 - age / 200); g.lineWidth = 3;
        g.beginPath(); g.arc(cx, hitY, 10 + age * 0.15, 0, Math.PI * 2); g.stroke();
      }
    }

    // Combo
    if (game.combo >= 4) {
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = 'bold 44px system-ui';
      g.fillText(game.combo, x0 + hwW / 2, h * 0.3);
      g.font = '12px system-ui'; g.fillStyle = 'rgba(255,255,255,0.5)';
      g.fillText('COMBO', x0 + hwW / 2, h * 0.3 + 18);
    }

    // Count-in
    if (b < 0) {
      g.fillStyle = 'rgba(255,255,255,0.8)'; g.font = 'bold 28px system-ui';
      g.fillText(`${song.def.title}`, x0 + hwW / 2, h * 0.45);
      g.font = '14px system-ui'; g.fillStyle = 'rgba(255,255,255,0.55)';
      g.fillText(`${song.def.genre} · ${song.bpm} BPM`, x0 + hwW / 2, h * 0.45 + 24);
    }

    this.drawMeter(game, x0 + hwW + 40, perfNow);
    this.drawHud(game, x0);
  }

  drawMeter(game, x, perfNow) {
    const { g, h } = this, top = h * 0.12, bot = h * 0.84, H = bot - top, W = 26;
    const f = game.fullness, states = game.seq.states();
    g.fillStyle = 'rgba(255,255,255,0.07)'; roundRect(g, x, top, W, H, 13); g.fill();
    const grad = g.createLinearGradient(0, bot, 0, top);
    grad.addColorStop(0, '#3a2a8a'); grad.addColorStop(0.5, '#7a5cff'); grad.addColorStop(1, '#9fffe0');
    g.fillStyle = grad;
    roundRect(g, x, bot - H * f, W, H * f, 13); g.fill();
    // where the playing is pulling it
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(x - 4, bot - H * game.target - 1, W + 8, 2);
    g.textAlign = 'left';
    let coreN = 0;
    for (const s of states) {
      const y = s.core ? bot + 16 * coreN++ : bot - H * s.enter;
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + W, y, 8, 1);
      g.font = s.on ? '600 12px system-ui' : '12px system-ui';
      g.fillStyle = s.on ? '#fff' : 'rgba(255,255,255,0.35)';
      g.fillText(`${s.name}${s.core ? ' (core)' : ''}`, x + W + 12, y + 4 - (s.core ? 0 : 0));
    }
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.font = '600 11px system-ui';
    g.fillText('FULLNESS', x - 8, top - 12);
    void perfNow;
  }

  drawHud(game, x0) {
    const { g } = this;
    g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = 'bold 20px system-ui';
    g.fillText(Math.round(game.score).toLocaleString(), Math.max(16, x0 - 180), 40);
    g.font = '12px system-ui'; g.fillStyle = 'rgba(255,255,255,0.5)';
    const c = game.counts;
    g.fillText(`perfect ${c.perfect}  good ${c.good}  ok ${c.ok}  miss ${c.miss}`, Math.max(16, x0 - 180), 60);
    g.fillText('Esc: back to the tracks', Math.max(16, x0 - 180), 78);
  }
}

function roundRect(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${Math.max(0, a)})`;
}
