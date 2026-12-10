// Concrete Lumen: techno. Warehouse lights, steel and steam, E minor, 128 BPM.
// A rolling kick, an acid line, rimshots and toms, a ride in the peaks; a breakdown and a long riser before the
// last run.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'concrete-lumen',
  title: 'Concrete Lumen',
  drums: 'tr909',
  genre: 'Techno',
  vibe: 'Warehouse lights, steel and steam',
  bpm: 128,
  key: 'E minor',
  theme: { scene: 'tunnel', hues: [200, 270], corona: 185 },
  duck: 0.45,                                    // the sidechain pump: layers dip under each kick
  delay: { beats: 0.75, feedback: 0.45 },
  lead: { with: [{ inst: 'pluck', octave: -1, gain: 0.4, opts: { cutoff: 1400, decay: 0.15 } }, { inst: 'acid', gain: 0.25, opts: { cutoff: 900, q: 12, env: 4, decay: 0.14, drive: 1.4 } }],   // (voices doubling the tune)
          inst: 'lead', opts: { cutoff: 2200, vibrato: 8, voices: [['square', -5], ['sawtooth', 5]] }, bus: { reverb: 0.3, delay: 0.3 } },

  layers: [
    { name: 'kick', core: true, part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, break: { kick: 'x...............' }, build: { kick: 'x.x.x.x.x.x.x.x.' } },
      kit: { kick: { inst: 'kick', gain: 0.95, opts: { start: 140, end: 44, decay: 0.35, click: 0.3 } } },
      bus: { gain: 1, reverb: 0.05 } },
    { name: 'drone', core: true, part: 'chords', inst: 'pad', center: 52,
      opts: { cutoff: 700, a: 1, r: 1.5, detune: 14 }, legato: 1.05, bus: { gain: 0.7, reverb: 0.5 } },
    { name: 'bass', enter: 0.15, part: 'line', inst: 'bass', octave: 1,
      pattern: '. . 1 . . . 1 . . . 1 . . . 1 .', opts: { cutoff: 300, q: 3, blip: 3 }, bus: { gain: 1, reverb: 0.05 } },
    { name: 'hats', enter: 0.32, part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', closed: 'gxgxgxgxgxgxgxgx', clap: '....x.......x...' },
                 break: { closed: 'g.g.g.g.g.g.g.g.' }, build: { closed: 'gxgxgxgxgxgxgxgx', clap: '....x...x.x.xxxx' } },
      fill: { closed: 'gxgxgxgxxxxxxxxx', clap: '....x.......x.xx' },
      kit: { open: { inst: 'hat', gain: 0.8 }, closed: { inst: 'hat', gain: 0.45 }, clap: { inst: 'clap', gain: 0.7 } },
      bus: { gain: 0.9, reverb: 0.25 } },
    { name: 'perc', enter: 0.4, part: 'drums', pattern: { rim: '...x..x....x..x.', tom: '..........x.....' },
      kit: { rim: { inst: 'rim', gain: 0.4 }, tom: { inst: 'tom', gain: 0.45, opts: { pitch: 120, decay: 0.3 } } },
      bus: { gain: 0.8, reverb: 0.35, delay: 0.2, pan: -0.3 } },
    { name: 'acid', enter: 0.5, part: 'line', inst: 'bass', octave: 2,
      pattern: '1 1 8 . 1 5 . 8 1 . 3 1 7 . 8 5', opts: { cutoff: 700, q: 14, blip: 6, sub: 0.1 },
      bus: { gain: 0.75, reverb: 0.15, delay: 0.25, pan: 0.2 } },
    { name: 'ride', enter: 0.6, only: ['b'], part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.' },
      kit: { ride: { inst: 'ride', gain: 0.5 } }, bus: { gain: 0.7, reverb: 0.3, pan: 0.25 } },
    { name: 'stabs', enter: 0.7, part: 'chords', inst: 'pluck', center: 64, pattern: 'x..x..x...x..x..', legato: 0.5,
      opts: { cutoff: 1500, decay: 0.12 }, bus: { gain: 0.6, reverb: 0.4, delay: 0.3, pan: -0.2 } },
    { name: 'sparkle', enter: 0.86, part: 'line', inst: 'bell', octave: 5, step: 0.5,
      pattern: '8 . 12 . 10 . 12 .', opts: { decay: 1.2, index: 1.4, ratio: 3 }, bus: { gain: 0.45, reverb: 0.6, delay: 0.5 } },
  ],

  sections: {
    intro: {
      chords: 'Em % % %', mute: ['bass'],
      melody: 'E5 . ~> ~ ~ ~ . . | G5 - - - . . . . | B5 - - - . . . . | A5 - G5 - F#5 - . .',
    },
    a: {
      chords: 'Em % C D Em % C D',
      melody: `E5 . G5 . B5 . G5 . | E5 . G5 . B5 - A5 . | G5 . E5 . C5 - . . | D5 . F#5 . A5 - . .
               E5 . G5 . B5 . G5 . | *E6 - - - D6 - B5 . | C6 . B5 . G5 . E5 . | F#5 - - - D5 - . .`,
    },
    a2: {
      extends: 'a',
      melody: `B5 . G5 . E5 . G5 . | B5 . D6 . B5 - G5 . | C6 . G5 . E5 - . . | F#5 . A5 . D6 - . .
               B5 . G5 . E5 . B5 . | D6 - - - B5 - G5 . | E5 . G5 . C6 . G5 . | A5 - - - F#5 - . .`,
    },
    b: {
      chords: 'Am C Em D Am C Em D', fx: { crash: true },
      melody: `A5 - - - C6 - B5 . | G5 - - - E5 - . . | B5 . A5 . G5 . E5 . | F#5 - - - - - . .
               A5 - - - C6 - D6 . | *E6 - - - C6 - . . | B5 . G5 . E5 . G5 . | A5 - - - F#5 - . .`,
    },
    b2: {
      extends: 'b',
      melody: `C6 . A5 . E5 . A5 . | G5 . C6 . E6 - . . | B5 . G5 . E5 . B5 . | A5 - - - F#5 - . .
               A5 . C6 . E6 . C6 . | G5 . E6 . C6 - . . | B5 . E6 . B5 . G5 . | F#5 - - - - - . .`,
    },
    break: {
      chords: 'C % D %', mute: ['acid', 'stabs', 'perc'], fx: { down: true },
      melody: '~> ~ ~ ~ ~ ~ ~ ~ | . . G5 - E5 - . . | . . ~< ~ ~ ~ ~ ~ | . . F#5 - - - . .',
    },
    build: {
      chords: 'C % D %', mute: ['acid', 'bass'], fx: { riser: 4 },
      melody: 'E5 . E5 . E5 . E5 . | G5 . G5 . G5 . G5 . | A5 . A5 . A5 . A5 . | B5 . B5 . *E6 - . .',
    },
    outro: {
      chords: 'Em % % %', mute: ['acid'],
      melody: 'E5 - - - - - - - | G5 . ~< ~ ~ ~ . . | B5 - - - G5 - - - | E5 - - - - - . .',
    },
  },
  form: ['intro', 'a', 'b', 'a2', 'break', 'build', 'b', 'b2', 'a', 'outro'],
};
