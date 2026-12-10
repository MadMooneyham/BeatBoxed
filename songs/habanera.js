// Habanera: Carmen's entrance, as moombahton. Bizet's opening phrase exactly as he wrote it (Carmen, Act I,
// "L'amour est un oiseau rebelle", 1875, public domain), D minor, 108 BPM, with the cello's habanera bass under it,
// the bass rhythm moombahton's own dembow grew out of. Only Bizet's notes; everything around them changes every
// four bars (DESIGN.md "Maximum stimulation"):
//   an old record of the cello, a reverse swell; the phrase on a muted trumpet over congas (HEY!); through a talk
//   box as a half-time dembow comes in (a stutter); a build of its first notes, faster and faster, into a dead gap
//   and a shout; the drop (air horns, a squealing Dutch-house stack, the cello's line on an 808, stabs on the dembow);
//   the drop bigger (lasers, plucks on the ping-pong, open hats), into a tape stop; a half-time switch an octave down
//   on a wobbling growl over a reese, then tribal toms (a stutter); a breakdown on a Spanish guitar with castanets,
//   then flamenco strums and a choir; the breakdown slowed to 92, the habanera's own sway; a build racing
//   from 100 to 120; the last drop at 120 with horns an octave up, then
//   the same a step higher at 124 with everything at once; the outro slowing down on the record, ending in a tape stop. The intro sways
//   in at 92 and each section pushes a little faster into the first drop at 112.
// His 2/4 bar is two beats; each of his sixteenths is a step (step: 0.25). The triplets are bent straight into
// the dembow's sixteenths and the little turn on F is left out: style and rhythm, never notes. The chromatic notes
// (C#, B, G#) are the black keys.
// Format: see DESIGN.md "Song files".

// Carmen, smoky: a harmon-muted trumpet, a clarinet an octave under, a breath of strings
const MUTED = { inst: 'trumpet', opts: { mute: 'harmon', scoop: 90, vibrato: 18 }, sparkle: false,
  with: [{ inst: 'clarinet', octave: -1, gain: 0.3, opts: { dark: 0.6 } }, { inst: 'strings', gain: 0.18, opts: { a: 0.05, r: 0.3, cutoff: 3500 } }] };
// Carmen through a talk box, a saw behind it, a talk box an octave down
const TALK = { inst: 'talkbox', opts: { from: 'ah', to: 'oo', glide: 0.08 }, sparkle: false,
  with: [{ inst: 'supersaw', gain: 0.22, opts: { cutoff: 2600, voices: 5, detune: 10, r: 0.1 } }, { inst: 'talkbox', octave: -1, gain: 0.3, opts: { from: 'oh', to: 'ah' } }] };
// the drop: the Dutch-house squeal bending up into each note, a stab, brass an octave down
const SQUEAL = { inst: 'screech', opts: { bend: 160, sweep: 2600, drive: 1.6 }, sparkle: false,
  with: [{ inst: 'supersaw', gain: 0.3, opts: { cutoff: 3600, voices: 5, detune: 16, env: 4, snap: 0.07, r: 0.12 } },
         { inst: 'brass', octave: -1, gain: 0.3, opts: { cutoff: 2400, a: 0.02, r: 0.2 } }] };
// bigger: the same with a squeak an octave up and a fat supersaw under it all
const SQUEAL_BIG = { ...SQUEAL, with: [...SQUEAL.with,
  { inst: 'bounce', octave: 1, gain: 0.22, opts: { dive: 12, q: 12, decay: 0.1 } },
  { inst: 'supersaw', octave: -1, gain: 0.22, opts: { cutoff: 2000, voices: 5, detune: 24, sub: 0.3, r: 0.15 } }] };
// an octave down: a wobbling growl (moombahcore), the squeal an octave up, quiet
const GROWL = { inst: 'wub', opts: { wubs: 2, lo: 300, hi: 2600, fm: 1.2, drive: 1.4, sub: 0.3 }, sparkle: false,
  with: [{ inst: 'screech', octave: 1, gain: 0.25, opts: { bend: 120, sweep: 2200, drive: 1.2 } }] };
