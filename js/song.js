// Compiles a song file (songs/*.js, see DESIGN.md "Song files") into a timeline:
// bars with their chords, every layer's events in beats, and the chart the player plays.

import { noteNum, parseChord, degree, tokens, scaleSteps } from './theory.js';

// The FM-1's keybed: 16 white keys along the front, 11 black keys in a row behind. Black key k sits between
// white keys BLACK_AFTER[k] and BLACK_AFTER[k] + 1 (Penumbra's web/emu draws it so).
export const BLACK_AFTER = [0, 1, 2, 4, 5, 7, 8, 9, 11, 12, 14];
// The black keys in four groups, matching the white zones and their colours: a black key belongs to the zone of
// the white key on its left. Keys 0-2, 3-5, 6-8 and 9-10.
export const BLACK_GROUP = BLACK_AFTER.map((a) => a >> 2);

// Difficulty: which notes are in the chart, what a press has to match, and what a knob turn asks.
//   match  zones: any white key in the note's group of four
//          near:  the exact key, or its neighbour in the same row (capped at "good")
//          exact: the exact key only
//   black  (David, 2026-12-10: "No black, full bar, zones, individual keys", one step a level)
//          white: no black keys; a black note becomes a white-key press in its zone (it still sounds its pitch)
//          bar:   any black key
//          group: any black key in the note's group (BLACK_GROUP)
//          exact: the exact black key
//   knobs  auto:      the turns play themselves (also on every level when no FM-1 is connected)
//          any:       any knob, either way
//          knob:      the named knob (K1-K4, in its group's colour), either way
//          named:     the named knob, the right way
//          (David, 2026-12-10: the knob's name comes at Hard, the direction only at Expert, to even the steps out)
export const LEVELS = {
  easy: { name: 'Easy', match: 'zones', black: 'white', thin: true, knobs: 'auto', about: 'Zones, the main notes, no black keys; the rest, and the knobs, play themselves' },
  normal: { name: 'Normal', match: 'zones', black: 'bar', thin: false, knobs: 'any', about: 'Zones, every note, any black key; any knob, either way' },
  hard: { name: 'Hard', match: 'near', black: 'group', thin: false, knobs: 'knob', about: 'The real keys (a neighbour still counts), black keys by group; K1-K4, either way' },
  expert: { name: 'Expert', match: 'exact', black: 'exact', thin: false, knobs: 'named', about: 'The real keys, exactly, black ones too; K1-K4, the right way' },
};

const VEL = { x: 0.8, X: 1, g: 0.35, o: 0.75 };

/** Pattern string -> array of tokens. "x...x..." (no spaces) is read a character at a time. */
function steps(p) {
  return /\s/.test(p.trim()) ? tokens(p) : p.trim().replace(/\|/g, '').split('');
}

/** A layer's pattern for a section: a string/object, or { default, <section name>: ... }. */
function patternFor(layer, secName) {
  const p = layer.pattern;
  if (p == null) return null;
  if (typeof p === 'string') return p;
  if (secName in p) return p[secName];
  if ('default' in p) return p.default;
  return p;  // a drum map without section keys
}

/** A chord moved by `n` semitones (a key change). The root is left unwrapped, so a line layer moves up, not
 *  down an octave, when the root passes B. */
function shift(chord, n) {
  return n ? { ...chord, root: chord.root + n, bass: chord.bass + n } : chord;
}

/** A layer's fill for a section: a drum map, or { default, <section name>: map } (a variation: its base's). */
function fillFor(fill, secName, sec) {
  if (!('default' in fill) && !(secName in fill) && !(sec.base && sec.base in fill)) return fill;
  return fill[secName] ?? (sec.base && fill[sec.base]) ?? fill.default ?? null;
}

/** Chord tones placed as near `center` as possible: smooth voice leading for free. */
function voice(chord, center) {
  return chord.tones.map((iv) => {
    const pc = (chord.root + iv) % 12;
    let n = center - 6 + ((pc - (center - 6)) % 12 + 12) % 12;
    return n;
  }).sort((a, b) => a - b);
}

