// Canon in D: a classic, as progressive house. Pachelbel's ground and his violin lines exactly as he wrote them
// (Canon and Gigue in D, c. 1680-1706, public domain), D major, 124 BPM; his quarter note is our half note.
// A canon builds by itself: each line the player plays goes on in the backing while the next comes in over it,
// so the track grows the way the piece does:
//   the ground on a piano; the first violin line (half notes) on strings; the second line, the first now sounding
//   in the strings behind it; the quarter-note line, both before it behind; a build; the drop, the famous running
//   eighths on a supersaw over the whole canon; a second drop where a bell runs the eighths and the player takes
//   the quarter-note line; a piano breakdown; the last drop a step up, every line at once.
// Format: see DESIGN.md "Song files".

const PIANO = { inst: 'piano', opts: { gain: 0.85, r: 0.4 }, with: [{ inst: 'pad', gain: 0.25, opts: { cutoff: 2000, a: 0.05, r: 0.8 } }] };
const VIOLIN = { inst: 'strings', opts: { a: 0.02, r: 0.5, cutoff: 5200, vibrato: 12 },
  with: [{ inst: 'piano', gain: 0.45, opts: { gain: 0.8 } }, { inst: 'flute', octave: 1, gain: 0.18, opts: {} }] };
const PLUCK = { inst: 'pluck', opts: { cutoff: 3000, decay: 0.3 },
  with: [{ inst: 'keys', gain: 0.5, opts: {} }, { inst: 'strings', gain: 0.25, opts: { a: 0.05, r: 0.4, cutoff: 4000 } }] };
const SAW = { inst: 'supersaw', opts: { cutoff: 4000, detune: 18 },
  with: [{ inst: 'pluck', gain: 0.45, opts: { cutoff: 3000, decay: 0.2 } }, { inst: 'piano', gain: 0.35, opts: { gain: 0.8 } }, { inst: 'bell', octave: 1, gain: 0.18, opts: { decay: 1, index: 1, ratio: 2 } }] };

// Pachelbel's lines, four bars (the ground's eight chords) each; step 0.5, so a half note is four steps
const GROUND = 'D5 - - - A4 - - - | B4 - - - F#4 - - - | G4 - - - D4 - - - | G4 - - - A4 - - - | ';
const LINE1 = 'F#5 - - - E5 - - - | D5 - - - C#5 - - - | B4 - - - A4 - - - | B4 - - - C#5 - - - | ';
const LINE2 = 'D5 - - - C#5 - - - | B4 - - - A4 - - - | G4 - - - F#4 - - - | G4 - - - E4 - - - | ';
const LINE3 = 'D5 - F#5 - A5 - G5 - | F#5 - D5 - F#5 - E5 - | D5 - B4 - D5 - A5 - | G5 - B5 - A5 - G5 - | ';
const LINE4 = 'D5 C#5 D5 D4 C#4 A3 E4 F#4 | D4 D5 C#5 B4 C#5 F#5 A5 B5 | G5 F#5 E5 G5 F#5 E5 D5 C#5 | B4 A4 G4 F#4 E4 G4 F#4 E4 | ';
const held = (line) => line.replace(/ -/g, ' =');   // (the half notes held down)
const BOTH = 'F#5+D5 = = = E5+C#5 = = = | D5+B4 = = = C#5+A4 = = = | B4+G4 = = = A4+F#4 = = = | B4+G4 = = = C#5+E4 = = = | ';   // the two violins at once
const riff = (line) => line.replace(/\|/g, ' ');     // (the same lines in the backing: riffs take no bar marks)
const CYCLE = 'D,A Bm,F#m G,D G,A';

