// Glitter Ferry: disco / future funk. A mirror ball on the night boat, G major, 118 BPM.

export default {
  format: 1,
  id: 'glitter-ferry',
  title: 'Glitter Ferry',
  genre: 'Disco',
  vibe: 'A mirror ball on the night boat',
  bpm: 118,
  key: 'G major',
  theme: { scene: 'eclipse', hues: [320, 45], corona: 330 },
  duck: 0.3,                                    // the sidechain pump: layers dip under each kick
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { inst: 'lead', opts: { cutoff: 3000, vibrato: 14 }, bus: { reverb: 0.3, delay: 0.25 } },

  layers: [
    { name: 'strings', core: true, part: 'chords', inst: 'pad', center: 66, root: 2,
      opts: { cutoff: 2200, a: 0.3, r: 0.8, detune: 10 }, legato: 1, bus: { gain: 0.75, reverb: 0.45 } },
    { name: 'hats', core: true, part: 'drums', pattern: { hat: 'x.x.x.x.x.x.x.x.' },
      kit: { hat: { inst: 'hat', gain: 0.5 } }, bus: { gain: 0.8, reverb: 0.1, pan: 0.15 } },
    { name: 'bass', enter: 0.15, part: 'line', inst: 'bass', octave: 1, pattern: '1 . 8 . 1 . 8 . 1 . 8 . 5 . 8 .',
      opts: { cutoff: 600, q: 3, blip: 3 }, bus: { gain: 1, reverb: 0.05 } },
    { name: 'drums', enter: 0.32, part: 'drums', pattern: { kick: 'x...x...x...x...', clap: '....x.......x...', open: '..o...o...o...o.' },
      kit: { kick: { inst: 'kick', gain: 0.9, opts: { start: 135, end: 48, decay: 0.3, click: 0.2 } },
             clap: { inst: 'clap', gain: 0.75 }, open: { inst: 'hat', gain: 0.7 } },
      bus: { gain: 0.95, reverb: 0.2 } },
    { name: 'guitar', enter: 0.5, part: 'line', inst: 'pluck', octave: 4, pattern: '. . 1 3 . . 5 . . 3 . . 1 . 5 .',
      opts: { cutoff: 2000, decay: 0.08, wave: 'square' }, bus: { gain: 0.55, reverb: 0.2, delay: 0.2, pan: -0.3 } },
    { name: 'brass', enter: 0.7, part: 'chords', inst: 'pluck', center: 70, pattern: 'x.......x..x....', legato: 0.5,
      opts: { cutoff: 2500, decay: 0.3, wave: 'sawtooth' }, bus: { gain: 0.6, reverb: 0.35, pan: 0.25 } },
    { name: 'sparkle', enter: 0.86, part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '8 . . 12 . . 10 .',
      opts: { decay: 1.2, index: 1, ratio: 2 }, bus: { gain: 0.4, reverb: 0.6, delay: 0.5 } },
  ],

  sections: {
    intro: {
      chords: 'Gmaj7 Em7 Am7 D7', mute: ['bass'],
      melody: 'B4 - - - - - - - | E5 . ~> ~ ~ ~ . . | C5 - - - - - - - | D5 - - - F#5 - . .',
    },
    a: {
      chords: 'Gmaj7 Em7 Am7 D7 Gmaj7 Em7 Am7 D7',
      melody: `D5 . G5 . B5 . A5 G5 | E5 - - - G5 - B5 . | A5 . C6 . E5 - D5 . | F#5 - - - - - . .
               D5 . G5 . B5 . D6 . | E6 - - - D6 - B5 . | C6 . A5 . E5 . G5 . | F#5 - - - A5 - . .`,
    },
    b: {
      chords: 'Cmaj7 Bm7 Am7 D7 Cmaj7 Bm7 Em7 D7',
      melody: `E5 - - - G5 - C6 - | B5 - - - D6 - - - | C6 - A5 - E5 - - - | F#5 - - - A5 - . .
               *E6 - - - D6 - C6 - | B5 - - - D6 - F#5 - | G5 - - - B5 - E6 - | D6 - - - - - . .`,
    },
    break: {
      chords: 'Cmaj7 % D7 %', mute: ['drums', 'guitar'],
      melody: '~> ~ ~ ~ ~ ~ ~ ~ | . . E5 - G5 - . . | . . ~< ~ ~ ~ ~ ~ | . . A5 - - - . .',
    },
    outro: {
      chords: 'Gmaj7 Em7 Am7 Gmaj7', mute: ['guitar'],
      melody: 'B5 - - - - - - - | G5 - - - E5 - - - | C6 - - - A5 - - - | G5 . ~< ~ ~ ~ . .',
    },
  },
  form: ['intro', 'a', 'b', 'a', 'break', 'b', 'a', 'outro'],
};
