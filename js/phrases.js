// Charting by the phrase (DESIGN.md "Charts"). A chart stays with one instrument until its phrase ends and only
// changes at a rest; where the lead rests, a whole phrase of another instrument fills in. Each easier level is the
// one above it with whole rhythmic positions taken out, the same ones bar after bar, so what is left still has the
// part's own rhythm. levels.js turns the result into chart files.
// Plain data in, plain data out: the notes here are { beat, end, pitch, amp, src, mp, row, key, stem, also, chord }.

import { BLACK_AFTER } from './song.js';
import { scaleSteps } from './theory.js';

// Each level: how many notes a second to aim for over the song (a sparse part gives fewer), how close two may come,
// how many may run on at a short spacing (beats), and what share of the notes may be chords, how close (seconds).
export const RULES = {
  expert: { nps: 5, min: 0.08, chords: 0.25, chordSecs: 0.2 },
  hard: { nps: 3.5, min: 0.1, short: 0.375, run: 6, chords: 0.18, chordSecs: 0.3 },
  normal: { nps: 2.5, min: 0.2, short: 0.375, run: 2, chords: 0.1, chordSecs: 0.42 },
  easy: { nps: 1.5, min: 0.32, short: 0.75, run: 5, chords: 0 },
};
const ATTACK_MIN = 1.1;       // a note's attack in its stem, against the stem's usual (bbimport.py)
const REST = 1, ONSET_GAP = 1.5;   // a phrase ends at a rest of a beat, with this many beats from note to note
const STREAM = 16;            // a stream with no rest divides on these beats (four bars), so it can be answered
const LEAP = 9;               // semitones: a lone note this far from both its neighbours is a stray
const mod = (x, m) => ((x % m) + m) % m;
const r4 = (x) => Math.round(x * 10000) / 10000;
const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 0;

/** How strong a beat position is in the bar: the downbeat most, then beats, eighths, sixteenths. */
export function metric(beat, bpb = 4) {
  const x = mod(beat, bpb), on = (v) => Math.abs(v - Math.round(v)) < 1e-3;
  if (x < 1e-3 || bpb - x < 1e-3) return 4;
  if (on(x)) return Math.round(x) % 2 === 0 ? 3 : 2.5;
  return on(x * 2) ? 1.5 : 1;
}

/** Beats on the grid: sixteenths; triplets only in a bar where several notes fit them clearly better (one alone
 *  is the transcription being early or late, not a triplet). */
export function snapAll(beats, bpb = 4) {
  const likes = (b) => { const q = Math.round(b * 4) / 4, t = Math.round(b * 3) / 3; return Math.abs(b - t) < 0.4 * Math.abs(b - q) && Math.abs(b - q) > 0.06; };
  const bars = new Map();
  for (const b of beats) if (likes(b)) { const k = Math.floor(b / bpb); bars.set(k, (bars.get(k) ?? 0) + 1); }
  return beats.map((b) => (likes(b) && bars.get(Math.floor(b / bpb)) >= 3 ? r4(Math.round(b * 3) / 3) : Math.round(b * 4) / 4));
}

/** A stem as one line: its clear notes on the grid, one at a time (what sounds with it kept in `also`, for chords),
 *  strays brought back to the line, each on its key. */
