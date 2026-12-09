// Tidepool Lanterns: ambient. Still water and slow light, D major, 80 BPM.
// A drone, piano drops, a choir and a string section that swell; it rises a step for the last chorus.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'tidepool-lanterns',
  title: 'Tidepool Lanterns',
  genre: 'Ambient',
  vibe: 'Still water, slow light, room to breathe',
  drums: 'studio',               // (a real drum kit, recorded: samples/kit-studio)
  bpm: 80,
  key: 'D major',
  theme: { scene: 'aurora', hues: [175, 45], corona: 40 },
  delay: { beats: 1.5, feedback: 0.5 },
  lead: { with: [{ inst: 'choir', gain: 0.35, opts: { vowel: 'oo', a: 0.15, r: 0.8 } }, { inst: 'bell', octave: 1, gain: 0.22, opts: { decay: 1.2, index: 1, ratio: 2 } }],   // (voices doubling the tune)
          inst: 'flute', opts: { a: 0.04, r: 0.9 }, bus: { reverb: 0.6, delay: 0.35 } },

  layers: [
    { name: 'drone', core: true, part: 'chords', inst: 'pad', center: 62, root: 2,
      opts: { wave: 'triangle', cutoff: 1800, a: 1.6, r: 2.5, detune: 6, sweep: true }, legato: 1.15,
      bus: { gain: 1, reverb: 0.7 } },
    { name: 'sub', enter: 0.15, part: 'line', inst: 'sub', octave: 1, step: 0.5,
      pattern: '1 - - - - - - - . . . . 5, - - -', legato: 1, bus: { gain: 0.9, reverb: 0.1 } },
    { name: 'pulse', enter: 0.32, part: 'drums',
      pattern: {
        default: { kick: 'x.........x.....', shaker: '..x...x...x...x.' },
        drift: { shaker: '..x.......x.....' },
        b: { kick: 'x.........x.....', shaker: '..x...x...x...x.', rim: '....x.......x...' },
      },
      kit: { kick: { inst: 'kick', gain: 0.55, opts: { start: 110, end: 42, decay: 0.6, click: 0.05 } },
             shaker: { inst: 'shaker', gain: 0.8 }, rim: { inst: 'rim', gain: 0.3 } },
      bus: { gain: 0.9, reverb: 0.35 } },
    { name: 'cello', enter: 0.32, only: ['b'], part: 'line', inst: 'strings', octave: 2, step: 1, pattern: '1 - - 5',
      legato: 1, opts: { a: 0.5, r: 1.2, cutoff: 1500, vibrato: 7 }, bus: { gain: 0.7, reverb: 0.5 } },
    { name: 'piano', enter: 0.5, part: 'line', inst: 'piano', octave: 4, step: 0.5,
      pattern: '1 . 5 . 9 . 5 . 8 . . . 3 . . .', opts: { gain: 0.5, r: 0.6 },
      bus: { gain: 0.65, reverb: 0.65, delay: 0.5, pan: -0.25 } },
    { name: 'choir', enter: 0.7, part: 'chords', inst: 'choir', center: 74, legato: 1.1,
      opts: { vowel: 'oo', a: 1.4, r: 2.5 }, bus: { gain: 0.7, reverb: 0.9, pan: 0.2 } },
    { name: 'strings', enter: 0.86, part: 'chords', inst: 'strings', center: 79, legato: 1.1,
      opts: { a: 1.8, r: 2.5, cutoff: 4000, vibrato: 6 }, bus: { gain: 0.55, reverb: 0.85, chorus: 0.2 } },
    { name: 'fireflies', enter: 0.86, part: 'line', inst: 'bell', octave: 6, step: 0.25,
      pattern: '. . . . 5 . . . . . . 3 . . . . | . . 8 . . . . . . . . . 9 . . .',
      opts: { decay: 1.2, index: 0.9, ratio: 2 }, bus: { gain: 0.4, reverb: 0.8, delay: 0.6, pan: 0.4 } },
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
    a2: {   // the verse again, higher, a new line over it
      extends: 'a',
      melody: `F#5 - - - A5 - - - | C#6 - - - A5 - - - | B5 - - - G5 - - - | E5 - - - - - . .
               D5 - - - F#5 - A5 - | C#6 - - - E5 - - - | D5 - B4 - D5 - G5 - | A5 - - - - - . .`,
    },
    b: {
      chords: 'Bm7 Gmaj7 Dmaj7 A Bm7 Gmaj7 Em7 Asus4',
      melody: `*D6 - - - - - B5 - | A5 - - - F#5 - - - | E5 - F#5 - A5 - - - | E5 - - - - - . .
               *D6 - - - - - C#6 - | B5 - - - A5 - F#5 - | G5 - - - E5 - - - | *A5 - - - - - - -`,
    },
    drift: {
      chords: 'Gmaj7 % Dmaj7 %', fx: { down: true },
      melody: `~> ~ ~ ~ ~ ~ ~ ~ | . . B5 - A5 - F#5 - | . . ~< ~ ~ ~ ~ ~ | . . A5 - - - . .`,
    },
    swell: {   // the tide coming in
      chords: 'Em7 Gmaj7 Asus4 A', fx: { riser: 4 },
      melody: 'E5 - - - G5 - - - | B5 - - - D6 - - - | E5 - - - A5 - - - | C#6 - - - - - . .',
    },
    bfinal: { extends: 'b', transpose: 2, fx: { crash: true } },
    outro: {
      chords: 'Gmaj7 A Dmaj7 Dmaj7', mute: ['piano'], transpose: 2,
      melody: 'F#5 - - - - - - - | E5 - - - C#5 - - - | D5 - - - - - - - | . . ~< ~ ~ ~ . .',
    },
  },
  form: ['intro', 'a', 'b', 'drift', 'a2', 'b', 'swell', 'bfinal', 'outro'],
};
