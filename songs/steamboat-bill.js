// Steamboat Bill: an old riverboat song, as electro swing. The chorus exactly as the 1910 sheet music has it
// (the Leighton Brothers, public domain), G major, 120 BPM, with BeatBoxed's own interludes between:
//   a steam whistle and turns; the chorus on a tin whistle over banjo and tuba; again on a ragtime piano with the
//   beat creeping in; the deck (the player plays horn chords); a build; the drop (four-on-the-floor, swung hats,
//   a horn section, the tune on horns with held chords at each phrase end); the chorus again an octave up on a
//   clarinet; a breakdown of held whistle chords and turns; a build; the last drop a step up.
// The chromatic notes (A#, D#, C#) are the black keys.
// Format: see DESIGN.md "Song files".

const WHISTLE = { inst: 'flute', opts: { a: 0.02, r: 0.3 },
  with: [{ inst: 'pluck', gain: 0.3, opts: { cutoff: 2600, decay: 0.25 } }, { inst: 'flute', octave: 1, gain: 0.15, opts: {} }] };
const PIANO = { inst: 'piano', opts: { gain: 0.9, r: 0.3 },
  with: [{ inst: 'piano', octave: -1, gain: 0.3, opts: { gain: 0.7 } }, { inst: 'bell', octave: 1, gain: 0.15, opts: { decay: 0.4, index: 1, ratio: 2 } }] };
const HORNS = { inst: 'brass', opts: { cutoff: 3400, a: 0.01, r: 0.15, vibrato: 6 },
  with: [{ inst: 'lead', gain: 0.3, opts: { cutoff: 2800, vibrato: 8 } }, { inst: 'brass', octave: -1, gain: 0.35, opts: { cutoff: 2000, r: 0.1 } },
         { inst: 'piano', gain: 0.3, opts: { gain: 0.8 } }] };
const CLARINET = { inst: 'lead', opts: { cutoff: 2400, vibrato: 10, voices: [['square', 0], ['triangle', -12]] },
  with: [{ inst: 'bell', gain: 0.2, opts: { decay: 0.5, index: 2, ratio: 3.5 } }, { inst: 'strings', gain: 0.3, opts: { a: 0.03, r: 0.3, cutoff: 4000 } }] };
const STAB = { inst: 'brass', opts: { cutoff: 3200, a: 0.01, r: 0.12 },      // the deck: the player's horn chords
  with: [{ inst: 'piano', gain: 0.45, opts: { gain: 0.8 } }, { inst: 'guitar', gain: 0.3, opts: { bright: 1, decay: 0.4, gain: 0.5 } }] };

// The chorus, as the 1910 score has it (each of its quarter notes is a beat: two eighth steps)
const CH = '*A#4 B4 - G4 - A4 - *A#4 | B4 *A#4 B4 *A#4 B4 D5 = = | *A#4 B4 - G4 - - - A4 | C5 D5 C5 A4 F#4 = = = | '
         + '*A#4 B4 - G4 - - - B4 | D5 E5 D5 B4 G4 = = = | E5 *D#5 E5 *C#5 D5 B4 A4 G4 | B4 G4 A4 G4 = = = . | ';
// the same with held chords at each phrase end (the drops)
const CH_BIG = '*A#4 B4 - G4 - A4 - *A#4 | B4 *A#4 B4 *A#4 B4 G4+D5 = = | *A#4 B4 - G4 - - - A4 | C5 D5 C5 A4 F#4+C5 = = = | '
             + '*A#4 B4 - G4 - - - B4 | D5 E5 D5 B4 G4+B4 = = = | E5 *D#5 E5 *C#5 D5 B4 A4 G4 | B4 G4 A4 G4+D5 = = = . | ';
