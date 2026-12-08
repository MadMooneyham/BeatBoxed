// The Entertainer: a ragtime classic, as big beat. Joplin's first two strains exactly as he wrote them (The
// Entertainer, 1902, public domain; from the original edition), C major, 132 BPM. Each of his 2/4 bars is one
// bar here, his sixteenths the chart's eighths.
//   his introduction; the first strain on a ragtime piano over a stride left hand; the whole strain again with the
//   break kicking in; the second strain on an acid lead, an organ behind; a build; the drop (the first strain on a
//   big lead with held chords); a held breakdown with turns; the last drop a step up.
// The chromatic notes (D#, F#, A#) are the black keys.
// Format: see DESIGN.md "Song files".

const RAG = { inst: 'piano', opts: { gain: 0.9, r: 0.3 },
  with: [{ inst: 'piano', octave: -1, gain: 0.35, opts: { gain: 0.7 } }] };    // Joplin doubles his tune in octaves
const ACID = { inst: 'lead', opts: { cutoff: 2200, vibrato: 4, voices: [['square', 0], ['sawtooth', -12]] },
  with: [{ inst: 'bass', octave: -1, gain: 0.3, opts: { cutoff: 1400, q: 9, blip: 4 } }, { inst: 'piano', gain: 0.35, opts: { gain: 0.8 } }] };
const BIG = { inst: 'lead', opts: { cutoff: 3600, vibrato: 6, voices: [['sawtooth', -12], ['sawtooth', 12], ['square', 0]] },
  with: [{ inst: 'piano', gain: 0.45, opts: { gain: 0.85 } }, { inst: 'brass', gain: 0.3, opts: { cutoff: 3000, a: 0.01, r: 0.15 } },
         { inst: 'bell', octave: 1, gain: 0.12, opts: { decay: 0.6, index: 1, ratio: 2 } }] };
const ORGAN = { inst: 'organ', opts: { bars: [8, 8, 6, 0, 0, 4], rotor: 'fast' },
  with: [{ inst: 'piano', gain: 0.4, opts: { gain: 0.8 } }] };

// Joplin's first strain, sixteen bars (each sixteenth an eighth step), first and second endings
const A1 = 'E4 C5 - E4 C5 - E4 C5 | = = = = = C6 D6 *D#6 | E6 C6 D6 E6 - B5 D6 - | C6 = = = = = D4 *D#4 | ';
const A2 = 'E4 C5 - E4 C5 - E4 C5 | = = = = = = A5 G5 | *F#5 A5 C6 E6 - D6 C6 A5 | D6 = = = = = D4 *D#4 | ';
const A3 = 'E4 C5 - E4 C5 - E4 C5 | = = = = = C6 D6 *D#6 | E6 C6 D6 E6 - B5 D6 - | C6 = = = = = C6 D6 | ';
const A4 = 'E6 C6 D6 E6 - C6 D6 C6 | E6 C6 D6 E6 - C6 D6 C6 | E6 C6 D6 E6 - B5 D6 - | ';
const END1 = 'C6 = = = = = D4 *D#4 | ', END2 = 'C6 = = = = E5 F5 *F#5 | ';
// the same with held chords on the long notes (the drops)
const A1_BIG = 'E4 C5 - E4 C5 - E4 C5 | = = = = = C6 D6 *D#6 | E6 C6 D6 E6 - B5 D6 - | E5+C6 = = = = = D4 *D#4 | ';
const A2_BIG = 'E4 C5 - E4 C5 - E4 C5 | = = = = = = A5 G5 | *F#5 A5 C6 E6 - D6 C6 A5 | B5+D6 = = = = = D4 *D#4 | ';
const A3_BIG = 'E4 C5 - E4 C5 - E4 C5 | = = = = = C6 D6 *D#6 | E6 C6 D6 E6 - B5 D6 - | E5+C6 = = = = = C6 D6 | ';
const END_BIG = 'G5+C6 = = = = = . . | ';
// his second strain
const B1 = 'G5 - A5 G5 - E5 F5 *F#5 | G5 - A5 G5 - E5 C5 G4 | A4 B4 C5 D5 E5 D5 C5 D5 | G4 E5 F5 G5 A5 G5 E5 F5 | ';
const B2 = 'G5 - A5 G5 - E5 F5 *F#5 | G5 - A5 G5 - G5 A5 *A#5 | B5 B5 - B5 - A5 *F#5 D5 | G5 = = = = E5 F5 *F#5 | ';
const B3 = 'G5 - A5 G5 - E5 F5 *F#5 | G5 - A5 G5 - E5 C5 G4 | A4 B4 C5 D5 E5 D5 C5 D5 | C5 = = = = G4 *F#4 G4 | ';
const B4 = 'C5 - A4 C5 - A4 C5 A4 | G4 C5 E5 G5 - E5 C5 G4 | A4 - C5 - E5 D5 - C5 | = = = = = = . . | ';
const A_CHORDS = 'C,C7 F,C C,G7 C C,C7 F,C D7 G C,C7 F,C C,G7 C C,C7 F,Fm C,G7 C';
const A_HALF = 'C,C7 F,C C,G7 C C,C7 F,C D7 G';
const B_CHORDS = 'C C F,Fm C C C G,D7 G C C F,Fm C,C7 F,F#dim C D7,G7 C';
// the breakdown (BeatBoxed's own): held chords from the strain's harmony, and turns
const HELD = 'E5+C6 = = = = = . . | ~> ~ ~ ~ . . . . | A5+C6 = = = = = . . | ~< ~ ~ ~ . . . . | '
           + 'E5+C6 = = = = = . . | A5+C6 = = = = = . . | G5+B5 = = = = = . . | ~> ~ ~ ~ . . D4 *D#4 | ';

