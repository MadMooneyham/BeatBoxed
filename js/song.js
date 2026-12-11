// A song is a folder (SONGS.md): song.json (the title, the timing, the stems in their fullness tiers) and a chart
// for each level in charts/. This reads one and turns a level's chart into what the game, the picture and the
// editor use: the notes in beats, each on its FM-1 key, and the tempo map between beats and seconds.

// The FM-1's keybed: 16 white keys along the front, 11 black keys in a row behind. Black key k sits between
// white keys BLACK_AFTER[k] and BLACK_AFTER[k] + 1 (Penumbra's web/emu draws it so).
export const BLACK_AFTER = [0, 1, 2, 4, 5, 7, 8, 9, 11, 12, 14];
// The black keys in four groups, matching the white zones and their colours: a black key belongs to the zone of
// the white key on its left. Keys 0-2, 3-5, 6-8 and 9-10.
export const BLACK_GROUP = BLACK_AFTER.map((a) => a >> 2);

// Difficulty: what a press has to match, and what a knob turn asks (each level has its own chart file, so which
// notes are in it is the chart's business, not the level's).
//   match  zones: any white key in the note's group of four
//          near:  the exact key, or its neighbour in the same row (capped at "great")
//          exact: the exact key only
//   black  white: no black keys (the chart has none); bar: any black key; group: any black key in the note's
//          group (BLACK_GROUP); exact: the exact black key
//   knobs  auto: the turns play themselves (also on every level when no FM-1 is connected); any: any knob, either
//          way; knob: the named knob (K1-K4), either way; named: the named knob, the right way
export const LEVELS = {
  easy: { name: 'Easy', match: 'zones', black: 'white', knobs: 'auto', about: 'Zones, the main notes, no black keys; the knobs play themselves' },
  normal: { name: 'Normal', match: 'zones', black: 'bar', knobs: 'any', about: 'Zones, every note, any black key; any knob, either way' },
  hard: { name: 'Hard', match: 'near', black: 'group', knobs: 'knob', about: 'The real keys (a neighbour still counts), black keys by group; K1-K4, either way' },
  expert: { name: 'Expert', match: 'exact', black: 'exact', knobs: 'named', about: 'The real keys, exactly, black ones too; K1-K4, the right way' },
};
export const LEVEL_IDS = Object.keys(LEVELS);

/** The song folder format's version (song.json "format"). Bump it when the format changes, and keep reading the
 *  older ones. (The synthesized songs of BeatBoxed 1.x were format 1.) */
export const FORMAT = 2;

// The fullness tiers, in the order they come in, and where each comes in when a song doesn't say.
export const TIERS = ['core', 'tier2', 'tier3', 'full'];
export const TIER_ENTER = { core: 0, tier2: 0.2, tier3: 0.45, full: 0.7 };
export const TIER_NAMES = { core: 'Core', tier2: 'Tier 2', tier3: 'Tier 3', full: 'Full', lead: 'Lead' };

/** The tempo map, from a list of tempo changes [{ beat, bpm }] (StepMania's #BPMS: each holds until the next).
 *  secAt(beat) and beatAt(sec) convert, seconds counted from beat 0; spbAt(beat) is a beat's length there.
 *  Before the first change and after the last, the nearest tempo goes on. */
export function tempoMap(bpms) {
  const list = [...(bpms?.length ? bpms : [{ beat: 0, bpm: 120 }])].sort((a, b) => a.beat - b.beat);
  if (list[0].beat > 0) list.unshift({ beat: 0, bpm: list[0].bpm });
  const segs = [];
  let sec = 0;
  for (let i = 0; i < list.length; i++) {
    const g = { beat: list[i].beat, bpm: list[i].bpm, sec };
    segs.push(g);
    if (i + 1 < list.length) sec += ((list[i + 1].beat - g.beat) * 60) / g.bpm;
  }
  const segAt = (beat) => { let i = segs.length - 1; while (i > 0 && segs[i].beat > beat) i--; return segs[i]; };
  const secAt = (beat) => { const g = segAt(beat); return g.sec + ((beat - g.beat) * 60) / g.bpm; };
  const beatAt = (s) => { let i = segs.length - 1; while (i > 0 && segs[i].sec > s) i--; const g = segs[i]; return g.beat + ((s - g.sec) * g.bpm) / 60; };
  const spbAt = (beat) => 60 / segAt(beat).bpm;
  return { secAt, beatAt, spbAt, bpms: segs.map(({ beat, bpm }) => ({ beat, bpm })), steady: segs.every((g) => g.bpm === segs[0].bpm) };
}

/** Bar lines from beat 0 to `total`, from the meter list [{ beat, beats }] (beats a bar, from that beat on). */
export function barsOf(meter, total, sections = []) {
  const m = [...(meter?.length ? meter : [{ beat: 0, beats: 4 }])].sort((a, b) => a.beat - b.beat);
  const bars = [];
  const secAt = (b) => { let name = ''; for (const s of sections ?? []) if (s.beat <= b + 1e-6) name = s.name; return name; };
  for (let b = 0, i = 0; b < total - 1e-6 && bars.length < 5000;) {
    while (i + 1 < m.length && m[i + 1].beat <= b + 1e-6) i++;
    const beats = m[i].beats;
    bars.push({ index: bars.length, startBeat: b, beats, section: secAt(b) });
    b += beats;
  }
  return bars;
}

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** A chart file's note (SONGS.md "Charts") -> the game's note. Keys in the file count from 1, as printed on the
 *  FM-1 (white 1-16, black 1-11, zones 1-4, knobs K1-K4); in the game from 0. */
