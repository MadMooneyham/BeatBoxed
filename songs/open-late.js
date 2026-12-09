// Open Late: house. After midnight, the doors still open, C minor, 124 BPM.
// Piano stabs on the off-beat, a drawbar organ, claps and open hats, a choir and strings; builds with a riser
// into each chorus, and the last chorus a step up.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'open-late',
  title: 'Open Late',
  drums: 'tr909',
  genre: 'House',
  vibe: 'After midnight, the doors still open',
  bpm: 124,
  key: 'C minor',
  theme: { scene: 'skyline', hues: [280, 330], corona: 300 },
  duck: 0.5,                                    // the sidechain pump: layers dip under each kick
  delay: { beats: 0.75, feedback: 0.4 },
  lead: { with: [{ inst: 'piano', gain: 0.45, opts: { gain: 0.7 } }, { inst: 'choir', gain: 0.25, opts: { vowel: 'ah', a: 0.02, r: 0.3 } }],   // (voices doubling the tune)
          inst: 'lead', opts: { cutoff: 2500, vibrato: 8, voices: [['square', 0], ['sawtooth', 6]] }, bus: { reverb: 0.3, delay: 0.3 } },

  layers: [
    { name: 'kick', core: true, part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, break: { kick: '................' }, build: { kick: 'x...x...x...x...' } },
      kit: { kick: { inst: 'kick', gain: 0.95, opts: { start: 130, end: 45, decay: 0.32, click: 0.2 } } }, bus: { gain: 1, reverb: 0.05 } },
    { name: 'piano', core: true, part: 'chords', inst: 'piano', center: 64, pattern: '..x...x...x...x.', legato: 0.35,
      opts: { gain: 0.6, r: 0.08 }, bus: { gain: 0.85, reverb: 0.3, delay: 0.15 } },
    { name: 'bass', enter: 0.15, part: 'line', inst: 'bass', octave: 1, pattern: '. . 1 . . . 1 . . . 1 8 . . 1 .',
      opts: { cutoff: 450, q: 4, blip: 4, wave: 'square' }, bus: { gain: 0.95, reverb: 0.05 } },
    { name: 'hats', enter: 0.32, part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', clap: '....x.......x...', shaker: 'x.x.x.x.x.x.x.x.' },
                 build: { clap: 'x...x...x...x...', shaker: 'x.x.x.x.x.x.x.x.' } },
      fill: { open: '..o...o.........', clap: '....x...x.x.xxxx', shaker: 'x.x.x.x.x.x.x.x.' },
      kit: { open: { inst: 'hat', gain: 0.75 }, clap: { inst: 'clap', gain: 0.75 }, shaker: { inst: 'shaker', gain: 0.6 } },
      bus: { gain: 0.9, reverb: 0.25 } },
    { name: 'organ', enter: 0.5, part: 'chords', inst: 'organ', center: 60, pattern: 'x.......x.......', legato: 0.9,
      opts: { bars: [8, 8, 8, 0, 0, 2], rotor: 'fast' }, bus: { gain: 0.5, reverb: 0.3, pan: -0.25 } },
    { name: 'chops', enter: 0.7, part: 'line', inst: 'choir', octave: 5, step: 0.5, pattern: '8 . . 5 . . 10 .', legato: 0.5,
      opts: { vowel: 'ah', a: 0.01, r: 0.2 }, bus: { gain: 0.55, reverb: 0.4, delay: 0.45, pan: 0.3 } },
    { name: 'strings', enter: 0.86, part: 'chords', inst: 'strings', center: 76, legato: 1.05,
      opts: { a: 0.6, r: 1.5, cutoff: 4500 }, bus: { gain: 0.5, reverb: 0.7, chorus: 0.2 } },
  ],

  sections: {
    intro: {
      chords: 'Cm7 Fm7 Abmaj7 Gm7', mute: ['bass'],
      melody: 'C5 . ~> ~ ~ ~ . . | Eb5 - - - - - - - | G5 - - - - - - - | F5 - - - Eb5 - . .',
    },
    a: {
      chords: 'Cm7 Fm7 Abmaj7 Gm7 Cm7 Fm7 Abmaj7 Gm7',
      melody: `G5 - Eb5 - G5 - Bb5 - | Ab5 - - - F5 - - - | Eb5 - G5 - C6 - Bb5 - | G5 - - - - - . .
               G5 - Eb5 - G5 - Bb5 - | C6 - - - Ab5 - F5 - | Eb5 - F5 - G5 - D5 - | C5 - - - - - . .`,
    },
    a2: {
      extends: 'a',
      melody: `C6 - Bb5 - G5 - Eb5 - | F5 - - - Ab5 - C6 - | Eb6 - C6 - G5 - Eb5 - | D5 - - - - - . .
               Eb5 - G5 - Bb5 - C6 - | Ab5 - - - F5 - Ab5 - | G5 - Eb5 - C5 - Eb5 - | D5 - - - - - . .`,
    },
    build: {
      chords: 'Abmaj7 Bb Cm7 Bb', mute: ['organ'], fx: { riser: 4 },
      melody: 'Eb5 . G5 . C6 . G5 . | F5 . Bb5 . D6 . Bb5 . | G5 . C6 . Eb6 . C6 . | D6 - - - G5 - . .',
    },
    b: {
      chords: 'Abmaj7 Bb Gm7 Cm7 Abmaj7 Bb Gm7 Cm7', fx: { crash: true },
      melody: `C6 - - - Bb5 - Ab5 - | Bb5 - - - F5 - - - | G5 - Bb5 - D6 - - - | C6 - - - - - . .
               *Eb6 - - - D6 - C6 - | D6 - - - Bb5 - F5 - | G5 - - - Bb5 - D6 - | C6 - - - - - . .`,
    },
    break: {
      chords: 'Abmaj7 % Gm7 %', mute: ['hats', 'organ'], fx: { down: true },
      melody: '~> ~ ~ ~ ~ ~ ~ ~ | . . Eb5 - G5 - . . | . . ~< ~ ~ ~ ~ ~ | . . D5 - - - . .',
    },
    bfinal: { extends: 'b', transpose: 2, fx: { crash: true, impact: true } },
    outro: {
      chords: 'Cm7 Fm7 Abmaj7 Cm7', mute: ['chops'], transpose: 2,
      melody: 'G5 - - - - - - - | Ab5 - - - F5 - - - | Eb5 - - - G5 - - - | C5 . ~< ~ ~ ~ . .',
    },
  },
  form: ['intro', 'a', 'build', 'b', 'a2', 'build', 'b', 'break', 'build', 'bfinal', 'outro'],
};
