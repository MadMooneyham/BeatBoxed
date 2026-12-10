// Hall of the Mountain King: a classic, as trance. Grieg's tune (Peer Gynt, 1875, public domain), arranged
// for BeatBoxed. Like the original it starts creeping and keeps speeding up, 116 to 160 BPM: plucked strings
// alone, then the drums, the tune up a fifth, a riser, the drop with a supersaw riff and a gated pad, a breakdown, and a last run
// that won't stop accelerating. B minor; the chromatic notes (F and C natural) are the black keys.
// Format: see DESIGN.md "Song files".

// Grieg's tune, the four bars, then again with a landing on B
const GRIEG = `B4 C#5 D5 E5 F#5 D5 F#5 - | *F5 C#5 *F5 - E5 *C5 E5 - | B4 C#5 D5 E5 F#5 D5 F#5 B5 | A5 F#5 D5 F#5 A5 - - -
               B4 C#5 D5 E5 F#5 D5 F#5 - | *F5 C#5 *F5 - E5 *C5 E5 - | B4 C#5 D5 E5 F#5 D5 F#5 B5 | A5 F#5 D5 F#5 B5 - - -`;

export default {
  format: 1,
  id: 'mountain-king',
  title: 'Hall of the Mountain King',
  after: 'Edvard Grieg, Peer Gynt (1875)',
  drums: 'tr909',
  genre: 'Trance',
  vibe: 'Creeping in, faster and faster, trolls everywhere',
  bpm: 116,
  key: 'B minor',
  theme: { scene: 'tunnel', hues: [130, 280], corona: 110 },
  duck: 0.5,
  mix: { room: 'hall', size: 3.6, wet: 0.85, glue: -15, ratio: 2.5, pingpong: true, level: 0.92 },
  delay: { beats: 0.75, feedback: 0.4 },
  lead: { with: [{ inst: 'brass', gain: 0.42, opts: { cutoff: 2800, a: 0.02, r: 0.15 } }, { inst: 'pluck', octave: -1, gain: 0.35, opts: { cutoff: 1500, decay: 0.15 } }],   // (voices doubling the tune)
          inst: 'supersaw', opts: { cutoff: 4200, voices: 9, detune: 22, env: 1.6 }, bus: { gain: 0.9, reverb: 0.35, delay: 0.25 } },

  layers: [
    { name: 'pizzicato', core: true, part: 'line', inst: 'pluck', octave: 2, step: 0.5, pattern: '1 . 5 . 1 . 5 .',
      opts: { cutoff: 1200, decay: 0.16 }, bus: { gain: 0.85, reverb: 0.35 } },
    { name: 'strings', core: true, part: 'chords', inst: 'strings', center: 59, legato: 1.05,
      opts: { a: 0.5, r: 1.2, cutoff: 2200, vibrato: 7 }, bus: { gain: 0.6, reverb: 0.55 } },
    { name: 'bassoons', enter: 0.1, part: 'line', inst: 'brass', octave: 2, step: 0.5, pattern: '1 . . . 5, . . .',
      opts: { cutoff: 900, a: 0.02, r: 0.15, vibrato: 4 }, bus: { gain: 0.45, reverb: 0.35, pan: -0.3 } },
    { name: 'bass', enter: 0.15, part: 'line', inst: 'bass', octave: 1, pattern: '. 1 1 1 . 1 1 1 . 1 1 1 . 1 1 1',
      opts: { cutoff: 520, q: 3, blip: 3, sustain: 0.5 }, legato: 0.6, bus: { gain: 0.9, reverb: 0.05 } },
    { name: 'drums', enter: 0.32, part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', clap: '....x.......x...', open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.' },
                 build: { kick: 'x...x...x...x...', snare: 'x...x...x...x...', closed: 'x.x.x.x.x.x.x.x.' } },
      fill: { kick: 'x...x...x...x...', snare: 'x.x.x.x.xxxxXXXX' },
      kit: { kick: { inst: 'kick', gain: 0.95, opts: { start: 150, end: 46, decay: 0.3, click: 0.3 } },
             clap: { inst: 'clap', gain: 0.65 }, open: { inst: 'hat', gain: 0.7 }, closed: { inst: 'hat', gain: 0.35 },
             snare: { inst: 'snare', gain: 0.55, opts: { decay: 0.12, freq: 2000 } } },
      bus: { gain: 0.92, reverb: 0.25 } },
    { name: 'arp', enter: 0.45, skip: ['intro', 't1', 'breakdown'], part: 'line', inst: 'pluck', octave: 4,
      pattern: '1 5 8 5 10 5 8 5 1 5 8 5 12 10 8 5', opts: { cutoff: 1700, decay: 0.12 },
      bus: { gain: 0.42, reverb: 0.35, delay: 0.45, pan: -0.25 } },
    { name: 'riff', enter: 0.5, only: ['drop', 'final'], part: 'riff', inst: 'supersaw', legato: 0.5,
      pattern: 'B3 C#4 D4 E4 F#4 D4 F#4 . B3 C#4 D4 E4 F#4 D4 F#4 .',   // (Grieg's first bar, twice as fast, low)
      opts: { cutoff: 2600, voices: 9, detune: 20, env: 4, snap: 0.06, a: 0.005, r: 0.06 }, bus: { gain: 0.38, reverb: 0.3, delay: 0.2, pan: 0.2 } },
    { name: 'ride', enter: 0.55, only: ['drop', 'final'], part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.', crash: 'x...............' },
      kit: { ride: { inst: 'ride', gain: 0.4 }, crash: { inst: 'crash', gain: 0.35 } }, bus: { gain: 0.7, reverb: 0.3, pan: 0.25 } },
    { name: 'timpani', enter: 0.6, part: 'drums', pattern: { timp: 'x.......x.......' },
      kit: { timp: { inst: 'tom', gain: 0.5, opts: { pitch: 70, decay: 0.8 } } }, bus: { gain: 0.8, reverb: 0.45 } },
    { name: 'brass', enter: 0.7, part: 'chords', inst: 'brass', center: 62, pattern: 'x.......x.......', legato: 0.9,
      opts: { cutoff: 2600, a: 0.04, r: 0.25 }, bus: { gain: 0.5, reverb: 0.45, pan: -0.2 } },
    { name: 'violins', enter: 0.75, only: ['drop', 'breakdown', 'final', 't3'], part: 'line', inst: 'strings', octave: 5, step: 0.5,
      pattern: '8 - - - 10 - - - 12 - - - 10 - 9 -', legato: 1, opts: { a: 0.2, r: 0.6, cutoff: 5000, vibrato: 9 },
      bus: { gain: 0.42, reverb: 0.65, chorus: 0.2, pan: 0.3 } },
    { name: 'gate', enter: 0.8, only: ['drop', 'final'], part: 'chords', inst: 'supersaw', center: 69, pattern: 'x.x.x.x.x.xx.x.x', legato: 0.45,
      opts: { cutoff: 3200, voices: 9, detune: 20, a: 0.005, r: 0.07 }, bus: { gain: 0.3, reverb: 0.4, pan: -0.2 } },
    // the trance gate: a held saw pad chopped into sixteenths
    { name: 'trancegate', enter: 0.4, only: ['t3', 'drop', 'final'], part: 'chords', inst: 'supersaw', center: 66, legato: 1.02,
      opts: { cutoff: 3800, voices: 9, detune: 24, a: 0.01, r: 0.3 }, bus: { gain: 0.3, reverb: 0.45, delay: 0.15, gate: 'x.xxx.xx.xx.x.xx' } },
    { name: 'choir', enter: 0.86, only: ['breakdown', 'final'], part: 'chords', inst: 'choir', center: 66, legato: 1.05,
      opts: { vowel: 'ah', a: 0.5, r: 1.2 }, bus: { gain: 0.6, reverb: 0.75 } },
  ],

  sections: {
    intro: {
      chords: 'Bm % % %', mute: ['drums'],
      melody: 'B4 - - - - - . . | ~> ~ ~ ~ . . . . | F#5 - - - - - . . | ~< ~ ~ ~ . . . .',
    },
    t1: {   // Grieg's tune: the four bars, then again with a landing on B
      chords: 'Bm Bm Bm D Bm Bm Bm Bm', mute: ['drums'],
      // (the first time through, the notes either side of the first black note play themselves: it comes alone)
      melody: GRIEG.replace('F#5 - | *F5 C#5 *F5', '^F#5 - | *F5 ^C#5 *F5'),
    },
    t2: { extends: 't1', melody: GRIEG, mute: [], bpm: [116, 126] },                 // the drums come in, and it starts to hurry
    t3: { extends: 't1', melody: GRIEG, mute: [], transpose: 7, bpm: [126, 134] },   // up a fifth, as Grieg does
    build: {
      chords: 'Bm Bm Bm F#', bpm: [134, 140], fx: { riser: 4 },
      melody: 'B4 C#5 D5 E5 F#5 D5 F#5 - | B4 C#5 D5 E5 F#5 D5 F#5 - | B4 C#5 D5 E5 F#5 F#5 F#5 F#5 | F#5 F#5 F#5 F#5 F#5 F#5 - -',
    },
    drop: { extends: 't1', melody: GRIEG, mute: [], bpm: 140, fx: { crash: true, impact: true } },
    breakdown: {
      chords: 'Bm Bm Bm Bm Bm Bm Bm Bm', mute: ['drums', 'bass', 'timpani'], fx: { down: true },
      melody: `B4 = = = C#5 = = = | D5 = = = E5 = = = | F#5 = = = D5 = . . | ~> ~ ~ ~ ~ ~ . . |
               *F5 = = = C#5 = = = | E5 = = = *C5 = = = | E5 = = = = = . . | ~1< ~ ~ ~ ~ ~ . . |`,
    },
    final: { extends: 't1', melody: GRIEG, mute: [], bpm: [140, 160], fx: { crash: true, impact: true } },
    end: {
      chords: 'Bm F# Bm Bm', mute: ['riff'], fx: { crash: true },
      melody: 'B5 - - - - - - - | F#5 - - - - - - - | B4 - B4 - B4 - - - | . . ~4> ~ ~ ~ . .',
    },
  },
  form: ['intro', 't1', 't2', 't3', 'build', 'drop', 'breakdown', 'build', 'final', 'end'],
};
