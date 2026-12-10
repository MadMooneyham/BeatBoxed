// Nimrod: Variation IX of Elgar's Enigma Variations as uplifting trance, a long breakdown into a euphoric drop.
// Elgar's first eight bars exactly as the full score has them (Op. 36, 1899, public domain: the first violins,
// Adagio, rehearsal 33), E-flat major, 138 BPM:
//   G Eb Ab F | Bb F F Ab | G Bb Eb F | F Eb F Ab | G Bb G A | F G A Eb | Eb C A. Bb | Bb G F. Ab
// (A natural, the black key, in bars 5-7). His 3/4 bars become 4/4 bars of quarter notes here (the dotted
// rhythms of bars 7-8 kept); in the breakdown each of his eighths is a beat, so two of his bars fill three of ours.
// The chords follow his bass (C, G Bb, Eb C, Bb, Eb, D C, C, F Bb) under his tune. Everything else changes every
// four bars (DESIGN.md "Maximum stimulation").
// Format: see DESIGN.md "Song files".

// his eight bars, a bar each, in eighths (step 0.5)
const A = 'G4 - Eb4 - Ab4 - F4 - | Bb4 - F4 - F4 - Ab4 - | G4 - Bb4 - Eb5 - F4 - | F5 - Eb4 - F4 - Ab4 - | ';
const B = 'G4 - Bb4 - G5 - *A4 - | F5 - G4 - *A4 - Eb5 - | Eb5 - C5 - *A4 - - Bb4 | Bb4 - G4 - F4 - - Ab4 | ';
const CH_A = 'Eb Bb7 Cm Bb', CH_B = 'Eb F7 F7/C Bb7';

// the first statement: a pluck with a bell
const PLUCK = { inst: 'pluck', opts: { cutoff: 3200, decay: 0.3 }, sparkle: false, bus: { gain: 0.85, reverb: 0.45, delay: 0.45 },
  with: [{ inst: 'bell', octave: 1, gain: 0.2, opts: { decay: 1, index: 1.5, ratio: 3.5 } }, { inst: 'keys', gain: 0.3 }] };
// a soft saw lead for the second
const GLOW = { inst: 'lead', opts: { cutoff: 2600, vibrato: 6, a: 0.04, r: 0.5 }, sparkle: false, bus: { gain: 0.8, reverb: 0.5, delay: 0.4 },
  with: [{ inst: 'pluck', octave: 1, gain: 0.25, opts: { cutoff: 3000, decay: 0.15 } }] };
// the breakdown: a grand piano, strings swelling under it, then a choir
const PIANO = { inst: 'piano', sparkle: false, bus: { gain: 0.9, reverb: 0.6, delay: 0.25 },
  with: [{ inst: 'strings', gain: 0.35, opts: { a: 0.3, r: 1, cutoff: 4000, vibrato: 4 } }] };
const HYMN = { ...PIANO, with: [...PIANO.with, { inst: 'choir', gain: 0.3, opts: { vowel: 'ah', a: 0.3, r: 1 } },
  { inst: 'strings', octave: 1, gain: 0.2, opts: { a: 0.3, r: 1, cutoff: 5000, vibrato: 5 } }] };
// the drop: a huge supersaw, a pluck and a bell an octave up, strings
const SUPER = { inst: 'supersaw', opts: { cutoff: 5200, voices: 9, detune: 18, env: 1.5, snap: 0.05, r: 0.3 }, sparkle: false,
  bus: { gain: 0.82, reverb: 0.45, delay: 0.4 },
  with: [{ inst: 'pluck', octave: 1, gain: 0.22, opts: { cutoff: 3600, decay: 0.15 } },
         { inst: 'bell', octave: 1, gain: 0.14, opts: { decay: 0.8, index: 1.5, ratio: 3.5 } },
         { inst: 'strings', gain: 0.25, opts: { a: 0.05, r: 0.5, cutoff: 6000, vibrato: 5 } }] };
// the euphoric last drops: everything, a choir and a saw an octave down
const EUPHORIA = { ...SUPER, with: [...SUPER.with, { inst: 'choir', gain: 0.25, opts: { vowel: 'ah', a: 0.1, r: 0.8 } },
  { inst: 'supersaw', octave: -1, gain: 0.3, opts: { cutoff: 3000, voices: 7, detune: 14, r: 0.3 } }] };

