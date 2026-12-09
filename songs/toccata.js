// Toccata: Bach's Toccata in D minor as darksynth. His notes exactly as written (Toccata and Fugue in D minor,
// BWV 565, public domain: the Bach-Gesellschaft edition of 1867, typeset by the Mutopia Project), D minor.
// Only his notes; everything around them changes every four bars (DESIGN.md "Maximum stimulation"):
//   the opening flourish on a church organ, Adagio, a bell tolling; the third flourish and his great diminished
//   chord as the tempo surges to 112; the Prestissimo runs as the drums and a pulsing bass kick in, then an
//   octave up on a screaming synth; his cascade of broken chords down to the diminished chord again, into a gap;
//   the drop on the runs (an organ and a saw together, organ stabs, a gated snare), and again on the scream into
//   a tape stop; the chase, his sixteenths over the A he hammers underneath, on a harpsichord-and-acid arp, into
//   a dive; the flourish once more on a choir in the dark, a heartbeat; the cascade again as the build; the last
//   drop, then pushing faster (Prestissimo); his closing chords, slowing to a stop, Molto adagio.
// His notes are twice as long here as in the score (his Prestissimo sixteenth-triplets are triplet eighths;
// step: 1/6 is a sixteenth-triplet of ours). The opening flourish keeps his notes and loses the fermatas; his
// low third flourish is an octave up; his runs' octave-lower repeat (bar 15) is played at the first's octave.
// C# is the black key.
// Format: see DESIGN.md "Song files".

