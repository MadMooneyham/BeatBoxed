// Ode to Joy: a classic, as jungle. Beethoven's tune (the Ninth Symphony's finale, 1824, public domain), turned
// to D minor over chopped breakbeats at 165 BPM: a deep sub that slides, a reese, organ stabs, dark strings, a
// choir. The tune rides at half the speed of the drums; the second time it's dressed with quick notes, then a
// breakdown, and the last time a half step up. Played on a piano, as jungle loves. C# (the leading note) is a black key.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'ode-to-joy',
  title: 'Ode to Joy',
  after: 'Ludwig van Beethoven, Symphony No. 9 (1824)',
  genre: 'Jungle',
  vibe: 'Beethoven down a dark alley, breakbeats rolling',
  bpm: 165,
  key: 'D minor',
  theme: { scene: 'tunnel', hues: [95, 45], corona: 75 },
  delay: { beats: 0.75, feedback: 0.4 },
  lead: { inst: 'piano', opts: { gain: 0.85, r: 0.25 }, bus: { reverb: 0.35, delay: 0.25 } },

  layers: [
    // core: dark strings and the sub
    { name: 'strings', core: true, part: 'chords', inst: 'strings', center: 60, legato: 1.05,
      opts: { a: 0.6, r: 1.4, cutoff: 1800, vibrato: 6 }, bus: { gain: 0.6, reverb: 0.65, chorus: 0.2 } },
    { name: 'sub', core: true, part: 'line', inst: 'bass808', octave: 1, step: 1, pattern: '1 - - 1 - - 5, -', legato: 1,
      opts: { glide: 1.25, decay: 1.6, drive: 0.6 }, bus: { gain: 0.75, reverb: 0 } },
    // the break: chopped, ghost notes on the snare, rolls into each new section
    { name: 'break', enter: 0.15, part: 'drums',
      pattern: {
        default: { kick: 'x.........x.....', snare: '....x..g.g..x..g', hat: 'x.x.xxx.x.x.x.xx' },
        theme2: { kick: 'x.x.......xx....', snare: '....x..g.g.gx.gx', hat: 'xgx.xxxgx.xgx.xx' },
        breakdown: { kick: 'x...............', snare: '........x.......', hat: 'x...x...x...x...' },
        build: { kick: 'x.........x.....', snare: 'x.x.x.x.x.x.x.x.', hat: 'x.x.x.x.x.x.x.x.' },
      },
      fill: { kick: 'x.........x.....', snare: '....x..gx.xxXxXX', hat: 'x.x.xxx.........' },
      kit: { kick: { inst: 'kick', gain: 0.9, opts: { start: 150, end: 50, decay: 0.22, click: 0.35 } },
             snare: { inst: 'snare', gain: 0.85, opts: { decay: 0.16, freq: 2100 } }, hat: { inst: 'hat', gain: 0.45 } },
      bus: { gain: 0.95, reverb: 0.2 } },
    { name: 'reese', enter: 0.32, skip: ['breakdown'], part: 'line', inst: 'reese', octave: 1, step: 0.5,
      pattern: '1 - - - - - - - 1 - - - 1 - 8 -', legato: 1, opts: { cutoff: 600, detune: 18, rate: 0.6 },
      bus: { gain: 0.6, reverb: 0.05 } },
    { name: 'stabs', enter: 0.5, part: 'chords', inst: 'organ', center: 64, pattern: '......x.........', legato: 0.25,
      opts: { bars: [0, 8, 8, 6, 4, 0], rotor: 'fast' }, bus: { gain: 0.45, reverb: 0.5, delay: 0.45, pan: -0.25 } },
    { name: 'ride', enter: 0.6, skip: ['intro', 'breakdown'], part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.', shaker: '..x...x...x...x.' },
      kit: { ride: { inst: 'ride', gain: 0.35 }, shaker: { inst: 'shaker', gain: 0.45 } }, bus: { gain: 0.7, reverb: 0.3, pan: 0.25 } },
    { name: 'pads', enter: 0.7, part: 'chords', inst: 'pad', center: 72, legato: 1.05,
      opts: { cutoff: 2600, a: 0.8, r: 1.6, detune: 12 }, bus: { gain: 0.45, reverb: 0.7, pan: 0.2 } },
    { name: 'violins', enter: 0.75, only: ['theme2', 'breakdown'], part: 'line', inst: 'strings', octave: 5, step: 1,
      pattern: '8 - - - 10 - - - 12 - - - 10 - 9 -', legato: 1, opts: { a: 0.3, r: 0.8, cutoff: 5000, vibrato: 9 },
      bus: { gain: 0.4, reverb: 0.65, pan: -0.3 } },
    { name: 'choir', enter: 0.86, part: 'chords', inst: 'choir', center: 67, legato: 1.05,
      opts: { vowel: 'ah', a: 0.5, r: 1.2 }, bus: { gain: 0.5, reverb: 0.8 } },
  ],

  // step: 0.5 (eighths): the tune's quarter notes are quarter notes; the drums run twice as fast around them
  sections: {
    intro: {
      chords: 'Dm % A % Dm % A %', mute: ['break', 'reese'],
      melody: `D5 - - - . . . . ~> ~ ~ ~ . . . . | A4 - - - . . . . ~< ~ ~ ~ . . . . |
               D5 - - - . . . . ~> ~ ~ ~ . . . . | *C#5 - - - . . . . ~< ~ ~ ~ . . . .`,
    },
    theme: {   // the tune, in minor: twice, the middle, home again
      chords: 'Dm % A % Dm % Dm % Bb % A % Dm % Dm %', fx: { crash: true },
      melody: `F5 - F5 - G5 - A5 - A5 - G5 - F5 - E5 - | D5 - D5 - E5 - F5 - F5 - - E5 E5 - - - |
               F5 - F5 - G5 - A5 - A5 - G5 - F5 - E5 - | D5 - D5 - E5 - F5 - E5 - - D5 D5 - - - |
               E5 - E5 - F5 - D5 - E5 - F5 G5 F5 - D5 - | E5 - F5 G5 F5 - E5 - D5 - E5 - A4 - - - |
               F5 - F5 - G5 - A5 - A5 - G5 - F5 - E5 - | D5 - D5 - E5 - F5 - E5 - - D5 D5 - - -`,
    },
    theme2: {  // dressed up: quick notes between the tune's own
      extends: 'theme',
      melody: `F5 - F5 G5 A5 - A5 - A5 Bb5 A5 G5 F5 - E5 - | D5 - D5 E5 F5 - F5 - F5 - - E5 E5 - *C#5 - |
               F5 - F5 G5 A5 - A5 - A5 Bb5 A5 G5 F5 - E5 - | D5 - D5 E5 F5 - F5 G5 E5 - - D5 D5 - - - |
               E5 - E5 F5 F5 - D5 - E5 - F5 G5 F5 - D5 - | E5 - F5 G5 F5 - E5 - D5 - E5 F5 A4 - *C#5 - |
               F5 - F5 G5 A5 - A5 - A5 Bb5 A5 G5 F5 - E5 - | D5 - D5 E5 F5 - F5 G5 E5 - - D5 D5 - - -`,
    },
    build: {
      chords: 'Gm % Gm % A % A %', fx: { riser: 4 },
      melody: `A4 - A4 - A4 - A4 - Bb4 - Bb4 - Bb4 - Bb4 - | C5 - C5 - C5 - C5 - D5 - D5 - D5 - D5 - |
               E5 - E5 - E5 - E5 - F5 - F5 - F5 - F5 - | G5 - G5 - A5 - A5 - Bb5 - Bb5 - A5 - - -`,
    },
    breakdown: {
      chords: 'Bb % Bb % A % A %', mute: ['stabs'], fx: { down: true },
      melody: `D5 - - - - - - - . . . . . . . . | ~> ~ ~ ~ ~ ~ ~ ~ . . . . . . . . |
               A4 - - - - - - - . . . . . . . . | ~< ~ ~ ~ ~ ~ ~ ~ . . . . . . . .`,
    },
    final: { extends: 'theme2', transpose: 1, fx: { crash: true, impact: true } },   // a half step up
    outro: {
      chords: 'Dm % A % Dm % Dm %', transpose: 1, mute: ['reese'],
      melody: `A5 - - - G5 - - - F5 - - - E5 - - - | D5 - - - - - - - . . . . . . . . |
               *C#5 - - - - - - - . . . . . . . . | D5 - - - . . ~> ~ ~ ~ . . . . . .`,
    },
  },
  form: ['intro', 'theme', 'build', 'theme2', 'breakdown', 'build', 'final', 'outro'],
};
