// Can-Can: the galop from Orpheus in the Underworld, as electro house. Offenbach's tunes exactly as his score has
// them (Orphée aux enfers, 1858, public domain; the Galop infernal from the Bote & Bock vocal score), D major, 132
// BPM. His bars are 2/4: two of them make a bar here, and his eighths are the chart's eighths.
//   brass hits and turns; the galop on a piccolo and strings over a pizzicato oom-pah; his fortissimo strain;
//   the race into the drop on his repeated notes; the drop (the galop on a big saw lead); the fortissimo strain in
//   octaves; the dancers' chorus ("Ce bal est original") on brass and choir; a held breakdown with turns; a build;
//   the galop and the fortissimo strain again, a step up.
// The chromatic notes (G# in the strain, C natural in the chorus) are the black keys. His grace notes are left to
// the band, and so are the chorus's low pickups (they would stretch the chart past the sixteen keys).
// Format: see DESIGN.md "Song files".

const PICCOLO = { inst: 'flute', opts: { a: 0.01, r: 0.2 },
  with: [{ inst: 'strings', gain: 0.45, opts: { a: 0.01, r: 0.2, cutoff: 5000, vibrato: 8 } }, { inst: 'bell', octave: 1, gain: 0.12, opts: { decay: 0.4, index: 1, ratio: 2 } }] };
const SAW = { inst: 'lead', opts: { cutoff: 3800, vibrato: 4, voices: [['sawtooth', -12], ['sawtooth', 12], ['square', 0]] },
  with: [{ inst: 'supersaw', gain: 0.35, opts: { cutoff: 3600, detune: 16 } }, { inst: 'strings', gain: 0.3, opts: { a: 0.01, r: 0.2, cutoff: 5000 } },
         { inst: 'bell', octave: 1, gain: 0.12, opts: { decay: 0.5, index: 1, ratio: 2 } }] };
const BRASS = { inst: 'brass', opts: { cutoff: 3600, a: 0.01, r: 0.15, vibrato: 5 },
  with: [{ inst: 'choir', gain: 0.4, opts: { vowel: 'ah', a: 0.05, r: 0.3 } }, { inst: 'brass', octave: -1, gain: 0.35, opts: { cutoff: 2200, r: 0.1 } },
         { inst: 'piano', gain: 0.3, opts: { gain: 0.8 } }] };
const HITS = { inst: 'brass', opts: { cutoff: 3400, a: 0.01, r: 0.2 },
  with: [{ inst: 'strings', gain: 0.5, opts: { a: 0.01, r: 0.3, cutoff: 4500 } }, { inst: 'supersaw', gain: 0.25, opts: { cutoff: 3000, detune: 14 } }] };

// The galop (his eight bars, two to a bar here), the second time with its second ending
const GALOP = 'A4 E5 E5 F#5 E5 D5 D5 F#5 | G5 B5 D6 B5 B5 A5 A5 - | B5 D5 D5 B5 A5 D5 D5 F#5 | F#5 E5 F#5 E5 F#5 E5 F#5 E5 | ';
const GALOP2 = 'A4 E5 E5 F#5 E5 D5 D5 F#5 | G5 B5 D6 B5 B5 A5 A5 - | B5 D5 D5 B5 A5 D5 D5 F#5 | F#5 E5 F#5 E5 E5 D5 D5 - | ';
const GALOP_CHORDS = 'A7,D G,D A7,D E7,A', GALOP2_CHORDS = 'A7,D G,D A7,D E7,D';
// his fortissimo strain, first ending and second
const FF = 'F#6 - D6 - B5 - A5 - | A5 E5 F#5 G5 F#5 E5 D5 - | F#6 - D6 - B5 - A5 - | *G#5 A5 B5 C#6 E6 D6 D6 - | ';
const FF2 = 'F#6 - D6 - B5 - A5 - | A5 E5 F#5 G5 F#5 E5 D5 - | F#6 - D6 - B5 - A5 - | *G#5 A5 B5 C#6 D6 A5 C#6 A5 | ';
// in octaves (the drops: both hands)
const FF_OCT = 'F#5+F#6 - D5+D6 - B4+B5 - A4+A5 - | A5 E5 F#5 G5 F#5 E5 D5 - | F#5+F#6 - D5+D6 - B4+B5 - A4+A5 - | *G#5 A5 B5 C#6 E6 D6 D5+D6 = | ';
const FF_OCT2 = 'F#5+F#6 - D5+D6 - B4+B5 - A4+A5 - | A5 E5 F#5 G5 F#5 E5 D5 - | F#5+F#6 - D5+D6 - B4+B5 - A4+A5 - | *G#5 A5 B5 C#6 D5+D6 = = = | ';
const FF_CHORDS = 'D,D,Bm,A A7,D D,D,Bm,A E7,A7', FF2_CHORDS = 'D,D,Bm,A A7,D D,D,Bm,A E7,D';
// the dancers' chorus, "Ce bal est original" (G major inside D: the C naturals are black)
const BAL = 'G4 = = = A4 *C5 B4 A4 | D5 - D5 - D5 E5 B4 *C5 | A4 - A4 - A4 *C5 B4 A4 | G4 G5 F#5 E5 D5 *C5 B4 A4 | '
          + 'G4 = = = A4 *C5 B4 A4 | D5 - D5 - D5 E5 B4 *C5 | A4 - A4 - A4 *C5 B4 A4 | G4 D5 A4 B4 G4 = = . | ';
