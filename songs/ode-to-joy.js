// Ode to Joy: a classic, for beginners. Beethoven's tune (the Ninth Symphony's finale, 1824, public domain),
// arranged for BeatBoxed: piano and strings, a harp, glockenspiel, a choir, and brass for the last time
// through, a step higher. C major, 84 BPM; almost all of it moves by step, so it's kind to new hands.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'ode-to-joy',
  title: 'Ode to Joy',
  after: 'Ludwig van Beethoven, Symphony No. 9 (1824)',
  genre: 'Classical',
  vibe: 'The tune everyone knows, to learn the keys by',
  bpm: 84,
  key: 'C major',
  theme: { scene: 'aurora', hues: [50, 210], corona: 48 },
  delay: { beats: 1, feedback: 0.3 },
  lead: { inst: 'flute', opts: { a: 0.03, r: 0.6 }, bus: { reverb: 0.5, delay: 0.2 } },

  layers: [
    { name: 'piano', core: true, part: 'chords', inst: 'piano', center: 60, pattern: 'x...x...x...x...', legato: 0.95,
      opts: { gain: 0.55 }, bus: { gain: 0.8, reverb: 0.4 } },
    { name: 'strings', core: true, part: 'chords', inst: 'strings', center: 55, legato: 1.05,
      opts: { a: 0.8, r: 1.6, cutoff: 2400, vibrato: 6 }, bus: { gain: 0.65, reverb: 0.6, chorus: 0.15 } },
    { name: 'cellos', enter: 0.15, part: 'line', inst: 'strings', octave: 2, step: 1, pattern: '1 - 5, -', legato: 1,
      opts: { a: 0.15, r: 0.8, cutoff: 1400, vibrato: 7 }, bus: { gain: 0.75, reverb: 0.4 } },
    { name: 'drums', enter: 0.32, part: 'drums', pattern: { kick: 'x.......x.......', shaker: '..x...x...x...x.' },
      fill: { kick: 'x.......x.......', timp: '........x.x.xxxx', shaker: '..x...x.........' },
      kit: { kick: { inst: 'kick', gain: 0.5, opts: { start: 95, end: 45, decay: 0.5, click: 0.05 } },
             shaker: { inst: 'shaker', gain: 0.6 }, timp: { inst: 'tom', gain: 0.45, opts: { pitch: 85, decay: 0.7 } } },
      bus: { gain: 0.85, reverb: 0.35 } },
    { name: 'harp', enter: 0.5, part: 'line', inst: 'guitar', octave: 4, pattern: '1 5 8 10 12 10 8 5 1 5 8 10 12 10 8 5',
      opts: { bright: 0.45, decay: 1.4, gain: 0.35 }, bus: { gain: 0.55, reverb: 0.55, pan: -0.3 } },
    { name: 'glockenspiel', enter: 0.7, part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '1 . . . 5 . . . 8 . . . 5 . 3 .',
      opts: { decay: 1.6, index: 0.7, ratio: 3.5 }, bus: { gain: 0.35, reverb: 0.6, delay: 0.35, pan: 0.3 } },
    { name: 'brass', enter: 0.7, only: ['final', 'finalb'], part: 'chords', inst: 'brass', center: 62, pattern: 'x.......x.......',
      legato: 0.95, opts: { cutoff: 2400, a: 0.05, r: 0.3 }, bus: { gain: 0.5, reverb: 0.5 } },
    { name: 'choir', enter: 0.86, part: 'chords', inst: 'choir', center: 67, legato: 1.05,
      opts: { vowel: 'ah', a: 0.6, r: 1.2 }, bus: { gain: 0.5, reverb: 0.8 } },
  ],

  sections: {
    intro: {
      chords: 'C G C G', mute: ['drums'],
      melody: 'C5 - - - - - . . | ~> ~ ~ ~ . . . . | E5 - - - - - . . | ~< ~ ~ ~ . . . .',
    },
    theme: {   // the tune, twice: the second time it comes home
      chords: 'C G C G C G C C',
      melody: `E5 - E5 - F5 - G5 - | G5 - F5 - E5 - D5 - | C5 - C5 - D5 - E5 - | E5 - - D5 D5 - - -
               E5 - E5 - F5 - G5 - | G5 - F5 - E5 - D5 - | C5 - C5 - D5 - E5 - | D5 - - C5 C5 - - -`,
    },
    bridge: {  // the middle of the tune, then home again
      chords: 'G C G G C G C C',
      melody: `D5 - D5 - E5 - C5 - | D5 - E5 F5 E5 - C5 - | D5 - E5 F5 E5 - D5 - | C5 - D5 - G4 - - -
               E5 - E5 - F5 - G5 - | G5 - F5 - E5 - D5 - | C5 - C5 - D5 - E5 - | D5 - - C5 C5 - - -`,
    },
    theme2: {  // the tune again, with a few notes in between
      extends: 'theme',
      melody: `E5 - E5 F5 G5 - G5 - | G5 F5 E5 - D5 - - - | C5 - C5 D5 E5 - E5 - | E5 - - D5 D5 - - -
               E5 - E5 F5 G5 - G5 - | G5 F5 E5 - D5 - - - | C5 - C5 D5 E5 - D5 - | C5 - - - - - . .`,
    },
    drift: {
      chords: 'F % C %', mute: ['drums'], fx: { down: true },
      melody: 'F5 - - - . . . . | ~> ~ ~ ~ ~ ~ . . | E5 - - - . . . . | ~< ~ ~ ~ ~ ~ . .',
    },
    rise: {
      chords: 'F F G G', fx: { riser: 4 },
      melody: 'A4 - C5 - F5 - - - | A4 - C5 - F5 - - - | B4 - D5 - G5 - - - | B4 - D5 - G5 - - -',
    },
    final: { extends: 'theme', transpose: 2, fx: { crash: true } },
    finalb: { extends: 'bridge', transpose: 2 },
    outro: {
      chords: 'F G C C', mute: ['harp'], transpose: 2,
      melody: 'E5 - - - D5 - - - | C5 - - - - - - - | . . . . . . . . | ~> ~ ~ ~ . . . .',
    },
  },
  form: ['intro', 'theme', 'bridge', 'theme2', 'drift', 'rise', 'final', 'finalb', 'outro'],
};
