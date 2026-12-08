// Velocity Bloom: drum & bass. Night lanes and fast light, D minor, 172 BPM. The chart moves on the quarter
// notes (half-time against the break), so it stays playable at this speed.

export default {
  format: 1,
  id: 'velocity-bloom',
  title: 'Velocity Bloom',
  genre: 'Drum & bass',
  vibe: 'Night lanes, fast light, a slow heart',
  bpm: 172,
  key: 'D minor',
  theme: { scene: 'tunnel', hues: [170, 300], corona: 160 },
  delay: { beats: 0.75, feedback: 0.4 },
  lead: { inst: 'lead', opts: { cutoff: 3200, vibrato: 10, voices: [['sawtooth', -9], ['sawtooth', 9], ['square', 0]] },
          bus: { reverb: 0.35, delay: 0.25 } },

  layers: [
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 62,
      opts: { cutoff: 1600, a: 0.8, r: 1.5, detune: 12 }, legato: 1.1, bus: { gain: 0.7, reverb: 0.6 } },
    { name: 'shaker', core: true, part: 'drums', pattern: { shaker: 'x.x.x.x.x.x.x.x.' },
      kit: { shaker: { inst: 'shaker', gain: 0.6 } }, bus: { gain: 0.8, reverb: 0.1, pan: 0.15 } },
    { name: 'reese', enter: 0.15, part: 'line', inst: 'reese', octave: 1, step: 0.5,
      pattern: '1 - - - - - - - 1 - - - 1 - 8 -', legato: 1, opts: { cutoff: 500, detune: 16, rate: 0.5 }, bus: { gain: 0.9, reverb: 0.05 } },
    { name: 'break', enter: 0.32, part: 'drums',
      pattern: { kick: 'x.........x.....', snare: '....x..g.g..x...', hat: 'x.x.x.xxx.x.x.x.' },
      kit: { kick: { inst: 'kick', gain: 0.95, opts: { start: 160, end: 50, decay: 0.25, click: 0.35 } },
             snare: { inst: 'snare', gain: 0.85, opts: { decay: 0.18, freq: 2100 } }, hat: { inst: 'hat', gain: 0.5 } },
      bus: { gain: 0.95, reverb: 0.2 } },
    { name: 'arp', enter: 0.5, part: 'line', inst: 'pluck', octave: 4, pattern: '1 5 8 5 10 8 5 8 1 5 8 12 10 8 5 3',
      opts: { cutoff: 1400, decay: 0.12 }, bus: { gain: 0.55, reverb: 0.3, delay: 0.4, pan: -0.25 } },
    { name: 'stabs', enter: 0.7, part: 'chords', inst: 'pluck', center: 67, pattern: 'x.......x.x.....', legato: 0.4,
      opts: { cutoff: 2000, decay: 0.2 }, bus: { gain: 0.55, reverb: 0.45, delay: 0.3, pan: 0.25 } },
    { name: 'ride', enter: 0.86, part: 'drums', pattern: { ride: 'xgxgxgxgxgxgxgxg', clap: '....x.......x...' },
      kit: { ride: { inst: 'hat', gain: 0.45, opts: { freq: 5000 } }, clap: { inst: 'clap', gain: 0.5 } },
      bus: { gain: 0.7, reverb: 0.35 } },
  ],

  // step: 1 (a token a beat): the chart in quarter notes
  sections: {
    intro: {
      chords: 'Dm % Bb % Gm % A %', step: 1, mute: ['break'],
      melody: 'D5 - - - | . ~> ~ . | F5 - - - | . . . . | G5 - - - | . . . . | E5 - - - | . . . .',
    },
    drop: {
      chords: 'Dm % Bb % Gm % A % Dm % Bb % F % A %', step: 1,
      melody: `D5 . F5 . | A5 - G5 . | F5 . D5 . | Bb4 - - . | G4 . Bb4 . | D5 - C5 . | E5 - - - | A4 - . .
               D5 . F5 . | A5 - C6 . | *D6 - - - | Bb5 - A5 . | F5 . A5 . | C6 - A5 . | E5 - - - | . . . .`,
    },
    breakdown: {
      chords: 'Bb % Gm % F % A %', step: 1, mute: ['break', 'arp'],
      melody: '~> ~ ~ ~ | ~ ~ ~ ~ | . D5 - - | F5 - - - | . . ~< ~ | ~ ~ ~ ~ | . A4 - - | . . . .',
    },
    outro: {
      chords: 'Dm % Bb % Gm % Dm %', step: 1, mute: ['arp', 'stabs'],
      melody: 'D5 - - - | . ~< ~ . | F5 - - - | . . . . | G5 - - - | . . . . | D5 - - - | . . . .',
    },
  },
  form: ['intro', 'drop', 'breakdown', 'drop', 'drop', 'outro'],
};
