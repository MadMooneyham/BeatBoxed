// Can-Can: the galop from Orpheus in the Underworld, as electro house. Offenbach's tunes exactly as his score has
// them (Orphée aux enfers, 1858, public domain; the Galop infernal from the Bote & Bock vocal score), D major, 132
// BPM. His bars are 2/4: two of them make a bar here, and his eighths are the chart's eighths.
//   distorted saw stabs and turns over a pumping pad; the galop on a plucky saw over the rolling electro bass; his
//   fortissimo strain; the race into the drop on his repeated notes (a filter sweep, a snare roll); the drop (the
//   galop on the dirty electro lead itself, the bass growling under it); the fortissimo strain in octaves on a big
//   saw; the dancers' chorus ("Ce bal est original") as piano house; a breakdown with turns; a build; the galop and
//   the fortissimo strain again, a step up.
// The chromatic notes (G# in the strain, C natural in the chorus) are the black keys. His grace notes are left to
// the band, and so are the chorus's low pickups (they would stretch the chart past the sixteen keys).
// Format: see DESIGN.md "Song files".

// the hits: distorted saw chords that bite, the dirty bass two octaves down under them
const STABS = { inst: 'supersaw', opts: { cutoff: 2600, detune: 18, env: 5, snap: 0.09, drive: 1, sub: 0.3, r: 0.3 }, bus: { reverb: 0.4, delay: 0.2 },
  with: [{ inst: 'electro', octave: -2, gain: 0.5, opts: { cutoff: 500, env: 6, drive: 2.5 } }, { inst: 'choir', gain: 0.3, opts: { vowel: 'ah', a: 0.02, r: 0.3 } }] };
// the galop's first time: a plucky saw (the filter snaps shut), a 303 an octave under, a pluck on top, on the delay
const FIDGET = { inst: 'supersaw', opts: { cutoff: 1600, detune: 14, env: 7, snap: 0.05, a: 0.003, r: 0.12, drive: 0.6 }, bus: { reverb: 0.25, delay: 0.35 },
  with: [{ inst: 'acid', octave: -1, gain: 0.4, opts: { cutoff: 700, q: 10, env: 4, drive: 1 } }, { inst: 'pluck', octave: 1, gain: 0.3, opts: { cutoff: 2400, decay: 0.12 } }] };
// the drop: the tune on the dirty electro synth itself, a wide saw behind it, the growl an octave down
const DIRTY = { inst: 'electro', opts: { cutoff: 1500, q: 7, env: 4, decay: 0.09, drive: 2.8, top: 6500, sub: 0 }, bus: { drive: 0.3, reverb: 0.2, delay: 0.2 },
  with: [{ inst: 'supersaw', gain: 0.55, opts: { cutoff: 5000, detune: 24, drive: 0.8 } }, { inst: 'electro', octave: -1, gain: 0.4, opts: { cutoff: 600, env: 5, drive: 3, sub: 0 } }] };
// the anthem: a huge driven saw in octaves, the growl and a choir under
const ANTHEM = { inst: 'supersaw', opts: { cutoff: 6000, detune: 26, env: 2, drive: 1.4, sub: 0.25, r: 0.3 }, bus: { reverb: 0.35, delay: 0.25 },
  with: [{ inst: 'electro', octave: -1, gain: 0.3, opts: { cutoff: 900, env: 4, drive: 2.5, sub: 0 } }, { inst: 'choir', gain: 0.3, opts: { vowel: 'ah', a: 0.02, r: 0.3 } }] };
