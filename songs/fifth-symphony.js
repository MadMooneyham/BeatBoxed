// Beethoven's Fifth: the first movement as hard trance, pounding. Beethoven's notes exactly as the Breitkopf & Härtel
// complete edition has them (Symphony No. 5, Op. 67, 1808, public domain), C minor, 150 BPM, locked:
//   the motif (bars 1-5): r G G G | Eb (fermata) | r F F F | D (fermata, two bars);
//   the strings stacking it (bars 6-13), as heard together: r G G G | Eb, Ab Ab Ab | G, Eb Eb Eb | C |
//   C, G G G | D, Ab Ab Ab | G, F F F | D (the second violins, violas and first violins entering in turn);
//   the horns' call (bars 59-62, the horns in E-flat, sounding): r Bb Bb Bb | F | G | Bb (held);
//   the second theme (bars 63-70, first violins, then on): Bb Eb | D Eb | F C | C Bb | Bb C | Db C | Bb C | Bb Ab.
// His eighths are eighths here, so two of his 2/4 bars make one of ours; the fermatas are long holds. Db is the
// black key. Everything else changes every four bars (DESIGN.md "Maximum stimulation").
// Format: see DESIGN.md "Song files".

const MOTIF = '. G4 G4 G4 Eb4 - - - | . F4 F4 F4 D4 - - - | ';
const STACK = '. G4 G4 G4 Eb4 Ab4 Ab4 Ab4 | G4 Eb5 Eb5 Eb5 C5 - - - | C5 G4 G4 G4 D4 Ab4 Ab4 Ab4 | G4 F5 F5 F5 D5 - - - | ';
const HORN = '. Bb4 Bb4 Bb4 F4 - - - | G4 - - - Bb3 = = = | ';
const SECOND = 'Bb4 - Eb5 - D5 - Eb5 - | F5 - C5 - C5 - Bb4 - | ';
const SECOND2 = 'Bb4 - C5 - *Db5 - C5 - | Bb4 - C5 - Bb4 - Ab4 - | ';
// the build: his motif hammered, faster and faster
const BUILD = 'G4 - G4 - G4 - Eb4 - | G4 - G4 - G4 - Eb4 - | G4 G4 G4 Eb4 G4 G4 G4 Eb4 | F4 F4 F4 D4 F4 F4 F4 D4 | ';
const CH_STACK = 'Cm Cm Cm,G7 G7', CH_MOTIF = 'Cm G7', CH_SECOND = 'Eb Bb7 Bbm Eb7';

// the orchestra in unison: strings, brass, timpani's weight under it
const TUTTI = { inst: 'strings', opts: { a: 0.01, r: 0.4, cutoff: 5000, vibrato: 3 }, sparkle: false, bus: { gain: 0.9, reverb: 0.5, delay: 0.1 },
  with: [{ inst: 'brass', gain: 0.5, opts: { a: 0.01, r: 0.3, cutoff: 3000 } }, { inst: 'strings', octave: -1, gain: 0.45, opts: { a: 0.01, r: 0.4, cutoff: 3000 } }] };
// the hard trance lead: a driven saw, a hoover an octave down, a 303 inside
const HARD = { inst: 'supersaw', opts: { cutoff: 3800, voices: 9, detune: 22, env: 3, snap: 0.04, r: 0.12, drive: 1.2 }, sparkle: false,
  bus: { gain: 0.8, reverb: 0.3, delay: 0.35 },
  with: [{ inst: 'hoover', octave: -1, gain: 0.3, opts: { swoop: 0.3, cutoff: 2600 } },
         { inst: 'acid', gain: 0.25, opts: { cutoff: 1600, q: 12, env: 5, decay: 0.14, drive: 1.6 } }] };
// the horn call on brass and a saw
const HORNS = { inst: 'horn', sparkle: false, bus: { gain: 0.9, reverb: 0.45, delay: 0.25 },
  with: [{ inst: 'brass', gain: 0.5, opts: { a: 0.02, r: 0.4, cutoff: 2800 } }, { inst: 'supersaw', gain: 0.3, opts: { cutoff: 3200, voices: 7, detune: 18, r: 0.2 } }] };
// the second theme, dolce: a soft lead over strings, then the saw in the drops
const DOLCE = { inst: 'lead', opts: { cutoff: 2600, vibrato: 6, a: 0.03, r: 0.5 }, sparkle: false, bus: { gain: 0.82, reverb: 0.5, delay: 0.4 },
  with: [{ inst: 'strings', gain: 0.4, opts: { a: 0.1, r: 0.7, cutoff: 5000, vibrato: 5 } }, { inst: 'bell', octave: 1, gain: 0.12, opts: { decay: 0.6, index: 1.5, ratio: 3.5 } }] };
