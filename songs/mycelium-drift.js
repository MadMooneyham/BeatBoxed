// Mycelium Drift: an original, written for BeatBoxed as progressive psytrance: hypnotic and slowly unfolding, a
// rolling bass under a few notes in E Phrygian (all white keys: the gentle one of the psy songs), each four bars
// adding or turning something rather than shouting. E Phrygian, 138 BPM, locked. Everything here is BeatBoxed's own.
// Format: see DESIGN.md "Song files".

// the motif: E and the F above it, Phrygian's half step, then a slow climb
const MOTIF_A = 'E4 . F4 . E4 . . . | G4 . F4 . E4 . . . | E4 . F4 . G4 . A4 . | B4 . A4 . G4 . F4 . | ';
// its answer, from the top
const MOTIF_B = 'B4 . . . C5 . B4 . | A4 . . . G4 . . . | F4 . G4 . A4 . B4 . | E4 . . . . . . . | ';
// a build: the motif's half step, faster, then the climb
const BUILD = 'E4 . . . E4 . . . F4 . . . E4 . . . | E4 . E4 . F4 . E4 . E4 . E4 . F4 . E4 . | '
  + 'G4 . F4 . E4 . F4 . G4 . A4 . B4 . . . | B4 . B4 . B4 . B4 . B4 . . . . . . . | ';
const CH_A = 'Em F Em G', CH_B = 'Em Am Dm Em';

// a soft pluck with a bell
const PLUCK = { inst: 'pluck', opts: { cutoff: 2400, decay: 0.25 }, sparkle: false, bus: { gain: 0.85, reverb: 0.4, delay: 0.45 },
  with: [{ inst: 'bell', octave: 1, gain: 0.2, opts: { decay: 0.8, index: 1.5, ratio: 3.5 } }] };
// a breathy flute over the pluck, a marimba an octave down
const WOOD = { ...PLUCK, with: [...PLUCK.with, { inst: 'flute', gain: 0.35 }, { inst: 'marimba', octave: -1, gain: 0.3 }] };
// the peak: a warm detuned lead, a 303 under it, the pluck on top
const PEAK = { inst: 'lead', opts: { cutoff: 2800, vibrato: 6, voices: [['sawtooth', -10], ['sawtooth', 10], ['square', 0]] }, sparkle: false,
  bus: { gain: 0.8, reverb: 0.35, delay: 0.4 },
  with: [{ inst: 'acid', octave: -1, gain: 0.3, opts: { cutoff: 900, q: 12, env: 4, decay: 0.2, drive: 1.2 } },
         { inst: 'pluck', octave: 1, gain: 0.25, opts: { cutoff: 3200, decay: 0.15 } }] };
const FINAL = { ...PEAK, with: [...PEAK.with, { inst: 'supersaw', gain: 0.25, opts: { cutoff: 3200, voices: 5, detune: 18 } },
  { inst: 'choir', gain: 0.18, opts: { vowel: 'oo', a: 0.1, r: 0.6 } }] };
// the breakdown: strings and choir in long notes
const GLADE = { inst: 'strings', opts: { a: 0.2, r: 1, cutoff: 3800, vibrato: 4 }, sparkle: false, bus: { gain: 0.9, reverb: 0.65, delay: 0.3 },
  with: [{ inst: 'choir', gain: 0.35, opts: { vowel: 'ah', a: 0.3, r: 1.1 } }, { inst: 'flute', octave: 1, gain: 0.2 }] };

const PEAKS = ['peakA', 'peakB', 'peakC', 'peakD'];
const BREAK = ['breakA', 'breakB'];
const DEEP = ['deep', 'deep2'];

