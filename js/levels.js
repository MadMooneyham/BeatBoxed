// Making the four charts. The import measured every stem a chart can follow (analysis/source.json: Basic Pitch's
// notes, checked against Suno's MIDI); here each level follows a stem section by section (song.json's sections,
// "follow"), as DDR's steps follow whatever leads the music, thinned to the level, with knob turns where the music
// sweeps. tools/make-charts.mjs and the editor run the same code.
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
// How far each level may thin, for an even spread (the plan picks one; song.json's levelDensity keeps it): at a
// slow tempo Hard's quarter beats would keep nearly every note, so it may thin further.
export const DENSITY_CHOICES = {
  expert: [DENSITY.expert],
  hard: [DENSITY.hard, { beats: 0.25, secs: 0.22 }, { beats: 0.5, secs: 0.2 }],
  normal: [DENSITY.normal, { beats: 0.5, secs: 0.32 }, { beats: 1, secs: 0.4 }],
  easy: [DENSITY.easy, { beats: 2, secs: 1.2, onBeat: true }],
};
const HOLD_MIN = { expert: 1.5, hard: 1.5, normal: 1.5, easy: 2 };   // beats a note must last to be a hold
const TURN_GAP = 16;                  // beats at least between two turns
const ATTACK_MIN = 1.1;               // a note's attack in its stem, against the stem's usual (bbimport.py)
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
export function thin(notes, level, tm, bpb = 4, density = null) {
  const d = density ?? DENSITY[level];
  const weight = (n) => metric(n.beat, bpb) + 2 * (n.amp ?? 0.5) + 0.5 * Math.min(4, n.attack ?? 2) + Math.min(1, (n.end ?? n.beat + 0.5) - n.beat) + (n.row === 'black' ? -0.3 : 0) + (n.src === 'both' ? 1 : 0);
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

/** The knob turns: two or four beats on the beat, where the followed stem rests or costs at most two notes (a beat
 *  clear either side, for the hand),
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
      if (c > 2 && !rest) continue;                 // (where the followed stem never rests, a turn may cost two notes)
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

/** A chart file's text: one note a line, so a diff shows what changed. */
export function chartText(chart) {
  const { notes, ...head } = chart;   // (flags and warnings stay in the head)
  const lines = notes.map((n) => '  ' + JSON.stringify(n));
  return JSON.stringify(head, null, 1).replace(/\n}$/, `,\n "notes": [\n${lines.join(',\n')}\n ]\n}\n`);
}

// ------------------------------------------------------------------------------- which stem a chart follows ---
// As in DDR, a chart follows whatever leads the music, section by section: the synth hook here, the guitar riff
// there, a drum fill. song.json's sections each say which stem each level follows ("follow"); a level not named
// follows the level above it (Expert, then Hard, Normal, Easy), so a level is only named where it differs.

export const LEVEL_ORDER = ['expert', 'hard', 'normal', 'easy'];
const DRUM_KEY = { kick: 2, tom: 5, snare: 7, hat: 12, cymbal: 14 };   // (a drum hit's white key, 0-based)

/** The stem a section's chart follows at a level (null: none named). */
export function followOf(section, level) {
  for (let i = LEVEL_ORDER.indexOf(level); i >= 0; i--) {
    const s = section?.follow?.[LEVEL_ORDER[i]];
    if (s) return s;
  }
  return null;
}

/** A follow map with only what differs from the level above. */
export function compactFollow(picks) {
  const out = {};
  let above = null;
  for (const lv of LEVEL_ORDER) { if (picks[lv] && picks[lv] !== above) out[lv] = picks[lv]; above = picks[lv] ?? above; }
  return out;
}

/** source.json, either format: BeatBoxed Next's first had one lead stem's notes. */
export function stemsOf(source) {
  if (source?.stems && !Array.isArray(source.stems)) return source.stems;
  return source?.notes ? { [source.lead ?? 'Lead']: { cat: 'lead', kind: 'melodic', notes: source.notes, loud: source.perBeat?.leadLoud } } : {};
}

