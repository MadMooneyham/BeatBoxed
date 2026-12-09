// Ode to Joy (Big Room): a classic, as big room. Beethoven's tune exactly as he wrote it (the
// Ninth Symphony's finale, 1824, public domain), D major, 128 BPM. Each statement of the tune is dressed anew:
//   a grand piano over saws; the piano again with claps and a kick; a long snare-roll build, the filter opening and
//   a riser; the drop (the festival kick, a bouncing octave bass, the tune on a driven saw stack); a second drop with toms,
//   rimshots and brass; a stripped-back groove where a brass section calls and the player answers; a breakdown;
//   another build; the last drops a step up, the tune on festival horns, then with a supersaw counter-melody.
// Format: see DESIGN.md "Song files".

// the piano, grand, in a big hall
const PIANO = { inst: 'piano', opts: { gain: 0.85, r: 0.4 }, bus: { reverb: 0.55, delay: 0.2 }, sparkle: false,
  with: [{ inst: 'supersaw', gain: 0.18, opts: { cutoff: 1600, voices: 7, detune: 18, a: 0.05, r: 0.6 } }] };
// the drop lead: a driven stack of saws and squares, wide, a square an octave down for weight
const BIG = { inst: 'supersaw', opts: { cutoff: 4800, voices: 11, detune: 22, env: 2.5, snap: 0.12, drive: 1.6, sub: 0.3, r: 0.2 }, sparkle: false,
  with: [{ inst: 'electro', octave: -1, gain: 0.35, opts: { cutoff: 1800, env: 3, drive: 1.5, sub: 0 } }, { inst: 'supersaw', octave: 1, gain: 0.2, opts: { cutoff: 5000, voices: 7, detune: 18 } }] };
// the last drop: festival horns, a saw stack behind
const HORNS = { inst: 'brass', opts: { cutoff: 3600, a: 0.02, r: 0.2, vibrato: 6 }, sparkle: false,
  with: [{ inst: 'supersaw', gain: 0.4, opts: { cutoff: 4500, voices: 11, detune: 22, drive: 1 } }, { inst: 'brass', octave: -1, gain: 0.45, opts: { cutoff: 2200 } }] };
// the groove: a dry plucked saw
const KEYS = { inst: 'supersaw', opts: { cutoff: 2400, voices: 5, detune: 12, env: 7, snap: 0.05, a: 0.003, r: 0.12 }, sparkle: false,
  with: [{ inst: 'keys', gain: 0.4, opts: {} }] };

// Beethoven's tune, a phrase at a time (each of his quarter notes is a beat: two eighth steps)
const A1 = 'F#5 - F#5 - G5 - A5 - | A5 - G5 - F#5 - E5 - | D5 - D5 - E5 - F#5 - | F#5 - - E5 E5 - - - | ';
const A2 = 'F#5 - F#5 - G5 - A5 - | A5 - G5 - F#5 - E5 - | D5 - D5 - E5 - F#5 - | E5 - - D5 D5 - - - | ';
const B = 'E5 - E5 - F#5 - D5 - | E5 - F#5 G5 F#5 - D5 - | E5 - F#5 G5 F#5 - E5 - | D5 - E5 - A4 - - - | ';
// the drops play the phrase ends as held chords (the tune on top, a third or sixth under it)
const A1D = A1.replace('F#5 - - E5 E5 - - -', 'F#5 - - E5 C#5+E5 = = =');
const A2D = A2.replace('E5 - - D5 D5 - - -', 'E5 - - D5 D5+F#5 = = =');
const BD = B.replace('A4 - - -', 'A4+C#5 = = =');
const REST2 = '. . . . . . . . | . . . . . . . . | ';
const REST2R = '. . . . . . . . . . . . . . . .';     // (riffs take no bar marks)