export function lineOf(stem, name, { tm, bpb, total, key }) {
  const raw = (stem?.notes ?? []).filter((n) => (n.amp ?? 1) >= 0.2 && n.end - n.beat > 0.05 && ((n.attack ?? 9) >= ATTACK_MIN || n.src === 'both'));
  const at = new Map();
  snapAll(raw.map((n) => n.beat), bpb).forEach((beat, i) => {
    if (beat < 0 || beat >= total) return;
    const n = raw[i], k = beat.toFixed(3);
    if (!at.has(k)) at.set(k, []);
    at.get(k).push({ beat, endRaw: n.end, pitch: n.pitch, amp: n.amp ?? 0.5, src: n.src, mp: n.mp, drum: n.drum, stem: name });
  });
  const drums = stem?.kind === 'drums', groups = [...at.values()].sort((a, b) => a[0].beat - b[0].beat);
  let line = [], last = null;
  for (const g of groups) {           // of several at once: the loudest, leaning to the one nearest the line so far
    g.sort((a, b) => b.amp - a.amp - (drums || last == null ? 0 : (Math.abs(b.pitch - last) - Math.abs(a.pitch - last)) / 40));
    const n = g[0];
    n.also = drums ? [] : g.slice(1).filter((x) => x.pitch !== n.pitch).map((x) => x.pitch);
    last = n.pitch; line.push(n);
  }
  if (!drums) line = tidyLeaps(line, bpb);
  const out = [];                     // none closer than hands can go: the stronger position stays
  for (const n of line) {
    const p = out[out.length - 1];
    if (p && tm.secAt(n.beat) - tm.secAt(p.beat) < RULES.expert.min) {
      if (metric(n.beat, bpb) + n.amp > metric(p.beat, bpb) + p.amp) out[out.length - 1] = n;
    } else out.push(n);
  }
  for (let i = 0; i < out.length; i++) {
    const n = out[i];
    n.end = drums ? n.beat : Math.max(n.beat + 0.25, Math.min(Math.round(n.endRaw * 4) / 4, out[i + 1]?.beat ?? Infinity));
  }
  return drums ? out.map((n) => ({ ...n, row: 'white', key: DRUM_KEY[n.drum] ?? 7 })) : placeKeys(out, key);
}
const DRUM_KEY = { kick: 2, tom: 5, snare: 7, hat: 12, cymbal: 14 };   // (a drum hit's white key, 0-based)

/** A lone note far from both its neighbours, which are close to each other, breaks the line: the transcription heard
 *  an octave, or another instrument leaking in. It stays if the part does it again (the same leap some bars away)
 *  or the MIDI heard it too; a weak one goes; another comes back to the line's octave. */
function tidyLeaps(line, bpb) {
  const by = new Map(line.map((n) => [n.beat.toFixed(3), n.pitch])), amp = median(line.map((n) => n.amp));
  const again = (n) => [1, 2, 4, 8, 16].some((k) => [-1, 1].some((s) => Math.abs((by.get((n.beat + s * k * bpb).toFixed(3)) ?? -99) - n.pitch) <= 1));
  const out = [];
  line.forEach((n, i) => {
    const a = out[out.length - 1], c = line[i + 1];
    if (a && c && c.beat - a.beat <= 2 && Math.abs(a.pitch - c.pitch) <= 5 && Math.abs(n.pitch - a.pitch) >= LEAP && Math.abs(n.pitch - c.pitch) >= LEAP
      && n.src !== 'both' && !again(n)) {
      if (n.amp < 0.75 * amp) return;
      while (n.pitch - a.pitch > 6) n.pitch -= 12;
      while (a.pitch - n.pitch > 6) n.pitch += 12;
    }
    out.push(n);
  });
  return out;
}

/** Each pitch on an FM-1 key: white keys by scale step (one key a step, as Penumbra's white keys go), the melody's
 *  range centred on the sixteen keys (a phrase that climbs moves right); notes outside the key's scale go to the
 *  black key nearest where their pitch would sit. A melody wider than 16 steps has its outliers folded an octave. */
export function placeKeys(notes, key) {
  const step = scaleSteps(key || 'C major');
  const inScale = (p) => step(p) !== step(p - 1);       // (a scale tone: the one below it is another step)
  const whites = notes.filter((n) => inScale(n.pitch)).map((n) => step(n.pitch));
  let lo = 0, best = -1;
  if (whites.length) {
    const min = Math.min(...whites), max = Math.max(...whites);
    for (let s = min - 15; s <= max; s++) {
      const c = whites.filter((w) => w >= s && w <= s + 15).length;
      if (c > best) { best = c; lo = s; }
    }
  }
  const fold = (s) => { while (s < lo) s += 7; while (s > lo + 15) s -= 7; return s; };
  const folded = whites.map(fold);
  const used = folded.length ? [Math.min(...folded), Math.max(...folded)] : [lo, lo];
  const pad = Math.max(0, Math.floor((15 - (used[1] - used[0])) / 2));
  const whiteAt = (p) => fold(step(p)) - used[0] + pad;
  return notes.map((n) => {
    if (inScale(n.pitch)) return { ...n, row: 'white', key: Math.max(0, Math.min(15, whiteAt(n.pitch))) };
    const w = whiteAt(n.pitch - 1) + 0.5;             // (between the scale tone below and the next)
    let k = 0;
    BLACK_AFTER.forEach((a, i) => { if (Math.abs(a + 0.5 - w) < Math.abs(BLACK_AFTER[k] + 0.5 - w)) k = i; });
    return { ...n, row: 'black', key: k };
  });
}

