// Open Late: house. The club after midnight, C minor, 124 BPM.

export default {
  format: 1,
  id: 'open-late',
  title: 'Open Late',
  genre: 'House',
  vibe: 'After midnight, the doors still open',
  bpm: 124,
  key: 'C minor',
  theme: { scene: 'skyline', hues: [280, 330], corona: 300 },
  duck: 0.5,                                    // the sidechain pump: layers dip under each kick
  delay: { beats: 0.75, feedback: 0.4 },
  lead: { inst: 'lead', opts: { cutoff: 2500, vibrato: 8, voices: [['square', 0], ['sawtooth', 6]] }, bus: { reverb: 0.3, delay: 0.3 } },

  layers: [
    { name: 'kick', core: true, part: 'drums', pattern: { default: { kick: 'x...x...x...x...' }, break: { kick: '................' } },
      kit: { kick: { inst: 'kick', gain: 0.95, opts: { start: 130, end: 45, decay: 0.32, click: 0.2 } } }, bus: { gain: 1, reverb: 0.05 } },
    { name: 'piano', core: true, part: 'chords', inst: 'keys', center: 64, pattern: '..x...x...x...x.', legato: 0.4,
      opts: { index: 1.8, r: 0.4 }, bus: { gain: 0.9, reverb: 0.3, delay: 0.15 } },
    { name: 'bass', enter: 0.15, part: 'line', inst: 'bass', octave: 1, pattern: '. . 1 . . . 1 . . . 1 8 . . 1 .',
      opts: { cutoff: 450, q: 4, blip: 4, wave: 'square' }, bus: { gain: 0.95, reverb: 0.05 } },
    { name: 'hats', enter: 0.32, part: 'drums', pattern: { open: '..o...o...o...o.', clap: '....x.......x...', shaker: 'x.x.x.x.x.x.x.x.' },
      kit: { open: { inst: 'hat', gain: 0.75 }, clap: { inst: 'clap', gain: 0.75 }, shaker: { inst: 'shaker', gain: 0.6 } },
      bus: { gain: 0.9, reverb: 0.25 } },
    { name: 'organ', enter: 0.5, part: 'chords', inst: 'pad', center: 60, pattern: 'x.......x.......',
      opts: { wave: 'square', cutoff: 1800, a: 0.02, r: 0.3, detune: 4 }, legato: 0.9, bus: { gain: 0.45, reverb: 0.3, pan: -0.25 } },
    { name: 'chops', enter: 0.7, part: 'line', inst: 'keys', octave: 5, step: 0.5, pattern: '8 . . 5 . . 10 .',
      opts: { index: 2.5, ratio: 1.5, r: 0.3 }, bus: { gain: 0.5, reverb: 0.4, delay: 0.45, pan: 0.3 } },
    { name: 'strings', enter: 0.86, part: 'chords', inst: 'pad', center: 76,
      opts: { wave: 'sine', a: 1, r: 2, cutoff: 5000, detune: 6 }, legato: 1.05, bus: { gain: 0.6, reverb: 0.7 } },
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
    b: {
      chords: 'Abmaj7 Bb Gm7 Cm7 Abmaj7 Bb Gm7 Cm7',
      melody: `C6 - - - Bb5 - Ab5 - | Bb5 - - - F5 - - - | G5 - Bb5 - D6 - - - | C6 - - - - - . .
               *Eb6 - - - D6 - C6 - | D6 - - - Bb5 - F5 - | G5 - - - Bb5 - D6 - | C6 - - - - - . .`,
    },
    break: {
      chords: 'Abmaj7 % Gm7 %', mute: ['hats', 'organ'],
      melody: '~> ~ ~ ~ ~ ~ ~ ~ | . . Eb5 - G5 - . . | . . ~< ~ ~ ~ ~ ~ | . . D5 - - - . .',
    },
    outro: {
      chords: 'Cm7 Fm7 Abmaj7 Cm7', mute: ['chops'],
      melody: 'G5 - - - - - - - | Ab5 - - - F5 - - - | Eb5 - - - G5 - - - | C5 . ~< ~ ~ ~ . .',
    },
  },
  form: ['intro', 'a', 'b', 'a', 'break', 'b', 'a', 'outro'],
};