const BAL_CHORDS = 'G,D7 G D7 G,D7 G,D7 G D7 G,D7,G,G';
// the race into the drop: his repeated D-A-C#-A, then BeatBoxed's drum-roll of Ds
const RACE = 'D6 A5 C#6 A5 D6 A5 C#6 A5 | D6 A5 C#6 A5 D6 A5 C#6 A5 | D5 . D5 D5 . D5 D5 . | D5 D5 D5 D5 D5 D5 D5 D5 | ';
// the breakdown (BeatBoxed's own): held chords and turns
const HELD = 'D5+F#5 = = = = = . . | ~> ~ ~ ~ . . . . | B4+D5 = = = = = . . | ~< ~ ~ ~ . . . . | '
           + 'G4+B4 = = = = = . . | A4+C#5 = = = = = . . | E5+G#5 = = = = = . . | ~> ~ ~ ~ . . . . | ';

export default {
  format: 1,
  id: 'can-can',
  title: 'Can-Can',
  after: 'Jacques Offenbach, Orpheus in the Underworld (1858)',
  genre: 'Electro house',
  vibe: 'High kicks under the strobes, the galop never stops',
  bpm: 132,
  key: 'D major',
  theme: { scene: 'eclipse', hues: [330, 50], corona: 345 },
  duck: 0.45,
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { ...SAW, bus: { reverb: 0.3, delay: 0.25 } },

  layers: [
    // the pit orchestra: a pizzicato oom-pah and strings
    { name: 'pizz', core: true, skip: ['breakdown'], part: 'line', inst: 'pluck', octave: 2, step: 0.5, pattern: '1 . 5 . 1 . 5 .',
      opts: { cutoff: 1400, decay: 0.15 }, bus: { gain: 0.75, reverb: 0.3 } },
    { name: 'strings', core: true, part: 'chords', inst: 'strings', center: 62, legato: 1.05,
      opts: { a: 0.3, r: 0.8, cutoff: 3200, vibrato: 7 }, bus: { gain: 0.5, reverb: 0.5 } },
    { name: 'drums', enter: 0.2, skip: ['intro', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', clap: '....x.......x...', open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.' },
                 ga1: { kick: 'x.......x.......', snare: '....x.......x...', closed: 'x.x.x.x.x.x.x.x.' },
                 race: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.' },
                 bal: { kick: 'x...x...x...x...', clap: '....x.......x...', closed: 'x.x.x.x.x.x.x.x.', snare: '..............x.' } },
      fill: { kick: 'x...x...x...x...', snare: '........x.xxxxXX' },
      kit: { kick: { inst: 'kick', gain: 0.95, opts: { start: 140, end: 46, decay: 0.32, click: 0.3 } },
             clap: { inst: 'clap', gain: 0.7 }, snare: { inst: 'snare', gain: 0.55, opts: { decay: 0.12, freq: 2200 } },
             open: { inst: 'hat', gain: 0.65 }, closed: { inst: 'hat', gain: 0.3 } },
      bus: { gain: 0.95, reverb: 0.15 } },
    // an offbeat electro bass, and a growl under the drops
    { name: 'bass', enter: 0.15, skip: ['intro', 'ga1', 'breakdown', 'outro'], part: 'line', inst: 'bass', octave: 1,
      pattern: '. . 1 . . . 1 . . . 1 . . . 8 .', opts: { cutoff: 700, q: 4, blip: 3 }, legato: 0.6, bus: { gain: 0.9, reverb: 0.05 } },
    { name: 'growl', enter: 0.4, only: ['drop', 'ff2', 'final', 'final2'], part: 'line', inst: 'reese', octave: 1, step: 0.5,
      pattern: '1 - - - 1 - 8 -', opts: { cutoff: 1100, rate: 2, detune: 16 }, bus: { gain: 0.4, reverb: 0.1 } },
    { name: 'arp', enter: 0.45, skip: ['intro', 'ga1', 'breakdown'], part: 'line', inst: 'pluck', octave: 4,
      pattern: '1 5 8 5 10 8 5 8 1 5 8 5 12 10 8 5', opts: { cutoff: 2200, decay: 0.1 }, bus: { gain: 0.35, reverb: 0.3, delay: 0.3, pan: 0.25 } },
    { name: 'stabs', enter: 0.6, only: ['drop', 'bal', 'final'], part: 'chords', inst: 'supersaw', center: 69, pattern: 'x..x..x...x..x..', legato: 0.25,
      opts: { cutoff: 3200, detune: 14 }, bus: { gain: 0.35, reverb: 0.3, pan: -0.2 } },
    { name: 'choir', enter: 0.8, only: ['ff2', 'bal', 'breakdown', 'final2'], part: 'chords', inst: 'choir', center: 72, legato: 1,
      opts: { vowel: 'ah', a: 0.2, r: 0.6 }, bus: { gain: 0.4, reverb: 0.6 } },
    { name: 'cymbals', enter: 0.85, only: ['drop', 'ff2', 'final', 'final2'], part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.' },
      kit: { ride: { inst: 'ride', gain: 0.25 } }, bus: { gain: 0.6, reverb: 0.3, pan: 0.3 } },
  ],

  sections: {
    intro: { chords: 'D D A7 A7', lead: HITS, melody: 'D5+F#5 = = = = = . . | ~> ~ ~ ~ . . . . | E5+G5 = = = = = . . | ~< ~ ~ ~ . . . . | ' },
    ga1: { chords: `${GALOP_CHORDS} ${GALOP2_CHORDS}`, lead: PICCOLO, melody: GALOP + GALOP2 },    // piccolo, strings, oom-pah
    ff1: { chords: `${FF_CHORDS} ${FF2_CHORDS}`, lead: PICCOLO, melody: FF + FF2 },              // fortissimo
    race: { chords: 'D,A7,D,A7 D,A7,D,A7 D A7', lead: HITS, melody: RACE, fx: { riser: 4 } },
    drop: { chords: `${GALOP_CHORDS} ${GALOP2_CHORDS}`, lead: SAW, melody: GALOP + GALOP2, fx: { crash: true, impact: true } },
    ff2: { chords: `${FF_CHORDS} ${FF2_CHORDS}`, lead: SAW, melody: FF_OCT + FF_OCT2, fx: { crash: true } },   // in octaves
    bal: { chords: BAL_CHORDS, lead: BRASS, melody: BAL },                                          // the dancers' chorus
    breakdown: { chords: 'D D Bm Bm G A E7 A7', lead: HITS, melody: HELD, fx: { down: true } },
    build: { extends: 'race' },
    final: { extends: 'drop', transpose: 2 },                                                      // a step up
    final2: { extends: 'ff2', transpose: 2 },
    outro: {
      chords: 'D,A7,D,A7 D D D', lead: HITS, transpose: 2,
      melody: 'D6 A5 C#6 A5 D6 A5 C#6 A5 | D5+D6 = = = . . . . | ~> ~ ~ ~ . . . . | D5+F#5 = = = = = . . | ',
    },
  },
  form: ['intro', 'ga1', 'ff1', 'race', 'drop', 'ff2', 'bal', 'breakdown', 'build', 'final', 'final2', 'outro'],
};