/** The song's sections with where each ends (beats). */
export function sectionSpans(song, source, total) {
  const list = (song.sections?.length ? song.sections : source?.sections?.length ? source.sections : [{ beat: 0, name: 'song' }])
    .map((s) => ({ ...s })).sort((a, b) => a.beat - b.beat);
  list.forEach((s, i) => { s.end = list[i + 1]?.beat ?? total; });
  return list;
}

const timeOf = (song) => {
  const tm = tempoMap(song.timing?.bpms), bpb = song.timing?.meter?.[0]?.beats ?? 4;
  const total = tm.beatAt((song.length ?? 120) - (song.timing?.offset ?? 0));
  return { tm, bpb, total };
};

/** One stem's notes at Expert's density, on keys, for the whole song: snapped, only notes with a clear attack,
 *  one a position, thinned, laid on the keys by scale step (a drum hit: its drum's key). Kept per stem in `cache`. */
export function placedStem(source, song, name, cache = new Map()) {
  if (cache.has(name)) return cache.get(name);
  const stem = stemsOf(source)[name];
  const { tm, bpb, total } = timeOf(song);
  let notes = (stem?.notes ?? [])
    .filter((n) => (n.amp ?? 1) >= 0.2 && n.end - n.beat > 0.05 && (n.attack ?? 9) >= ATTACK_MIN)
    .map((n) => ({ beat: snap(n.beat), endRaw: n.end, pitch: n.pitch, amp: n.amp, attack: n.attack, src: n.src, mp: n.mp, drum: n.drum }))
    .filter((n) => n.beat >= 0 && n.beat < total);
  const at = new Map();
  for (const n of notes) { const k = n.beat.toFixed(4); if (!at.has(k) || at.get(k).amp < n.amp) at.set(k, n); }
  notes = [...at.values()].sort((a, b) => a.beat - b.beat);
  for (const n of notes) n.end = stem?.kind === 'drums' ? n.beat : Math.max(n.beat + 0.25, snap(n.endRaw, 4));
  notes = thin(notes, 'expert', tm, bpb);
  if (stem?.kind === 'drums') notes = notes.map((n) => ({ ...n, row: 'white', key: DRUM_KEY[n.drum] ?? 7 }));
  else notes = placeKeys(notes, source.key ?? song.key);
  cache.set(name, notes);
  return notes;
}

/** How each stem fares in each section: how many clear notes a beat, how loud against the others, how many
 *  pitches, how much it sits under the vocals, and the three ways of choosing: hook (what carries the tune),
 *  busy (the most notes), sparse (a simple part: the bass, else the calmest). */
function sectionStats(source, song, spans, cache) {
  const stems = stemsOf(source), vox = source.perBeat?.voxLoud;
  const voxTop = vox ? Math.max(...vox.filter(Number.isFinite)) : 0;
  const names = Object.keys(stems);
  return spans.map((sec) => {
    const beats = Math.max(1, sec.end - sec.beat);
    const rows = names.map((name) => {
      const st = stems[name], notes = placedStem(source, song, name, cache).filter((n) => n.beat >= sec.beat && n.beat < sec.end);
      const l = (st.loud ?? []).slice(Math.floor(sec.beat), Math.ceil(sec.end)).filter(Number.isFinite);
      const energy = l.length ? l.reduce((a, d) => a + 10 ** (d / 20), 0) / l.length : 0;
      const underVox = vox && notes.length ? notes.filter((n) => (vox[Math.floor(n.beat)] ?? -99) > voxTop - 18).length / notes.length : 0;
      return { name, kind: st.kind, cat: st.cat, n: notes.length, density: notes.length / beats, energy,
        pitches: new Set(notes.map((n) => n.pitch ?? n.drum)).size, underVox };
    });
    const top = Math.max(1e-9, ...rows.map((r) => r.energy));
    for (const r of rows) {
      r.share = r.energy / top;
      r.ok = r.share >= 0.12 && r.density >= 0.2;
      r.hook = r.kind === 'drums' ? 0 : Math.sqrt(r.share) * Math.min(1, r.density / 0.5) * (1 + 0.3 * Math.log1p(r.pitches))
        * (1 - 0.4 * r.underVox) * (r.cat === 'bass' ? 0.55 : 1);
    }
    const mel = rows.filter((r) => r.kind !== 'drums');
    const ok = mel.filter((r) => r.ok);
    const pool = ok.length ? ok : mel.filter((r) => r.n > 0);
    const best = (list, f) => (list.length ? list.reduce((a, b) => (f(b) > f(a) ? b : a)).name : null);
    const hook = best(pool, (r) => r.hook);
    const busy = best(pool.filter((r) => r.share >= 0.25).length ? pool.filter((r) => r.share >= 0.25) : pool, (r) => r.density + 0.01 * r.hook);
    const bass = pool.find((r) => r.cat === 'bass' && r.density >= 0.2);
    const sparse = bass?.name ?? best(pool.filter((r) => r.density >= 0.2), (r) => -r.density) ?? hook;
    return { sec, rows, pick: { hook, busy, sparse } };
  });
}