// the dancers' chorus as piano house: a piano, a saw stab, voices
const HOUSE = { inst: 'piano', opts: { gain: 0.95, r: 0.2 }, bus: { reverb: 0.35, delay: 0.25 },
  with: [{ inst: 'supersaw', gain: 0.45, opts: { cutoff: 3000, env: 4, snap: 0.08, drive: 0.8 } }, { inst: 'choir', gain: 0.45, opts: { vowel: 'ah', a: 0.03, r: 0.3 } }] };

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
  duck: 0.55,
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { ...DIRTY },

  layers: [
    // a saw pad, pumping under the kick (the sidechain is the rhythm)
    { name: 'pad', core: true, skip: ['race', 'build'], part: 'chords', inst: 'supersaw', center: 64, legato: 1.02,
      opts: { cutoff: 1500, detune: 20, a: 0.05, r: 0.4 }, bus: { gain: 0.55, reverb: 0.35, chorus: 0.3 } },
    { name: 'drums', enter: 0.12, skip: ['intro', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', clap: '....x.......x...', open: '..o...o...o...o.', closed: 'xgxxxgxxxgxxxgxx', rim: '...x......x..x..' },
                 ga1: { kick: 'x...x...x...x...', clap: '....x.......x...', closed: 'x.x.x.x.x.x.x.x.' },
                 race: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.', closed: 'xxxxxxxxxxxxxxxx' } },
      fill: { kick: 'x...x...x...x...', snare: '....x.x.xxxxXXXX' },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 150, end: 47, decay: 0.34, click: 0.45, drive: 0.9 } },
             clap: { inst: 'clap', gain: 0.8 }, snare: { inst: 'snare', gain: 0.55, opts: { decay: 0.12, freq: 2400 } }, rim: { inst: 'rim', gain: 0.35 },
             open: { inst: 'hat', gain: 0.6, opts: { freq: 8000 } }, closed: { inst: 'hat', gain: 0.28, opts: { freq: 9000 } } },
      bus: { gain: 0.95, reverb: 0.15 } },
    // the rolling electro bass on the off-beats; in the drops it growls (a wobble a dotted eighth long)
    { name: 'bass', enter: 0.1, skip: ['intro', 'breakdown', 'outro'], part: 'line', inst: 'electro', octave: 1,
      pattern: { default: '. . 1 . . . 1 . . . 1 . . . 8 .', race: '1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1' },
      opts: { cutoff: 520, env: 5, decay: 0.06, drive: 2.5, top: 3800 }, legato: 0.6, bus: { gain: 0.8, reverb: 0.05 } },
    { name: 'growl', enter: 0.4, only: ['drop', 'ff2', 'final', 'final2'], part: 'line', inst: 'electro', octave: 1, step: 0.5,
      pattern: '1 - - - 1 - 8 -', opts: { cutoff: 600, wobble: 2.75, drive: 3, top: 3500, env: 2 }, bus: { gain: 0.5, reverb: 0.1 } },
    // a squelching 16th arp
    { name: 'arp', enter: 0.45, skip: ['intro', 'breakdown', 'race', 'build'], part: 'line', inst: 'acid', octave: 4,
      pattern: '1 5 8 5 !10 8 5 8 1 5 8 5 !12 10 8 5', opts: { cutoff: 900, q: 12, env: 4, decay: 0.08, drive: 1 },
      bus: { gain: 0.35, reverb: 0.3, delay: 0.3, pan: 0.25 } },
    { name: 'stabs', enter: 0.6, only: ['drop', 'bal', 'final'], part: 'chords', inst: 'supersaw', center: 69, pattern: 'x..x..x...x..x..', legato: 0.25,
      opts: { cutoff: 2800, detune: 16, env: 5, snap: 0.07, drive: 1.2 }, bus: { gain: 0.4, reverb: 0.3, pan: -0.2 } },
    { name: 'choir', enter: 0.75, only: ['ff2', 'bal', 'breakdown', 'final2'], part: 'chords', inst: 'choir', center: 72, legato: 1,
      opts: { vowel: 'ah', a: 0.2, r: 0.6 }, bus: { gain: 0.4, reverb: 0.6 } },
    { name: 'top', enter: 0.85, only: ['drop', 'ff2', 'final', 'final2'], part: 'drums', pattern: { shake: 'x.xxx.xxx.xxx.xx', ride: 'x.x.x.x.x.x.x.x.' },
      kit: { shake: { inst: 'shaker', gain: 0.4 }, ride: { inst: 'ride', gain: 0.2 } }, bus: { gain: 0.6, reverb: 0.25, pan: 0.3 } },
  ],

  sections: {
    intro: { chords: 'D D A7 A7', lead: STABS, melody: 'D5+F#5 = = = = = . . | ~> ~ ~ ~ . . . . | E5+G5 = = = = = . . | ~< ~ ~ ~ . . . . | ' },
    ga1: { chords: `${GALOP_CHORDS} ${GALOP2_CHORDS}`, lead: FIDGET, melody: GALOP + GALOP2 },
    ff1: { chords: `${FF_CHORDS} ${FF2_CHORDS}`, lead: FIDGET, melody: FF + FF2 },               // fortissimo
    race: { chords: 'D,A7,D,A7 D,A7,D,A7 D A7', lead: STABS, melody: RACE, fx: { riser: 4, sweep: 4 } },
    drop: { chords: `${GALOP_CHORDS} ${GALOP2_CHORDS}`, lead: DIRTY, melody: GALOP + GALOP2, fx: { crash: true, impact: true } },
    ff2: { chords: `${FF_CHORDS} ${FF2_CHORDS}`, lead: ANTHEM, melody: FF_OCT + FF_OCT2, fx: { crash: true } },   // in octaves
    bal: { chords: BAL_CHORDS, lead: HOUSE, melody: BAL },                                          // the dancers' chorus
    breakdown: { chords: 'D D Bm Bm G A E7 A7', lead: STABS, melody: HELD, fx: { down: true } },
    build: { extends: 'race' },
    final: { extends: 'drop', transpose: 2 },                                                      // a step up
    final2: { extends: 'ff2', transpose: 2 },
    outro: {
      chords: 'D,A7,D,A7 D D D', lead: STABS, transpose: 2,
      melody: 'D6 A5 C#6 A5 D6 A5 C#6 A5 | D5+D6 = = = . . . . | ~> ~ ~ ~ . . . . | D5+F#5 = = = = = . . | ',
    },
  },
  form: ['intro', 'ga1', 'ff1', 'race', 'drop', 'ff2', 'bal', 'breakdown', 'build', 'final', 'final2', 'outro'],
};
