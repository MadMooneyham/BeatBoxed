// Swan Lake: a classic, as darksynth. Tchaikovsky's swan theme exactly as he wrote it (Swan Lake, Act II,
// 1876, public domain), B minor, 112 BPM. It turns darker each time round:
//   a harp and trembling strings; the theme on an oboe; the theme again on a synth with a half-time beat; a
//   build; the drop (a driving sixteenth bass, a gated snare, the theme on a big saw lead); a second drop an
//   octave down on an overdriven guitar with power chords; a held, turning breakdown; a build that speeds up;
//   the last drop with a choir and the strings an octave up.
// Format: see DESIGN.md "Song files".

const OBOE = { inst: 'flute', opts: {}, with: [{ inst: 'strings', gain: 0.3, opts: { a: 0.05, r: 0.5, cutoff: 3000 } }, { inst: 'pluck', gain: 0.3, opts: { cutoff: 2000, decay: 0.3 } }] };
const SYNTH = { inst: 'lead', opts: { cutoff: 2600, vibrato: 10 },
  with: [{ inst: 'brass', gain: 0.35, opts: { cutoff: 2800, a: 0.02, r: 0.2 } }, { inst: 'pluck', octave: -1, gain: 0.3, opts: { cutoff: 1400, decay: 0.2 } }] };
const BIG = { inst: 'lead', opts: { cutoff: 3600, vibrato: 6, voices: [['sawtooth', -12], ['sawtooth', 12], ['square', 0]] },
  with: [{ inst: 'supersaw', gain: 0.35, opts: { cutoff: 3400, detune: 18 } }, { inst: 'strings', gain: 0.3, opts: { a: 0.03, r: 0.5, cutoff: 4500 } },
         { inst: 'bell', octave: 1, gain: 0.15, opts: { decay: 1, index: 1, ratio: 2 } }] };
const GUITAR = { inst: 'guitar', opts: { drive: 1, bright: 0.7, decay: 2, gain: 0.6 },
  with: [{ inst: 'lead', gain: 0.25, opts: { cutoff: 1800 } }, { inst: 'guitar', octave: 1, gain: 0.3, opts: { drive: 0.6, bright: 0.6, gain: 0.5 } }] };
const PIANO = { inst: 'piano', opts: { gain: 0.85, r: 0.5 }, with: [{ inst: 'strings', gain: 0.3, opts: { a: 0.1, r: 0.8, cutoff: 3000 } }] };

// Tchaikovsky's theme (each of his quarter notes is a beat: two eighth steps); the long notes are held
const SWAN = 'F#5 = = = B4 C#5 D5 E5 | F#5 - - D5 F#5 - - D5 | F#5 - - B4 D5 B4 G4 D5 | B4 = = = = = = = | ';
const SWAN_BIG = 'D5+F#5 = = = B4 C#5 D5 E5 | F#5 - - D5 F#5 - - D5 | F#5 - - B4 D5 B4 G4 D5 | B4+D5 = = = = = = = | ';   // chords at each end
const SWAN_LOW = 'B3+F#4 = = = B3 C#4 D4 E4 | F#4 - - D4 F#4 - - D4 | F#4 - - B3 D4 B3 G3 D4 | B3+F#4 = = = = = = = | '; // an octave down, power chords
const SWAN_UP = 'F#6 - - - B5 C#6 D6 E6 F#6 - - D6 F#6 - - D6 F#6 - - B5 D6 B5 G5 D6 B5 - - - - - - -';             // (the strings, an octave up)
const CHORDS = 'Bm D Bm,G Bm';

