// Swan Lake: a classic, as darksynth. Tchaikovsky's swan theme exactly as he wrote it (Swan Lake, Act II,
// 1876, public domain), B minor, 112 BPM. It turns darker each time round:
//   a dark sequence and ghostly voices; the theme on a haunting saw; again on an analog lead with a half-time beat;
//   a build; the drop (a distorted sixteenth bass, a gated snare, the theme on a huge driven saw over brass); a
//   second drop an octave down on metal guitar power chords; a breakdown on a horror-film piano; a build that
//   speeds up; the last drop with a choir and a saw an octave up.
// Format: see DESIGN.md "Song files".

// the haunting voice: a few saws sliding into each note, a ghostly choir under them
const WRAITH = { inst: 'supersaw', opts: { cutoff: 1900, voices: 5, detune: 10, bend: -60, bendTime: 0.15, a: 0.04, r: 0.6 }, sparkle: false,
  with: [{ inst: 'choir', gain: 0.45, opts: { vowel: 'oo', a: 0.1, r: 0.6 } }] };
// the theme on an analog lead, an analog brass under it
const ANALOG = { inst: 'supersaw', opts: { cutoff: 2800, voices: 7, detune: 14, env: 2, drive: 1, bend: -40, r: 0.3 }, sparkle: false,
  with: [{ inst: 'brass', octave: -1, gain: 0.35, opts: { cutoff: 2200, a: 0.04, r: 0.3 } }] };
// the drop: a huge driven saw sliding into its notes, brass an octave down
const BIG = { inst: 'supersaw', opts: { cutoff: 2500, voices: 11, detune: 26, env: 1.6, drive: 1.6, sub: 0.3, bend: -50, r: 0.35 }, sparkle: false,
  with: [{ inst: 'brass', octave: -1, gain: 0.4, opts: { cutoff: 1800, a: 0.03, r: 0.3 } }, { inst: 'reese', octave: -1, gain: 0.3, opts: { cutoff: 1200, detune: 16 } },
         { inst: 'choir', gain: 0.2, opts: { vowel: 'ah', a: 0.05, r: 0.5 } }] };
// an octave down: metal guitar power chords, a distorted bass under them
const GUITAR = { inst: 'guitar', opts: { drive: 1.4, bright: 0.7, decay: 2, gain: 0.6 }, sparkle: false,
  with: [{ inst: 'electro', octave: -1, gain: 0.4, opts: { cutoff: 900, env: 3, drive: 1.6, sub: 0 } }, { inst: 'guitar', octave: 1, gain: 0.3, opts: { drive: 0.8, bright: 0.6, gain: 0.5 } }] };
// the breakdown: a horror-film piano in a huge room, the choir
const PIANO = { inst: 'piano', opts: { gain: 0.85, r: 0.6 }, bus: { reverb: 0.7, delay: 0.35 }, sparkle: false,
  with: [{ inst: 'choir', gain: 0.4, opts: { vowel: 'oo', a: 0.2, r: 1 } }] };

// Tchaikovsky's theme (each of his quarter notes is a beat: two eighth steps); the long notes are held
const SWAN = 'F#5 = = = B4 C#5 D5 E5 | F#5 - - D5 F#5 - - D5 | F#5 - - B4 D5 B4 G4 D5 | B4 = = = = = = = | ';
const SWAN_BIG = 'D5+F#5 = = = B4 C#5 D5 E5 | F#5 - - D5 F#5 - - D5 | F#5 - - B4 D5 B4 G4 D5 | B4+D5 = = = = = = = | ';   // chords at each end
const SWAN_LOW = 'B3+F#4 = = = B3 C#4 D4 E4 | F#4 - - D4 F#4 - - D4 | F#4 - - B3 D4 B3 G3 D4 | B3+F#4 = = = = = = = | '; // an octave down, power chords
const SWAN_UP = 'F#6 - - - B5 C#6 D6 E6 F#6 - - D6 F#6 - - D6 F#6 - - B5 D6 B5 G5 D6 B5 - - - - - - -';             // (the strings, an octave up)
const CHORDS = 'Bm D Bm,G Bm';
// the theme in long notes (the breakdown)
const SWAN_LONG = `F#5 = = = = = = = | B4 = = = C#5 = = = | D5 = = = E5 = . . | ~> ~ ~ ~ ~ ~ . . |
                   F#5 = = = D5 = = = | F#5 = = = D5 = = = | B4 = = = = = . . | ~1< ~ ~ ~ ~ ~ . . | `;

