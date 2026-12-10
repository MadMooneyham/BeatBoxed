// Glitter Ferry: disco. A mirror ball on the night boat, G major, 118 BPM.
// A string section, a muted funk guitar, octave bass, congas and cowbell, a horn section; the last chorus
// goes up a half step.
// Format: see DESIGN.md "Song files".

export default {
  format: 1,
  id: 'glitter-ferry',
  title: 'Glitter Ferry',
  genre: 'Disco',
  vibe: 'A mirror ball on the night boat',
  drums: 'studio',               // (a real drum kit, recorded: samples/kit-studio)
  bpm: 118,
  key: 'G major',
  theme: { scene: 'eclipse', hues: [320, 45], corona: 330 },
  duck: 0.3,                                    // the sidechain pump: layers dip under each kick
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { with: [{ inst: 'strings', octave: -1, gain: 0.45, opts: { a: 0.05, r: 0.4, cutoff: 3500, vibrato: 8 } }, { inst: 'brass', gain: 0.4, opts: { cutoff: 3200, r: 0.1 } },
                  { inst: 'trumpet', gain: 0.25 }],   // (a disco string line, the horns under it)
          inst: 'strings', opts: { a: 0.04, r: 0.4, cutoff: 4500, vibrato: 8 }, bus: { reverb: 0.3, delay: 0.25 } },

  layers: [
    { name: 'strings', core: true, part: 'chords', inst: 'strings', center: 66, root: 2, legato: 1,
      opts: { a: 0.15, r: 0.5, cutoff: 3800, vibrato: 8 }, bus: { gain: 0.75, reverb: 0.45, chorus: 0.15 } },
    { name: 'hats', core: true, part: 'drums', pattern: { hat: 'x.x.x.x.x.x.x.x.' },
      kit: { hat: { inst: 'hat', gain: 0.5 } }, bus: { gain: 0.8, reverb: 0.1, pan: 0.15 } },
    { name: 'bass', enter: 0.15, part: 'line', inst: 'bass', octave: 1, pattern: '1 . 8 . 1 . 8 . 1 . 8 . 5 . 8 .',
      opts: { cutoff: 600, q: 3, blip: 3 }, bus: { gain: 1, reverb: 0.05 } },
    { name: 'drums', enter: 0.32, part: 'drums', pattern: { kick: 'x...x...x...x...', clap: '....x.......x...', open: '..o...o...o...o.' },
      fill: { kick: 'x...x...x...x...', snare: '........x.xxxxXX', open: '..o...o.........' },
      kit: { kick: { inst: 'kick', gain: 0.9, opts: { start: 135, end: 48, decay: 0.3, click: 0.2 } },
             clap: { inst: 'clap', gain: 0.75 }, open: { inst: 'hat', gain: 0.7 }, snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.15 } } },
      bus: { gain: 0.95, reverb: 0.2 } },
    { name: 'perc', enter: 0.4, part: 'drums', pattern: { lo: 'x.....x...x.....', hi: '...x.x.....x.x..', bell: '..x...x...x...x.' },
      kit: { lo: { inst: 'conga', gain: 0.4, opts: { pitch: 190 } }, hi: { inst: 'conga', gain: 0.35, opts: { pitch: 290, slap: true } },
             bell: { inst: 'cowbell', gain: 0.25 } },
      bus: { gain: 0.75, reverb: 0.25, pan: -0.25 } },
    { name: 'guitar', enter: 0.5, part: 'line', inst: 'guitar', octave: 4, pattern: '. 1 . 1 . 5 . 3 . 1 . 1 . 5 3 .',
      opts: { bright: 0.8, mute: true, gain: 0.6 }, bus: { gain: 0.6, reverb: 0.15, delay: 0.1, pan: -0.35 } },
    { name: 'brass', enter: 0.7, part: 'chords', inst: 'brass', center: 70, pattern: 'x.......x..x....', legato: 0.4,
      opts: { cutoff: 3200, r: 0.1 }, bus: { gain: 0.55, reverb: 0.35, pan: 0.3 } },
    { name: 'choir', enter: 0.86, only: ['b'], part: 'chords', inst: 'choir', center: 72, legato: 1,
      opts: { vowel: 'ah', a: 0.2, r: 0.6 }, bus: { gain: 0.5, reverb: 0.6 } },
    { name: 'sparkle', enter: 0.86, part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '8 . . 12 . . 10 .',
      opts: { decay: 1.2, index: 1, ratio: 2 }, bus: { gain: 0.35, reverb: 0.6, delay: 0.5 } },
  ],

  sections: {
    intro: {
      chords: 'Gmaj7 Em7 Am7 D7', mute: ['bass'],
      melody: 'B4 - - - - - - - | E5 . ~> ~ ~ ~ . . | C5 - - - - - - - | D5 - - - F#5 - . .',
    },
    a: {
      chords: 'Gmaj7 Em7 Am7 D7 Gmaj7 Em7 Am7 D7',
      melody: `D5 . G5 . B5 . A5 G5 | E5 - - - G5 - B5 . | A5 . C6 . E5 - D5 . | F#5 - - - - - . .
               D5 . G5 . B5 . D6 . | E6 - - - D6 - B5 . | C6 . A5 . E5 . G5 . | F#5 - - - A5 - . .`,
    },
    a2: {
      extends: 'a',
      melody: `B5 . G5 . D5 . G5 B5 | E6 - - - B5 - G5 . | A5 . E5 . C6 . A5 . | F#5 - - - D5 - . .
               B5 . D6 . B5 . G5 . | E5 - G5 - B5 - E6 . | C6 . A5 . E5 . C6 . | D6 - - - - - . .`,
    },
    build: {
      chords: 'Am7 Bm7 Cmaj7 D7', mute: ['drums'], fx: { riser: 2 },
      melody: 'A5 . A5 . C6 . A5 . | B5 . B5 . D6 . B5 . | C6 . C6 . E6 . C6 . | D6 - - - - - . .',
    },
    b: {
      chords: 'Cmaj7 Bm7 Am7 D7 Cmaj7 Bm7 Em7 D7', fx: { crash: true },
      melody: `E5 - - - G5 - C6 - | B5 - - - D6 - - - | C6 - A5 - E5 - - - | F#5 - - - A5 - . .
               *E6 - - - D6 - C6 - | B5 - - - D6 - F#5 - | G5 - - - B5 - E6 - | D6 - - - - - . .`,
    },
    break: {
      chords: 'Cmaj7 % D7 %', mute: ['drums', 'guitar', 'perc'], fx: { down: true },
      melody: '~> ~ ~ ~ ~ ~ ~ ~ | . . E5 - G5 - . . | . . ~< ~ ~ ~ ~ ~ | . . A5 - - - . .',
    },
    bfinal: { extends: 'b', transpose: 1, fx: { crash: true, impact: true } },
    outro: {
      chords: 'Gmaj7 Em7 Am7 Gmaj7', mute: ['guitar'], transpose: 1,
      melody: 'B5 - - - - - - - | G5 - - - E5 - - - | C6 - - - A5 - - - | G5 . ~< ~ ~ ~ . .',
    },
  },
  form: ['intro', 'a', 'build', 'b', 'a2', 'build', 'b', 'break', 'b', 'bfinal', 'outro'],
};
