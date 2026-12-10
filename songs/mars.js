// Mars, the Bringer of War: Holst's Mars as dark psytrance, in his 5/4 (every section `beats: 5`, every pattern
// 20 sixteenths or 30 triplet sixths). Holst's notes exactly as his full score has them (The Planets, Op. 32,
// Goodwin & Tabb 1921, public domain), the same three things The Planets medley takes (songs/planets.js):
//   the ostinato on G, col legno at first (a triplet of eighths, two quarters, two eighths, a quarter);
//   the bassoons' and horns' theme (bars 3-6): G (eight beats), D, D-flat, C held over;
//   the oboes' rising line over the horns' G (bars 12-15): G, D, D-flat, B-flat, G, D, E-flat.
// Heavy, menacing, 148 BPM locked; each of his bars a bar. D-flat is the black key. Everything around his notes
// changes every four bars (DESIGN.md "Maximum stimulation").
// Format: see DESIGN.md "Song files".

// a chart line from [note, beats, fill] pairs at `step` beats a token ('=' holds, '-' rings, '~' a turn)
const seq = (step, ...pairs) => pairs.map(([n, b, h = '-']) => {
  const fill = n === '.' ? '.' : n.startsWith('~') ? '~' : h;
  return [n, ...Array(Math.round(b / step) - 1).fill(fill)].join(' ');
}).join(' | ') + ' | ';
const S6 = 1 / 6;
const OCT = (s, o) => s.replace(/([A-G](?:b|#)?)(\d)/g, (_, p, d) => p + (+d + o));

// his ostinato on G, a bar
const OST = 'G4 . G4 . G4 . G4 . . . . . G4 . . . . . G4 . . G4 . . G4 . . . . . | ';
const OST_RIFF = (o) => OCT(OST, o - 4).replace(' | ', '');
const REST = seq(S6, ['.', 5]);
// a knob's turn alone in a bar
const TURN = (t, before = 0) => seq(S6, ...(before ? [['.', before]] : []), [t, 2], ['.', 3 - before]);
// the theme (bars 3-6); the first time the D before the D-flat only rings, so the black key comes alone
const THEME = (h = '=') => seq(S6, ['G4', 8, '='], ['D5', 2, h], ['*Db5', 3, '='], ['C5', 5, '='], ['.', 2]);
// the oboes' rising line (bars 12-15)
const RISE = seq(S6, ['G4', 3, '='], ['D4', 2, '='], ['*Db4', 3, '='], ['Bb4', 2, '='], ['G4', 3, '='], ['D5', 2, '='], ['Eb5', 5, '=']);
// the build: his triplet, over and over
const TRIP = 'G4 . G4 . G4 . '.repeat(5).trim() + ' | ';

// col legno: a dry, dark wooden pluck an octave down, toms under it (his timpani)
const WOOD = { inst: 'pluck', octave: -1, opts: { cutoff: 900, decay: 0.15 }, sparkle: false, bus: { gain: 0.9, reverb: 0.3, delay: 0.2 },
  with: [{ inst: 'tom', gain: 0.4, opts: { pitch: 90, decay: 0.3 } }, { inst: 'woodblock', gain: 0.2 }] };
// the acid: a 303 an octave down, growling half closed, a square one under it
const ACID = { inst: 'acid', octave: -1, opts: { cutoff: 900, q: 16, env: 5, decay: 0.18, drive: 2.2 }, sparkle: false,
  bus: { gain: 0.85, reverb: 0.2, delay: 0.3 },
  with: [{ inst: 'acid', octave: -1, gain: 0.5, opts: { wave: 'square', cutoff: 450, q: 14, env: 6, drive: 1.8 } },
         { inst: 'tom', gain: 0.3, opts: { pitch: 80, decay: 0.25 } }] };
// the theme: low brass, bassoons and horns, a hoover under them
const WAR = { inst: 'trombone', octave: -1, sparkle: false, bus: { gain: 0.95, reverb: 0.45, delay: 0.15 },
  with: [{ inst: 'brass', octave: -1, gain: 0.5, opts: { a: 0.05, r: 0.5, cutoff: 1200 } }, { inst: 'horn', octave: -1, gain: 0.35 },
         { inst: 'hoover', octave: -2, gain: 0.25, opts: { swoop: 0.25, cutoff: 1200 } }] };
// the oboes' line, dark: an English horn's reed over low brass
const REED = { inst: 'oboe', octave: -1, sparkle: false, bus: { gain: 0.9, reverb: 0.4, delay: 0.25 },
  with: [{ inst: 'brass', octave: -1, gain: 0.4, opts: { a: 0.05, r: 0.5, cutoff: 1300 } }, { inst: 'reese', octave: -1, gain: 0.25, opts: { cutoff: 900 } }] };
// the drops: a reese and a closed, driven saw, trombones and a hoover an octave down
const ARMOUR = { inst: 'reese', octave: -1, opts: { cutoff: 1500 }, sparkle: false, bus: { gain: 0.85, reverb: 0.3, delay: 0.25 },
  with: [{ inst: 'supersaw', gain: 0.45, opts: { cutoff: 1700, voices: 9, detune: 24, env: 2, snap: 0.04, r: 0.2, drive: 1.3 } },
         { inst: 'trombone', gain: 0.35 }, { inst: 'hoover', octave: -1, gain: 0.25, opts: { swoop: 0.3, cutoff: 1300 } }] };
// the breakdown: a low choir and strings
const DIRGE = { inst: 'choir', octave: -1, opts: { vowel: 'oo', a: 0.3, r: 1.2 }, sparkle: false, bus: { gain: 1.2, reverb: 0.7, delay: 0.2 },
  with: [{ inst: 'strings', octave: -1, gain: 0.5, opts: { a: 0.3, r: 1, cutoff: 1500, vibrato: 4 } }] };
const FINAL = { ...ARMOUR, with: [...ARMOUR.with, { inst: 'choir', gain: 0.22, opts: { vowel: 'ah', a: 0.1, r: 0.8 } },
  { inst: 'brass', octave: -1, gain: 0.3, opts: { a: 0.02, r: 0.4, cutoff: 1500 } }] };

const DROPS = ['dropA', 'dropB', 'dropC', 'finalA', 'finalB'];
const FINALS = ['finalA', 'finalB'];
const BREAK = ['breakA', 'breakB'];
const QUIET = ['intro', ...BREAK, 'outro'];
const BUILDS = ['build', 'build2'];
const ALL = ['intro', 'march', 'theme', 'roll', 'rise', 'build', ...DROPS, ...BREAK, 'build2', 'outro'];

export default {
  format: 1,
  id: 'mars',
  title: 'Mars, the Bringer of War',
  after: 'Gustav Holst, The Planets (1921)',
  drums: 'tr909',
  genre: 'Dark psy',
  vibe: 'Iron in five: the war machine coming over the hill',
  bpm: 148,
  key: 'G phrygian',
  theme: { scene: 'tunnel', hues: [5, 25], corona: 0 },
  duck: 0.6,
  mix: { room: 'hall', size: 3, wet: 0.6, glue: -15, pingpong: true, level: 0.68 },
  delay: { beats: 0.75, feedback: 0.45 },
  lead: ARMOUR,

  layers: [
    // ---- the field: a drone on G, his ostinato col legno on wood, his timpani
    { name: 'drone', core: true, part: 'riff', inst: 'reese', step: 1, legato: 1.02, pattern: 'G1 - - - -', opts: { cutoff: 300 },
      bus: { gain: 0.35, reverb: 0.3, lpMove: { intro: [150, 500], breakA: [500, 200] } } },
    { name: 'legno', core: true, only: [...QUIET, 'march', 'build'], part: 'drums', step: S6,
      pattern: { col: OST_RIFF(4).replace(/G4/g, 'x') },
      kit: { col: { inst: 'woodblock', gain: 0.3 } }, bus: { gain: 0.5, reverb: 0.4, delay: 0.3, autopan: 0.25 } },
    { name: 'timpani', enter: 0.25, skip: ['intro', 'outro'], part: 'drums', step: S6,
      pattern: { default: { timp: OST_RIFF(4).replace(/G4/g, 'x') }, breakA: { timp: 'x.....x.....................' + '..' } },
      kit: { timp: { inst: 'tom', gain: 0.5, opts: { pitch: 72, decay: 0.55 } } }, bus: { gain: 0.65, reverb: 0.35 } },
    // ---- the engine in 5/4: the kick on every beat, a sub boom, the roll, hats, claps on three and five
    { name: 'kick', enter: 0.1, skip: [...QUIET], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...x...' }, march: { kick: 'x.......x.......x...' } },
      fill: { default: { kick: 'x...x...x...x.x.xxxx' }, build: { kick: 'x.x.x.x.x.x.xxxxxxxx' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 145, end: 40, decay: 0.32, click: 0.6, drive: 1.6 } } },
      bus: { gain: 0.95, reverb: 0.04 } },
    { name: 'boom', enter: 0.45, only: DROPS, part: 'drums', pattern: { sub: 'x...................' },
      kit: { sub: { inst: 'kick', gain: 0.6, opts: { start: 62, end: 30, decay: 1.1, click: 0 } } }, bus: { gain: 0.6, lp: 260 } },
    { name: 'roll', enter: 0.12, skip: [...QUIET, 'march', 'theme', 'build2'], part: 'riff', inst: 'bass', step: 0.25, legato: 0.65,
      pattern: { default: '. G1 G1 G1 . G1 G1 G1 . G1 G1 G1 . G1 G1 G1 . G1 G1 G1', dropB: '. G1 G1 . G1 G1 . G1 G1 . G1 G1 . G1 G1 . G1 G1 G1 G1' },
      opts: { cutoff: 480, q: 4, blip: 4, sustain: 0.35, drive: 0.8 }, bus: { gain: 0.85, reverb: 0, duck: 0.45 } },
    { name: 'hats', enter: 0.2, skip: [...QUIET, 'march'], part: 'drums',
      pattern: { default: { open: '..o...o...o...o...o.', closed: 'xxxxxxxxxxxxxxxxxxxx', clap: '........x.......x...' },
                 theme: { open: '..o...o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.x.x.' },
                 build: { closed: 'xxxxxxxxxxxxxxxxxxxx', snare: 'x...x...x...x...x...' },
                 build2: { closed: 'xxxxxxxxxxxxxxxxxxxx', snare: 'x.x.x.x.x.x.x.x.x.x.' } },
      fill: { default: { closed: 'xxxxxxxxxxxxxxxxxxxx', snare: '........x.x.xxxxXXXX' }, build: { snare: 'xxxxxxxxxxXXXXXXXXXX' }, build2: { snare: 'xxxxxxxxxxXXXXXXXXXX' } },
      kit: { open: { inst: 'hat', gain: 0.32, opts: { freq: 5500 } }, closed: { inst: 'hat', gain: 0.18, opts: { freq: 7500 } },
             clap: { inst: 'clap', gain: 0.55 }, snare: { inst: 'snare', gain: 0.55, opts: { decay: 0.12, freq: 1800 } } },
      bus: { gain: 0.72, reverb: 0.15, autopan: 0.12, lp: 7000 } },
    { name: 'metal', enter: 0.55, only: ['dropB', ...FINALS], part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.x.x.', rim: '...x....x.....x..x..' },
      kit: { ride: { inst: 'ride', gain: 0.18 }, rim: { inst: 'rim', gain: 0.3 } }, bus: { gain: 0.5, reverb: 0.3, autopan: 0.4, lp: 6000 } },
    // ---- the acid: his ostinato low on a 303 (an octave under the chart), its filter riding
    { name: 'acid', enter: 0.25, skip: [...QUIET, 'march', 'theme'], part: 'riff', inst: 'acid', step: S6, legato: 0.7, pattern: OST_RIFF(2),
      opts: { cutoff: 600, q: 16, env: 5, decay: 0.16, drive: 2 },
      bus: { gain: 0.42, reverb: 0.15, delay: 0.2, pan: 0.15,
             lpMove: { roll: [300, 1500], rise: [1500, 500], build: [400, 3500], dropB: [800, 3000], build2: [300, 4000], finalB: [1000, 4000] } } },
    // ---- the weight: a gated saw and brass on his chords in the drops, zaps, a choir in the dark
    { name: 'gate', enter: 0.45, only: [...DROPS, 'build2'], part: 'chords', inst: 'supersaw', center: 52, legato: 1.02,
      opts: { cutoff: 1500, voices: 7, detune: 26, a: 0.01, r: 0.2, drive: 1 }, bus: { gain: 0.22, reverb: 0.4, delay: 0.15, gate: 'x.xx.x.xx.x.xx.x.xx.' } },
    { name: 'brass', enter: 0.5, only: ['theme', 'dropA', 'dropC', ...FINALS], part: 'chords', inst: 'brass', center: 50, legato: 1,
      opts: { a: 0.3, r: 0.6, cutoff: 1400 }, bus: { gain: 0.28, reverb: 0.45, drive: 0.8 } },
    { name: 'zaps', enter: 0.4, only: ['roll', ...DROPS], part: 'drums',
      pattern: { default: { z: '..................x.', zz: '......x.............' }, finalB: { z: '..x...x...x...x...x.', zz: '.x.x.x.x.x.x.x.x.x.x' } },
      kit: { z: { inst: 'laser', gain: 0.5, opts: { from: 1600, to: 50, len: 0.4 } }, zz: { inst: 'laser', gain: 0.25, opts: { from: 400, to: 1600, len: 0.08 } } },
      bus: { gain: 0.4, reverb: 0.4, delay: 0.5, autopan: 0.6 } },
    { name: 'pad', core: true, only: [...QUIET, 'theme', 'rise'], part: 'chords', inst: 'pad', center: 50, legato: 1.03,
      opts: { a: 0.8, r: 1.4, cutoff: 500 }, bus: { gain: 0.3, reverb: 0.6, chorus: 0.3 } },
    { name: 'choir', enter: 0.5, only: [...BREAK, 'finalB'], part: 'chords', inst: 'choir', center: 48, legato: 1.05,
      opts: { vowel: 'oo', a: 0.6, r: 1.3 }, bus: { gain: 0.4, reverb: 0.8 } },
  ],

  sections: {
    // the field at dawn: K1 alone, then his ostinato col legno on wood
    intro: { beats: 5, chords: 'G G G G', step: S6, lead: WOOD, fx: { swell: 2 },
      melody: TURN('~1>') + REST + OST + OST },
    // the kick on one and three; the ostinato on the 303; K2 alone
    march: { beats: 5, chords: 'G G G G', step: S6, lead: ACID, fx: { riser: 1 },
      melody: OST + OST + REST + TURN('~2>') },
    // his theme on low brass; the first black key (his D-flat) alone
    theme: { beats: 5, chords: 'G G Db,C C', step: S6, lead: WAR, fx: { impact: true, sweep: 1 }, melody: THEME('-') },
    // the roll in; K3 alone, then the ostinato
    roll: { beats: 5, chords: 'G G G G', step: S6, lead: ACID, fx: { crash: true, stutter: 1 },
      melody: TURN('~3>') + REST + OST + OST },
    // the oboes' line on a dark reed
    rise: { beats: 5, chords: 'G Bbm G Ab', step: S6, lead: REED, fx: { riser: 2 }, melody: RISE },
    // K4 alone, then his triplet hammered, into a gap
    build: { beats: 5, chords: 'G G G G', step: S6, lead: ACID, fx: { riser: 3, sweep: 3, gap: 1 },
      melody: TURN('~4>', 1) + OST + TRIP + TRIP },
    dropA: { beats: 5, chords: 'G G Db,C C', step: S6, lead: ARMOUR, fx: { crash: true, impact: true, swell: 1 }, melody: THEME() },
    // the ostinato on the 303, then an octave up
    dropB: { beats: 5, chords: 'G G G G', step: S6, lead: ACID, fx: { crash: true, stutter: 2 },
      melody: OST + OST + OCT(OST, 1) + OCT(OST, 1) },
    dropC: { beats: 5, chords: 'G Bbm G Ab', step: S6, lead: ARMOUR, fx: { crash: true, tapestop: 1 }, melody: RISE },
    // the breakdown: no kick, his theme on a low choir and strings, the timpani's heartbeat
    breakA: { beats: 5, chords: 'G G Db,C C', step: S6, lead: DIRGE, fx: { down: true }, melody: THEME() },
    breakB: { beats: 5, chords: 'G G G G', step: S6, lead: WOOD, fx: { swell: 2 },
      melody: TURN('~2<') + REST + OST + OST },
    build2: { beats: 5, chords: 'G G G G', step: S6, lead: ACID, fx: { riser: 4, sweep: 4, dive: 1, gap: 1 },
      melody: OST + OST + TRIP + TRIP },
    // the last drops a half step up, everything
    finalA: { beats: 5, chords: 'G G Db,C C', step: S6, lead: FINAL, transpose: 1, fx: { crash: true, impact: true, stutter: 1 }, melody: THEME() },
    finalB: { beats: 5, chords: 'G Bbm G Ab', step: S6, lead: FINAL, transpose: 1, fx: { crash: true, impact: true, gap: 1 }, melody: RISE },
    // the ostinato on wood again, the war passing over
    outro: { beats: 5, chords: 'G G G G', step: S6, lead: WOOD, fx: { dive: 2 },
      melody: OST + OST + REST + TURN('~3<') },
  },
  form: ALL,
};
