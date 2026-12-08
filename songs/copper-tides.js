// Copper Tides: downtempo. Late sun on a harbour, G minor, 92 BPM.

export default {
  format: 1,
  id: 'copper-tides',
  title: 'Copper Tides',
  genre: 'Downtempo',
  vibe: 'Late sun on the harbour, nowhere to be',
  bpm: 92,
  key: 'G minor',
  theme: { scene: 'aurora', hues: [200, 25], corona: 30 },
  delay: { beats: 0.75, feedback: 0.4 },
  lead: { inst: 'lead', opts: { cutoff: 1800, a: 0.02, vibrato: 10, voices: [['triangle', -4], ['sawtooth', 4]] },
          bus: { reverb: 0.4, delay: 0.3 } },

  layers: [
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 60, root: 2,
      opts: { cutoff: 1100, a: 0.6, r: 1.6, detune: 8 }, legato: 1.05, bus: { gain: 0.8, reverb: 0.5 } },
    { name: 'shaker', core: true, part: 'drums', pattern: { shaker: '..x...x...x...x.' },
      kit: { shaker: { inst: 'shaker', gain: 0.7 } }, bus: { gain: 0.8, reverb: 0.15, pan: -0.15 } },
    { name: 'bass', enter: 0.15, part: 'line', inst: 'bass', octave: 1, step: 0.5, pattern: '1 - - . 1 5, . .',
      opts: { cutoff: 380, q: 2, blip: 2, sustain: 0.8 }, bus: { gain: 1, reverb: 0.05 } },
    { name: 'drums', enter: 0.32, part: 'drums',
      pattern: { kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
      kit: { kick: { inst: 'kick', gain: 0.85, opts: { start: 125, end: 46, decay: 0.4, click: 0.15 } },
             snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.3, freq: 1700 } }, hat: { inst: 'hat', gain: 0.4 } },
      bus: { gain: 0.9, reverb: 0.3 } },
    { name: 'keys', enter: 0.5, part: 'chords', inst: 'keys', center: 66, pattern: 'x.....x.....x...', legato: 0.8,
      opts: { index: 1.3, r: 1 }, bus: { gain: 0.7, reverb: 0.35, delay: 0.25, pan: 0.2 } },
    { name: 'bells', enter: 0.7, part: 'line', inst: 'bell', octave: 5, step: 0.5, pattern: '1 . 5 . . 8 . .',
      opts: { decay: 2.4, index: 1.5, ratio: 3.5 }, bus: { gain: 0.5, reverb: 0.6, delay: 0.5, pan: -0.3 } },
    { name: 'strings', enter: 0.86, part: 'chords', inst: 'pad', center: 76,
      opts: { wave: 'sine', a: 1.5, r: 2.5, cutoff: 5000, detune: 5 }, legato: 1.1, bus: { gain: 0.65, reverb: 0.8 } },
  ],

  sections: {
    intro: {
      chords: 'Gm7 Ebmaj7 Bbmaj7 F', mute: ['drums'],
      melody: 'D5 . ~> ~ ~ ~ . . | G5 - - - - - - - | F5 - - - D5 - - - | C5 - - - - - . .',
    },
    a: {
      chords: 'Gm7 Ebmaj7 Bbmaj7 F Gm7 Ebmaj7 Cm7 D7',
      melody: `G5 - - - Bb5 - A5 - | G5 - - - - - D5 - | F5 - D5 - Bb4 - D5 - | C5 - - - - - . .
               G5 - - - Bb5 - C6 - | D6 - - - Bb5 - - - | G5 - Eb5 - C5 - Eb5 - | D5 - - - - - . .`,
    },
    b: {
      chords: 'Ebmaj7 F Dm7 Gm7 Ebmaj7 F Cm7 D7',
      melody: `Bb5 - - - G5 - - - | A5 - - - F5 - - - | D5 - F5 - A5 - - - | G5 - - - - - . .
               *Bb5 - - - C6 - D6 - | C6 - - - A5 - - - | G5 - - - Eb5 - C5 - | D5 - - - - - . .`,
    },
    drift: {
      chords: 'Ebmaj7 % Gm7 %', mute: ['drums', 'keys'],
      melody: '~< ~ ~ ~ ~ ~ ~ ~ | . . G5 - Bb5 - . . | . . ~> ~ ~ ~ ~ ~ | . . D5 - - - . .',
    },
    outro: {
      chords: 'Ebmaj7 F Gm7 %', mute: ['keys'],
      melody: 'Bb4 - - - - - - - | C5 - - - A4 - - - | G4 - - - - - - - | . . ~< ~ ~ ~ . .',
    },
  },
  form: ['intro', 'a', 'b', 'a', 'drift', 'b', 'outro'],
};
