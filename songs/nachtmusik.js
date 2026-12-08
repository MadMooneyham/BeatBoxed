// Eine kleine Nachtmusik: a classic, as nu-disco. Mozart's opening exactly as he wrote it (Serenade No. 13,
// K. 525, 1787, public domain), G major, 120 BPM, set as a rondo: his opening comes round again and again, and
// between, BeatBoxed's own disco interludes where the player plays the chord stabs.
//   strings swelling; the opening on strings alone; again with the beat; an interlude of chord stabs; a build;
//   the drop (an octave bass, claps, congas, a funk guitar), the opening, then an octave up; held chords and
//   turns; a build; the last drop a step up.
// Format: see DESIGN.md "Song files".

const STRINGS = { inst: 'strings', opts: { a: 0.02, r: 0.3, cutoff: 5200, vibrato: 10 },
  with: [{ inst: 'piano', gain: 0.45, opts: { gain: 0.8 } }, { inst: 'pluck', octave: 1, gain: 0.2, opts: { cutoff: 3000, decay: 0.2 } }] };
const DISCO = { inst: 'lead', opts: { cutoff: 3200, vibrato: 12 },
  with: [{ inst: 'strings', gain: 0.45, opts: { a: 0.03, r: 0.3, cutoff: 4800, vibrato: 8 } }, { inst: 'brass', gain: 0.3, opts: { cutoff: 3200, r: 0.1 } },
         { inst: 'bell', octave: 1, gain: 0.15, opts: { decay: 0.8, index: 1, ratio: 2 } }] };
const STAB = { inst: 'brass', opts: { cutoff: 3400, a: 0.01, r: 0.12 },        // the interludes: the player's chords
  with: [{ inst: 'strings', gain: 0.5, opts: { a: 0.01, r: 0.2, cutoff: 4500 } }, { inst: 'keys', gain: 0.4, opts: {} }] };

// Mozart's opening (each of his quarter notes is a beat: two eighth steps), and the same an octave up
const HOOK = 'G4 - . D4 G4 - . D4 | G4 D4 G4 B4 D5 - . . | C5 - . A4 C5 - . A4 | C5 A4 F#4 A4 D4 - . . | ';
const HOOK_UP = 'G5 - . D5 G5 - . D5 | G5 D5 G5 B5 D6 - . . | C6 - . A5 C6 - . A5 | C6 A5 F#5 A5 D5 - . . | ';
const HOOK_END = 'G4 - . D4 G4 - . D4 | G4 D4 G4 B4 D5 - . . | C5 - . A4 C5 - . A4 | C5 A4 F#4 A4 G4+B4 = = = | ';
// the interludes (BeatBoxed's own): chord stabs, then the same held
const STABS = 'C5+E5 - . C5+E5 . . D5+F#5 . | B4+D5 - . B4+D5 . . E5+G5 . | A4+C5 - . A4+C5 . . D5+F#5 . | G4+B4 = = = . . . . | ';
const HELD = 'C5+E5 = = = D5+F#5 = = = | B4+D5 = = = E5+G5 = . . | ~> ~ ~ ~ . . . . | G4+B4 = = = = = . . | ';
const HOOK_CHORDS = 'G G D7 D';

