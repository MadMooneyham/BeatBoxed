// First Light Steps: the gentlest track, to learn the game by. A slow sunrise, C major, 76 BPM.
// Piano and soft strings; a nylon guitar and a choir come in as it fills. Quarter notes, all on the beat.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'first-light-steps',
  title: 'First Light Steps',
  genre: 'Beginner',
  vibe: 'A slow sunrise to learn the keys by',
  drums: 'studio',               // (a real drum kit, recorded: samples/kit-studio)
  bpm: 76,
  key: 'C major',
  theme: { scene: 'aurora', hues: [40, 200], corona: 45 },
  delay: { beats: 1, feedback: 0.35 },
  lead: { with: [{ inst: 'piano', gain: 0.4, opts: { gain: 0.6 } }, { inst: 'bell', octave: 1, gain: 0.22, opts: { decay: 1.2, index: 1, ratio: 2 } }],   // (voices doubling the tune)
          inst: 'flute', opts: { a: 0.04, r: 0.8 }, bus: { reverb: 0.5, delay: 0.25 } },

  layers: [
    // core: always playing
    { name: 'piano', core: true, part: 'chords', inst: 'piano', center: 60, pattern: 'x...x...x...x...', legato: 0.95,
      opts: { gain: 0.55 }, bus: { gain: 0.8, reverb: 0.35 } },
    { name: 'strings', core: true, part: 'chords', inst: 'strings', center: 55, legato: 1.05,
      opts: { a: 1, r: 1.8, cutoff: 2200, vibrato: 5 }, bus: { gain: 0.7, reverb: 0.6, chorus: 0.2 } },
    // the rest enter as fullness rises
    { name: 'bass', enter: 0.15, part: 'line', inst: 'sub', octave: 1, step: 1, pattern: '1 - 5, -', legato: 1, bus: { gain: 0.9 } },
    { name: 'shaker', enter: 0.32, part: 'drums', pattern: { shaker: '..x...x...x...x.', kick: 'x.......x.......' },
      fill: { shaker: '..x...x...x.xxxx', kick: 'x.......x.......', tomH: '........x...x...', tomL: '..........x...x.' },
      kit: { shaker: { inst: 'shaker', gain: 0.7 }, kick: { inst: 'kick', gain: 0.55, opts: { start: 100, end: 45, decay: 0.5, click: 0.05 } },
             tomH: { inst: 'tom', gain: 0.35, opts: { pitch: 180 } }, tomL: { inst: 'tom', gain: 0.35, opts: { pitch: 110 } } },
      bus: { gain: 0.85, reverb: 0.25 } },
    { name: 'bells', enter: 0.5, part: 'line', inst: 'bell', octave: 5, step: 0.5, pattern: '1 . 5 . 8 . 5 .',
      opts: { decay: 2.2, index: 1.2, ratio: 3.5 }, bus: { gain: 0.45, reverb: 0.5, delay: 0.4, pan: -0.3 } },
    { name: 'birds', enter: 0.6, only: ['b', 'drift'], part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '. . 12 . . . . .',
      opts: { decay: 0.8, index: 0.6, ratio: 2 }, bus: { gain: 0.35, reverb: 0.6, delay: 0.5, pan: 0.4 } },
    { name: 'guitar', enter: 0.7, part: 'line', inst: 'guitar', octave: 3, step: 0.5, pattern: '1 5 8 10 12 10 8 5',
      opts: { bright: 0.35, decay: 1.6, gain: 0.45 }, bus: { gain: 0.6, reverb: 0.35, pan: 0.3 } },
    { name: 'choir', enter: 0.86, part: 'chords', inst: 'choir', center: 67, legato: 1.05,
      opts: { vowel: 'oo', a: 0.8, r: 1.5 }, bus: { gain: 0.55, reverb: 0.8 } },
  ],

  // step: 1 (a token a beat): quarter notes, all on the beat
  sections: {
    intro: {
      chords: 'C G Am F', step: 1, mute: ['shaker'],
      melody: 'C5 - - - | . ~> ~ . | E5 - - - | G5 - - -',
    },
    a: {
      chords: 'C G Am F C G F C', step: 1,
      melody: 'E5 - G5 - | D5 - B4 - | C5 - E5 - | A4 - - - | E5 - G5 - | D5 - G5 - | A5 - F5 - | E5 - - -',
    },
    a2: {   // the verse again, the tune turned around
      extends: 'a',
      melody: 'G5 - E5 - | D5 - G5 - | E5 - C5 - | A4 - C5 - | E5 - G5 - | B5 - G5 - | A5 - C6 - | G5 - - -',
    },
    rise: {   // climbing into the chorus
      chords: 'Am F G G', step: 1, fx: { riser: 2 },
      melody: 'C5 - D5 - | E5 - F5 - | G5 - A5 - | B5 - - -',
    },
    b: {
      chords: 'F G Em Am F G F G', step: 1,
      melody: 'F5 - A5 - | G5 - D5 - | E5 - G5 - | A5 - - - | *C6 - A5 - | B5 - G5 - | A5 - F5 - | G5 - - -',
    },
    drift: {
      chords: 'F % C %', step: 1, mute: ['shaker'], fx: { down: true },
      melody: '~> ~ ~ ~ | . G5 - - | . . ~< ~ | ~ . E5 -',
    },
    bfinal: {   // the chorus a step up
      extends: 'b', transpose: 2, fx: { crash: true },
    },
    outro: {
      chords: 'F G C C', step: 1, mute: ['guitar'], transpose: 2,   // (staying in the new key)
      melody: 'F5 - - - | D5 - - - | C5 - - - | . ~< ~ .',
    },
  },
  form: ['intro', 'a', 'b', 'a2', 'rise', 'b', 'drift', 'bfinal', 'outro'],
};
