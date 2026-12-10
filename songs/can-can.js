// Can-Can: the galop from Orpheus in the Underworld, as hardstyle. Offenbach's tunes exactly as his score has them
// (Orphée aux enfers, 1858, public domain; the Galop infernal from the Bote & Bock vocal score), D major, 150 BPM.
// His bars are 2/4: two of them make a bar here, and his eighths are the chart's eighths.
//   the galop's first notes as wide saw hits, with turns, over a filtered pad; the galop on a euphoric saw lead over the kick and its reverse
//   bass; his fortissimo strain; the race (the kick rolling faster, a snare roll, the backing swept away); the drop
//   (the galop on the screech); the fortissimo strain in octaves on the anthem saw; the dancers' chorus
//   ("Ce bal est original") sung over a half-time kick; a breakdown (the galop in long notes, with turns); a build; both again, a step up.
// The chromatic notes (G# in the strain, C natural in the chorus) are the black keys. His grace notes are left to
// the band, and so are the chorus's low pickups (they would stretch the chart past the sixteen keys).
// Format: see DESIGN.md "Song files".

export const HITS = { inst: 'supersaw', opts: { cutoff: 3200, voices: 11, detune: 24, env: 4, snap: 0.1, sub: 0.3, r: 0.4 },
  with: [{ inst: 'choir', gain: 0.4, opts: { vowel: 'ah', a: 0.02, r: 0.4 } }] };
// the euphoric lead: eleven wide saws, a plucked saw an octave up sparkling on top
export const EUPHORIC = { inst: 'supersaw', opts: { cutoff: 5200, voices: 11, detune: 26, env: 1.6, r: 0.25 },
  with: [{ inst: 'supersaw', octave: 1, gain: 0.3, opts: { cutoff: 3000, env: 7, snap: 0.05, r: 0.1 } }] };
// the drop: the screech, fattened an octave down, a saw keeping the pitch clear
export const SCREECH = { inst: 'screech', opts: { bend: 300, sweep: 2800, drive: 2.5 }, sparkle: false,
  with: [{ inst: 'screech', octave: -1, gain: 0.45, opts: { bend: 200, sweep: 1800, drive: 2.2 } }, { inst: 'supersaw', gain: 0.3, opts: { cutoff: 5000, detune: 20 } }] };
export const ANTHEM = { inst: 'supersaw', opts: { cutoff: 6500, voices: 11, detune: 28, env: 1.5, drive: 1.3, sub: 0.25, r: 0.3 },
  with: [{ inst: 'screech', octave: -1, gain: 0.25, opts: { bend: 150, sweep: 2000 } }, { inst: 'choir', gain: 0.3, opts: { vowel: 'ah', a: 0.02, r: 0.3 } }] };
// the dancers' chorus, sung: voices with a saw under
const CHANT = { inst: 'choir', opts: { vowel: 'ah', a: 0.02, r: 0.3 },
  with: [{ inst: 'supersaw', gain: 0.5, opts: { cutoff: 4000, voices: 9, env: 3, snap: 0.08 } }, { inst: 'choir', octave: -1, gain: 0.5, opts: { vowel: 'oo', a: 0.03, r: 0.3 } }] };