export default {
  format: 1,
  id: 'canon-in-d',
  title: 'Canon in D',
  after: 'Johann Pachelbel, Canon in D (c. 1680-1706)',
  genre: 'Progressive house',
  vibe: 'A canon that builds and builds, line over line',
  bpm: 124,
  key: 'D major',
  theme: { scene: 'aurora', hues: [180, 40], corona: 45 },
  duck: 0.4,
  delay: { beats: 0.75, feedback: 0.4 },
  lead: { ...SAW, bus: { reverb: 0.35, delay: 0.25 } },

  layers: [
    // core: a soft pad and Pachelbel's ground, a cello on each half note
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 64, legato: 1.05,
      opts: { cutoff: 2000, a: 0.4, r: 1.2, detune: 12 }, bus: { gain: 0.5, reverb: 0.6 } },
    { name: 'cello', core: true, part: 'line', inst: 'strings', octave: 2, step: 2, pattern: '1', legato: 0.95,
      opts: { a: 0.05, r: 0.4, cutoff: 1800, vibrato: 6 }, bus: { gain: 0.75, reverb: 0.4 } },
    { name: 'kick', enter: 0.15, skip: ['intro', 'v1', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, v2: { kick: 'x.......x.......' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 140, end: 45, decay: 0.4, click: 0.3 } } }, bus: { gain: 1, reverb: 0.05 } },
    { name: 'bass', enter: 0.25, only: ['v3', 'drop', 'drop2'], part: 'line', inst: 'bass', octave: 2,
      pattern: { default: '. . 1 . . . 1 . . . 1 . . . 1 .', v3: '1 . . . . . . . 1 . . . . . . .' },
      opts: { cutoff: 800, q: 4, blip: 2, sustain: 0.5 }, legato: 0.6, bus: { gain: 0.85, reverb: 0.05 } },
    { name: 'drums', enter: 0.32, skip: ['intro', 'v1', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', clap: '....x.......x...', closed: 'x.xxx.xxx.xxx.xx' },
                 v2: { shaker: '..x...x...x...x.' },
                 v3: { closed: 'x.x.x.x.x.x.x.x.', clap: '....x.......x...', shaker: '..x...x...x...x.' },
                 build: { snare: 'x...x...x...x...', closed: 'x.x.x.x.x.x.x.x.' },
                 drop2: { open: '..o...o...o...o.', clap: '....x.......x...', ride: 'x.x.x.x.x.x.x.x.', rim: '...x..x....x..x.' } },
      fill: { snare: 'x.x.x.x.xxxxXXXX', open: '..o...o.........' },
      kit: { open: { inst: 'hat', gain: 0.65 }, closed: { inst: 'hat', gain: 0.32 }, clap: { inst: 'clap', gain: 0.7 },
             shaker: { inst: 'shaker', gain: 0.45 }, ride: { inst: 'ride', gain: 0.25 }, rim: { inst: 'rim', gain: 0.3 },
             snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.12, freq: 2000 } } },
      bus: { gain: 0.9, reverb: 0.25 } },
    // the canon: the lines the player has played go on behind
    { name: 'canon1', core: true, only: ['v2', 'v3', 'drop', 'breakdown'], part: 'riff', inst: 'strings', step: 0.5, legato: 1,
      pattern: riff(LINE1), opts: { a: 0.2, r: 0.8, cutoff: 4200, vibrato: 10 }, bus: { gain: 0.5, reverb: 0.6, pan: -0.2 } },
    { name: 'canon2', enter: 0.2, only: ['v3', 'drop', 'drop2'], part: 'riff', inst: 'choir', step: 0.5, legato: 1,
      pattern: riff(LINE2), opts: { vowel: 'oo', a: 0.2, r: 0.8 }, bus: { gain: 0.6, reverb: 0.7, pan: 0.2 } },
    { name: 'canon3', enter: 0.45, only: ['drop'], part: 'riff', inst: 'pluck', step: 0.5,
      pattern: riff(LINE3), opts: { cutoff: 2200, decay: 0.25 }, bus: { gain: 0.4, reverb: 0.4, delay: 0.35, pan: 0.3 } },
    { name: 'canon4', core: true, only: ['drop2'], part: 'riff', inst: 'bell', step: 0.5,
      pattern: riff(LINE4), opts: { decay: 0.6, index: 1.2, ratio: 2 }, bus: { gain: 0.45, reverb: 0.5, delay: 0.25, pan: -0.25 } },
    // the last drop: every line at once
    { name: 'all1', core: true, only: ['final'], part: 'riff', inst: 'strings', step: 0.5, legato: 1,
      pattern: riff(LINE1), opts: { a: 0.2, r: 0.8, cutoff: 4200, vibrato: 10 }, bus: { gain: 0.45, reverb: 0.6, pan: -0.2 } },
    { name: 'all2', enter: 0.2, only: ['final'], part: 'riff', inst: 'brass', step: 0.5, legato: 0.95,
      pattern: riff(LINE2), opts: { cutoff: 2600, a: 0.05, r: 0.3 }, bus: { gain: 0.4, reverb: 0.5, pan: 0.2 } },
    { name: 'all3', enter: 0.45, only: ['final'], part: 'riff', inst: 'bell', step: 0.5,
      pattern: riff(LINE3), opts: { decay: 0.8, index: 1, ratio: 2 }, bus: { gain: 0.35, reverb: 0.5, delay: 0.3, pan: 0.3 } },
    { name: 'stabs', enter: 0.5, only: ['drop', 'drop2'], part: 'chords', inst: 'supersaw', center: 69, legato: 0.35,
      pattern: { default: '..x...x...x...x.', drop2: 'x..x..x...x..x..' }, opts: { cutoff: 3200, a: 0.004, r: 0.08 },
      bus: { gain: 0.36, reverb: 0.4, pan: 0.15 } },
    { name: 'arp', enter: 0.6, skip: ['intro', 'v1', 'breakdown', 'outro'], part: 'line', inst: 'pluck', octave: 5,
      pattern: '1 5 8 5 1 5 8 5 1 5 8 10 8 5 3 5', opts: { cutoff: 2000, decay: 0.1 }, bus: { gain: 0.3, reverb: 0.35, delay: 0.45, pan: -0.3 } },
    { name: 'sparkle', enter: 0.86, skip: ['intro', 'v1'], part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '8 . . 12 . . 10 .',
      opts: { decay: 1.2, index: 1.2, ratio: 2 }, bus: { gain: 0.3, reverb: 0.7, delay: 0.5 } },
  ],

  sections: {
    intro: { chords: CYCLE, lead: PIANO, melody: GROUND },                          // the ground, alone
    v1: { chords: `${CYCLE} ${CYCLE}`, lead: VIOLIN, melody: held(LINE1) + held(LINE1) },       // the first violin
    v2: { chords: `${CYCLE} ${CYCLE}`, lead: VIOLIN, melody: held(LINE2) + held(LINE2) },       // the second, the first behind
    v3: { chords: `${CYCLE} ${CYCLE}`, lead: PLUCK, melody: LINE3 + LINE3 },        // quarters, the beat comes in
    build: {
      chords: CYCLE, lead: PLUCK, fx: { riser: 4 },
      melody: 'F#5 - F#5 - E5 - E5 - | D5 - D5 - C#5 - C#5 - | B4 . B4 . A4 . A4 . | B4 . B4 . C#5 . C#5 . | ',
    },
    drop: { chords: `${CYCLE} ${CYCLE}`, lead: SAW, melody: LINE4 + LINE4, fx: { crash: true, impact: true } },
    drop2: { chords: `${CYCLE} ${CYCLE}`, lead: PLUCK, melody: LINE3 + LINE3, fx: { crash: true } },   // a bell runs the eighths
    breakdown: {
      chords: `${CYCLE} ${CYCLE}`, lead: PIANO, fx: { down: true },
      melody: `F#5 - - - - - - - | ~> ~ ~ ~ ~ ~ . . | B4 - - - - - - - | ~< ~ ~ ~ ~ ~ . . | ` + BOTH,
    },
    build2: { extends: 'build' },
    final: { extends: 'drop', transpose: 2 },                                        // a step up, every line at once
    outro: { chords: CYCLE, lead: PIANO, transpose: 2, melody: 'D5 - - - A4 - - - | B4 - - - F#4 - - - | G4 - - - D4 - - - | ~> ~ ~ ~ . . . . | ' },
  },
  form: ['intro', 'v1', 'v2', 'v3', 'build', 'drop', 'drop2', 'breakdown', 'build2', 'final', 'outro'],
};
