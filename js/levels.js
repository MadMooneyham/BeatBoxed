// Making the four charts. The import (tools/make-charts.mjs) makes Expert from the lead stem's notes (Basic Pitch,
// in analysis/source.json) and the knob turns from where the music sweeps; Hard, Normal and Easy come from
// Expert. The editor runs the same code ("Make the easier levels from Expert") after Expert is tidied by hand.
// Everything here is plain data in, plain data out: chart file notes as in SONGS.md.

import { BLACK_AFTER, tempoMap } from './song.js';
import { scaleSteps } from './theory.js';

// How close together notes may come, at each level: a beat fraction and a time, whichever is longer.
export const DENSITY = {
  expert: { beats: 0.25, secs: 0.1 },
  hard: { beats: 0.25, secs: 0.16 },
  normal: { beats: 0.5, secs: 0.22 },
  easy: { beats: 1, secs: 0.7, onBeat: true },   // (BeatBoxed 1.x's Easy: on the beat, a beat and 0.7 s apart)
};
const HOLD_MIN = { expert: 1.5, hard: 1.5, normal: 1.5, easy: 2 };   // beats a note must last to be a hold
const TURN_GAP = 16;                  // beats at least between two turns
const ATTACK_MIN = 1.1;               // a note's attack in the lead stem, against its usual (bbimport.py lead_notes)
const r4 = (x) => Math.round(x * 10000) / 10000;

/** A beat snapped to the grid: sixteenths, or triplets where they fit clearly better. */
export function snap(beat, grid = 'auto') {
  const q = Math.round(beat * 4) / 4, t = Math.round(beat * 3) / 3;
  if (grid === 4) return q;
  if (grid === 3) return t;
  const eq = Math.abs(beat - q), et = Math.abs(beat - t);
  return et < 0.4 * eq && eq > 0.06 ? r4(t) : q;
}

/** How strong a beat position is in the bar: the downbeat most, then beats, eighths, sixteenths. */
function metric(beat, bpb = 4) {
  const x = ((beat % bpb) + bpb) % bpb;
  if (Math.abs(x) < 1e-6) return 4;
  if (Math.abs(x - Math.round(x)) < 1e-6) return x % 2 === 0 ? 3 : 2.5;
  if (Math.abs(x * 2 - Math.round(x * 2)) < 1e-6) return 1.5;
  return 1;
}