// The galop (his eight bars, two to a bar here), the second time with its second ending
export const GALOP = 'A4 E5 E5 F#5 E5 D5 D5 F#5 | G5 B5 D6 B5 B5 A5 A5 - | B5 D5 D5 B5 A5 D5 D5 F#5 | F#5 E5 F#5 E5 F#5 E5 F#5 E5 | ';
export const GALOP2 = 'A4 E5 E5 F#5 E5 D5 D5 F#5 | G5 B5 D6 B5 B5 A5 A5 - | B5 D5 D5 B5 A5 D5 D5 F#5 | F#5 E5 F#5 E5 E5 D5 D5 - | ';
const GALOP_CHORDS = 'A7,D G,D A7,D E7,A', GALOP2_CHORDS = 'A7,D G,D A7,D E7,D';
// his fortissimo strain, first ending and second
export const FF = 'F#6 - D6 - B5 - A5 - | A5 E5 F#5 G5 F#5 E5 D5 - | F#6 - D6 - B5 - ^A5 - | *G#5 ^A5 B5 C#6 E6 D6 D6 - | ';
export const FF2 = 'F#6 - D6 - B5 - A5 - | A5 E5 F#5 G5 F#5 E5 D5 - | F#6 - D6 - B5 - A5 - | *G#5 A5 B5 C#6 D6 A5 C#6 A5 | ';
// in octaves (the drops: both hands)
export const FF_OCT = 'F#5+F#6 - D5+D6 - B4+B5 - A4+A5 - | A5 E5 F#5 G5 F#5 E5 D5 - | F#5+F#6 - D5+D6 - B4+B5 - A4+A5 - | *G#5 A5 B5 C#6 E6 D6 D5+D6 = | ';
export const FF_OCT2 = 'F#5+F#6 - D5+D6 - B4+B5 - A4+A5 - | A5 E5 F#5 G5 F#5 E5 D5 - | F#5+F#6 - D5+D6 - B4+B5 - A4+A5 - | *G#5 A5 B5 C#6 D5+D6 = = = | ';
const FF_CHORDS = 'D,D,Bm,A A7,D D,D,Bm,A E7,A7', FF2_CHORDS = 'D,D,Bm,A A7,D D,D,Bm,A E7,D';
// the dancers' chorus, "Ce bal est original" (G major inside D: the C naturals are black)
const BAL = 'G4 = = = A4 *C5 B4 A4 | D5 - D5 - D5 E5 B4 *C5 | A4 - A4 - A4 *C5 B4 A4 | G4 G5 F#5 E5 D5 *C5 B4 A4 | '
          + 'G4 = = = A4 *C5 B4 A4 | D5 - D5 - D5 E5 B4 *C5 | A4 - A4 - A4 *C5 B4 A4 | G4 D5 A4 B4 G4 = = . | ';
const BAL_CHORDS = 'G,D7 G D7 G,D7 G,D7 G D7 G,D7,G,G';
// the race into the drop: his repeated D-A-C#-A, then BeatBoxed's drum-roll of Ds
// the galop in long notes (the breakdown)
const GALOP_LONG = 'A4 = = = E5 = = = | F#5 = = = E5 = = = | D5 = = = F#5 = . . | ~> ~ ~ ~ . . . . | '
                 + 'G5 = = = B5 = = = | D6 = = = B5 = = = | A5 = = = = = . . | ~< ~ ~ ~ . . . . | ';
export const RACE = 'D6 A5 C#6 A5 D6 A5 C#6 A5 | D6 A5 C#6 A5 D6 A5 C#6 A5 | D5 . D5 D5 . D5 D5 . | D5 D5 D5 D5 D5 D5 D5 D5 | ';