export default {
  format: 1,
  id: 'nachtmusik',
  title: 'Eine kleine Nachtmusik',
  after: 'Wolfgang Amadeus Mozart, Serenade No. 13, K. 525 (1787)',
  genre: 'Nu-disco',
  vibe: 'Mozart under the mirror ball',
  bpm: 120,
  key: 'G major',
  theme: { scene: 'skyline', hues: [45, 320], corona: 40 },
  duck: 0.3,
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { ...DISCO, bus: { reverb: 0.3, delay: 0.25 } },

  layers: [
    { name: 'strings', core: true, part: 'chords', inst: 'strings', center: 64, legato: 1,
      pattern: { default: 'x', b: 'x.......x.......', b2: 'x' }, opts: { a: 0.3, r: 0.6, cutoff: 3600, vibrato: 8 }, bus: { gain: 0.6, reverb: 0.45, chorus: 0.15 } },
    { name: 'harpsi', core: true, only: ['a1', 'outro'], part: 'line', inst: 'pluck', octave: 3,
      pattern: '1 . 5 . 8 . 5 . 1 . 5 . 8 . 5 .', opts: { cutoff: 3200, decay: 0.2 }, bus: { gain: 0.45, reverb: 0.35, pan: -0.25 } },
    { name: 'hats', enter: 0.1, skip: ['intro', 'a1', 'outro'], part: 'drums', pattern: { hat: 'x.x.x.x.x.x.x.x.' },
      kit: { hat: { inst: 'hat', gain: 0.45 } }, bus: { gain: 0.8, reverb: 0.1, pan: 0.15 } },
    { name: 'bass', enter: 0.15, skip: ['intro', 'a1', 'outro'], part: 'line', inst: 'bass', octave: 1,
      pattern: { default: '1 . 8 . 1 . 8 . 1 . 8 . 1 . 8 .', b: '1 . . 1 . . 8 . 1 . . 1 . 5 8 .', b2: '1 - - - - - - - 5 - - - - - - -' },
      opts: { cutoff: 650, q: 3, blip: 3 }, bus: { gain: 1, reverb: 0.05 } },
    { name: 'drums', enter: 0.3, skip: ['intro', 'a1', 'b2', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', clap: '....x.......x...', open: '..o...o...o...o.' },
                 a2: { kick: 'x...x...x...x...', open: '..o...o...o...o.' },
                 build: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.' } },
      fill: { kick: 'x...x...x...x...', snare: '........x.xxxxXX', open: '..o...o.........' },
      kit: { kick: { inst: 'kick', gain: 0.9, opts: { start: 135, end: 48, decay: 0.3, click: 0.2 } },
             clap: { inst: 'clap', gain: 0.75 }, open: { inst: 'hat', gain: 0.7 }, snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.15 } } },
      bus: { gain: 0.95, reverb: 0.2 } },
    { name: 'perc', enter: 0.4, only: ['b', 'drop'], part: 'drums', pattern: { lo: 'x.....x...x.....', hi: '...x.x.....x.x..', bell: '..x...x...x...x.' },
      kit: { lo: { inst: 'conga', gain: 0.4, opts: { pitch: 190 } }, hi: { inst: 'conga', gain: 0.35, opts: { pitch: 290, slap: true } },
             bell: { inst: 'cowbell', gain: 0.22 } },
      bus: { gain: 0.75, reverb: 0.25, pan: -0.25 } },
    { name: 'guitar', enter: 0.5, only: ['a2', 'b', 'drop'], part: 'line', inst: 'guitar', octave: 4, pattern: '. 1 . 1 . 5 . 3 . 1 . 1 . 5 3 .',
      opts: { bright: 0.8, mute: true, gain: 0.6 }, bus: { gain: 0.6, reverb: 0.15, delay: 0.1, pan: -0.35 } },
    { name: 'brass', enter: 0.65, only: ['drop'], part: 'chords', inst: 'brass', center: 70, pattern: 'x.......x..x....', legato: 0.4,
      opts: { cutoff: 3200, r: 0.1 }, bus: { gain: 0.5, reverb: 0.35, pan: 0.3 } },
    { name: 'choir', enter: 0.8, only: ['b2', 'drop'], part: 'chords', inst: 'choir', center: 72, legato: 1,
      opts: { vowel: 'ah', a: 0.2, r: 0.6 }, bus: { gain: 0.45, reverb: 0.6 } },
    { name: 'sparkle', enter: 0.86, skip: ['intro', 'a1'], part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '8 . . 12 . . 10 .',
      opts: { decay: 1.2, index: 1, ratio: 2 }, bus: { gain: 0.32, reverb: 0.6, delay: 0.5 } },
  ],

  sections: {
    intro: {
      chords: HOOK_CHORDS, lead: STRINGS,
      melody: 'G4 = = = = = . . | ~> ~ ~ ~ . . . . | D5 = = = = = . . | ~< ~ ~ ~ . . . . | ',
    },
    a1: { chords: `${HOOK_CHORDS} ${HOOK_CHORDS}`, lead: STRINGS, melody: HOOK + HOOK },            // strings alone
    a2: { chords: `${HOOK_CHORDS} ${HOOK_CHORDS}`, lead: STRINGS, melody: HOOK + HOOK_END },        // the beat comes in
    b: { chords: 'C,D Bm,Em Am,D G C,D Bm,Em Am,D G', lead: STAB, melody: STABS + STABS },            // chord stabs
    build: {
      chords: 'C D Em D', lead: DISCO, fx: { riser: 4 },
      melody: 'G4 . G4 . B4 . B4 . | A4 . A4 . C5 . C5 . | B4 . B4 . E5 . E5 . | D5 . D5 . D5 D5 D5 D5 | ',
    },
    drop: { chords: `${HOOK_CHORDS} ${HOOK_CHORDS}`, lead: DISCO, melody: HOOK + HOOK_UP, fx: { crash: true, impact: true } },
    b2: { chords: 'C,D Bm,Em Am,D G C,D Bm,Em Am,D G', lead: STAB, melody: HELD + HELD, fx: { down: true } },   // held, turning
    build2: { extends: 'build' },
    final: { extends: 'drop', melody: HOOK + HOOK_END, transpose: 2 },                                 // a step up
    outro: {
      chords: 'G G D7 G', lead: STRINGS, transpose: 2,
      melody: 'G4 - . D4 G4 - . D4 | G4 D4 G4 B4 D5 - . . | ~> ~ ~ ~ . . . . | G4 = = = = = . . | ',
    },
  },
  form: ['intro', 'a1', 'a2', 'b', 'build', 'drop', 'b2', 'build2', 'final', 'outro'],
};