const FINAL = { ...HARD, with: [...HARD.with, { inst: 'brass', gain: 0.3, opts: { a: 0.01, r: 0.3, cutoff: 3200 } },
  { inst: 'strings', octave: 1, gain: 0.2, opts: { a: 0.01, r: 0.4, cutoff: 7000 } }] };

const DROPS = ['dropA', 'dropB', 'callDrop', 'secondDrop', 'finalA', 'finalB', 'finalC'];
const FINALS = ['finalA', 'finalB', 'finalC'];
const BREAK = ['breakA', 'breakB'];
const BUILDS = ['build', 'build2'];
const QUIET = ['intro', 'stack', ...BREAK, 'outro'];

export default {
  format: 1,
  id: 'fifth-symphony',
  title: 'Beethoven’s Fifth',
  after: 'Ludwig van Beethoven, Symphony No. 5, first movement (1808)',
  drums: 'tr909',
  genre: 'Hard trance',
  vibe: 'Fate knocking at the door, then kicking it in',
  bpm: 150,
  key: 'C minor',
  theme: { scene: 'tunnel', hues: [0, 40], corona: 15 },
  duck: 0.6,
  mix: { room: 'hall', size: 2.8, wet: 0.65, glue: -14, pingpong: true, level: 0.68 },
  delay: { beats: 0.75, feedback: 0.4 },
  lead: HARD,

  layers: [
    // ---- the orchestra: his timpani on C and G, string tremolo on the chords
    { name: 'timpani', core: true, skip: BUILDS, part: 'drums',
      pattern: { default: { c: 'x...............', g: '........x.......' }, kettle: { c: 'x..x..x.x.x.xxxx', g: '..x...x...x.x...' },
                 intro: { c: 'x...............' } },
      kit: { c: { inst: 'tom', gain: 0.5, opts: { pitch: 65, decay: 0.7 } }, g: { inst: 'tom', gain: 0.45, opts: { pitch: 98, decay: 0.6 } } },
      bus: { gain: 0.6, reverb: 0.5 } },
    { name: 'tremolo', core: true, skip: [...BREAK], part: 'chords', inst: 'strings', center: 60, step: 0.25, pattern: 'xxxxxxxxxxxxxxxx',
      opts: { a: 0.01, r: 0.08, cutoff: 3500 }, bus: { gain: 0.2, reverb: 0.45, lpMove: { stack: [600, 3000], build: [800, 6000], build2: [800, 8000] } } },
    // ---- the engine: a driven kick, a sub boom, the offbeat rumble bass, hats, claps, ride
    { name: 'kick', enter: 0.08, skip: QUIET, part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, kettle: { kick: 'x.......x.......' } },
      fill: { default: { kick: 'x...x...x.x.xxxx' }, build: { kick: 'x.x.x.x.xxxxxxxx' }, build2: { kick: 'xxxxxxxxxxxxxxxx' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 170, end: 46, decay: 0.3, click: 0.8, drive: 2.2 } } },
      bus: { gain: 0.95, reverb: 0.04 } },
    { name: 'boom', enter: 0.45, only: DROPS, part: 'drums', pattern: { sub: 'x.......x.......' },
      kit: { sub: { inst: 'kick', gain: 0.55, opts: { start: 65, end: 33, decay: 0.7, click: 0 } } }, bus: { gain: 0.6, lp: 280 } },
    { name: 'rumble', enter: 0.12, skip: [...QUIET, 'kettle'], part: 'line', inst: 'bass', octave: 1, step: 0.25, legato: 0.8,
      pattern: { default: '. . 1 1 . . 1 1 . . 1 1 . . 1 1', pound: '. . 1 . . . 1 . . . 1 . . . 1 .' },
      opts: { cutoff: 650, q: 4, blip: 3, sustain: 0.5, drive: 1.2 }, bus: { gain: 0.8, reverb: 0, duck: 0.5 } },
    { name: 'hats', enter: 0.2, skip: [...QUIET, 'kettle'], part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', closed: 'xxxxxxxxxxxxxxxx', clap: '....x.......x...' },
                 pound: { open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.', clap: '....x.......x...' },
                 build: { closed: 'xxxxxxxxxxxxxxxx', snare: 'x...x...x...x...' },
                 build2: { closed: 'xxxxxxxxxxxxxxxx', snare: 'x.x.x.x.x.x.x.x.' } },
      fill: { default: { closed: 'xxxxxxxxxxxxxxxx', snare: '....x.x.xxxxXXXX' }, build: { snare: 'xxxxxxxxXXXXXXXX' }, build2: { snare: 'xxxxxxxxXXXXXXXX' } },
      kit: { open: { inst: 'hat', gain: 0.45, opts: { freq: 7500 } }, closed: { inst: 'hat', gain: 0.24, opts: { freq: 10000 } },
             clap: { inst: 'clap', gain: 0.6 }, snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.1, freq: 2000 } } },
      bus: { gain: 0.75, reverb: 0.15, autopan: 0.12 } },
    { name: 'ride', enter: 0.55, only: ['secondDrop', ...FINALS], part: 'drums', pattern: { ride: '..x...x...x...x.' },
      kit: { ride: { inst: 'ride', gain: 0.32 } }, bus: { gain: 0.6, reverb: 0.3, pan: -0.25 } },
    // ---- the hard edge: hoover stabs on his chords, a 303, a gated saw, zaps
    { name: 'stabs', enter: 0.4, only: ['pound', 'dropA', 'dropB', ...FINALS], part: 'chords', inst: 'hoover', center: 60, step: 0.25,
      pattern: 'x..x..x...x..x..', opts: { swoop: 0.2, cutoff: 2800 }, bus: { gain: 0.22, reverb: 0.3, delay: 0.2, pan: 0.2 } },
    { name: 'acid', enter: 0.3, only: ['pound', 'call', 'build', ...DROPS, 'build2'], part: 'line', inst: 'acid', octave: 2, step: 0.25, legato: 0.6,
      pattern: '1 1 8 1 1 5 1 8 1 1 10 1 3 1 8 5', opts: { cutoff: 700, q: 15, env: 6, decay: 0.15, drive: 1.8 },
      bus: { gain: 0.36, reverb: 0.15, delay: 0.25, pan: -0.15, lpMove: { pound: [500, 2500], build: [600, 7000], build2: [500, 9000], finalC: [2000, 9000] } } },
    { name: 'gate', enter: 0.45, only: [...DROPS, 'build2'], part: 'chords', inst: 'supersaw', center: 64, legato: 1.02,
      opts: { cutoff: 4200, voices: 7, detune: 22, a: 0.01, r: 0.2, drive: 0.6 }, bus: { gain: 0.24, reverb: 0.4, delay: 0.15, gate: 'x.xxx.xxx.xxx.xx' } },
    { name: 'zaps', enter: 0.4, only: DROPS, part: 'drums',
      pattern: { default: { z: '..............x.', zz: '......x.........' }, finalC: { z: '..x...x...x...x.', zz: '.x.x.x.x.x.x.x.x' } },
      kit: { z: { inst: 'laser', gain: 0.5, opts: { from: 4000, to: 150, len: 0.25 } }, zz: { inst: 'laser', gain: 0.32, opts: { from: 1500, to: 5000, len: 0.07 } } },
      bus: { gain: 0.4, reverb: 0.35, delay: 0.5, autopan: 0.5 } },
    // ---- the hall: a pad, choir, brass on his chords in the last drops
    { name: 'pad', core: true, skip: DROPS, part: 'chords', inst: 'pad', center: 60, legato: 1.03,
      opts: { a: 0.6, r: 1.2, cutoff: 1400 }, bus: { gain: 0.3, reverb: 0.6, chorus: 0.3 } },
    { name: 'choir', enter: 0.5, only: [...BREAK, 'finalB', 'finalC'], part: 'chords', inst: 'choir', center: 62, legato: 1.05,
      opts: { vowel: 'ah', a: 0.4, r: 1.1 }, bus: { gain: 0.4, reverb: 0.75 } },
    { name: 'brass', enter: 0.6, only: ['callDrop', ...FINALS], part: 'chords', inst: 'brass', center: 58, step: 0.25, pattern: 'x.......x.....x.',
      opts: { a: 0.01, r: 0.3, cutoff: 3000 }, bus: { gain: 0.26, reverb: 0.4 } },
  ],

  sections: {
    // the motif with his fermatas, the orchestra alone
    intro: { chords: 'Cm Cm G G', step: 0.5, lead: TUTTI, fx: { impact: true },
      melody: '. G4 G4 G4 Eb4 = = = | = = = = . . . . | . F4 F4 F4 D4 = = = | = = = = . . . . | ' },
    // the strings stacking it, the tremolo opening
    stack: { chords: CH_STACK, step: 0.5, lead: TUTTI, fx: { riser: 2 }, melody: STACK },
    // the kick in, pounding; K2 alone
    pound: { chords: 'Cm Cm G7 G7', step: 0.5, lead: HARD, fx: { crash: true, stutter: 1 },
      melody: '. G4 G4 G4 Eb4 - - - | . . ~2> ~ ~ ~ . . | . F4 F4 F4 D4 - - - | . . . . . . . . | ' },
    // the horns' call; K3 alone under its held B-flat
    call: { chords: 'Bb Eb Eb Eb', step: 0.5, lead: HORNS, fx: { sweep: 2 },
      melody: `${HORN}= = = = . . . . | . . ~3> ~ ~ ~ . . | ` },
    // the second theme, dolce; the first black key (his D-flat) on its beat
    second: { chords: CH_SECOND, step: 0.5, lead: DOLCE, fx: { gap: 1 }, melody: SECOND + SECOND2 },
    // timpani and knobs; K4 alone
    kettle: { chords: 'Cm Cm G7 G7', step: 0.5, lead: TUTTI, fx: { riser: 2 },
      melody: `~4> ~ ~ ~ . . . . | . G4 G4 G4 Eb4 - - - | ~1< ~ ~ ~ . . . . | . F4 F4 F4 D4 - - - | ` },
    build: { chords: 'Cm Cm Cm G7', step: 0.5, lead: HARD, fx: { riser: 4, sweep: 4, gap: 1 }, melody: BUILD },
    dropA: { chords: CH_STACK, step: 0.5, lead: HARD, fx: { crash: true, impact: true, swell: 1 }, melody: STACK },
    // the motif, then the first violins' own entries
    dropB: { chords: 'Cm G7 Cm G7', step: 0.5, lead: HARD, fx: { crash: true, stutter: 2 },
      melody: `${MOTIF}. Eb5 Eb5 Eb5 C5 - - - | . F5 F5 F5 D5 - - - | ` },
    // the horn call into the second theme, on horns and a saw
    callDrop: { chords: 'Bb Eb Eb Bb7', step: 0.5, lead: HORNS, fx: { crash: true, dive: 1 }, melody: HORN + SECOND },
    secondDrop: { chords: CH_SECOND, step: 0.5, lead: HARD, fx: { impact: true, tapestop: 1 }, melody: SECOND + SECOND2 },
    // the breakdown: the motif, then the second theme, in long notes
    breakA: { chords: 'Cm Cm G G', step: 0.5, lead: TUTTI, fx: { down: true },
      melody: 'G4 - G4 - G4 - - - | Eb4 = = = = = = = | F4 - F4 - F4 - - - | D4 = = = = = . . | ' },
    breakB: { chords: 'Eb Eb Bb7 Bb7', step: 0.5, lead: DOLCE, fx: { swell: 2 },
      melody: 'Bb4 = = = Eb5 = = = | D5 = = = Eb5 = = = | F5 = = = C5 = = = | C5 = = = Bb4 = . . | ' },
    build2: { chords: 'Cm Cm Cm G7', step: 0.5, lead: HARD, fx: { riser: 4, sweep: 4, dive: 1, gap: 1 }, melody: BUILD },
    // the last drops a step up
    finalA: { chords: CH_STACK, step: 0.5, lead: FINAL, transpose: 2, fx: { crash: true, impact: true, stutter: 1 }, melody: STACK },
    finalB: { chords: 'Cm G7 Cm G7', step: 0.5, lead: FINAL, transpose: 2, fx: { crash: true, swell: 1 },
      melody: `${MOTIF}. Eb5 Eb5 Eb5 C5 - - - | . F5 F5 F5 D5 - - - | ` },
    finalC: { chords: 'Bb Eb Eb Bb7', step: 0.5, lead: FINAL, transpose: 2, fx: { crash: true, impact: true, gap: 1 }, melody: HORN + SECOND },
    // fate again, back in C minor, his fermatas
    outro: { chords: 'Cm Cm G G', step: 0.5, lead: TUTTI, fx: { dive: 2 },
      melody: '. G4 G4 G4 Eb4 = = = | = = = = . . . . | . F4 F4 F4 D4 = = = | = = = = . . ~2< ~ | ' },
  },
  form: ['intro', 'stack', 'pound', 'call', 'second', 'kettle', 'build', 'dropA', 'dropB', 'callDrop', 'secondDrop', 'breakA', 'breakB', 'build2', 'finalA', 'finalB', 'finalC', 'outro'],
};