const DROPS = ['dropA', 'dropB', 'dropC', 'finalA', 'finalB', 'finalC'];
const FINALS = ['finalA', 'finalB', 'finalC'];
const BREAK = ['breakA', 'breakB', 'breakC', 'breakD'];

export default {
  format: 1,
  id: 'nimrod',
  title: 'Nimrod',
  after: 'Edward Elgar, Enigma Variations, Variation IX "Nimrod" (1899)',
  drums: 'tr909',
  genre: 'Uplifting trance',
  vibe: 'A friend remembered on a summer evening; the sky opening wide',
  bpm: 138,
  key: 'Eb major',
  theme: { scene: 'aurora', hues: [35, 210], corona: 45 },
  duck: 0.5,
  mix: { room: 'hall', size: 3.2, wet: 0.78, glue: -16, pingpong: true, level: 0.7 },
  delay: { beats: 0.75, feedback: 0.45 },
  lead: SUPER,

  layers: [
    // ---- the air: a Juno pad (its filter opening through the song), bells, a sixteenth arp
    { name: 'pad', core: true, skip: DROPS, part: 'chords', inst: 'pad', center: 63, legato: 1.03,
      opts: { a: 0.9, r: 1.6, cutoff: 1800 }, bus: { gain: 0.34, reverb: 0.65, chorus: 0.4, lpMove: { intro: [500, 2500], breakD: [1500, 6000] } } },
    { name: 'arp', enter: 0.2, skip: ['intro', 'breakA', 'breakB'], part: 'line', inst: 'pluck', octave: 5, step: 0.25,
      pattern: '1 5 8 10 8 5 3 5 1 5 8 10 12 10 8 5', opts: { cutoff: 3000, decay: 0.1 },
      bus: { gain: 0.26, reverb: 0.35, delay: 0.5, autopan: 0.4, lpMove: { groove: [800, 4000], build: [1000, 9000] } } },
    { name: 'bells', core: true, only: ['intro', 'breakA', 'breakB', 'outro'], part: 'line', inst: 'bell', octave: 5, step: 1,
      pattern: '5 . 8 . 10 . . . 8 . 5 . . . . .', opts: { decay: 2.4, index: 1.2, ratio: 3.5 }, bus: { gain: 0.2, reverb: 0.75, delay: 0.5, pan: 0.35 } },
    // ---- the engine: the kick, a sub boom, the rolling bass, hats, claps, ride
    { name: 'kick', enter: 0.1, skip: [...BREAK, 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, intro: { kick: 'x...x...x...x...' } },
      fill: { default: { kick: 'x...x...x.x.xxxx' }, build: { kick: 'x.x.x.x.xxxxxxxx' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 150, end: 48, decay: 0.34, click: 0.45, drive: 0.9 } } },
      bus: { gain: 0.95, reverb: 0.05 } },
    { name: 'boom', enter: 0.45, only: DROPS, part: 'drums', pattern: { sub: 'x...............' },
      kit: { sub: { inst: 'kick', gain: 0.55, opts: { start: 70, end: 36, decay: 0.9, click: 0 } } }, bus: { gain: 0.6, lp: 300 } },
    { name: 'bass', enter: 0.12, skip: ['intro', ...BREAK, 'outro'], part: 'line', inst: 'bass', octave: 1, step: 0.25, legato: 0.7,
      pattern: { default: '. . 1 . . . 1 . . . 1 . . . 1 .', themeB: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1', lift: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1',
                 dropA: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1', dropB: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1', dropC: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1',
                 finalA: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1', finalB: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1', finalC: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1' },
      opts: { cutoff: 700, q: 2, blip: 2, sustain: 0.45 }, bus: { gain: 0.8, reverb: 0, duck: 0.45 } },
    { name: 'hats', enter: 0.2, skip: ['intro', ...BREAK, 'outro'], part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.', clap: '....x.......x...' },
                 dropA: { open: '..o...o...o...o.', closed: 'xxxxxxxxxxxxxxxx', clap: '....x.......x...' },
                 dropB: { open: '..o...o...o...o.', closed: 'xxxxxxxxxxxxxxxx', clap: '....x.......x...' },
                 dropC: { open: '..o...o...o...o.', closed: 'xxxxxxxxxxxxxxxx', clap: '....x.......x...' },
                 build: { closed: 'xxxxxxxxxxxxxxxx', snare: 'x.x.x.x.x.x.x.x.' } },
      fill: { default: { closed: 'xxxxxxxxxxxxxxxx', snare: '....x.x.xxxxXXXX' }, build: { snare: 'xxxxxxxxXXXXXXXX' }, lift: { snare: 'xxxxxxxxXXXXXXXX' } },
      kit: { open: { inst: 'hat', gain: 0.4, opts: { freq: 8000 } }, closed: { inst: 'hat', gain: 0.2, opts: { freq: 10000 } },
             clap: { inst: 'clap', gain: 0.55 }, snare: { inst: 'snare', gain: 0.55, opts: { decay: 0.12, freq: 2200 } } },
      bus: { gain: 0.72, reverb: 0.2, autopan: 0.1 } },
    { name: 'ride', enter: 0.55, only: ['dropC', ...FINALS], part: 'drums', pattern: { ride: '..x...x...x...x.' },
      kit: { ride: { inst: 'ride', gain: 0.3 } }, bus: { gain: 0.6, reverb: 0.3, pan: -0.25 } },
    // ---- the lift: a trance-gated saw on the chords, stabs, strings, choir
    { name: 'gate', enter: 0.45, only: [...DROPS, 'build'], part: 'chords', inst: 'supersaw', center: 65, legato: 1.02,
      opts: { cutoff: 4500, voices: 7, detune: 18, a: 0.01, r: 0.2 }, bus: { gain: 0.24, reverb: 0.45, delay: 0.15, gate: 'x.xxx.xxx.xxx.xx' } },
    { name: 'chords', enter: 0.35, only: ['themeB', 'lift', ...DROPS], part: 'chords', inst: 'supersaw', center: 62, legato: 1.02,
      opts: { cutoff: 2600, voices: 7, detune: 16, a: 0.3, r: 0.8 }, bus: { gain: 0.22, reverb: 0.6, chorus: 0.3, lpMove: { themeB: [800, 3000], lift: [1500, 6000] } } },
    { name: 'strings', enter: 0.3, only: [...BREAK, 'build', 'finalB', 'finalC'], part: 'chords', inst: 'strings', center: 60, legato: 1.04,
      opts: { a: 0.6, r: 1.4, cutoff: 4500, vibrato: 5 }, bus: { gain: 0.34, reverb: 0.7, lpMove: { breakA: [600, 2500], build: [1500, 8000] } } },
    { name: 'choir', enter: 0.5, only: ['breakC', 'breakD', 'build', ...FINALS], part: 'chords', inst: 'choir', center: 64, legato: 1.05,
      opts: { vowel: 'ah', a: 0.6, r: 1.3 }, bus: { gain: 0.38, reverb: 0.8 } },
    { name: 'pianochords', core: true, only: BREAK, part: 'chords', inst: 'piano', center: 55, pattern: 'x.......x.......',
      bus: { gain: 0.3, reverb: 0.6 } },
    // ---- the shimmer of the last drops
    { name: 'sparkle', enter: 0.6, only: FINALS, part: 'line', inst: 'bell', octave: 6, step: 0.25,
      pattern: '8 . 5 . 10 . 8 . 12 . 10 . 8 . 5 .', opts: { decay: 0.4, index: 2, ratio: 3.5 }, bus: { gain: 0.18, reverb: 0.5, delay: 0.5, autopan: 0.8 } },
  ],

  sections: {
    // his first bar in long notes over the pad and the kick; K1 alone
    intro: { chords: 'Eb Eb Bb7 Bb7', step: 0.5, lead: PLUCK, fx: { swell: 2 },
      melody: 'G4 - - - Eb4 - - - | Ab4 - - - F4 - - - | . . ~1> ~ ~ ~ . . | . . . . . . . . | ' },
    // the bass in; his second bar in long notes; K2 alone
    groove: { chords: 'Bb7 Bb7 Cm Bb', step: 0.5, lead: PLUCK, fx: { riser: 1 },
      melody: 'Bb4 - - - F4 - - - | F4 - - - Ab4 - - - | . . ~2> ~ ~ ~ . . | . . . . . . . . | ' },
    themeA: { chords: CH_A, step: 0.5, lead: PLUCK, fx: { impact: true, stutter: 1 }, melody: A },
    // bars 5-8: the first black key (his A natural) on the fourth beat, a beat from either neighbour
    themeB: { chords: CH_B, step: 0.5, lead: GLOW, fx: { sweep: 2 }, melody: B },
    // a lift on his last bar; K3 and K4 alone
    lift: { chords: 'Cm Bb7 Eb Bb7', step: 0.5, lead: GLOW, fx: { riser: 2, gap: 1 },
      melody: '. . ~3> ~ ~ ~ . . | Bb4 - G4 - F4 - - Ab4 | . . . . ~4< ~ ~ ~ | . . . . . . . . | ' },
    dropA: { chords: CH_A, step: 0.5, lead: SUPER, fx: { crash: true, impact: true, swell: 1 }, melody: A },
    dropB: { chords: CH_B, step: 0.5, lead: SUPER, fx: { crash: true, stutter: 1 }, melody: B },
    dropC: { chords: CH_A, step: 0.5, lead: GLOW, fx: { crash: true, dive: 2 }, melody: A },
    // the long breakdown: his eight bars on a piano, each eighth a beat, strings and then a choir rising under it
    breakA: { chords: 'Eb Eb Bb7 Bb7', step: 0.5, lead: PIANO, fx: { down: true },
      melody: 'G4 = Eb4 = Ab4 = = = | F4 = = = Bb4 = = = | F4 = = = F4 = Ab4 = | . . ~1> ~ ~ ~ . . | ' },
    breakB: { chords: 'Cm Cm Bb Bb', step: 0.5, lead: PIANO, fx: { swell: 2 },
      melody: 'G4 = Bb4 = Eb5 = = = | F4 = = = F5 = = = | Eb4 = = = F4 = Ab4 = | . . . . . . . . | ' },
    breakC: { chords: 'Eb Eb F7 F7', step: 0.5, lead: HYMN, fx: { swell: 2 },
      melody: 'G4 = Bb4 = G5 = = = | *A4 = = = F5 = = = | G4 = = = *A4 = Eb5 = | . . ~2< ~ ~ ~ . . | ' },
    breakD: { chords: 'F7/C F7/C Bb7 Bb7', step: 0.5, lead: HYMN, fx: { riser: 2, swell: 1 },
      melody: 'Eb5 = C5 = *A4 = = = | = = Bb4 = Bb4 = G4 = | F4 = = = = = Ab4 = | . . . . . . . . | ' },
    // the build: his first bar, faster and faster, into a gap
    build: { chords: 'Eb Eb Bb7 Bb7', step: 0.5, lead: SUPER, fx: { riser: 4, sweep: 4, gap: 1 },
      melody: 'G4 - Eb4 - Ab4 - F4 - | G4 - Eb4 - Ab4 - F4 - | G4 Eb4 Ab4 F4 G4 Eb4 Ab4 F4 | G4 Eb4 Ab4 F4 Bb4 = = = | ' },
    // the euphoric drop: a step up, everything
    finalA: { chords: CH_A, step: 0.5, lead: EUPHORIA, transpose: 2, fx: { crash: true, impact: true, swell: 1 }, melody: A },
    finalB: { chords: CH_B, step: 0.5, lead: EUPHORIA, transpose: 2, fx: { crash: true, stutter: 1 }, melody: B },
    finalC: { chords: CH_A, step: 0.5, lead: EUPHORIA, transpose: 2, fx: { crash: true, impact: true, gap: 1 }, melody: A },
    // his last two bars in long notes, the sky fading
    outro: { chords: 'F7/C F7/C Bb7 Eb', step: 0.5, lead: PIANO, transpose: 2, fx: { dive: 2 },
      melody: 'Eb5 = C5 = *A4 = = = | = = Bb4 = Bb4 = G4 = | F4 - - - - - Ab4 - | . . ~3< ~ ~ ~ . . | ' },
  },
  form: ['intro', 'groove', 'themeA', 'themeB', 'lift', 'dropA', 'dropB', 'dropC', 'breakA', 'breakB', 'breakC', 'breakD', 'build', 'finalA', 'finalB', 'finalC', 'outro'],
};
