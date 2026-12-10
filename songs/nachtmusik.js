// Eine kleine Nachtmusik: a classic, as heavy dubstep, dark and heavy (David, 2026-12-10: the first cut, French
// house, "misses the vibe entirely. It needs to be dark and heavy"). Mozart's opening exactly as he wrote it
// (Serenade No. 13, K. 525, 1787, public domain), G major, 140 BPM half-time. His notes are unchanged; what makes
// it dark is everything else: his tune an octave and more down on growls and a reese, the backing only his chords'
// roots and fifths (no bright thirds), a music box gone wrong in the intro, a half-time beat that hits like a
// door, the last drops a step lower and heavier still. Four-bar sections, something new in each (DESIGN.md
// "Maximum stimulation").
// Format: see DESIGN.md "Song files".

// Mozart's opening (each of his quarter notes is a beat: two eighth steps)
const HOOK = 'G4 - . D4 G4 - . D4 | G4 D4 G4 B4 D5 - . . | C5 - . A4 C5 - . A4 | C5 A4 F#4 A4 D4 - . . | ';
const HOOK_END = 'G4 - . D4 G4 - . D4 | G4 D4 G4 B4 D5 - . . | C5 - . A4 C5 - . A4 | C5 A4 F#4 A4 G4+B4 = = = | ';
const HOOK_CHORDS = 'G G D7 D';
// his opening stuttered like a chopped record, then in long notes
const STUTTER = 'G4 G4 . D4 G4 G4 . D4 | G4 D4 G4 B4 D5 D5 D5 . | C5 C5 . A4 C5 C5 . A4 | C5 A4 F#4 A4 D4 D4 D4 . | ';
const LONG_A = 'G4 = = = D4 = = = | G4 = = = B4 = = = | D5 = = = = = . . | ~> ~ ~ ~ . . . . | ';
const LONG_B = 'C5 = = = A4 = = = | F#4 = = = A4 = = = | D4 = = = = = . . | ~< ~ ~ ~ . . . . | ';
const BUILD = 'G4 D4 G4 B4 D5 . . . | G4 D4 G4 B4 D5 . . . | G4 D4 G4 B4 D5 D5 D5 D5 | D5 D5 D5 D5 D5 D5 D5 D5 | ';

// a music box gone wrong: a piano an octave down through an old, narrow record, a glockenspiel far off
const BOX = { inst: 'piano', octave: -1, sparkle: false, bus: { gain: 1, lofi: [180, 3200], reverb: 0.7, delay: 0.35 },
  with: [{ inst: 'glock', gain: 0.12 }, { inst: 'strings', octave: -1, gain: 0.3, opts: { a: 0.3, r: 1, cutoff: 1200, vibrato: 6 } }] };
// the dark choir and low strings
const REQUIEM = { inst: 'choir', octave: -1, opts: { vowel: 'oo', a: 0.15, r: 0.9 }, sparkle: false, bus: { gain: 1.2, reverb: 0.7, delay: 0.2 },
  with: [{ inst: 'strings', octave: -1, gain: 0.5, opts: { a: 0.05, r: 0.8, cutoff: 1500, vibrato: 5 } }, { inst: 'brass', octave: -2, gain: 0.3, opts: { a: 0.05, r: 0.6, cutoff: 900 } }] };
// the drop: his tune on a growl an octave down, a reese two down, a closed saw for bite
const GROWL = { inst: 'wub', octave: -1, opts: { wubs: 2, lo: 180, hi: 1600, fm: 2.5, drive: 1.6, sub: 0.4 }, sparkle: false,
  bus: { gain: 1, reverb: 0.2, delay: 0.2 },
  with: [{ inst: 'reese', octave: -2, gain: 0.55, opts: { cutoff: 900 } }, { inst: 'supersaw', octave: -1, gain: 0.25, opts: { cutoff: 1400, voices: 7, detune: 24, drive: 1.4, r: 0.1 } }] };
// the chopped drop: a faster growl
const CHOP = { ...GROWL, opts: { wubs: 4, lo: 200, hi: 2400, fm: 3, drive: 2, sub: 0.4 } };
// the grind: the reese up front, driven brass under it
const GRIND = { inst: 'reese', octave: -1, opts: { cutoff: 1600 }, sparkle: false, bus: { gain: 0.9, reverb: 0.25, delay: 0.2 },
  with: [{ inst: 'electro', octave: -1, gain: 0.4, opts: { cutoff: 900, env: 3, drive: 2 } }, { inst: 'brass', octave: -1, gain: 0.3, opts: { a: 0.01, r: 0.3, cutoff: 1400 } }] };
