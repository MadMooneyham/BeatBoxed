// Dust Engine: an original, written for BeatBoxed in the spirit of turn-of-the-millennium trance anthems: a
// relentless sixteenth-note supersaw riff, a pounding kick, snare-roll builds into big drops, a breakdown with a
// choir. F# minor, 136 BPM. The riff and the hook are BeatBoxed's own.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'dust-engine',
  title: 'Dust Engine',
  drums: 'tr909',
  genre: 'Trance',
  vibe: 'Hands up, sand in the air, the riff that never stops',
  bpm: 136,
  key: 'F# minor',
  theme: { scene: 'tunnel', hues: [35, 285], corona: 30 },
  duck: 0.5,
  delay: { beats: 0.75, feedback: 0.45 },
  lead: { with: [{ inst: 'supersaw', gain: 0.38, opts: { cutoff: 3800, detune: 20 } }, { inst: 'bell', octave: 1, gain: 0.22, opts: { decay: 1.2, index: 1, ratio: 2 } }],   // (voices doubling the tune)
          inst: 'lead', opts: { cutoff: 3400, vibrato: 10, voices: [['sawtooth', -8], ['sawtooth', 8], ['square', 0]] },
          bus: { reverb: 0.35, delay: 0.3 } },

  layers: [
    { name: 'kick', core: true, part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, break: { kick: '................' }, intro: { kick: 'x...x...x...x...' } },
      kit: { kick: { inst: 'kick', gain: 0.95, opts: { start: 150, end: 45, decay: 0.32, click: 0.3 } } }, bus: { gain: 1, reverb: 0.05 } },
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 62,
      opts: { cutoff: 1300, a: 0.4, r: 1.2, detune: 14 }, legato: 1.05, bus: { gain: 0.65, reverb: 0.55 } },
    { name: 'sub', enter: 0.1, skip: ['break'], part: 'line', inst: 'sub', octave: 1, step: 1, pattern: '1 1 1 1', legato: 0.9,
      bus: { gain: 0.55, reverb: 0 } },
    { name: 'bass', enter: 0.15, part: 'line', inst: 'bass', octave: 1, pattern: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1',
      opts: { cutoff: 560, q: 3, blip: 3, sustain: 0.5 }, legato: 0.6, bus: { gain: 0.9, reverb: 0.05 } },
    { name: 'hats', enter: 0.32, part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', closed: 'x.xxx.xxx.xxx.xx', clap: '....x.......x...' },
                 build: { snare: 'x...x...x...x...', closed: 'x.x.x.x.x.x.x.x.' }, break: { closed: 'x...x...x...x...' } },
      fill: { snare: 'x.x.x.x.xxxxXXXX', open: '..o...o.........' },
      kit: { open: { inst: 'hat', gain: 0.75 }, closed: { inst: 'hat', gain: 0.32 }, clap: { inst: 'clap', gain: 0.7 },
             snare: { inst: 'snare', gain: 0.55, opts: { decay: 0.12, freq: 2100 } } },
      bus: { gain: 0.9, reverb: 0.3 } },
    // the riff: a pedal on F# with the line climbing over it, then turning down, every sixteenth
    { name: 'riff', enter: 0.5, part: 'riff', inst: 'supersaw', legato: 0.55,
      pattern: { default: 'F#4 F#4 A4 F#4 C#5 F#4 B4 F#4 F#4 F#4 A4 F#4 E5 D5 C#5 B4', break: '.' },
      opts: { cutoff: 2800, a: 0.004, r: 0.06 }, bus: { gain: 0.42, reverb: 0.3, delay: 0.25, pan: -0.15 } },
    { name: 'arp', enter: 0.6, skip: ['intro'], part: 'line', inst: 'pluck', octave: 5,
      pattern: '1 . 5 8 . 5 10 . 8 5 . 12 . 10 8 .', opts: { cutoff: 2200, decay: 0.1 },
      bus: { gain: 0.36, reverb: 0.35, delay: 0.5, pan: 0.35 } },
    { name: 'strings', enter: 0.6, part: 'chords', inst: 'strings', center: 72, legato: 1.05,
      opts: { a: 0.6, r: 1.4, cutoff: 4000, vibrato: 7 }, bus: { gain: 0.45, reverb: 0.7, chorus: 0.2 } },
    { name: 'piano', enter: 0.4, only: ['break'], part: 'chords', inst: 'piano', center: 64, pattern: 'x.......x...x...', legato: 0.95,
      opts: { gain: 0.5 }, bus: { gain: 0.6, reverb: 0.55, delay: 0.3 } },
    { name: 'ride', enter: 0.65, only: ['drop'], part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.', tamb: '..x...x...x...x.' },
      kit: { ride: { inst: 'ride', gain: 0.35 }, tamb: { inst: 'shaker', gain: 0.5 } }, bus: { gain: 0.7, reverb: 0.3, pan: 0.2 } },
    { name: 'stabs', enter: 0.7, part: 'chords', inst: 'supersaw', center: 69, pattern: 'x..x..x...x..x..', legato: 0.45,
      opts: { cutoff: 3200, a: 0.005, r: 0.08 }, bus: { gain: 0.4, reverb: 0.4, pan: 0.25 } },
    { name: 'choir', enter: 0.7, only: ['break', 'drop'], part: 'chords', inst: 'choir', center: 66, legato: 1.05,
      opts: { vowel: 'ah', a: 0.5, r: 1.2 }, bus: { gain: 0.55, reverb: 0.75 } },
    { name: 'counter', enter: 0.8, only: ['drop'], part: 'line', inst: 'bell', octave: 5, step: 0.5,
      pattern: '5 - 8 - 10 - 8 - 12 - 10 - 8 - 5 -', opts: { decay: 1.6, index: 1.4, ratio: 3 },
      bus: { gain: 0.35, reverb: 0.6, delay: 0.45, pan: -0.35 } },
    { name: 'gate', enter: 0.86, only: ['drop'], part: 'chords', inst: 'supersaw', center: 74, pattern: 'x.x.xx.x.x.xx.x.', legato: 0.4,
      opts: { cutoff: 4200, a: 0.005, r: 0.06 }, bus: { gain: 0.28, reverb: 0.45, pan: 0.3 } },
    { name: 'lift', enter: 0.86, part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '8 . 12 . 10 . 12 .',
      opts: { decay: 1.2, index: 1.2, ratio: 2 }, bus: { gain: 0.38, reverb: 0.7, delay: 0.5 } },
  ],

  sections: {
    intro: {
      chords: 'F#m % D % E % C#m %',
      melody: `F#4 - - - - - . . | ~> ~ ~ ~ . . . . | A4 - - - - - . . | . . . . . . . . |
               B4 - - - - - . . | ~< ~ ~ ~ . . . . | C#5 - - - - - . . | . . . . . . . .`,
    },
    a: {
      chords: 'F#m D E C#m F#m D E C#m',
      melody: `C#5 . C#5 . E5 . C#5 B4 | A4 . A4 . C#5 . B4 A4 | B4 . B4 . D5 . B4 A4 | G#4 - - - E4 - . . |
               C#5 . C#5 . E5 . F#5 E5 | D5 . D5 . F#5 . E5 D5 | C#5 . B4 . A4 . B4 . | C#5 - - - - - . .`,
    },
    build: {
      chords: 'D E F#m F#m', fx: { riser: 4 },
      melody: 'F#4 . F#4 . A4 . A4 . | B4 . B4 . C#5 . C#5 . | E5 . E5 . F#5 . F#5 . | A5 . A5 . C#6 - . .',
    },
    drop: {   // the hook
      chords: 'F#m D E C#m F#m D E F#m', fx: { crash: true, impact: true },
      melody: `F#5 . F#5 F#5 . F#5 E5 . | D5 . D5 D5 . D5 C#5 . | E5 . E5 E5 . E5 F#5 . | G#5 - - - E5 - . . |
               F#5 . F#5 F#5 . F#5 A5 . | B5 . A5 . F#5 . E5 . | C#5 . E5 . F#5 . G#5 . | F#5 - - - - - . .`,
    },
    break: {
      chords: 'D % E % F#m % C#m %', mute: ['bass', 'stabs'], fx: { down: true },
      melody: `F#5 - - - - - - - | . . . . . . . . | ~> ~ ~ ~ ~ ~ . . | E5 - - - - - - - |
               C#5 - - - - - - - | . . . . . . . . | ~< ~ ~ ~ ~ ~ . . | G#4 - - - - - . .`,
    },
    drop2: {  // the hook answered, higher
      extends: 'drop', fx: { crash: true },
      melody: `A5 . A5 A5 . G#5 F#5 . | F#5 . E5 . D5 . C#5 . | B4 . C#5 . E5 . G#5 . | E5 - - - - - . . |
               A5 . A5 A5 . B5 C#6 . | B5 . A5 . F#5 . D5 . | E5 . F#5 . G#5 . B5 . | F#5 - - - - - . .`,
    },
    outro: {
      chords: 'F#m D E F#m', mute: ['stabs'],
      melody: 'C#5 - - - - - - - | A4 - - - - - - - | B4 - - - G#4 - - - | F#4 . ~> ~ ~ ~ . .',
    },
  },
  form: ['intro', 'a', 'build', 'drop', 'break', 'build', 'drop', 'drop2', 'outro'],
};
