// Eine kleine Nachtmusik: a classic, as French house. Mozart's opening exactly as he wrote it (Serenade No. 13,
// K. 525, 1787, public domain), G major, 122 BPM, set as a rondo: his opening comes round again and again, and
// between, the same opening stuttered like a chopped record, then held in long notes. Under it all a disco loop, phased,
// pumping under the kick, its filter opening and closing section by section.
//   the loop, filtered to a murmur; the opening on the loop's strings; again on a talk box with the beat; the
//   opening stuttered; a build (the filter opening all the way); the drop (the opening on the talk box, then an octave
//   up); the opening in long notes as the filter closes; a build; the last drop a step up.
// Format: see DESIGN.md "Song files".

// the record: strings and horns, phased
const RECORD = { inst: 'strings', opts: { a: 0.02, r: 0.3, cutoff: 5200, vibrato: 10 }, bus: { phaser: 0.25, lp: 6000, reverb: 0.25, delay: 0.2 }, sparkle: false,
  with: [{ inst: 'brass', gain: 0.4, opts: { cutoff: 3000, a: 0.02, r: 0.15 } }] };
// the robot: the tune spoken through a talk box, a saw under it for body
const TALK = { inst: 'talkbox', opts: { from: 'oo', to: 'ah', glide: 0.1 }, sparkle: false,
  with: [{ inst: 'supersaw', gain: 0.25, opts: { cutoff: 2800, voices: 5, detune: 10, r: 0.1 } }, { inst: 'talkbox', octave: -1, gain: 0.35, opts: { from: 'oh', to: 'eh' } }] };
// the interludes: phased disco stabs
const STAB = { inst: 'brass', opts: { cutoff: 3400, a: 0.01, r: 0.12 }, bus: { phaser: 0.4, reverb: 0.25, delay: 0.15 }, sparkle: false,
  with: [{ inst: 'strings', gain: 0.5, opts: { a: 0.01, r: 0.2, cutoff: 4500 } }, { inst: 'supersaw', gain: 0.3, opts: { cutoff: 2600, env: 4, snap: 0.07 } }] };

// Mozart's opening (each of his quarter notes is a beat: two eighth steps), and the same an octave up
const HOOK = 'G4 - . D4 G4 - . D4 | G4 D4 G4 B4 D5 - . . | C5 - . A4 C5 - . A4 | C5 A4 F#4 A4 D4 - . . | ';
const HOOK_UP = 'G5 - . D5 G5 - . D5 | G5 D5 G5 B5 D6 - . . | C6 - . A5 C6 - . A5 | C6 A5 F#5 A5 D5 - . . | ';
const HOOK_END = 'G4 - . D4 G4 - . D4 | G4 D4 G4 B4 D5 - . . | C5 - . A4 C5 - . A4 | C5 A4 F#4 A4 G4+B4 = = = | ';
const HOOK_CHORDS = 'G G D7 D';
// the interludes: his opening stuttered like a chopped record (the player plays the stutters), then in long notes
const STUTTER = 'G4 G4 . D4 G4 G4 . D4 | G4 D4 G4 B4 D5 D5 D5 . | C5 C5 . A4 C5 C5 . A4 | C5 A4 F#4 A4 D4 D4 D4 . | ';
const HOOK_LONG = 'G4 = = = D4 = = = | G4 = = = B4 = = = | D5 = = = = = . . | ~> ~ ~ ~ . . . . | '
                + 'C5 = = = A4 = = = | F#4 = = = A4 = = = | D4 = = = = = . . | ~< ~ ~ ~ . . . . | ';

