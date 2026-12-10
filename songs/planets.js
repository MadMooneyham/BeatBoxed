// The Planets: a medley of four of Holst's planets, each its own scene and genre. Holst's notes exactly as his
// full score has them (The Planets, Op. 32, Goodwin & Tabb 1921, public domain), the arrangement BeatBoxed's:
//   MARS, industrial techno in 5/4 (each of his bars is a bar: beats: 5): his ostinato on G (a triplet, two
//   quarters, two eighths, a quarter) on a driven 303 and the timpani's toms; the bassoons' theme (G, D, D-flat, C)
//   on driven brass; the oboes' rising line (D, D-flat B-flat, G D, E-flat) into the drop; the theme again on a
//   saw stack. MERCURY, a skittering break at 150: the violins' two-bar figure, the first bar in B-flat, the
//   second in A (his two keys at once: the second bar lands on the black keys), on a glockenspiel and plucks over a
//   breakbeat, then chopped into running eighths. VENUS, the breather: the horn's call (F G A-flat B-flat) at 84,
//   in long notes on a choir, harp and bells. JUPITER, a festival anthem in 3/4 (beats: 3): his Andante maestoso
//   tune (the "Thaxted" hymn, 24 bars and the pickup) on a piano and strings while the tempo ramps up, then on
//   brass, a build on his first notes chopped, and the drop a step up on an eleven-voice saw with brass and choir.
// The lead stacks and the movements' backing are named constants so each planet can become a song of its own.
// Format: see DESIGN.md "Song files".

// ---- a chart line from [note, beats, fill] pairs at `step` beats a token ('=' holds, '-' rings, '~' a turn)
const seq = (step, ...pairs) => pairs.map(([n, b, h = '-']) => {
  const fill = n === '.' ? '.' : n.startsWith('~') ? '~' : h;
  return [n, ...Array(Math.round(b / step) - 1).fill(fill)].join(' ');
}).join(' | ') + ' | ';

// ================================================================== MARS (5/4: beats: 5, step 1/6)
const S6 = 1 / 6;
// his ostinato on G: a triplet of eighths, a quarter, a quarter, two eighths, a quarter (30 sixths of a beat)
const OST = 'G4 . G4 . G4 . G4 . . . . . G4 . . . . . G4 . . G4 . . G4 . . . . . | ';
const OST_LOW = OST.replace(/G4/g, 'G2');
// the bassoons and horns (bars 3-6): G (eight beats), D, D-flat, C held over
const MARS_THEME = seq(S6, ['G4', 8, '='], ['D5', 2, '='], ['*Db5', 3, '='], ['C5', 5, '='], ['.', 2]);
// the oboes' rising line over the horns' G (bars 12-15)
const MARS_RISE = seq(S6, ['G4', 3, '='], ['D4', 2, '='], ['*Db4', 3, '='], ['Bb4', 2, '='], ['G4', 3, '='], ['D5', 2, '='], ['Eb5', 5, '=']);

// the voices: a driven 303 for the ostinato (toms under it, his timpani); brass with a hoover for the theme;
// an oboe over brass for the rising line; a driven saw stack in the drop
export const MARS_OST_LEAD = { inst: 'acid', octave: -1, opts: { cutoff: 900, q: 12, env: 3, decay: 0.18, drive: 1.6 }, sparkle: false,
  with: [{ inst: 'tom', gain: 0.45, opts: { pitch: 96, decay: 0.3 } }, { inst: 'pluck', gain: 0.3, opts: { cutoff: 2000, decay: 0.12 } }] };
export const MARS_BRASS_LEAD = { inst: 'brass', octave: -1, opts: { a: 0.05, r: 0.5, cutoff: 2600 }, sparkle: false,
  with: [{ inst: 'hoover', octave: -1, gain: 0.3, opts: { cutoff: 1800 } }, { inst: 'strings', gain: 0.3, opts: { a: 0.1, r: 0.5 } }] };
export const MARS_OBOE_LEAD = { inst: 'oboe', opts: { r: 0.4 }, sparkle: false,
  with: [{ inst: 'brass', octave: -1, gain: 0.45, opts: { a: 0.05, r: 0.5 } }, { inst: 'supersaw', gain: 0.22, opts: { cutoff: 2500, voices: 7, r: 0.3 } }] };
