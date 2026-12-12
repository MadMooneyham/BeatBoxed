// Making the four charts. The import measured every stem a chart can follow (analysis/source.json: Basic Pitch's
// notes, checked against the MIDI); phrases.js chooses whole phrases from them. All four levels play the same part:
// Expert as it was played, each easier level a simpler version of it. How strict the keys and knobs are is the
// player's own setting (song.js STYLE), not the level's. tools/make-charts.mjs and the editor run the same code.
// Everything here is plain data in, plain data out: chart file notes as in SONGS.md.

import { tempoMap } from './song.js';
import { RULES, lineOf, choosePhrases, placeTurns, layPhrases, findChords, simplify, keepChords, phrasesOf } from './phrases.js';

const HOLD_MIN = { expert: 1, hard: 1, normal: 1, easy: 1.5 };   // beats a note must last to be a hold
/** The charts' generation: a song remade with other rules gets new score boards (records.js). */
export const CHARTS = 5;
const r4 = (x) => Math.round(x * 10000) / 10000;

/** Checks a chart for what the player would trip on: room around every turn, no key asked for twice at once. */
export function checkChart(notes) {
  const out = [];
  const taps = notes.filter((f) => f.turn == null), turns = notes.filter((f) => f.turn != null);
  for (const t of turns) if (taps.some((n) => (n.end ?? n.beat) > t.beat - 1 + 1e-6 && n.beat < t.end + 1 - 1e-6)) out.push(`the K${t.turn} turn at beat ${t.beat} has a key note within a beat of it`);
  const seen = new Set();
  for (const f of taps) { const k = `${f.beat}|${f.w}|${f.b}`; if (seen.has(k)) out.push(`two notes on one key at beat ${f.beat}`); seen.add(k); }
  return out;
}

/** A chart file's text: one note a line, so a diff shows what changed. */
export function chartText(chart) {
  const { notes, ...head } = chart;   // (flags and warnings stay in the head)
  const lines = notes.map((n) => '  ' + JSON.stringify(n));
  return JSON.stringify(head, null, 1).replace(/\n}$/, `,\n "notes": [\n${lines.join(',\n')}\n ]\n}\n`);
}

// ----------------------------------------------------------------------------------- which stem leads a section ---
// song.json's sections each name the stem that leads there ("follow"). The chart stays with it and goes to another
// only for a whole phrase, where it rests. A level can be given its own by hand; one not named follows the level
// above it (Expert, then Hard, Normal, Easy).

export const LEVEL_ORDER = ['expert', 'hard', 'normal', 'easy'];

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

export const timeOf = (song) => {
  const tm = tempoMap(song.timing?.bpms), bpb = song.timing?.meter?.[0]?.beats ?? 4;
  const total = tm.beatAt((song.length ?? 120) - (song.timing?.offset ?? 0));
  return { tm, bpb, total };
};

/** How much each stem leads in each section (1: the most): its loudness against the others, how busy and how
 *  tuneful it is, less under the vocals and for a bass. A stem chosen by hand for a section leads it outright. */
function weights(source, song, spans, lines, level, byHand) {
  const stems = stemsOf(source), vox = source.perBeat?.voxLoud;
  const voxTop = vox ? Math.max(...vox.filter(Number.isFinite)) : 0;
  const table = spans.map((sec) => {
    const beats = Math.max(1, sec.end - sec.beat), row = {};
    for (const [name, line] of Object.entries(lines)) {
      const st = stems[name], notes = line.filter((n) => n.beat >= sec.beat && n.beat < sec.end);
      const l = (st.loud ?? []).slice(Math.floor(sec.beat), Math.ceil(sec.end)).filter(Number.isFinite);
      const energy = l.length ? l.reduce((a, d) => a + 10 ** (d / 20), 0) / l.length : 0;
      const under = vox && notes.length ? notes.filter((n) => (vox[Math.floor(n.beat)] ?? -99) > voxTop - 18).length / notes.length : 0;
      row[name] = { energy, under, density: notes.length / beats, pitches: new Set(notes.map((n) => n.pitch ?? n.drum)).size };
    }
    const loudest = Math.max(1e-9, ...Object.values(row).map((r) => r.energy)), w = {};
    for (const [name, r] of Object.entries(row)) {
      w[name] = stems[name].kind === 'drums' ? 0 : Math.sqrt(r.energy / loudest) * Math.min(1, 0.3 + r.density / 1.5) * (1 + 0.3 * Math.log1p(r.pitches))
        * (1 - 0.4 * r.under) * (stems[name].cat === 'bass' ? 0.55 : 1);
    }
    const most = Math.max(1e-9, ...Object.values(w)), hand = byHand ? followOf(sec, level) : null;
    for (const name of Object.keys(w)) {
      w[name] = stems[name].kind === 'drums' ? 0.1 : w[name] / most;
      if (hand) w[name] = name === hand ? 1.5 : w[name] * 0.4;
    }
    return w;
  });
  return (stem, beat) => table[Math.max(0, spans.findLastIndex((s) => s.beat <= beat + 1e-6))][stem] ?? 0;
}

