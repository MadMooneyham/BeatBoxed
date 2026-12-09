// Greensleeves: a classic, as organic house. The tune exactly as William Ballet's lute book has it (Trinity
// College Dublin MS 408, c. 1590, public domain; read from Oscar Chilesotti's 1891 transcription of the
// tablature), A minor, 118 BPM, locked as the genre is. The arrangement is warm, wooden and breathing: a Juno pad,
// a Rhodes, hand drums and a shaker rolling in triplets against the four-on-the-floor:
//   the pad opening, the tune's first notes in long held notes; Ballet's first strain on a breathy flute over a
//   harp (hand drums), then with the kick and a rolling bass; his second strain on a marimba (claps, hats, a
//   triplet pluck on the ping-pong), into a riser; the drop on a big Monohull pluck stack (strings), toms the
//   second time; the second strain on a soft saw lead with a choir, sinking under water; a breakdown on the Rhodes,
//   the second strain at half speed; a build on his first three notes, faster and faster; the last time a step
//   up, everything at once; the outro on the Rhodes, his last bars at half speed.
// His 6/8 bar is one of our bars: each of his sixteenths is a step (step: 1/3), so the tune lilts in threes
// over the kick's fours, as afro and organic house do. The G#s and F#s are the black keys. Ballet's F in the
// first strain is an F natural; only the second strain's F#5 is sharp.
// Format: see DESIGN.md "Song files".

const T = 1 / 3;                                 // a step: one of his sixteenths

// ---- the lead stacks
// a breathy flute, a harp an octave down, a touch of Rhodes
const FLUTE = { inst: 'flute', opts: { r: 0.35 }, sparkle: false,
  with: [{ inst: 'harp', octave: -1, gain: 0.4 }, { inst: 'keys', gain: 0.2, opts: { r: 0.6 } }] };
// a marimba, a soft pluck under it, the flute an octave up
const MARIMBA = { inst: 'marimba', sparkle: false,
  with: [{ inst: 'pluck', gain: 0.3, opts: { cutoff: 2200, decay: 0.25 } }, { inst: 'flute', octave: 1, gain: 0.18, opts: { r: 0.3 } }] };
// the drop: Monohull's pluck, a marimba and a harp an octave up, the flute
const PLUCK = { inst: 'pluck', opts: { cutoff: 2600, q: 2, decay: 0.3 }, sparkle: false,
  with: [{ inst: 'marimba', gain: 0.4 }, { inst: 'harp', octave: 1, gain: 0.25 }, { inst: 'flute', gain: 0.25, opts: { r: 0.3 } }] };
// the second strain: a soft saw lead singing, a choir under it, the flute an octave up
const SING = { inst: 'lead', opts: { cutoff: 2000, a: 0.03, r: 0.35, vibrato: 12, voices: [['sawtooth', -6], ['triangle', 6]] }, sparkle: false,
  with: [{ inst: 'choir', gain: 0.35, opts: { vowel: 'oo', a: 0.08, r: 0.6 } }, { inst: 'flute', octave: 1, gain: 0.2, opts: { r: 0.3 } }] };
// the breakdown and the outro: the Rhodes in a big room, the choir
const RHODES = { inst: 'keys', opts: { r: 1 }, bus: { reverb: 0.6, delay: 0.35 }, sparkle: false,
  with: [{ inst: 'choir', gain: 0.35, opts: { vowel: 'oo', a: 0.2, r: 1 } }] };
// the last time: everything on the tune
const PLUCK_BIG = { ...PLUCK, with: [...PLUCK.with, { inst: 'strings', octave: 1, gain: 0.25, opts: { a: 0.04, r: 0.4 } }] };
const SING_BIG = { ...SING, with: [...SING.with, { inst: 'strings', gain: 0.3, opts: { a: 0.05, r: 0.5, vibrato: 4 } }, { inst: 'marimba', octave: 1, gain: 0.25 }] };