/** The song format's version. Song files are pure data (no functions), so a level can be saved, shared and
 *  loaded as JSON. Bump this when the format changes, and keep reading the older ones. */
export const FORMAT = 1;

/** A section, with `extends` resolved: { extends: 'chorus', melody: ... } is the chorus with its own changes
 *  (a variation: the same chords and backing, a new melody; or a key change, a section's fx). */
function sectionOf(sections, name, seen = []) {
  const sec = sections[name];
  if (!sec) return null;
  if (!sec.extends) return sec;
  if (seen.includes(name)) throw new Error(`section "${name}" extends itself`);
  const base = sectionOf(sections, sec.extends, [...seen, name]);
  if (!base) throw new Error(`section "${name}" extends "${sec.extends}", which is missing`);
  const { extends: _, ...own } = sec;
  return { ...base, ...own, base: base.base ?? sec.extends };
}

/** The pattern a layer plays in a section: a variation (extends) falls back on its base section's. */
function patternIn(layer, secName, sec) {
  const p = layer.pattern;
  if (p && typeof p === 'object' && !(secName in p) && sec.base && sec.base in p) return p[sec.base];
  return patternFor(layer, secName);
}

/** Does the layer play in this section? `only: [names]` (a variation counts as its base) and the section's mute. */
function playsIn(layer, secName, sec) {
  if (sec.mute?.includes(layer.name)) return false;
  if (layer.only && !layer.only.includes(secName) && !(sec.base && layer.only.includes(sec.base))) return false;
  if (layer.skip?.includes(secName)) return false;
  return true;
}

// Build-ups and drops (a section's fx): what each word plays and when, in beats from the section's start.
//   crash   a crash cymbal on the downbeat        impact  a deep boom and a burst on the downbeat
//   riser   white noise rising over the last bars (fx.riser: how many bars, true = 2), into the next section
//   down    white noise falling over the first two bars
const FX = {
  crash: () => [{ inst: 'crash', at: 0, dur: 0.1, vel: 0.9 }],
  impact: () => [{ inst: 'impact', at: 0, dur: 0.1, vel: 0.9 }],
  down: () => [{ inst: 'downlifter', at: 0, dur: 8, vel: 0.8 }],
  riser: (v, beats, bpb) => { const b = (v === true ? 2 : v) * bpb; return [{ inst: 'uplifter', at: beats - b, dur: b, vel: 0.85 }]; },
  // the backing thinned from the bottom up over the last v bars (a high-pass opening), back full on the next bar
  sweep: (v, beats, bpb) => { const b = (v === true ? 2 : v) * bpb; return [{ inst: 'sweep', at: beats - b, dur: b, vel: 1 }]; },
  // the backing's moves into the next section (beats before the end, true = the default): a dead gap (1), a
  // stutter (2), a tape stop (1), a dive under water (bars, like sweep: 2)
  gap: (v, beats) => { const b = v === true ? 1 : v; return [{ inst: 'gap', at: beats - b, dur: b, vel: 1 }]; },
  stutter: (v, beats) => { const b = v === true ? 2 : v; return [{ inst: 'stutter', at: beats - b, dur: b, vel: 1 }]; },
  tapestop: (v, beats) => { const b = v === true ? 1 : v; return [{ inst: 'tapestop', at: beats - b, dur: b, vel: 1 }]; },
  dive: (v, beats, bpb) => { const b = (v === true ? 2 : v) * bpb; return [{ inst: 'dive', at: beats - b, dur: b, vel: 1 }]; },
  // a reverse cymbal swelling into the next downbeat (beats long, true = 2)
  swell: (v, beats) => { const b = v === true ? 2 : v; return [{ inst: 'revswell', at: beats - b, dur: b, vel: 0.9 }]; },
  // a crowd's HEY! (true: on the last beat; or a list of beats in the section)
  shout: (v, beats) => (v === true ? [beats - 1] : [].concat(v)).map((b) => ({ inst: 'shout', at: b, dur: 0.25, vel: 1 })),
  // air horns on the downbeat: short, short, long
  horn: () => [{ inst: 'airhorn', at: 0, dur: 0.2, vel: 0.9 }, { inst: 'airhorn', at: 0.5, dur: 0.2, vel: 0.9 }, { inst: 'airhorn', at: 1, dur: 0.9, vel: 1 }],
  // turntable scratches on the section's last beats
  scratch: (_v, beats) => [{ inst: 'scratch', at: beats - 2, dur: 0.2, vel: 0.8 }, { inst: 'scratch', at: beats - 1, dur: 0.2, vel: 0.9 }],
};