// the growl harder: faster wobbles, the squeal louder, a hoover's swoop
const GROWL_BIG = { inst: 'wub', opts: { wubs: 4, lo: 250, hi: 3400, fm: 1.6, drive: 1.6, sub: 0.35 }, sparkle: false,
  with: [{ inst: 'screech', octave: 1, gain: 0.35, opts: { bend: 160, sweep: 2600, drive: 1.4 } }, { inst: 'hoover', gain: 0.25, opts: { swoop: 0.5, cutoff: 2800 } }] };
// the breakdown: a Spanish guitar, the choir
const GUITAR = { inst: 'guitar', opts: { bright: 0.55, decay: 1.6, drive: 0, gain: 1 }, bus: { reverb: 0.55, delay: 0.25 }, sparkle: false,
  with: [{ inst: 'choir', gain: 0.35, opts: { vowel: 'ah', a: 0.15, r: 0.8 } }] };
const GUITAR_STRINGS = { ...GUITAR, with: [...GUITAR.with, { inst: 'strings', gain: 0.35, opts: { a: 0.2, r: 0.8, cutoff: 4000, vibrato: 4 } }] };

// Bizet's phrase: r4 d8 cis | (c c c)3 b bes | a8 a16 a gis8 g | (f g f) e16 f g8 f | e8 ...
// Two of his bars to one of ours. `start`: the rest he opens on, or the E the last phrase ended on.
const PHRASE = (start) => `${start} . . . D5 . *C#5 . C5 . C5 C5 *B4 . Bb4 . | A4 . A4 A4 *G#4 . G4 . F4 . E4 F4 G4 . F4 . | `;
const THEME = (start) => PHRASE(start) + PHRASE('E4');                    // the phrase twice, as Carmen sings it
const PHRASE_LOW = (start) => `${start} . . . D4 . *C#4 . C4 . C4 C4 *B3 . Bb3 . | A3 . A3 A3 *G#3 . G3 . F3 . E3 F3 G3 . F3 . | `;
const THEME_LOW = (start) => PHRASE_LOW(start) + PHRASE_LOW('E3');
const PHRASE_UP = 'E5 . . . D6 . C#6 . C6 . C6 C6 B5 . Bb5 . A5 . A5 A5 G#5 . G5 . F5 . E5 F5 G5 . F5 .';   // (the horns, an octave up)
// a build: the phrase's first notes, faster and faster (`start`: what the bar before ended on)
const BUILD = (start) => `${start} . . . D5 . . . *C#5 . . . D5 . . . | *C#5 . . . D5 . *C#5 . D5 . *C#5 . C5 . *B4 . | `
  + 'D5 . *C#5 . C5 . *B4 . D5 . *C#5 . C5 . *B4 . | D5 *C#5 C5 *B4 D5 *C#5 C5 *B4 D5 . D5 . D5 D5 D5 D5 | ';
// the phrase in long notes (the breakdown, in eighths): the chromatic fall, held
const LONG_A = 'D5 = = = *C#5 = = = | C5 = = = *B4 = = = | Bb4 = = = A4 = . . | ~> ~ ~ ~ . . . . | ';
const LONG_B = 'A4 = *G#4 = G4 = = = | F4 = E4 = F4 = G4 = | F4 = = = = = . . | ~< ~ ~ ~ . . . . | ';
const CHORDS = 'Dm A7,Dm Dm A7,Dm';
// the cello's habanera: d8 r16 a16 f8 a8, every bar of his
const CELLO = 'D2 . . A1 F2 . A1 .';

const DROPS = ['dropA', 'dropB', 'finalA', 'finalB'];
const HALF = ['switchA', 'switchB'];
const BREAK = ['breakA', 'breakB'];

