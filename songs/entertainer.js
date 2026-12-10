// The Entertainer: a ragtime classic, as acid house. Joplin's first two strains exactly as he wrote them (The
// Entertainer, 1902, public domain; from the original edition), C major, 124 BPM. Each of his 2/4 bars is one
// bar here, his sixteenths the chart's eighths: his syncopations are made for a 303.
//   his introduction on a 303 over a filtered beat; the first strain, the acid line's filter opening; the whole
//   strain with the 909 jacking; his second strain on a square-wave 303 over house organ stabs; a build (his
//   opening figure hammered, the backing swept away, a snare roll); the drop (the strain on two 303s an octave apart, the acid line wide open);
//   a breakdown (the strain in long notes on an organ, with turns); the last drop a step up.
// The chromatic notes (D#, F#, A#) are the black keys.
// Format: see DESIGN.md "Song files".

// the tune on a 303 (a saw, squelching on every hit), a soft saw giving it body
const JACK = { inst: 'acid', opts: { cutoff: 900, q: 12, env: 5, decay: 0.2, drive: 1.2 }, sparkle: false,
  with: [{ inst: 'supersaw', gain: 0.2, opts: { cutoff: 2500, voices: 5, detune: 12, r: 0.1 } }] };
// the second strain: a square-wave 303, an organ under it
const SQUARE = { inst: 'acid', opts: { wave: 'square', cutoff: 700, q: 15, env: 7, decay: 0.18, drive: 1.4 }, sparkle: false,
  with: [{ inst: 'organ', gain: 0.3, opts: { bars: [0, 8, 6, 4, 0, 0], rotor: 'fast' } }] };
// the drop: two 303s an octave apart, a driven saw for the size
const TWIN = { inst: 'acid', opts: { cutoff: 1100, q: 13, env: 5, decay: 0.2, drive: 1.6 }, sparkle: false,
  with: [{ inst: 'acid', octave: -1, gain: 0.6, opts: { wave: 'square', cutoff: 500, q: 16, env: 8, drive: 1.4 } },
         { inst: 'supersaw', gain: 0.28, opts: { cutoff: 4000, voices: 9, detune: 18, drive: 0.8 } }] };
const ORGAN = { inst: 'organ', opts: { bars: [8, 8, 8, 0, 0, 4], rotor: 'slow' }, bus: { drive: 0.6, reverb: 0.45, delay: 0.2 } };

// Joplin's first strain, sixteen bars (each sixteenth an eighth step), first and second endings
const A1 = 'E4 C5 - E4 C5 - E4 C5 | = = = = = C6 D6 *D#6 | E6 C6 D6 E6 - B5 D6 - | C6 = = = = = D4 *D#4 | ';
const A2 = 'E4 C5 - E4 C5 - E4 C5 | = = = = = = A5 G5 | *F#5 A5 C6 E6 - D6 C6 A5 | D6 = = = = = D4 *D#4 | ';
const A3 = 'E4 C5 - E4 C5 - E4 C5 | = = = = = C6 D6 *D#6 | E6 C6 D6 E6 - B5 D6 - | C6 = = = = = C6 D6 | ';
const A4 = 'E6 C6 D6 E6 - C6 D6 C6 | E6 C6 D6 E6 - C6 D6 C6 | E6 C6 D6 E6 - B5 D6 - | ';
const END1 = 'C6 = = = = = D4 *D#4 | ', END2 = 'C6 = = = = E5 F5 *F#5 | ';
// the same with held chords on the long notes (the drops)
const A1_BIG = 'E4 C5 - E4 C5 - E4 C5 | = = = = = C6 D6 *D#6 | E6 C6 D6 E6 - B5 D6 - | E5+C6 = = = = = D4 *D#4 | ';
const A2_BIG = 'E4 C5 - E4 C5 - E4 C5 | = = = = = = A5 G5 | *F#5 A5 C6 E6 - D6 C6 A5 | B5+D6 = = = = = D4 *D#4 | ';
const A3_BIG = 'E4 C5 - E4 C5 - E4 C5 | = = = = = C6 D6 *D#6 | E6 C6 D6 E6 - B5 D6 - | E5+C6 = = = = = C6 D6 | ';
const END_BIG = 'G5+C6 = = = = = . . | ';
// his second strain
const B1 = 'G5 - A5 G5 - E5 F5 *F#5 | G5 - A5 G5 - E5 C5 G4 | A4 B4 C5 D5 E5 D5 C5 D5 | G4 E5 F5 G5 A5 G5 E5 F5 | ';
const B2 = 'G5 - A5 G5 - E5 F5 *F#5 | G5 - A5 G5 - G5 A5 *A#5 | B5 B5 - B5 - A5 *F#5 D5 | G5 = = = = E5 F5 *F#5 | ';
const B3 = 'G5 - A5 G5 - E5 F5 *F#5 | G5 - A5 G5 - E5 C5 G4 | A4 B4 C5 D5 E5 D5 C5 D5 | C5 = = = = G4 *F#4 G4 | ';
const B4 = 'C5 - A4 C5 - A4 C5 A4 | G4 C5 E5 G5 - E5 C5 G4 | A4 - C5 - E5 D5 - C5 | = = = = = = . . | ';
// the strain in long notes (the breakdown), his pickup into the drop
const A_LONG = 'E4 = = = C5 = . . | ~> ~ ~ ~ . . . . | C6 = = = D6 = = = | E6 = = = C6 = = = | '
             + 'D6 = = = E6 = = = | B5 = = = D6 = = = | C6 = = = = = . . | ^~< ~ ~ ~ . . D4 *D#4 | ';