export default {
  format: 1,
  id: 'swan-lake',
  title: 'Swan Lake',
  after: 'Pyotr Ilyich Tchaikovsky, Swan Lake (1876)',
  drums: 'tr909',
  genre: 'Darksynth',
  vibe: 'The swans at midnight, the lake turning black',
  bpm: 112,
  key: 'B minor',
  theme: { scene: 'eclipse', hues: [230, 290], corona: 265 },
  duck: 0.4,
  mix: { room: 'hall', size: 3.2, wet: 0.8, glue: -15, pingpong: true, level: 0.56 },
  delay: { beats: 0.75, feedback: 0.45 },
  lead: { ...BIG, bus: { gain: 0.9, reverb: 0.4, delay: 0.3 } },

  layers: [
    { name: 'pad', core: true, part: 'chords', inst: 'supersaw', center: 59, legato: 1.02,
      opts: { cutoff: 900, voices: 9, detune: 24, a: 0.5, r: 1.4 },
      bus: { gain: 0.45, reverb: 0.6, chorus: 0.3, lpMove: { intro: [300, 1500], breakdown: [400, 2200], outro: [1500, 250] } } },
    // the opening: a dark sequence on the delay, a choir low
    { name: 'sequence', core: true, only: ['intro', 'theme', 'outro'], part: 'line', inst: 'supersaw', octave: 4,
      pattern: '1 5 8 5 10 8 5 3 1 5 8 5 10 8 5 3', opts: { cutoff: 1200, voices: 3, detune: 8, env: 6, snap: 0.05, r: 0.1 },
      bus: { gain: 0.38, reverb: 0.5, delay: 0.45, pan: -0.2 } },
    { name: 'ghosts', core: true, only: ['intro', 'theme', 'breakdown', 'outro'], part: 'chords', inst: 'choir', center: 55, legato: 1.02,
      opts: { vowel: 'oo', a: 0.6, r: 1.2 }, bus: { gain: 0.4, reverb: 0.7, pan: 0.2 } },
    { name: 'kick', enter: 0.15, skip: ['intro', 'theme', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, theme2: { kick: 'x.......x.......' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 130, end: 42, decay: 0.45, click: 0.4, drive: 1.2 } } }, bus: { gain: 1, reverb: 0.06 } },
    // the drive: a distorted sixteenth bass, the octave accenting
    { name: 'bass', enter: 0.15, skip: ['intro', 'theme', 'breakdown', 'outro'], part: 'line', inst: 'electro', octave: 1,
      pattern: { default: '1 1 8 1 1 1 8 1 1 1 8 1 1 8 1 8', theme2: '1 . 1 . 1 . 1 . 1 . 1 . 1 . 8 .' },
      opts: { cutoff: 480, env: 4, decay: 0.05, drive: 1.6, top: 3200, sub: 0.25 }, legato: 0.7, bus: { gain: 0.75, reverb: 0.05 } },
    { name: 'growl', enter: 0.35, only: ['drop2'], part: 'line', inst: 'reese', octave: 1, step: 0.5,
      pattern: '1 - - - - - - - 1 - - - 5 - 8 -', opts: { cutoff: 900, rate: 1.2, detune: 18 }, bus: { gain: 0.4, reverb: 0.1, drive: 1 } },
    // the gated snare (a flat burst of room, cut dead), hats, tom fills
    { name: 'drums', enter: 0.3, skip: ['intro', 'theme', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', open: '..o...o...o...o.' },
                 theme2: { snare: '........x.......', hat: '..x...x...x...x.' },
                 build: { snare: 'x...x...x...x...', hat: 'x.x.x.x.x.x.x.x.' } },
      fill: { snare: 'x.x.............', tomH: '....x.x.........', tomM: '........x.x.....', tomL: '............x.xX' },
      kit: { snare: { inst: 'snare', gain: 0.9, opts: { decay: 0.2, freq: 1900, gated: 0.28 } }, hat: { inst: 'hat', gain: 0.32 }, open: { inst: 'hat', gain: 0.5 },
             tomH: { inst: 'tom', gain: 0.75, opts: { pitch: 200 } }, tomM: { inst: 'tom', gain: 0.75, opts: { pitch: 140 } },
             tomL: { inst: 'tom', gain: 0.8, opts: { pitch: 90 } } },
      bus: { gain: 0.95, reverb: 0.3 } },
    { name: 'arp', enter: 0.5, skip: ['intro', 'theme', 'breakdown', 'outro'], part: 'line', inst: 'supersaw', octave: 5,
      pattern: '1 5 8 5 1 5 8 5 1 5 8 10 8 5 3 5', opts: { cutoff: 1500, voices: 3, detune: 8, env: 6, snap: 0.04, r: 0.08 },
      bus: { gain: 0.3, reverb: 0.3, delay: 0.5, pan: -0.3 } },
    { name: 'brass', enter: 0.65, only: ['drop', 'build', 'final'], part: 'chords', inst: 'brass', center: 62, pattern: 'x.......x.......', legato: 0.95,
      opts: { cutoff: 3000, a: 0.06, r: 0.4, vibrato: 4 }, bus: { gain: 0.42, reverb: 0.5, pan: 0.25 } },
    { name: 'choir', enter: 0.6, only: ['final', 'breakdown'], part: 'chords', inst: 'choir', center: 66, legato: 1.05,
      opts: { vowel: 'ah', a: 0.4, r: 1 }, bus: { gain: 0.5, reverb: 0.8 } },
    { name: 'octave', enter: 0.45, only: ['final'], part: 'riff', inst: 'supersaw', step: 0.5, legato: 1, pattern: SWAN_UP,
      opts: { cutoff: 2600, voices: 7, detune: 16, a: 0.03, r: 0.5 }, bus: { gain: 0.32, reverb: 0.6, delay: 0.3, pan: 0.15 } },
  ],

  sections: {
    intro: {
      chords: CHORDS, lead: WRAITH,
      melody: 'F#5 = = = = = . . | ~> ~ ~ ~ . . . . | B4 = = = = = . . | ~< ~ ~ ~ . . . . | ',
    },
    theme: { chords: `${CHORDS} ${CHORDS}`, lead: WRAITH, melody: SWAN + SWAN },          // the oboe
    theme2: { chords: `${CHORDS} ${CHORDS}`, lead: ANALOG, melody: SWAN + SWAN },        // a synth, the beat in half time
    build: {
      chords: 'Bm Bm D F#', lead: ANALOG, fx: { riser: 4 },
      melody: 'B4 C#5 D5 E5 F#5 . . . | B4 C#5 D5 E5 F#5 . . . | B4 C#5 D5 E5 F#5 - - D5 | F#5 F#5 F#5 F#5 F#5 F#5 F#5 F#5 | ',
    },
    drop: { chords: `${CHORDS} ${CHORDS}`, lead: BIG, melody: SWAN_BIG + SWAN_BIG, fx: { crash: true, impact: true } },
    drop2: { chords: `${CHORDS} ${CHORDS}`, lead: GUITAR, melody: SWAN_LOW + SWAN_LOW, fx: { crash: true } },   // an octave down, overdriven
    breakdown: { chords: 'Bm Bm D D Bm Bm G Bm', lead: PIANO, fx: { down: true }, melody: SWAN_LONG },
    build2: { extends: 'build', bpm: [112, 120] },
    final: { extends: 'drop' },                                           // a choir, the strings an octave up
    outro: {
      chords: CHORDS, lead: WRAITH,
      melody: 'F#5 = = = = = = = | . . . . . . . . | ~4> ~ ~ ~ . . . . | B4 = = = = = . . | ',
    },
  },
  form: ['intro', 'theme', 'theme2', 'build', 'drop', 'drop2', 'breakdown', 'build2', 'final', 'outro'],
};