const HOLD = (note, steps) => [note, ...Array(steps - 1).fill('-')];
const TRIP = (cells, times) => Array(times).fill(cells).flat().flatMap((n) => HOLD(n, 2));   // (sixteenth-triplets: 2 steps of 1/6)
const J = (a) => a.join(' ');
const UP = (s) => s.replace(/([A-G](?:b|#)?)(\d)/g, (_, p, d) => p + (+d + 1));
// bars 4-5: D E C# three times, D E; F G E, F G; A Bb G, A; a pause; the pickup into the next run
const RUN = (pickup) => J([
  ...TRIP(['D4', 'E4', '*C#4'], 3), ...HOLD('D4', 3), ...HOLD('E4', 3),
  ...TRIP(['F4', 'G4', 'E4'], 3), ...HOLD('F4', 3), ...HOLD('G4', 3),
  ...TRIP(['A4', 'Bb4', 'G4'], 3), ...HOLD('A4', 3), '.', '.', '.',
  ...Array(21).fill('.'), ...(pickup ? HOLD(pickup, 3) : ['.', '.', '.'])]);
const RUN_LOW = RUN('*C#5');                         // (into the octave-up run)
const RUN_HIGH = UP(RUN(null)).replace(/\. \. \.$/, 'A5 - -');   // bars 6-7, into the cascade
const RUN_HIGH_END = UP(RUN(null));                  // (the same, no pickup)
// bars 8-10: the cascade of broken chords, two of each, down to the diminished chord
const CASCADE = J([
  ...TRIP(['G5', 'Bb5', 'E5'], 2), ...TRIP(['F5', 'A5', 'D5'], 2), ...TRIP(['E5', 'G5', 'C5'], 2), ...TRIP(['D5', 'F5', 'Bb4'], 2),
  ...TRIP(['C5', 'E5', 'A4'], 2), ...TRIP(['Bb4', 'D5', 'G4'], 2), ...TRIP(['A4', 'C5', 'F4'], 2), ...TRIP(['G4', 'Bb4', 'E4'], 2),
  ...TRIP(['F4', 'A4', 'D4'], 2), ...TRIP(['E4', 'G4', '*C#4'], 2),
  ...Array(12).fill('.'), 'E4+G4+Bb4', ...Array(11).fill('=')]);
// the opening flourish (bar 1): A with its mordent, G F E D C# D; then an octave down, A, E F C# D
const FLOURISH = 'A5 G5 A5 - - - - - G5 F5 E5 D5 *C#5 - D5 = | = = = = = = . . . . . . . . . . | ';
const FLOURISH2 = 'A4 G4 A4 - - - - - . . E4 F4 *C#4 - D4 = | = = . . . . . . ~> ~ ~ ~ . . . . | ';
// bar 2: the third flourish (here an octave up), his diminished chord, its resolution
const THIRD = 'A4 G4 A4 - - - - - G4 F4 E4 D4 *C#4 - D4 - | E4+G4+Bb4 = = = = = = = = = = = = = = . | '
  + 'D4+A4 = = = = = = = = = = . . . . . | . . . . ~> ~ ~ ~ . . . . . . *C#4 - | ';
// bars 12-14: his sixteenths over the A pedal (as eighths), and the run down twice
const CHASE_A = 'D4+F4 = . . . . . A4 | D5 E5 F5 D5 E5 F5 G5 E5 | F5 G5 A5 F5 G5 A5 Bb5 G5 | A5 F5 G5 E5 F5 D5 E5 *C#5 | ';
const DOWN = 'D5 A4 Bb4 G4 A4 F4 G4 E4 | F4 D4 G4 E4 F4 D4 E4 *C#4 | ';
const CHASE_B = DOWN + DOWN;
// bars 27-30: his closing chords (the top voices), A, D minor, G minor, A7, D
const CADENCE = 'E5+A5 = = = = = = . F5+A5 = = = = = = . | D5+G5 = = = = = = = = = = = = = = . | '
  + 'E5+G5 = = = = = = = = = = = . . . . | D4+A4 = = = = = = = = = = = . . . . | ';

const RUNCH = 'Dm A7 Dm Dm';
const CASCH = 'Edim,Dm C,Bb Am,Gm F,Edim Dm,A7 A7';

// the church organ: full drawbars, a slow rotor, an octave of pedal under it
const ORGAN = { inst: 'organ', opts: { bars: [8, 8, 6, 8, 5, 7], rotor: 'slow' }, sparkle: false, bus: { gain: 0.95, reverb: 0.75, delay: 0.1 },
  with: [{ inst: 'organ', octave: -1, gain: 0.5, opts: { bars: [8, 6, 0, 4, 0, 0], rotor: 'slow' } }] };
// the runs: a saw and the organ together, a dirty electro bass an octave down
const DARK = { inst: 'supersaw', opts: { cutoff: 2800, voices: 5, detune: 14, env: 3, snap: 0.04, r: 0.08 }, sparkle: false,
  bus: { gain: 0.85, reverb: 0.35, delay: 0.2 },
  with: [{ inst: 'organ', gain: 0.4, opts: { bars: [8, 8, 6, 8, 5, 7], rotor: 'slow' } },
         { inst: 'electro', octave: -1, gain: 0.22, opts: { cutoff: 900, drive: 2 } }] };
// an octave up: a screaming synth over a saw, the organ an octave down
const SCREAM = { inst: 'screech', opts: { bend: 80, sweep: 3200, drive: 1.6 }, sparkle: false, bus: { gain: 0.8, reverb: 0.35, delay: 0.25 },
  with: [{ inst: 'supersaw', gain: 0.3, opts: { cutoff: 3200, voices: 5, detune: 16, env: 3, r: 0.1 } },
         { inst: 'organ', octave: -1, gain: 0.35, opts: { bars: [8, 8, 6, 8, 5, 7], rotor: 'slow' } }] };
// the chase: a harpsichord-ish pluck, an acid an octave down, a glint of bell
const HARPSI = { inst: 'pluck', opts: { cutoff: 1500, q: 1.5, decay: 0.2 }, sparkle: false, bus: { gain: 0.9, reverb: 0.3, delay: 0.3 },
  with: [{ inst: 'acid', octave: -1, gain: 0.25, opts: { cutoff: 500, q: 8, env: 3, decay: 0.15, drive: 1.1 } },
         { inst: 'bell', octave: 1, gain: 0.12, opts: { decay: 0.4, index: 3, ratio: 3.5 } }] };
// in the dark: the choir, the organ, low strings
const CHOIR = { inst: 'choir', opts: { vowel: 'ah', a: 0.05, r: 0.8 }, sparkle: false, bus: { gain: 0.95, reverb: 0.8, delay: 0.15 },
  with: [{ inst: 'organ', gain: 0.4, opts: { bars: [8, 8, 6, 8, 5, 7], rotor: 'slow' } }, { inst: 'strings', octave: -1, gain: 0.3, opts: { a: 0.05, r: 0.8 } }] };
// the last drop: everything
const FINAL = { ...DARK, with: [...DARK.with, { inst: 'screech', octave: 1, gain: 0.18, opts: { bend: 60, sweep: 3000, drive: 1.3 } },
  { inst: 'choir', gain: 0.25, opts: { vowel: 'ah', a: 0.03, r: 0.5 } }] };

const DROPS = ['dropA', 'dropB', 'finalA', 'finalB'];
const DRIVE = ['runLow', 'runHigh', 'cascade', ...DROPS, 'chaseA', 'chaseB', 'build'];
const DARKNESS = ['intro', 'chord', 'breakdown', 'outro'];

export default {
  format: 1,
  id: 'toccata',
  title: 'Toccata',
  after: 'Johann Sebastian Bach, Toccata and Fugue in D minor, BWV 565',
  drums: 'tr909',
  genre: 'Darksynth',
  vibe: 'Midnight in the cathedral, the organ wakes, something follows you home',
  bpm: 112,
  key: 'D minor',
  theme: { scene: 'skyline', hues: [350, 275], corona: 20 },
  duck: 0.45,
  mix: { room: 'hall', size: 3.4, wet: 0.8, glue: -16, pingpong: true, level: 0.64 },
  delay: { beats: 0.75, feedback: 0.42 },
  lead: DARK,

  layers: [
    // ---- the cathedral: his pedal D (an A over it), a bell tolling, a horror pad
    { name: 'pedal', core: true, part: 'riff', inst: 'organ', step: 1, legato: 1.02, pattern: 'D2 - - - - - - - - - - - - - - -',
      opts: { bars: [8, 6, 0, 4, 0, 0], rotor: 'slow' }, bus: { gain: 0.42, reverb: 0.6, lp: 900 } },
    { name: 'toll', core: true, only: [...DARKNESS], part: 'riff', inst: 'bell', step: 1, pattern: 'D3 . . . . . . . A2 . . . . . . .',
      opts: { decay: 4, index: 2.5, ratio: 1.41 }, bus: { gain: 0.32, reverb: 0.8, pan: -0.2 } },
    { name: 'dread', core: true, only: ['intro', 'chord', 'breakdown', 'chaseA', 'chaseB', 'outro'], part: 'chords', inst: 'strings', center: 55, legato: 1.03,
      opts: { a: 1.2, r: 1.6, cutoff: 1800, vibrato: 3 }, bus: { gain: 0.32, reverb: 0.7, chorus: 0.4, lpMove: { breakdown: [500, 2500] } } },
    // ---- the engine: kick, a gated snare, hats, toms, a pulsing bass
    { name: 'drums', enter: 0.12, only: DRIVE, part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
                 runLow: { kick: 'x.......x.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
                 chaseA: { kick: 'x.....x...x.....', snare: '........x.......', hat: 'xxxxxxxxxxxxxxxx' },
                 chaseB: { kick: 'x.....x...x...x.', snare: '........x.....x.', hat: 'xxxxxxxxxxxxxxxx' },
                 cascade: { kick: 'x...x...x...x...', snare: 'x...x...x...x...', hat: 'xxxxxxxxxxxxxxxx' },
                 build: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.', hat: 'xxxxxxxxxxxxxxxx' },
                 finalB: { kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'xxxxxxxxxxxxxxxx', open: '..o...o...o...o.' } },
      fill: { default: { kick: 'x...x...x.......', snare: '....x...x.x.xxxx', tom: '..........x.x...' },
              cascade: { snare: 'xxxxxxxxXXXXXXXX' }, build: { snare: 'xxxxxxxxXXXXXXXX' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 140, end: 42, decay: 0.4, click: 0.35, drive: 1 } },
             snare: { inst: 'snare', gain: 0.85, opts: { decay: 0.22, freq: 1800 } },
             hat: { inst: 'hat', gain: 0.25, opts: { freq: 9000 } }, open: { inst: 'hat', gain: 0.4, opts: { freq: 8000 } },
             tom: { inst: 'tom', gain: 0.6, opts: { pitch: 110 } } },
      bus: { gain: 0.9, reverb: 0.35 } },
    { name: 'gatedsnare', enter: 0.3, only: DROPS, part: 'drums', pattern: { clap: '....x.......x...' },
      kit: { clap: { inst: 'clap', gain: 0.6 } }, bus: { gain: 0.6, reverb: 0.9, hp: 300 } },
    { name: 'toms', enter: 0.4, only: ['runHigh', 'dropB', 'chaseB', 'finalB'], part: 'drums', pattern: { hi: '......x.......x.', lo: '...x.......x..x.' },
      kit: { hi: { inst: 'tom', gain: 0.6, opts: { pitch: 160 } }, lo: { inst: 'tom', gain: 0.65, opts: { pitch: 95 } } },
      bus: { gain: 0.7, reverb: 0.5, autopan: 0.25 } },
    { name: 'pulse', enter: 0.12, only: DRIVE, part: 'line', inst: 'bass', octave: 1, pattern: '1 1 8 1 1 1 8 1 1 1 8 1 1 8 1 8',
      opts: { cutoff: 700, q: 4, blip: 2, sustain: 0.4 }, legato: 0.6, bus: { gain: 0.85, reverb: 0.05, duck: 0.35, drive: 0.6 } },
    // ---- the drops: organ stabs, an arp, the choir
    { name: 'stabs', enter: 0.4, only: DROPS, part: 'chords', inst: 'organ', center: 62, pattern: 'x..x..x...x..x..', legato: 0.3,
      opts: { bars: [8, 8, 6, 8, 5, 7], rotor: 'fast' }, bus: { gain: 0.35, reverb: 0.5, pan: -0.25 } },
    { name: 'arp', enter: 0.35, only: ['runHigh', 'dropB', 'chaseA', 'chaseB', 'finalA', 'finalB'], part: 'line', inst: 'pluck', octave: 4,
      pattern: '1 5 8 5 3 5 8 10 8 5 3 5 1 5 8 5', opts: { cutoff: 1400, q: 1.5, decay: 0.1 }, bus: { gain: 0.3, reverb: 0.35, delay: 0.5, autopan: 0.6 } },
    { name: 'choir', enter: 0.5, only: ['cascade', 'breakdown', 'build', 'finalA', 'finalB', 'outro'], part: 'chords', inst: 'choir', center: 62, legato: 1.05,
      opts: { vowel: 'ah', a: 0.4, r: 1.2 }, bus: { gain: 0.38, reverb: 0.8 } },
    // ---- his own hammered A, under the chase
    { name: 'hammer', core: true, only: ['chaseA', 'chaseB'], part: 'riff', inst: 'pluck', step: 0.25, legato: 0.5,
      pattern: 'A4 A4 A4 A4 A4 A4 A4 A4 A4 A4 A4 A4 A4 A4 A4 A4', opts: { cutoff: 900, q: 1.5, decay: 0.08 }, bus: { gain: 0.32, reverb: 0.2, pan: 0.3, delay: 0.15 } },
    { name: 'heartbeat', core: true, only: ['breakdown'], part: 'drums', pattern: { kick: 'x..x............' },
      kit: { kick: { inst: 'kick', gain: 0.8, opts: { start: 110, end: 40, decay: 0.5, click: 0.1 } } }, bus: { gain: 0.8, lp: 800 } },
    { name: 'ride', enter: 0.55, only: ['finalA', 'finalB'], part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.' },
      kit: { ride: { inst: 'ride', gain: 0.3 } }, bus: { gain: 0.6, reverb: 0.3, pan: 0.25 } },
  ],

  sections: {
    intro: { chords: 'Dm Dm Dm Dm', step: 0.25, lead: ORGAN, bpm: 76, melody: FLOURISH + FLOURISH2.replace(/\| $/, '') + ' | ', fx: { swell: 2 } },
    chord: { chords: 'Dm A7 D D', step: 0.25, lead: ORGAN, bpm: [76, 112], melody: THIRD, fx: { impact: true, riser: 2 } },
    runLow: { chords: RUNCH, step: 1 / 6, lead: DARK, melody: RUN_LOW, fx: { crash: true } },
    runHigh: { chords: RUNCH, step: 1 / 6, lead: SCREAM, melody: RUN_HIGH, fx: { stutter: 1 } },
    cascade: { chords: CASCH, step: 1 / 6, lead: DARK, melody: CASCADE, fx: { riser: 4, sweep: 4, gap: 1 } },
    dropA: { chords: RUNCH, step: 1 / 6, lead: DARK, melody: RUN_LOW, fx: { crash: true, impact: true, swell: 1 } },
    dropB: { chords: RUNCH, step: 1 / 6, lead: SCREAM, melody: RUN_HIGH_END, fx: { crash: true, tapestop: 1 } },
    chaseA: { chords: 'Dm Dm Dm A7', step: 0.5, lead: HARPSI, melody: CHASE_A, fx: { impact: true } },
    chaseB: { chords: 'Dm A7 Dm A7', step: 0.5, lead: HARPSI, melody: CHASE_B, fx: { dive: 1 } },
    breakdown: {
      chords: 'Dm Dm Dm A7', step: 0.25, lead: CHOIR, fx: { down: true, swell: 2 },
      melody: 'D4 = = = = = = = . . . . . . . . | ' + FLOURISH + '. . . . ~< ~ ~ ~ . . . . . . A5 - | ',
    },
    build: { chords: CASCH, step: 1 / 6, lead: SCREAM, melody: CASCADE, fx: { riser: 4, sweep: 4, stutter: 2 } },
    finalA: { chords: RUNCH, step: 1 / 6, lead: FINAL, melody: RUN_LOW, fx: { crash: true, impact: true } },
    finalB: { chords: RUNCH, step: 1 / 6, lead: FINAL, bpm: 120, melody: RUN_HIGH_END, fx: { crash: true, impact: true, stutter: 1 } },
    outro: { chords: 'A,Dm Gm A7 D', step: 0.25, lead: ORGAN, bpm: [120, 66], melody: CADENCE, fx: { crash: true } },
  },
  form: ['intro', 'chord', 'runLow', 'runHigh', 'cascade', 'dropA', 'dropB', 'chaseA', 'chaseB', 'breakdown', 'build', 'finalA', 'finalB', 'outro'],
};