export const MARS_SAW_LEAD = { inst: 'supersaw', octave: -1, opts: { cutoff: 4200, voices: 9, detune: 22, drive: 1.4, r: 0.3 }, sparkle: false,
  with: [{ inst: 'brass', octave: -1, gain: 0.5, opts: { a: 0.03, r: 0.4 } }, { inst: 'hoover', octave: -2, gain: 0.28, opts: { cutoff: 1600 } }] };

const MARS = ['marsA', 'marsB', 'marsC', 'marsD', 'marsE', 'marsF'];
// the industrial techno rig in 5/4 (20 sixteenths a bar)
export const MARS_LAYERS = [
  { name: 'ost', core: true, only: MARS, part: 'riff', inst: 'acid', step: S6, pattern: OST_LOW,
    opts: { cutoff: 500, q: 11, env: 2.6, decay: 0.16, drive: 1.3 }, legato: 0.8,
    bus: { gain: 0.2, reverb: 0.15, delay: 0.15, lpMove: { marsA: [300, 2400], marsF: [3000, 600] } } },
  { name: 'timpani', enter: 0.3, only: MARS, part: 'drums', step: S6, pattern: { timp: 'x.x.x.x.....x.....x..x..x.....' },
    kit: { timp: { inst: 'tom', gain: 0.5, opts: { pitch: 74, decay: 0.5 } } }, bus: { gain: 0.7, reverb: 0.35 } },
  { name: 'mkick', enter: 0.12, only: MARS, skip: ['marsA'], part: 'drums',
    pattern: { default: { kick: 'x...x...x...x...x...', rum: '..x...x...x...x...x.' }, marsC: { kick: 'x...x...x...x...x...' } },
    fill: { kick: 'x...x...x...x.x.xxxx' },
    kit: { kick: { inst: 'kick', gain: 0.26, opts: { start: 130, end: 40, decay: 0.45, click: 0.5, drive: 1.5 } },
           rum: { inst: 'kick', gain: 0.1, opts: { start: 60, end: 38, decay: 0.3 }, synth: true } },
    bus: { gain: 0.95, reverb: 0.05, drive: 0.6 } },
  { name: 'mtops', enter: 0.25, only: MARS, skip: ['marsA'], part: 'drums',
    pattern: { clap: '........x.......x...', hat: '..x...x...x...x...x.', tick: 'xxxxxxxxxxxxxxxxxxxx' },
    kit: { clap: { inst: 'clap', gain: 0.5 }, hat: { inst: 'hat', gain: 0.4, opts: { freq: 7500 } }, tick: { inst: 'hat', gain: 0.12, opts: { freq: 11000 } } },
    bus: { gain: 0.8, reverb: 0.25, crush: 10 } },
  { name: 'metal', enter: 0.6, only: ['marsD', 'marsE', 'marsF'], part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.x.x.', rim: '...x....x.....x..x..' },
    kit: { ride: { inst: 'ride', gain: 0.18 }, rim: { inst: 'rim', gain: 0.35 } }, bus: { gain: 0.55, reverb: 0.3, autopan: 0.4 } },
  { name: 'msub', enter: 0.2, only: MARS, skip: ['marsA'], part: 'line', inst: 'sub', octave: 1, step: 5, pattern: '1',
    legato: 0.98, bus: { gain: 0.42, reverb: 0 } },
  { name: 'mbrass', enter: 0.5, only: ['marsC', 'marsD', 'marsE'], part: 'chords', inst: 'brass', center: 55, legato: 1,
    opts: { a: 0.4, r: 0.6 }, bus: { gain: 0.3, reverb: 0.45, drive: 0.8 } },
];

// ================================================================== MERCURY (4/4 at 150, his 6/8 bar a bar)
const S3 = 2 / 3;   // his eighths, two to three beats: each of his 6/8 bars is one of ours
// the violins' figure (bars 3-4): a B-flat arpeggio to E natural, then in A (the second bar on the black keys)
const M1 = 'F4 Bb4 D5 *E5 . . | ', M2 = '*A5 *E5 *C#5 *E5 . . | ', MR = '. . . . . . | ';
// the same figure run together in eighths (chopped faster)
const M_RUN = 'F4 Bb4 D5 *E5 *A5 *E5 *C#5 *E5 | ';