export default {
  format: 1,
  id: 'entertainer',
  title: 'The Entertainer',
  after: 'Scott Joplin, The Entertainer (1902)',
  genre: 'Big beat',
  vibe: 'A ragtime parlour piano dropped into a warehouse rave',
  bpm: 132,
  key: 'C major',
  theme: { scene: 'tunnel', hues: [20, 160], corona: 30 },
  duck: 0.4,
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { ...BIG, bus: { reverb: 0.3, delay: 0.25 } },

  layers: [
    { name: 'vinyl', core: true, only: ['intro', 'a1', 'outro'], part: 'drums', pattern: { crackle: 'x...x...x...x...' },
      kit: { crackle: { inst: 'crackle', gain: 0.6 } }, bus: { gain: 0.5 } },
    // the stride left hand: a low note on one and three, the chord on two and four (his bass eighths)
    { name: 'stride', core: true, skip: ['breakdown'], part: 'line', inst: 'piano', octave: 2, step: 0.5, pattern: '1 . . . 5, . . .',
      opts: { gain: 0.8, r: 0.3 }, legato: 0.8, bus: { gain: 0.6, reverb: 0.25 } },
    { name: 'chords', core: true, skip: ['breakdown'], part: 'chords', inst: 'piano', center: 60, pattern: '....x.......x...', legato: 0.4,
      opts: { gain: 0.7, r: 0.2 }, bus: { gain: 0.5, reverb: 0.25 } },
    { name: 'pad', core: true, only: ['breakdown'], part: 'chords', inst: 'strings', center: 64, legato: 1.05,
      opts: { a: 0.4, r: 1, cutoff: 2800, vibrato: 6 }, bus: { gain: 0.5, reverb: 0.6 } },
    // the break: a chopped big-beat kit
    { name: 'drums', enter: 0.25, skip: ['intro', 'a1', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.xxx.x.x.xxx.x.', open: '..............o.' },
                 a2: { kick: 'x.......x.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
                 build: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.' } },
      fill: { kick: 'x.....x...x.....', snare: '........x.xxxxXX' },
      kit: { kick: { inst: 'kick', gain: 0.95, opts: { start: 120, end: 45, decay: 0.35, click: 0.4 } },
             snare: { inst: 'snare', gain: 0.75, opts: { decay: 0.18, freq: 1800 } }, hat: { inst: 'hat', gain: 0.35 }, open: { inst: 'hat', gain: 0.6 } },
      bus: { gain: 0.95, reverb: 0.15 } },
    // a squelching acid line under the second strain and the drops
    { name: 'acid', enter: 0.4, only: ['b', 'drop', 'final'], part: 'line', inst: 'bass', octave: 1,
      pattern: '1 1 8 1 . 1 5 . 1 1 8 1 . 5 3 .', opts: { cutoff: 800, q: 12, blip: 5, sustain: 0.3 }, legato: 0.6, bus: { gain: 0.6, reverb: 0.05, delay: 0.1 } },
    { name: 'organ', enter: 0.5, only: ['b', 'final'], part: 'chords', inst: 'organ', center: 64, legato: 1,
      opts: { bars: [8, 6, 4, 0, 0, 0], rotor: 'slow' }, bus: { gain: 0.35, reverb: 0.3, pan: -0.25 } },
    { name: 'brass', enter: 0.65, only: ['drop', 'final'], part: 'chords', inst: 'brass', center: 70, pattern: 'x.....x.....x...', legato: 0.35,
      opts: { cutoff: 3200, r: 0.1 }, bus: { gain: 0.45, reverb: 0.3, pan: 0.3 } },
    { name: 'sparkle', enter: 0.85, skip: ['intro', 'a1', 'breakdown'], part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '8 . . 12 . . 10 .',
      opts: { decay: 1, index: 1, ratio: 2 }, bus: { gain: 0.28, reverb: 0.5, delay: 0.4 } },
  ],

  sections: {
    intro: {   // his introduction, the run falling an octave, then BeatBoxed's turn into the strain
      chords: 'G7 G7 G7 G7', lead: RAG,
      melody: 'D6 E6 C6 A5 - B5 G5 - | D5 E5 C5 A4 - B4 G4 - | ~> ~ ~ ~ . . . . | G4+D5 . . . . . D4 *D#4 | ',
    },
    a1: { chords: A_HALF, lead: RAG, melody: A1 + A2 },                          // the piano, alone with its stride
    a2: { chords: A_CHORDS, lead: RAG, melody: A3 + A2 + A3 + A4 + END2 },        // the break kicks in
    b: { chords: B_CHORDS, lead: ACID, melody: B1 + B2 + B3 + B4 },               // the second strain
    build: {
      chords: 'F F#dim C,G7 G7', lead: BIG, fx: { riser: 4 },
      melody: 'A4 . A4 . C5 . C5 . | A4 . A4 . C5 . *D#5 . | E5 . E5 . G5 . G5 . | G5 G5 G5 G5 G5 . D4 *D#4 | ',
    },
    drop: { chords: A_CHORDS, lead: BIG, melody: A1_BIG + A2_BIG + A3_BIG + A4 + END_BIG, fx: { crash: true, impact: true } },
    breakdown: { chords: 'C F C F C F G7 G7', lead: ORGAN, melody: HELD, fx: { down: true, riser: 2 } },
    final: { extends: 'drop', transpose: 2, lead: { ...BIG, with: [...BIG.with, { inst: 'organ', gain: 0.3, opts: { bars: [8, 8, 8, 0, 0, 0] } }] } },
    outro: {
      chords: 'C,C7 C,G7 C C', lead: RAG, transpose: 2,
      melody: 'E6 C6 D6 E6 - C6 D6 C6 | E6 C6 D6 E6 - B5 D6 - | ~> ~ ~ ~ . . . . | E5+C6 = = = = = . . | ',
    },
  },
  form: ['intro', 'a1', 'a2', 'b', 'build', 'drop', 'breakdown', 'final', 'outro'],
};