const FINAL = { ...GROWL, with: [...GROWL.with, { inst: 'choir', octave: -1, gain: 0.25, opts: { vowel: 'oo', a: 0.05, r: 0.6 } },
  { inst: 'brass', octave: -1, gain: 0.3, opts: { a: 0.01, r: 0.4, cutoff: 1200 } }] };

const DROPS = ['drop1', 'drop2', 'drop3', 'grind', 'final1', 'final2', 'final3'];
const FINALS = ['final1', 'final2', 'final3'];
const BREAK = ['break1', 'break2'];
const QUIET = ['intro', 'a1', ...BREAK, 'outro'];
const BUILDS = ['build', 'build2'];

export default {
  format: 1,
  id: 'nachtmusik',
  title: 'Eine kleine Nachtmusik',
  after: 'Wolfgang Amadeus Mozart, Serenade No. 13, K. 525 (1787)',
  drums: 'tr909',
  genre: 'Dubstep',
  vibe: 'A little night music, in the wrong part of the night',
  bpm: 140,
  key: 'G major',
  theme: { scene: 'eclipse', hues: [270, 0], corona: 300 },
  duck: 0.6,
  mix: { room: 'hall', size: 2.6, wet: 0.6, glue: -16, ratio: 4, level: 0.95 },
  delay: { beats: 0.75, feedback: 0.4 },
  lead: GROWL,

  layers: [
    // ---- the dark: a drone on his roots, a low choir and strings on his roots and fifths
    { name: 'drone', core: true, part: 'line', inst: 'reese', octave: 1, step: 4, legato: 1.02, pattern: '1',
      opts: { cutoff: 320 }, bus: { gain: 0.36, reverb: 0.4, lpMove: { intro: [150, 500], break1: [500, 200] } } },
    { name: 'gloom', core: true, only: [...QUIET, 'a2', ...BUILDS], part: 'line', inst: 'strings', octave: 3, step: 2, legato: 1.03,
      pattern: '1 5', opts: { a: 0.6, r: 1.2, cutoff: 900, vibrato: 4 }, bus: { gain: 0.34, reverb: 0.7, lpMove: { build: [400, 2500], build2: [400, 3000] } } },
    { name: 'choir', enter: 0.4, only: [...BREAK, 'a2', 'final1', 'final3'], part: 'line', inst: 'choir', octave: 3, step: 4, legato: 1.05,
      pattern: '1', opts: { vowel: 'oo', a: 0.6, r: 1.3 }, bus: { gain: 0.42, reverb: 0.8 } },
    { name: 'bell', core: true, only: ['intro', 'break1', 'outro'], part: 'line', inst: 'tubular', octave: 3, step: 8, pattern: '1',
      bus: { gain: 0.2, reverb: 0.8, delay: 0.3, pan: -0.3 } },
    // ---- the hit: a half-time beat, a heavy kick and a snare layered with a clap, a sub under the drops
    { name: 'drums', enter: 0.08, skip: QUIET, part: 'drums',
      pattern: { default: { kick: 'x.........x.....', snare: '........x.......', clap: '........x.......', hat: '..x...x...x...x.' },
                 a2: { kick: 'x...............', snare: '........x.......' },
                 drop2: { kick: 'x.....x...x.....', snare: '........x.......', clap: '........x.......', hat: 'x.x.x.x.x.x.x.x.' },
                 grind: { kick: 'x.........x.....', snare: '....x.......x...', clap: '....x.......x...', hat: 'xxxxxxxxxxxxxxxx' },
                 final2: { kick: 'x.....x...x.....', snare: '........x.......', clap: '........x.......', hat: 'x.x.x.x.x.x.x.x.' },
                 build: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.' }, build2: { kick: 'x...x...x...x...', snare: 'xxxxxxxxxxxxxxxx' } },
      fill: { default: { kick: 'x.........x.....', snare: '........x.x.xxXX' }, build: { snare: 'xxxxxxxxXXXXXXXX' }, build2: { snare: 'xxxxxxxxXXXXXXXX' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 120, end: 38, decay: 0.5, click: 0.6, drive: 1.8 } },
             snare: { inst: 'snare', gain: 0.75, opts: { decay: 0.2, freq: 1700 } }, clap: { inst: 'clap', gain: 0.5 },
             hat: { inst: 'hat', gain: 0.22, opts: { freq: 6500 } } },
      bus: { gain: 0.92, reverb: 0.15 } },
    { name: 'sub', enter: 0.2, only: DROPS, part: 'line', inst: 'sub', octave: 1, step: 4, pattern: '1', legato: 0.98, bus: { gain: 0.6, reverb: 0 } },
    { name: 'wubline', enter: 0.35, only: ['drop1', 'drop3', 'final1', 'final3'], part: 'line', inst: 'wub', octave: 1, step: 0.25, legato: 0.9,
      pattern: '1 - - . . . 1 - 5 - . . 1 - - .', opts: { wubs: 1, lo: 120, hi: 900, fm: 2, drive: 1.4, sub: 0.6 }, bus: { gain: 0.36, reverb: 0.1, duck: 0.4 } },
    { name: 'toms', enter: 0.5, only: ['drop3', 'grind', 'final2', 'final3', ...BUILDS], part: 'drums', pattern: { hi: '...x..x.....x.x.', lo: 'x.....x...x.....' },
      kit: { hi: { inst: 'tom', gain: 0.3, opts: { pitch: 110, decay: 0.3 } }, lo: { inst: 'tom', gain: 0.45, opts: { pitch: 65, decay: 0.5 } } },
      bus: { gain: 0.6, reverb: 0.35, autopan: 0.3 } },
    { name: 'metal', enter: 0.45, only: ['drop2', 'grind', ...FINALS], part: 'drums', pattern: { rim: '...x..x....x..x.', z: '..............x.' },
      kit: { rim: { inst: 'rim', gain: 0.3 }, z: { inst: 'laser', gain: 0.4, opts: { from: 1500, to: 50, len: 0.4 } } },
      bus: { gain: 0.5, reverb: 0.35, delay: 0.4, autopan: 0.5 } },
    { name: 'brass', enter: 0.55, only: ['drop3', 'final1', 'final3'], part: 'line', inst: 'brass', octave: 2, step: 0.25,
      pattern: '1 . . . . . 5 . . . 1 . . . . .', opts: { a: 0.01, r: 0.3, cutoff: 1100 }, bus: { gain: 0.28, reverb: 0.45, drive: 0.8 } },
  ],

  sections: {
    // the music box in the dark; K1, K2 alone
    intro: { chords: HOOK_CHORDS, lead: BOX, fx: { swell: 2 },
      melody: 'G4 = = = = = . . | ~1> ~ ~ ~ . . . . | D5 = = = = = . . | ~2< ~ ~ ~ . . . . | ' },
    a1: { chords: HOOK_CHORDS, lead: BOX, melody: HOOK, fx: { riser: 1 } },
    // his opening on a requiem: choir, low strings, the kick like a heartbeat
    a2: { chords: HOOK_CHORDS, lead: REQUIEM, melody: HOOK, fx: { impact: true, sweep: 1 } },
    build: { chords: 'G G G D', lead: REQUIEM, melody: BUILD, fx: { riser: 4, sweep: 4, gap: 1 } },
    drop1: { chords: HOOK_CHORDS, lead: GROWL, melody: HOOK, fx: { crash: true, impact: true, swell: 1 } },
    // the stutter on a faster growl
    drop2: { chords: HOOK_CHORDS, lead: CHOP, melody: STUTTER, fx: { impact: true, stutter: 2 } },
    drop3: { chords: HOOK_CHORDS, lead: GROWL, melody: HOOK_END, fx: { crash: true, tapestop: 1 } },
    // the grind: double-time drums, the reese up front
    grind: { chords: HOOK_CHORDS, lead: GRIND, melody: HOOK, fx: { impact: true, dive: 1 } },
    // the breakdown: his opening in long notes on the requiem; K3, K4 alone
    break1: { chords: 'G G G G', lead: REQUIEM, melody: LONG_A.replace('~>', '~3>'), fx: { down: true } },
    break2: { chords: 'D7 D7 D D', lead: BOX, melody: LONG_B.replace('~<', '~4<'), fx: { swell: 2 } },
    build2: { chords: 'G G G D', lead: GRIND, melody: BUILD, fx: { riser: 4, sweep: 4, dive: 1, gap: 1 } },
    // the last drops a step lower, heavier
    final1: { chords: HOOK_CHORDS, lead: FINAL, transpose: -2, melody: HOOK, fx: { crash: true, impact: true, stutter: 1 } },
    final2: { chords: HOOK_CHORDS, lead: CHOP, transpose: -2, melody: STUTTER, fx: { impact: true, swell: 1 } },
    final3: { chords: HOOK_CHORDS, lead: FINAL, transpose: -2, melody: HOOK_END, fx: { crash: true, impact: true, gap: 1 } },
    // the music box again, winding down
    outro: { chords: 'G G D7 G', lead: BOX, transpose: -2, fx: { dive: 2 },
      melody: 'G4 - . D4 G4 - . D4 | G4 D4 G4 B4 D5 - . . | ~1> ~ ~ ~ . . . . | G4 = = = = = . . | ' },
  },
  form: ['intro', 'a1', 'a2', 'build', 'drop1', 'drop2', 'drop3', 'grind', 'break1', 'break2', 'build2', 'final1', 'final2', 'final3', 'outro'],
};
