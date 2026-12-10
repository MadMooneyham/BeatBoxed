// Bacchanale: Dalila's temple orgy, as goa trance. Saint-Saëns's dance theme exactly as he wrote it (Samson et
// Dalila, Act III, 1877, public domain: the flutes' Allegro moderato, the full score, Durand), D minor, 140 BPM,
// over a drone on D. Only his notes; everything around them changes every four bars (DESIGN.md "Maximum
// stimulation"), and the tempo stays locked, as goa does:
//   a snake charmer's pipe over a drone and tabla, his first notes stretched out; the theme on the pipe as the
//   kick comes in; the theme low on a squelching 303 over the rolling bass; a build of his opening run into a gap;
//   the drop on a goa saw lead with acid, a psychedelic gate and zaps; the drop again with a bell answering on
//   the ping-pong; call and response (the band answers the player's bars on the pipe); a canon, the theme chasing
//   itself an eighth behind over broken drums; a breakdown in the temple (his theme in long notes on strings,
//   flute and choir, a sitar's drone); a heartbeat back in; a build into a dive; the last drop with everything,
//   then up a fourth; the pipe and the drone alone again at the end, sinking.
// His 2/4 bar is half of ours; each of his sixteenths is a step (step: 0.25). The theme: r4 cis d e f |
// d e f g a8 a~ | a a d' c'16 bes | a g f g a4~ | a8 r cis d e f | (and again). C# is the black key.
// Format: see DESIGN.md "Song files".

