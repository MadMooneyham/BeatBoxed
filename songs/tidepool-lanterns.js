// Tidepool Lanterns: ambient. Lanterns on still water at dusk, D major, 80 BPM.

export default {
  format: 1,
  id: 'tidepool-lanterns',
  title: 'Tidepool Lanterns',
  genre: 'Ambient',
  vibe: 'Still water, slow light, room to breathe',
  bpm: 80,
  key: 'D major',
  theme: { scene: 'aurora', hues: [175, 45], corona: 40 },
  delay: { beats: 1.5, feedback: 0.5 },
  lead: { inst: 'flute', opts: { a: 0.04, r: 0.9 }, bus: { reverb: 0.6, delay: 0.35 } },

  layers: [
    { name: 'drone', core: true, part: 'chords', inst: 'pad', center: 62, root: 2,
      opts: { wave: 'triangle', cutoff: 1800, a: 1.6, r: 2.5, detune: 6, sweep: true }, legato: 1.15,
      bus: { gain: 1.1, reverb: 0.7 } },
    { name: 'sub', enter: 0.15, part: 'line', inst: 'sub', octave: 1, step: 0.5,
      pattern: '1 - - - - - - - . . . . 5, - - -', legato: 1, bus: { gain: 0.9, reverb: 0.1 } },
    { name: 'pulse', enter: 0.32, part: 'drums',
      pattern: {
        default: { kick: 'x.........x.....', shaker: '..x...x...x...x.' },
        drift: { shaker: '..x.......x.....' },
      },
      kit: { kick: { inst: 'kick', gain: 0.55, opts: { start: 110, end: 42, decay: 0.6, click: 0.05 } },
             shaker: { inst: 'shaker', gain: 0.8 } },
      bus: { gain: 0.9, reverb: 0.3 } },
    { name: 'bells', enter: 0.5, part: 'line', inst: 'bell', octave: 4, step: 0.5,
      pattern: '1 . 5 . 9 . 5 . 8 . . . 3 . . .', opts: { decay: 3, index: 1.8, ratio: 3.5 },
      bus: { gain: 0.65, reverb: 0.6, delay: 0.55, pan: -0.3 } },
    { name: 'glass', enter: 0.7, part: 'chords', inst: 'pad', center: 79,
      opts: { wave: 'sine', a: 2.0, r: 3, detune: 4, cutoff: 6000 }, legato: 1.1,
      bus: { gain: 0.8, reverb: 0.9, pan: 0.25 } },
    { name: 'fireflies', enter: 0.86, part: 'line', inst: 'bell', octave: 6, step: 0.25,
      pattern: '. . . . 5 . . . . . . 3 . . . . | . . 8 . . . . . . . . . 9 . . .',
      opts: { decay: 1.2, index: 0.9, ratio: 2 }, bus: { gain: 0.45, reverb: 0.8, delay: 0.6, pan: 0.4 } },
  ],

  sections: {
    intro: {
      chords: 'Dmaj7 Bm7 Gmaj7 Asus4', mute: ['pulse'],
      melody: 'F#5 . ~> ~ ~ ~ . . | D5 - - - - - - - | B4 - - - - - - - | E5 - - - - - . .',
    },
    a: {
      chords: 'Dmaj7 F#m7 Gmaj7 A Dmaj7 F#m7 Gmaj7 A',
      melody: `A4 - - - F#5 - E5 - | C#5 - - - - - A4 - | B4 - D5 - F#5 - - - | E5 - - - - - - -
               A4 - - - F#5 - A5 - | E5 - - - C#5 - - - | D5 - - - B4 - D5 - | C#5 - - - - - . .`,
    },
    b: {
      chords: 'Bm7 Gmaj7 Dmaj7 A Bm7 Gmaj7 Em7 Asus4',
      melody: `*D6 - - - - - B5 - | A5 - - - F#5 - - - | E5 - F#5 - A5 - - - | E5 - - - - - . .
               *D6 - - - - - C#6 - | B5 - - - A5 - F#5 - | G5 - - - E5 - - - | *A5 - - - - - - -`,
    },
    drift: {
      chords: 'Gmaj7 % Dmaj7 %',
      melody: `~> ~ ~ ~ ~ ~ ~ ~ | . . B5 - A5 - F#5 - | . . ~< ~ ~ ~ ~ ~ | . . A5 - - - . .`,
    },
    outro: {
      chords: 'Gmaj7 A Dmaj7 Dmaj7', mute: ['bells'],
      melody: 'F#5 - - - - - - - | E5 - - - C#5 - - - | D5 - - - - - - - | . . ~< ~ ~ ~ . .',
    },
  },
  form: ['intro', 'a', 'b', 'a', 'drift', 'b', 'outro'],
};
