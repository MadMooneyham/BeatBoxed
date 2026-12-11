// Note names, chords and the token grammar shared by songs and charts.

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "C#4", "Bb3", "A5" -> MIDI note number (C4 = 60). Returns null for anything else. */
export function noteNum(name) {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
  if (!m) return null;
  let pc = PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 12 * (parseInt(m[3], 10) + 1) + pc;
}

export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// Chord qualities: intervals above the root, in the order 1, 3, 5, 7 (sus chords put 2 or 4 in the "3" slot).
const QUAL = {
  '': [0, 4, 7], m: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8],
  '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m7b5: [0, 3, 6, 10],
  sus2: [0, 2, 7], sus4: [0, 5, 7], '7sus4': [0, 5, 7, 10],
  add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14],
  '6': [0, 4, 7, 9], m6: [0, 3, 7, 9],
};

/** "F#m7", "Gmaj7/A", "Dsus2" -> { root: pitch class, tones: [intervals], bass: pitch class } */
export function parseChord(sym) {
  const [main, slash] = sym.split('/');
  const m = /^([A-G])(#|b)?(.*)$/.exec(main);
  if (!m || !(m[3] in QUAL)) throw new Error(`Unknown chord "${sym}"`);
  const root = (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
  let bass = root;
  if (slash) {
    const b = /^([A-G])(#|b)?$/.exec(slash);
    if (!b) throw new Error(`Unknown bass note in "${sym}"`);
    bass = (PC[b[1]] + (b[2] === '#' ? 1 : b[2] === 'b' ? -1 : 0) + 12) % 12;
  }
  return { sym, root, tones: QUAL[m[3]], bass };
}

/**
 * A chord-relative degree token -> semitones above the chord root.
 *   1 3 5 7  the chord's own tones (7: its seventh, or a minor 7th if it has none)
 *   8 10 12  the same an octave up; 9: the ninth (root + 14)
 *   b  the slash bass (or the root)        suffix ' up an octave, , down an octave
 */
export function degree(tok, chord) {
  let oct = 0;
  while (tok.endsWith("'")) { oct += 12; tok = tok.slice(0, -1); }
  while (tok.endsWith(',')) { oct -= 12; tok = tok.slice(0, -1); }
  const t = chord.tones;
  let s;
  switch (tok) {
    case '1': s = 0; break;
    case '3': s = t[1]; break;
    case '5': s = t[2]; break;
    case '7': s = t[3] !== undefined && t[3] < 12 ? t[3] : 10; break;
    case '8': s = 12; break;
    case '9': s = 14; break;
    case '10': s = t[1] + 12; break;
    case '12': s = t[2] + 12; break;
    case 'b': s = ((chord.bass - chord.root + 12) % 12) - 12; break;
    default: throw new Error(`Unknown degree "${tok}"`);
  }
  return s + oct;
}

const MODES = {
  major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], phrygian: [0, 1, 3, 5, 7, 8, 10],
  harmonic: [0, 2, 3, 5, 7, 8, 11],
};

/** "A minor" -> a function from a MIDI note to its scale step (C4 major: C4 = 35, D4 = 36 ...).
 *  A note outside the scale counts as the scale tone below it. */
export function scaleSteps(key) {
  const [tonic, mode = 'major'] = key.split(/\s+/);
  const root = noteNum(`${tonic}4`) % 12, iv = MODES[mode];
  if (!iv) throw new Error(`Unknown mode in key "${key}"`);
  return (m) => {
    const rel = m - root, oct = Math.floor(rel / 12), pc = ((rel % 12) + 12) % 12;
    let i = iv.length - 1;
    while (iv[i] > pc) i--;
    return oct * 7 + i;
  };
}

/** Split a pattern/melody string into tokens; "|" bar marks are allowed for readability and ignored. */
export const tokens = (s) => s.trim().split(/\s+/).filter((t) => t && t !== '|');