// octave shift for a melody string (every note name's octave + o)
const OCT = (s, o) => s.replace(/([A-G](?:b|#)?)(\d)/g, (_, p, d) => p + (+d + o));
const BAR1 = '*C#5 D5 E5 F5 D5 E5 F5 G5 A5 - A5 -';          // (his bars 1-2, after the rest)
const BAR2 = '- - A5 - D6 - C6 Bb5 A5 G5 F5 G5 A5 - - -';      // (bars 3-4)
const THEME = (o = 0) => OCT(`. . . . ${BAR1} | ${BAR2} | - - . . ${BAR1} | ${BAR2} | `, o);
// call and response: the player has his bars 1-2, the pipe answers with 3-4 (the `answer` layer)
const CALL = `. . . . ${BAR1} | . . . . . . . . . . . . . . . . | - - . . ${BAR1} | . . . . . . . . . . . . . . . . | `;
const RIFF = (s) => s.replace(/\*/g, '').replace(/\|/g, ' ').trim().split(/\s+/);
const ANSWER = RIFF(`. . . . . . . . . . . . . . . . | ${BAR2.replace('- - A5', 'A5 - A5')} | . . . . . . . . . . . . . . . . | ${BAR2.replace('- - A5', 'A5 - A5')}`).join(' ');
// the canon: the theme an eighth behind itself, an octave down
const CANON = (() => { const t = RIFF(OCT(THEME(), -1)); return ['.', '.', ...t.slice(0, t.length - 2)].join(' '); })();
// a build: his opening run, over and over, tighter and tighter, then the high cadence and a breath
const BUILD = '*C#5 D5 E5 F5 . . . . *C#5 D5 E5 F5 . . . . | *C#5 D5 E5 F5 D5 E5 F5 G5 *C#5 D5 E5 F5 D5 E5 F5 G5 | '
  + 'A5 G5 F5 G5 A5 G5 F5 G5 A5 G5 F5 G5 A5 G5 F5 G5 | A5 - A5 - A5 A5 A5 A5 D6 - C6 Bb5 A5 . . . | ';
// his theme in long notes (eighths: the breakdown)
const LONG_A = '*C#5 = D5 = E5 = F5 = | D5 = E5 = F5 = G5 = | A5 = = = = = . . | . . ~1> ~ ~ . . . | ';
const LONG_B = 'A5 = D6 = C6 = Bb5 = | A5 = G5 = F5 = G5 = | A5 = = = = = . . | . . ~< ~ ~ . . . | ';
const CH = 'A Dm A Dm';

// the snake charmer's pipe: a reedy clarinet through a narrow band, a flute an octave up, a breath of squeal
const PUNGI = { inst: 'clarinet', opts: { dark: 0.15 }, sparkle: false, bus: { gain: 0.9, lofi: [450, 5200], reverb: 0.45, delay: 0.3 },
  with: [{ inst: 'flute', octave: 1, gain: 0.28 }, { inst: 'screech', gain: 0.1, opts: { bend: 50, sweep: 1600, drive: 0.6 } }] };
// a 303 singing the theme, a square 303 an octave under
const ACIDLEAD = { inst: 'acid', opts: { cutoff: 1100, q: 13, env: 5, decay: 0.2, drive: 1.5 }, sparkle: false, bus: { gain: 0.85, reverb: 0.25, delay: 0.35 },
  with: [{ inst: 'acid', octave: -1, gain: 0.55, opts: { wave: 'square', cutoff: 600, q: 15, env: 7, drive: 1.4 } }] };
// the goa lead: a bright saw with a resonant 303 an octave up, a plain lead an octave down, lots of delay
const GOA = { inst: 'supersaw', opts: { cutoff: 3400, voices: 5, detune: 12, env: 3, snap: 0.05, r: 0.1 }, sparkle: false,
  bus: { gain: 0.85, reverb: 0.3, delay: 0.4 },
  with: [{ inst: 'acid', octave: 1, gain: 0.2, opts: { cutoff: 1800, q: 11, env: 4, decay: 0.14, drive: 1.2 } },
         { inst: 'lead', octave: -1, gain: 0.3 }] };
// the same, a bell answering an octave up (on the ping-pong delay)
const GOA_BELL = { ...GOA, with: [...GOA.with, { inst: 'bell', octave: 1, gain: 0.22, opts: { decay: 0.6, index: 2, ratio: 3.5 } }] };
// the canon's voice: a hoover's swoop and the squeal
const WARP = { inst: 'hoover', opts: { swoop: 0.4, cutoff: 3000 }, sparkle: false, bus: { gain: 0.85, reverb: 0.3, delay: 0.3 },
  with: [{ inst: 'screech', octave: 1, gain: 0.22, opts: { bend: 90, sweep: 2400, drive: 1.2 } }] };
// the temple: strings, a flute, the choir
const TEMPLE = { inst: 'strings', opts: { a: 0.15, r: 0.8, cutoff: 4200, vibrato: 6 }, sparkle: false, bus: { gain: 0.95, reverb: 0.6, delay: 0.2 },
  with: [{ inst: 'flute', octave: 1, gain: 0.3 }, { inst: 'choir', gain: 0.32, opts: { vowel: 'ah', a: 0.2, r: 0.9 } }] };
// the last drop: everything on the theme
const FINAL = { ...GOA, with: [...GOA_BELL.with, { inst: 'hoover', octave: -1, gain: 0.22, opts: { swoop: 0.3, cutoff: 2600 } },
  { inst: 'clarinet', octave: 1, gain: 0.15, opts: { dark: 0.1 } }] };

const DROPS = ['dropA', 'dropB', 'answer', 'warp', 'finalA', 'finalB'];
const BIG = ['dropA', 'dropB', 'finalA', 'finalB'];
const BREAK = ['breakA', 'breakB'];

export default {
  format: 1,
  id: 'bacchanale',
  title: 'Bacchanale',
  after: 'Camille Saint-Saëns, Samson et Dalila (1877)',
  drums: 'tr909',
  genre: 'Goa trance',
  vibe: 'A temple of Dagon, a snake charmer, the pillars about to fall',
  bpm: 140,
  key: 'D minor',
  deliberate: { K3: 'kept as is (David, 2026-12-10)' },
  theme: { scene: 'tunnel', hues: [295, 45], corona: 70 },
  duck: 0.55,
  mix: { room: 'hall', size: 2.8, wet: 0.75, glue: -16, pingpong: true, level: 0.68 },
  delay: { beats: 0.75, feedback: 0.45 },
  lead: GOA,

  layers: [
    // ---- the temple: a drone on D and A, a sitar's buzzing drone, tabla
    { name: 'drone', core: true, part: 'riff', inst: 'organ', step: 1, legato: 1.02, pattern: 'D3 - - - - - - - - - - - - - - -',
      bus: { gain: 0.32, reverb: 0.5, lp: 1800, chorus: 0.3 } },
    { name: 'drone5', core: true, part: 'riff', inst: 'strings', step: 1, legato: 1.02, pattern: 'A3 - - - - - - - - - - - - - - -',
      opts: { a: 1, r: 1.5, cutoff: 1500, vibrato: 2 }, bus: { gain: 0.3, reverb: 0.6, lpMove: { intro: [400, 1500], breakA: [600, 3000] } } },
    { name: 'sitar', core: true, only: ['intro', ...BREAK, 'outro'], part: 'riff', inst: 'guitar', step: 0.5,
      pattern: 'D3 . D4 . A3 . D4 D4 D3 . D4 . A3 . C4 D4', opts: { bright: 0.9, decay: 1.4, drive: 0.4, synth: true },   // (the plucked string: its bright, buzzing ring is nearer a sitar than the recorded Gretsch)
      bus: { gain: 0.32, reverb: 0.5, delay: 0.3, pan: -0.3, phaser: 0.15 } },
    { name: 'tabla', core: true, skip: ['build', 'build2'], part: 'drums',
      pattern: { default: { dha: 'x..x..x.x..x.x..', na: '..x...x...xx..x.', ge: 'x.......x..x....' },
                 breakB: { dha: 'x..x..x.x..x.x..', na: 'x.xx.xx.x.xxx.xx', ge: 'x.....x.x..x....' } },
      kit: { dha: { inst: 'conga', gain: 0.4, opts: { pitch: 330, slap: true } }, na: { inst: 'conga', gain: 0.3, opts: { pitch: 480, slap: true } },
             ge: { inst: 'tom', gain: 0.45, opts: { pitch: 90, decay: 0.4 } } },
      bus: { gain: 0.6, reverb: 0.25, autopan: 0.18 } },
    { name: 'bells', core: true, only: ['intro', 'charm', ...BREAK, 'outro'], part: 'riff', inst: 'bell', step: 1, pattern: 'A5 . D6 . . . E6 . . F6 . . . . . .',
      opts: { decay: 2.4, index: 1.5, ratio: 3.5 }, bus: { gain: 0.25, reverb: 0.7, delay: 0.5, pan: 0.35 } },
    // ---- the engine: four on the floor, the rolling bass, hats
    { name: 'kick', enter: 0.12, skip: ['intro', ...BREAK, 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, charm: { kick: '........x...x...' },
                 warp: { kick: 'x..x..x...x..x..' }, build: { kick: 'x...x...x...x...' } },
      fill: { default: { kick: 'x...x...x.x.xxxx' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 160, end: 45, decay: 0.32, click: 0.5, drive: 1.2 } } },
      bus: { gain: 0.95, reverb: 0.05 } },
    { name: 'heartbeat', core: true, only: ['breakB'], part: 'drums', pattern: { kick: 'x..x............' },
      kit: { kick: { inst: 'kick', gain: 0.8, opts: { start: 120, end: 40, decay: 0.5, click: 0.1 } } }, bus: { gain: 0.8, lp: 900 } },
    { name: 'roll', enter: 0.12, skip: ['intro', 'charm', ...BREAK, 'build2', 'outro'], part: 'riff', inst: 'bass', step: 0.25, legato: 0.7,
      pattern: { default: '. D2 D2 D2 . D2 D2 D2 . D2 D2 D2 . D2 D2 D2', warp: '. D2 D2 . D2 . D2 D2 . D2 . D2 D2 . D2 D2' },
      opts: { cutoff: 600, q: 3, blip: 3, sustain: 0.4 }, bus: { gain: 0.85, reverb: 0, duck: 0.4 } },
    { name: 'hats', enter: 0.2, skip: ['intro', 'charm', ...BREAK, 'outro'], part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', closed: 'xxxxxxxxxxxxxxxx', clap: '....x.......x...' },
                 acid: { open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.' },
                 build: { closed: 'xxxxxxxxxxxxxxxx', snare: 'x...x...x...x...' },
                 build2: { closed: 'xxxxxxxxxxxxxxxx', snare: 'x.x.x.x.x.x.x.x.' },
                 warp: { open: '..o.....o.o.....', closed: 'x.xx.x.xx.xx.x.x', clap: '.......x.......x' } },
      fill: { default: { closed: 'xxxxxxxxxxxxxxxx', snare: '....x.x.xxxxXXXX' },
              build: { snare: 'xxxxxxxxXXXXXXXX' }, build2: { snare: 'xxxxxxxxXXXXXXXX' } },
      kit: { open: { inst: 'hat', gain: 0.42, opts: { freq: 8000 } }, closed: { inst: 'hat', gain: 0.22, opts: { freq: 10000 } },
             clap: { inst: 'clap', gain: 0.5 }, snare: { inst: 'snare', gain: 0.55, opts: { decay: 0.1, freq: 2200 } } },
      bus: { gain: 0.75, reverb: 0.15, autopan: 0.11 } },
    // ---- the acid: a 303 squelching under the drops, its filter opening and closing
    { name: 'acid', enter: 0.3, only: ['acid', 'build', ...DROPS, 'build2'], part: 'riff', inst: 'acid', step: 0.25, legato: 0.6,
      pattern: { default: 'D2 D3 D2 A2 D2 Eb3 D2 C3 D2 D3 D2 F2 D2 Eb3 C3 A2', warp: 'D2 . D3 Eb3 . D2 A2 . D2 D3 . C3 D2 . Eb3 D3' },
      opts: { cutoff: 700, q: 14, env: 6, decay: 0.16, drive: 1.6 },
      bus: { gain: 0.42, reverb: 0.15, delay: 0.25, pan: 0.15, lpMove: { acid: [500, 4000], build: [800, 6000], dropB: [1500, 6000], warp: [6000, 700], build2: [500, 8000] } } },
    // ---- psychedelia: a gated saw pad, zaps, plucks on the ping-pong, a filtered sweep pad
    { name: 'gate', enter: 0.45, only: [...BIG, 'build2'], part: 'chords', inst: 'supersaw', center: 64, legato: 1.02,
      opts: { cutoff: 3600, voices: 5, detune: 20, a: 0.01, r: 0.25 }, bus: { gain: 0.26, reverb: 0.4, delay: 0.15, gate: 'x.xx.xx.x.xx.xxx' } },
    { name: 'zaps', enter: 0.4, only: ['acid', ...DROPS], part: 'drums',
      pattern: { default: { z: '..............x.', zz: '......x.........' }, dropB: { z: '..........x...x.', zz: '..x...x.........' },
                 warp: { z: 'x.....x.....x...', zz: '...x.....x....x.' }, finalB: { z: '..x...x...x...x.', zz: '.x.x.x.x.x.x.x.x' } },
      kit: { z: { inst: 'laser', gain: 0.6, opts: { from: 4200, to: 180, len: 0.25 } }, zz: { inst: 'laser', gain: 0.4, opts: { from: 1600, to: 5200, len: 0.08 } } },
      bus: { gain: 0.42, reverb: 0.35, delay: 0.5, autopan: 0.5 } },
    { name: 'plucks', enter: 0.35, only: ['dropB', 'answer', 'finalA', 'finalB'], part: 'line', inst: 'pluck', octave: 5,
      pattern: '1 5 8 5 3 5 8 5 1 5 8 10 8 5 3 5', opts: { cutoff: 2800, decay: 0.1 }, bus: { gain: 0.3, reverb: 0.3, delay: 0.5, autopan: 0.7 } },
    { name: 'pad', enter: 0.2, only: ['charm', 'acid', ...DROPS], part: 'chords', inst: 'pad', center: 62, legato: 1.03,
      opts: { a: 0.6, r: 1.2 }, bus: { gain: 0.3, reverb: 0.6, chorus: 0.4, phaser: 0.1 } },
    // ---- the band's own lines: the pipe answering, the canon
    { name: 'answer', core: true, only: ['answer'], part: 'riff', inst: 'clarinet', step: 0.25, legato: 0.95, pattern: ANSWER, opts: { dark: 0.15 },
      bus: { gain: 0.6, lofi: [450, 5200], reverb: 0.4, delay: 0.35, pan: -0.25 } },
    { name: 'canon', core: true, only: ['warp'], part: 'riff', inst: 'pluck', step: 0.25, legato: 0.9, pattern: CANON,
      opts: { cutoff: 2200, decay: 0.18 }, bus: { gain: 0.5, reverb: 0.3, delay: 0.3, pan: 0.4 } },
    // ---- the last drop's extra weight: ride, choir, the theme low on a 303
    { name: 'ride', enter: 0.55, only: ['finalA', 'finalB'], part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.' },
      kit: { ride: { inst: 'ride', gain: 0.32 } }, bus: { gain: 0.6, reverb: 0.3, pan: -0.25 } },
    { name: 'choir', enter: 0.55, only: [...BREAK, 'finalB'], part: 'chords', inst: 'choir', center: 65, legato: 1.05,
      opts: { vowel: 'ah', a: 0.5, r: 1.2 }, bus: { gain: 0.4, reverb: 0.75 } },
    { name: 'acidtheme', enter: 0.6, only: ['finalA', 'finalB'], part: 'riff', inst: 'acid', step: 0.25, legato: 0.85,
      pattern: RIFF(OCT(THEME(), -2)).join(' '), opts: { cutoff: 900, q: 12, env: 5, decay: 0.2, drive: 1.4 },
      bus: { gain: 0.3, reverb: 0.2, delay: 0.2, pan: -0.2 } },
  ],

  sections: {
    intro: {   // the pipe alone over the drone, his first notes stretched out
      chords: 'Dm Dm Dm Dm', step: 0.5, lead: PUNGI, fx: { swell: 2 },
      melody: '*C#4 = D4 = E4 = F4 = | A4 = = = = = . . | *C#5 = D5 = E5 = F5 = | A5 = = . . . ^~> ~ | ',
    },
    charm: { chords: CH, step: 0.25, lead: PUNGI, melody: THEME(), fx: { riser: 2 } },
    acid: { chords: CH, step: 0.25, lead: ACIDLEAD, melody: THEME(-1), fx: { stutter: 1 } },
    build: { chords: 'A A Dm A', step: 0.25, lead: PUNGI, melody: BUILD, fx: { riser: 4, sweep: 4, gap: 1 } },
    dropA: { chords: CH, step: 0.25, lead: GOA, melody: THEME(), fx: { crash: true, impact: true, swell: 1 } },
    dropB: { chords: CH, step: 0.25, lead: GOA_BELL, melody: THEME(), fx: { crash: true, dive: 1 } },
    answer: { chords: CH, step: 0.25, lead: GOA, melody: CALL, fx: { impact: true, stutter: 2 } },
    warp: { chords: CH, step: 0.25, lead: WARP, melody: THEME(), fx: { crash: true, tapestop: 1 } },
    breakA: { chords: 'Dm Dm A A', step: 0.5, lead: TEMPLE, melody: LONG_A, fx: { down: true } },
    breakB: { chords: 'A Dm A Dm', step: 0.5, lead: TEMPLE, melody: LONG_B, fx: { swell: 2 } },
    build2: { chords: 'A A Dm A', step: 0.25, lead: ACIDLEAD, melody: BUILD, fx: { riser: 4, sweep: 4, dive: 1, gap: 1 } },
    finalA: { chords: CH, step: 0.25, lead: FINAL, melody: THEME(), fx: { crash: true, impact: true, stutter: 1 } },
    finalB: { chords: CH, step: 0.25, lead: FINAL, transpose: 5, melody: THEME(), fx: { crash: true, impact: true, swell: 2 } },
    outro: {   // the pipe and the drone again, a fourth up, sinking away
      chords: 'Dm Dm Dm Dm', step: 0.5, lead: PUNGI, transpose: 5, fx: { dive: 2 },
      melody: '*C#5 = D5 = E5 = F5 = | D5 = E5 = F5 = G5 = | A5 = = = = = = = | = = = = = = . . | ',
    },
  },
  form: ['intro', 'charm', 'acid', 'build', 'dropA', 'dropB', 'answer', 'warp', 'breakA', 'breakB', 'build2', 'finalA', 'finalB', 'outro'],
};