/** A level's chart from a plan (sections with follow), as chart file notes with the turns given. Where the level
 *  follows the same stem as Expert and an Expert chart is given (one tidied by hand), it is thinned from that. */
export function buildLevel(level, source, song, spans, { cache = new Map(), turns = [], expert = null, density = null } = {}) {
  const { tm, bpb } = timeOf(song);
  let notes = [];
  for (const sec of spans) {
    const stem = followOf(sec, level);
    const inSec = (n) => n.beat >= sec.beat - 1e-6 && n.beat < sec.end - 1e-6;
    if (expert && level !== 'expert' && stem === followOf(sec, 'expert')) {
      notes.push(...expert.filter((f) => f.turn == null && inSec(f)).map((f) => ({
        beat: f.beat, end: f.end, pitch: f.p, row: f.b != null ? 'black' : 'white',
        key: f.b != null ? f.b - 1 : (f.w ?? ((f.z ?? 1) - 1) * 4 + 2) - 1, src: f.src })));
    } else if (stem) notes.push(...placedStem(source, song, stem, cache).filter(inSec).map((n) => ({ ...n })));
  }
  notes.sort((a, b) => a.beat - b.beat);
  const clear = (n) => !turns.some((t) => (n.end ?? n.beat) > t.beat - 1 + 1e-6 && n.beat < t.end + 1 - 1e-6);
  notes = notes.filter(clear);
  if (level !== 'expert') notes = thin(notes, level, tm, bpb, density ?? song.levelDensity?.[level] ?? null);
  if (level === 'normal' || level === 'easy') {
    const zone = zonesFor(notes);
    for (const n of notes) n.zone = zone(n);
    if (level === 'easy') for (const n of notes) if (n.row === 'black') { n.row = 'white'; n.key = BLACK_AFTER[n.key]; }
  }
  const files = notes.map((n, i) => fileNote(n, notes[i + 1], level));
  return [...files, ...turns.map((t) => ({ ...t }))].sort((a, b) => a.beat - b.beat);
}

/** Where the notes of a chart came from disagreeing ears (Basic Pitch against Suno's MIDI): for the editor. */
export function flagsOf(notes, source, song, spans, level) {
  const out = [];
  const byStem = new Map();
  for (const sec of spans) {
    const stem = followOf(sec, level), st = stemsOf(source)[stem];
    if (!st) continue;
    if (!byStem.has(stem)) byStem.set(stem, new Map(st.notes.map((n) => [snap(n.beat).toFixed(4), n])));
    for (const f of notes) {
      if (f.turn != null || f.beat < sec.beat || f.beat >= sec.end) continue;
      const n = byStem.get(stem).get(f.beat.toFixed(4));
      if (!n?.src || n.src === 'both' || n.src === 'audio') continue;   // (audio only: Suno's MIDI is often sparser)
      out.push({ beat: f.beat, why: n.src === 'pitch' ? `${stem}: the audio hears pitch ${n.pitch}, the MIDI ${n.mp}`
        : `${stem}: only the MIDI has this note` });
    }
  }
  return out;
}