export default {
  format: 1,
  id: 'habanera',
  title: 'Habanera',
  after: 'Georges Bizet, Carmen (1875)',
  drums: 'tr808',
  genre: 'Moombahton',
  vibe: 'Seville after dark, a red rose and a dembow',
  bpm: 108,                                       // (the drops; the song runs 92 to 124, see the sections)
  key: 'D minor',
  deliberate: { black: 'the chromatic descent is the tune itself (David, 2026-12-10)' },
  theme: { scene: 'eclipse', hues: [350, 28], corona: 12 },
  duck: 0.5,
  mix: { room: 'plate', size: 1.7, wet: 0.7, glue: -17, pingpong: true, level: 0.72 },
  delay: { beats: 0.75, feedback: 0.4 },
  lead: { ...SQUEAL, bus: { gain: 0.85, reverb: 0.25, delay: 0.25 } },

  layers: [
    // ---- the bed: Bizet's own bass, an old record, strings
    { name: 'cello', core: true, part: 'riff', inst: 'upright', step: 0.25, legato: 0.9, pattern: CELLO,
      opts: { bright: 0.35, decay: 0.9 }, bus: { gain: 0.8, reverb: 0.15 } },
    { name: 'record', core: true, only: ['intro', 'breakA', 'outro'], part: 'drums', pattern: { crackle: 'x...x...x...x...' },
      kit: { crackle: { inst: 'crackle', gain: 0.6 } }, bus: { gain: 0.45 } },
    { name: 'strings', core: true, only: ['intro', 'themeA', 'themeB', ...BREAK, 'outro'], part: 'chords', inst: 'strings', center: 62, legato: 1.02,
      opts: { a: 0.4, r: 0.8, cutoff: 3000, vibrato: 3 }, bus: { gain: 0.42, reverb: 0.5, lpMove: { intro: [500, 2500], breakB: [800, 5000] } } },
    // ---- the hands: congas and claves, swinging side to side
    { name: 'hands', core: true, skip: ['intro', 'build', 'build2', 'breakA', 'outro'], part: 'drums',
      pattern: { lo: 'x..x....x..x....', hi: '....x.x.....x.xx', clave: '...x..x....x..x.' },
      kit: { lo: { inst: 'conga', gain: 0.45, opts: { pitch: 180 } }, hi: { inst: 'conga', gain: 0.4, opts: { pitch: 280, slap: true } },
             clave: { inst: 'rim', gain: 0.35 } },
      bus: { gain: 0.7, reverb: 0.2, autopan: 0.23 } },
    { name: 'shaker', enter: 0.2, skip: ['intro', 'themeA', 'breakA', 'outro'], part: 'drums', pattern: { shake: 'x.xxx.xxx.xxx.xx' },
      kit: { shake: { inst: 'shaker', gain: 0.35 } }, bus: { gain: 0.5, reverb: 0.1, autopan: 0.4 } },
    // ---- the dembow: the kick on every beat, the snare and a clap on the habanera's offbeats; switched up as it goes
    { name: 'dembow', enter: 0.15, skip: ['intro', 'themeA', ...BREAK, 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', snare: '...x..x....x..x.', clap: '...x..x....x..x.', hat: '..x...x...x...x.' },
                 themeB: { kick: 'x.......x.......', snare: '...x..x....x..x.' },
                 build: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.', hat: 'xxxxxxxxxxxxxxxx' },
                 build2: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.', hat: 'xxxxxxxxxxxxxxxx' },
                 dropB: { kick: 'x...x...x...x...', snare: '...x..x....x..x.', clap: '...x..x....x..x.', hat: 'x.xxx.xxx.xxx.xx', open: '..o...o...o...o.' },
                 finalB: { kick: 'x...x...x...x...', snare: '...x..x....x..xx', clap: '...x..x....x..x.', hat: 'x.xxx.xxx.xxx.xx', open: '..o...o...o...o.' },
                 switchA: { kick: 'x.....x...x.....', snare: '........x.......', hat: 'x.x.x.x.x.x.x.x.' },
                 switchB: { kick: 'x.....x...x...x.', snare: '........x.....x.', hat: 'x.x.x.xxx.x.xxxx' } },
      fill: { default: { kick: 'x...x...x.......', snare: '...x..x.x.xxXXXX', clap: '...x..x.........' },
              build: { kick: 'x.x.x.x.xxxxxxxx', snare: 'xxxxxxxxXXXXXXXX' }, build2: { kick: 'x.x.x.x.xxxxxxxx', snare: 'xxxxxxxxXXXXXXXX' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 150, end: 44, decay: 0.42, click: 0.45, drive: 1.1 } },
             snare: { inst: 'snare', gain: 0.8, opts: { decay: 0.14, freq: 2400 } }, clap: { inst: 'clap', gain: 0.55 },
             hat: { inst: 'hat', gain: 0.32, opts: { freq: 9000 } }, open: { inst: 'hat', gain: 0.45, opts: { freq: 8500 } } },
      bus: { gain: 0.95, reverb: 0.1 } },
    // ---- the low end: the cello's line on an 808 in the drops; a reese under the switch
    { name: '808', enter: 0.15, only: [...DROPS, 'build', 'build2'], part: 'riff', inst: 'bass808', octave: 1, step: 0.25, legato: 1,
      pattern: CELLO, opts: { glide: 1.3, decay: 0.5, drive: 1 }, bus: { gain: 0.7, reverb: 0 } },
    { name: 'reese', enter: 0.2, only: HALF, part: 'line', inst: 'reese', octave: 2, step: 0.5, pattern: '1 - - - - - - - 1 - - - 5 - - -',
      opts: { cutoff: 700, rate: 1.4, detune: 20 }, bus: { gain: 0.42, reverb: 0.05, drive: 0.8 } },
    // ---- the drops' colour
    { name: 'stabs', enter: 0.4, only: [...DROPS, ...HALF], part: 'chords', inst: 'supersaw', center: 64,
      pattern: { default: '...x..x....x..x.', switchA: 'x.......x.......', switchB: 'x.......x.....x.' }, legato: 0.25,
      opts: { cutoff: 3000, voices: 5, detune: 18, env: 5, snap: 0.07 }, bus: { gain: 0.32, reverb: 0.25, delay: 0.15, pan: -0.2 } },
    { name: 'plucks', enter: 0.35, only: ['dropB', 'switchB', 'finalA', 'finalB'], part: 'line', inst: 'pluck', octave: 5,
      pattern: '1 5 8 5 10 8 5 8 1 5 8 5 10 8 12 10', opts: { cutoff: 2600, decay: 0.12 }, bus: { gain: 0.3, reverb: 0.3, delay: 0.5, autopan: 0.6 } },
    { name: 'horns', enter: 0.55, only: DROPS, part: 'chords', inst: 'brass', center: 62,
      pattern: { default: 'x.......x.......', finalB: 'x..x..x.x...x...' }, legato: 0.9,
      opts: { cutoff: 3200, a: 0.03, r: 0.3, vibrato: 3 }, bus: { gain: 0.36, reverb: 0.4, pan: 0.25 } },
    { name: 'toms', enter: 0.4, only: ['switchB', 'finalB'], part: 'drums', pattern: { hi: '..x.....x.x.....', lo: '......x.....x.x.' },
      kit: { hi: { inst: 'tom', gain: 0.6, opts: { pitch: 190 } }, lo: { inst: 'tom', gain: 0.65, opts: { pitch: 110 } } },
      bus: { gain: 0.7, reverb: 0.25, autopan: 0.3 } },
    { name: 'lasers', enter: 0.5, only: ['dropB', 'finalB'], part: 'drums', pattern: { z: '............x...', zz: '..............x.' },
      kit: { z: { inst: 'laser', gain: 0.8 }, zz: { inst: 'laser', gain: 0.6, opts: { from: 3600, to: 300, len: 0.12 } } },
      bus: { gain: 0.45, reverb: 0.3, delay: 0.45, pan: 0.3 } },
    { name: 'crowd', enter: 0.6, only: ['finalA', 'finalB'], part: 'drums', pattern: { hey: '............x...' },
      kit: { hey: { inst: 'shout', gain: 0.7 } }, bus: { gain: 0.5, reverb: 0.35, delay: 0.2 } },
    // ---- Spain
    { name: 'castanets', core: true, only: BREAK, part: 'drums', pattern: { c: 'x.xxx.x.x.xxx.x.' },
      kit: { c: { inst: 'tick', gain: 0.45 } }, bus: { gain: 0.8, reverb: 0.3, autopan: 0.5 } },
    { name: 'strums', enter: 0.3, only: ['breakB', 'finalB'], part: 'chords', inst: 'guitar', center: 57, pattern: 'x.xxx.x.x.xxx.x.', legato: 0.3,
      opts: { bright: 0.65, decay: 0.6, strum: 0.03 }, bus: { gain: 0.42, reverb: 0.3, pan: -0.3 } },
    { name: 'choir', enter: 0.55, only: ['breakB', 'finalA', 'finalB'], part: 'chords', inst: 'choir', center: 65, legato: 1.05,
      opts: { vowel: 'ah', a: 0.4, r: 1 }, bus: { gain: 0.42, reverb: 0.7 } },
    { name: 'octave', enter: 0.5, only: ['finalA', 'finalB'], part: 'riff', inst: 'brass', step: 0.25, legato: 0.9, pattern: PHRASE_UP,
      opts: { cutoff: 4000, a: 0.02, r: 0.2 }, bus: { gain: 0.28, reverb: 0.4, delay: 0.2, pan: -0.15 } },
  ],

  sections: {
    intro: {
      chords: 'Dm Dm Dm A7', lead: MUTED, bpm: [92, 100], fx: { swell: 2 },
      melody: 'D5 = = = = = . . | ~> ~ ~ ~ . . . . | A4 = = = = = . . | ~< ~ ~ ~ . . . . | ',
    },
    themeA: { chords: CHORDS, step: 0.25, lead: MUTED, bpm: [100, 104], melody: THEME('.'), fx: { shout: true } },
    themeB: { chords: CHORDS, step: 0.25, lead: TALK, bpm: [104, 108], melody: THEME('E4'), fx: { stutter: 1 } },
    build: { chords: 'Dm Dm A7 A7', step: 0.25, lead: TALK, bpm: [108, 112], melody: BUILD('E4'), fx: { riser: 4, sweep: 4, gap: 1, shout: true } },
    dropA: { chords: CHORDS, step: 0.25, lead: SQUEAL, melody: THEME('.'), fx: { crash: true, impact: true, horn: true, swell: 1 } },
    dropB: { chords: CHORDS, step: 0.25, lead: SQUEAL_BIG, melody: THEME('E4'), fx: { crash: true, tapestop: 1 } },
    switchA: { chords: CHORDS, step: 0.25, lead: GROWL, melody: THEME_LOW('.'), fx: { impact: true, shout: true } },
    switchB: { chords: CHORDS, step: 0.25, lead: GROWL_BIG, bpm: [112, 116], melody: THEME_LOW('E3'), fx: { crash: true, stutter: 2 } },
    breakA: { chords: 'Dm Dm Dm A7', lead: GUITAR, bpm: 92, melody: LONG_A, fx: { down: true } },
    breakB: { chords: 'A7 Dm Dm A7', lead: GUITAR_STRINGS, bpm: [92, 100], melody: LONG_B, fx: { swell: 2 } },
    build2: { chords: 'Dm Dm A7 A7', step: 0.25, lead: TALK, bpm: [100, 120], melody: BUILD('.'), fx: { riser: 4, sweep: 4, dive: 1, gap: 1, shout: true } },
    finalA: { chords: CHORDS, step: 0.25, lead: SQUEAL_BIG, bpm: 120, melody: THEME('.'), fx: { crash: true, impact: true, horn: true, stutter: 1 } },
    finalB: { chords: CHORDS, step: 0.25, lead: SQUEAL_BIG, transpose: 2, bpm: 124, melody: THEME('E4'), fx: { crash: true, impact: true, horn: true, swell: 2 } },
    outro: {
      chords: 'Dm A7,Dm Dm Dm', step: 0.25, lead: MUTED, transpose: 2, bpm: [124, 96], fx: { tapestop: 2 },
      melody: PHRASE('E4') + 'E4 = = = = = = = . . . . . . . . | D4+A4 = = = = = = = = = = = . . . . | ',
    },
  },
  form: ['intro', 'themeA', 'themeB', 'build', 'dropA', 'dropB', 'switchA', 'switchB', 'breakA', 'breakB', 'build2', 'finalA', 'finalB', 'outro'],
};
