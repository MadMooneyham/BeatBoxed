// Neon Causeway: synthwave. Night drive over water, A minor, 104 BPM.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'neon-causeway',
  title: 'Neon Causeway',
  genre: 'Synthwave',
  vibe: 'Night drive, chrome and sodium lights',
  bpm: 104,
  key: 'A minor',
  theme: { scene: 'eclipse', hues: [300, 190], corona: 320 },   // the scene, its colours (HSL hues)
  duck: 0.35,                                    // the sidechain pump: layers dip under each kick
  delay: { beats: 0.75, feedback: 0.42 },
  lead: { inst: 'lead', opts: { cutoff: 3000, vibrato: 14 }, bus: { reverb: 0.35, delay: 0.3 } },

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
      },
      kit: { kick: { inst: 'kick', gain: 1 }, snare: { inst: 'snare', gain: 0.8, opts: { decay: 0.25 } } },
      bus: { gain: 0.95, reverb: 0.35 } },
    { name: 'arp', enter: 0.5, part: 'line', inst: 'pluck', octave: 4,
      pattern: '1 3 5 8 5 3 1 3 5 8 10 8 5 3 5 8', opts: { cutoff: 1100, decay: 0.15 },
      bus: { gain: 0.7, reverb: 0.25, delay: 0.45, pan: -0.25 } },
    { name: 'shimmer', enter: 0.7, part: 'line', inst: 'bell', octave: 5, step: 0.5,
      pattern: '8 . . . 10 . . . 12 . . . 10 . 9 .', opts: { decay: 2.4, index: 1.6 },
      bus: { gain: 0.55, reverb: 0.7, delay: 0.5, pan: 0.3 } },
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
    chorus: {
      chords: 'F G Em Am F G Am Am',
      melody: `*A5 - - - G5 - F5 - | G5 - - - D5 - E5 F5 | E5 - - - B4 - E5 - | C5 - - - - - . .
               *A5 - - - G5 - F5 - | G5 - B5 - D6 - - - | *C6 - - - B5 - A5 - | E5 - - - - - . .`,
    },
    bridge: {
      chords: 'Dm Am Dm E',
      melody: `D5 - - - F5 - A5 - | ~> ~ ~ ~ ~ ~ . . | F5 - - - E5 - D5 - | . . ~> ~ ~ ~ . .`,
    },
    outro: {
      chords: 'Am F G Am', mute: ['arp'],
      melody: 'E5 . ~< ~ ~ ~ . . | C5 - - - A4 - - - | B4 - - - D5 - - - | *A5 - - - - - - -',
    },
  },
  form: ['intro', 'verse', 'chorus', 'verse', 'chorus', 'bridge', 'chorus', 'outro'],
};