/** Difficulty 1-10 of a chart (the menu's scale): notes a second on average and in the busiest four seconds,
 *  a little for a fast tempo, more for the real keys at Hard and Expert (more again for black ones). */
export function rateChart(notes, song, level) {
  const { tm } = timeOf(song), off = song.timing?.offset ?? 0;
  const secs = Math.max(1, song.length ?? 120);
  const taps = notes.filter((f) => f.turn == null), at = taps.map((f) => off + tm.secAt(f.beat)).sort((a, b) => a - b);
  let busiest = 0;
  for (let i = 0, j = 0; i < at.length; i++) { while (at[i] - at[j] > 4) j++; busiest = Math.max(busiest, i - j + 1); }
  const black = level === 'easy' ? 0 : taps.filter((f) => f.b != null).length / Math.max(1, taps.length);
  const bpm = song.bpm ?? song.timing?.bpms?.[0]?.bpm ?? 120;
  let x = 0.6 * (taps.length / secs) + 0.4 * (busiest / 4);
  x *= 1 + Math.max(-0.1, Math.min(0.15, (bpm - 120) / 400));
  if (level === 'hard') x *= 1.15 + 0.1 * black;
  if (level === 'expert') x *= 1.3 + 0.4 * black;
  const value = 1 + (9 * Math.log(Math.max(x, 0.01) / 0.6)) / Math.log(15);
  return { level: Math.max(1, Math.min(10, Math.round(value))), value };
}

/** The import's suggestion: for each section and level, the stem to follow. Each level chooses one way (hook,
 *  busy or sparse) across the song, and of the ways that rise from Easy to Expert, the one whose difficulties are
 *  most evenly spread wins (Expert and Hard lean busy, Normal hook, Easy sparse when the spread allows). */
export function suggestPlan(source, song, cache = new Map()) {
  const { total, bpb } = timeOf(song);
  const spans = sectionSpans({ sections: song.sections?.map(({ follow, ...s }) => s) }, source, total);
  const stats = sectionStats(source, song, spans, cache);
  const ways = { expert: ['busy', 'hook'], hard: ['busy', 'hook'], normal: ['hook', 'busy', 'sparse'], easy: ['sparse', 'hook'] };
  const planFor = (choice) => spans.map((sec, i) => ({ ...sec, follow: Object.fromEntries(LEVEL_ORDER.map((lv) => [lv, stats[i].pick[choice[lv]]])) }));
  // (the way David put it: Easy a sparse part such as the bass, Normal the hook, Hard and Expert the busiest)
  const liked = { expert: 'busy', hard: 'busy', normal: 'hook', easy: 'sparse' };
  const turnsFor = {}, rated = new Map();
  const rate = (lv, way, d, e, plan) => {
    const k = `${lv}|${way}|${d}|${e}`;
    if (!rated.has(k)) rated.set(k, rateChart(buildLevel(lv, source, song, plan, { cache, turns: turnsFor[e], density: DENSITY_CHOICES[lv][d] }), song, lv).value);
    return rated.get(k);
  };
  let best = null;
  for (const e of ways.expert) for (const h of ways.hard) for (const n of ways.normal) for (const z of ways.easy) {
    const choice = { expert: e, hard: h, normal: n, easy: z };
    const plan = planFor(choice);
    if (!turnsFor[e]) {
      const taps = buildLevel('expert', source, song, plan, { cache });
      turnsFor[e] = placeTurns(taps.map(tapOf), { ...source.perBeat, leadLoud: leadLoudOf(source, plan) }, total, { bpb });
    }
    const re = rate('expert', e, 0, e, plan);
    for (let dh = 0; dh < DENSITY_CHOICES.hard.length; dh++) for (let dn = 0; dn < DENSITY_CHOICES.normal.length; dn++) for (let dz = 0; dz < DENSITY_CHOICES.easy.length; dz++) {
      const r = { expert: re, hard: rate('hard', h, dh, e, plan), normal: rate('normal', n, dn, e, plan), easy: rate('easy', z, dz, e, plan) };
      const gaps = [r.expert - r.hard, r.hard - r.normal, r.normal - r.easy];
      const mean = (r.expert - r.easy) / 3;
      let cost = gaps.reduce((a, g) => a + (g - mean) ** 2, 0) + gaps.reduce((a, g) => a + 4 * Math.max(0, 0.8 - g), 0) - 0.2 * (r.expert - r.easy);
      for (const lv of LEVEL_ORDER) if (choice[lv] !== liked[lv]) cost += 0.35;
      cost += 0.05 * (dh + dn + dz);                     // (thin no more than the spread needs)
      if (!best || cost < best.cost) best = { cost, choice, ratings: r, plan, density: { hard: dh, normal: dn, easy: dz } };
    }
  }
  const levelDensity = {};
  for (const lv of ['hard', 'normal', 'easy']) if (best.density[lv]) levelDensity[lv] = DENSITY_CHOICES[lv][best.density[lv]];
  return { sections: best.plan.map(({ end, follow, ...s }) => ({ ...s, follow: compactFollow(follow) })), choice: best.choice,
    ratings: best.ratings, turns: turnsFor[best.choice.expert], levelDensity, stats };
}