/** The phrases laid on the keys so the hands stay together (David, 2026-12-12: "keep streams and phrases a bit closer
 *  together unless there is musically a good reason to spread them"). Within a phrase a pitch always has the same key
 *  and higher is always further right, but leaps are drawn in: steps stay steps, anything wider is two keys. Pitches
 *  an octave off that only make the line jump about are folded back; a run that really climbs keeps its range. Higher
 *  phrases sit further right, and one that follows straight on starts near where the last one ended. */
export function layPhrases(phrases, key) {
  const step = scaleSteps(key || 'C major'), inScale = (p) => step(p) !== step(p - 1);
  const floor = (p) => (inScale(p) ? step(p) : step(p - 1));        // (a black note sits just above this scale tone)
  const tunes = phrases.filter((p) => p.notes.length && !p.notes[0].drum);
  const mids = tunes.map((p) => median(p.notes.map((n) => floor(n.pitch)))), lo = Math.min(...mids), hi = Math.max(...mids);
  const homes = new Map();
  let last = null;
  tunes.forEach((ph, i) => {
    const ns = ph.notes, at = new Map(ns.map((n) => [n.pitch, floor(n.pitch)]));
    const cost = () => {                               // (how much the line jumps; a move turned into a repeat is bad too)
      let c = 0;
      for (let k = 1; k < ns.length; k++) { const d = Math.abs(at.get(ns[k].pitch) - at.get(ns[k - 1].pitch)); c += Math.max(0, d - 2) + (d === 0 && ns[k].pitch !== ns[k - 1].pitch ? 4 : 0); }
      return c;
    };
    let now = cost();
    for (let turn = 0; turn < 6; turn++) {
      let moved = false;
      for (const p of [...at.keys()].sort((a, b) => Math.abs(at.get(b) - mids[i]) - Math.abs(at.get(a) - mids[i]))) {
        const was = at.get(p);
        if (Math.abs(was - mids[i]) < 4) continue;
        at.set(p, was + (was > mids[i] ? -7 : 7));
        const c = cost();
        if (c < now - 1) { now = c; moved = true; } else at.set(p, was);
      }
      if (!moved) break;
    }
    const steps = [...new Set(at.values())].sort((a, b) => a - b), pos = new Map();
    let x = 0;
    steps.forEach((s, k) => { if (k) x += Math.min(2, s - steps[k - 1]); pos.set(s, x); });
    if (x > 10) { x = 0; steps.forEach((s, k) => { if (k) x++; pos.set(s, x); }); }
    if (x > 15) { for (const s of steps) pos.set(s, Math.round((pos.get(s) * 15) / x)); x = 15; }
    // where on the keyboard: by how high the phrase is, near the last one, and not all in one zone
    const want = 4 + (hi > lo ? (7 * (mids[i] - lo)) / (hi - lo) : 3.5), line = ns.map((n) => pos.get(at.get(n.pitch))), mid = median(line);
    const id = line.slice(0, 24).join(), gap = last ? ns[0].beat - last.beat : 99;
    let best = null;
    for (let o = 0; o + x <= 15; o++) {
      let moves = 0, cross = 0;
      for (let k = 1; k < line.length; k++) if (line[k] !== line[k - 1]) { moves++; if ((line[k] + o) >> 2 !== (line[k - 1] + o) >> 2) cross++; }
      const c = 0.5 * Math.abs(o + mid - want) + (moves ? 5 * Math.max(0, 0.4 - cross / moves) : 0)
        + (gap <= 2 ? Math.max(0, Math.abs(o + line[0] - last.key) - 2) : 0) - (homes.get(id) === o ? 1.5 : 0);
      if (!best || c < best.c) best = { c, o };
    }
    homes.set(id, best.o);
    ns.forEach((n, k) => {
      const w = line[k] + best.o;
      if (inScale(n.pitch)) { n.row = 'white'; n.key = w; return; }
      let b = 0;
      BLACK_AFTER.forEach((a, j) => { if (Math.abs(a - w) < Math.abs(BLACK_AFTER[b] - w)) b = j; });
      n.row = 'black'; n.key = b;
    });
    last = { beat: ns[ns.length - 1].beat, key: line[line.length - 1] + best.o };
  });
  return phrases;
}

