// Ode to Joy: a classic, as metal. Beethoven's tune (the Ninth Symphony's finale, 1824, public domain), turned
// to D minor and played at 168 BPM: double-tracked palm-muted guitars, double kick, an orchestra and a choir behind.
// The tune twice as it is, then shredded into sixteenths, a half-time breakdown, and the whole thing again a half
// step up. Nasty on purpose. The leading note (C#) is a black key.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'ode-to-joy',
  title: 'Ode to Joy',
  after: 'Ludwig van Beethoven, Symphony No. 9 (1824)',
  genre: 'Metal',
  vibe: 'Beethoven with the gain all the way up',
  bpm: 168,
  key: 'D minor',
  theme: { scene: 'tunnel', hues: [0, 25], corona: 8 },
  delay: { beats: 0.75, feedback: 0.25 },
  lead: { inst: 'guitar', opts: { bright: 0.95, decay: 1.2, drive: 3, gain: 0.7, strum: 0 }, bus: { reverb: 0.25, delay: 0.15 } },

  layers: [
    // core: the rhythm guitars, double-tracked (one each side), chugging the roots
    { name: 'guitar L', core: true, part: 'line', inst: 'guitar', octave: 2, pattern: '1 1 1 . 1 1 1 . 1 1 1 . 1 . 5 .',
      opts: { mute: true, drive: 4, bright: 0.85, gain: 0.7, strum: 0.004 }, bus: { gain: 0.8, reverb: 0.1, pan: -0.55 } },
    { name: 'guitar R', core: true, part: 'line', inst: 'guitar', octave: 2, pattern: '1 1 1 . 1 1 1 . 1 1 1 . 1 . 5 .',
      opts: { mute: true, drive: 4, bright: 0.75, gain: 0.7, strum: 0.006 }, bus: { gain: 0.8, reverb: 0.1, pan: 0.55 } },
    { name: 'drums', enter: 0.15, part: 'drums',
      pattern: {
        default: { kick: 'x.x.x.x.x.x.x.x.', snare: '....x.......x...', ride: 'x.x.x.x.x.x.x.x.' },
        theme2: { kick: 'xxxxxxxxxxxxxxxx', snare: '....x.......x...', ride: 'x...x...x...x...' },
        breakdown: { kick: 'x..x..x...x..x..', snare: '........x.......', crash: 'x...............' },
        build: { kick: 'x.x.x.x.x.x.x.x.', snare: 'x.x.x.x.x.x.x.x.' },
      },
      fill: { kick: 'x.x.x.x.........', snare: 'x.x.............', tomH: '....xx..........', tomM: '......xx.xx.....', tomL: '...........xxxxx' },
      kit: { kick: { inst: 'kick', gain: 0.9, opts: { start: 160, end: 50, decay: 0.18, click: 0.45 } },
             snare: { inst: 'snare', gain: 0.85, opts: { decay: 0.18, freq: 1900 } }, ride: { inst: 'ride', gain: 0.35 },
             crash: { inst: 'crash', gain: 0.6 },
             tomH: { inst: 'tom', gain: 0.7, opts: { pitch: 200 } }, tomM: { inst: 'tom', gain: 0.7, opts: { pitch: 140 } },
             tomL: { inst: 'tom', gain: 0.75, opts: { pitch: 90 } } },
      bus: { gain: 0.95, reverb: 0.2 } },
    { name: 'bass', enter: 0.32, part: 'line', inst: 'bass', octave: 1, step: 0.5, pattern: '1 1 1 1 1 1 5, 1',
      opts: { cutoff: 900, q: 1, blip: 2, sustain: 0.7 }, bus: { gain: 0.9, reverb: 0.05 } },
    { name: 'strings', enter: 0.5, part: 'chords', inst: 'strings', center: 64, legato: 1.02,
      opts: { a: 0.25, r: 0.8, cutoff: 3600, vibrato: 8 }, bus: { gain: 0.55, reverb: 0.55, chorus: 0.15 } },
    { name: 'organ', enter: 0.6, part: 'chords', inst: 'organ', center: 55, legato: 1,
      opts: { bars: [8, 8, 6, 4, 0, 2], rotor: 'fast' }, bus: { gain: 0.35, reverb: 0.35, pan: -0.25 } },
    { name: 'choir', enter: 0.7, part: 'chords', inst: 'choir', center: 67, legato: 1.05,
      opts: { vowel: 'ah', a: 0.3, r: 0.9 }, bus: { gain: 0.6, reverb: 0.7 } },
    { name: 'brass', enter: 0.86, part: 'chords', inst: 'brass', center: 62, pattern: 'x.......x.......', legato: 0.9,
      opts: { cutoff: 3000, a: 0.03, r: 0.2 }, bus: { gain: 0.5, reverb: 0.45, pan: 0.25 } },
  ],

  // step: 0.25 (sixteenths): the tune's quarter notes are eighths here, so each bar carries two of Beethoven's
  sections: {
    intro: {
      chords: 'Dm A Dm A', mute: ['drums', 'bass'], step: 0.25,
      melody: `D5 - - - . . . . ~> ~ ~ ~ . . . . | A4 - - - . . . . ~< ~ ~ ~ . . . . |
               D5 - - - . . . . ~> ~ ~ ~ . . . . | *C#5 - - - . . . . ~< ~ ~ ~ . . . .`,
    },
    theme: {   // the tune, in minor: twice, the middle, home again
      chords: 'Dm A Dm Dm Bb A Dm Dm', step: 0.25,
      melody: `F5 - F5 - G5 - A5 - A5 - G5 - F5 - E5 - | D5 - D5 - E5 - F5 - F5 - - E5 E5 - - - |
               F5 - F5 - G5 - A5 - A5 - G5 - F5 - E5 - | D5 - D5 - E5 - F5 - E5 - - D5 D5 - - - |
               E5 - E5 - F5 - D5 - E5 - F5 G5 F5 - D5 - | E5 - F5 G5 F5 - E5 - D5 - E5 - A4 - - - |
               F5 - F5 - G5 - A5 - A5 - G5 - F5 - E5 - | D5 - D5 - E5 - F5 - E5 - - D5 D5 - - -`,
    },
    theme2: {  // shredded: every note turned into a run
      extends: 'theme',
      melody: `F5 E5 F5 G5 A5 G5 A5 Bb5 A5 G5 F5 G5 F5 E5 D5 E5 | D5 E5 D5 E5 F5 E5 F5 G5 F5 - - E5 E5 - *C#5 - |
               F5 E5 F5 G5 A5 G5 A5 Bb5 A5 G5 F5 G5 F5 E5 D5 E5 | D5 E5 D5 E5 F5 E5 F5 G5 E5 - - D5 D5 - - - |
               E5 F5 E5 F5 F5 G5 D5 E5 E5 F5 F5 G5 F5 E5 D5 E5 | E5 F5 F5 G5 F5 E5 E5 D5 D5 E5 E5 F5 A4 - *C#5 - |
               F5 E5 F5 G5 A5 G5 A5 Bb5 A5 G5 F5 G5 F5 E5 D5 E5 | D5 E5 D5 E5 F5 E5 F5 G5 E5 - - D5 D5 - - -`,
    },
    build: {
      chords: 'Gm Gm A A', step: 0.25, fx: { riser: 4 },
      melody: `A4 - A4 - A4 - A4 - Bb4 - Bb4 - Bb4 - Bb4 - | C5 - C5 - C5 - C5 - D5 - D5 - D5 - D5 - |
               E5 - E5 - E5 - E5 - F5 - F5 - F5 - F5 - | G5 - G5 - A5 - A5 - Bb5 - Bb5 - A5 - - -`,
    },
    breakdown: {   // half time: heavy, slow, the knobs
      chords: 'Bb % A %', step: 0.25, mute: ['organ'], fx: { down: true },
      melody: `D5 - - - - - - - . . . . . . . . | ~> ~ ~ ~ ~ ~ ~ ~ . . . . . . . . |
               A4 - - - - - - - . . . . . . . . | ~< ~ ~ ~ ~ ~ ~ ~ . . . . . . . .`,
    },
    final: { extends: 'theme2', transpose: 1, fx: { crash: true, impact: true } },   // a half step up: nastier
    final2: { extends: 'theme', transpose: 1, fx: { crash: true } },
    outro: {
      chords: 'Dm A Dm Dm', step: 0.25, transpose: 1, fx: { crash: true },
      melody: `A5 - - - G5 - - - F5 - - - E5 - - - | D5 - - - - - - - . . . . . . . . |
               *C#5 - - - - - - - . . . . . . . . | D5 - - - . . ~> ~ ~ ~ . . . . . .`,
    },
  },
  form: ['intro', 'theme', 'theme', 'build', 'theme2', 'breakdown', 'build', 'final', 'final2', 'outro'],
};
