// Paper Kites: boom bap. Kites over the rooftops, F minor, 88 BPM, swung.
// Electric piano, a hard kick and snare, a piano loop in the choruses, a horn section, vibes and strings.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'paper-kites',
  title: 'Paper Kites',
  genre: 'Boom bap',
  vibe: 'Kites over the rooftops, a windy afternoon',
  drums: 'lofi',               // (a real drum kit, recorded: samples/kit-lofi)
  bpm: 88,
  key: 'F minor',
  swing: 0.3,
  theme: { scene: 'eclipse', hues: [35, 15], corona: 25 },
  delay: { beats: 0.75, feedback: 0.3 },
  lead: { with: [{ inst: 'brass', gain: 0.35, opts: { cutoff: 2200, r: 0.12 } }, { inst: 'keys', gain: 0.3, opts: { index: 1.6, r: 0.4 } }],   // (voices doubling the tune)
          inst: 'lead', opts: { cutoff: 1600, vibrato: 6, voices: [['square', -3], ['triangle', 3]] }, bus: { reverb: 0.3, delay: 0.25 } },

  layers: [
    { name: 'keys', core: true, part: 'chords', inst: 'keys', center: 62, pattern: 'x.......x..x....',
      opts: { index: 1.6, r: 0.6 }, bus: { gain: 0.85, reverb: 0.25 } },
    { name: 'vinyl', core: true, part: 'drums', pattern: { crackle: 'x...x...x...x...' },
      kit: { crackle: { inst: 'crackle', gain: 0.6 } }, bus: { gain: 0.5 } },
    { name: 'bass', enter: 0.15, part: 'line', inst: 'bass', octave: 1, step: 0.5, pattern: '1 - - . . 5, 1 .',
      opts: { cutoff: 300, q: 1, blip: 2, wave: 'sine', sub: 0.6, sustain: 0.85 }, bus: { gain: 1.1, reverb: 0.05 } },
    { name: 'drums', enter: 0.32, part: 'drums', pattern: { kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xg' },
      fill: { kick: 'x.......x.x...x.', snare: '....x.......x.xx', hat: 'x.x.x.x.x.x.....' },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 110, end: 42, decay: 0.45, click: 0.25 } },
             snare: { inst: 'snare', gain: 0.8, opts: { decay: 0.22, freq: 1600 } }, hat: { inst: 'hat', gain: 0.45, opts: { freq: 6500 } } },
      bus: { gain: 0.95, reverb: 0.15 } },
    { name: 'loop', enter: 0.32, only: ['b'], part: 'chords', inst: 'piano', center: 67, pattern: 'x.....x.....x...', legato: 0.6,
      opts: { gain: 0.45 }, bus: { gain: 0.6, reverb: 0.3, pan: 0.2 } },
    { name: 'horns', enter: 0.5, part: 'line', inst: 'brass', octave: 4, step: 0.5, pattern: '5 - - . 8 - . .',
      opts: { cutoff: 2200, r: 0.12 }, bus: { gain: 0.55, reverb: 0.3, pan: -0.3 } },
    { name: 'vibes', enter: 0.7, part: 'line', inst: 'bell', octave: 5, step: 0.5, pattern: '1 . . 5 . . 8 .',
      opts: { decay: 1.6, index: 0.8, ratio: 4 }, bus: { gain: 0.5, reverb: 0.4, delay: 0.35, pan: 0.3 } },
    { name: 'strings', enter: 0.86, part: 'chords', inst: 'strings', center: 74, legato: 1.05,
      opts: { a: 0.8, r: 1.6, cutoff: 3000 }, bus: { gain: 0.5, reverb: 0.6 } },
  ],

  sections: {
    intro: {
      chords: 'Fm7 Dbmaj7 Bbm7 C7', mute: ['drums'],
      melody: 'C5 - - - - - - - | Ab4 . ~> ~ ~ ~ . . | F4 - - - - - - - | G4 - - - - - . .',
    },
    a: {
      chords: 'Fm7 Dbmaj7 Bbm7 C7 Fm7 Dbmaj7 Bbm7 C7',
      melody: `F5 - - - Eb5 - C5 - | Db5 - - - F5 - Ab5 - | F5 - Db5 - Bb4 - C5 - | G4 - - - - - . .
               F5 - Ab5 - C6 - Bb5 - | Ab5 - - - F5 - - - | Db5 - F5 - Eb5 - Db5 - | C5 - - - - - . .`,
    },
    a2: {
      extends: 'a',
      melody: `C6 - - - Ab5 - F5 - | Ab5 - - - F5 - Db5 - | Bb4 - Db5 - F5 - Ab5 - | G5 - - - C5 - . .
               F5 - Ab5 - C6 - Db6 - | C6 - - - Ab5 - F5 - | Db5 - Eb5 - F5 - Ab5 - | G5 - - - - - . .`,
    },
    b: {
      chords: 'Bbm7 Eb Abmaj7 Dbmaj7 Bbm7 Eb Fm7 C7',
      melody: `Bb5 - - - Ab5 - F5 - | G5 - - - Eb5 - - - | C6 - - - Ab5 - Eb5 - | F5 - - - - - . .
               *Db6 - - - C6 - Bb5 - | G5 - - - Bb5 - Eb5 - | F5 - - - Ab5 - C6 - | G5 - - - - - . .`,
    },
    break: {
      chords: 'Dbmaj7 % C7 %', mute: ['drums', 'horns'],
      melody: '~> ~ ~ ~ ~ ~ ~ ~ | . . F5 - Ab5 - . . | . . ~< ~ ~ ~ ~ ~ | . . G5 - - - . .',
    },
    b2: {
      extends: 'b',
      melody: `Db6 - - - Bb5 - F5 - | Eb5 - - - G5 - Bb5 - | C6 - - - Ab5 - C6 - | Ab5 - - - F5 - . .
               Bb5 - Db6 - Bb5 - F5 - | G5 - - - Eb5 - G5 - | Ab5 - - - F5 - C5 - | G5 - - - - - . .`,
    },
    outro: {
      chords: 'Fm7 Dbmaj7 Bbm7 Fm7', mute: ['horns'],
      melody: 'C5 - - - - - - - | Db5 - - - F5 - - - | Bb4 - - - Db5 - - - | F4 . ~< ~ ~ ~ . .',
    },
  },
  form: ['intro', 'a', 'b', 'a2', 'break', 'b', 'b2', 'a', 'outro'],
};