/** Everything worked out once for a song: its lines, and for each way its sections are followed the phrases and
 *  the turns between them. */
function planner(source, song) {
  const time = timeOf(song), { bpb, total } = time, spans = sectionSpans(song, source, total), key = source.key ?? song.key;
  const lines = Object.fromEntries(Object.entries(stemsOf(source)).map(([name, st]) => [name, lineOf(st, name, { ...time, key })]));
  const byHand = !!song.sectionsLocked && spans.some((s) => s.follow), cuts = spans.map((s) => s.beat), cache = new Map();
  const plan = (level) => {
    const k = byHand ? spans.map((s) => followOf(s, level)).join('|') : '';
    if (!cache.has(k)) {
      const chosen = choosePhrases(lines, weights(source, song, spans, lines, level, byHand), { bpb, cuts });
      const placed = placeTurns(chosen, source.perBeat, total, { bpb });
      layPhrases(placed.phrases, key);
      findChords(placed.phrases, lines, key);
      cache.set(k, { ...placed, k });
    }
    return cache.get(k);
  };
  return { ...time, spans, lines, plan, byHand };
}

/** The phrases of a chart edited by hand (Expert's), so the easier levels can be made from it. */
function phrasesOfFile(notes) {
  const taps = notes.filter((f) => f.turn == null).sort((a, b) => a.beat - b.beat), line = [];
  for (const f of taps) {
    const n = { beat: f.beat, pitch: f.p, row: f.b != null ? 'black' : 'white', key: (f.b ?? f.w ?? 1) - 1, held: f.end, stem: '' };
    const p = line[line.length - 1];
    if (p && Math.abs(p.beat - n.beat) < 1e-4) { if (p.row === 'white' && n.row === 'white') { p.chord = { key: n.key, pitch: n.pitch }; } } else line.push(n);
  }
  line.forEach((n, i) => { n.end = n.held ?? Math.min(n.beat + 0.5, line[i + 1]?.beat ?? Infinity); });
  return phrasesOf(line);
}

/** A level's notes: Expert's phrases, made simpler one level at a time down to it. */
function levelNotes(level, P, { expert = null, turns = null } = {}) {
  const own = P.plan(level), mine = expert && level !== 'expert' && own.k === P.plan('expert').k;
  let phrases = (mine ? phrasesOfFile(expert) : own.phrases).map((p) => p.notes);
  const songSecs = P.tm.secAt(P.total);
  for (const lv of LEVEL_ORDER.slice(1, LEVEL_ORDER.indexOf(level) + 1)) {
    const covered = phrases.reduce((a, ns) => a + P.tm.secAt(ns[ns.length - 1].beat) - P.tm.secAt(ns[0].beat) + 0.25, 0);
    const nps = RULES[lv].nps * Math.min(1.5, songSecs / Math.max(1, covered));   // (rests made up for where it plays)
    phrases = phrases.map((ns) => simplify(ns, RULES[lv], nps, P.tm, P.bpb));
  }
  let notes = phrases.flat().sort((a, b) => a.beat - b.beat);
  if (turns) notes = notes.filter((n) => !turns.some((t) => n.beat > t.beat - 1 + 1e-6 && n.beat < t.end + 1 - 1e-6));
  return notes;
}

/** Notes as chart file notes: long ones become holds (let go a little before the next note, and clear of a
 *  turn), chords a second note on the same beat. */
