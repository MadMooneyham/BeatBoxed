// Velocity Bloom: liquid drum & bass. Night lanes, fast light, a slow heart, D minor, 172 BPM.
// A reese bass, a fast break with a ride, piano chords and strings, a choir over the drops; the chart moves
// at half the speed of the drums (quarter notes).
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'velocity-bloom',
  title: 'Velocity Bloom',
  genre: 'Drum & bass',
  vibe: 'Night lanes, fast light, a slow heart',
  drums: 'studio',               // (a real drum kit, recorded: samples/kit-studio)
  bpm: 172,
  key: 'D minor',
  theme: { scene: 'tunnel', hues: [170, 300], corona: 160 },
  delay: { beats: 0.75, feedback: 0.4 },
  lead: { with: [{ inst: 'piano', gain: 0.4, opts: { gain: 0.6 } }, { inst: 'strings', gain: 0.28, opts: { a: 0.08, r: 0.5, cutoff: 4000 } }],   // (voices doubling the tune)
          inst: 'lead', opts: { cutoff: 3200, vibrato: 10, voices: [['sawtooth', -9], ['sawtooth', 9], ['square', 0]] },
          bus: { reverb: 0.35, delay: 0.25 } },

  layers: [
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 62,
      opts: { cutoff: 1600, a: 0.8, r: 1.5, detune: 12 }, legato: 1.1, bus: { gain: 0.65, reverb: 0.6 } },
    { name: 'shaker', core: true, part: 'drums', pattern: { shaker: 'x.x.x.x.x.x.x.x.' },
      kit: { shaker: { inst: 'shaker', gain: 0.6 } }, bus: { gain: 0.8, reverb: 0.1, pan: 0.15 } },
    { name: 'reese', enter: 0.15, part: 'line', inst: 'reese', octave: 1, step: 0.5,
      pattern: '1 - - - - - - - 1 - - - 1 - 8 -', legato: 1, opts: { cutoff: 500, detune: 16, rate: 0.5 }, bus: { gain: 0.9, reverb: 0.05 } },
    { name: 'break', enter: 0.32, part: 'drums',
      pattern: { kick: 'x.........x.....', snare: '....x..g.g..x...', hat: 'x.x.x.xxx.x.x.x.' },
      fill: { kick: 'x.........x.....', snare: '....x..g.g..xxxx', hat: 'x.x.x.xx........' },
      kit: { kick: { inst: 'kick', gain: 0.95, opts: { start: 160, end: 50, decay: 0.25, click: 0.35 } },
             snare: { inst: 'snare', gain: 0.85, opts: { decay: 0.18, freq: 2100 } }, hat: { inst: 'hat', gain: 0.5 } },
      bus: { gain: 0.95, reverb: 0.2 } },
    { name: 'piano', enter: 0.5, part: 'chords', inst: 'piano', center: 64, pattern: 'x.......x.x.....', legato: 0.9,
      opts: { gain: 0.5 }, bus: { gain: 0.6, reverb: 0.45, delay: 0.25, pan: -0.2 } },
    { name: 'arp', enter: 0.6, part: 'line', inst: 'pluck', octave: 4, pattern: '1 5 8 5 10 8 5 8 1 5 8 12 10 8 5 3',
      opts: { cutoff: 1400, decay: 0.12 }, bus: { gain: 0.45, reverb: 0.3, delay: 0.4, pan: 0.25 } },
    { name: 'strings', enter: 0.7, part: 'chords', inst: 'strings', center: 72, legato: 1.05,
      opts: { a: 0.7, r: 1.5, cutoff: 3500, vibrato: 7 }, bus: { gain: 0.5, reverb: 0.7, chorus: 0.2 } },
    { name: 'ride', enter: 0.86, part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.', clap: '....x.......x...' },
      kit: { ride: { inst: 'ride', gain: 0.45 }, clap: { inst: 'clap', gain: 0.45 } },
      bus: { gain: 0.7, reverb: 0.35 } },
    { name: 'choir', enter: 0.86, only: ['drop'], part: 'chords', inst: 'choir', center: 69, legato: 1.05,
      opts: { vowel: 'ah', a: 0.5, r: 1.2 }, bus: { gain: 0.5, reverb: 0.8 } },
  ],

  // step: 1 (a token a beat): the chart in quarter notes
  sections: {
    intro: {
      chords: 'Dm % Bb % Gm % A %', step: 1, mute: ['break'],
      melody: 'D5 - - - | . ~> ~ . | F5 - - - | . . . . | G5 - - - | . . . . | E5 - - - | . . . .',
    },
    build: {
      chords: 'Gm Am Bb A', step: 1, mute: ['break'], fx: { riser: 4 },
      melody: 'G4 - Bb4 - | A4 - C5 - | Bb4 - D5 - | E5 - - -',
    },
    drop: {
      chords: 'Dm % Bb % Gm % A % Dm % Bb % F % A %', step: 1, fx: { crash: true, impact: true },
      melody: `D5 . F5 . | A5 - G5 . | F5 . D5 . | Bb4 - - . | G4 . Bb4 . | D5 - C5 . | E5 - - - | A4 - . .
               D5 . F5 . | A5 - C6 . | *D6 - - - | Bb5 - A5 . | F5 . A5 . | C6 - A5 . | E5 - - - | . . . .`,
    },
    drop2: {
      extends: 'drop', fx: { crash: true },
      melody: `A5 . F5 . | D5 - E5 . | F5 . D5 . | Bb4 - D5 . | G5 . F5 . | D5 - Bb4 . | E5 . A4 . | E5 - - .
               F5 . A5 . | D6 - C6 . | Bb5 . F5 . | D5 - - . | A5 . C6 . | A5 - F5 . | E5 - - - | . . . .`,
    },
    breakdown: {
      chords: 'Bb % Gm % F % A %', step: 1, mute: ['break', 'arp'], fx: { down: true },
      melody: '~> ~ ~ ~ | ~ ~ ~ ~ | . D5 - - | F5 - - - | . . ~< ~ | ~ ~ ~ ~ | . A4 - - | . . . .',
    },
    outro: {
      chords: 'Dm % Bb % Gm % Dm %', step: 1, mute: ['arp', 'piano'],
      melody: 'D5 - - - | . ~< ~ . | F5 - - - | . . . . | G5 - - - | . . . . | D5 - - - | . . . .',
    },
  },
  form: ['intro', 'build', 'drop', 'drop2', 'breakdown', 'build', 'drop', 'drop2', 'outro'],
};