const A_CHORDS = 'C,C7 F,C C,G7 C C,C7 F,C D7 G C,C7 F,C C,G7 C C,C7 F,Fm C,G7 C';
const A_HALF = 'C,C7 F,C C,G7 C C,C7 F,C D7 G';
const B_CHORDS = 'C C F,Fm C C C G,D7 G C C F,Fm C,C7 F,F#dim C D7,G7 C';

export default {
  format: 1,
  id: 'entertainer',
  title: 'The Entertainer',
  after: 'Scott Joplin, The Entertainer (1902)',
  drums: 'tr909',
  genre: 'Acid house',
  vibe: 'A ragtime parlour piano squelching through a warehouse rave',
  bpm: 124,
  key: 'C major',
  deliberate: { black: 'every black note is the off-beat D-D#-E pickup, the tune itself (David, 2026-12-10)' },
  theme: { scene: 'tunnel', hues: [20, 160], corona: 30 },
  duck: 0.35,
  mix: { room: 'plate', size: 1.6, wet: 0.65, glue: -16, pingpong: true, level: 0.75 },
  delay: { beats: 0.75, feedback: 0.4 },
  lead: { ...JACK, bus: { gain: 0.68, reverb: 0.15, delay: 0.3 } },

  layers: [
    // the 909: four on the floor, claps, open hats on the off-beats
    { name: 'drums', core: true, skip: ['breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', clap: '....x.......x...', open: '..o...o...o...o.', closed: 'xxxxxxxxxxxxxxxx', rim: '...x..x....x..x.' },
                 intro: { kick: 'x...x...x...x...' },
                 a1: { kick: 'x...x...x...x...', closed: 'x.x.x.x.x.x.x.x.', clap: '....x.......x...' },
                 build: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.', closed: 'xxxxxxxxxxxxxxxx' } },
      fill: { kick: 'x...x...x...x...', snare: '....x.x.xxxxXXXX' },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 125, end: 48, decay: 0.5, click: 0.35, drive: 0.6 } },
             clap: { inst: 'clap', gain: 0.8 }, snare: { inst: 'snare', gain: 0.55, opts: { decay: 0.15, freq: 2400 } }, rim: { inst: 'rim', gain: 0.35 },
             open: { inst: 'hat', gain: 0.55, opts: { freq: 8000 } }, closed: { inst: 'hat', gain: 0.22, opts: { freq: 9000 } } },
      bus: { gain: 0.81, reverb: 0.1, lpMove: { intro: [600, 6000] } } },
    // the acid line: always going, its filter opening section by section
    { name: 'acid', core: true, skip: ['breakdown'], part: 'line', inst: 'acid', octave: 2,
      pattern: '1 1 8 1 . !1 5 . 1 1 !8 1 . 5 !3 .', opts: { cutoff: 260, q: 16, env: 9, decay: 0.16, drive: 1.8 }, legato: 0.6,
      bus: { gain: 0.36, reverb: 0.05, delay: 0.15, lpMove: { intro: [300, 900], a1: [500, 2500], a2: [1500, 9000], b: [900, 5000], build: [800, 12000], outro: [4000, 400] } } },
    { name: 'sub', core: true, skip: ['intro', 'breakdown', 'outro'], part: 'line', inst: 'sub', octave: 1, step: 0.5, pattern: '1 - - - 1 - - -',
      opts: { a: 0.01 }, bus: { gain: 0.32, reverb: 0 } },
    { name: 'pad', core: true, only: ['breakdown'], part: 'chords', inst: 'supersaw', center: 64, legato: 1.02,
      opts: { cutoff: 1400, voices: 9, detune: 20, a: 0.3, r: 1 }, bus: { gain: 0.42, reverb: 0.6, chorus: 0.4 } },
    // house organ stabs (the second strain)
    { name: 'organ', enter: 0.35, only: ['b', 'final'], part: 'chords', inst: 'organ', center: 64, pattern: '..x...x...x..x..', legato: 0.3,
      opts: { bars: [8, 8, 8, 0, 0, 0], rotor: 'fast' }, bus: { gain: 0.3, reverb: 0.25, pan: -0.25 } },
    // a second 303 answering, an octave up
    { name: 'acid2', enter: 0.55, only: ['a2', 'drop', 'final'], part: 'line', inst: 'acid', octave: 3,
      pattern: '. . 5 . 8 . . 10 . . 8 . !12 . 5 .', opts: { wave: 'square', cutoff: 600, q: 14, env: 6, decay: 0.12, drive: 1.2 }, legato: 0.5,
      bus: { gain: 0.22, reverb: 0.15, delay: 0.3, pan: 0.3 } },
    { name: 'cowbell', enter: 0.75, only: ['a2', 'drop', 'final'], part: 'drums', pattern: { bell: '......x.....x.x.' },
      kit: { bell: { inst: 'cowbell', gain: 0.4 } }, bus: { gain: 0.4, reverb: 0.15, pan: -0.35 } },
    { name: 'shaker', enter: 0.85, only: ['drop', 'final'], part: 'drums', pattern: { shake: 'x.xxx.xxx.xxx.xx' },
      kit: { shake: { inst: 'shaker', gain: 0.4 } }, bus: { gain: 0.4, reverb: 0.1, pan: 0.35 } },
  ],

  sections: {
    intro: {   // his introduction, the run falling an octave, then BeatBoxed's turn into the strain
      chords: 'G7 G7 G7 G7', lead: JACK,
      melody: 'D6 E6 C6 A5 - B5 G5 - | D5 E5 C5 A4 - B4 G4 - | ^~> ~ ~ ~ . . . . | G4+D5 . . . . . D4 *D#4 | ',
    },
    a1: { chords: A_HALF, lead: JACK, melody: A1 + A2 },
    a2: { chords: A_CHORDS, lead: JACK, melody: A3 + A2 + A3 + A4 + END2 },
    b: { chords: B_CHORDS, lead: SQUARE, melody: B1 + B2 + B3 + B4 },
    build: {
      chords: 'C C C G7', lead: JACK, fx: { riser: 4, sweep: 4 },
      melody: 'E4 C5 . E4 C5 . E4 C5 | E4 C5 . E4 C5 . E4 C5 | E4 C5 E4 C5 E4 C5 E4 C5 | C5 C5 C5 C5 C5 . D4 *D#4 | ',
    },
    drop: { chords: A_CHORDS, lead: TWIN, melody: A1_BIG + A2_BIG + A3_BIG + A4 + END_BIG, fx: { crash: true, impact: true } },
    breakdown: { chords: 'C C C C G7 G7 C G7', lead: ORGAN, melody: A_LONG, fx: { down: true, riser: 2 } },
    final: { extends: 'drop', transpose: 2 },
    outro: {
      chords: 'C,C7 C,G7 C C', lead: JACK, transpose: 2,
      melody: 'E6 C6 D6 E6 - C6 D6 C6 | E6 C6 D6 E6 - B5 D6 - | ^~> ~ ~ ~ . . . . | E5+C6 = = = = = . . | ',
    },
  },
  form: ['intro', 'a1', 'a2', 'b', 'build', 'drop', 'breakdown', 'final', 'outro'],
};