const tapOf = (f) => ({ beat: f.beat, end: f.end });

/** Per beat, the loudness of the stem Expert follows there (where it rests, a knob turn fits). */
function leadLoudOf(source, plan) {
  const stems = stemsOf(source), out = [];
  for (const sec of plan) {
    const l = stems[followOf(sec, 'expert')]?.loud ?? [];
    for (let b = Math.floor(sec.beat); b < Math.ceil(sec.end); b++) out[b] = l[b] ?? -99;
  }
  return out;
}

/** All four charts. The plan (which stem each section follows at each level) is song.json's when set by hand
 *  (sectionsLocked), else the import's suggestion. keep: charts not to remake (edited by hand); a kept Expert
 *  is thinned for the levels that follow the same stem. Returns { charts, sections, suggestion }. */
export function makeCharts(source, song, keep = {}) {
  const { total, bpb } = timeOf(song);
  const cache = new Map();
  const suggestion = song.sectionsLocked && song.sections?.some((s) => s.follow) ? null : suggestPlan(source, song, cache);
  const sections = suggestion ? suggestion.sections : song.sections;
  if (suggestion) song = { ...song, levelDensity: suggestion.levelDensity };
  const spans = sectionSpans({ sections }, source, total);
  let turns = keep.expert ? keep.expert.notes.filter((f) => f.turn != null) : suggestion?.turns;
  if (!turns) {
    const taps = buildLevel('expert', source, song, spans, { cache });
    turns = placeTurns(taps.map(tapOf), { ...source.perBeat, leadLoud: leadLoudOf(source, spans) }, total, { bpb });
  }
  const charts = {};
  for (const level of LEVEL_ORDER) {
    if (keep[level]) continue;
    const notes = buildLevel(level, source, song, spans, { cache, turns, expert: keep.expert?.notes });
    charts[level] = { format: 2, level, source: 'generated', edited: false, notes, warnings: checkChart(notes, level),
      flags: flagsOf(notes, source, song, spans, level) };
  }
  return { charts, sections, suggestion, levelDensity: song.levelDensity };
}

/** One level made again (the editor's "Remake this level"), from the plan in `sections`. */
export function remakeLevel(level, source, song, sections, { expert = null, keepTurns = null } = {}) {
  const { total, bpb } = timeOf(song);
  const cache = new Map();
  const spans = sectionSpans({ sections }, source, total);
  let turns = keepTurns;
  if (!turns) {
    const taps = buildLevel('expert', source, song, spans, { cache });
    turns = placeTurns(taps.map(tapOf), { ...source.perBeat, leadLoud: leadLoudOf(source, spans) }, total, { bpb });
  }
  const notes = buildLevel(level, source, song, spans, { cache, turns, expert: level === 'expert' ? null : expert });
  return { format: 2, level, source: 'generated', edited: false, notes, warnings: checkChart(notes, level), flags: flagsOf(notes, source, song, spans, level) };
}
