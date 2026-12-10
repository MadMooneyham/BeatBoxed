// Rainy Window Study: lo-fi hip hop. Rain on the glass, F major, 80 BPM, swung.
// A worn electric piano, a nylon guitar, dusty drums (a rimshot in the verses, the snare in the choruses),
// soft strings; the last chorus gets a new tune.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'rainy-window-study',
  title: 'Rainy Window Study',
  genre: 'Lo-fi',
  vibe: 'Rain on the glass, tea going cold',
  drums: 'lofi',               // (a real drum kit, recorded: samples/kit-lofi)
  bpm: 80,
  key: 'F major',
  swing: 0.22,
  theme: { scene: 'eclipse', hues: [20, 300], corona: 30 },
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { with: [{ inst: 'flute', gain: 0.25, opts: { a: 0.05, r: 0.7 } }, { inst: 'guitar', octave: -1, gain: 0.3, opts: { bright: 0.35, decay: 1.2 } }],   // (voices doubling the tune)
          inst: 'keys', opts: { index: 1.2, r: 0.6 }, bus: { reverb: 0.45, delay: 0.25, lofi: true } },

  layers: [
    { name: 'keys', core: true, part: 'chords', inst: 'keys', center: 60, root: 2, pattern: 'x.........x.....',
      opts: { index: 1.2, r: 0.9 }, bus: { gain: 0.9, reverb: 0.3 } },
    { name: 'vinyl', core: true, part: 'drums', pattern: { crackle: 'x...x...x...x...' },
      kit: { crackle: { inst: 'crackle', gain: 0.6 } }, bus: { gain: 0.5, reverb: 0.05 } },
    { name: 'bass', enter: 0.15, part: 'line', inst: 'bass', octave: 1, step: 0.5, pattern: '1 - - 5, . 1 - .',
      opts: { cutoff: 350, q: 1, blip: 2, wave: 'triangle', sub: 0.5, sustain: 0.8 }, bus: { gain: 1, reverb: 0.05 } },
    { name: 'drums', enter: 0.32, part: 'drums',
      pattern: {
        default: { kick: 'x......x..x.....', rim: '....x.......x...', hat: 'x.xgx.xgx.xgx.xg' },
        b: { kick: 'x......x..x.....', snare: '....x.......x...', hat: 'x.xgx.xgx.xgx.xg' },
      },
      fill: { kick: 'x......x........', snare: '....x.......x.gx', hat: 'x.xgx.xgx.x.....' },
      kit: { kick: { inst: 'kick', gain: 0.75, opts: { start: 120, end: 48, decay: 0.3, click: 0.1 } },
             snare: { inst: 'snare', gain: 0.5, opts: { decay: 0.15, freq: 1500 } }, rim: { inst: 'rim', gain: 0.45 },
             hat: { inst: 'hat', gain: 0.4, opts: { freq: 6000 } } },
      bus: { gain: 0.85, reverb: 0.15 } },
    { name: 'guitar', enter: 0.5, part: 'line', inst: 'guitar', octave: 3, pattern: '1 . . 5 . . 9 . . 3 . . 8 . . .',
      opts: { bright: 0.3, decay: 1.4, gain: 0.5 }, bus: { gain: 0.7, reverb: 0.3, delay: 0.3, pan: -0.3 } },
    { name: 'strings', enter: 0.7, part: 'chords', inst: 'strings', center: 72, legato: 1.05,
      opts: { a: 0.9, r: 1.8, cutoff: 2600, vibrato: 6 }, bus: { gain: 0.5, reverb: 0.6, pan: 0.25 } },
    { name: 'bells', enter: 0.86, part: 'line', inst: 'bell', octave: 5, step: 0.5, pattern: '. . 8 . . . 10 .',
      opts: { decay: 1.8, index: 1, ratio: 2 }, bus: { gain: 0.45, reverb: 0.7, delay: 0.5 } },
  ],

  sections: {
    intro: {
      chords: 'Fmaj7 Dm7 Bbmaj7 C7', mute: ['drums'],
      melody: 'A4 - - - C5 - - - | D5 - - - F5 - - - | D5 - C5 - A4 - - - | G4 . ~> ~ ~ ~ . .',
    },
    a: {
      chords: 'Fmaj7 Am7 Bbmaj7 C7 Fmaj7 Am7 Bbmaj7 C7',
      melody: `F5 - E5 - C5 - A4 - | E5 - - - C5 - - - | D5 - F5 - A5 - G5 - | E5 - - - - - . .
               F5 - E5 - C5 - D5 - | E5 - - - G5 - - - | F5 - D5 - Bb4 - D5 - | C5 - - - - - . .`,
    },
    a2: {
      extends: 'a',
      melody: `A5 - G5 - F5 - C5 - | E5 - - - G5 - A5 - | Bb5 - A5 - F5 - D5 - | G5 - - - - - . .
               A5 - C6 - A5 - F5 - | E5 - - - C5 - E5 - | D5 - F5 - Bb5 - A5 - | G5 - - - F5 - . .`,
    },
    b: {
      chords: 'Dm7 Gm7 C7 Fmaj7 Dm7 Gm7 Bbmaj7 C7',
      melody: `A5 - - - G5 - F5 - | D5 - - - Bb4 - - - | E5 - - - G5 - C5 - | A4 - - - - - . .
               *A5 - - - G5 - F5 - | D5 - - - F5 - G5 - | A5 - - - F5 - D5 - | E5 - - - - - . .`,
    },
    break: {
      chords: 'Bbmaj7 % Fmaj7 %', mute: ['drums', 'guitar'],
      melody: '~> ~ ~ ~ ~ ~ ~ ~ | . . D5 - F5 - . . | . . ~< ~ ~ ~ ~ ~ | . . A4 - - - . .',
    },
    b2: {   // the last chorus, a new tune over it
      extends: 'b',
      melody: `A5 - - - C6 - A5 - | G5 - - - F5 - D5 - | E5 - G5 - Bb5 - G5 - | A5 - - - - - . .
               *C6 - - - Bb5 - A5 - | F5 - - - D5 - F5 - | G5 - - - A5 - Bb5 - | C6 - - - - - . .`,
    },
    outro: {
      chords: 'Bbmaj7 C7 Fmaj7 %', mute: ['guitar'],
      melody: 'D5 - - - - - - - | E5 - - - G5 - - - | F5 - - - - - - - | . . ~< ~ ~ ~ . .',
    },
  },
  form: ['intro', 'a', 'b', 'a2', 'break', 'b', 'b2', 'outro'],
};