export default {
  format: 1,
  id: 'nachtmusik',
  title: 'Eine kleine Nachtmusik',
  after: 'Wolfgang Amadeus Mozart, Serenade No. 13, K. 525 (1787)',
  drums: 'tr909',
  genre: 'French house',
  vibe: 'Mozart through a filter, the robots dancing',
  bpm: 122,
  key: 'G major',
  theme: { scene: 'skyline', hues: [45, 320], corona: 40 },
  duck: 0.55,
  mix: { room: 'room', size: 1.4, wet: 0.6, glue: -14, ratio: 3, level: 0.85 },
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { ...TALK, bus: { gain: 0.72, reverb: 0.2, delay: 0.25 } },

  layers: [
    // the disco loop: strings, horn hits and a muted guitar, all phased and under one moving filter
    { name: 'strings', core: true, part: 'chords', inst: 'strings', center: 64, legato: 0.9,
      pattern: { default: 'x.......x..x....', b2: 'x' }, opts: { a: 0.02, r: 0.3, cutoff: 4500, vibrato: 8 },
      bus: { gain: 0.39, reverb: 0.25, phaser: 0.25, lpMove: { intro: [350, 1800], a1: [500, 3000], a2: [1200, 9000], build: [600, 16000], b2: [5000, 700], build2: [500, 16000], outro: [6000, 350] } } },
    { name: 'horns', core: true, skip: ['b2'], part: 'chords', inst: 'brass', center: 69, pattern: '......x.......x.', legato: 0.4,
      opts: { cutoff: 3200, a: 0.01, r: 0.1 }, bus: { gain: 0.28, reverb: 0.25, phaser: 0.25, pan: 0.25, lpMove: { intro: [350, 1800], a1: [500, 3000], a2: [1200, 9000], build: [600, 16000], b2: [5000, 700], build2: [500, 16000], outro: [6000, 350] } } },
    { name: 'guitar', core: true, skip: ['b2'], part: 'line', inst: 'guitar', octave: 4, pattern: '. 1 . 1 . 5 . 3 . 1 . 1 . 5 3 .',
      opts: { bright: 0.8, mute: true, gain: 0.6 }, bus: { gain: 0.39, reverb: 0.15, phaser: 0.5, pan: -0.35, lpMove: { intro: [350, 1800], a1: [500, 3000], a2: [1200, 9000], build: [600, 16000], b2: [5000, 700], build2: [500, 16000], outro: [6000, 350] } } },
    { name: 'drums', enter: 0.1, skip: ['intro', 'a1', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', clap: '....x.......x...', open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.' },
                 a2: { kick: 'x...x...x...x...', open: '..o...o...o...o.' },
                 b2: { kick: 'x.......x.......', open: '..o...o...o...o.' },
                 build: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.', open: '..o...o...o...o.' } },
      fill: { kick: 'x...x...x...x...', snare: '........x.xxxxXX', open: '..o...o.........' },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 140, end: 48, decay: 0.34, click: 0.35, drive: 0.8 } },
             clap: { inst: 'clap', gain: 0.75 }, open: { inst: 'hat', gain: 0.6, opts: { freq: 8000 } }, closed: { inst: 'hat', gain: 0.25 },
             snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.15 } } },
      bus: { gain: 0.84, reverb: 0.12 } },
    // the rubbery bass
    { name: 'bass', enter: 0.15, skip: ['intro', 'a1', 'outro'], part: 'line', inst: 'bass', octave: 1,
      pattern: { default: '1 . 8 . 1 . 8 . 1 . 8 . 1 . 8 .', b: '1 . . 1 . . 8 . 1 . . 1 . 5 8 .', b2: '1 - - - - - - - 5 - - - - - - -' },
      opts: { cutoff: 520, q: 8, blip: 5, drive: 0.8 }, legato: 0.8, bus: { gain: 0.63, reverb: 0.04 } },
    { name: 'perc', enter: 0.4, only: ['b', 'drop', 'final'], part: 'drums', pattern: { lo: 'x.....x...x.....', hi: '...x.x.....x.x..', shake: 'x.xxx.xxx.xxx.xx' },
      kit: { lo: { inst: 'conga', gain: 0.35, opts: { pitch: 190 } }, hi: { inst: 'conga', gain: 0.3, opts: { pitch: 290, slap: true } },
             shake: { inst: 'shaker', gain: 0.35 } },
      bus: { gain: 0.52, reverb: 0.2, pan: -0.25 } },
    { name: 'choir', enter: 0.75, only: ['b2', 'drop', 'final'], part: 'chords', inst: 'choir', center: 72, legato: 1,
      opts: { vowel: 'ah', a: 0.2, r: 0.6 }, bus: { gain: 0.32, reverb: 0.5, phaser: 0.15 } },
  ],

  sections: {
    intro: {
      chords: HOOK_CHORDS, lead: RECORD,
      melody: 'G4 = = = = = . . | ~> ~ ~ ~ . . . . | D5 = = = = = . . | ~< ~ ~ ~ . . . . | ',
    },
    a1: { chords: `${HOOK_CHORDS} ${HOOK_CHORDS}`, lead: RECORD, melody: HOOK + HOOK },            // the record
    a2: { chords: `${HOOK_CHORDS} ${HOOK_CHORDS}`, lead: TALK, melody: HOOK + HOOK_END },          // the robot and the beat
    b: { chords: `${HOOK_CHORDS} ${HOOK_CHORDS}`, lead: STAB, melody: STUTTER + STUTTER },            // chord stabs
    build: {
      chords: 'G G G D', lead: TALK, fx: { riser: 4 },
      melody: 'G4 D4 G4 B4 D5 . . . | G4 D4 G4 B4 D5 . . . | G4 D4 G4 B4 D5 D5 D5 D5 | D5 D5 D5 D5 D5 D5 D5 D5 | ',
    },
    drop: { chords: `${HOOK_CHORDS} ${HOOK_CHORDS}`, lead: TALK, melody: HOOK + HOOK_UP, fx: { crash: true, impact: true } },
    b2: { chords: 'G G G G D7 D7 D D', lead: STAB, melody: HOOK_LONG, fx: { down: true } },   // the filter closing
    build2: { extends: 'build' },
    final: { extends: 'drop', melody: HOOK + HOOK_END, transpose: 2 },
    outro: {
      chords: 'G G D7 G', lead: RECORD, transpose: 2,
      melody: 'G4 - . D4 G4 - . D4 | G4 D4 G4 B4 D5 - . . | ~> ~ ~ ~ . . . . | G4 = = = = = . . | ',
    },
  },
  form: ['intro', 'a1', 'a2', 'b', 'build', 'drop', 'b2', 'build2', 'final', 'outro'],
};