export default {
  format: 1,
  id: 'mycelium-drift',
  title: 'Mycelium Drift',
  drums: 'tr909',
  genre: 'Progressive psy',
  vibe: 'A forest floor at dawn, everything quietly connected, the groove that never hurries',
  bpm: 138,
  key: 'E phrygian',
  theme: { scene: 'aurora', hues: [150, 270], corona: 160 },
  duck: 0.5,
  mix: { room: 'hall', size: 2.6, wet: 0.72, glue: -16, pingpong: true, level: 0.75 },
  delay: { beats: 0.75, feedback: 0.5 },
  lead: PLUCK,

  layers: [
    // ---- the roll: kick and the psy bass on the three sixteenths after it
    { name: 'kick', enter: 0.1, skip: ['intro', ...BREAK, 'outro'], part: 'drums',
      pattern: { kick: 'x...x...x...x...' }, fill: { default: { kick: 'x...x...x...x.x.' } },
      kit: { kick: { inst: 'kick', gain: 0.95, opts: { start: 150, end: 42, decay: 0.28, click: 0.4, drive: 1 } } },
      bus: { gain: 0.95, reverb: 0.04 } },
    { name: 'roll', enter: 0.12, skip: ['intro', ...BREAK, 'outro'], part: 'line', inst: 'bass', octave: 1, step: 0.25, legato: 0.65,
      pattern: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1', opts: { cutoff: 520, q: 4, blip: 4, sustain: 0.35 },
      bus: { gain: 0.85, reverb: 0, duck: 0.4, lpMove: { groove: [250, 520], build2: [520, 900] } } },
    { name: 'hats', enter: 0.2, skip: ['intro', ...BREAK, 'outro'], part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', closed: 'x.xx.xx.x.xx.xxx' },
                 groove: { open: '..o...o...o...o.' },
                 build: { closed: 'xxxxxxxxxxxxxxxx', snare: 'x...x...x...x...' },
                 build2: { closed: 'xxxxxxxxxxxxxxxx', snare: 'x.x.x.x.x.x.x.x.' } },
      fill: { default: { closed: 'xxxxxxxxxxxxxxxx', snare: '........x.x.xxxx' }, build: { snare: 'xxxxxxxxXXXXXXXX' }, build2: { snare: 'xxxxxxxxXXXXXXXX' } },
      kit: { open: { inst: 'hat', gain: 0.4, opts: { freq: 7500 } }, closed: { inst: 'hat', gain: 0.2, opts: { freq: 10500 } },
             snare: { inst: 'snare', gain: 0.5, opts: { decay: 0.1, freq: 2000 } } },
      bus: { gain: 0.72, reverb: 0.18, autopan: 0.09 } },
    { name: 'clap', enter: 0.3, only: ['motifB', ...DEEP, ...PEAKS], part: 'drums', pattern: { clap: '....x.......x...' },
      kit: { clap: { inst: 'clap', gain: 0.5 } }, bus: { gain: 0.6, reverb: 0.35 } },
    { name: 'shaker', enter: 0.25, only: ['motifA2', 'motifB', ...DEEP, ...PEAKS], part: 'drums', pattern: { sh: '.x.x.x.x.x.x.x.x' },
      kit: { sh: { inst: 'hat', gain: 0.14, opts: { freq: 6000 } } }, bus: { gain: 0.5, reverb: 0.2, autopan: 0.3, pan: 0.3 } },
    { name: 'perc', enter: 0.4, only: [...DEEP, 'peakB', 'peakD'], part: 'drums', pattern: { rim: '..x...x..x....x.', wood: 'x.......x.....x.' },
      kit: { rim: { inst: 'rim', gain: 0.3 }, wood: { inst: 'woodblock', gain: 0.25 } }, bus: { gain: 0.5, reverb: 0.3, delay: 0.45, autopan: 0.6 } },
    { name: 'ride', enter: 0.55, only: ['peakC', 'peakD'], part: 'drums', pattern: { ride: '..x...x...x...x.' },
      kit: { ride: { inst: 'ride', gain: 0.28 } }, bus: { gain: 0.55, reverb: 0.3, pan: -0.25 } },
    // ---- the psychedelia: a squelching 303 in the deep sections, a sixteenth arp, zaps, a gated pad at the peaks
    { name: 'acid', enter: 0.35, only: [...DEEP, ...PEAKS, 'build2'], part: 'riff', inst: 'acid', step: 0.25, legato: 0.55,
      pattern: 'E2 . E2 F2 . E2 E3 . E2 . G2 E2 . F2 E2 .', opts: { cutoff: 500, q: 15, env: 6, decay: 0.15, drive: 1.4 },
      bus: { gain: 0.36, reverb: 0.2, delay: 0.35, pan: -0.15, lpMove: { deep: [400, 3500], deep2: [3500, 500], build2: [500, 6000] } } },
    { name: 'arp', enter: 0.3, skip: ['intro', 'groove', ...BREAK, 'outro'], part: 'line', inst: 'pluck', octave: 5, step: 0.25,
      pattern: '1 5 8 5 1 5 8 10 1 5 8 5 1 5 8 12', opts: { cutoff: 2200, decay: 0.08 },
      bus: { gain: 0.22, reverb: 0.3, delay: 0.5, autopan: 0.25, lpMove: { motifA: [600, 2200], build: [1200, 6000], build2: [1200, 7000] } } },
    { name: 'zaps', enter: 0.45, only: [...DEEP, ...PEAKS], part: 'drums',
      pattern: { default: { z: '..............x.' }, deep2: { z: '......x.......x.' }, peakD: { z: '..x...x...x...x.' } },
      kit: { z: { inst: 'laser', gain: 0.45, opts: { from: 3600, to: 200, len: 0.3 } } }, bus: { gain: 0.38, reverb: 0.4, delay: 0.55, autopan: 0.4 } },
    { name: 'gate', enter: 0.5, only: PEAKS, part: 'chords', inst: 'supersaw', center: 64, legato: 1.02,
      opts: { cutoff: 3000, voices: 5, detune: 20, a: 0.01, r: 0.25 }, bus: { gain: 0.22, reverb: 0.4, delay: 0.15, gate: 'x.x.xx.xx.x.xx.x' } },
    // ---- the forest: the Juno pad, bells, strings and choir in the breakdown
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 62, legato: 1.03,
      opts: { a: 1, r: 1.6, cutoff: 1200 }, bus: { gain: 0.36, reverb: 0.65, chorus: 0.4, phaser: 0.15 } },
    { name: 'bells', core: true, only: ['intro', 'groove', ...BREAK, 'outro'], part: 'riff', inst: 'bell', step: 1,
      pattern: 'E6 . . B5 . . F6 . . . E6 . . . . .', opts: { decay: 2.6, index: 1.4, ratio: 3.5 }, bus: { gain: 0.22, reverb: 0.75, delay: 0.55, pan: 0.35 } },
    { name: 'strings', enter: 0.3, only: [...BREAK, 'build2', 'peakD'], part: 'chords', inst: 'strings', center: 60, legato: 1.04,
      opts: { a: 0.8, r: 1.4, cutoff: 3400, vibrato: 3 }, bus: { gain: 0.32, reverb: 0.65 } },
    { name: 'choir', enter: 0.5, only: [...BREAK, 'peakD'], part: 'chords', inst: 'choir', center: 65, legato: 1.05,
      opts: { vowel: 'oo', a: 0.6, r: 1.3 }, bus: { gain: 0.34, reverb: 0.8 } },
  ],

  sections: {
    // K1 alone over the pad and the bells
    intro: { chords: 'Em Em F Em', step: 0.5, lead: PLUCK, fx: { swell: 2 },
      melody: 'E4 = = = . . . . | . . ~1> ~ ~ ~ . . | B4 = = = . . . . | . . . . . . . . | ' },
    // the kick and the roll come in; K2 alone
    groove: { chords: 'Em Em F Em', step: 0.5, lead: PLUCK, fx: { riser: 1 },
      melody: 'E4 . F4 . E4 . . . | . . . . . . . . | . . ~2< ~ ~ ~ . . | B4 . . . . . . . | ' },
    motifA: { chords: CH_A, step: 0.5, lead: PLUCK, melody: MOTIF_A, fx: { impact: true } },
    motifA2: { chords: CH_A, step: 0.5, lead: WOOD, melody: MOTIF_A, fx: { stutter: 1 } },
    motifB: { chords: CH_B, step: 0.5, lead: WOOD, melody: MOTIF_B, fx: { swell: 1 } },
    // the 303 opens; K3 alone
    deep: { chords: 'Em Em F Em', step: 0.5, lead: PLUCK, fx: { sweep: 2 },
      melody: 'E4 . F4 . . . . . | ~3> ~ ~ ~ ~ ~ . . | E4 . F4 . . . . . | . . . . . . . . | ' },
    build: { chords: 'Em F G Am', step: 0.25, lead: WOOD, melody: BUILD, fx: { riser: 4, sweep: 4, gap: 1 } },
    peakA: { chords: CH_A, step: 0.5, lead: PEAK, melody: MOTIF_A, fx: { crash: true, impact: true } },
    peakB: { chords: CH_B, step: 0.5, lead: PEAK, melody: MOTIF_B, fx: { crash: true, dive: 1 } },
    deep2: { chords: 'Em Em F Em', step: 0.5, lead: WOOD, fx: { tapestop: 1 },
      melody: 'B4 . A4 . . . . . | ~1< ~ ~ ~ ~ ~ . . | G4 . F4 . . . . . | . . ~2> ~ ~ ~ . . | ' },
    // the breakdown: long notes; K4 alone, then the first black key alone, on its beat
    breakA: { chords: 'Em F E Am', step: 0.5, lead: GLADE, fx: { down: true },
      melody: 'E5 = = = = = . . | . . ~4> ~ ~ ~ . . | . . *G#4 = = = . . | A4 = = = = = = = | ' },
    breakB: { chords: 'Em F Em Dm', step: 0.5, lead: GLADE, fx: { swell: 2 },
      melody: 'B4 = = = = = . . | C5 = = = = = . . | B4 = = = = = = = | . . ~3< ~ ~ ~ . . | ' },
    build2: { chords: 'Em F G Am', step: 0.25, lead: PEAK, melody: BUILD, fx: { riser: 4, sweep: 4, dive: 1, gap: 1 } },
    peakC: { chords: CH_A, step: 0.5, lead: FINAL, melody: MOTIF_A, fx: { crash: true, impact: true, stutter: 1 } },
    peakD: { chords: CH_B, step: 0.5, lead: FINAL, melody: MOTIF_B, fx: { crash: true, swell: 2 } },
    outro: { chords: 'Em Em F Em', step: 0.5, lead: PLUCK, fx: { dive: 2 },
      melody: 'E4 = = = . . . . | . . ~1> ~ ~ ~ . . | E4 = = = = = = = | = = = = . . . . | ' },
  },
  form: ['intro', 'groove', 'motifA', 'motifA2', 'motifB', 'deep', 'build', 'peakA', 'peakB', 'deep2', 'breakA', 'breakB', 'build2', 'peakC', 'peakD', 'outro'],
};
