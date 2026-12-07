// Compiles a song file (songs/*.js, see DESIGN.md "Song files") into a timeline:
// bars with their chords, every layer's events in beats, and the chart the player plays.

import { noteNum, parseChord, degree, tokens } from './theory.js';

export const LANES = 6;          // 0-3: white-key zones, 4: black keys, 5: knob turns
export const BLACK_LANE = 4, KNOB_LANE = 5;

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

/** Chord tones placed as near `center` as possible: smooth voice leading for free. */
function voice(chord, center) {
  return chord.tones.map((iv) => {
    const pc = (chord.root + iv) % 12;
    let n = center - 6 + ((pc - (center - 6)) % 12 + 12) % 12;
    return n;
  }).sort((a, b) => a - b);
}

export function compile(def, { easy = false } = {}) {
  const warn = (m) => console.warn(`[${def.id}] ${m}`);
  const bars = [];
  const layers = def.layers.map((l) => ({ ...l, events: [] }));
  const chart = [];
  const auto = [];   // melody notes played for the player (Easy mode thins the chart)
  let beat = 0;

  for (const secName of def.form) {
    const sec = def.sections[secName];
    if (!sec) throw new Error(`Song ${def.id}: no section "${secName}"`);
    const chordToks = tokens(sec.chords);
    let prev = null;
    const chords = chordToks.map((c) => (prev = c === '%' ? prev : parseChord(c)));
    const secStart = beat, nBars = chords.length, secBeats = nBars * 4;
    chords.forEach((chord, i) => bars.push({ index: bars.length, startBeat: secStart + i * 4, chord, section: secName }));

    // --- the layers
    for (const layer of layers) {
      if (sec.mute?.includes(layer.name)) continue;
      const pat = patternFor(layer, secName);
      if (layer.part === 'chords') {
        const rhythm = steps(pat ?? 'x');
        const stepB = layer.step ?? (rhythm.length === 1 ? 4 : 0.25);
        chords.forEach((chord, bi) => {
          const per = Math.max(1, Math.round(4 / stepB));
          for (let s = 0; s < per; s++) {
            const tok = rhythm[(bi * per + s) % rhythm.length];
            if (!VEL[tok]) continue;
            let len = 1;
            while (s + len < per && rhythm[(bi * per + s + len) % rhythm.length] === '-') len++;
            const at = secStart + bi * 4 + s * stepB;
            const notes = voice(chord, layer.center ?? 62);
            if (layer.root) notes.push(chord.root + 12 * (layer.root + 1));
            for (const n of notes) layer.events.push({ beat: at, note: n, dur: len * stepB * (layer.legato ?? 1), vel: VEL[tok] });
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
          const chord = chords[Math.floor((s * stepB) / 4)];
          const base = chord.root + 12 * ((layer.octave ?? 3) + 1);
          layer.events.push({ beat: at, note: base + degree(tok.replace(/^[!]/, ''), chord), dur: len * stepB * (layer.legato ?? 0.9), vel: tok.startsWith('!') ? 1 : 0.8 });
        }
      } else if (layer.part === 'drums') {
        for (const [voiceName, p] of Object.entries(pat ?? {})) {
          const toks = steps(p), stepB = layer.step ?? 0.25, total = Math.round(secBeats / stepB);
          for (let s = 0; s < total; s++) {
            const tok = toks[s % toks.length];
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
        const tok = toks[s], at = secStart + s * stepB;
        if (tok === '~>' || tok === '~<') {
          turn = { beat: at, end: at + stepB, lane: KNOB_LANE, kind: 'turn', dir: tok === '~>' ? 1 : -1 };
          chart.push(turn);
          continue;
        }
        if (tok === '~') { if (turn) turn.end = at + stepB; else warn(`${secName}: "~" without a turn start`); continue; }
        turn = null;
        if (tok === '.' || tok === '-') continue;
        const accent = tok.startsWith('*');
        const pitch = noteNum(accent ? tok.slice(1) : tok);
        if (pitch == null) { warn(`${secName}: bad melody token "${tok}"`); continue; }
        let len = 1;
        while (s + len < toks.length && toks[s + len] === '-') len++;
        chart.push({ beat: at, pitch, dur: len * stepB, kind: 'tap', accent });
      }
    }
    beat += secBeats;
  }

  // White-key lanes by pitch: low to high across the four zones, so a phrase that climbs moves right along the
  // keyboard. Each pitch keeps one lane; the cut points fall where the notes (not the pitches) split in four.
  const taps = chart.filter((n) => n.kind === 'tap' && !n.accent);
  const count = new Map();
  for (const n of taps) count.set(n.pitch, (count.get(n.pitch) ?? 0) + 1);
  const laneOf = new Map();
  let before = 0;
  for (const p of [...count.keys()].sort((a, b) => a - b)) {
    laneOf.set(p, Math.min(3, Math.floor(((before + count.get(p) / 2) * 4) / taps.length)));
    before += count.get(p);
  }
  for (const n of chart) if (n.kind === 'tap') n.lane = n.accent ? BLACK_LANE : laneOf.get(n.pitch);
  chart.sort((a, b) => a.beat - b.beat || a.lane - b.lane);

  // Turn notes need free hands: Penumbra's knobs bend VOX while a white key is held, so leave room.
  for (const t of chart.filter((n) => n.kind === 'turn')) {
    if (chart.some((n) => n.kind === 'tap' && n.beat > t.beat - 0.99 && n.beat < t.end + 0.99))
      warn(`turn at beat ${t.beat} has a key note within a beat of it`);
  }

  let final = chart;
  if (easy) {   // keep notes on the beat at least ~a beat apart; the rest play by themselves
    final = [];
    let last = -99;
    for (const n of chart) {
      if (n.kind === 'turn' || (Number.isInteger(n.beat) && n.beat - last >= 0.99)) { final.push(n); if (n.kind === 'tap') last = n.beat; }
      else auto.push(n);
    }
  }

  return {
    def, bpm: def.bpm, spb: 60 / def.bpm, bars, layers, totalBeats: beat,
    chart: final.map((n, i) => ({ ...n, id: i, judged: null })),
    auto,
  };
}
