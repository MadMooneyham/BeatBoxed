// Neon Causeway: synthwave. Night drive over water, A minor, 104 BPM.
// A big gated snare and tom fills, synth brass, a plucked arp; a pre-chorus climb with a riser, and the last
// chorus a whole step up.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'neon-causeway',
  title: 'Neon Causeway',
  drums: 'tr808',
  genre: 'Synthwave',
  vibe: 'Night drive, chrome and sodium lights',
  bpm: 104,
  key: 'A minor',
  theme: { scene: 'eclipse', hues: [300, 190], corona: 320 },   // the scene, its colours (HSL hues)
  duck: 0.35,                                    // the sidechain pump: layers dip under each kick
  delay: { beats: 0.75, feedback: 0.42 },
  lead: { with: [{ inst: 'brass', gain: 0.35, opts: { cutoff: 2500, a: 0.02, r: 0.2 } }, { inst: 'pluck', octave: -1, gain: 0.35, opts: { cutoff: 1500, decay: 0.2 } }, { inst: 'pad', gain: 0.25, opts: { cutoff: 2200, a: 0.02, r: 0.4, detune: 12 } }],   // (voices doubling the tune)
          inst: 'lead', opts: { cutoff: 2400, vibrato: 14 }, bus: { reverb: 0.35, delay: 0.3, chorus: 0.3 } },

  layers: [
    // core: always playing
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 60, root: 2,
      opts: { cutoff: 1300, a: 0.3, r: 1.0, detune: 11 }, bus: { gain: 0.9, reverb: 0.4 } },
    { name: 'clock', core: true, part: 'drums', pattern: { hat: 'x.x.x.x.x.x.x.x.' },
      kit: { hat: { inst: 'hat', gain: 0.45 } }, bus: { gain: 0.8, reverb: 0.1, pan: 0.2 } },
    // the rest enter as fullness rises
    { name: 'bass', enter: 0.15, part: 'line', inst: 'bass', octave: 1,
      pattern: '1 . 8 . 1 . 8 . 1 . 8 . 1 . 8 .', opts: { cutoff: 420, q: 5 }, bus: { gain: 1, reverb: 0.05 } },
    { name: 'drums', enter: 0.32, part: 'drums',
      pattern: {
        default: { kick: 'x...x...x...x...', snare: '....x.......x...' },
        bridge: { kick: 'x.......x.......', snare: '........x.......' },
        chorus: { kick: 'x...x...x...x...', snare: '....x.......x..g' },
        pre: { kick: 'x...x...x...x...', snare: '....x.......x...', tomL: 'x.......x.......' },
      },
      fill: { snare: 'x.x.............', tomH: '....x.x.........', tomM: '........x.x.....', tomL: '............x.x.' },
      kit: { kick: { inst: 'kick', gain: 1 }, snare: { inst: 'snare', gain: 0.8, opts: { decay: 0.25 } },
             tomH: { inst: 'tom', gain: 0.7, opts: { pitch: 210 } }, tomM: { inst: 'tom', gain: 0.7, opts: { pitch: 150 } },
             tomL: { inst: 'tom', gain: 0.7, opts: { pitch: 95 } } },
      bus: { gain: 0.95, reverb: 0.4 } },
    { name: 'arp', enter: 0.5, part: 'line', inst: 'pluck', octave: 4,
      pattern: '1 3 5 8 5 3 1 3 5 8 10 8 5 3 5 8', opts: { cutoff: 1100, decay: 0.15 },
      bus: { gain: 0.7, reverb: 0.25, delay: 0.45, pan: -0.25 } },
    { name: 'brass', enter: 0.7, part: 'chords', inst: 'brass', center: 64, pattern: 'x.......x.......', legato: 0.95,
      opts: { cutoff: 4500, a: 0.06, r: 0.4, vibrato: 4 }, bus: { gain: 0.5, reverb: 0.45, pan: 0.25, chorus: 0.3 } },
    { name: 'shimmer', enter: 0.86, part: 'line', inst: 'bell', octave: 5, step: 0.5,
      pattern: '8 . . . 10 . . . 12 . . . 10 . 9 .', opts: { decay: 2.4, index: 1.6 },
      bus: { gain: 0.5, reverb: 0.7, delay: 0.5, pan: 0.3 } },
    { name: 'sparkle', enter: 0.86, part: 'drums',
      pattern: { hat: '..o...o...o...o.', clap: '....x.......x...' },
      kit: { hat: { inst: 'hat', gain: 0.5 }, clap: { inst: 'clap', gain: 0.5 } },
      bus: { gain: 0.7, reverb: 0.4, pan: -0.15 } },
  ],

  // One chord per bar ('%' repeats the last). Melody: one token per `step` beats (0.5 = eighths):
  // a note (E5), '*' + note for the black keys, '-' holds, '.' rests, '~>' / '~<' a knob turn, '~' keeps turning.
  sections: {
    intro: {
      chords: 'Am F C G', mute: ['drums'],
      melody: 'A4 - - - - - - - | C5 . ~> ~ ~ ~ . . | E5 - - - - - - - | D5 - - - B4 - - -',
    },
    verse: {
      chords: 'Am F C G Am F C G',
      melody: `A4 - C5 - E5 - D5 C5 | C5 - - - A4 - G4 A4 | G4 - E4 - G4 - C5 - | B4 - - - D5 - . .
               A4 - C5 - E5 - G5 - | F5 - E5 - C5 - A4 - | G4 - C5 - E5 - D5 C5 | D5 - - - - - . .`,
    },
    verse2: {
      extends: 'verse',
      melody: `E5 - A5 - C6 - B5 A5 | F5 - - - A5 - C6 - | G5 - E5 - C5 - E5 - | D5 - - - G5 - . .
               C6 - B5 - A5 - E5 - | F5 - A5 - C6 - A5 - | G5 - C6 - E5 - G5 - | B5 - - - - - . .`,
    },
    pre: {
      chords: 'Dm Em F G', fx: { riser: 2 },
      melody: 'D5 - F5 - A5 - - - | E5 - G5 - B5 - - - | F5 - A5 - C6 - - - | D6 - - - B5 - . .',
    },
    chorus: {
      chords: 'F G Em Am F G Am Am', fx: { crash: true },
      melody: `*A5 - - - G5 - F5 - | G5 - - - D5 - E5 F5 | E5 - - - B4 - E5 - | C5 - - - - - . .
               *A5 - - - G5 - F5 - | G5 - B5 - D6 - - - | *C6 - - - B5 - A5 - | E5 - - - - - . .`,
    },
    bridge: {
      chords: 'Dm Am Dm E', fx: { down: true },
      melody: `D5 - - - F5 - A5 - | ~> ~ ~ ~ ~ ~ . . | F5 - - - E5 - D5 - | . . ~> ~ ~ ~ . .`,
    },
    chorusfinal: { extends: 'chorus', transpose: 2, fx: { crash: true, impact: true } },
    outro: {
      chords: 'Am F G Am', mute: ['arp'], transpose: 2,
      melody: 'E5 . ~< ~ ~ ~ . . | C5 - - - A4 - - - | B4 - - - D5 - - - | *A5 - - - - - - -',
    },
  },
  form: ['intro', 'verse', 'pre', 'chorus', 'verse2', 'pre', 'chorus', 'bridge', 'chorus', 'chorusfinal', 'outro'],
};