/** A line cut into phrases: at its rests, and a stream with none every four bars. `cuts`: beats where the music
 *  changes section (a phrase may end there too). */
export function phrasesOf(line, { cuts = [] } = {}) {
  const out = [];
  let cur = [];
  const close = () => { if (cur.length) out.push({ stem: cur[0].stem, notes: cur, beat: cur[0].beat, end: cur[cur.length - 1].beat }); cur = []; };
  for (const n of line) {
    const p = cur[cur.length - 1];
    if (p) {
      const rest = n.beat - p.end >= REST - 1e-6 && n.beat - p.beat >= ONSET_GAP - 1e-6;
      const four = Math.floor(n.beat / STREAM) > Math.floor(p.beat / STREAM) && n.beat - cur[0].beat >= STREAM / 2;
      const section = cuts.some((c) => p.beat < c - 1e-6 && n.beat >= c - 1e-6);
      if (rest || four || section) close();
    }
    cur.push(n);
  }
  close();
  return out;
}

/** The phrases the chart follows, chosen over the whole song at once so that it stays with the strongest part and
 *  changes as little as it can. weight(stem, beat): how much a stem leads there. Returns phrases in order. */
export function choosePhrases(lines, weight, { bpb, cuts }) {
  const cands = [];
  for (const line of Object.values(lines)) {
    for (const ph of phrasesOf(line, { cuts })) {
      // the whole phrase; or, joining it late, from one of its bar lines (never leaving it early)
      const starts = [0];
      ph.notes.forEach((n, i) => { if (i && n.beat % bpb < 1e-3 && ph.end - n.beat >= 2) starts.push(i); });
      for (const i of starts) {
        const notes = i ? ph.notes.slice(i) : ph.notes, beat = notes[0].beat, span = ph.end - beat + 0.5;
        if (notes.length < 3 && !(notes.length && notes[0].end - beat >= 2)) continue;
        const w = weight(ph.stem, beat);
        cands.push({ stem: ph.stem, notes, beat, end: ph.end, w, late: i > 0, value: span * w * (0.5 + 0.5 * Math.min(1, notes.length / span / 2)) * (i ? 0.9 : 1) });
      }
    }
  }
  cands.sort((a, b) => a.end - b.end || a.beat - b.beat);
  let best = null;
  for (let i = 0; i < cands.length; i++) {
    const c = cands[i];
    c.sum = c.value; c.prev = null;
    for (let j = i - 1; j >= 0; j--) {
      const p = cands[j], gap = c.beat - p.end;
      if (gap < 0.25 - 1e-6) continue;
      if (c.late && p.stem === c.stem) continue;
      let cost = 0;
      if (p.stem !== c.stem) {
        if (gap < 0.5 - 1e-6) continue;
        cost = 1.2 + (gap < 1 - 1e-6 ? 1.5 : 0);     // (a change wants a breath, and a reason)
      }
      if (p.sum + c.value - cost > c.sum) { c.sum = p.sum + c.value - cost; c.prev = p; }
    }
    if (!best || c.sum > best.sum) best = c;
  }
  const out = [];
  for (let c = best; c; c = c.prev) out.unshift({ stem: c.stem, beat: c.beat, end: c.end, w: c.w, notes: c.notes.map((n) => ({ ...n })) });
  return out;
}

/** The knob turns, only between phrases: two or four beats on the beat with a clear beat either side, or in place
 *  of a short phrase that was only filling in; where the music sweeps most first (its brightness moving, a riser).
 *  Returns { turns, phrases } (a phrase given up is gone). */
