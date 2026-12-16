// A song is a folder (SONGS.md): song.json (the title, the timing, the stems in their fullness tiers) and a chart
// for each level in charts/. This reads one and turns a level's chart into what the game, the picture and the
// editor use: the notes in beats, each on its FM-1 key, and the tempo map between beats and seconds.

// The FM-1's keybed: 16 white keys along the front, 11 black keys in a row behind. Black key k sits between
// white keys BLACK_AFTER[k] and BLACK_AFTER[k] + 1 (Penumbra's web/emu draws it so).
export const BLACK_AFTER = [0, 1, 2, 4, 5, 7, 8, 9, 11, 12, 14];
// The black keys in four groups, matching the white zones and their colours: a black key belongs to the zone of
// the white key on its left. Keys 0-2, 3-5, 6-8 and 9-10.
export const BLACK_GROUP = BLACK_AFTER.map((a) => a >> 2);

// The levels: how close the chart is to the part as it is really played. Nothing else depends on them.
export const LEVELS = {
  easy: { name: 'Easy', about: 'The outline of the tune, in whole phrases' },
  normal: { name: 'Normal', about: 'The main line, without its fastest details' },
  hard: { name: 'Hard', about: 'Nearly the whole part, with chords and fast runs' },
  expert: { name: 'Expert', about: 'The part as it is played' },
};
export const LEVEL_IDS = Object.keys(LEVELS);

// The playing style: what a press has to match and what a knob turn asks. The player's own choice, the same three
// settings at every level; the stricter ones add to the score (bonusOf).
// Stray presses (Setup, Challenge; David, 2026-12-16): a key press that matches no note. Free keeps the game's
// first way, vibing along costs nothing, and stays the default; the other two answer mashing, as overstrumming does in
// Guitar Hero and turning off "ghost tapping" does in Friday Night Funkin'. Each adds to the score's bonus.
export const STRAY = {
  free: { name: 'Free: they cost nothing', short: 'free presses', bonus: 0 },
  combo: { name: 'Break the combo: the combo and its multiplier start again', short: 'strays break the combo', bonus: 0.1 },
  miss: { name: 'Count as misses: the combo, the accuracy and the life gauge', short: 'strays count as misses', bonus: 0.2 },
};
export const strayOf = (s) => (STRAY[s] ? s : 'free');

export const STYLE = {
  match: { name: 'White keys', options: {
    zones: { name: 'Zones: any of the four keys in the colour', short: 'key zones', bonus: 0 },
    near: { name: 'Nearby: the key, or the one next to it (a Great at most)', short: 'nearby keys', bonus: 0.1 },
    exact: { name: 'Exact: the key itself', short: 'exact keys', bonus: 0.2 } } },
  black: { name: 'Black keys', options: {
    white: { name: 'Off: those notes move to white keys', short: 'no black keys', bonus: 0 },
    bar: { name: 'Any black key', short: 'any black key', bonus: 0.05 },
    group: { name: 'The right group of black keys', short: 'black keys by group', bonus: 0.1 },
    exact: { name: 'Exact: the key itself', short: 'exact black keys', bonus: 0.15 } } },
  knobs: { name: 'Knob turns', options: {
    auto: { name: 'They play themselves', short: 'automatic knobs', bonus: 0 },
    any: { name: 'Any knob, either way', short: 'any knob', bonus: 0.05 },
    knob: { name: 'The named knob, either way', short: 'the named knob', bonus: 0.1 },
    named: { name: 'The named knob, the right way', short: 'the named knob, the right way', bonus: 0.15 } } },
};
export const PRESETS = {
  relaxed: { name: 'Relaxed', match: 'zones', black: 'white', knobs: 'auto' },
  standard: { name: 'Standard', match: 'near', black: 'group', knobs: 'knob' },
  strict: { name: 'Strict', match: 'exact', black: 'exact', knobs: 'named' },
};
/** A playing style as kept in the browser, made whole (anything unknown: Relaxed's). */
export function styleOf(s) {
  return Object.fromEntries(Object.entries(STYLE).map(([k, g]) => [k, g.options[s?.[k]] ? s[k] : PRESETS.relaxed[k]]));
}
/** What a style adds to the score: 0 to 0.5. */
export function bonusOf(style) {
  return Math.round(100 * Object.entries(STYLE).reduce((a, [k, g]) => a + (g.options[style[k]]?.bonus ?? 0), 0)) / 100;
}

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

