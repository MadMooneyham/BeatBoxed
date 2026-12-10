// Scheherazade: a thousand and one nights as full-on psytrance. Rimsky-Korsakov's two themes exactly as his score
// has them (Op. 35, 1888, public domain: the full score, Belaieff), laid on A minor's keys, 145 BPM, locked:
//   the sultan's theme (I, Largo e maestoso, bars 1-4, trombones, tuba, low strings and violins in unison):
//   E B | D, D C B (a triplet) | C (trill), C G | A# ; each of his 2/2 bars a bar here, the triplet straightened;
//   Scheherazade's own, the solo violin's (Lento, after the wind chords): a long E, then the triplets turning down,
//   D E D, C D C, B C B, and up, A C D, F E D; here in eighths, sixteenths in the drops, long notes in the breakdown.
// Everything around them changes every four bars (DESIGN.md "Maximum stimulation"). A# is the black key.
// Format: see DESIGN.md "Song files".

const OCT = (s, o) => s.replace(/([A-G](?:b|#)?)(\d)/g, (_, p, d) => p + (+d + o));
// the sultan, his bars as ours, in sixteenths (step 0.25)
const SULTAN = (o = 5) => OCT('E5 = = = = = = = B4 = = = = = = = | D5 = = = = = = = = - C5 - - B4 - - | '
  + 'C5 = = = = = = = = = = = C5 - - G4 | *A#4 = = = = = = = . . . . . . . . | ', o - 5);
// Scheherazade's line, eighths (step 0.5) over four bars
const SOLO8 = (o = 6) => OCT('E6 = = = = = D6 E6 | D6 C6 D6 C6 B5 C6 B5 - | A5 C6 D6 F6 E6 D6 - - |', o - 6);
// the same in sixteenths (step 0.25) over two bars
const SOLO16 = (o = 6) => OCT('E6 = = = = = D6 E6 D6 C6 D6 C6 B5 C6 B5 - | A5 C6 D6 F6 E6 D6 = = = = . . . . . . | ', o - 6);
const RIFF = (s) => s.replace(/[*=]/g, (c) => (c === '=' ? '-' : '')).replace(/\|/g, ' ').trim().split(/\s+/).join(' ');
// the canon: his line an eighth behind itself, an octave up (the `canon` layer, under the twist)
const CANON = (() => { const t = RIFF(SOLO16(5) + SOLO16(5)).split(' '); return ['.', '.', ...t.slice(0, t.length - 2)].join(' '); })();

// the sultan: trombones, tuba and low strings in unison
const SHAHRYAR = { inst: 'brass', opts: { a: 0.03, r: 0.5, cutoff: 2400 }, sparkle: false, bus: { gain: 0.85, reverb: 0.5, delay: 0.15 },
  with: [{ inst: 'trombone', octave: -1, gain: 0.5 }, { inst: 'strings', gain: 0.45, opts: { a: 0.05, r: 0.6, cutoff: 3200, vibrato: 4 } },
         { inst: 'choir', octave: -1, gain: 0.18, opts: { vowel: 'ah', a: 0.2, r: 0.8 } }] };
// Scheherazade: a violin singing over a harp, an oboe's reed under it
const VIOLIN = { inst: 'strings', opts: { a: 0.04, r: 0.7, cutoff: 5200, vibrato: 7 }, sparkle: false, bus: { gain: 0.85, reverb: 0.55, delay: 0.35 },
  with: [{ inst: 'oboe', gain: 0.25 }, { inst: 'bell', octave: 1, gain: 0.1, opts: { decay: 0.7, index: 1.5, ratio: 3.5 } }] };
// the twisting lead: a 303 with a screech on top and a pluck an octave up
const TWIST = { inst: 'acid', opts: { cutoff: 1800, q: 14, env: 6, decay: 0.18, drive: 1.6 }, sparkle: false, bus: { gain: 0.82, reverb: 0.3, delay: 0.45 },
  with: [{ inst: 'screech', octave: 1, gain: 0.14, opts: { bend: 120, sweep: 3200, drive: 1 } },
         { inst: 'pluck', octave: 1, gain: 0.25, opts: { cutoff: 3500, decay: 0.12 } }] };
// the drop lead: a bright full-on saw, the 303 inside, a pluck and bell an octave up
const SAW = { inst: 'supersaw', opts: { cutoff: 4200, voices: 7, detune: 16, env: 2, snap: 0.04, r: 0.1 }, sparkle: false,
  bus: { gain: 0.82, reverb: 0.3, delay: 0.45 },
  with: [{ inst: 'acid', gain: 0.25, opts: { cutoff: 1800, q: 12, env: 4, decay: 0.14, drive: 1.3 } },
         { inst: 'pluck', octave: 1, gain: 0.22, opts: { cutoff: 3400, decay: 0.1 } },
         { inst: 'bell', octave: 1, gain: 0.12, opts: { decay: 0.5, index: 2, ratio: 3.5 } }] };
// the sultan in the drop: a low saw, brass, a hoover an octave down
const THRONE = { inst: 'supersaw', opts: { cutoff: 3000, voices: 7, detune: 20, env: 3, snap: 0.05, r: 0.15, drive: 0.6 }, sparkle: false,
  bus: { gain: 0.82, reverb: 0.4, delay: 0.3 },
  with: [{ inst: 'brass', gain: 0.4, opts: { a: 0.02, r: 0.4, cutoff: 2600 } }, { inst: 'hoover', octave: -1, gain: 0.25, opts: { swoop: 0.3, cutoff: 2400 } }] };
const FINAL = { ...SAW, with: [...SAW.with, { inst: 'strings', gain: 0.3, opts: { a: 0.02, r: 0.4, cutoff: 6000, vibrato: 6 } },
  { inst: 'hoover', octave: -1, gain: 0.18, opts: { swoop: 0.3, cutoff: 2600 } }] };

const DROPS = ['dropA', 'dropB', 'twist', 'finalA', 'finalB', 'finalC'];
const FINALS = ['finalA', 'finalB', 'finalC'];
const BREAK = ['breakA', 'breakB'];
const CALM = ['intro', 'solo', ...BREAK, 'outro'];

export default {
  format: 1,
  id: 'scheherazade',
  title: 'Scheherazade',
  after: 'Nikolai Rimsky-Korsakov, Scheherazade (1888)',
  drums: 'tr909',
  genre: 'Psytrance',
  vibe: 'A thousand and one nights; the sea, the sultan, a story every night',
  bpm: 145,
  key: 'A minor',
  theme: { scene: 'tunnel', hues: [190, 45], corona: 40 },
  duck: 0.55,
  mix: { room: 'hall', size: 2.6, wet: 0.72, glue: -16, pingpong: true, level: 0.7 },
  delay: { beats: 0.75, feedback: 0.45 },
  lead: SAW,

  layers: [
    // ---- the palace: a drone on E, the harp's arpeggios, finger cymbals
    { name: 'drone', core: true, part: 'riff', inst: 'organ', step: 1, legato: 1.02, pattern: 'E3 - - - - - - - - - - - - - - -',
      bus: { gain: 0.28, reverb: 0.5, lp: 1600, chorus: 0.3 } },
    { name: 'harp', core: true, only: [...CALM, 'bazaar'], part: 'line', inst: 'harp', octave: 4, step: 0.25,
      pattern: '1 3 5 8 10 12 10 8 5 3 1 3 5 8 10 12', bus: { gain: 0.32, reverb: 0.6, delay: 0.25, autopan: 0.15 } },
    { name: 'zills', core: true, only: [...CALM, 'bazaar'], part: 'drums', pattern: { z: 'x.......x...x...' },
      kit: { z: { inst: 'bell', gain: 0.18, opts: { freq: 2800, decay: 0.8, index: 4, ratio: 5.1 } } }, bus: { gain: 0.5, reverb: 0.6, delay: 0.4, pan: 0.35 } },
    // ---- the engine: the kick, a sub boom, the rolling bass, hats, claps
    { name: 'kick', enter: 0.1, skip: [...CALM, 'bazaar'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' } },
      fill: { default: { kick: 'x...x...x.x.xxxx' }, build: { kick: 'x.x.x.x.xxxxxxxx' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 165, end: 46, decay: 0.3, click: 0.6, drive: 1.1 } } },
      bus: { gain: 0.95, reverb: 0.04 } },
    { name: 'boom', enter: 0.45, only: DROPS, part: 'drums', pattern: { sub: 'x...............' },
      kit: { sub: { inst: 'kick', gain: 0.6, opts: { start: 70, end: 34, decay: 0.9, click: 0 } } }, bus: { gain: 0.6, lp: 300 } },
    { name: 'roll', enter: 0.12, skip: [...CALM, 'groove', 'bazaar', 'build2'], part: 'line', inst: 'bass', octave: 1, step: 0.25, legato: 0.7,
      pattern: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1', opts: { cutoff: 700, q: 3, blip: 3, sustain: 0.4 }, bus: { gain: 0.82, reverb: 0, duck: 0.4 } },
    { name: 'hats', enter: 0.2, skip: [...CALM, 'bazaar'], part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', closed: 'xxxxxxxxxxxxxxxx', clap: '....x.......x...' },
                 groove: { open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.' },
                 twist: { open: '..o.....o.o.....', closed: 'x.xx.x.xx.xx.x.x', clap: '....x.......x..x' },
                 build: { closed: 'xxxxxxxxxxxxxxxx', snare: 'x...x...x...x...' },
                 build2: { closed: 'xxxxxxxxxxxxxxxx', snare: 'x.x.x.x.x.x.x.x.' } },
      fill: { default: { closed: 'xxxxxxxxxxxxxxxx', snare: '....x.x.xxxxXXXX' }, build: { snare: 'xxxxxxxxXXXXXXXX' }, build2: { snare: 'xxxxxxxxXXXXXXXX' } },
      kit: { open: { inst: 'hat', gain: 0.42, opts: { freq: 8000 } }, closed: { inst: 'hat', gain: 0.22, opts: { freq: 10500 } },
             clap: { inst: 'clap', gain: 0.55 }, snare: { inst: 'snare', gain: 0.55, opts: { decay: 0.1, freq: 2200 } } },
      bus: { gain: 0.75, reverb: 0.15, autopan: 0.12 } },
    // ---- the bazaar: a darbuka and a tambourine, auto-panned
    { name: 'darbuka', enter: 0.3, skip: ['intro', 'solo', 'outro', 'build', 'build2'], part: 'drums',
      pattern: { default: { dum: 'x.....x...x.....', tek: '...x.x...x.x.xx.' }, bazaar: { dum: 'x..x..x...x..x..', tek: '.xx.x.xx.xx.x.xx' } },
      kit: { dum: { inst: 'conga', gain: 0.4, opts: { pitch: 180 } }, tek: { inst: 'conga', gain: 0.3, opts: { pitch: 520, slap: true } } },
      bus: { gain: 0.55, reverb: 0.25, autopan: 0.3 } },
    { name: 'tamb', enter: 0.4, only: ['bazaar', 'dropB', ...FINALS], part: 'drums', pattern: { t: '..x...x...x...x.' },
      kit: { t: { inst: 'tambourine', gain: 0.3 } }, bus: { gain: 0.5, reverb: 0.3, pan: -0.3 } },
    { name: 'ride', enter: 0.55, only: FINALS, part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.' },
      kit: { ride: { inst: 'ride', gain: 0.3 } }, bus: { gain: 0.6, reverb: 0.3, pan: -0.25 } },
    // ---- the twist: a 303 on the chords, its filter riding, plucks on the ping-pong, zaps
    { name: 'acid', enter: 0.25, only: ['groove', 'acid', 'sultan', 'build', ...DROPS, 'build2'], part: 'line', inst: 'acid', octave: 2, step: 0.25, legato: 0.6,
      pattern: { default: '1 8 1 5 1 10 1 8 1 8 1 3 1 12 10 5', twist: '1 . 8 10 . 1 5 . 1 8 . 3 1 . 12 8' },
      opts: { cutoff: 800, q: 14, env: 6, decay: 0.16, drive: 1.5 },
      bus: { gain: 0.38, reverb: 0.15, delay: 0.25, pan: 0.15,
             lpMove: { groove: [400, 2000], acid: [800, 5000], build: [700, 8000], twist: [7000, 700], build2: [500, 9000] } } },
    { name: 'plucks', enter: 0.35, only: ['acid', 'dropA', 'dropB', ...FINALS], part: 'line', inst: 'pluck', octave: 5,
      pattern: '1 5 8 5 3 5 8 10 1 5 8 5 12 10 8 5', opts: { cutoff: 3000, decay: 0.1 }, bus: { gain: 0.28, reverb: 0.3, delay: 0.5, autopan: 0.7 } },
    { name: 'gate', enter: 0.45, only: [...DROPS, 'build2'], part: 'chords', inst: 'supersaw', center: 64, legato: 1.02,
      opts: { cutoff: 4000, voices: 5, detune: 18, a: 0.01, r: 0.2 }, bus: { gain: 0.24, reverb: 0.4, delay: 0.15, gate: 'x.xx.xx.x.xx.xxx' } },
    { name: 'zaps', enter: 0.4, only: ['acid', ...DROPS], part: 'drums',
      pattern: { default: { z: '..............x.', zz: '......x.........' }, twist: { z: 'x.....x.....x...', zz: '...x.....x....x.' },
                 finalC: { z: '..x...x...x...x.', zz: '.x.x.x.x.x.x.x.x' } },
      kit: { z: { inst: 'laser', gain: 0.55, opts: { from: 4800, to: 200, len: 0.22 } }, zz: { inst: 'laser', gain: 0.35, opts: { from: 1800, to: 6000, len: 0.07 } } },
      bus: { gain: 0.4, reverb: 0.35, delay: 0.5, autopan: 0.5 } },
    // ---- the sea: a Juno pad, strings and choir in the breakdown and the last drop
    { name: 'pad', core: true, skip: DROPS, part: 'chords', inst: 'pad', center: 62, legato: 1.03,
      opts: { a: 0.8, r: 1.4, cutoff: 1500 }, bus: { gain: 0.32, reverb: 0.6, chorus: 0.4, phaser: 0.1 } },
    { name: 'strings', enter: 0.3, only: [...BREAK, 'build2', 'finalC'], part: 'chords', inst: 'strings', center: 62, legato: 1.04,
      opts: { a: 0.5, r: 1.2, cutoff: 4000, vibrato: 5 }, bus: { gain: 0.32, reverb: 0.6, lpMove: { build2: [800, 7000] } } },
    { name: 'choir', enter: 0.5, only: [...BREAK, 'finalB', 'finalC'], part: 'chords', inst: 'choir', center: 64, legato: 1.05,
      opts: { vowel: 'ah', a: 0.5, r: 1.2 }, bus: { gain: 0.38, reverb: 0.75 } },
    // ---- his line chasing itself in the twist
    { name: 'canon', core: true, only: ['twist'], part: 'riff', inst: 'pluck', step: 0.25, legato: 0.9, pattern: CANON,
      opts: { cutoff: 3000, decay: 0.16 }, bus: { gain: 0.42, reverb: 0.3, delay: 0.3, pan: 0.4 } },
  ],

  sections: {
    // the sultan, alone over the drone; a breath before his A#, the first black key, alone on its downbeat
    intro: { chords: 'Em Em C F#', step: 0.25, lead: SHAHRYAR, fx: { swell: 2 },
      melody: 'E5 = = = = = = = B4 = = = = = = = | D5 = = = = = = = = - C5 - - B4 - - | '
        + 'C5 = = = = = = = = = = = C5 - - G4 | . . . . *A#4 = = = = = = = . . . . | ' },
    // Scheherazade's line on a violin over the harp; K1 alone
    solo: { chords: 'Am Am Dm Am', step: 0.5, lead: VIOLIN, fx: { riser: 2 },
      melody: `${SOLO8()} . . ~1> ~ ~ ~ . . | ` },
    // the kick and the 303; the sultan's first two bars; K2 alone
    groove: { chords: 'Em Em Em Em', step: 0.25, lead: SHAHRYAR, fx: { impact: true, stutter: 1 },
      melody: 'E5 = = = = = = = B4 = = = = = = = | D5 = = = = = = = = - C5 - - B4 - - | . . . . ~2> ~ ~ ~ ~ ~ ~ ~ . . . . | . . . . . . . . . . . . . . . . | ' },
    // her line twisting on the 303; K3 alone
    acid: { chords: 'Am Am Dm Am', step: 0.5, lead: TWIST, fx: { sweep: 2 },
      melody: `${SOLO8()} . . ~3> ~ ~ ~ . . | ` },
    // the sultan whole, on the 303 stack; K4 alone after his A#
    sultan: { chords: 'Em Em C F#', step: 0.25, lead: TWIST, fx: { gap: 1 },
      melody: SULTAN().replace('*A#4 = = = = = = = . . . . . . . . | ', '*A#4 = = = . . . . ~4> ~ ~ ~ . . . . | ') },
    // the build: her turns, faster and faster
    build: { chords: 'Am Am Dm E', step: 0.25, lead: TWIST, fx: { riser: 4, sweep: 4, gap: 1 },
      melody: 'E6 . . . E6 . . . E6 . . . E6 . . . | E6 . E6 . E6 . E6 . D6 . E6 . D6 . C6 . | '
        + 'D6 . C6 . B5 . C6 . B5 . A5 . C6 . D6 . | F6 E6 D6 . F6 E6 D6 . E6 = = = . . . . | ' },
    dropA: { chords: 'Am Am Dm Am', step: 0.25, lead: SAW, fx: { crash: true, impact: true, swell: 1 },
      melody: SOLO16() + SOLO16() },
    // the sultan on the throne: a low saw, brass, a hoover
    dropB: { chords: 'Em Em C F#', step: 0.25, lead: THRONE, fx: { crash: true, dive: 1 }, melody: SULTAN() },
    // her line an octave down, chasing itself, the roll and the 303 breaking up
    twist: { chords: 'Am Am Dm Am', step: 0.25, lead: TWIST, fx: { impact: true, tapestop: 1 }, melody: SOLO16(5) + SOLO16(5) },
    // the bazaar: drums and knobs, the sultan in pieces
    bazaar: { chords: 'Em Em Em Em', step: 0.5, lead: SHAHRYAR, fx: { down: true, swell: 2 },
      melody: '~1> ~ ~ ~ . . . . | E5 . . . B4 . . . | ~3< ~ ~ ~ . . . . | D5 . C5 . B4 . . . | ' },
    // the breakdown: her line in long notes on the violin
    breakA: { chords: 'Am Am Dm Am', step: 0.5, lead: VIOLIN, fx: { down: true },
      melody: 'E6 = = = = = = = | D6 = = = E6 = = = | D6 = = = C6 = = = | D6 = = = C6 = = = | ' },
    breakB: { chords: 'E Am Dm Am', step: 0.5, lead: VIOLIN, fx: { swell: 2 },
      melody: 'B5 = = = C6 = = = | B5 = = = A5 = = = | C6 = = = D6 = = = | F6 = E6 = D6 = = = | ' },
    build2: { chords: 'Am Am Dm E', step: 0.25, lead: TWIST, fx: { riser: 4, sweep: 4, dive: 1, gap: 1 },
      melody: 'E6 . . . E6 . . . E6 . . . E6 . . . | E6 . E6 . E6 . E6 . D6 . E6 . D6 . C6 . | '
        + 'D6 . C6 . B5 . C6 . B5 . A5 . C6 . D6 . | F6 E6 D6 . F6 E6 D6 . E6 = = = . . . . | ' },
    // the last drops a step up
    finalA: { chords: 'Am Am Dm Am', step: 0.25, lead: FINAL, transpose: 2, fx: { crash: true, impact: true, stutter: 1 }, melody: SOLO16() + SOLO16() },
    finalB: { chords: 'Em Em C F#', step: 0.25, lead: THRONE, transpose: 2, fx: { crash: true, swell: 1 }, melody: SULTAN() },
    finalC: { chords: 'Am Am Dm Am', step: 0.25, lead: FINAL, transpose: 2, fx: { crash: true, impact: true, gap: 1 }, melody: SOLO16() + SOLO16() },
    // the sultan in long notes, the palace again
    outro: { chords: 'Em Em C F#', step: 0.5, lead: SHAHRYAR, transpose: 2, fx: { dive: 2 },
      melody: 'E5 = = = B4 = = = | D5 = = = C5 - B4 - | C5 = = = . . G4 . | *A#4 - - - . . ~1< ~ | ' },
  },
  form: ['intro', 'solo', 'groove', 'acid', 'sultan', 'build', 'dropA', 'dropB', 'twist', 'bazaar', 'breakA', 'breakB', 'build2', 'finalA', 'finalB', 'finalC', 'outro'],
};
