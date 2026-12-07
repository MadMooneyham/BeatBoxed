// Every song the game can play, from wherever it comes: the built-in tracks (songs/), and levels players make
// or are given (the creator, later), kept in this browser as JSON.
//
// A level is pure data: JSON.parse, never a script, so loading someone's level can't run their code. validate()
// checks one before it is kept, and compile() has the last word.

import builtin from '../songs/index.js';
import { compile, FORMAT } from './song.js';
import { INST } from './audio.js';
import { SCENES } from './scenes.js';

const STORE = 'beatboxed.levels';
const PARTS = ['chords', 'line', 'drums', 'notes'];

export function userLevels() {
  try { return JSON.parse(localStorage.getItem(STORE) || '[]'); } catch { return []; }
}

/** All songs, built-in first; each marked with where it came from. */
export function allSongs() {
  return [...builtin.map((d) => ({ ...d, origin: 'builtin' })), ...userLevels().map((d) => ({ ...d, origin: 'user' }))];
}

/** What's wrong with a song definition, as a list of plain sentences (empty: nothing). */
export function validate(def) {
  const bad = [];
  if (!def || typeof def !== 'object') return ['It is not a level.'];
  if ((def.format ?? 1) > FORMAT) bad.push(`It was made by a newer BeatBoxed (format ${def.format}).`);
  if (typeof def.id !== 'string' || !/^[a-z0-9-]{1,60}$/.test(def.id)) bad.push('Its id must be short, lower-case letters, digits and dashes.');
  if (typeof def.title !== 'string' || !def.title.trim()) bad.push('It needs a title.');
  if (!(def.bpm >= 40 && def.bpm <= 240)) bad.push('Its tempo must be between 40 and 240 BPM.');
  if (!Array.isArray(def.layers) || !def.layers.length) bad.push('It needs at least one layer.');
  else {
    if (!def.layers.some((l) => l.core)) bad.push('At least one layer must be core (the music never goes silent).');
    for (const l of def.layers) {
      if (!PARTS.includes(l.part)) bad.push(`Layer "${l.name}": unknown part "${l.part}".`);
      if (l.inst && !INST[l.inst]) bad.push(`Layer "${l.name}": unknown instrument "${l.inst}".`);
      for (const v of Object.values(l.kit ?? {})) if (v.inst && !INST[v.inst]) bad.push(`Layer "${l.name}": unknown drum "${v.inst}".`);
    }
  }
  if (def.lead && !INST[def.lead.inst]) bad.push(`Unknown lead instrument "${def.lead.inst}".`);
  if (def.theme?.scene && !SCENES[def.theme.scene]) bad.push(`Unknown scene "${def.theme.scene}".`);
  if (!bad.length) {
    try {
      const s = compile(def);
      if (!s.chart.length) bad.push('Its chart has no notes to play.');
      if (s.totalBeats * s.spb > 15 * 60) bad.push('It is longer than 15 minutes.');
    } catch (err) { bad.push(String(err.message || err)); }
  }
  return bad;
}

/** Keep a level (from a JSON file's text). Returns the problems, or [] when it was added. */
export function importLevel(text) {
  let def;
  try { def = JSON.parse(text); } catch { return ['That file is not a BeatBoxed level (not JSON).']; }
  const bad = validate(def);
  if (bad.length) return bad;
  if (builtin.some((b) => b.id === def.id)) return [`A built-in track is already called "${def.id}".`];
  const levels = userLevels().filter((l) => l.id !== def.id);
  levels.push({ ...def, format: def.format ?? FORMAT });
  localStorage.setItem(STORE, JSON.stringify(levels));
  return [];
}

export function removeLevel(id) {
  localStorage.setItem(STORE, JSON.stringify(userLevels().filter((l) => l.id !== id)));
}

/** A song as a level file's text (to share, or to start a new level from). */
export function exportLevel(def) {
  const { origin, ...data } = def;
  return JSON.stringify({ format: FORMAT, ...data }, null, 1);
}