export function noteOf(f) {
  if (f.turn != null) {
    return { beat: f.beat, end: f.end ?? f.beat + 1, kind: 'turn', knob: clamp(f.turn - 1, 0, 3), dir: f.dir === 'ccw' ? -1 : 1, row: 'knob', key: -1, zone: -1 };
  }
  const n = { beat: f.beat, kind: 'tap' };
  if (f.end != null && f.end > f.beat) n.end = f.end;
  if (f.p != null) n.pitch = f.p;
  if (f.b != null) {
    const key = clamp(f.b - 1, 0, 10);
    return Object.assign(n, { row: 'black', key, group: BLACK_GROUP[key], zone: -1 });
  }
  const key = f.w != null ? clamp(f.w - 1, 0, 15) : clamp((f.z - 1) * 4 + 1, 0, 15);
  return Object.assign(n, { row: 'white', key, zone: f.z != null ? clamp(f.z - 1, 0, 3) : key >> 2 });
}

/** The game's note -> a chart file's note (the editor saves with this). `zones`: the level plays zones, so a white
 *  note keeps its zone (and its key, for the picture). */
export function fileNoteOf(n, zones) {
  const r = (x) => Math.round(x * 10000) / 10000;
  if (n.kind === 'turn') return { beat: r(n.beat), end: r(n.end), turn: n.knob + 1, dir: n.dir < 0 ? 'ccw' : 'cw' };
  const f = { beat: r(n.beat) };
  if (n.row === 'black') f.b = n.key + 1;
  else { f.w = n.key + 1; if (zones) f.z = n.zone + 1; }
  if (n.end != null) f.end = r(n.end);
  if (n.pitch != null) f.p = n.pitch;
  return f;
}

/** The song's length in beats: up to the end of its audio. */
export function totalBeats(def, tm = tempoMap(def.timing?.bpms)) {
  return tm.beatAt((def.length ?? 120) - (def.timing?.offset ?? 0));
}

/** A song (song.json, with its charts read in: def.charts[level]) at a level: everything the game plays from.
 *  Shaped like BeatBoxed 1.x's compiled song, so the picture and the judging carry over. */
export function compile(def, { level = 'normal' } = {}) {
  const L = LEVELS[level] ?? LEVELS.normal, t = def.timing ?? {};
  const tm = tempoMap(t.bpms);
  const total = totalBeats(def, tm);
  const file = def.charts?.[level] ?? { notes: [] };
  const chart = (file.notes ?? []).map(noteOf).sort((a, b) => a.beat - b.beat || (a.key ?? 0) - (b.key ?? 0));
  // (Easy has no black keys: a black note left in its chart by hand becomes the white key on its left)
  if (L.black === 'white') for (const n of chart) if (n.row === 'black') Object.assign(n, { row: 'white', key: BLACK_AFTER[n.key], zone: BLACK_AFTER[n.key] >> 2 });
  const bpm = Math.round(tm.bpms[0].bpm * 100) / 100;
  return {
    def, level, match: L.match, black: L.black, knobs: L.knobs,
    bpm, spb: 60 / bpm, ...tm, secs: tm.secAt(total), totalBeats: total, offset: t.offset ?? 0,
    bars: barsOf(t.meter, total, def.sections), layers: [], fx: [],
    chart: chart.map((n, i) => ({ ...n, id: i, judged: null })), auto: [],
  };
}

/** The tempo as shown: one number, or a range when it changes. */
export function bpmText(def) {
  const all = (def.timing?.bpms ?? [{ bpm: def.bpm ?? 120 }]).map((b) => Math.round(b.bpm));
  const lo = Math.min(...all), hi = Math.max(...all);
  return lo === hi ? String(lo) : `${lo}–${hi}`;
}

/** Read a song folder: song.json and its four charts. `base` is the folder's URL, ending in '/'. */
export async function loadSong(base) {
  const get = async (p) => { const r = await fetch(base + p, { cache: 'no-cache' }); if (!r.ok) throw new Error(`${base}${p}: ${r.status}`); return r.json(); };
  const def = await get('song.json');
  def.base = base;
  def.charts = {};
  await Promise.all(LEVEL_IDS.map(async (lv) => {
    try { def.charts[lv] = await get(`charts/${lv}.json`); } catch { def.charts[lv] = { level: lv, notes: [] }; }
  }));
  def.bpm = tempoMap(def.timing?.bpms).bpms[0].bpm;
  return def;
}

/** Every stem file of a song, with its tier: [{ tier, file, gain, from }]. */
export function stemFiles(def) {
  const out = [];
  for (const tier of [...TIERS, 'lead']) {
    for (const s of [].concat(def.stems?.[tier] ?? [])) if (s?.file) out.push({ tier, file: s.file, gain: s.gain ?? 1, from: s.from });
  }
  return out;
}