// and an octave up (the clarinet)
const CH_UP = '*A#5 B5 - G5 - A5 - *A#5 | B5 *A#5 B5 *A#5 B5 D6 = = | *A#5 B5 - G5 - - - A5 | C6 D6 C6 A5 F#5 = = = | '
            + '*A#5 B5 - G5 - - - B5 | D6 E6 D6 B5 G5 = = = | E6 *D#6 E6 *C#6 D6 B5 A5 G5 | B5 G5 A5 G5 = = = . | ';
const CH_CHORDS = 'G G G D7 G G A7,D7 G';
// the deck (BeatBoxed's own): horn chords, a stab and a push
const DECK = 'G4+B4 - . G4+B4 . . G4+B4 . | C5+E5 - . C5+E5 . . C5+E5 . | B4+D5 - . B4+D5 . . A4+C5 . | A4+C5 = = = . . . . | '
           + 'G4+B4 - . G4+B4 . . G4+B4 . | C5+E5 - . C5+E5 . . C5+E5 . | A4+C5 - . A4+C5 . . F#4+C5 . | G4+B4 = = = . . . . | ';
// the steam whistle (a whistle is a chord), held, and the turns between
const WHISTLES = 'B4+D5 = = = = = . . | ~> ~ ~ ~ . . . . | A4+C5 = = = = = . . | ~< ~ ~ ~ . . . . | '
               + 'B4+D5 = = = = = . . | C5+E5 = = = = = . . | A4+C5 = = = = = . . | ~> ~ ~ ~ . . . . | ';

