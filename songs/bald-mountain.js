// Night on Bald Mountain: a witches' sabbath in a forest at midnight, as dark psytrance. Mussorgsky's notes as
// Rimsky-Korsakov's 1886 version has them (the familiar one; public domain: the full score, Bessel), D minor,
// 148 BPM, locked, as dark psy is. Only two things of his, both from the opening, and everything around them
// changes every four bars (DESIGN.md "Maximum stimulation"):
//   the violins' swirl (Allegro feroce, bar 1): a sixteenth cell turning on A, A G# A C, that never stops; it is
//   the backing's riff (a pluck, the 303s) and, re-timed into quarters and eighths, the chart's drops;
//   the low strings' and trombones' long theme rising out of it (his bars 12-17): E (two and a half bars), D, E,
//   F, G# (a bar and a half), A, each of his half notes here a half note in the intro and breakdown, a beat in the
//   drops; the E shortened in the intro.
// G# is the black key. The harmony is his pedal on D, and A under the G#.
// Format: see DESIGN.md "Song files".

const OCT = (s, o) => s.replace(/([A-G](?:b|#)?)(\d)/g, (_, p, d) => p + (+d + o));
// the swirl cell, his four sixteenths, as eighths in the chart
const CELL = (o = 4) => OCT('A4 *G#4 A4 C5', o - 4);
// the long theme, his half notes as beats (the drops)
const THEME_Q = (o = 4) => OCT('E4 = = = = = = = | = = D4 - E4 - F4 - | *G#4 = = = = = A4 - |', o - 4);
const SWIRL_RIFF = (o) => Array(4).fill(OCT('A4 G#4 A4 C5', o - 4)).join(' ');

// his theme on the low strings and trombones, a forest's dark
// (David, 2026-12-10: "much less bright ... a different instrument an octave lower": the whole chart sounds an
// octave below where it was written first, see the end of the file, and every voice is closed down.)
const NIGHT = { inst: 'strings', opts: { a: 0.08, r: 0.9, cutoff: 1300, vibrato: 3 }, sparkle: false,
  bus: { gain: 0.95, reverb: 0.55, delay: 0.15 },
  with: [{ inst: 'trombone', gain: 0.5 }, { inst: 'brass', octave: -1, gain: 0.35, opts: { a: 0.1, r: 0.6, cutoff: 800 } },
         { inst: 'choir', gain: 0.16, opts: { vowel: 'oo', a: 0.3, r: 1 } }] };
// the acid: a 303 growling half closed, a square 303 an octave under
const SCREAM = { inst: 'acid', opts: { cutoff: 1100, q: 16, env: 5, decay: 0.22, drive: 2.4 }, sparkle: false,
  bus: { gain: 0.85, reverb: 0.2, delay: 0.3 },
  with: [{ inst: 'acid', octave: -1, gain: 0.5, opts: { wave: 'square', cutoff: 500, q: 15, env: 6, drive: 1.8 } }] };
// the drop lead: a dark reese and a closed, driven saw, the 303 inside them, a hoover an octave down
const BLADE = { inst: 'reese', opts: { cutoff: 1400 }, sparkle: false,
  bus: { gain: 0.85, reverb: 0.25, delay: 0.3 },
  with: [{ inst: 'supersaw', gain: 0.45, opts: { cutoff: 1500, voices: 7, detune: 22, env: 2, snap: 0.04, r: 0.12, drive: 1 } },
         { inst: 'acid', gain: 0.3, opts: { cutoff: 900, q: 14, env: 5, decay: 0.15, drive: 1.8 } },
         { inst: 'hoover', octave: -1, gain: 0.25, opts: { swoop: 0.35, cutoff: 1400 } }] };
// the theme in the drops: the blade with trombones under it
const SABBATH = { ...BLADE, with: [...BLADE.with, { inst: 'trombone', octave: -1, gain: 0.35 }] };
// a dull wooden pluck for the forest sections
const GLINT = { inst: 'pluck', opts: { cutoff: 1000, decay: 0.3 }, sparkle: false, bus: { gain: 0.9, reverb: 0.5, delay: 0.45 },
  with: [{ inst: 'marimba', gain: 0.3 }] };
// the last drops: everything, a choir in the dark
const FINAL = { ...SABBATH, with: [...SABBATH.with, { inst: 'choir', gain: 0.2, opts: { vowel: 'oo', a: 0.1, r: 0.8 } }] };

const DROPS = ['dropA', 'dropB', 'warp', 'finalA', 'finalB', 'finalC'];
const FINALS = ['finalA', 'finalB', 'finalC'];
const BREAK = ['breakA', 'breakB'];
const QUIET = ['intro', 'rise', ...BREAK, 'outro'];
const BUILDS = ['build', 'build2'];

const song = {
  format: 1,
  id: 'bald-mountain',
  title: 'Night on Bald Mountain',
  after: 'Modest Mussorgsky, Night on Bald Mountain (1867), Rimsky-Korsakov’s version (1886)',
  drums: 'tr909',
  genre: 'Dark psy',
  vibe: 'Midnight in the forest; the witches gather on the mountain',
  bpm: 148,
  key: 'D minor',
  theme: { scene: 'tunnel', hues: [130, 280], corona: 0 },
  duck: 0.6,
  mix: { room: 'hall', size: 3, wet: 0.6, glue: -16, pingpong: true, level: 0.68 },
  delay: { beats: 0.75, feedback: 0.5 },
  lead: BLADE,

  layers: [
    // ---- the forest: a low drone on D, his swirl far off, night wood and a bell tolling
    { name: 'drone', core: true, part: 'riff', inst: 'reese', step: 1, legato: 1.02, pattern: 'D2 - - - - - - - - - - - - - - -',
      opts: { cutoff: 380 }, bus: { gain: 0.35, reverb: 0.4, lpMove: { intro: [200, 600], breakA: [600, 250] } } },
    { name: 'swirl', core: true, part: 'riff', inst: 'pluck', step: 0.25, legato: 0.8, pattern: SWIRL_RIFF(4),
      opts: { cutoff: 1300, decay: 0.12 },
      bus: { gain: 0.24, reverb: 0.35, delay: 0.3, pan: 0.3, autopan: 0.2, lpMove: { intro: [300, 900], rise: [500, 1800], breakA: [1500, 350], build2: [400, 3500] } } },
    { name: 'night', core: true, only: [...QUIET, 'forest'], part: 'drums',
      pattern: { default: { wood: '..x.......x..x..', tick: 'x..x.x..x..x.x..' }, forest: { wood: '..x...x...x..x.x', tick: 'x.xx.x.xx.xx.x.x' } },
      kit: { wood: { inst: 'woodblock', gain: 0.25 }, tick: { inst: 'shaker', gain: 0.18 } }, bus: { gain: 0.5, reverb: 0.6, delay: 0.4, autopan: 0.35 } },
    { name: 'toll', core: true, only: ['intro', 'breakA', 'outro'], part: 'riff', inst: 'tubular', step: 4, pattern: 'D3 . . .',
      bus: { gain: 0.22, reverb: 0.8, delay: 0.3, pan: -0.3 } },
    // ---- the engine: the kick, a sub boom, the galloping roll, hats, claps
    { name: 'kick', enter: 0.1, skip: ['intro', ...BREAK, 'forest', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, rise: { kick: '............x...' }, groove: { kick: 'x...x...x...x...' } },
      fill: { default: { kick: 'x...x...x.x.xxxx' }, build: { kick: 'x.x.x.x.xxxxxxxx' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 150, end: 42, decay: 0.3, click: 0.6, drive: 1.4 } } },
      bus: { gain: 0.95, reverb: 0.04 } },
    { name: 'boom', enter: 0.45, only: DROPS, part: 'drums', pattern: { sub: 'x...............' },
      kit: { sub: { inst: 'kick', gain: 0.6, opts: { start: 65, end: 32, decay: 1, click: 0 } } }, bus: { gain: 0.6, lp: 280 } },
    { name: 'roll', enter: 0.12, skip: [...QUIET, 'groove', 'forest', 'build2'], part: 'riff', inst: 'bass', step: 0.25, legato: 0.65,
      pattern: { default: '. D2 D2 D2 . D2 D2 D2 . D2 D2 D2 . D2 D2 D2', warp: '. D2 D2 . D2 D2 . D2 D2 . D2 D2 . D2 D2 D2',
                 finalC: '. D2 D2 . D2 D2 . D2 D2 . D2 D2 . D2 D2 D2' },
      opts: { cutoff: 520, q: 4, blip: 4, sustain: 0.35, drive: 0.6 }, bus: { gain: 0.85, reverb: 0, duck: 0.45 } },
    { name: 'hats', enter: 0.2, skip: [...QUIET, 'forest'], part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', closed: 'xxxxxxxxxxxxxxxx', clap: '....x.......x...' },
                 groove: { open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.' },
                 warp: { open: '..o.....o.o.....', closed: 'x.xx.x.xx.xx.x.x', clap: '.......x.......x' },
                 build: { closed: 'xxxxxxxxxxxxxxxx', snare: 'x...x...x...x...' },
                 build2: { closed: 'xxxxxxxxxxxxxxxx', snare: 'x.x.x.x.x.x.x.x.' } },
      fill: { default: { closed: 'xxxxxxxxxxxxxxxx', snare: '....x.x.xxxxXXXX' }, build: { snare: 'xxxxxxxxXXXXXXXX' }, build2: { snare: 'xxxxxxxxXXXXXXXX' } },
      kit: { open: { inst: 'hat', gain: 0.32, opts: { freq: 5500 } }, closed: { inst: 'hat', gain: 0.18, opts: { freq: 7000 } },
             clap: { inst: 'clap', gain: 0.55 }, snare: { inst: 'snare', gain: 0.55, opts: { decay: 0.1, freq: 2000 } } },
      bus: { gain: 0.72, reverb: 0.15, autopan: 0.12, lp: 7000 } },
    { name: 'toms', enter: 0.5, only: ['dropB', 'finalB', 'finalC'], part: 'drums', pattern: { tom: '..x..x....x..x.x', lo: 'x.....x.........' },
      kit: { tom: { inst: 'tom', gain: 0.35, opts: { pitch: 140, decay: 0.25 } }, lo: { inst: 'tom', gain: 0.45, opts: { pitch: 80, decay: 0.45 } } },
      bus: { gain: 0.6, reverb: 0.3, autopan: 0.25 } },
    { name: 'ride', enter: 0.55, only: FINALS, part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.' },
      kit: { ride: { inst: 'ride', gain: 0.22 } }, bus: { gain: 0.5, reverb: 0.3, pan: -0.25, lp: 5000 } },
    // ---- the acid: his swirl low on a 303, its filter screaming open; a second one high in the drops
    { name: 'acid', enter: 0.25, only: ['acid', 'theme', 'build', ...DROPS, 'build2'], part: 'riff', inst: 'acid', step: 0.25, legato: 0.6,
      pattern: { default: SWIRL_RIFF(2), warp: OCT('A4 . G#4 A4 . C5 A4 . G#4 A4 . C5 A4 G#4 A4 C5', -2) },
      opts: { cutoff: 700, q: 16, env: 6, decay: 0.16, drive: 1.8 },
      bus: { gain: 0.4, reverb: 0.15, delay: 0.25, pan: 0.15,
             lpMove: { acid: [300, 1600], theme: [1600, 500], build: [400, 3500], dropB: [700, 2800], warp: [3000, 400], build2: [300, 4000], finalC: [1000, 4000] } } },
    { name: 'acid2', enter: 0.45, only: ['dropB', 'warp', 'finalB', 'finalC'], part: 'riff', inst: 'acid', step: 0.25, legato: 0.5,
      pattern: OCT('A4 . . G#4 . . A4 . . C5 . . A4 . . .', -1), opts: { wave: 'square', cutoff: 600, q: 15, env: 5, decay: 0.12, drive: 1.6 },
      bus: { gain: 0.22, reverb: 0.2, delay: 0.5, pan: -0.35 } },
    // ---- the dark air: a Juno pad, a gated saw in the drops, zaps
    { name: 'pad', core: true, skip: DROPS, part: 'chords', inst: 'pad', center: 57, legato: 1.03,
      opts: { a: 0.8, r: 1.4, cutoff: 600 }, bus: { gain: 0.32, reverb: 0.6, chorus: 0.3, phaser: 0.08 } },
    { name: 'gate', enter: 0.45, only: [...DROPS, 'build2'], part: 'chords', inst: 'supersaw', center: 52, legato: 1.02,
      opts: { cutoff: 1400, voices: 5, detune: 24, a: 0.01, r: 0.2, drive: 0.8 }, bus: { gain: 0.22, reverb: 0.4, delay: 0.15, gate: 'x.x.xx.x.xx.x.xx' } },
    { name: 'zaps', enter: 0.4, only: ['acid', 'theme', ...DROPS], part: 'drums',
      pattern: { default: { z: '..............x.', zz: '......x.........' }, warp: { z: 'x.....x.....x...', zz: '...x.....x....x.' },
                 finalC: { z: '..x...x...x...x.', zz: '.x.x.x.x.x.x.x.x' } },
      kit: { z: { inst: 'laser', gain: 0.55, opts: { from: 1800, to: 60, len: 0.35 } }, zz: { inst: 'laser', gain: 0.25, opts: { from: 400, to: 1800, len: 0.08 } } },
      bus: { gain: 0.4, reverb: 0.4, delay: 0.5, autopan: 0.6 } },
    // ---- the coven: choir and strings in the breakdown and the last drop
    { name: 'choir', enter: 0.5, only: [...BREAK, 'finalC'], part: 'chords', inst: 'choir', center: 50, legato: 1.05,
      opts: { vowel: 'oo', a: 0.6, r: 1.3 }, bus: { gain: 0.4, reverb: 0.8 } },
    { name: 'strings', enter: 0.3, only: [...BREAK, 'build2'], part: 'chords', inst: 'strings', center: 48, legato: 1.04,
      opts: { a: 0.5, r: 1.2, cutoff: 1600, vibrato: 5 }, bus: { gain: 0.34, reverb: 0.6, lpMove: { build2: [400, 2500] } } },
  ],

  sections: {
    // the forest: his E rising out of the dark on low strings and trombones; K1 alone
    intro: { chords: 'A A A A', step: 0.5, lead: NIGHT, fx: { swell: 2 },
      melody: 'E4 = = = = = = = | - - - - - - - - | . . ~1> ~ ~ ~ . . | . . . . . . . . | ' },
    // the rest of his line; the first black key (G#) alone on its downbeat; one kick on the last bar
    rise: { chords: 'Dm Dm A A', step: 0.5, lead: NIGHT, fx: { riser: 2 },
      melody: 'D4 - - - E4 - - - | F4 - - - . . . . | *G#4 = = = = = = = | - - - - A4 - - - | ' },
    // the kick in; the swirl's cell in quarters; K2 alone
    groove: { chords: 'Dm Dm Dm Dm', step: 0.5, lead: GLINT, fx: { impact: true, stutter: 1 },
      melody: 'A4 . *G#4 . A4 . C5 . | A4 . *G#4 . A4 . C5 . | . . ~2> ~ ~ ~ . . | A5 . *G#5 . A5 . C6 . | ' },
    // the 303 opens; the cell in eighths; K3 alone
    acid: { chords: 'Dm Dm Dm Dm', step: 0.5, lead: SCREAM, fx: { sweep: 2 },
      melody: `${CELL()} . . . . | ${CELL()} . . . . | ${CELL(5)} . . . . | . . ~3> ~ ~ ~ . . | ` },
    // his theme screaming on the 303 (his half notes as beats); K4 alone
    theme: { chords: 'A Dm A Dm', step: 0.5, lead: SCREAM, fx: { gap: 1 },
      melody: `${THEME_Q(5)} - - ~4> ~ ~ ~ . . | ` },
    // the cell, tighter and tighter
    build: { chords: 'Dm Dm Dm A', step: 0.5, lead: SCREAM, fx: { riser: 4, sweep: 4, gap: 1 },
      melody: `A4 . *G#4 . A4 . C5 . | ${CELL()} ${CELL()} | ${CELL(5)} ${CELL(5)} | A5 = = = = = . . | ` },
    dropA: { chords: 'Dm Dm Dm Dm', step: 0.5, lead: BLADE, fx: { crash: true, impact: true, swell: 1 },
      melody: `${CELL()} ${CELL()} | A5 - - - . . . . | ${CELL()} ${CELL()} | A5 - - - . . . . | ` },
    // his theme on the blade over the swirl, toms and the second 303
    dropB: { chords: 'A Dm A Dm', step: 0.5, lead: SABBATH, fx: { crash: true, dive: 1 },
      melody: `${THEME_Q(5)} ${CELL()} ${CELL()} | ` },
    // the roll and the acid break up; the cell an octave either way
    warp: { chords: 'Dm Dm Dm Dm', step: 0.5, lead: SCREAM, fx: { impact: true, tapestop: 1 },
      melody: `${CELL(5)} ${CELL()} | ${CELL(5)} ${CELL()} | . . ~1> ~ ~ ~ . . | ${CELL(5)} A5 - - - | ` },
    // the kick gone: knobs and the cell in the trees
    forest: { chords: 'Dm Dm Dm Dm', step: 0.5, lead: GLINT, fx: { down: true, swell: 2 },
      melody: `~3> ~ ~ ~ . . . . | ${CELL()} . . . . | ~2< ~ ~ ~ . . . . | ${CELL(5)} . . . . | ` },
    // the breakdown: his theme in his own long notes (the E for its whole two and a half bars)
    breakA: { chords: 'A A Dm Dm', step: 0.5, lead: NIGHT, fx: { down: true },
      melody: 'E5 = = = = = = = | - - - - - - - - | - - - - D5 - - - | E5 - - - F5 - - - | ' },
    breakB: { chords: 'A A Dm Dm', step: 0.5, lead: NIGHT, fx: { swell: 2 },
      melody: '*G#5 = = = = = = = | - - - - A5 - - - | . . ~4< ~ ~ ~ . . | . . . . . . . . | ' },
    build2: { chords: 'Dm Dm Dm A', step: 0.5, lead: SCREAM, fx: { riser: 4, sweep: 4, dive: 1, gap: 1 },
      melody: `A4 . *G#4 . A4 . C5 . | ${CELL()} ${CELL()} | ${CELL(5)} ${CELL(5)} | A5 = = = = = . . | ` },
    // the last drops a half step up, darker
    finalA: { chords: 'Dm Dm Dm Dm', step: 0.5, lead: FINAL, transpose: 1, fx: { crash: true, impact: true, stutter: 1 },
      melody: `${CELL()} ${CELL()} | A5 - - - . . . . | ${CELL()} ${CELL()} | A5 - - - . . . . | ` },
    finalB: { chords: 'A Dm A Dm', step: 0.5, lead: FINAL, transpose: 1, fx: { crash: true, swell: 1 },
      melody: `${THEME_Q(5)} ${CELL()} ${CELL()} | ` },
    // everything: the cell climbing, then his theme at a run
    finalC: { chords: 'Dm Dm A A', step: 0.5, lead: FINAL, transpose: 1, fx: { crash: true, impact: true, gap: 1 },
      melody: `${CELL()} ${CELL()} | ${CELL(5)} ${CELL(5)} | E5 = = = D5 - E5 - | F5 - *G#5 - A5 = = = | ` },
    // the forest again, the theme sinking away
    outro: { chords: 'A Dm A A', step: 0.5, lead: NIGHT, transpose: 1, fx: { dive: 2 },
      melody: 'E4 - - - D4 - - - | E4 - - - F4 - - - | *G#4 - - - A4 - - - | . . ~1< ~ ~ ~ . . | ' },
  },
  form: ['intro', 'rise', 'groove', 'acid', 'theme', 'build', 'dropA', 'dropB', 'warp', 'forest', 'breakA', 'breakB', 'build2', 'finalA', 'finalB', 'finalC', 'outro'],
};

// the whole chart an octave lower than written above: the low strings' and trombones' own register for his theme
for (const sec of Object.values(song.sections)) sec.melody = OCT(sec.melody, -1);

export default song;