export default {
  format: 1,
  id: 'can-can',
  title: 'Can-Can',
  after: 'Jacques Offenbach, Orpheus in the Underworld (1858)',
  drums: 'tr909',
  genre: 'Hardstyle',
  vibe: 'High kicks under the strobes, the galop never stops',
  bpm: 150,
  key: 'D major',
  theme: { scene: 'eclipse', hues: [330, 50], corona: 345 },
  duck: 0.6,
  mix: { room: 'hall', size: 3, wet: 0.85, glue: -14, ratio: 3, pingpong: true, level: 1.2 },
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { ...EUPHORIC, bus: { gain: 0.9, reverb: 0.3, delay: 0.25 } },

  layers: [
    { name: 'pad', core: true, skip: ['race', 'build'], part: 'chords', inst: 'supersaw', center: 64, legato: 1.02,
      opts: { cutoff: 1600, voices: 9, detune: 22, a: 0.08, r: 0.5 },
      bus: { gain: 0.42, reverb: 0.45, lpMove: { intro: [400, 3500], breakdown: [500, 5000], outro: [3000, 400] } } },
    // the kick and its reverse bass, the hardstyle engine
    { name: 'kick', core: true, skip: ['intro', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', rev: '..x...x...x...x.' },
                 bal: { kick: 'x.......x.......' },
                 race: { kick: 'x.x.x.x.x.x.x.x.' } },
      fill: { default: { kick: 'x...x...x...x...', rev: '..x...x...x.....' }, race: { kick: 'xxxxxxxxxxxxxxxx' } },
      kit: { kick: { inst: 'hardkick', gain: 1, opts: { note: 73.4, decay: 0.36, drive: 2.5 } },
             rev: { inst: 'revbass', gain: 0.8, opts: { note: 73.4, len: 0.17, drive: 2.2 } } },
      bus: { gain: 0.9, reverb: 0.06 } },
    { name: 'tops', enter: 0.15, skip: ['intro', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { clap: '....x.......x...', open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.' },
                 race: { snare: 'x.x.x.x.x.x.x.x.', closed: 'xxxxxxxxxxxxxxxx' } },
      fill: { snare: '....x.x.xxxxXXXX' },
      kit: { clap: { inst: 'clap', gain: 0.7 }, snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.12, freq: 2600 } },
             open: { inst: 'hat', gain: 0.5, opts: { freq: 8500 } }, closed: { inst: 'hat', gain: 0.25, opts: { freq: 9500 } } },
      bus: { gain: 0.9, reverb: 0.2 } },
    // a euphoric sixteenth arp
    { name: 'arp', enter: 0.35, only: ['ga1', 'ff1', 'ff2', 'bal', 'final2'], part: 'line', inst: 'supersaw', octave: 4,
      pattern: '1 5 8 5 10 8 5 8 1 5 8 5 12 10 8 5', opts: { cutoff: 2200, voices: 5, detune: 14, env: 5, snap: 0.04, r: 0.08 },
      bus: { gain: 0.3, reverb: 0.35, delay: 0.3, pan: 0.2 } },
    { name: 'stabs', enter: 0.55, only: ['drop', 'final'], part: 'chords', inst: 'supersaw', center: 69, pattern: '..x...x...x...x.', legato: 0.25,
      opts: { cutoff: 3000, voices: 9, env: 4, snap: 0.07 }, bus: { gain: 0.32, reverb: 0.3, pan: -0.2 } },
    { name: 'choir', enter: 0.7, only: ['ff2', 'bal', 'breakdown', 'final2'], part: 'chords', inst: 'choir', center: 72, legato: 1,
      opts: { vowel: 'ah', a: 0.2, r: 0.6 }, bus: { gain: 0.4, reverb: 0.6 } },
    { name: 'ride', enter: 0.85, only: ['drop', 'ff2', 'final', 'final2'], part: 'drums', pattern: { ride: 'x.x.x.x.x.x.x.x.' },
      kit: { ride: { inst: 'ride', gain: 0.2 } }, bus: { gain: 0.55, reverb: 0.25, pan: 0.3 } },
  ],

  sections: {
    intro: { chords: 'A7 A7 A7 D', lead: HITS, melody: 'A4 = = = E5 = = = | F#5 = = = E5 = . . | ~> ~ ~ ~ . . . . | D5 = = = = = . . | ' },
    ga1: { chords: `${GALOP_CHORDS} ${GALOP2_CHORDS}`, lead: EUPHORIC, melody: GALOP + GALOP2 },
    ff1: { chords: `${FF_CHORDS} ${FF2_CHORDS}`, lead: EUPHORIC, melody: FF + FF2 },
    race: { chords: 'D,A7,D,A7 D,A7,D,A7 D A7', lead: HITS, melody: RACE, fx: { riser: 4, sweep: 4 } },
    drop: { chords: `${GALOP_CHORDS} ${GALOP2_CHORDS}`, lead: SCREECH, melody: GALOP + GALOP2, fx: { crash: true, impact: true } },
    ff2: { chords: `${FF_CHORDS} ${FF2_CHORDS}`, lead: ANTHEM, melody: FF_OCT + FF_OCT2, fx: { crash: true } },
    bal: { chords: BAL_CHORDS, lead: CHANT, melody: BAL },
    breakdown: { chords: 'A7 D D D G G D D', lead: HITS, melody: GALOP_LONG, fx: { down: true } },
    build: { extends: 'race' },
    final: { extends: 'drop', transpose: 2 },
    final2: { extends: 'ff2', transpose: 2 },
    outro: {
      chords: 'D,A7,D,A7 D D D', lead: HITS, transpose: 2,
      melody: 'D6 A5 C#6 A5 D6 A5 C#6 A5 | D5+D6 = = = . . . . | ~> ~ ~ ~ . . . . | D5+F#5 = = = = = . . | ',
    },
  },
  form: ['intro', 'ga1', 'ff1', 'race', 'drop', 'ff2', 'bal', 'breakdown', 'build', 'final', 'final2', 'outro'],
};