export function placeTurns(phrases, per, total, { bpb = 4 } = {}) {
  const bright = per?.bright ?? [], loud = per?.loud ?? [], fx = per?.fxLoud;
  const top = Math.max(...loud.filter(Number.isFinite), -20), lead = Math.max(...phrases.map((p) => p.w), 0.01);
  const cands = [];
  for (let s = 0; s + 3 <= total; s++) for (const len of [4, 2]) {
    const e = s + len;
    if (e > total - 1 || (loud[s] ?? -99) < top - 30) continue;
    const hit = phrases.filter((p) => p.notes.some((n) => Math.max(n.beat, n.end - 0.25) > s - 1 + 1e-6 && n.beat < e + 1 - 1e-6));
    if (hit.some((p) => p.w > 0.75 * lead || p.notes.length > 8 || p.end - p.beat > 6)) continue;
    const slope = (bright[e] ?? bright[bright.length - 1] ?? 0) - (bright[s] ?? 0), rise = fx ? (fx[e - 1] ?? -99) - (fx[s] ?? -99) : 0;
    const score = Math.abs(slope) * 2 + Math.max(0, rise) / 12 + (e % bpb === 0 ? 0.4 : 0) + (s % bpb === 0 ? 0.2 : 0) + (len === 4 ? 0.15 : 0)
      - 0.12 * hit.reduce((a, p) => a + p.notes.length, 0);
    cands.push({ beat: s, end: e, hit, dir: slope > 0.02 || rise > 3 ? 'cw' : slope < -0.02 ? 'ccw' : null, score });
  }
  cands.sort((a, b) => b.score - a.score);
  const want = Math.max(2, Math.min(24, Math.round(total / 48))), chosen = [];
  for (const c of cands) {
    if (chosen.length >= want) break;
    if (!chosen.some((t) => c.beat < t.end + 16 && t.beat < c.end + 16)) chosen.push(c);
  }
  const gone = new Set(chosen.flatMap((c) => c.hit));
  chosen.sort((a, b) => a.beat - b.beat);
  let flip = 1;
  return { phrases: phrases.filter((p) => !gone.has(p)),
    turns: chosen.map((c, i) => ({ beat: c.beat, end: c.end, turn: (i % 4) + 1, dir: c.dir ?? ((flip = -flip) > 0 ? 'cw' : 'ccw') })) };
}

/** Where a second key could go: a note that really sounds there (in the same part, or another
 *  instrument's on the same beat), above or below as it sounds. A chord is a shape for one hand: a third is two
 *  white keys away, anything wider three, and only a real octave four. Sets n.chord: what the music has there;
 *  keepChords says which are played. */
export function findChords(phrases, lines, key) {
  const step = scaleSteps(key || 'C major'), inScale = (p) => step(p) !== step(p - 1);
  const at = new Map();
  for (const line of Object.values(lines)) for (const n of line) {
    const k = n.beat.toFixed(3);
    if (n.drum) continue;
    if (!at.has(k)) at.set(k, []);
    at.get(k).push(n);
  }
  for (const ph of phrases) {
    for (const n of ph.notes) {
      if (n.row !== 'white' || n.drum || n.pitch == null) continue;
      const k = n.beat.toFixed(3);
      const others = [...(n.also ?? []), ...(at.get(k) ?? []).filter((x) => x.stem !== n.stem).map((x) => x.pitch)];
      for (const p of others) {
        if (!inScale(p)) continue;
        let d = step(p) - step(n.pitch);
        while (d > 7) d -= 7;
        while (d < -7) d += 7;
        if (Math.abs(d) < 2) continue;
        d = Math.sign(d) * (Math.abs(d) === 2 ? 2 : Math.abs(d) === 7 ? 4 : 3);
        if (n.key + d < 0 || n.key + d > 15) d = -d;
        if (n.key + d < 0 || n.key + d > 15) continue;
        n.chord = { key: n.key + d, pitch: p };
        break;
      }
    }
  }
}

/** One phrase made simpler: whole positions in the bar kept or dropped together, the ones the phrase leans on most
 *  first, until it is as full as the level asks; then its first note kept, and long runs given a breath. */
