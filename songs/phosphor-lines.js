// Phosphor Lines: an original, written for BeatBoxed as acid trance: the TB-303 is the star, its filter opening and
// closing under a hook of our own, and the knobs are the song's second instrument (each of K1-K4 brought in alone,
// in a calm spot, then the squelch sections that trade hook stabs with turns). A minor, 138 BPM, locked as the
// genre likes it. Everything here is BeatBoxed's own.
// Format: see DESIGN.md "Song files".

// the hook: a pedal on A, the line stepping off it
const HOOK_A = 'A4 . . A4 . . C5 . A4 . G4 . E4 . . . | A4 . . A4 . . C5 . D5 . C5 . A4 . . . | '
  + 'A4 . . A4 . . C5 . A4 . G4 . E4 . . . | A4 . . A4 . . E5 . D5 . C5 . . . . . | ';
// its answer, a step higher
const HOOK_B = 'E5 . . E5 . . G5 . E5 . D5 . C5 . . . | E5 . . E5 . . G5 . A5 . G5 . E5 . . . | '
  + 'D5 . . D5 . . F5 . E5 . D5 . C5 . . . | B4 . . C5 . . D5 . E5 . . . . . . . | ';
// the squelch: hook stabs traded with knob turns (each turn a beat clear of the keys)
const SQUELCH = 'A4 . . A4 . . . . ~3> ~ ~ ~ ~ ~ ~ ~ | . . . . A4 . . A4 . . . . ~3< ~ ~ ~ | '
  + '~ ~ ~ ~ . . . . C5 . . C5 . . . . | . . . . ~1> ~ ~ ~ ~ ~ ~ ~ . . . . | ';
const SQUELCH2 = 'E5 . . E5 . . . . ~2> ~ ~ ~ ~ ~ ~ ~ | . . . . D5 . . C5 . . . . ~4< ~ ~ ~ | '
  + '~ ~ ~ ~ . . . . A4 . . G4 . . . . | . . . . ~3> ~ ~ ~ ~ ~ ~ ~ . . . . | ';
// the build: the hook's pedal, faster and faster, then up the scale
const BUILD = 'A4 . . . A4 . . . A4 . . . A4 . . . | A4 . A4 . A4 . A4 . A4 . A4 . A4 . A4 . | '
  + 'C5 . C5 . D5 . D5 . E5 . E5 . G5 . G5 . | A5 . A5 . A5 . A5 . A5 . . . . . . . | ';

const CH_A = 'Am F Am G', CH_B = 'C Am Dm E';

// the 303 singing the hook, a square 303 an octave under
const ACID = { inst: 'acid', opts: { cutoff: 1000, q: 14, env: 5, decay: 0.18, drive: 1.5 }, sparkle: false,
  bus: { gain: 0.85, reverb: 0.25, delay: 0.35 },
  with: [{ inst: 'acid', octave: -1, gain: 0.5, opts: { wave: 'square', cutoff: 600, q: 15, env: 7, drive: 1.4 } },
         { inst: 'bell', octave: 1, gain: 0.12, opts: { decay: 0.4, index: 2, ratio: 3.5 } }] };
// the drop lead: a bright supersaw over the 303, a pluck an octave up
const SAW = { inst: 'supersaw', opts: { cutoff: 3600, voices: 7, detune: 16, env: 2, snap: 0.05, r: 0.12 }, sparkle: false,
  bus: { gain: 0.85, reverb: 0.3, delay: 0.4 },
  with: [{ inst: 'acid', gain: 0.3, opts: { cutoff: 1600, q: 12, env: 4, decay: 0.15, drive: 1.3 } },
         { inst: 'pluck', octave: 1, gain: 0.25, opts: { cutoff: 3000, decay: 0.12 } }] };
// the last drops: everything
const FINAL = { ...SAW, with: [...SAW.with, { inst: 'hoover', octave: -1, gain: 0.2, opts: { swoop: 0.3, cutoff: 2600 } },
  { inst: 'bell', octave: 1, gain: 0.18, opts: { decay: 0.6, index: 2, ratio: 3.5 } }] };
