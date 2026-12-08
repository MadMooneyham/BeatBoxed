// Ode to Joy: a classic, as happy hardcore. Beethoven's tune exactly as he wrote it (the Ninth Symphony's
// finale, 1824, public domain), D major, 170 BPM. A lone piano plays it first; then a snare-roll build, and the
// drop bounces: a hard four-on-the-floor kick, an offbeat bass, supersaw stabs on the off-beats, the tune on a
// supersaw. A piano breakdown with a choir, a second build, and the last drop a step up.
// Format: see DESIGN.md "Song files".

const PIANO = { inst: 'piano', opts: { gain: 0.85, r: 0.3 }, with: [{ inst: 'strings', gain: 0.25, opts: { a: 0.1, r: 0.6, cutoff: 3000 } }] };
const SAW = { inst: 'supersaw', opts: { cutoff: 4200, detune: 22 },
  with: [{ inst: 'piano', gain: 0.45, opts: { gain: 0.8 } }, { inst: 'lead', octave: -1, gain: 0.3, opts: { cutoff: 2400, vibrato: 6 } }, { inst: 'bell', octave: 1, gain: 0.22, opts: { decay: 1.2, index: 1, ratio: 2 } }] };

export default {
  format: 1,
  id: 'ode-to-joy',
  title: 'Ode to Joy',
  after: 'Ludwig van Beethoven, Symphony No. 9 (1824)',
  genre: 'Happy hardcore',
  vibe: 'Beethoven, hands in the air, bouncing',
  bpm: 170,
  key: 'D major',
  theme: { scene: 'eclipse', hues: [320, 55], corona: 50 },
  duck: 0.45,
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { ...SAW, bus: { reverb: 0.35, delay: 0.25 } },

  layers: [
    // core: the piano's chords and a soft pad
    { name: 'piano', core: true, part: 'chords', inst: 'piano', center: 62, pattern: 'x...x...x...x...', legato: 0.95,
      opts: { gain: 0.5 }, bus: { gain: 0.75, reverb: 0.4 } },
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 66, legato: 1.05,
      opts: { cutoff: 2400, a: 0.4, r: 1.2, detune: 12 }, bus: { gain: 0.55, reverb: 0.6 } },
    // the drop
    { name: 'kick', enter: 0.15, skip: ['intro', 'theme', 'breakdown'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, build: { kick: 'x...x...x...x...' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 170, end: 52, decay: 0.24, click: 0.45 } } }, bus: { gain: 1, reverb: 0.05 } },
    { name: 'bass', enter: 0.25, skip: ['intro', 'theme', 'breakdown', 'build'], part: 'line', inst: 'bass', octave: 2,
      pattern: '. . 1 . . . 1 . . . 1 . . . 8 .', opts: { cutoff: 900, q: 4, blip: 3, sustain: 0.5 }, legato: 0.6,
      bus: { gain: 0.85, reverb: 0.05 } },
    { name: 'hats', enter: 0.32, skip: ['intro', 'breakdown'], part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', clap: '....x.......x...', shaker: 'x.x.x.x.x.x.x.x.' },
                 theme: { shaker: '..x...x...x...x.' }, build: { snare: 'x...x...x...x...', shaker: 'x.x.x.x.x.x.x.x.' } },
      fill: { snare: 'x.x.x.x.xxxxXXXX', open: '..o...o.........' },
      kit: { open: { inst: 'hat', gain: 0.7 }, clap: { inst: 'clap', gain: 0.7 }, shaker: { inst: 'shaker', gain: 0.5 },
             snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.12, freq: 2100 } } },
      bus: { gain: 0.9, reverb: 0.25 } },
    { name: 'stabs', enter: 0.5, only: ['drop'], part: 'chords', inst: 'supersaw', center: 69, pattern: '..x...x...x...x.', legato: 0.35,
      opts: { cutoff: 3600, a: 0.004, r: 0.08 }, bus: { gain: 0.42, reverb: 0.4, pan: 0.2 } },
    { name: 'arp', enter: 0.6, skip: ['intro', 'breakdown'], part: 'line', inst: 'pluck', octave: 5,
      pattern: '1 5 8 5 10 8 5 8 1 5 8 12 10 8 5 3', opts: { cutoff: 2200, decay: 0.1 },
      bus: { gain: 0.35, reverb: 0.35, delay: 0.45, pan: -0.3 } },
    { name: 'choir', enter: 0.7, only: ['breakdown', 'drop'], part: 'chords', inst: 'choir', center: 67, legato: 1.05,
      opts: { vowel: 'ah', a: 0.4, r: 1 }, bus: { gain: 0.5, reverb: 0.75 } },
    { name: 'strings', enter: 0.8, only: ['drop', 'breakdown'], part: 'chords', inst: 'strings', center: 74, legato: 1.05,
      opts: { a: 0.3, r: 1, cutoff: 4500, vibrato: 8 }, bus: { gain: 0.42, reverb: 0.65, chorus: 0.2 } },
    { name: 'sparkle', enter: 0.86, part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '8 . 12 . 10 . 12 .',
      opts: { decay: 1.2, index: 1.2, ratio: 2 }, bus: { gain: 0.35, reverb: 0.7, delay: 0.5 } },
  ],

  // step: 0.5 (eighths): each of Beethoven's quarter notes is a beat
  sections: {
    intro: {
      chords: 'D A D A', lead: PIANO,
      melody: 'D5 - - - - - . . | ~> ~ ~ ~ . . . . | F#5 - - - - - . . | ~< ~ ~ ~ . . . .',
    },
    theme: {   // the tune on a lone piano: twice, the middle, home again
      chords: 'D A D A D A D D A D A A D A D D', lead: PIANO,
      melody: `F#5 - F#5 - G5 - A5 - | A5 - G5 - F#5 - E5 - | D5 - D5 - E5 - F#5 - | F#5 - - E5 E5 - - - |
               F#5 - F#5 - G5 - A5 - | A5 - G5 - F#5 - E5 - | D5 - D5 - E5 - F#5 - | E5 - - D5 D5 - - - |
               E5 - E5 - F#5 - D5 - | E5 - F#5 G5 F#5 - D5 - | E5 - F#5 G5 F#5 - E5 - | D5 - E5 - A4 - - - |
               F#5 - F#5 - G5 - A5 - | A5 - G5 - F#5 - E5 - | D5 - D5 - E5 - F#5 - | E5 - - D5 D5 - - -`,
    },
    build: {
      chords: 'G % A %', lead: PIANO, fx: { riser: 4 },
      melody: 'D5 . D5 . G5 . G5 . | B5 . B5 . G5 . G5 . | C#5 . C#5 . E5 . E5 . | A5 . A5 . A5 - . .',
    },
    drop: { extends: 'theme', lead: SAW, fx: { crash: true, impact: true } },   // the same tune, bouncing
    breakdown: {
      chords: 'G % D % G % A %', lead: PIANO, fx: { down: true },
      melody: `B5 - - - - - - - | . . . . . . . . | ~> ~ ~ ~ ~ ~ . . | A5 - - - - - - - |
               G5 - - - - - - - | . . . . . . . . | ~< ~ ~ ~ ~ ~ . . | E5 - - - - - . .`,
    },
    final: { extends: 'drop', transpose: 2 },   // a step up
    outro: {
      chords: 'G A D D', lead: PIANO, transpose: 2, mute: ['stabs', 'arp'],
      melody: 'F#5 - - - E5 - - - | D5 - - - - - - - | . . . . . . . . | ~> ~ ~ ~ . . . .',
    },
  },
  form: ['intro', 'theme', 'build', 'drop', 'breakdown', 'build', 'final', 'outro'],
};
