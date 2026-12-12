// Practice speeds: a stretch of a song played slower at the same pitch. The tiers are mixed into one stereo buffer and
// stretched by overlapping short frames, each nudged by a few milliseconds to line up with the one before (WSOLA), so
// notes keep their pitch and the beat stays where the chart has it. Made before playing; nothing runs during play.

const FRAME = 3840, HOP = FRAME / 2, SEEK = 480, COARSE = 8;   // (samples at 48 kHz: 80 ms frames, nudged by up to 10 ms)
const breathe = () => new Promise((r) => setTimeout(r, 0));

/** The tiers' [from, to] seconds at `rate` (1: as recorded), as [left, right]. onProgress(0..1). */
export async function stretched(parts, from, to, rate, sr, onProgress) {
  const a = Math.max(0, Math.floor(from * sr)), len = Math.max(1, Math.ceil(to * sr) - a), mix = [new Float32Array(len), new Float32Array(len)];
  for (const { buffer, gain = 1 } of parts) {
    for (let c = 0; c < 2; c++) {
      const d = buffer.getChannelData(Math.min(c, buffer.numberOfChannels - 1)), m = mix[c], n = Math.min(len, d.length - a);
      for (let i = 0; i < n; i++) m[i] += d[a + i] * gain;
    }
    await breathe();
  }
  if (rate === 1) { onProgress?.(1); return mix; }
  const mono = new Float32Array(len), low = new Float32Array(Math.ceil(len / COARSE));
  for (let i = 0; i < len; i++) { mono[i] = mix[0][i] + mix[1][i]; low[(i / COARSE) | 0] += mono[i] / COARSE; }
  const outLen = Math.ceil(len / rate), out = [new Float32Array(outLen + FRAME), new Float32Array(outLen + FRAME)];
  const win = new Float32Array(FRAME);
  for (let i = 0; i < FRAME; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / FRAME);
  // how alike the sound at p is to the one at q (what would have followed on), over half a frame
  const like = (x, p, q, n, by) => {
    let s = 0, e = 1e-6;
    for (let i = 0; i < n; i += by) { const v = x[p + i] || 0; s += v * (x[q + i] || 0); e += v * v; }
    return s / Math.sqrt(e);
  };
  let prev = null, t = performance.now();
  for (let k = 0, o = 0; o < outLen; k++, o += HOP) {
    const ideal = Math.round(o * rate);
    let at = ideal;
    if (prev != null) {
      const next = prev + HOP, lowNext = Math.round(next / COARSE), span = SEEK / COARSE;
      let best = -Infinity, near = 0;
      for (let d = -span; d <= span; d++) {          // coarsely, then to the sample pair; leaning to the true place
        const p = Math.round(ideal / COARSE) + d; if (p < 0) continue;
        const v = like(low, p, lowNext, HOP / COARSE, 1) * (1 - 0.1 * (Math.abs(d) / span)); if (v > best) { best = v; near = p * COARSE; }
      }
      best = -Infinity;
      for (let p = Math.max(0, near - COARSE); p <= near + COARSE; p += 2) { const v = like(mono, p, next, HOP, 4); if (v > best) { best = v; at = p; } }
    }
    for (let c = 0; c < 2; c++) {
      const x = mix[c], y = out[c];
      for (let i = k ? 0 : HOP; i < FRAME; i++) y[o + i - HOP < 0 ? 0 : o + i - HOP] += (x[at + i - HOP] || 0) * win[i];
    }
    prev = at;
    if (performance.now() - t > 30) { onProgress?.(o / outLen); await breathe(); t = performance.now(); }
  }
  onProgress?.(1);
  return out.map((y) => y.subarray(0, outLen));
}