export function simplify(notes, rule, nps, tm, bpb) {
  if (notes.length < 2) return notes;
  const sec = (n) => tm.secAt(n.beat), secs = Math.max(0.5, sec(notes[notes.length - 1]) - sec(notes[0]) + 0.25);
  const bars = Math.max(1, Math.ceil((notes[notes.length - 1].beat - notes[0].beat + 0.25) / bpb));
  const classes = new Map();
  for (const n of notes) { const k = mod(n.beat, bpb).toFixed(2); if (!classes.has(k)) classes.set(k, []); classes.get(k).push(n); }
  const score = (c) => metric(c[0].beat, bpb) + 1.5 * Math.min(1, c.length / bars) + c.reduce((a, n) => a + (n.amp ?? 0.5) + 0.5 * Math.min(1.5, n.end - n.beat), 0) / c.length;
  const kept = [], far = (n) => kept.every((k) => Math.abs(sec(k) - sec(n)) >= rule.min - 1e-6);
  for (const c of [...classes.values()].sort((a, b) => score(b) - score(a))) {
    const fits = c.filter(far);
    if (kept.length / secs >= 0.8 * nps && (kept.length + fits.length) / secs > 1.15 * nps) continue;
    kept.push(...fits);
  }
  const first = notes[0];
  if (!kept.includes(first)) {        // a phrase starts where it starts
    const near = kept.findIndex((k) => Math.abs(sec(k) - sec(first)) < rule.min);
    if (near >= 0) kept[near] = first; else kept.push(first);
  }
  kept.sort((a, b) => a.beat - b.beat);
  if (!rule.run) return kept;
  const out = [];
  let run = 1;
  for (const n of kept) {
    const p = out[out.length - 1];
    if (p && n.beat - p.beat < rule.short - 1e-6) {
      if (run >= rule.run && metric(n.beat, bpb) < 2) continue;   // (the breath: never on the beat itself)
      run++;
    } else run = 1;
    out.push(n);
  }
  return out;
}

/** The chords of a level (David, 2026-12-12: "they should only group for repeated note strings where the position
 *  doesn't change much"). A string is three notes or more in a row on one key,
 *  with at most a third of its moves to the key beside it. Where the
 *  music has chords under it, the string gets one shape, the same from start to end, so the hand finds it once and
 *  keeps it; in a string too fast to hit as chords, the ones on the beat (or its halves) get it. Whole strings are
 *  taken, the most chordal first, up to the level's share. Returns Map(note -> the second key). */
export function keepChords(notes, rule, tm, bpb = 4) {
  const out = new Map();
  if (!rule.chords) return out;
  const strings = [];
  for (let i = 0; i < notes.length;) {
    let lo = notes[i].key, hi = lo, j = i + 1;
    if (notes[i].row !== 'white' || notes[i].drum) { i++; continue; }
    let same = 0, len = 1;
    for (; j < notes.length; j++) {
      const n = notes[j];
      if (n.row !== 'white' || n.drum || n.stem !== notes[i].stem || n.beat - notes[j - 1].beat > 1 + 1e-6) break;
      if (Math.max(hi, n.key) - Math.min(lo, n.key) > 1) break;
      lo = Math.min(lo, n.key); hi = Math.max(hi, n.key);
      if (n.key === notes[j - 1].key) { same++; if (same >= (2 * (j - i)) / 3 - 1e-6) len = j - i + 1; }
    }
    const run = notes.slice(i, i + len);
    if (len < 3 || run[1].key !== run[0].key) { i++; continue; }
    i += len;
    const heard = run.filter((n) => n.chord);
    if (heard.length < Math.max(2, run.length / 4)) continue;
    // the shape most of the string's own chords have
    const votes = new Map();
    for (const n of heard) { const d = n.chord.key - n.key; votes.set(d, (votes.get(d) ?? 0) + 1); }
    const shape = [...votes].sort((a, b) => b[1] - a[1] || Math.abs(a[0]) - Math.abs(b[0])).map(([d]) => d).find((d) => lo + d >= 0 && hi + d <= 15);
    if (shape == null) continue;
    const close = (ns) => ns.every((n, k) => !k || tm.secAt(n.beat) - tm.secAt(ns[k - 1].beat) >= rule.chordSecs - 1e-6);
    const on = (n, step) => Math.abs(n.beat / step - Math.round(n.beat / step)) < 1e-3;
    const hit = [run, ...[0.5, 1, 2].map((s) => run.filter((n) => on(n, s)))].find(close);
    if (!hit || hit.length < 3) continue;
    strings.push({ hit, shape, score: heard.length / run.length + 0.1 * Math.min(8, run.length) + (hit.length === run.length ? 0.5 : 0) });
  }
  const most = rule.chords * notes.length;
  for (const { hit, shape } of strings.sort((a, b) => b.score - a.score)) {
    if (out.size + hit.length > most) continue;
    for (const n of hit) out.set(n, { key: n.key + shape, pitch: n.chord && n.chord.key - n.key === shape ? n.chord.pitch : null });
  }
  return out;
}