export default {
  format: 1,
  id: 'steamboat-bill',
  title: 'Steamboat Bill',
  after: 'The Leighton Brothers, Steamboat Bill (1910)',
  genre: 'Electro swing',
  vibe: 'Full steam down the river, whistle wide open',
  bpm: 120,
  key: 'G major',
  swing: 0.25,
  theme: { scene: 'skyline', hues: [35, 190], corona: 38 },
  duck: 0.35,
  delay: { beats: 0.75, feedback: 0.3 },
  lead: { ...HORNS, bus: { reverb: 0.3, delay: 0.2 } },

  layers: [
    { name: 'vinyl', core: true, only: ['intro', 'v1', 'breakdown', 'outro'], part: 'drums', pattern: { crackle: 'x...x...x...x...' },
      kit: { crackle: { inst: 'crackle', gain: 0.6 } }, bus: { gain: 0.5 } },
    // the banjo on the off-beats, the tuba on one and three
    { name: 'banjo', core: true, skip: ['breakdown'], part: 'chords', inst: 'guitar', center: 62,
      pattern: { default: '..x...x...x...x.', drop: '..x.x.x...x.x.x.' }, legato: 0.5,
      opts: { bright: 1, decay: 0.35, gain: 0.55 }, bus: { gain: 0.5, reverb: 0.2, pan: -0.3 } },
    { name: 'tuba', core: true, skip: ['breakdown'], part: 'line', inst: 'brass', octave: 1, step: 0.5, pattern: '1 . . . 5, . . .',
      opts: { cutoff: 700, a: 0.02, r: 0.12 }, legato: 0.8, bus: { gain: 0.7, reverb: 0.15 } },
    { name: 'pad', core: true, only: ['breakdown'], part: 'chords', inst: 'strings', center: 62, legato: 1.05,
      opts: { a: 0.4, r: 1, cutoff: 2600, vibrato: 6 }, bus: { gain: 0.5, reverb: 0.6 } },
    { name: 'shaker', enter: 0.1, skip: ['intro', 'breakdown', 'outro'], part: 'drums', pattern: { shake: 'x.x.x.x.x.x.x.x.' },
      kit: { shake: { inst: 'shaker', gain: 0.4 } }, bus: { gain: 0.7, reverb: 0.1, pan: 0.2 } },
    { name: 'drums', enter: 0.28, skip: ['intro', 'v1', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', closed: 'x.x.x.x.x.x.x.x.' },
                 v2: { kick: 'x.......x.......', rim: '....x.......x...' },
                 deck: { kick: 'x...x...x...x...', rim: '....x.......x..x', closed: 'x.x.x.x.x.x.x.x.' },
                 build: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.' } },
      fill: { kick: 'x...x...x...x...', snare: '........x.xxxxXX' },
      kit: { kick: { inst: 'kick', gain: 0.9, opts: { start: 130, end: 48, decay: 0.3, click: 0.2 } },
             snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.15 } }, rim: { inst: 'rim', gain: 0.5 },
             hat: { inst: 'hat', gain: 0.6 }, closed: { inst: 'hat', gain: 0.3 } },
      bus: { gain: 0.95, reverb: 0.2 } },
    { name: 'bass', enter: 0.2, only: ['deck', 'build', 'drop', 'drop2'], part: 'line', inst: 'bass', octave: 1,
      pattern: '1 . . . 5 . . . 8 . . . 5 . . .', opts: { cutoff: 600, q: 2, blip: 2 }, legato: 0.8, bus: { gain: 0.8, reverb: 0.05 } },
    // a xylophone running the chord
    { name: 'xylo', enter: 0.45, only: ['v2', 'deck', 'drop2'], part: 'line', inst: 'bell', octave: 5,
      pattern: '1 . 3 . 5 . 8 . 10 . 8 . 5 . 3 .', opts: { decay: 0.3, index: 2, ratio: 3.5 }, bus: { gain: 0.3, reverb: 0.3, pan: 0.3 } },
    { name: 'section', enter: 0.6, only: ['drop', 'drop2'], part: 'chords', inst: 'brass', center: 68, pattern: '..x...x.....x.x.', legato: 0.35,
      opts: { cutoff: 3000, r: 0.1 }, bus: { gain: 0.45, reverb: 0.3, pan: 0.25 } },
    { name: 'choir', enter: 0.8, only: ['drop2', 'breakdown'], part: 'chords', inst: 'choir', center: 70, legato: 1,
      opts: { vowel: 'oo', a: 0.2, r: 0.6 }, bus: { gain: 0.4, reverb: 0.6 } },
  ],

  sections: {
    intro: { chords: 'G G D7 D7', lead: WHISTLE, melody: 'B4+D5 = = = = = . . | ~> ~ ~ ~ . . . . | A4+C5 = = = = = . . | ~< ~ ~ ~ . . . . | ' },
    v1: { chords: CH_CHORDS, lead: WHISTLE, melody: CH },                 // the tin whistle, banjo and tuba
    v2: { chords: CH_CHORDS, lead: PIANO, melody: CH },                   // the ragtime piano, the beat creeping in
    deck: { chords: 'G C G D7 G C D7 G', lead: STAB, melody: DECK },        // horn chords
    build: {
      chords: 'G C G D7', lead: HORNS, fx: { riser: 4 },
      melody: 'B4 . *A#4 B4 . . D5 . | C5 . B4 C5 . . E5 . | B4 . *A#4 B4 . . D5 . | A4 . A4 . A4 A4 A4 A4 | ',
    },
    drop: { chords: CH_CHORDS, lead: HORNS, melody: CH_BIG, fx: { crash: true, impact: true } },
    drop2: { chords: CH_CHORDS, lead: CLARINET, melody: CH_UP, fx: { crash: true } },   // an octave up
    breakdown: { chords: 'G G D7 D7 G C D7 G', lead: WHISTLE, melody: WHISTLES, fx: { down: true } },
    build2: { extends: 'build' },
    final: { extends: 'drop', transpose: 2 },                             // a step up
    outro: {
      chords: 'A7,D7 G G G', lead: WHISTLE, transpose: 2,
      melody: 'E5 *D#5 E5 *C#5 D5 B4 A4 G4 | B4 G4 A4 G4 = = . . | ~> ~ ~ ~ . . . . | B4+D5 = = = = = . . | ',
    },
  },
  form: ['intro', 'v1', 'v2', 'deck', 'build', 'drop', 'drop2', 'breakdown', 'build2', 'final', 'outro'],
};