// ---- Ballet's tune, bar by bar (12 steps a bar: a quarter is 4, an eighth 2, a dotted eighth 3)
const B = [
  null,
  'C5 - - - D5 - E5 - - F5 E5 -',                    // 1
  'D5 - - - B4 - G4 - - A4 B4 -',                    // 2
  'C5 - - - A4 - A4 - *G#4 - A4 -',                  // 3
  'B4 - - - *G#4 - E4 = = = = =',                    // 4
  'C5 - - - D5 - E5 - - F5 E5 -',                    // 5
  'D5 - - - B4 - G4 - - A4 B4 -',                    // 6
  'C5 - - B4 A4 - *G#4 - - *F#4 *G#4 -',             // 7
  'A4 - - - A4 - A4 - - - . .',                      // 8 (the first time bar)
  'G5 - - - - - G5 - - - *F#5 E5',                   // 9
  'D5 - - - B4 - G4 - - A4 B4 -',                    // 10
  'C5 - - - A4 - A4 - *G#4 - A4 -',                  // 11
  'B4 - - - *G#4 - E4 = = = = =',                    // 12
  'G5 - - - - - G5 - - - *F#5 E5',                   // 13
  'D5 - - - B4 - G4 - - A4 B4 -',                    // 14
  'C5 - - - A4 - *G#4 - - *F#4 *G#4 -',              // 15
  'A4 = = = = = = = = = . .',                        // 16 (the second time bar)
];
const bars = (...n) => n.map((i) => B[i]).join(' | ') + ' | ';
const VA = bars(1, 2, 3, 4), VB = bars(5, 6, 7, 8), CA = bars(9, 10, 11, 12), CB = bars(13, 14, 15, 16);
const VA_CH = 'Am,C G Am E', VB_CH = 'Am,C G Am,E Am', CA_CH = 'G G Am E', CB_CH = 'G G Am,E Am';   // his lute's own harmony

const VERSE = ['verseA', 'verseB'], CHORUS = ['chorusA', 'chorusB'];
const DROPS = ['dropA', 'dropB', 'dropC', 'dropD'], FINAL = ['finalA', 'finalB', 'finalC', 'finalD'];
const BREAK = ['breakA', 'breakB'];

