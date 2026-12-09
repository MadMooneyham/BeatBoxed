// Ode to Joy: a classic, as happy hardcore. Beethoven's tune exactly as he wrote it (the Ninth Symphony's
// finale, 1824, public domain), D major, 175 BPM. It grows the way Beethoven's own finale does, one statement of
// the tune at a time, each dressed differently:
//   a lone rave piano; the piano again with a half-time beat creeping in; a snare-roll build; the first drop (the
//   hardcore kick, an offbeat bass, saw stabs, the tune on an eleven-voice saw); a second drop that skips harder,
//   with voices; a half-time break where the player and a choir trade the tune two bars each; a piano breakdown;
//   a build that pushes the tempo; the last two drops a step up, with a hoover and a saw counter-melody.
// Format: see DESIGN.md "Song files".

// the rave piano: bright, hammered, driven, in a big room
const PIANO = { inst: 'piano', opts: { gain: 0.4, r: 0.3 }, bus: { gain: 0.5, drive: 0.3, hp: 180, reverb: 0.4, delay: 0.2 }, sparkle: false,
  with: [{ inst: 'piano', octave: 1, gain: 0.25, opts: { gain: 0.8, r: 0.2 } }] };
// the anthem lead: eleven saws with an octave on top, a hoover growling under
const SAW = { inst: 'supersaw', opts: { cutoff: 6000, voices: 11, detune: 28, env: 1.5, drive: 1, r: 0.25 }, sparkle: false,
  with: [{ inst: 'supersaw', octave: 1, gain: 0.3, opts: { cutoff: 5000, voices: 7, detune: 20 } }, { inst: 'hoover', octave: -1, gain: 0.3, opts: { swoop: 0.6, cutoff: 3000 } }] };