export const MERC_LEAD = { inst: 'glock', sparkle: false,
  with: [{ inst: 'pluck', gain: 0.45, opts: { cutoff: 3000, decay: 0.15 } }, { inst: 'bell', octave: 1, gain: 0.16 }] };
export const MERC_RUN_LEAD = { inst: 'pluck', opts: { cutoff: 3800, q: 3, decay: 0.12 }, sparkle: false,
  with: [{ inst: 'glock', gain: 0.4 }, { inst: 'chip', octave: 1, gain: 0.12 }] };

const MERC = ['mercA', 'mercB', 'mercC', 'mercD', 'mercE', 'mercF'];
export const MERC_LAYERS = [
  { name: 'break', core: true, only: MERC, drums: 'studio', part: 'drums',
    pattern: { default: { kick: 'x.........x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
               mercA: { kick: 'x.........x.....', hat: 'x.x.x.x.x.x.x.x.' },
               mercC: { kick: 'x.x.......x..x..', snare: '....x..g.g..x..g', hat: 'xxxxxxxxxxxxxxxx' } },
    fill: { snare: 'x.x.x.x.xxxxXXXX', kick: 'x.......x.......' },
    kit: { kick: { inst: 'kick', gain: 0.5 }, snare: { inst: 'snare', gain: 0.5 }, hat: { inst: 'hat', gain: 0.3 } },
    bus: { gain: 1.35, reverb: 0.15, drive: 0.4 } },
  { name: 'mreese', enter: 0.2, only: MERC, skip: ['mercA'], part: 'line', inst: 'reese', octave: 1,
    pattern: '1 - - - - - - - 1 - - - 5 - - -', legato: 0.9, opts: { cutoff: 900 }, bus: { gain: 0.85, reverb: 0.05 } },
  { name: 'marp', enter: 0.35, only: MERC, part: 'line', inst: 'pluck', octave: 5, pattern: '1 3 5 8 5 3 1 3 5 8 10 8 5 3 1 3',
    opts: { cutoff: 2600, decay: 0.1 }, legato: 0.7, bus: { gain: 0.4, reverb: 0.3, delay: 0.4, autopan: 0.8 } },
  { name: 'mshaker', enter: 0.5, only: MERC, part: 'drums', pattern: { s: 'xxXxxxXxxxXxxxXx' },
    kit: { s: { inst: 'shaker', gain: 0.3 } }, bus: { gain: 0.65, autopan: 1.2 } },
];

// ================================================================== VENUS (4/4 at 84, step 0.5: his quarter a beat)
// the horn's call (bars 1-2, sounding a fifth under the horn's written notes), and its echo (bars 3-4)
const CALL = 'F4 = = = G4 = Ab4 = | Bb4 = = = = = = = | ', CALL2 = 'F4 = = = G4 = Ab4 = | Bb4 = = . . . . . | ';
const CALL_LONG = 'F4 = = = = = = = | G4 = = = Ab4 = = = | Bb4 = = = = = = = | = = = = = = . . | ';

export const VENUS_LEAD = { inst: 'horn', opts: { a: 0.12, r: 1.2 }, bus: { gain: 1.5, reverb: 0.6, delay: 0.3 }, sparkle: false,
  with: [{ inst: 'flute', octave: 1, gain: 0.22, opts: { r: 0.8 } }, { inst: 'choir', gain: 0.3, opts: { vowel: 'oo', a: 0.3, r: 1.2 } }] };
export const VENUS_CHOIR_LEAD = { inst: 'choir', opts: { vowel: 'ah', a: 0.3, r: 1.4 }, bus: { gain: 1.5, reverb: 0.7 }, sparkle: false,
  with: [{ inst: 'horn', gain: 0.45, opts: { a: 0.2, r: 1.2 } }, { inst: 'vibes', octave: 1, gain: 0.22 }] };

const VEN = ['venA', 'venB', 'venC', 'venD'];
export const VENUS_LAYERS = [
  { name: 'vchoir', enter: 0.3, only: VEN, part: 'chords', inst: 'choir', center: 64, legato: 1.05,
    opts: { vowel: 'oo', a: 0.8, r: 1.5 }, bus: { gain: 0.75, reverb: 0.75 } },
  { name: 'harp', core: true, only: VEN, part: 'line', inst: 'harp', octave: 4, step: 0.5, pattern: '1 5 8 10 12 10 8 5',
    legato: 1, bus: { gain: 0.75, reverb: 0.6, delay: 0.3, pan: -0.2 } },
  { name: 'stars', enter: 0.2, only: VEN, part: 'line', inst: 'bell', octave: 6, step: 0.5,
    pattern: '. . 12 . . . . . . . . . . 10 . .', bus: { gain: 0.2, reverb: 0.8, delay: 0.55, pan: 0.4 } },
  { name: 'heart', enter: 0.45, only: ['venC', 'venD'], part: 'drums', pattern: { k: 'x.....x.........' },
    kit: { k: { inst: 'kick', gain: 0.16, opts: { start: 80, end: 40, decay: 0.5, click: 0 } } }, bus: { gain: 0.7, reverb: 0.3 } },
];

// ================================================================== JUPITER (3/4: beats: 3, step 0.25)
// his Andante maestoso tune, the first violins, bar by bar (12 sixteenths a bar); the pickup is G3 B-flat3
const J = [
  null,
  'C4 - - - C4 - Eb4 - D4 - - Bb3',      // 1
  'Eb4 - F4 - Eb4 - - - D4 - - -',       // 2
  'C4 - D4 - C4 - - - Bb3 - - -',        // 3
  'G3 = = = = = = = G3 - Bb3 -',         // 4
  'C4 - - - C4 - Eb4 - D4 - - Bb3',      // 5
  'Eb4 - F4 - G4 - - - G4 - - -',        // 6
  'G4 - F4 - Eb4 - - - F4 - - -',        // 7
  'Eb4 = = = = = = = Bb4 - G4 -',        // 8
  'F4 - - - F4 - - - Eb4 - G4 -',        // 9
  'F4 - - - Bb3 - - - Bb4 - G4 -',       // 10
  'F4 - - - F4 - - - G4 - Bb4 -',        // 11
  'C5 = = = = = = = C5 - D5 -',          // 12
  'Eb5 - - - D5 - - - C5 - - -',         // 13
  'Bb4 - - - Eb5 - - - G4 - - -',        // 14
  'F4 - Eb4 - F4 - - - G4 - - -',        // 15
  'Bb4 = = = = = = = G4 - Bb4 -',        // 16
  'C5 - - - C5 - Eb5 - D5 - - Bb4',      // 17
  'Eb5 - F5 - Eb5 - - - D5 - - -',       // 18
  'C5 - D5 - C5 - - - Bb4 - - -',        // 19
  'G4 = = = = = = = G4 - Bb4 -',         // 20
  'C5 - - - C5 - Eb5 - D5 - - Bb4',      // 21
  'Eb5 - F5 - G5 - - - G5 - - -',        // 22
  'G5 - F5 - Eb5 - - - F5 - - -',        // 23
  'Eb5 = = = = = = = . . . .',           // 24
];
const jb = (...n) => n.map((i) => J[i]).join(' | ') + ' | ';
const JA = jb(1, 2, 3, 4, 5, 6, 7, 8), JB = jb(9, 10, 11, 12, 13, 14, 15, 16), JC = jb(17, 18, 19, 20, 21, 22, 23, 24);
const JA_CH = 'Ab Eb Cm Eb Ab Eb Cm,Bb Eb', JB_CH = 'Bb Bb,Eb Bb Ab,Bb Cm Eb Bb Eb', JC_CH = JA_CH;
const PICKUP = '. . . . G3 - - - Bb3 - - - | ';

export const JUP_PIANO_LEAD = { inst: 'piano', sparkle: false,
  with: [{ inst: 'strings', gain: 0.35, opts: { a: 0.05, r: 0.5 } }, { inst: 'bell', octave: 1, gain: 0.1 }] };
export const JUP_BRASS_LEAD = { inst: 'brass', opts: { a: 0.03, r: 0.4 }, sparkle: false,
  with: [{ inst: 'horn', gain: 0.5 }, { inst: 'strings', octave: 1, gain: 0.3, opts: { a: 0.04, r: 0.5 } }] };
export const JUP_ANTHEM_LEAD = { inst: 'supersaw', opts: { cutoff: 6000, voices: 11, detune: 26, env: 1.5, drive: 1.2, sub: 0.2, r: 0.3 },
  with: [{ inst: 'brass', gain: 0.4, opts: { a: 0.02, r: 0.4 } }, { inst: 'choir', gain: 0.32, opts: { vowel: 'ah', a: 0.02, r: 0.4 } },
         { inst: 'supersaw', octave: 1, gain: 0.22, opts: { cutoff: 3500, env: 6, snap: 0.05, r: 0.15 } }] };
export const JUP_ANTHEM_BIG = { ...JUP_ANTHEM_LEAD, with: [...JUP_ANTHEM_LEAD.with, { inst: 'bell', octave: 2, gain: 0.1 }] };

const JUP = ['jupBuild', 'jupA1', 'jupB1', 'jupC1', 'jupBuild2', 'jupA2', 'jupB2', 'jupC2', 'jupOutro'];
const JDROP = ['jupA2', 'jupB2', 'jupC2'];
export const JUPITER_LAYERS = [
  { name: 'jkick', enter: 0.1, only: JUP, skip: ['jupBuild', 'jupOutro'], part: 'drums',
    pattern: { default: { kick: 'x...x...x...' }, jupA1: { kick: 'x...........' }, jupBuild2: { kick: 'x...x...x...' } },
    fill: { default: { kick: 'x...x...x...', snare: 'x.x.x.xxxxXX' }, jupC1: { snare: 'x.x.x.xxxxXX' } },
    kit: { kick: { inst: 'kick', gain: 0.27, opts: { start: 140, end: 42, decay: 0.5, click: 0.4 } }, snare: { inst: 'snare', gain: 0.5 } },
    bus: { gain: 0.95, reverb: 0.05 } },
  { name: 'jtops', enter: 0.25, only: JUP, skip: ['jupBuild', 'jupA1', 'jupOutro'], part: 'drums',
    pattern: { default: { clap: '....x.......', hat: '..x...x...x.', open: '..o.........' },
               jupBuild2: { snare: 'x.x.x.x.x.x.', clap: 'x...x...x...' } },
    kit: { clap: { inst: 'clap', gain: 0.6 }, hat: { inst: 'hat', gain: 0.35, opts: { freq: 8500 } }, open: { inst: 'hat', gain: 0.3, opts: { freq: 8000 } },
           snare: { inst: 'snare', gain: 0.45 } },
    bus: { gain: 0.85, reverb: 0.2 } },
  { name: 'jbass', enter: 0.15, only: JUP, skip: ['jupBuild', 'jupOutro'], part: 'line', inst: 'bass', octave: 2,
    pattern: { default: '. . 1 8 . . 1 8 . . 1 8', jupA1: '1 - - - - - - - 5 - - -' }, legato: 0.8,
    opts: { cutoff: 1200, q: 3, blip: 2 }, bus: { gain: 0.6, reverb: 0.03 } },
  { name: 'jsub', enter: 0.2, only: JUP, skip: ['jupBuild'], part: 'line', inst: 'sub', octave: 1, step: 3, pattern: '1',
    legato: 0.98, bus: { gain: 0.4, reverb: 0 } },
  { name: 'jarp', enter: 0.4, only: ['jupB1', 'jupC1', ...JDROP], part: 'line', inst: 'supersaw', octave: 5,
    pattern: '1 5 8 5 10 8 5 8 1 5 8 5', opts: { cutoff: 2400, voices: 5, detune: 14, env: 5, snap: 0.04, r: 0.08 }, legato: 0.8,
    bus: { gain: 0.24, reverb: 0.35, delay: 0.3, pan: 0.2, lpMove: { jupB1: [800, 4000] } } },
  { name: 'jbrass', enter: 0.5, only: ['jupC1', ...JDROP], part: 'chords', inst: 'brass', center: 62, legato: 1,
    opts: { a: 0.08, r: 0.5 }, bus: { gain: 0.3, reverb: 0.4 } },
  { name: 'jstabs', enter: 0.55, only: JDROP, part: 'chords', inst: 'supersaw', center: 67, pattern: '..x...x...x.', legato: 0.3,
    opts: { cutoff: 3200, voices: 9, env: 4, snap: 0.07 }, bus: { gain: 0.28, reverb: 0.3, pan: -0.2 } },
  { name: 'jchoir', enter: 0.7, only: ['jupC1', ...JDROP, 'jupOutro'], part: 'chords', inst: 'choir', center: 69, legato: 1.02,
    opts: { vowel: 'ah', a: 0.2, r: 0.8 }, bus: { gain: 0.36, reverb: 0.6 } },
  { name: 'jride', enter: 0.85, only: JDROP, part: 'drums', pattern: { ride: 'x.x.x.x.x.x.' },
    kit: { ride: { inst: 'ride', gain: 0.2 } }, bus: { gain: 0.55, reverb: 0.25, pan: 0.3 } },
];

export default {
  format: 1,
  id: 'planets',
  title: 'The Planets',
  after: 'Gustav Holst, The Planets (1921)',
  drums: 'tr909',
  genre: 'Medley',
  vibe: 'Four worlds in four minutes: war, wings, peace and jollity',
  bpm: 126,
  key: 'Eb major',
  theme: { scene: 'eclipse', hues: [15, 45], corona: 30 },
  duck: 0.4,
  mix: { room: 'hall', size: 2.8, wet: 0.75, glue: -14, ratio: 3, pingpong: true, level: 1.15 },
  delay: { beats: 0.75, feedback: 0.38 },
  lead: { ...MARS_OST_LEAD, bus: { gain: 1.1, reverb: 0.3, delay: 0.2 } },

  layers: [
    // the bed under every planet: a Juno pad on his harmony
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 57, legato: 1.02, opts: { a: 0.5, r: 1.2 },
      bus: { gain: 0.36, reverb: 0.55, lpMove: { marsA: [300, 1400], venA: [500, 2600], jupBuild: [600, 5000], jupOutro: [4000, 400] } } },
    ...MARS_LAYERS, ...MERC_LAYERS, ...VENUS_LAYERS, ...JUPITER_LAYERS,
  ],

  sections: {
    // ---- MARS
    marsA: { beats: 5, bpm: 126, chords: 'G G G G', lead: MARS_OST_LEAD, step: S6, fx: { swell: 2 },
      melody: seq(S6, ['~>', 2], ['.', 3], ['.', 5]) + OST + OST },
    marsB: { beats: 5, chords: 'G G Db,C C', lead: MARS_BRASS_LEAD, step: S6, fx: { swell: 1 },
      // (the first time, the D before the first black note only rings: the D-flat comes alone)
      melody: seq(S6, ['G4', 8, '='], ['D5', 2, '-'], ['*Db5', 3, '='], ['C5', 5, '='], ['.', 2]) },
    marsC: { beats: 5, chords: 'G Bbm G Ab', lead: MARS_OBOE_LEAD, step: S6, melody: MARS_RISE, fx: { riser: 2, gap: 1 } },
    marsD: { beats: 5, chords: 'Ab Ab G G', lead: MARS_SAW_LEAD, step: S6, fx: { crash: true, impact: true },
      melody: seq(S6, ['Eb5', 10, '=']) + OST + OST },
    marsE: { extends: 'marsB', melody: MARS_THEME, lead: MARS_SAW_LEAD, fx: { crash: true, stutter: 2 } },
    marsF: { beats: 5, chords: 'G G G G', lead: MARS_OST_LEAD, step: S6, fx: { riser: 2, sweep: 2 },
      melody: OST + OST + seq(S6, ['~1<', 2], ['.', 3], ['.', 5]) },
    // ---- MERCURY
    mercA: { bpm: 150, chords: 'Bb A Bb Bb', lead: MERC_LEAD, step: S3, fx: { impact: true },
      melody: M1 + M2 + '~> ~ ~ . . . | ' + M1 },
    mercB: { chords: 'A A Bb A', lead: MERC_LEAD, step: S3, melody: M2 + MR + M1 + M2, fx: { swell: 1 } },
    mercC: { chords: 'Bb,A Bb,A Bb,A Bb,A', lead: MERC_RUN_LEAD, step: 0.5, fx: { crash: true },
      melody: M_RUN + M_RUN + M_RUN + 'F4 Bb4 D5 *E5 . . . . | ' },
    mercD: { extends: 'mercA', fx: { crash: true, tapestop: 1 } },
    mercE: { extends: 'mercC', lead: MERC_LEAD, fx: { crash: true } },
    mercF: { chords: 'Bb A Bb A', lead: MERC_LEAD, step: S3, melody: M1 + M2 + MR + MR, fx: { dive: 2 } },
    // ---- VENUS, the breather
    venA: { bpm: 84, chords: 'Fm Eb Cm Ab', lead: VENUS_LEAD, step: 0.5, fx: { down: true },
      melody: CALL + '. . . . ~> ~ ~ ~ | . . . . . . . . | ' },
    venB: { chords: 'Fm Eb Cm Ab', lead: VENUS_LEAD, step: 0.5, fx: { swell: 2 },
      melody: CALL2 + '. . . . ~< ~ ~ ~ | . . . . . . . . | ' },
    venC: { chords: 'Fm Fm,Ab Eb Eb', lead: VENUS_CHOIR_LEAD, step: 0.5, melody: CALL_LONG },
    venD: { chords: 'Fm Eb Fm Eb', lead: VENUS_LEAD, step: 0.5, melody: CALL + CALL2, fx: { riser: 2 } },
    // ---- JUPITER
    jupBuild: { beats: 3, bpm: [96, 128], chords: 'Ab Ab Ab Eb', lead: JUP_PIANO_LEAD, step: 0.25, fx: { riser: 4, swell: 2 },
      melody: '~> ~ ~ ~ ~ ~ ~ ~ . . . . | C4 = = = = = = = = = = = | Eb4 = = = = = D4 = = = = = | ' + PICKUP },
    jupA1: { beats: 3, bpm: 128, chords: JA_CH, lead: JUP_PIANO_LEAD, step: 0.25, melody: JA },
    jupB1: { beats: 3, chords: JB_CH, lead: JUP_BRASS_LEAD, step: 0.25, melody: JB, fx: { crash: true } },
    jupC1: { beats: 3, chords: JC_CH, lead: JUP_BRASS_LEAD, step: 0.25, melody: JC, fx: { crash: true, sweep: 2 } },
    // his first note chopped faster and faster, the pickup into the drop
    jupBuild2: { beats: 3, chords: 'Ab Ab Ab Eb', lead: JUP_BRASS_LEAD, step: 0.25, fx: { riser: 4, gap: 1 },
      melody: J[1] + ' | ' + J[1] + ' | C4 - C4 - C4 - C4 - C4 - C4 - | C4 C4 C4 C4 C4 C4 . . G3 - Bb3 - | ' },
    jupA2: { beats: 3, chords: JA_CH, lead: JUP_ANTHEM_LEAD, step: 0.25, melody: JA, transpose: 2, fx: { crash: true, impact: true, horn: true } },
    jupB2: { beats: 3, chords: JB_CH, lead: JUP_ANTHEM_LEAD, step: 0.25, melody: JB, transpose: 2, fx: { crash: true } },
    jupC2: { beats: 3, chords: JC_CH, lead: JUP_ANTHEM_BIG, step: 0.25, melody: JC, transpose: 2, fx: { crash: true, shout: true } },
    jupOutro: { beats: 3, chords: 'Eb Eb Ab Eb', lead: JUP_ANTHEM_LEAD, step: 0.25, transpose: 2, fx: { down: true },
      melody: 'Eb5 = = = = = = = = = = = | = = = = = = . . . . . . | ~< ~ ~ ~ ~ ~ ~ ~ . . . . | . . . . . . . . . . . . | ' },
  },
  form: [...MARS, ...MERC, ...VEN, ...JUP],
};