export default {
  format: 1,
  id: 'greensleeves',
  title: 'Greensleeves',
  after: "Anonymous, Greensleeves (William Ballet's lute book, c. 1590)",
  drums: 'tr909',
  genre: 'Organic house',
  vibe: 'A green field at dusk, hand drums by a fire',
  bpm: 118,
  key: 'A minor',
  theme: { scene: 'aurora', hues: [130, 45], corona: 95 },
  duck: 0.35,
  mix: { room: 'hall', size: 2.4, wet: 0.7, glue: -16, pingpong: true, level: 1.3 },
  delay: { beats: 0.75, feedback: 0.42 },
  lead: { ...PLUCK, bus: { gain: 1.4, reverb: 0.35, delay: 0.3 } },

  layers: [
    // ---- the bed: a Juno pad, a Rhodes rocking in threes
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 57, legato: 1.02,
      opts: { a: 0.6, r: 1.4 }, bus: { gain: 0.42, reverb: 0.55, lpMove: { intro: [400, 3000], breakA: [600, 2400], outro: [3000, 300] } } },
    { name: 'rhodes', core: true, skip: ['intro', ...BREAK], part: 'chords', inst: 'keys', center: 60, step: T,
      pattern: 'x . . . . . x . . x . .', legato: 0.9, opts: { r: 0.5 }, bus: { gain: 0.34, reverb: 0.35, chorus: 0.2, pan: -0.15 } },
    { name: 'birds', core: true, only: ['intro', ...BREAK, 'outro'], part: 'line', inst: 'bell', octave: 6, step: 0.5,
      pattern: '. . 12 . . . . . . . . . . 10 . .', bus: { gain: 0.12, reverb: 0.7, delay: 0.5, pan: 0.4 } },
    // ---- the hands: congas and bongos in threes, a shaker rolling, claves
    { name: 'hands', core: true, skip: ['intro', 'build', 'outro'], part: 'drums', step: T,
      pattern: { default: { lo: 'x . . . . x x . . . . .', hi: '. . . x . . . . x . x .', bongo: '. x . . x . . x . . . x' },
                 verseA: { lo: 'x . . . . . x . . . . .', hi: '. . . x . . . . . x . .' },
                 breakA: { lo: 'x . . . . . . . . . . .' }, breakB: { lo: 'x . . . . . x . . . . .', hi: '. . . . . . . . . x . .' } },
      kit: { lo: { inst: 'conga', gain: 0.5, opts: { pitch: 170 } }, hi: { inst: 'conga', gain: 0.42, opts: { pitch: 230 } },
             bongo: { inst: 'bongo', gain: 0.32, opts: { pitch: 420 } } },
      bus: { gain: 0.75, reverb: 0.25, autopan: 0.2 } },
    { name: 'shaker', enter: 0.2, skip: ['intro', 'verseA', ...BREAK, 'outro'], part: 'drums', step: T,
      pattern: { shake: 'X x x X x x X x x X x x' }, kit: { shake: { inst: 'shaker', gain: 0.38 } },
      bus: { gain: 0.5, reverb: 0.15, autopan: 0.45 } },
    { name: 'claves', enter: 0.45, only: [...CHORUS, ...DROPS, ...FINAL], part: 'drums', pattern: { c: 'x..x..x...x.x...' },
      kit: { c: { inst: 'claves', gain: 0.4 } }, bus: { gain: 0.45, reverb: 0.3, delay: 0.2, pan: 0.3 } },
    // ---- the four-on-the-floor: a round kick, claps and hats; a rolling bass
    { name: 'kick', enter: 0.15, skip: ['intro', 'verseA', ...BREAK, 'outro'], part: 'drums',
      pattern: { kick: 'x...x...x...x...' },
      kit: { kick: { inst: 'kick', gain: 0.22, opts: { start: 110, end: 42, decay: 0.5, click: 0.2 } } }, bus: { gain: 0.95, reverb: 0.04 } },
    { name: 'drums', enter: 0.3, skip: ['intro', ...VERSE, ...BREAK, 'outro'], part: 'drums',
      pattern: { default: { clap: '....x.......x...', hat: '..x...x...x...x.', tick: 'x.xxx.xxx.xxx.xx' },
                 chorusA: { hat: '..x...x...x...x.' },
                 build: { clap: 'x...x...x...x...', tick: 'xxxxxxxxxxxxxxxx' } },
      fill: { default: { clap: '....x.......x.xx', hat: '..x...x...x...x.', tom: '........x.x.x.xx' },
              build: { clap: 'x.x.x.x.xxxxXXXX' } },
      kit: { clap: { inst: 'clap', gain: 0.5 }, hat: { inst: 'hat', gain: 0.4, opts: { freq: 8000 } }, tick: { inst: 'hat', gain: 0.16, opts: { freq: 10000 } },
             tom: { inst: 'conga', gain: 0.5, opts: { slap: true } } },
      bus: { gain: 0.8, reverb: 0.2 } },
    { name: 'bass', enter: 0.15, skip: ['intro', 'verseA', ...BREAK, 'outro'], part: 'line', inst: 'bass', octave: 2,
      pattern: { default: '1 . . 1 . . 1 . . . 1 . 5 . 1 .', verseB: '1 . . . . . . . 1 . . . . . . .', chorusA:'1 . . . . . 1 . . . . . 1 . . .', build: '1 . 1 . 1 . 1 . 1 1 1 1 1 1 1 1' },
      opts: { wave: 'triangle', cutoff: 700, q: 2, blip: 2 }, legato: 0.8, bus: { gain: 0.7, reverb: 0.03 } },
    { name: 'toms', enter: 0.4, only: ['dropB', 'dropD', 'finalB', 'finalD'], part: 'drums', step: T,
      pattern: { hi: '. . . . . . . . x . x .', lo: '. . . . . x . . . . . x' },
      kit: { hi: { inst: 'tom', gain: 0.5, opts: { pitch: 170 } }, lo: { inst: 'tom', gain: 0.55, opts: { pitch: 100 } } },
      bus: { gain: 0.6, reverb: 0.3, autopan: 0.3 } },
    // ---- colour: a triplet pluck on the ping-pong, a marimba answering, strings, a choir
    { name: 'arp', enter: 0.35, only: [...CHORUS, ...DROPS, 'build', ...FINAL], part: 'line', inst: 'pluck', octave: 4, step: T,
      pattern: '1 5 8 10 8 5 1 5 8 12 10 8', opts: { cutoff: 1800, decay: 0.18 }, legato: 0.8,
      bus: { gain: 0.26, reverb: 0.3, delay: 0.45, pan: -0.25, lpMove: { chorusA: [600, 2500], build: [800, 6000] } } },
    { name: 'marimba', enter: 0.45, only: ['dropB', 'dropD', ...BREAK, ...FINAL], part: 'line', inst: 'marimba', octave: 5, step: T,
      pattern: '8 . . 5 . . 3 . . 5 . 1', legato: 0.8, bus: { gain: 0.3, reverb: 0.35, delay: 0.3, pan: 0.3 } },
    { name: 'strings', enter: 0.5, only: [...DROPS, 'breakB', ...FINAL], part: 'chords', inst: 'strings', center: 64, legato: 1.02,
      opts: { a: 0.5, r: 0.9, vibrato: 3 }, bus: { gain: 0.36, reverb: 0.5, lpMove: { breakB: [800, 5000] } } },
    { name: 'choir', enter: 0.55, only: ['dropC', 'dropD', ...BREAK, ...FINAL], part: 'chords', inst: 'choir', center: 67, legato: 1.05,
      opts: { vowel: 'ah', a: 0.5, r: 1.1 }, bus: { gain: 0.4, reverb: 0.7 } },
    { name: 'sub', enter: 0.25, only: [...DROPS, ...FINAL], part: 'line', inst: 'sub', octave: 1, pattern: '1 - - - - - - - 1 - - - - - - -',
      legato: 0.95, bus: { gain: 0.4, reverb: 0 } },
  ],

  sections: {
    // his first notes in long held notes, the pad opening; the pickup leads in
    intro: {
      chords: VA_CH, lead: FLUTE, step: T, fx: { swell: 2 },
      melody: 'C5 = = = = = = = . . . . | ~> ~ ~ ~ ~ ~ . . . . . . | B4 = = = = = *G#4 = = = = = | E4 = = = = = = = . . A4 - | ',
    },
    verseA: { chords: VA_CH, lead: FLUTE, step: T, melody: VA },                         // the flute, the hands
    verseB: { chords: VB_CH, lead: FLUTE, step: T, melody: VB, fx: { swell: 1 } },       // the kick and the bass
    chorusA: { chords: CA_CH, lead: MARIMBA, step: T, melody: CA },                      // a marimba, claps, the arp opening
    chorusB: { chords: CB_CH, lead: MARIMBA, step: T, melody: CB, fx: { riser: 2, sweep: 2, gap: 1 } },
    dropA: { chords: VA_CH, lead: PLUCK, step: T, melody: VA, fx: { crash: true, impact: true } },
    dropB: { chords: VB_CH, lead: PLUCK, step: T, melody: VB, fx: { stutter: 1 } },      // toms, a marimba answering
    dropC: { chords: CA_CH, lead: SING, step: T, melody: CA, fx: { crash: true } },      // the choir
    dropD: { chords: CB_CH, lead: SING, step: T, melody: CB, fx: { dive: 2 } },
    // the second strain at half speed on the Rhodes
    breakA: { chords: 'G G G G', lead: RHODES, step: 2 * T, melody: bars(9, 10), fx: { down: true } },
    breakB: { chords: 'Am Am E E', lead: RHODES, step: 2 * T, melody: bars(11, 12), fx: { swell: 2 } },
    // his first three notes, faster and faster
    build: {
      chords: 'Am,C Am,C Am,C E', lead: MARIMBA, step: T, fx: { riser: 4, gap: 1 },
      melody: 'C5 - - - D5 - E5 - - - - - | C5 - D5 - E5 - C5 - D5 - E5 - | C5 D5 E5 C5 D5 E5 C5 D5 E5 C5 D5 E5 | E5 - E5 - E5 - E5 E5 E5 E5 . . | ',
    },
    // the last time a step up, everything at once
    finalA: { chords: VA_CH, lead: PLUCK_BIG, step: T, melody: VA, transpose: 2, fx: { crash: true, impact: true } },
    finalB: { chords: VB_CH, lead: PLUCK_BIG, step: T, melody: VB, transpose: 2, fx: { swell: 1 } },
    finalC: { chords: CA_CH, lead: SING_BIG, step: T, melody: CA, transpose: 2, fx: { crash: true } },
    finalD: { chords: CB_CH, lead: SING_BIG, step: T, melody: CB, transpose: 2 },
    // his last bars at half speed, the pad closing
    outro: { chords: 'Am E Am Am', lead: RHODES, step: 2 * T, melody: bars(15, 16), transpose: 2 },
  },
  form: ['intro', 'verseA', 'verseB', 'chorusA', 'chorusB', 'dropA', 'dropB', 'dropC', 'dropD',
    'breakA', 'breakB', 'build', 'finalA', 'finalB', 'finalC', 'finalD', 'outro'],
};