function fileNotes(notes, level, turns, { tm, bpb }) {
  const chords = keepChords(notes, RULES[level], tm, bpb), out = [], clear = level === 'expert' || level === 'hard' ? 0.25 : 0.5;
  notes.forEach((n, i) => {
    const f = { beat: r4(n.beat) };
    if (n.row === 'black') f.b = n.key + 1; else f.w = n.key + 1;
    const turn = turns.find((t) => t.beat > n.beat);
    const end = Math.min(n.end ?? n.beat, notes[i + 1] ? notes[i + 1].beat - clear : Infinity, turn ? turn.beat - 1 : Infinity);
    if (end - n.beat >= HOLD_MIN[level]) f.end = r4(end);
    if (n.pitch != null) f.p = n.pitch;
    out.push(f);
    const c = chords.get(n);
    if (c) out.push({ beat: f.beat, w: c.key + 1, ...(c.pitch != null ? { p: c.pitch } : {}) });
  });
  return out;
}

/** Where the notes of a chart came from disagreeing ears (Basic Pitch against the MIDI): for the editor. */
function flagsOf(notes) {
  return notes.filter((n) => n.src === 'pitch' || n.src === 'midi').map((n) => ({ beat: r4(n.beat),
    why: n.src === 'pitch' ? `${n.stem}: the audio hears pitch ${n.pitch}, the MIDI ${n.mp}` : `${n.stem}: only the MIDI has this note` }));
}

function chartOf(level, P, { expert = null, keepTurns = null } = {}) {
  const turns = keepTurns ?? P.plan(level).turns;
  const from = levelNotes(level, P, { expert, turns });
  const notes = [...fileNotes(from, level, turns, P), ...turns.map((t) => ({ ...t }))].sort((a, b) => a.beat - b.beat);
  const leads = from.filter((n, i) => n.stem && n.stem !== from[i - 1]?.stem).map((n) => [r4(n.beat), n.stem]);
  return { format: 2, level, source: 'generated', edited: false, ...(leads.length ? { leads } : {}), notes, warnings: checkChart(notes), flags: flagsOf(from) };
}

/** Difficulty 1-10 of a chart (the menu's scale): notes a second on average and in the busiest four seconds, a
 *  little for a fast tempo. The chart alone: how strict the keys and knobs are is paid for in the score instead. */
export function rateChart(notes, song) {
  const { tm } = timeOf(song), secs = Math.max(1, song.length ?? 120);
  const at = notes.filter((f) => f.turn == null).map((f) => tm.secAt(f.beat)).sort((a, b) => a - b);
  let busiest = 0;
  for (let i = 0, j = 0; i < at.length; i++) { while (at[i] - at[j] > 4) j++; busiest = Math.max(busiest, i - j + 1); }
  const bpm = song.bpm ?? song.timing?.bpms?.[0]?.bpm ?? 120;
  const x = (0.6 * (at.length / secs) + 0.4 * (busiest / 4)) * (1 + Math.max(-0.1, Math.min(0.15, (bpm - 120) / 400)));
  const value = 1 + (9 * Math.log(Math.max(x, 0.01) / 0.9)) / Math.log(10);
  return { level: Math.max(1, Math.min(10, Math.round(value))), value };
}

/** All four charts. Sections set by hand (sectionsLocked) say which stem leads each; otherwise the strongest does,
 *  and the sections returned name it. keep: charts not to remake (edited by hand); a kept Expert is what the
 *  easier levels are made from. Returns { charts, sections }. */
export function makeCharts(source, song, keep = {}) {
  const P = planner(source, song), charts = {};
  const opts = keep.expert ? { expert: keep.expert.notes, keepTurns: keep.expert.notes.filter((f) => f.turn != null) } : { keepTurns: P.plan('expert').turns };
  for (const level of LEVEL_ORDER) if (!keep[level]) charts[level] = chartOf(level, P, opts);
  const sections = P.byHand ? song.sections : P.spans.map(({ end, follow, ...s }) => {
    const beats = {};
    for (const p of P.plan('expert').phrases) beats[p.stem] = (beats[p.stem] ?? 0) + Math.max(0, Math.min(p.end + 0.5, end) - Math.max(p.beat, s.beat));
    const lead = Object.entries(beats).sort((a, b) => b[1] - a[1])[0];
    return { ...s, follow: lead?.[1] > 0 ? { expert: lead[0] } : {} };
  });
  return { charts, sections, phrases: P.plan('expert').phrases };
}

/** One level made again (the editor's "Remake this level"), led by the stems in `sections`. */
export function remakeLevel(level, source, song, sections, { expert = null, keepTurns = null } = {}) {
  return chartOf(level, planner(source, { ...song, sections, sectionsLocked: true }), { expert: level === 'expert' ? null : expert, keepTurns });
}
