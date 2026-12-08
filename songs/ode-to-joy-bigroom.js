// Ode to Joy (Big Room): a classic, as big-room / electro house. Beethoven's tune exactly as he wrote it (the
// Ninth Symphony's finale, 1824, public domain), D major, 128 BPM. A piano plays it first over pads; a long
// snare-roll build with a riser; then the drop: a huge kick, a bouncing octave bass, the tune on a fat square-saw
// lead with crashes and claps. A breakdown, another build, and the last drop a step up.
// Format: see DESIGN.md "Song files".

const PIANO = { inst: 'piano', opts: { gain: 0.85, r: 0.3 }, with: [{ inst: 'pad', gain: 0.25, opts: { cutoff: 2200, a: 0.05, r: 0.6 } }] };
const BIG = { inst: 'lead', opts: { cutoff: 3600, vibrato: 4, voices: [['square', -10], ['sawtooth', 10], ['square', 0]] },
  with: [{ inst: 'supersaw', gain: 0.35, opts: { cutoff: 3600, detune: 18 } }, { inst: 'pluck', octave: -1, gain: 0.35, opts: { cutoff: 1800, decay: 0.2 } }, { inst: 'bell', octave: 1, gain: 0.22, opts: { decay: 1.2, index: 1, ratio: 2 } }] };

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
  duck: 0.55,
  delay: { beats: 0.75, feedback: 0.4 },
  lead: { ...BIG, bus: { reverb: 0.4, delay: 0.25 } },

  layers: [
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 62, legato: 1.05,
      opts: { cutoff: 1800, a: 0.5, r: 1.4, detune: 12 }, bus: { gain: 0.6, reverb: 0.6 } },
    { name: 'piano', core: true, only: ['intro', 'theme', 'breakdown', 'outro'], part: 'chords', inst: 'piano', center: 60,
      pattern: 'x.......x.......', legato: 0.95, opts: { gain: 0.5 }, bus: { gain: 0.75, reverb: 0.45 } },
    { name: 'kick', enter: 0.15, skip: ['intro', 'breakdown'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, theme: { kick: 'x.......x.......' } },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 140, end: 40, decay: 0.45, click: 0.35 } } }, bus: { gain: 1, reverb: 0.06 } },
    // the bounce: an octave bass on the off-beats
    { name: 'bass', enter: 0.25, only: ['drop'], part: 'line', inst: 'bass', octave: 1,
      pattern: '. . 1 8 . . 1 8 . . 1 8 . . 1 8', opts: { cutoff: 1100, q: 6, blip: 4, wave: 'square', sustain: 0.5 }, legato: 0.6,
      bus: { gain: 0.85, reverb: 0.05 } },
    { name: 'sub', enter: 0.15, skip: ['intro', 'breakdown', 'build'], part: 'line', inst: 'bass808', octave: 1, step: 1, pattern: '1 1 1 1',
      opts: { glide: 1.1, decay: 0.5, drive: 0.5 }, bus: { gain: 0.5, reverb: 0 } },
    { name: 'drums', enter: 0.32, skip: ['intro', 'breakdown'], part: 'drums',
      pattern: { default: { clap: '....x.......x...', open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.' },
                 theme: { closed: '..x...x...x...x.' }, build: { snare: 'x...x...x...x...', closed: 'x.x.x.x.x.x.x.x.' } },
      fill: { snare: 'x.x.x.x.xxxxXXXX', open: '..o...o.........' },
      kit: { clap: { inst: 'clap', gain: 0.8 }, open: { inst: 'hat', gain: 0.7 }, closed: { inst: 'hat', gain: 0.35 },
             snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.12, freq: 2000 } } },
      bus: { gain: 0.9, reverb: 0.3 } },
    { name: 'perc', enter: 0.45, only: ['drop'], part: 'drums', pattern: { tom: '......x.......x.', rim: '...x.....x...x..' },
      kit: { tom: { inst: 'tom', gain: 0.5, opts: { pitch: 110, decay: 0.3 } }, rim: { inst: 'rim', gain: 0.35 } },
      bus: { gain: 0.75, reverb: 0.35, delay: 0.2, pan: -0.25 } },
    { name: 'chords', enter: 0.55, only: ['drop'], part: 'chords', inst: 'supersaw', center: 66, pattern: 'x..x..x...x..x..', legato: 0.5,
      opts: { cutoff: 3000, a: 0.005, r: 0.1 }, bus: { gain: 0.38, reverb: 0.45, pan: 0.2 } },
    { name: 'brass', enter: 0.7, only: ['drop', 'build'], part: 'chords', inst: 'brass', center: 62, pattern: 'x.......x.......', legato: 0.9,
      opts: { cutoff: 3200, a: 0.03, r: 0.25 }, bus: { gain: 0.45, reverb: 0.5, pan: -0.2 } },
    { name: 'choir', enter: 0.8, only: ['breakdown', 'drop'], part: 'chords', inst: 'choir', center: 69, legato: 1.05,
      opts: { vowel: 'ah', a: 0.4, r: 1 }, bus: { gain: 0.5, reverb: 0.8 } },
    { name: 'sparkle', enter: 0.86, part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '8 . . 12 . . 10 .',
      opts: { decay: 1.2, index: 1.2, ratio: 2 }, bus: { gain: 0.35, reverb: 0.7, delay: 0.5 } },
  ],

  // step: 0.5 (eighths): each of Beethoven's quarter notes is a beat
  sections: {
    intro: {
      chords: 'D A D A', lead: PIANO,
      melody: 'D5 - - - - - . . | ~> ~ ~ ~ . . . . | F#5 - - - - - . . | ~< ~ ~ ~ . . . .',
    },
    theme: {   // the tune on the piano: twice, the middle, home again
      chords: 'D A D A D A D D A D A A D A D D', lead: PIANO,
      melody: `F#5 - F#5 - G5 - A5 - | A5 - G5 - F#5 - E5 - | D5 - D5 - E5 - F#5 - | F#5 - - E5 E5 - - - |
               F#5 - F#5 - G5 - A5 - | A5 - G5 - F#5 - E5 - | D5 - D5 - E5 - F#5 - | E5 - - D5 D5 - - - |
               E5 - E5 - F#5 - D5 - | E5 - F#5 G5 F#5 - D5 - | E5 - F#5 G5 F#5 - E5 - | D5 - E5 - A4 - - - |
               F#5 - F#5 - G5 - A5 - | A5 - G5 - F#5 - E5 - | D5 - D5 - E5 - F#5 - | E5 - - D5 D5 - - -`,
    },
    build: {
      chords: 'G % A % G % A %', lead: PIANO, fx: { riser: 8 },
      melody: `D5 - - - G5 - - - | B5 - - - G5 - - - | C#5 - - - E5 - - - | A5 - - - - - . . |
               D5 . D5 . G5 . G5 . | B5 . B5 . G5 . G5 . | C#5 . C#5 . E5 . E5 . | A5 . A5 . A5 - . .`,
    },
    drop: { extends: 'theme', lead: BIG, fx: { crash: true, impact: true } },
    breakdown: {
      chords: 'G % D % G % A %', lead: PIANO, fx: { down: true },
      melody: `B5 - - - - - - - | . . . . . . . . | ~> ~ ~ ~ ~ ~ . . | A5 - - - - - - - |
               G5 - - - - - - - | . . . . . . . . | ~< ~ ~ ~ ~ ~ . . | E5 - - - - - . .`,
    },
    final: { extends: 'drop', transpose: 2 },
    outro: {
      chords: 'G A D D', lead: PIANO, transpose: 2,
      melody: 'F#5 - - - E5 - - - | D5 - - - - - - - | . . . . . . . . | ~> ~ ~ ~ . . . .',
    },
  },
  form: ['intro', 'theme', 'build', 'drop', 'breakdown', 'build', 'final', 'outro'],
};
