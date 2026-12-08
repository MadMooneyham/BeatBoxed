// Pixel Lantern Quest: chiptune. A little hero, a big castle, C major, 140 BPM.
// Square and triangle waves and noise drums, like an old handheld; a bonus stage, then the last chorus
// jumps up a step, the way the final level does.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'pixel-lantern-quest',
  title: 'Pixel Lantern Quest',
  genre: 'Chiptune',
  vibe: 'A little hero, a big castle, extra lives',
  bpm: 140,
  key: 'C major',
  theme: { scene: 'pixel', hues: [230, 280], corona: 45 },
  delay: { beats: 0.5, feedback: 0.3 },
  lead: { with: [{ inst: 'chip', octave: -1, gain: 0.35, opts: { duty: 0.5, sustain: 0.5 } }],   // (voices doubling the tune)
          inst: 'chip', opts: { duty: 0.25, sustain: 0.7 }, bus: { reverb: 0.15, delay: 0.2 }, sparkle: true },

  layers: [
    { name: 'chords', core: true, part: 'chords', inst: 'chip', center: 64, pattern: 'x...x...x...x...', legato: 0.4,
      opts: { duty: 0.5, sustain: 0.3 }, bus: { gain: 0.5, reverb: 0.1 } },
    { name: 'clock', core: true, part: 'drums', pattern: { hat: 'x.x.x.x.x.x.x.x.' },
      kit: { hat: { inst: 'chipnoise', gain: 0.8, opts: { kind: 'hat' } } }, bus: { gain: 0.8 } },
    { name: 'bass', enter: 0.15, part: 'line', inst: 'chip', octave: 2, step: 0.5, pattern: '1 . 8 . 1 . 8 .',
      opts: { wave: 'triangle', sustain: 0.9 }, bus: { gain: 2, reverb: 0.02 } },
    { name: 'drums', enter: 0.32, part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', snare: '....x.......x..x' }, bonus: { kick: 'x.......x.......', snare: '....x.......x...' } },
      fill: { kick: 'x.......x.......', snare: '....x...x.x.xxxx' },
      kit: { kick: { inst: 'chipnoise', gain: 1, opts: { kind: 'kick' } }, snare: { inst: 'chipnoise', gain: 0.9, opts: { kind: 'snare' } } },
      bus: { gain: 1 } },
    { name: 'arp', enter: 0.5, part: 'line', inst: 'chip', octave: 5, pattern: '1 3 5 8 1 3 5 8 1 3 5 8 1 3 5 8',
      opts: { duty: 0.125, sustain: 0.4 }, bus: { gain: 0.45, delay: 0.25, pan: -0.25 } },
    { name: 'echo', enter: 0.6, only: ['b'], part: 'line', inst: 'chip', octave: 5, step: 0.5, pattern: '. 8 . 5 . 8 . 10',
      opts: { duty: 0.25, sustain: 0.3 }, bus: { gain: 0.35, delay: 0.35, pan: 0.35 } },
    { name: 'harmony', enter: 0.7, part: 'line', inst: 'chip', octave: 4, step: 0.5, pattern: '3 - - - 5 - - -',
      opts: { duty: 0.25, sustain: 0.6 }, bus: { gain: 0.45, pan: 0.25 } },
    { name: 'stars', enter: 0.86, part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '. . . . 12 . . .',
      opts: { decay: 0.8, index: 0.8, ratio: 2 }, bus: { gain: 0.4, reverb: 0.5, delay: 0.4 } },
  ],

  sections: {
    intro: {
      chords: 'C G Am F', mute: ['drums'],
      melody: 'C5 . E5 . G5 . C6 . | B5 - - - G5 - . . | A5 . C6 . E6 - D6 . | C6 - A5 - F5 - . .',
    },
    a: {
      chords: 'C G Am F C G F G',
      melody: `E5 . G5 . C6 . G5 . | D5 . G5 . B5 . G5 . | C5 . E5 . A5 . E5 . | F5 - - - A5 - . .
               E5 . G5 . C6 - D6 . | B5 - G5 - D5 . G5 . | A5 . F5 . C6 . A5 . | B5 - - - - - . .`,
    },
    a2: {
      extends: 'a',
      melody: `G5 . C6 . E6 . C6 . | B5 . G5 . D6 . B5 . | C6 . A5 . E5 . A5 . | C6 - - - A5 - . .
               G5 . E5 . C5 . E5 . | D5 . G5 . B5 . D6 . | C6 . A5 . F5 . A5 . | B5 - - - D6 - . .`,
    },
    b: {
      chords: 'Am F C G Am F G G',
      melody: `A5 - - - C6 - E6 . | F5 - - - A5 - C6 . | G5 - E5 - C5 - E5 . | D5 - - - G5 - . .
               A5 . C6 . E6 . *A6 . | F5 . A5 . C6 . F6 . | D6 - C6 - B5 - G5 . | G5 - - - - - . .`,
    },
    bonus: {
      chords: 'F % G %', mute: ['arp'], fx: { riser: 2 },
      melody: '~> ~ ~ ~ ~ ~ ~ ~ | . . A5 - C6 - . . | . . ~< ~ ~ ~ ~ ~ | . . B5 - - - . .',
    },
    bfinal: { extends: 'b', transpose: 2, fx: { crash: true } },
    outro: {
      chords: 'F G C C', mute: ['arp', 'harmony'], transpose: 2,
      melody: 'A5 - - - C6 - - - | B5 - - - D6 - - - | *C6 - - - - - - - | . . ~> ~ ~ ~ . .',
    },
  },
  form: ['intro', 'a', 'b', 'a2', 'b', 'bonus', 'a', 'bfinal', 'outro'],
};