/** Thin notes so none are closer than the level allows: the strongest kept first (on the beat, loud, long). */
export function thin(notes, level, tm, bpb = 4) {
  const d = DENSITY[level];
  const weight = (n) => metric(n.beat, bpb) + 2 * (n.amp ?? 0.5) + 0.5 * Math.min(4, n.attack ?? 2) + Math.min(1, (n.end ?? n.beat + 0.5) - n.beat) + (n.row === 'black' ? -0.3 : 0);
  const order = [...notes].filter((n) => !d.onBeat || Math.abs(n.beat - Math.round(n.beat)) < 1e-6).sort((a, b) => weight(b) - weight(a));
  const kept = [];
  const tooClose = (a, b) => {
    const db = Math.abs(a.beat - b.beat), ds = Math.abs(tm.secAt(a.beat) - tm.secAt(b.beat));
    return db < d.beats - 1e-6 || ds < d.secs - 1e-6 || (a.end && b.beat > a.beat && b.beat < a.end) || (b.end && a.beat > b.beat && a.beat < b.end);
  };
  for (const n of order) if (!kept.some((k) => tooClose(k, n))) kept.push(n);
  return kept.sort((a, b) => a.beat - b.beat);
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

/** The knob turns: two or four beats on the beat, where the lead rests (a beat clear either side, for the hand),
 *  chosen where the music sweeps most (its brightness rising or falling: risers, filter moves), K1-K4 in turn.
 *  `taps`: the Expert notes; `per`: analysis perBeat; returns chart file turns. */
export function placeTurns(taps, per, total, { bpb = 4, max } = {}) {
  const bright = per?.bright ?? [], loud = per?.loud ?? [], fx = per?.fxLoud, lead = per?.leadLoud;
  const top = Math.max(...loud.filter(Number.isFinite), -20);
  const leadTop = lead ? Math.max(...lead.filter(Number.isFinite), -20) : 0;
  // what a turn there would cost: the key notes within a beat of it (they'd go: the hand needs the time)
  const cost = (a, b) => taps.filter((n) => (n.end ?? n.beat) > a - 1 + 1e-6 && n.beat < b + 1 - 1e-6).length;
  const cands = [];
  for (let s = 0; s + 2 <= total - 1; s++) {
    for (const len of [4, 2]) {
      const e = s + len;
      if (e > total - 1) continue;
      if ((loud[s] ?? -99) < top - 30) continue;        // (not in silence)
      const c = cost(s, e);
      const rest = lead ? Math.max(...lead.slice(Math.max(0, s - 1), e + 1)) < leadTop - 24 : c === 0;   // (the lead rests there)
      if (c > 0 && !rest) continue;
      if (c > 3) continue;
      const slope = (bright[e] ?? bright[bright.length - 1] ?? 0) - (bright[s] ?? 0);
      const fxRise = fx ? (fx[e - 1] ?? -99) - (fx[s] ?? -99) : 0;
      let score = Math.abs(slope) * 2 + Math.max(0, fxRise) / 12 - c * 0.5 + (rest ? 0.5 : 0);
      if (e % bpb === 0) score += 0.4;                 // (ends on a bar line: into what comes next)
      if (s % bpb === 0) score += 0.2;
      if (len === 4) score += 0.15;
      cands.push({ beat: s, end: e, dir: slope > 0.02 || fxRise > 3 ? 'cw' : slope < -0.02 ? 'ccw' : null, score });
    }
  }
  cands.sort((a, b) => b.score - a.score);
  const want = max ?? Math.max(2, Math.min(24, Math.round(total / 48)));
  const chosen = [];
  for (const c of cands) {
    if (chosen.length >= want) break;
    if (chosen.some((t) => c.beat < t.end + TURN_GAP && t.beat < c.end + TURN_GAP)) continue;
    chosen.push(c);
  }
  chosen.sort((a, b) => a.beat - b.beat);
  let flip = 1;
  return chosen.map((c, i) => ({ beat: c.beat, end: c.end, turn: (i % 4) + 1, dir: c.dir ?? ((flip = -flip) > 0 ? 'cw' : 'ccw') }));
}

/** Expert, from the lead's notes (analysis/source.json) and the song (song.json): snapped, thinned to Expert's
 *  density, on keys, with holds and turns. Returns chart file notes. */
export function makeExpert(source, song) {
  const tm = tempoMap(song.timing?.bpms), bpb = song.timing?.meter?.[0]?.beats ?? 4;
  const total = tm.beatAt((song.length ?? 120) - (song.timing?.offset ?? 0));
  let notes = (source.notes ?? [])
    // (no clear attack: a held note's wobble or vibrato, not a new note)
    .filter((n) => n.amp >= 0.2 && n.end - n.beat > 0.05 && (n.attack ?? 9) >= ATTACK_MIN)
    .map((n) => ({ beat: snap(n.beat), endRaw: n.end, pitch: n.pitch, amp: n.amp, attack: n.attack }))
    .filter((n) => n.beat >= 0 && n.beat < total);
  // one note a position: the strongest
  const at = new Map();
  for (const n of notes) { const k = n.beat.toFixed(4); if (!at.has(k) || at.get(k).amp < n.amp) at.set(k, n); }
  notes = [...at.values()].sort((a, b) => a.beat - b.beat);
  for (const n of notes) n.end = Math.max(n.beat + 0.25, snap(n.endRaw, 4));
  notes = thin(notes, 'expert', tm, bpb);
  notes = placeKeys(notes, source.key ?? song.key);
  const turns = placeTurns(notes, source.perBeat, total, { bpb });
  notes = notes.filter((n) => !turns.some((t) => (n.end ?? n.beat) > t.beat - 1 + 1e-6 && n.beat < t.end + 1 - 1e-6));
  return [...notes.map((n, i) => fileNote(n, notes[i + 1], 'expert')), ...turns].sort((a, b) => a.beat - b.beat);
}

/** A placed note as a chart file note; long notes become holds (ending half a beat before the next note). */
function fileNote(n, next, level) {
  const f = { beat: r4(n.beat) };
  if (n.row === 'black') f.b = n.key + 1; else f.w = n.key + 1;
  if (n.zone != null) f.z = n.zone + 1;
  const end = Math.min(n.end ?? n.beat, next ? next.beat - 0.5 : Infinity);
  if (end - n.beat >= HOLD_MIN[level]) f.end = r4(end);
  if (n.pitch != null) f.p = n.pitch;
  return f;
}

/** Zones for the zone levels: the white keys in fours. Melodies sit mostly mid-keyboard, which would leave the
 *  outer zones idle, so each key position keeps one zone, low to high, cut where the notes split in four. */
function zonesFor(notes) {
  const h = (n) => (n.row === 'black' ? BLACK_AFTER[n.key] + 0.5 : n.key);
  const count = new Map();
  for (const n of notes) count.set(h(n), (count.get(h(n)) ?? 0) + 1);
  const zoneOf = new Map();
  let before = 0;
  for (const p of [...count.keys()].sort((a, b) => a - b)) {
    zoneOf.set(p, Math.min(3, Math.floor(((before + count.get(p) / 2) * 4) / Math.max(1, notes.length))));
    before += count.get(p);
  }
  return (n) => zoneOf.get(h(n)) ?? (n.key >> 2);
}

/** Hard, Normal or Easy from Expert's chart file notes (taps and turns): thinned to the level, zones on the zone
 *  levels, and on Easy no black keys (a black note becomes a white one in its zone). */
export function deriveLevel(expertNotes, level, song) {
  const tm = tempoMap(song.timing?.bpms), bpb = song.timing?.meter?.[0]?.beats ?? 4;
  const taps = expertNotes.filter((f) => f.turn == null).map((f) => ({
    beat: f.beat, end: f.end, pitch: f.p, amp: f.amp,
    row: f.b != null ? 'black' : 'white', key: f.b != null ? f.b - 1 : (f.w ?? ((f.z ?? 1) - 1) * 4 + 2) - 1,
  }));
  const turns = expertNotes.filter((f) => f.turn != null).map((f) => ({ ...f }));
  if (level === 'expert') return expertNotes.map((f) => ({ ...f }));
  let notes = thin(taps, level, tm, bpb);
  if (level === 'normal' || level === 'easy') {
    const zone = zonesFor(notes);
    for (const n of notes) n.zone = zone(n);
    if (level === 'easy') for (const n of notes) if (n.row === 'black') { n.row = 'white'; n.key = BLACK_AFTER[n.key]; }
  }
  return [...notes.map((n, i) => fileNote(n, notes[i + 1], level)), ...turns].sort((a, b) => a.beat - b.beat);
}

/** Checks a chart for what the player would trip on (DESIGN.md "First appearances"): the first black note alone
 *  and on the beat, each knob's first turn in a calm spot, a beat clear around every turn. Returns sentences. */
export function checkChart(notes, level) {
  const out = [];
  const taps = notes.filter((f) => f.turn == null), turns = notes.filter((f) => f.turn != null);
  const near = (a, b, not) => taps.some((n) => n !== not && (n.end ?? n.beat) > a + 1e-6 && n.beat < b - 1e-6);
  const firstBlack = taps.find((n) => n.b != null);
  if (firstBlack && level !== 'easy') {
    if (Math.abs(firstBlack.beat - Math.round(firstBlack.beat)) > 1e-6) out.push(`the first black note (beat ${firstBlack.beat}) is off the beat`);
    if (near(firstBlack.beat - 1, firstBlack.beat + 1, firstBlack)) out.push(`the first black note (beat ${firstBlack.beat}) has other notes within a beat`);
  }
  for (const t of turns) if (near(t.beat - 1, t.end + 1)) out.push(`the K${t.turn} turn at beat ${t.beat} has a key note within a beat of it`);
  for (let i = 1; i < taps.length; i++) if (Math.abs(taps[i].beat - taps[i - 1].beat) < 1e-6 && taps[i].w === taps[i - 1].w && taps[i].b === taps[i - 1].b) out.push(`two notes on one key at beat ${taps[i].beat}`);
  return out;
}

/** All four charts from source.json and song.json (keep: levels not to remake, e.g. edited by hand, given as
 *  their current chart files; the easier levels then come from a kept Expert). */
export function makeCharts(source, song, keep = {}) {
  const expert = keep.expert?.notes ?? makeExpert(source, song);
  const out = {};
  for (const level of ['expert', 'hard', 'normal', 'easy']) {
    if (keep[level]) continue;
    const notes = deriveLevel(expert, level, song);
    out[level] = { format: 2, level, source: 'generated', edited: false, notes, warnings: checkChart(notes, level) };
  }
  return out;
}

/** A chart file's text: one note a line, so a diff shows what changed. */
export function chartText(chart) {
  const { notes, ...head } = chart;
  const lines = notes.map((n) => '  ' + JSON.stringify(n));
  return JSON.stringify(head, null, 1).replace(/\n}$/, `,\n "notes": [\n${lines.join(',\n')}\n ]\n}\n`);
}