/** The tempo map: segments of steady or ramping tempo, from the sections' `bpm` (a number, or [from, to] to
 *  ramp across the section). secAt(beat) and beatAt(sec) convert, spbAt(beat) is the beat's length there.
 *  In a ramp the tempo moves linearly with the beat: t(x) = 60/k ln((B0 + kx)/B0), k = (B1 - B0)/L. */
function tempoMap(segs) {
  for (let i = 0, sec = 0; i < segs.length; i++) {
    const g = segs[i];
    g.sec = sec;
    g.k = (g.b1 - g.b0) / g.len;
    sec += g.k ? (60 / g.k) * Math.log(g.b1 / g.b0) : (60 * g.len) / g.b0;
  }
  const at = (beat) => { let i = segs.length - 1; while (i > 0 && segs[i].beat > beat) i--; return segs[i]; };
  const secIn = (g, x) => (g.k ? (60 / g.k) * Math.log((g.b0 + g.k * x) / g.b0) : (60 * x) / g.b0);
  const secAt = (beat) => {   // (before the start or past the end, the nearest tempo goes on)
    const g = at(beat), x = beat - g.beat;
    return g.sec + (x <= g.len ? secIn(g, x) : secIn(g, g.len) + (60 * (x - g.len)) / g.b1);
  };
  const beatAt = (sec) => {
    let i = segs.length - 1; while (i > 0 && segs[i].sec > sec) i--;
    const g = segs[i], t = sec - g.sec, end = secIn(g, g.len);
    if (t > end) return g.beat + g.len + ((t - end) * g.b1) / 60;                 // (past the end: the last tempo goes on)
    return g.beat + (g.k ? (g.b0 * (Math.exp((g.k * t) / 60) - 1)) / g.k : (t * g.b0) / 60);
  };
  const spbAt = (beat) => { const g = at(beat), x = Math.max(0, Math.min(g.len, beat - g.beat)); return 60 / (g.b0 + g.k * x); };
  return { secAt, beatAt, spbAt, steady: segs.every((g) => !g.k && g.b0 === segs[0].b0) };
}

