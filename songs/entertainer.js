// The Entertainer: a ragtime classic, as big beat. Joplin's first two strains exactly as he wrote them (The
// Entertainer, 1902, public domain; from the original edition), C major, 132 BPM. Each of his 2/4 bars is one
// bar here, his sixteenths the chart's eighths.
//   his introduction, off a dusty old record; the first strain on that sampled piano, a break thumping through the
//   wall; the strain again with the break kicked in hard (crushed, overdriven), a fuzz bass; the second strain on a
//   squelching 303, its acid line under it; a filter-sweep build with scratches; the drop (the first strain on a
//   big distorted saw over the break, the 303 and an overdriven organ); a breakdown with turns; the last drop a
//   step up.
// The chromatic notes (D#, F#, A#) are the black keys.
// Format: see DESIGN.md "Song files".

// the sampled 78: the ragtime piano, crunchy and dusty (Joplin doubles his tune in octaves)
const RAG = { inst: 'piano', opts: { gain: 0.9, r: 0.25 }, bus: { gain: 0.75, lofi: [180, 5200], crush: 7, drive: 0.8, reverb: 0.2, delay: 0.1 },
  with: [{ inst: 'piano', octave: -1, gain: 0.35, opts: { gain: 0.7 } }] };
// the same sample, cleaned up and pushed hard with an organ behind it (the strain over the full break)
const RAG2 = { inst: 'piano', opts: { gain: 0.9, r: 0.25 }, bus: { gain: 0.8, lofi: [120, 9000], crush: 10, drive: 1.2, reverb: 0.25, delay: 0.2 },
  with: [{ inst: 'piano', octave: -1, gain: 0.35, opts: { gain: 0.7 } }, { inst: 'organ', gain: 0.3, opts: { bars: [0, 8, 8, 4, 0, 2], rotor: 'fast' } }] };
// a 303 squelching the second strain, another an octave down on a square
const ACID = { inst: 'acid', opts: { cutoff: 650, q: 16, env: 6, decay: 0.22, drive: 1.6 }, bus: { drive: 0.5, reverb: 0.15, delay: 0.3 },
  with: [{ inst: 'acid', octave: -1, gain: 0.55, opts: { cutoff: 320, q: 12, env: 8, wave: 'square', drive: 2 } }, { inst: 'piano', gain: 0.3, opts: { gain: 0.8 } }] };
// the drop: a big distorted saw, a 303 under it, the piano and an organ for the rag in it
const BIG = { inst: 'supersaw', opts: { cutoff: 4800, detune: 22, env: 3, drive: 1.3, sub: 0.3, r: 0.2 }, bus: { drive: 0.4, reverb: 0.3, delay: 0.25 },
  with: [{ inst: 'acid', octave: -1, gain: 0.45, opts: { cutoff: 500, q: 14, env: 6, drive: 2 } }, { inst: 'piano', gain: 0.45, opts: { gain: 0.85 } },
         { inst: 'organ', gain: 0.25, opts: { bars: [8, 8, 8, 0, 0, 4], rotor: 'fast' } }] };