export default {
  format: 1,
  id: 'ode-to-joy-bigroom',
  title: 'Ode to Joy (Big Room)',
  after: 'Ludwig van Beethoven, Symphony No. 9 (1824)',
  genre: 'Big room',
  vibe: 'Beethoven at the main stage, the drop bouncing',
  bpm: 128,
  key: 'D major',
  theme: { scene: 'skyline', hues: [200, 320], corona: 190 },
  duck: 0.65,
  mix: { room: 'hall', size: 3.4, wet: 0.85, glue: -14, ratio: 3, pingpong: true, level: 0.44 },
  delay: { beats: 0.75, feedback: 0.4 },
  lead: { ...BIG, bus: { gain: 0.85, reverb: 0.4, delay: 0.25 } },

  layers: [
    { name: 'pad', core: true, part: 'chords', inst: 'supersaw', center: 62, legato: 1.02,
      opts: { cutoff: 1600, voices: 9, detune: 22, a: 0.4, r: 1.2 },
      bus: { gain: 0.4, reverb: 0.6, lpMove: { intro: [400, 2200], verse2: [600, 3000], build: [500, 12000], breakdown: [500, 2500], build2: [500, 12000] } } },
    { name: 'piano', core: true, only: ['intro', 'verse', 'verse2', 'breakdown', 'outro'], part: 'chords', inst: 'piano', center: 60,
      pattern: { default: 'x.......x.......', verse2: 'x..x..x.x..x..x.' }, legato: 0.95, opts: { gain: 0.5 }, bus: { gain: 0.65, reverb: 0.5 } },
    { name: 'kick', enter: 0.15, skip: ['intro', 'verse', 'breakdown'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, verse2: { kick: 'x.......x.......' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 160, end: 42, decay: 0.55, click: 0.5, drive: 1.6 } } }, bus: { gain: 1, reverb: 0.08 } },
    // the bounce: an octave bass on the off-beats (rolling sixteenths in the second drop)
    { name: 'bass', enter: 0.25, only: ['drop', 'drop2'], part: 'line', inst: 'bass', octave: 1,
      pattern: { default: '. . 1 8 . . 1 8 . . 1 8 . . 1 8', drop2: '. 1 8 1 . 1 8 1 . 1 8 1 . 1 8 8' },
      opts: { cutoff: 900, q: 7, blip: 5, wave: 'square', sustain: 0.5, drive: 1 }, legato: 0.6, bus: { gain: 0.75, reverb: 0.05 } },
    { name: 'sub', enter: 0.15, skip: ['intro', 'verse', 'breakdown', 'build'], part: 'line', inst: 'bass808', octave: 1, step: 1,
      pattern: { default: '1 1 1 1', verse2: '1 - - -', groove: '1 - - 1' },
      opts: { glide: 1.1, decay: 0.5, drive: 0.5 }, bus: { gain: 0.5, reverb: 0 } },
    { name: 'drums', enter: 0.32, skip: ['intro', 'verse', 'breakdown'], part: 'drums',
      pattern: { default: { clap: '....x.......x...', open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.' },
                 verse2: { clap: '....x.......x...', closed: '..x...x...x...x.' },
                 build: { snare: 'x...x...x...x...', closed: 'x.x.x.x.x.x.x.x.' },
                 groove: { clap: '....x.......x...', closed: 'xx.xxx.xxx.xxx.x', shaker: '..x...x...x...x.' } },
      fill: { default: { snare: 'x.x.x.x.xxxxXXXX', open: '..o...o.........' }, build: { snare: 'xxxxxxxxXXXXXXXX' } },
      kit: { clap: { inst: 'clap', gain: 0.8 }, open: { inst: 'hat', gain: 0.7 }, closed: { inst: 'hat', gain: 0.35 },
             shaker: { inst: 'shaker', gain: 0.45 }, snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.12, freq: 2000 } } },
      bus: { gain: 0.9, reverb: 0.3 } },
    { name: 'perc', enter: 0.45, only: ['drop2', 'groove'], part: 'drums',
      pattern: { default: { tom: '......x.......x.', rim: '...x.....x...x..' }, groove: { rim: '...x..x....x..x.', conga: '..x...x.x...x...' } },
      kit: { tom: { inst: 'tom', gain: 0.5, opts: { pitch: 110, decay: 0.3 } }, rim: { inst: 'rim', gain: 0.35 },
             conga: { inst: 'conga', gain: 0.4, opts: { pitch: 220 } } },
      bus: { gain: 0.75, reverb: 0.35, delay: 0.2, pan: -0.25 } },
    { name: 'chords', enter: 0.55, only: ['drop', 'drop2', 'groove'], part: 'chords', inst: 'supersaw', center: 66, legato: 0.5,
      pattern: { default: 'x..x..x...x..x..', drop2: 'x.x..x.x..x.x.x.', groove: '..x...x...x...x.' },
      opts: { cutoff: 3400, voices: 9, detune: 20, env: 4, snap: 0.07, a: 0.005, r: 0.1 }, bus: { gain: 0.34, reverb: 0.45, pan: 0.2 } },
    { name: 'brass', enter: 0.7, only: ['drop2', 'build'], part: 'chords', inst: 'brass', center: 62, pattern: 'x.......x.......', legato: 0.9,
      opts: { cutoff: 3200, a: 0.03, r: 0.25 }, bus: { gain: 0.42, reverb: 0.5, pan: -0.2 } },
    { name: 'choir', enter: 0.8, only: ['breakdown', 'drop2'], part: 'chords', inst: 'choir', center: 69, legato: 1.05,
      opts: { vowel: 'ah', a: 0.4, r: 1 }, bus: { gain: 0.5, reverb: 0.8 } },
    // the groove: a brass section calls with each phrase's first two bars, and the player answers with the rest
    { name: 'call', core: true, only: ['groove'], part: 'riff', inst: 'brass', step: 0.5, legato: 0.9, opts: { cutoff: 3000, a: 0.02, r: 0.2 },
      pattern: `F#5 - F#5 - G5 - A5 - A5 - G5 - F#5 - E5 - ${REST2R} F#5 - F#5 - G5 - A5 - A5 - G5 - F#5 - E5 - ${REST2R}`,
      bus: { gain: 0.8, reverb: 0.45, pan: -0.15 } },
    { name: 'calllow', enter: 0.3, only: ['groove'], part: 'riff', inst: 'brass', step: 0.5, legato: 0.9, opts: { cutoff: 2000, a: 0.02, r: 0.2 },
      pattern: `D5 - D5 - E5 - F#5 - F#5 - E5 - D5 - C#5 - ${REST2R} D5 - D5 - E5 - F#5 - F#5 - E5 - D5 - C#5 - ${REST2R}`,
      bus: { gain: 0.5, reverb: 0.45, pan: 0.15 } },
    // the last drop: a supersaw counter-melody over the tune (BeatBoxed's own, in long notes)
    { name: 'counter', enter: 0.55, only: ['final2'], part: 'riff', inst: 'supersaw', step: 1, legato: 1,
      pattern: 'A5 - - - C#6 - B5 - A5 - F#5 - E5 - - - A5 - B5 - C#6 - E6 - D6 - C#6 - D6 - - -',
      opts: { cutoff: 3600, voices: 9, detune: 20, a: 0.05, r: 0.4 }, bus: { gain: 0.3, reverb: 0.6, delay: 0.3, pan: 0.2 } },
    { name: 'sparkle', enter: 0.86, skip: ['verse'], part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '8 . . 12 . . 10 .',
      opts: { decay: 1.2, index: 1.2, ratio: 2 }, bus: { gain: 0.35, reverb: 0.7, delay: 0.5 } },
  ],

  // step: 0.5 (eighths): each of Beethoven's quarter notes is a beat
  sections: {
    intro: {
      chords: 'D A D A', lead: PIANO,
      melody: 'D5 - - - - - . . | ~> ~ ~ ~ . . . . | F#5 - - - - - . . | ~< ~ ~ ~ . . . .',
    },
    verse: { chords: 'D A D A D A D D', lead: PIANO, melody: A1 + A2 },             // the piano over pads
    verse2: { chords: 'A D A A D A D D', lead: PIANO, melody: B + A2 },             // claps and a filtered kick
    build: {
      chords: 'G % A % G % A %', lead: PIANO, fx: { riser: 8, sweep: 8 },
      melody: `D5 - - - G5 - - - | B5 - - - G5 - - - | C#5 - - - E5 - - - | A5 - - - - - . . |
               D5 . D5 . G5 . G5 . | B5 . B5 . G5 . G5 . | C#5 . C#5 . E5 . E5 . | A5 . A5 . A5 - . .`,
    },
    drop: { chords: 'D A D A D A D D', lead: BIG, melody: A1D + A2D, fx: { crash: true, impact: true } },
    drop2: { chords: 'A D A A D A D D', lead: BIG, melody: BD + A2D, fx: { crash: true } },       // toms, rims, brass
    groove: {   // stripped back: the brass calls, the player answers
      chords: 'D A D A D A D D', lead: { ...KEYS, bus: { reverb: 0.35, delay: 0.35 } }, fx: { down: true },
      melody: REST2 + 'D5 - D5 - E5 - F#5 - | F#5 - - E5 E5 - - - | ' + REST2 + 'D5 - D5 - E5 - F#5 - | E5 - - D5 D5 - - - |',
    },
    breakdown: {
      chords: 'G % D % G % A %', lead: PIANO, fx: { down: true },
      melody: `B5 = = = = = = = | . . . . . . . . | ~> ~ ~ ~ ~ ~ . . | A5 = = = = = = = |
               G5 = = = = = = = | . . . . . . . . | ~< ~ ~ ~ ~ ~ . . | E5 = = = = = . .`,   // held notes
    },
    build2: { extends: 'build' },
    final: { extends: 'drop', transpose: 2, lead: HORNS },               // a step up, on festival horns
    final2: { extends: 'drop2', transpose: 2 },                          // the big lead back, a counter-melody over it
    outro: {
      chords: 'G A D D', lead: PIANO, transpose: 2,
      melody: 'F#5 - - - E5 - - - | D5 - - - - - - - | . . . . . . . . | ~> ~ ~ ~ . . . .',
    },
  },
  form: ['intro', 'verse', 'verse2', 'build', 'drop', 'drop2', 'groove', 'breakdown', 'build2', 'final', 'final2', 'outro'],
};