export function compile(def, { level = 'normal' } = {}) {
  const easy = !!LEVELS[level]?.thin;
  const warn = (m) => console.warn(`[${def.id}] ${m}`);
  const bars = [];
  const layers = def.layers.map((l) => ({ ...l, events: [] }));
  const chart = [];
  const fx = [];     // the sections' build-ups and drops: { beat, inst, dur (beats), vel }
  const tempo = [];  // the tempo map's segments: { beat, len, b0, b1 }
  let bpmNow = def.bpm;
  const auto = [];   // melody notes played for the player (Easy mode thins the chart)
  let beat = 0;

  // A song without a form (an imported MIDI file, say) is one section of `bars` bars.
  const form = def.form ?? ['all'];
  const sections = def.form ? def.sections : { all: { bars: def.bars ?? 0 } };
  form.forEach((secName, fi) => {
    const sec = sectionOf(sections, secName);
    if (!sec) throw new Error(`Song ${def.id}: no section "${secName}"`);
    const tr = sec.transpose ?? 0;   // a key change: the backing and the melody's sound (not its keys) move
    // chords: one a bar, and they set the length; or just `bars` when nothing needs chords (note-list layers).
    // 'D,A' splits a bar between two chords (or 'D,A,Bm,F#m' four): `parts`, the bar's chords in turn.
    let prev = null;
    const one = (c) => shift(parseChord(c), tr);
    const chords = sec.chords
      ? tokens(sec.chords).map((c) => (prev = c === '%' ? prev
        : c.includes(',') ? (() => { const parts = c.split(',').map(one); return { ...parts[0], parts }; })() : one(c)))
      : new Array(sec.bars ?? 0).fill(null);
    // beats a bar: 4, or the section's own (beats: 5 for Mars's 5/4)
    const bpb = sec.beats ?? 4;
    const chordAt = (b) => {             // the chord sounding b beats into the section
      const c = chords[Math.min(chords.length - 1, Math.floor(b / bpb))];
      return c?.parts ? c.parts[Math.min(c.parts.length - 1, Math.floor(((b % bpb) * c.parts.length) / bpb))] : c;
    };
    const secStart = beat, nBars = chords.length, secBeats = nBars * bpb;
    // the section's tempo: bpm: 140 (steady), bpm: [120, 150] (a ramp across it), or the last tempo going on
    const [b0, b1] = Array.isArray(sec.bpm) ? sec.bpm : [sec.bpm ?? bpmNow, sec.bpm ?? bpmNow];
    if (secBeats) tempo.push({ beat: secStart, len: secBeats, b0, b1 });
    bpmNow = b1;
    chords.forEach((chord, i) => bars.push({ index: bars.length, startBeat: secStart + i * bpb, beats: bpb, chord, section: secName }));

    // --- the layers
    const last = fi === form.length - 1, nextName = form[fi + 1];
    for (const layer of layers) {
      if (!playsIn(layer, secName, sec)) continue;
      if ((layer.part === 'chords' || layer.part === 'line') && !sec.chords) {
        warn(`section ${secName} has no chords for layer ${layer.name}`); continue;
      }
      const pat = patternIn(layer, secName, sec);
      if (layer.part === 'chords') {
        const rhythm = steps(pat ?? 'x');
        const stepB = layer.step ?? (rhythm.length === 1 ? bpb : 0.25);
        chords.forEach((chord, bi) => {
          const per = Math.max(1, Math.round(bpb / stepB));
          for (let s = 0; s < per; s++) {
            const tok = rhythm[(bi * per + s) % rhythm.length];
            if (!VEL[tok]) continue;
            let len = 1;
            while (s + len < per && rhythm[(bi * per + s + len) % rhythm.length] === '-') len++;
            // (a split bar: a hit held across a change of chord sounds the next chord from there)
            const parts = chord.parts ?? [chord], pl = bpb / parts.length, from = s * stepB, to = (s + len) * stepB;
            for (let pi = Math.floor(from / pl + 1e-9); pi < parts.length && pi * pl < to - 1e-9; pi++) {
              const a = Math.max(from, pi * pl), z = Math.min(to, (pi + 1) * pl), c = parts[pi];
              const notes = voice(c, layer.center ?? 62);
              if (layer.root) notes.push(c.root + 12 * (layer.root + 1));
              const tail = z >= to - 1e-9;
              for (const n of notes) layer.events.push({ beat: secStart + bi * bpb + a, note: n, dur: (z - a) * (tail ? (layer.legato ?? 1) : 1), vel: VEL[tok] });
            }
          }
        });
      } else if (layer.part === 'line') {
        const toks = steps(pat);
        const stepB = layer.step ?? 0.25, total = Math.round(secBeats / stepB);
        for (let s = 0; s < total; s++) {
          const tok = toks[s % toks.length];
          if (tok === '.' || tok === '-') continue;
          let len = 1;
          while (s + len < total && toks[(s + len) % toks.length] === '-') len++;
          const at = secStart + s * stepB;
          const chord = chordAt(s * stepB);
          const base = chord.root + 12 * ((layer.octave ?? 3) + 1);
          layer.events.push({ beat: at, note: base + degree(tok.replace(/^[!]/, ''), chord), dur: len * stepB * (layer.legato ?? 0.9), vel: tok.startsWith('!') ? 1 : 0.8 });
        }
      } else if (layer.part === 'riff') {
        // A riff: exact notes (a hook that keeps its shape over the chords), one token per `step` beats, looped
        // through the section; '.' rests, '-' holds. It moves with a key change.
        const toks = steps(pat ?? '.'), stepB = layer.step ?? 0.25, total = Math.round(secBeats / stepB);
        for (let s = 0; s < total; s++) {
          const tok = toks[s % toks.length];
          if (tok === '.' || tok === '-') continue;
          const loud = tok.startsWith('!'), n = noteNum(loud ? tok.slice(1) : tok);
          if (n == null) { warn(`${layer.name}: bad riff note "${tok}"`); continue; }
          let len = 1;
          while (s + len < total && toks[(s + len) % toks.length] === '-') len++;
          layer.events.push({ beat: secStart + s * stepB, note: n + tr, dur: len * stepB * (layer.legato ?? 0.9), vel: loud ? 1 : 0.8 });
        }
      } else if (layer.part === 'drums') {
        // A fill (layer.fill, a drum map; or { default, <section>: map }) takes over the section's last bar, into
        // whatever comes next; not when the same section follows (fills mark changes), nor on the song's end, nor
        // where the section says fill: false.
        const fill = !last && nextName !== secName && sec.fill !== false && layer.fill ? fillFor(layer.fill, secName, sec) : null;
        const stepB = layer.step ?? 0.25, total = Math.round(secBeats / stepB), fillFrom = fill ? total - Math.round(bpb / stepB) : total;
        for (const [voiceName, p] of Object.entries(pat ?? {})) {
          const toks = steps(p);
          for (let s = 0; s < fillFrom; s++) {
            const tok = toks[s % toks.length];
            if (!VEL[tok]) continue;
            layer.events.push({ beat: secStart + s * stepB, voice: voiceName, vel: VEL[tok], open: tok === 'o' });
          }
        }
        for (const [voiceName, p] of Object.entries(fill ?? {})) {
          const toks = steps(p);
          for (let s = fillFrom; s < total; s++) {
            const tok = toks[(s - fillFrom) % toks.length];
            if (!VEL[tok]) continue;
            layer.events.push({ beat: secStart + s * stepB, voice: voiceName, vel: VEL[tok], open: tok === 'o' });
          }
        }
      }
    }

    // --- the melody: the chart
    if (sec.melody) {
      const toks = tokens(sec.melody), stepB = sec.step ?? 0.5, total = Math.round(secBeats / stepB);
      if (toks.length > total) warn(`section ${secName}: melody has ${toks.length} steps, room for ${total}`);
      let turn = null;
      for (let s = 0; s < Math.min(toks.length, total); s++) {
        // '^' before a note or a turn: it plays itself (it sounds as written, but is never in the chart, at any level)
        const self = toks[s].startsWith('^'), tok = self ? toks[s].slice(1) : toks[s], at = secStart + s * stepB;
        const tm = /^~([1-4])?([<>])$/.exec(tok);   // ~> / ~< a turn; ~2> names the knob (K2), else it's chosen below
        if (tm) {
          turn = { beat: at, end: at + stepB, kind: 'turn', dir: tm[2] === '>' ? 1 : -1, knob: tm[1] ? +tm[1] - 1 : null };
          if (self) turn.self = true;
          chart.push(turn);
          continue;
        }
        if (tok === '~') { if (turn) turn.end = at + stepB; else warn(`${secName}: "~" without a turn start`); continue; }
        turn = null;
        if (tok === '.' || tok === '-' || tok === '=') continue;
        // 'D5+F#5' a chord (keys pressed together); '=' after a note: hold it down that long ('-' only lets it ring)
        let len = 1, held = 0;
        while (s + len < toks.length && (toks[s + len] === '-' || toks[s + len] === '=')) { if (toks[s + len] === '=') held = len + 1; len++; }
        for (const part of tok.split('+')) {
          const accent = part.startsWith('*');
          const pitch = noteNum(accent ? part.slice(1) : part);
          if (pitch == null) { warn(`${secName}: bad melody token "${tok}"`); continue; }
          const n = { beat: at, pitch: pitch + tr, written: pitch, dur: len * stepB, kind: 'tap', accent, voice: sec.lead };   // (sec.lead: the tune's instrument here)
          if (held) n.end = at + held * stepB;         // a hold: the key stays down to here
          if (self) { delete n.end; auto.push(n); } else chart.push(n);
        }
      }
    }
    // the section's fx
    for (const [word, v] of Object.entries(sec.fx ?? {})) {
      if (!v) continue;
      if (!FX[word]) { warn(`${secName}: unknown fx "${word}"`); continue; }
      for (const f of FX[word](v, secBeats, bpb)) fx.push({ beat: secStart + Math.max(0, f.at), inst: f.inst, dur: f.dur, vel: f.vel });
    }
    beat += secBeats;
  });
  fx.sort((a, b) => a.beat - b.beat);

  // Note lists, in beats from the song's start: what a MIDI file becomes (the creator, later).
  //   layer { part: 'notes', notes: [{ beat, note, dur, vel }] }      a backing track, played as written
  //   def.chart { notes: [{ beat, pitch, dur, black }], turns: [{ beat, end, dir }] }   the chart, added to
  //   any section melodies
  for (const layer of layers) {
    if (layer.part !== 'notes') continue;
    for (const e of layer.notes ?? []) layer.events.push({ beat: e.beat, note: e.note, dur: e.dur ?? 0.5, vel: e.vel ?? 0.8 });
    layer.events.sort((a, b) => a.beat - b.beat);
  }
  for (const n of def.chart?.notes ?? []) chart.push({ beat: n.beat, pitch: n.pitch, dur: n.dur ?? 0.5, kind: 'tap', accent: !!n.black });
  for (const t of def.chart?.turns ?? []) chart.push({ beat: t.beat, end: t.end, kind: 'turn', dir: t.dir < 0 ? -1 : 1, knob: t.knob ?? null });
  chart.sort((a, b) => a.beat - b.beat);

  // Keys: each melody note lands on a real FM-1 key. White notes go by scale step (one white key a step, like
  // Penumbra's own white keys), the melody's range centred on the sixteen keys, so a phrase that climbs moves
  // right. A black note ('*') takes the black key nearest where its pitch would sit. Zones (the easier
  // levels) are the white keys in fours (assigned below).
  const step = scaleSteps(def.key ?? 'C major');
  const taps = chart.filter((n) => n.kind === 'tap');
  for (const n of taps) n.written ??= n.pitch;
  const steps0 = taps.filter((n) => !n.accent).map((n) => step(n.written));
  const lo = steps0.length ? Math.min(...steps0) : 0, hi = steps0.length ? Math.max(...steps0) : 0;
  if (hi - lo > 15) warn(`melody spans ${hi - lo + 1} scale steps; the FM-1 has 16 white keys (the ends are squeezed)`);
  const pad = Math.max(0, Math.floor((15 - (hi - lo)) / 2));
  const whiteAt = (p) => step(p) - lo + pad;
  for (const n of taps) {
    if (n.accent) {
      const w = whiteAt(n.written);
      let best = 0;
      BLACK_AFTER.forEach((a, k) => { if (Math.abs(a + 0.5 - w) < Math.abs(BLACK_AFTER[best] + 0.5 - w)) best = k; });
      Object.assign(n, { row: 'black', key: best, zone: -1, group: BLACK_GROUP[best] });
    } else {
      const key = Math.max(0, Math.min(15, whiteAt(n.written)));
      Object.assign(n, { row: 'white', key, zone: key >> 2 });
    }
  }
  // A turn's knob (Expert names it): the chart's own (~2>), else K1, K2, K3, K4 in turn through the song, so
  // every knob comes up. (Taking the group of the notes nearby was tried: melodies sit mid-keyboard, so it only
  // ever gave K2 and K3.) A named turn still takes its place in the rotation, so naming one moves no other.
  let nextKnob = 0;
  for (const n of chart) {
    if (n.kind !== 'turn') continue;
    const k = nextKnob++ % 4;
    if (n.knob == null) n.knob = k;
    Object.assign(n, { row: 'knob', key: -1, zone: -1 });
  }

  // Zones (Easy, Normal) balance the four groups: melodies sit mostly mid-keyboard, which would leave the outer
  // zones idle. Each pitch keeps one zone, low to high, cut where the notes split in four.
  const whites = taps.filter((n) => !n.accent), count = new Map();
  for (const n of whites) count.set(n.written, (count.get(n.written) ?? 0) + 1);
  const zoneOf = new Map();
  let before = 0;
  for (const p of [...count.keys()].sort((a, b) => a - b)) {
    zoneOf.set(p, Math.min(3, Math.floor(((before + count.get(p) / 2) * 4) / whites.length)));
    before += count.get(p);
  }
  for (const n of whites) n.zone = zoneOf.get(n.written);

  // First appearances (Guitar Hero's way of teaching): a mechanic comes alone, in a calm spot, before it is asked
  // for fast. The song's first black note (from Normal up) and, for Expert, the first turn of each knob should land
  // on the beat with room around them: a black note with no other key note within a beat either side (a chord
  // counts as busy); a knob's first turn in a calm stretch, no more than four key notes (one a beat) in the four
  // beats before it or after it (every turn already keeps a beat clear: the warning below).
  // A song can keep one on purpose: `deliberate: { black: 'why', K3: 'why' }` (David's call, song by song: the
  // Entertainer's black notes are all its off-beat pickup, say). The checker then notes it instead of warning.
  // Turns that play themselves ('^') don't count: the first one asked for is.
  if (level !== 'easy') {
    const ok = def.deliberate ?? {};
    const flag = (what, m) => (ok[what] ? console.info(`[${def.id}] deliberate: ${m} (${ok[what]})`) : warn(m));
    const where = (b) => { const bar = bars.find((x) => b >= x.startBeat && b < x.startBeat + x.beats) ?? bars[bars.length - 1];
      return `bar ${bar.index + 1} beat ${+(b - bar.startBeat + 1).toFixed(2)} (${bar.section})`; };
    const near = (from, to, not) => taps.some((n) => n !== not && (n.end ?? n.beat) > from + 1e-6 && n.beat < to - 1e-6);
    const onBeat = (b) => Math.abs(b - Math.round(b)) < 1e-6;
    const firstBlack = taps.find((n) => n.accent);
    if (firstBlack) {
      const b = firstBlack.beat, why = [];
      if (!onBeat(b)) why.push('off the beat');
      if (near(b - 1, b + 1, firstBlack)) why.push('other notes within a beat');
      if (why.length) flag('black', `first black note at ${where(b)} isn't alone in a calm spot: ${why.join(', ')}`);
    }
    for (let k = 0; k < 4; k++) {
      const t = chart.find((n) => n.kind === 'turn' && n.knob === k && !n.self);
      if (!t) continue;
      const why = [];
      if (!onBeat(t.beat)) why.push('off the beat');
      const busy = Math.max(taps.filter((n) => n.beat >= t.beat - 4 && n.beat < t.beat).length, taps.filter((n) => n.beat >= t.end && n.beat < t.end + 4).length);
      if (busy > 4) why.push(`${busy} key notes in the four beats beside it`);
      if (why.length) flag(`K${k + 1}`, `first K${k + 1} turn at ${where(t.beat)} isn't alone in a calm spot: ${why.join(', ')}`);
    }
  }

  // Easy has no black keys: a black note becomes a white-key press in the zone of the nearest white pitch (the
  // lower one on a tie), drawn as a white note there. It still sounds its own pitch.
  if (LEVELS[level]?.black === 'white') {
    const pitches = [...zoneOf.keys()];
    for (const n of taps) {
      if (!n.accent) continue;
      let p = pitches[0];
      for (const q of pitches) if (Math.abs(q - n.written) < Math.abs(p - n.written) || (Math.abs(q - n.written) === Math.abs(p - n.written) && q < p)) p = q;
      const key = Math.max(0, Math.min(15, Math.floor(whiteAt(n.written))));
      Object.assign(n, { row: 'white', key, zone: p == null ? key >> 2 : zoneOf.get(p), fromBlack: true });
      delete n.group;
    }
  }
  chart.sort((a, b) => a.beat - b.beat || a.key - b.key);

  // Swing (lo-fi, say): each off-beat sixteenth of the backing comes late, by `swing` of a sixteenth (0..0.6).
  // The song's, or a layer's own. The chart stays on the grid, so the judging does too.
  for (const layer of layers) {
    const sw = layer.swing ?? def.swing ?? 0;
    if (!sw) continue;
    for (const ev of layer.events) if (Math.round(ev.beat * 4) % 2 === 1 && Math.abs(ev.beat * 4 - Math.round(ev.beat * 4)) < 0.01) ev.beat += sw * 0.25;
  }

  // Turn notes need a free hand: leave a beat around them for the hand to get to a knob and back.
  for (const t of chart.filter((n) => n.kind === 'turn' && !n.self)) {
    if (chart.some((n) => n.kind === 'tap' && (n.end ?? n.beat) > t.beat - 0.99 && n.beat < t.end + 0.99))
      warn(`turn at beat ${t.beat} has a key note within a beat of it`);
  }

  // Chords on the zone levels: notes of a chord in the same zone (or two black notes) are one press, the top
  // one; on Easy a chord is just its top note. The others still sound, played for the player.
  let final = chart;
  if ((LEVELS[level]?.match ?? 'zones') === 'zones') {
    const top = new Map();
    for (const n of chart) {
      if (n.kind !== 'tap') continue;
      const k = easy ? `${n.beat}` : `${n.beat}|${n.row}|${n.row === 'white' ? n.zone : ''}`;
      if (!top.has(k) || n.pitch > top.get(k).pitch) top.set(k, n);
    }
    const keep = new Set(top.values());
    final = chart.filter((n) => n.kind !== 'tap' || keep.has(n) || (auto.push(n), false));
  }
  const chart2 = final;
  if (!tempo.length) tempo.push({ beat: 0, len: Math.max(4, beat), b0: def.bpm, b1: def.bpm });
  const tm = tempoMap(tempo);
  if (easy) {   // keep notes on the beat, a beat and at least 0.7 s apart (at the tempo there); the rest play by themselves
    final = [];
    let last = -99;
    for (const n of chart2) {
      const gap = Math.max(0.99, 0.7 / tm.spbAt(n.beat) - 0.01);
      if (n.kind === 'turn' || (Number.isInteger(n.beat) && n.beat - last >= gap)) { final.push(n); if (n.kind === 'tap') last = n.beat; }
      else auto.push(n);
    }
  }
  return {
    def, level, match: LEVELS[level]?.match ?? 'zones', black: LEVELS[level]?.black ?? 'bar', knobs: LEVELS[level]?.knobs ?? 'any',
    bpm: def.bpm, spb: 60 / def.bpm, ...tm, secs: tm.secAt(beat), bars, layers, fx, totalBeats: beat,
    chart: final.map((n, i) => ({ ...n, id: i, judged: null })),
    auto: auto.sort((a, b) => a.beat - b.beat),
  };
}