// the breakdown: a soft lead in long notes, strings and choir
const GLOW = { inst: 'lead', opts: { cutoff: 2400, vibrato: 8, a: 0.05, r: 0.6 }, sparkle: false, bus: { gain: 0.8, reverb: 0.6, delay: 0.35 },
  with: [{ inst: 'strings', gain: 0.4, opts: { a: 0.2, r: 0.8, cutoff: 4000 } }, { inst: 'choir', gain: 0.25, opts: { vowel: 'ah', a: 0.3, r: 1 } }] };
// the intro's voice: the 303 alone, closed down
const DARK = { ...ACID, opts: { cutoff: 500, q: 16, env: 4, decay: 0.3, drive: 1.2 }, with: [] };

const DROPS = ['dropA', 'dropB', 'dropC', 'finalA', 'finalB'];
const SQ = ['squelch', 'squelch2'];
const BREAK = ['breakA', 'breakB'];

export default {
  format: 1,
  id: 'phosphor-lines',
  title: 'Phosphor Lines',
  drums: 'tr909',
  genre: 'Acid trance',
  vibe: 'A green laser through the smoke, the 303 and four knobs to ride it',
  bpm: 138,
  key: 'A minor',
  theme: { scene: 'tunnel', hues: [95, 280], corona: 110 },
  duck: 0.55,
  mix: { room: 'hall', size: 2.4, wet: 0.7, glue: -16, pingpong: true, level: 0.7 },
  delay: { beats: 0.75, feedback: 0.45 },
  lead: ACID,

  layers: [
    // ---- the acid: the 303 line under everything, its filter riding the sections
    { name: 'acid', core: true, skip: [...BREAK], part: 'riff', inst: 'acid', step: 0.25, legato: 0.6,
      pattern: { default: 'A1 A2 A1 E2 A1 C3 A1 G2 A1 A2 A1 C2 A1 D3 C3 E2', squelch: 'A1 . A2 C3 . A1 E2 . A1 A2 . G2 A1 . D3 A2',
                 squelch2: 'A1 . A2 C3 . A1 E2 . A1 A2 . G2 A1 . D3 A2' },
      opts: { cutoff: 600, q: 15, env: 6, decay: 0.16, drive: 1.6 },
      bus: { gain: 0.45, reverb: 0.15, delay: 0.25, pan: 0.1,
             lpMove: { intro: [300, 900], groove: [400, 1800], hookA: [800, 2500], squelch: [500, 7000], build: [700, 8000],
                       squelch2: [7000, 500], build2: [400, 9000], outro: [2500, 300] } } },
    { name: 'acid2', enter: 0.45, only: [...SQ, ...DROPS], part: 'riff', inst: 'acid', step: 0.25, legato: 0.5,
      pattern: '. . E3 . . A3 . . G3 . . E3 . . C4 .', opts: { wave: 'square', cutoff: 900, q: 13, env: 5, decay: 0.12, drive: 1.3 },
      bus: { gain: 0.28, reverb: 0.2, delay: 0.5, pan: -0.35, lpMove: { squelch: [600, 4000], squelch2: [4000, 600] } } },
    // ---- the engine: kick, sub, rolling bass, hats, claps, ride
    { name: 'kick', enter: 0.1, skip: ['intro', ...BREAK, 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, groove: { kick: 'x...x...x...x...' }, build: { kick: 'x...x...x...x...' } },
      fill: { default: { kick: 'x...x...x.x.xxxx' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 160, end: 45, decay: 0.32, click: 0.5, drive: 1.2 } } },
      bus: { gain: 0.95, reverb: 0.05 } },
    { name: 'boom', enter: 0.5, only: DROPS, part: 'drums', pattern: { sub: 'x...............' },
      kit: { sub: { inst: 'kick', gain: 0.6, opts: { start: 70, end: 35, decay: 0.9, click: 0 } } }, bus: { gain: 0.6, lp: 300 } },
    { name: 'roll', enter: 0.15, skip: ['intro', 'groove', ...BREAK, 'outro'], part: 'line', inst: 'bass', octave: 1, step: 0.25, legato: 0.7,
      pattern: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1', opts: { cutoff: 620, q: 3, blip: 3, sustain: 0.4 }, bus: { gain: 0.8, reverb: 0, duck: 0.4 } },
    { name: 'hats', enter: 0.2, skip: ['intro', ...BREAK, 'outro'], part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', closed: 'xxxxxxxxxxxxxxxx', clap: '....x.......x...' },
                 groove: { open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.' },
                 squelch: { open: '..o...o...o...o.', closed: 'x.xx.xx.x.xx.xxx', clap: '....x.......x..x' },
                 build: { closed: 'xxxxxxxxxxxxxxxx', snare: 'x...x...x...x...' },
                 build2: { closed: 'xxxxxxxxxxxxxxxx', snare: 'x.x.x.x.x.x.x.x.' } },
      fill: { default: { closed: 'xxxxxxxxxxxxxxxx', snare: '....x.x.xxxxXXXX' },
              build: { snare: 'xxxxxxxxXXXXXXXX' }, build2: { snare: 'xxxxxxxxXXXXXXXX' } },
      kit: { open: { inst: 'hat', gain: 0.42, opts: { freq: 8000 } }, closed: { inst: 'hat', gain: 0.22, opts: { freq: 10000 } },
             clap: { inst: 'clap', gain: 0.55 }, snare: { inst: 'snare', gain: 0.55, opts: { decay: 0.1, freq: 2200 } } },
      bus: { gain: 0.75, reverb: 0.15, autopan: 0.13 } },
    { name: 'ride', enter: 0.55, only: ['dropB', 'dropC', 'finalA', 'finalB'], part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.' },
      kit: { ride: { inst: 'ride', gain: 0.3 } }, bus: { gain: 0.6, reverb: 0.3, pan: -0.25 } },
    { name: 'perc', enter: 0.35, only: [...SQ, 'dropB', 'dropC', 'finalB'], part: 'drums',
      pattern: { rim: '...x..x....x..x.', cow: '..........x.....' },
      kit: { rim: { inst: 'rim', gain: 0.35 }, cow: { inst: 'cowbell', gain: 0.25 } }, bus: { gain: 0.55, reverb: 0.3, delay: 0.4, autopan: 0.5 } },
    // ---- the air: the Juno pad, a gated saw in the drops, stabs, zaps, plucks on the ping-pong
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 62, legato: 1.03, skip: DROPS,
      opts: { a: 0.8, r: 1.4, cutoff: 1400 }, bus: { gain: 0.35, reverb: 0.6, chorus: 0.4, phaser: 0.12 } },
    { name: 'gate', enter: 0.45, only: DROPS, part: 'chords', inst: 'supersaw', center: 64, legato: 1.02,
      opts: { cutoff: 3600, voices: 5, detune: 20, a: 0.01, r: 0.25 }, bus: { gain: 0.25, reverb: 0.4, delay: 0.15, gate: 'x.xx.x.xx.xx.x.x' } },
    { name: 'stabs', enter: 0.4, only: ['hookB', ...SQ, 'dropB', 'finalA', 'finalB'], part: 'chords', inst: 'supersaw', center: 67, step: 0.25,
      pattern: '..x...x...x..x..', opts: { cutoff: 4200, voices: 5, detune: 18, env: 4, snap: 0.04, r: 0.08 },
      bus: { gain: 0.24, reverb: 0.3, delay: 0.3, pan: 0.2 } },
    { name: 'zaps', enter: 0.4, only: [...SQ, ...DROPS], part: 'drums',
      pattern: { default: { z: '..............x.', zz: '......x.........' }, squelch2: { z: 'x.....x.....x...', zz: '...x.....x....x.' },
                 finalB: { z: '..x...x...x...x.', zz: '.x.x.x.x.x.x.x.x' } },
      kit: { z: { inst: 'laser', gain: 0.55, opts: { from: 4200, to: 180, len: 0.25 } }, zz: { inst: 'laser', gain: 0.35, opts: { from: 1600, to: 5200, len: 0.08 } } },
      bus: { gain: 0.4, reverb: 0.35, delay: 0.5, autopan: 0.5 } },
    { name: 'plucks', enter: 0.35, only: ['dropB', 'dropC', 'finalA', 'finalB'], part: 'line', inst: 'pluck', octave: 5,
      pattern: '1 5 8 5 3 5 8 5 1 5 8 10 8 5 3 5', opts: { cutoff: 2800, decay: 0.1 }, bus: { gain: 0.28, reverb: 0.3, delay: 0.5, autopan: 0.7 } },
    // ---- the breakdown's warmth, the last drops' weight
    { name: 'choir', enter: 0.5, only: [...BREAK, 'finalB'], part: 'chords', inst: 'choir', center: 65, legato: 1.05,
      opts: { vowel: 'ah', a: 0.5, r: 1.2 }, bus: { gain: 0.38, reverb: 0.75 } },
    { name: 'strings', enter: 0.3, only: [...BREAK, 'build2'], part: 'chords', inst: 'strings', center: 60, legato: 1.04,
      opts: { a: 0.6, r: 1.2, cutoff: 3500, vibrato: 4 }, bus: { gain: 0.35, reverb: 0.6, lpMove: { build2: [800, 6000] } } },
    { name: 'bells', core: true, only: ['intro', ...BREAK, 'outro'], part: 'riff', inst: 'bell', step: 1, pattern: 'A5 . E6 . . . C6 . . G5 . . . . . .',
      opts: { decay: 2.4, index: 1.5, ratio: 3.5 }, bus: { gain: 0.22, reverb: 0.7, delay: 0.5, pan: 0.35 } },
  ],

  sections: {
    // K1 comes in alone, over the 303 still closed down
    intro: { chords: 'Am Am Am Am', step: 0.5, lead: DARK, fx: { swell: 2 },
      melody: 'A4 = = = . . . . | . . ~1> ~ ~ ~ . . | E4 = = = . . . . | . . . . . . . . | ' },
    // the kick in; K2 alone
    groove: { chords: 'Am Am F G', step: 0.5, lead: DARK, fx: { riser: 1 },
      melody: 'A4 . . . C5 . . . | A4 . . . . . . . | . . ~2< ~ ~ ~ . . | E5 . . . . . . . | ' },
    hookA: { chords: CH_A, step: 0.25, lead: ACID, melody: HOOK_A, fx: { crash: true, stutter: 1 } },
    hookB: { chords: CH_B, step: 0.25, lead: ACID, melody: HOOK_B, fx: { gap: 1 } },
    // K3 alone between stabs; the 303 opening up
    squelch: { chords: CH_A, step: 0.25, lead: ACID, melody: SQUELCH, fx: { impact: true, sweep: 2 } },
    build: { chords: 'Am F G E', step: 0.25, lead: ACID, melody: BUILD, fx: { riser: 4, sweep: 4, gap: 1 } },
    dropA: { chords: CH_A, step: 0.25, lead: SAW, melody: HOOK_A, fx: { crash: true, impact: true, swell: 1 } },
    dropB: { chords: CH_B, step: 0.25, lead: SAW, melody: HOOK_B, fx: { crash: true, stutter: 2 } },
    squelch2: { chords: CH_B, step: 0.25, lead: ACID, melody: SQUELCH2, fx: { impact: true, tapestop: 1 } },
    dropC: { chords: CH_A, step: 0.25, lead: ACID, melody: HOOK_A, fx: { crash: true, dive: 1 } },
    // the breakdown: long notes; K4 alone, then the first black key alone, on its beat
    breakA: { chords: 'Am F E Am', step: 0.5, lead: GLOW, fx: { down: true },
      melody: 'E5 = = = = = . . | . . ~4> ~ ~ ~ . . | . . *G#4 = = = . . | A4 = = = = = = = | ' },
    breakB: { chords: 'C G Am E', step: 0.5, lead: GLOW, fx: { swell: 2 },
      melody: 'C5 = = = = = . . | B4 = = = = = . . | A4 = = = = = = = | . . ~3> ~ ~ ~ . . | ' },
    build2: { chords: 'Am F G E', step: 0.25, lead: ACID, melody: BUILD, fx: { riser: 4, sweep: 4, dive: 1, gap: 1 } },
    finalA: { chords: CH_A, step: 0.25, lead: FINAL, melody: HOOK_A, fx: { crash: true, impact: true, stutter: 1 } },
    finalB: { chords: CH_B, step: 0.25, lead: FINAL, transpose: 2, melody: HOOK_B, fx: { crash: true, impact: true, swell: 2 } },
    outro: { chords: 'Am Am Am Am', step: 0.5, lead: DARK, transpose: 2, fx: { dive: 2 },
      melody: 'A4 = = = . . . . | . . ~1< ~ ~ ~ . . | E4 = = = = = = = | = = = = . . . . | ' },
  },
  form: ['intro', 'groove', 'hookA', 'hookB', 'squelch', 'build', 'dropA', 'dropB', 'squelch2', 'dropC', 'breakA', 'breakB', 'build2', 'finalA', 'finalB', 'outro'],
};