export default {
  format: 1,
  id: 'swan-lake',
  title: 'Swan Lake',
  after: 'Pyotr Ilyich Tchaikovsky, Swan Lake (1876)',
  genre: 'Darksynth',
  vibe: 'The swans at midnight, the lake turning black',
  bpm: 112,
  key: 'B minor',
  theme: { scene: 'eclipse', hues: [230, 290], corona: 265 },
  duck: 0.4,
  delay: { beats: 0.75, feedback: 0.45 },
  lead: { ...BIG, bus: { reverb: 0.4, delay: 0.3 } },

  layers: [
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 59, legato: 1.05,
      opts: { cutoff: 1200, a: 0.5, r: 1.4, detune: 14 }, bus: { gain: 0.55, reverb: 0.6 } },
    // the opening: a harp and trembling strings
    { name: 'harp', core: true, only: ['intro', 'theme', 'outro'], part: 'line', inst: 'pluck', octave: 4,
      pattern: '1 3 5 8 10 8 5 3 1 3 5 8 10 8 5 3', opts: { cutoff: 2600, decay: 0.4 }, bus: { gain: 0.45, reverb: 0.6, pan: -0.2 } },
    { name: 'tremolo', core: true, only: ['intro', 'theme', 'breakdown', 'outro'], part: 'chords', inst: 'strings', center: 62,
      pattern: 'x.x.x.x.x.x.x.x.', legato: 0.9, opts: { a: 0.02, r: 0.15, cutoff: 3000, vibrato: 6 }, bus: { gain: 0.4, reverb: 0.6, pan: 0.2 } },
    { name: 'kick', enter: 0.15, skip: ['intro', 'theme', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, theme2: { kick: 'x.......x.......' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 120, end: 42, decay: 0.4, click: 0.3 } } }, bus: { gain: 1, reverb: 0.06 } },
    // the drive: sixteenths, the octave accenting
    { name: 'bass', enter: 0.15, skip: ['intro', 'theme', 'breakdown', 'outro'], part: 'line', inst: 'bass', octave: 1,
      pattern: { default: '1 1 8 1 1 1 8 1 1 1 8 1 1 8 1 8', theme2: '1 . 1 . 1 . 1 . 1 . 1 . 1 . 8 .' },
      opts: { cutoff: 700, q: 6, blip: 3, sustain: 0.4 }, legato: 0.7, bus: { gain: 0.85, reverb: 0.05 } },
    { name: 'growl', enter: 0.35, only: ['drop2'], part: 'line', inst: 'reese', octave: 1, step: 0.5,
      pattern: '1 - - - - - - - 1 - - - 5 - 8 -', opts: { cutoff: 900, rate: 1.2, detune: 18 }, bus: { gain: 0.45, reverb: 0.1 } },
    // a big gated snare (the reverb cut short), hats, tom fills
    { name: 'drums', enter: 0.32, skip: ['intro', 'theme', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', open: '..o...o...o...o.' },
                 theme2: { snare: '........x.......', hat: '..x...x...x...x.' },
                 build: { snare: 'x...x...x...x...', hat: 'x.x.x.x.x.x.x.x.' } },
      fill: { snare: 'x.x.............', tomH: '....x.x.........', tomM: '........x.x.....', tomL: '............x.xX' },
      kit: { snare: { inst: 'snare', gain: 0.85, opts: { decay: 0.3 } }, hat: { inst: 'hat', gain: 0.35 }, open: { inst: 'hat', gain: 0.55 },
             tomH: { inst: 'tom', gain: 0.7, opts: { pitch: 200 } }, tomM: { inst: 'tom', gain: 0.7, opts: { pitch: 140 } },
             tomL: { inst: 'tom', gain: 0.75, opts: { pitch: 90 } } },
      bus: { gain: 0.95, reverb: 0.45 } },
    { name: 'arp', enter: 0.5, skip: ['intro', 'theme', 'breakdown', 'outro'], part: 'line', inst: 'pluck', octave: 5,
      pattern: '1 5 8 5 1 5 8 5 1 5 8 10 8 5 3 5', opts: { cutoff: 1600, decay: 0.12 }, bus: { gain: 0.35, reverb: 0.3, delay: 0.5, pan: -0.3 } },
    { name: 'brass', enter: 0.7, only: ['drop', 'build'], part: 'chords', inst: 'brass', center: 62, pattern: 'x.......x.......', legato: 0.95,
      opts: { cutoff: 3000, a: 0.05, r: 0.4, vibrato: 4 }, bus: { gain: 0.45, reverb: 0.5, pan: 0.25 } },
    { name: 'choir', enter: 0.6, only: ['final', 'breakdown'], part: 'chords', inst: 'choir', center: 66, legato: 1.05,
      opts: { vowel: 'ah', a: 0.4, r: 1 }, bus: { gain: 0.55, reverb: 0.8 } },
    { name: 'octave', enter: 0.45, only: ['final'], part: 'riff', inst: 'strings', step: 0.5, legato: 1, pattern: SWAN_UP,
      opts: { a: 0.05, r: 0.6, cutoff: 5200, vibrato: 12 }, bus: { gain: 0.42, reverb: 0.6, pan: 0.15 } },
    { name: 'sparkle', enter: 0.86, skip: ['intro', 'theme'], part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '8 . . 5 . . 3 .',
      opts: { decay: 1.4, index: 1.4, ratio: 2 }, bus: { gain: 0.3, reverb: 0.7, delay: 0.5 } },
  ],

  sections: {
    intro: {
      chords: 'Bm G Em F#', lead: OBOE,
      melody: 'B4 = = = = = . . | ~> ~ ~ ~ . . . . | D5 = = = = = . . | ~< ~ ~ ~ . . . . | ',
    },
    theme: { chords: `${CHORDS} ${CHORDS}`, lead: OBOE, melody: SWAN + SWAN },          // the oboe
    theme2: { chords: `${CHORDS} ${CHORDS}`, lead: SYNTH, melody: SWAN + SWAN },        // a synth, the beat in half time
    build: {
      chords: 'G A F# F#', lead: SYNTH, fx: { riser: 4 },
      melody: 'B4 . D5 . E5 . F#5 . | C#5 . E5 . F#5 . A5 . | F#5 = = = = = = = | F#5 . F#5 . F#5 F#5 F#5 F#5 | ',
    },
    drop: { chords: `${CHORDS} ${CHORDS}`, lead: BIG, melody: SWAN_BIG + SWAN_BIG, fx: { crash: true, impact: true } },
    drop2: { chords: `${CHORDS} ${CHORDS}`, lead: GUITAR, melody: SWAN_LOW + SWAN_LOW, fx: { crash: true } },   // an octave down, overdriven
    breakdown: {
      chords: 'G % Em % F# % Bm %', lead: PIANO, fx: { down: true },
      melody: `D5 = = = = = = = | . . . . . . . . | ~> ~ ~ ~ ~ ~ . . | B4 = = = = = = = |
               C#5 = = = = = = = | . . . . . . . . | ~< ~ ~ ~ ~ ~ . . | B4 = = = = = . . | `,
    },
    build2: { extends: 'build', bpm: [112, 120] },
    final: { extends: 'drop' },                                           // a choir, the strings an octave up
    outro: {
      chords: 'Bm G Em Bm', lead: OBOE,
      melody: 'F#5 = = = = = = = | . . . . . . . . | ~> ~ ~ ~ . . . . | B4 = = = = = . . | ',
    },
  },
  form: ['intro', 'theme', 'theme2', 'build', 'drop', 'drop2', 'breakdown', 'build2', 'final', 'outro'],
};