// the break: a plucked saw with an echo
const PLUCK = { inst: 'supersaw', opts: { cutoff: 3000, voices: 7, detune: 16, env: 7, snap: 0.05, a: 0.003, r: 0.15 }, sparkle: false,
  with: [{ inst: 'piano', gain: 0.35, opts: { gain: 0.8 } }] };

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
  id: 'ode-to-joy',
  title: 'Ode to Joy',
  after: 'Ludwig van Beethoven, Symphony No. 9 (1824)',
  genre: 'Happy hardcore',
  vibe: 'Beethoven, hands in the air, bouncing',
  bpm: 175,
  key: 'D major',
  theme: { scene: 'eclipse', hues: [320, 55], corona: 50 },
  duck: 0.55,
  mix: { room: 'hall', size: 2.6, wet: 0.75, glue: -14, ratio: 3, pingpong: true, level: 1.35 },
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { ...SAW, bus: { gain: 1, reverb: 0.35, delay: 0.25 } },

  layers: [
    // core: the piano's chords (not in the drops: the supersaws have them) and a soft pad
    { name: 'piano', core: true, only: ['intro', 'verse', 'verse2', 'build', 'echo', 'breakdown', 'outro'], part: 'chords', inst: 'piano',
      center: 62, pattern: { default: 'x..x..x...x..x..', verse: 'x.......x.......', echo: 'x..x..x...x..x..' }, legato: 0.6,
      opts: { gain: 0.5 }, bus: { gain: 0.28, hp: 200, reverb: 0.4 } },
    { name: 'pad', core: true, part: 'chords', inst: 'supersaw', center: 66, legato: 1.02,
      opts: { cutoff: 1800, voices: 9, detune: 22, a: 0.3, r: 1 }, bus: { gain: 0.3, reverb: 0.6, lpMove: { intro: [400, 1200], verse: [900, 1400], verse2: [1200, 2200], build: [1500, 9000], breakdown: [600, 3500], outro: [2000, 500] } } },
    // the beat: half time under the second verse and the break, four to the floor in the drops
    { name: 'kick', enter: 0.15, skip: ['intro', 'verse', 'breakdown'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...' }, verse2: { kick: 'x.......x.......' }, echo: { kick: 'x.........x.....' } },
      kit: { kick: { inst: 'hardkick', gain: 0.9, opts: { note: 58, decay: 0.22, drive: 1.8 } } }, bus: { gain: 0.95, reverb: 0.05 } },
    { name: 'bass', enter: 0.25, only: ['drop', 'drop2', 'echo'], part: 'line', inst: 'bass', octave: 2,
      pattern: { default: '. . 1 . . . 1 . . . 1 . . . 8 .', drop2: '. . 1 8 . . 1 8 . . 1 8 . . 1 8', echo: '1 - - - - - . . . . 5 - - - . .' },
      opts: { cutoff: 700, q: 7, blip: 5, sustain: 0.5, drive: 1 }, legato: 0.6, bus: { gain: 0.8, reverb: 0.05 } },
    // the last drops: a hoover under the bass
    { name: 'hoover', enter: 0.4, only: ['drop2', 'final', 'final2'], part: 'line', inst: 'hoover', octave: 2, step: 0.5,
      pattern: '1 - - - - - 1 - 1 - - - 8 - 5 -', opts: { swoop: 0.8, cutoff: 2400 }, legato: 0.9,
      bus: { gain: 0.32, reverb: 0.15, pan: -0.1 } },
    { name: 'hats', enter: 0.32, skip: ['intro', 'verse', 'breakdown'], part: 'drums',
      pattern: { default: { open: '..o...o...o...o.', clap: '....x.......x...', shaker: 'x.x.x.x.x.x.x.x.' },
                 verse2: { shaker: '..x...x...x...x.', tick: '....x.......x...' },
                 build: { snare: 'x...x...x...x...', shaker: 'x.x.x.x.x.x.x.x.' },
                 drop2: { open: '..o...o...o...o.', clap: '....x.......x..x', shaker: 'xxx.xxx.xxx.xxx.', ride: 'x...x...x...x...' },
                 echo: { snare: '........x.......', shaker: 'x.x.x.x.x.x.x.x.', open: '..o.......o.....' } },
      fill: { snare: 'x.x.x.x.xxxxXXXX', open: '..o...o.........' },
      kit: { open: { inst: 'hat', gain: 0.7 }, clap: { inst: 'clap', gain: 0.7 }, shaker: { inst: 'shaker', gain: 0.5 },
             tick: { inst: 'rim', gain: 0.35 }, ride: { inst: 'ride', gain: 0.3 },
             snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.12, freq: 2100 } } },
      bus: { gain: 0.9, reverb: 0.25 } },
    { name: 'stabs', enter: 0.5, only: ['drop', 'drop2'], part: 'chords', inst: 'supersaw', center: 69, legato: 0.35,
      pattern: { default: '..x...x...x...x.', drop2: 'x..x..x...x..x..' },
      opts: { cutoff: 3800, voices: 9, detune: 20, env: 4, snap: 0.07, a: 0.004, r: 0.08 }, bus: { gain: 0.36, reverb: 0.4, pan: 0.2 } },
    { name: 'arp', enter: 0.6, skip: ['intro', 'verse', 'breakdown'], part: 'line', inst: 'supersaw', octave: 5,
      pattern: { default: '1 5 8 5 10 8 5 8 1 5 8 12 10 8 5 3', verse2: '1 . 5 . 8 . 5 . 1 . 5 . 8 . 12 .' },
      opts: { cutoff: 2200, voices: 3, detune: 8, env: 6, snap: 0.04, r: 0.08 },
      bus: { gain: 0.28, reverb: 0.35, delay: 0.45, pan: -0.3 } },
    { name: 'choir', enter: 0.7, only: ['breakdown', 'drop2'], part: 'chords', inst: 'choir', center: 67, legato: 1.05,
      opts: { vowel: 'ah', a: 0.4, r: 1 }, bus: { gain: 0.5, reverb: 0.75 } },
    { name: 'strings', enter: 0.8, only: ['drop2', 'breakdown'], part: 'chords', inst: 'supersaw', center: 74, legato: 1.02,
      opts: { cutoff: 4000, voices: 7, detune: 18, a: 0.3, r: 1 }, bus: { gain: 0.3, reverb: 0.65, chorus: 0.2 } },
    // the break: a choir (and a bell, an octave up) answers each two bars the player plays with the next two
    { name: 'answer', core: true, only: ['echo'], part: 'riff', inst: 'choir', step: 0.5, legato: 0.95, opts: { vowel: 'ah', a: 0.08, r: 0.4 },
      pattern: `${REST2R} D5 - D5 - E5 - F#5 - F#5 - - E5 E5 - - - ${REST2R} D5 - D5 - E5 - F#5 - E5 - - D5 D5 - - -`,
      bus: { gain: 0.75, reverb: 0.6, delay: 0.2 } },
    { name: 'answerbell', enter: 0.3, only: ['echo'], part: 'riff', inst: 'bell', step: 0.5, opts: { decay: 0.9, index: 1.2, ratio: 2 },
      pattern: `${REST2R} D6 - D6 - E6 - F#6 - F#6 - - E6 E6 - - - ${REST2R} D6 - D6 - E6 - F#6 - E6 - - D6 D6 - - -`,
      bus: { gain: 0.35, reverb: 0.6, delay: 0.4, pan: 0.3 } },
    // the last drop: a saw sings a counter-melody over the tune (BeatBoxed's own, in long notes)
    { name: 'counter', enter: 0.55, only: ['final'], part: 'riff', inst: 'supersaw', step: 1, legato: 1,
      pattern: 'D6 - - - C#6 - E6 - D6 - A5 - C#6 - - - D6 - F#6 - E6 - C#6 - B5 - A5 - A5 - - -',
      opts: { cutoff: 4500, voices: 7, detune: 18, a: 0.05, r: 0.5 }, bus: { gain: 0.3, reverb: 0.6, delay: 0.3, pan: 0.15 } },
    { name: 'sparkle', enter: 0.86, skip: ['verse'], part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '8 . 12 . 10 . 12 .',
      opts: { decay: 1.2, index: 1.2, ratio: 2 }, bus: { gain: 0.35, reverb: 0.7, delay: 0.5 } },
  ],

  // step: 0.5 (eighths): each of Beethoven's quarter notes is a beat
  sections: {
    intro: {
      chords: 'D A D A', lead: PIANO,
      melody: 'D5 - - - - - . . | ~> ~ ~ ~ . . . . | F#5 - - - - - . . | ~< ~ ~ ~ . . . .',
    },
    verse: { chords: 'D A D A D A D D', lead: PIANO, melody: A1 + A2 },            // a lone piano
    verse2: { chords: 'A D A A D A D D', lead: PIANO, melody: B + A2 },            // the beat creeps in
    build: {
      chords: 'G % A %', lead: PIANO, fx: { riser: 4 },
      melody: 'D5 . D5 . G5 . G5 . | B5 . B5 . G5 . G5 . | C#5 . C#5 . E5 . E5 . | A5 . A5 . A5 - . .',
    },
    drop: { chords: 'D A D A D A D D', lead: SAW, melody: A1D + A2D, fx: { crash: true, impact: true } },   // bouncing
    drop2: { chords: 'A D A A D A D D', lead: SAW, melody: BD + A2D, fx: { crash: true } },           // skipping harder
    echo: {   // half time: the player plays two bars, the choir sings the next two
      chords: 'D A D A D A D D', lead: { ...PLUCK, bus: { reverb: 0.4, delay: 0.45 } },
      melody: 'F#5 - F#5 - G5 - A5 - | A5 - G5 - F#5 - E5 - | ' + REST2 + 'F#5 - F#5 - G5 - A5 - | A5 - G5 - F#5 - E5 - | ' + REST2,
    },
    breakdown: {
      chords: 'G % D % G % A %', lead: PIANO, fx: { down: true },
      melody: `B5 = = = = = = = | . . . . . . . . | ~> ~ ~ ~ ~ ~ . . | A5 = = = = = = = |
               G5 = = = = = = = | . . . . . . . . | ~< ~ ~ ~ ~ ~ . . | E5 = = = = = . .`,   // held notes
    },
    build2: { extends: 'build', bpm: [175, 180] },                       // it starts to push
    final: { extends: 'drop', transpose: 2 },                            // a step up, a hoover, the counter-melody
    final2: { extends: 'drop2', transpose: 2 },
    outro: {
      chords: 'G A D D', lead: PIANO, transpose: 2, mute: ['stabs', 'arp'],
      melody: 'F#5 - - - E5 - - - | D5 - - - - - - - | . . . . . . . . | ~> ~ ~ ~ . . . .',
    },
  },
  form: ['intro', 'verse', 'verse2', 'build', 'drop', 'drop2', 'echo', 'breakdown', 'build2', 'final', 'final2', 'outro'],
};