const ORGAN = { inst: 'organ', opts: { bars: [8, 8, 6, 0, 0, 4], rotor: 'slow' }, bus: { drive: 0.9, reverb: 0.45, delay: 0.2 },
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
  duck: 0.35,
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { ...BIG },

  layers: [
    { name: 'crackle', core: true, only: ['intro', 'a1', 'breakdown', 'outro'], part: 'drums', pattern: { crackle: 'x...x...x...x...' },
      kit: { crackle: { inst: 'crackle', gain: 0.7 } }, bus: { gain: 0.5 } },
    // the sampled stride left hand, looped: a low note on one and three, the chord on two and four, crushed
    { name: 'stride', core: true, skip: ['breakdown'], part: 'line', inst: 'piano', octave: 2, step: 0.5, pattern: '1 . . . 5, . . .',
      opts: { gain: 0.85, r: 0.25 }, legato: 0.8, bus: { gain: 0.5, lofi: [120, 5000], crush: 7, drive: 1, reverb: 0.2 } },
    { name: 'chords', core: true, skip: ['breakdown'], part: 'chords', inst: 'piano', center: 60, pattern: '....x.......x...', legato: 0.4,
      opts: { gain: 0.75, r: 0.2 }, bus: { gain: 0.42, lofi: [200, 5000], crush: 7, drive: 1, reverb: 0.2 } },
    { name: 'pad', core: true, only: ['breakdown'], part: 'chords', inst: 'strings', center: 64, legato: 1.05,
      opts: { a: 0.4, r: 1, cutoff: 2400, vibrato: 6 }, bus: { gain: 0.5, reverb: 0.6, lofi: [200, 6000] } },
    // the break heard through the wall (the first strain), then kicked in: crushed and overdriven
    { name: 'wall', enter: 0.1, only: ['a1', 'breakdown'], part: 'drums',
      pattern: { kick: 'x.........x.....', snare: '....x..g.g..x...', hat: 'x.x.x.x.x.x.x.x.' },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 110, end: 45, decay: 0.4 } }, snare: { inst: 'snare', gain: 0.8, opts: { decay: 0.2, freq: 1800 } },
             hat: { inst: 'hat', gain: 0.4 } }, bus: { gain: 0.8, lp: 650, drive: 1, reverb: 0.1 } },
    { name: 'break', enter: 0.2, skip: ['intro', 'a1', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x.........x.x...', snare: '....x..g.g..x..g', hat: 'x.xgx.xgx.xgx.xg', open: '..............o.' },
                 build: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.', hat: 'xgxgxgxgxgxgxgxg' } },
      fill: { kick: 'x.........x.....', snare: '....x.g.x.xxxxXX' },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 115, end: 44, decay: 0.38, click: 0.5, drive: 1 } },
             snare: { inst: 'snare', gain: 0.85, opts: { decay: 0.22, freq: 1700 } }, hat: { inst: 'hat', gain: 0.38, opts: { freq: 6500 } },
             open: { inst: 'hat', gain: 0.6, opts: { freq: 6500 } } },
      bus: { gain: 0.6, drive: 1.6, crush: 10, reverb: 0.12 } },
    { name: 'tamb', enter: 0.55, only: ['a2', 'drop', 'final'], part: 'drums', pattern: { shake: 'x.xxx.xxx.xxx.xx' },
      kit: { shake: { inst: 'shaker', gain: 0.45 } }, bus: { gain: 0.55, reverb: 0.15, pan: 0.35 } },
    // a fuzz bass under the strain; the 303 under the second strain and the drops
    { name: 'fuzz', enter: 0.3, only: ['a2'], part: 'line', inst: 'electro', octave: 1,
      pattern: '1 . . 1 . . 1 . . . 1 . 8 . 5 .', opts: { cutoff: 450, env: 4, drive: 2, top: 3000 }, legato: 0.7, bus: { gain: 0.85, reverb: 0.05 } },
    { name: 'acid', enter: 0.35, only: ['b', 'build', 'drop', 'final'], part: 'line', inst: 'acid', octave: 2,
      pattern: '1 1 8 1 . !1 5 . 1 1 !8 1 . 5 !3 .', opts: { cutoff: 300, q: 15, env: 8, decay: 0.16, drive: 1.6 }, legato: 0.6,
      bus: { gain: 0.7, reverb: 0.05, delay: 0.12 } },
    { name: 'organ', enter: 0.5, only: ['b', 'final'], part: 'chords', inst: 'organ', center: 64, legato: 1,
      opts: { bars: [8, 6, 4, 0, 0, 0], rotor: 'slow' }, bus: { gain: 0.35, drive: 0.8, reverb: 0.3, pan: -0.25 } },
    // distorted saw stabs on the drop's push
    { name: 'stabs', enter: 0.65, only: ['drop', 'final'], part: 'chords', inst: 'supersaw', center: 67, pattern: 'x.....x.....x...', legato: 0.3,
      opts: { cutoff: 2600, detune: 18, env: 4, snap: 0.08, drive: 1.5, r: 0.15 }, bus: { gain: 0.45, reverb: 0.3, pan: 0.25 } },
    // the DJ: a scratch every other bar
    { name: 'decks', enter: 0.8, only: ['a2', 'b', 'drop', 'final'], part: 'drums', pattern: { scratch: '..............................x.' },
      kit: { scratch: { inst: 'scratch', gain: 0.8, opts: { len: 0.22, strokes: 2 } } }, bus: { gain: 0.6, reverb: 0.15, pan: -0.3 } },
  ],

  sections: {
    intro: {   // his introduction, the run falling an octave, then BeatBoxed's turn into the strain
      chords: 'G7 G7 G7 G7', lead: RAG,
      melody: 'D6 E6 C6 A5 - B5 G5 - | D5 E5 C5 A4 - B4 G4 - | ~> ~ ~ ~ . . . . | G4+D5 . . . . . D4 *D#4 | ',
    },
    a1: { chords: A_HALF, lead: RAG, melody: A1 + A2, fx: { scratch: true } },        // the record, the break through the wall
    a2: { chords: A_CHORDS, lead: RAG2, melody: A3 + A2 + A3 + A4 + END2 },           // the break kicks in
    b: { chords: B_CHORDS, lead: ACID, melody: B1 + B2 + B3 + B4 },                   // the second strain on a 303
    build: {
      chords: 'F F#dim C,G7 G7', lead: BIG, fx: { riser: 4, sweep: 4, scratch: true },
      melody: 'A4 . A4 . C5 . C5 . | A4 . A4 . C5 . *D#5 . | E5 . E5 . G5 . G5 . | G5 G5 G5 G5 G5 . D4 *D#4 | ',
    },
    drop: { chords: A_CHORDS, lead: BIG, melody: A1_BIG + A2_BIG + A3_BIG + A4 + END_BIG, fx: { crash: true, impact: true } },
    breakdown: { chords: 'C F C F C F G7 G7', lead: ORGAN, melody: HELD, fx: { down: true, riser: 2, sweep: 2 } },
    final: { extends: 'drop', transpose: 2 },
    outro: {
      chords: 'C,C7 C,G7 C C', lead: RAG, transpose: 2,
      melody: 'E6 C6 D6 E6 - C6 D6 C6 | E6 C6 D6 E6 - B5 D6 - | ~> ~ ~ ~ . . . . | E5+C6 = = = = = . . | ',
    },
  },
  form: ['intro', 'a1', 'a2', 'b', 'build', 'drop', 'breakdown', 'final', 'outro'],
};