/** A chord in zones is always two zones side by side: its other note moves to the one next to it, the way it goes. */
function zoneChords(chart) {
  for (let i = 1; i < chart.length; i++) {
    const a = chart[i - 1], b = chart[i];
    if (a.kind !== 'tap' || b.kind !== 'tap' || a.row !== 'white' || b.row !== 'white' || Math.abs(a.beat - b.beat) > 1e-4) continue;
    if (b.zone - a.zone > 1) b.zone = a.zone + 1;
    else if (a.zone === b.zone) { if (b.zone < 3) b.zone++; else a.zone--; }
  }
}

/** The song's length in beats: up to the end of its audio. */
export function totalBeats(def, tm = tempoMap(def.timing?.bpms)) {
  return tm.beatAt((def.length ?? 120) - (def.timing?.offset ?? 0));
}

/** Which instruments the notes follow, by beat: from the chart (its `leads`: [beat, stem] where it changes), else from
 *  the sections. A few beats ahead count too, so a part is there when its phrase starts. */
function leadsOf(def, file, level) {
  const order = ['expert', 'hard', 'normal', 'easy'];
  const list = file.leads ?? (def.sections ?? []).map((s) => {
    let stem = null;
    for (const l of order) { stem = s.follow?.[l] ?? stem; if (l === level) break; }
    return [s.beat, stem];
  });
  return (beat) => {
    const out = new Set();
    list.forEach(([from, stem], i) => { if (stem && from <= beat + 4 && (list[i + 1]?.[0] ?? Infinity) > beat) out.add(stem); });
    return out;
  };
}

/** A song (song.json, with its charts read in: def.charts[level]) at a level, in a playing style (STYLE, above;
 *  Relaxed when not given): everything the game plays from.
 *  Shaped like BeatBoxed 1.x's compiled song, so the picture and the judging carry over. */
export function compile(def, { level = 'normal', style } = {}) {
  const L = styleOf(style), t = def.timing ?? {};
  const tm = tempoMap(t.bpms);
  const total = totalBeats(def, tm);
  const file = def.charts?.[level] ?? { notes: [] };
  let chart = (file.notes ?? []).map(noteOf).sort((a, b) => a.beat - b.beat || (a.key ?? 0) - (b.key ?? 0));
  // black keys off: a black note becomes the white key on its left
  if (L.black === 'white') for (const n of chart) if (n.row === 'black') Object.assign(n, { row: 'white', key: BLACK_AFTER[n.key], zone: BLACK_AFTER[n.key] >> 2 });
  if (L.match === 'zones') zoneChords(chart);
  // two notes of a chord that this style makes one (the same zone, or the same key) are one note
  const same = (a, b) => a.kind === 'tap' && b.kind === 'tap' && a.row === b.row && Math.abs(a.beat - b.beat) < 1e-4
    && (a.row === 'white' ? (L.match === 'zones' ? a.zone === b.zone : a.key === b.key) : L.black === 'bar' || a.key === b.key || (L.black === 'group' && a.group === b.group));
  chart = chart.filter((n, i) => { for (let j = i - 1; j >= 0 && n.beat - chart[j].beat < 1e-4; j--) if (same(chart[j], n)) return false; return true; });
  const bpm = Math.round(tm.bpms[0].bpm * 100) / 100;
  return {
    def, level, match: L.match, black: L.black, knobs: L.knobs,
    bpm, spb: 60 / bpm, ...tm, secs: tm.secAt(total), totalBeats: total, offset: t.offset ?? 0,
    bars: barsOf(t.meter, total, def.sections), layers: [], fx: [],
    leadsAt: leadsOf(def, file, level),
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
