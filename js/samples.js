// SPDX-License-Identifier: GPL-3.0-only
// The sampled instruments: recordings of real ones (samples/<name>/, made by tools/build-samples.py from free
// libraries; credits in SAMPLES.md). A set is a few notes across the range, a velocity layer or two, the sustained
// ones looping; a note plays the nearest recording, repitched. Loaded per song (only what it uses), decoded once and
// shared by every engine (an AudioBuffer plays in any context at its rate).
//
//   await loadSets(['piano', 'strings'])      // (fails quietly: a set that won't load leaves its synth voice playing)
//   const set = loaded('piano')               // the set, or null if it isn't (yet)
//   playSet(e, set, dest, t, note, dur, vel, opts)

const BASE = new URL('../samples/', import.meta.url);
const sets = new Map();                          // name -> { man, zones, ready } | Promise
let decoder = null;                              // (an offline context, only to decode with)

async function fetchSet(name) {
  const man = await (await fetch(new URL(`${name}/manifest.json`, BASE))).json();
  decoder ??= new OfflineAudioContext(1, 1, man.sampleRate);
  const zones = await Promise.all(man.zones.map(async (z) => {
    const data = await (await fetch(new URL(`${name}/${z.file}`, BASE))).arrayBuffer();
    return { ...z, buf: await decoder.decodeAudioData(data) };
  }));
  const set = { name, man, zones, layers: man.layers };
  sets.set(name, set);
  return set;
}

/** Loads these sets (each once, however many ask); resolves when all have loaded or failed. */
export function loadSets(names) {
  return Promise.all([...new Set(names)].map((n) => {
    const s = sets.get(n);
    if (s) return s instanceof Promise ? s.catch(() => null) : s;
    const p = fetchSet(n).catch((err) => { console.warn(`samples "${n}" didn't load; its synth voice plays`, err); sets.delete(n); return null; });
    sets.set(n, p);
    return p;
  }));
}

/** Recordings off (true): every sampled voice plays its synth voice. For comparing: ?samples=off in the address. */
let off = typeof location !== 'undefined' && new URLSearchParams(location.search).get('samples') === 'off';
export function samplesOff(v) { off = !!v; }

export function loaded(name) {
  if (off) return null;
  const s = sets.get(name);
  return s && !(s instanceof Promise) ? s : null;
}

/** The recording a note plays: the nearest note in the layer its velocity picks (the loud one from 0.7 up). */
function zoneFor(set, note, vel) {
  const layer = set.layers === 2 ? (vel >= 0.7 ? 1 : 0) : Math.min(set.layers - 1, Math.floor(vel * set.layers));
  let best = null, bd = 1e9;
  for (const z of set.zones) {
    if (z.vel !== layer) continue;
    const d = Math.abs(z.note - note) + (z.note < note ? 0.1 : 0);   // (a tie: shift a recording down, it sounds truer)
    if (d < bd) { bd = d; best = z; }
  }
  return best ?? set.zones[0];
}

/** One note. opts: a (attack, s), r (release, s), level, detune (cents), pan, cutoff (Hz: a gentle low-pass),
 *  start (s into the recording: skip some attack), rate (playback rate on top of the pitch: 'tape' tricks). */
export function playSet(e, set, dest, t, note, dur, vel, o = {}) {
  const { ctx } = e, z = zoneFor(set, note, vel);
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = z.buf;
  src.playbackRate.value = 2 ** ((note - z.note + ((z.tune ?? 0) + (o.detune ?? 0)) / 100) / 12) * (o.rate ?? 1);
  if (z.loopEnd) { src.loop = true; src.loopStart = z.loopStart; src.loopEnd = z.loopEnd; }
  const level = (o.level ?? 1) * vel ** 1.3, a = o.a ?? 0.002, r = o.r ?? (z.loopEnd ? 0.35 : 0.2);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + a);
  const off = t + Math.max(dur, a + 0.01);
  g.gain.setValueAtTime(level, off);
  g.gain.setTargetAtTime(0, off, r / 4);
  let out = g;
  if (o.cutoff) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.5; f.frequency.value = o.cutoff; g.connect(f); out = f; }
  if (o.pan) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; out.connect(p); out = p; }
  src.connect(g); out.connect(dest);
  const natural = z.loopEnd ? Infinity : t + (z.buf.duration - (o.start ?? 0)) / src.playbackRate.value;
  src.start(t, o.start ?? 0);
  src.stop(Math.min(natural, off + r * 1.5) + 0.01);
}

/** One percussion hit (a 'hits' set: pieces with velocity layers and round robins): the layer its velocity picks,
 *  the next round robin each time. opts: level, pan, rate (pitch, as a playback rate), cutoff. */
const rrNext = new Map();
export function playHit(e, set, dest, t, piece, vel, o = {}) {
  const all = set.zones.filter((z) => z.piece === piece);
  if (!all.length) return;
  const layer = Math.min(all[0].layers - 1, Math.floor(Math.min(0.999, vel) * all[0].layers));
  const pool = all.filter((z) => z.vel === layer), key = `${set.name}/${piece}/${layer}`;
  const i = (rrNext.get(key) ?? 0) % pool.length; rrNext.set(key, i + 1);
  const { ctx } = e, src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = pool[i].buf;
  src.playbackRate.value = o.rate ?? 1;
  g.gain.value = (o.level ?? 1) * (0.35 + 0.65 * vel);   // (the layer already carries most of the dynamics)
  let out = g;
  if (o.cutoff) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.5; f.frequency.value = o.cutoff; g.connect(f); out = f; }
  if (o.pan) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; out.connect(p); out = p; }
  src.connect(g); out.connect(dest);
  src.start(t);
}
