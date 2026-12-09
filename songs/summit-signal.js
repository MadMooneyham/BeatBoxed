// Summit Signal: trance. Arms up at the top of the climb, B minor, 138 BPM.
// A supersaw lead and gated saws, a plucked arp, a choir in the breakdown; snare-roll builds with risers,
// and the last chorus lifts a whole step.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'summit-signal',
  title: 'Summit Signal',
  drums: 'tr909',
  genre: 'Trance',
  vibe: 'Arms up at the top of the climb',
  bpm: 138,
  key: 'B minor',
  theme: { scene: 'tunnel', hues: [190, 245], corona: 200 },
  duck: 0.5,                                    // the sidechain pump: layers dip under each kick
  delay: { beats: 0.75, feedback: 0.45 },
  lead: { with: [{ inst: 'pluck', gain: 0.4, opts: { cutoff: 2400, decay: 0.15 } }, { inst: 'lead', octave: -1, gain: 0.3, opts: { cutoff: 2000, vibrato: 6 } }, { inst: 'bell', octave: 1, gain: 0.22, opts: { decay: 1.2, index: 1, ratio: 2 } }],   // (voices doubling the tune)
          inst: 'supersaw', opts: { cutoff: 4000, detune: 24 }, bus: { reverb: 0.4, delay: 0.3 } },

  layers: [
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 62,
      opts: { cutoff: 1400, a: 0.5, r: 1.2, detune: 12 }, legato: 1.05, bus: { gain: 0.7, reverb: 0.55 } },
    { name: 'kick', core: true, part: 'drums', pattern: { default: { kick: 'x...x...x...x...' }, build: { kick: 'x...x...x...x...' } },
      kit: { kick: { inst: 'kick', gain: 0.95, opts: { start: 150, end: 46, decay: 0.3, click: 0.3 } } }, bus: { gain: 1, reverb: 0.05 } },
    { name: 'bass', enter: 0.15, part: 'line', inst: 'bass', octave: 1, pattern: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1',
      opts: { cutoff: 500, q: 3, blip: 3, sustain: 0.5 }, legato: 0.6, bus: { gain: 0.9, reverb: 0.05 } },
    { name: 'hats', enter: 0.32, part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.', clap: '....x.......x...' },
                 build: { snare: 'x...x...x...x...', closed: 'x.x.x.x.x.x.x.x.' } },
      fill: { snare: 'x.x.x.x.xxxxXXXX', open: '..o...o.........' },
      kit: { open: { inst: 'hat', gain: 0.75 }, closed: { inst: 'hat', gain: 0.35 }, clap: { inst: 'clap', gain: 0.65 },
             snare: { inst: 'snare', gain: 0.55, opts: { decay: 0.12, freq: 2000 } } },
      bus: { gain: 0.9, reverb: 0.3 } },
    { name: 'arp', enter: 0.5, part: 'line', inst: 'pluck', octave: 4, pattern: '1 5 8 5 10 5 8 5 1 5 8 5 12 5 8 5',
      opts: { cutoff: 1500, decay: 0.12 }, bus: { gain: 0.55, reverb: 0.35, delay: 0.5, pan: -0.2 } },
    { name: 'choir', enter: 0.5, only: ['breakdown', 'b'], part: 'chords', inst: 'choir', center: 66, legato: 1.05,
      opts: { vowel: 'ah', a: 0.6, r: 1.2 }, bus: { gain: 0.6, reverb: 0.75 } },
    { name: 'gate', enter: 0.7, part: 'chords', inst: 'supersaw', center: 69, pattern: 'x.x.x.x.x.x.x.x.', legato: 0.45,
      opts: { cutoff: 3000, a: 0.005, r: 0.08 }, bus: { gain: 0.45, reverb: 0.4, pan: 0.2 } },
    { name: 'lift', enter: 0.86, part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '8 . 12 . 10 . 12 .',
      opts: { decay: 1.2, index: 1.2, ratio: 2 }, bus: { gain: 0.4, reverb: 0.7, delay: 0.5 } },
  ],

  sections: {
    intro: {
      chords: 'Bm % G % D % A %', mute: ['hats', 'gate'],
      melody: `B4 - - - - - - - | . . . . . . . . | D5 - - - - - - - | . . ~> ~ ~ ~ . .
               F#5 - - - - - - - | . . . . . . . . | E5 - - - - - - - | C#5 . ~< ~ ~ ~ . .`,
    },
    a: {
      chords: 'Bm G D A Bm G D A',
      melody: `F#5 . B5 . F#5 . D5 . | G5 . B5 . D6 - B5 . | A5 . F#5 . D5 . F#5 . | E5 - - - C#5 - . .
               F#5 . B5 . F#5 . D6 . | E6 - D6 - B5 - G5 . | A5 . D6 . F#5 . A5 . | C#6 - - - - - . .`,
    },
    a2: {
      extends: 'a',
      melody: `D6 . B5 . F#5 . B5 . | D6 . B5 . G5 . B5 . | A5 . F#5 . A5 . D6 . | C#6 - - - A5 - . .
               B5 . D6 . F#5 . D6 . | B5 - G5 - D6 - E6 . | F#5 . A5 . D6 . F#5 . | E5 - - - C#5 - . .`,
    },
    build: {
      chords: 'Em F#m G A', mute: ['gate'], fx: { riser: 4 },
      melody: 'B5 . B5 . B5 . B5 . | C#6 . C#6 . C#6 . C#6 . | D6 . D6 . D6 . D6 . | E6 - - - - - . .',
    },
    b: {
      chords: 'G A F#m Bm G A Em F#', fx: { crash: true, impact: true },
      melody: `B5 - - - A5 - G5 - | A5 - - - E5 - - - | F#5 - - - C#6 - A5 - | B5 - - - - - . .
               *D6 - - - C#6 - B5 - | A5 - - - C#6 - E6 - | G5 - - - E5 - G5 - | F#5 - - - - - . .`,
    },
    breakdown: {
      chords: 'G % A % Bm % Bm %', mute: ['kick', 'bass', 'hats'], fx: { down: true },
      melody: `~> ~ ~ ~ ~ ~ ~ ~ | . . B5 - - - . . | . . . . . . . . | A5 - - - - - . .
               ~< ~ ~ ~ ~ ~ ~ ~ | . . F#5 - - - . . | . . . . . . . . | B5 - - - - - . .`,
    },
    bfinal: { extends: 'b', transpose: 2 },
    outro: {
      chords: 'Bm G D A', mute: ['gate', 'arp'], transpose: 2,
      melody: 'B5 - - - - - - - | G5 - - - - - - - | F#5 - - - D5 - - - | B4 - - - - - . .',
    },
  },
  form: ['intro', 'a', 'build', 'b', 'a2', 'breakdown', 'build', 'b', 'bfinal', 'outro'],
};
