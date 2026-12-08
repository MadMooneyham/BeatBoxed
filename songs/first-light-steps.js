// First Light Steps: a first track. A slow sunrise, C major, 76 BPM: quarter notes, simple steps, room to learn
// the keys (and the knobs) before anything rushes.

export default {
  format: 1,
  id: 'first-light-steps',
  title: 'First Light Steps',
  genre: 'Beginner',
  vibe: 'A slow sunrise to learn the keys by',
  bpm: 76,
  key: 'C major',
  theme: { scene: 'aurora', hues: [40, 200], corona: 45 },
  delay: { beats: 1, feedback: 0.35 },
  lead: { inst: 'flute', opts: { a: 0.04, r: 0.8 }, bus: { reverb: 0.5, delay: 0.25 } },

  layers: [
    { name: 'marimba', core: true, part: 'chords', inst: 'keys', center: 60, pattern: 'x...x...x...x...', legato: 0.5,
      opts: { index: 0.6, ratio: 4, r: 0.4, trem: 0 }, bus: { gain: 0.8, reverb: 0.3 } },
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 55,
      opts: { wave: 'sine', a: 1, r: 2, cutoff: 2500, detune: 5 }, legato: 1.05, bus: { gain: 0.7, reverb: 0.6 } },
    { name: 'bass', enter: 0.15, part: 'line', inst: 'sub', octave: 1, step: 1, pattern: '1 - 5, -', legato: 1, bus: { gain: 0.9 } },
    { name: 'shaker', enter: 0.32, part: 'drums', pattern: { shaker: '..x...x...x...x.', kick: 'x.......x.......' },
      kit: { shaker: { inst: 'shaker', gain: 0.7 }, kick: { inst: 'kick', gain: 0.55, opts: { start: 100, end: 45, decay: 0.5, click: 0.05 } } },
      bus: { gain: 0.85, reverb: 0.25 } },
    { name: 'bells', enter: 0.5, part: 'line', inst: 'bell', octave: 5, step: 0.5, pattern: '1 . 5 . 8 . 5 .',
      opts: { decay: 2.2, index: 1.2, ratio: 3.5 }, bus: { gain: 0.5, reverb: 0.5, delay: 0.4, pan: -0.3 } },
    { name: 'birds', enter: 0.7, part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '. . 12 . . . . .',
      opts: { decay: 0.8, index: 0.6, ratio: 2 }, bus: { gain: 0.4, reverb: 0.6, delay: 0.5, pan: 0.4 } },
    { name: 'strings', enter: 0.86, part: 'chords', inst: 'pad', center: 72,
      opts: { wave: 'sine', a: 1.5, r: 2.5, cutoff: 5000, detune: 4 }, legato: 1.1, bus: { gain: 0.6, reverb: 0.8 } },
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
    b: {
      chords: 'F G Em Am F G F G', step: 1,
      melody: 'F5 - A5 - | G5 - D5 - | E5 - G5 - | A5 - - - | *C6 - A5 - | B5 - G5 - | A5 - F5 - | G5 - - -',
    },
    drift: {
      chords: 'F % C %', step: 1, mute: ['shaker'],
      melody: '~> ~ ~ ~ | . G5 - - | . . ~< ~ | ~ . E5 -',
    },
    outro: {
      chords: 'F G C C', step: 1, mute: ['birds'],
      melody: 'F5 - - - | D5 - - - | C5 - - - | . ~< ~ .',
    },
  },
  form: ['intro', 'a', 'b', 'a', 'drift', 'b', 'outro'],
};
