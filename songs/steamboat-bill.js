// Steamboat Bill: an old riverboat song, as electro swing. The chorus exactly as the 1910 sheet music has it
// (the Leighton Brothers, public domain), G major, 120 BPM, with BeatBoxed's own interludes between:
//   a steam whistle and turns; the chorus as an old 78 (a Harmon-muted trumpet over a two-beat band, all of it
//   through a gramophone's band and crackle); the record gives way to the club: a clarinet over a walking bass and
//   the four-on-the-floor; the deck (the player plays horn chords); a filter-sweep build with scratches; the drop
//   (pumping house bass, swung hats, chopped piano, a horn section, the tune on open trumpets); the chorus an
//   octave up on clarinet and wah trumpet; a breakdown back on the old record; a build; the last drop a step up.
// The chromatic notes (A#, D#, C#) are the black keys.
// Format: see DESIGN.md "Song files".

// the old 78: a muted trumpet, a clarinet under it, through the gramophone
const MUTED = { inst: 'trumpet', opts: { mute: 'harmon', vibrato: 16 }, bus: { lofi: [380, 4200], crush: 10, reverb: 0.3, delay: 0.15 },
  with: [{ inst: 'clarinet', octave: -1, gain: 0.35, opts: { dark: 0.5 } }] };
// the steam whistle: open horns and voices in a chord, scooping up
const WHISTLE = { inst: 'trumpet', opts: { a: 0.06, r: 0.4, scoop: 120, vibrato: 20 }, bus: { lofi: [300, 5200], reverb: 0.5, delay: 0.25 },
  with: [{ inst: 'choir', gain: 0.6, opts: { vowel: 'oo', a: 0.08, r: 0.4 } }, { inst: 'clarinet', octave: 1, gain: 0.3 }] };
const CLARINET = { inst: 'clarinet', opts: { vibrato: 10, dark: 0.15 }, bus: { reverb: 0.35, delay: 0.25 },
  with: [{ inst: 'trumpet', octave: -1, gain: 0.4, opts: { mute: 'wah' } }, { inst: 'keys', gain: 0.25, opts: { r: 0.3 } }] };
// the drop: open trumpets in octaves, a trombone-ish brass under, a clarinet on top, a modern saw for the size
const HORNS = { inst: 'trumpet', opts: { vibrato: 10 },
  with: [{ inst: 'trumpet', octave: -1, gain: 0.55, opts: { scoop: 40 } }, { inst: 'brass', octave: -1, gain: 0.35, opts: { cutoff: 2400, r: 0.1 } },
         { inst: 'clarinet', octave: 1, gain: 0.2 }, { inst: 'supersaw', gain: 0.25, opts: { cutoff: 4200, detune: 14, drive: 0.6 } }] };
const STAB = { inst: 'trumpet', opts: { a: 0.01, r: 0.1, scoop: 30 },      // the deck: the player's horn chords
  with: [{ inst: 'brass', gain: 0.5, opts: { cutoff: 3200, a: 0.01, r: 0.1 } }, { inst: 'piano', gain: 0.4, opts: { gain: 0.8 } },
         { inst: 'trumpet', octave: -1, gain: 0.35, opts: { mute: 'wah' } }] };
// the clarinet an octave up, the wah trumpet answering under it
const HIGH = { inst: 'clarinet', opts: { vibrato: 12, dark: 0 }, bus: { reverb: 0.35, delay: 0.3 },
  with: [{ inst: 'trumpet', octave: -1, gain: 0.5, opts: { mute: 'wah' } }, { inst: 'supersaw', octave: -1, gain: 0.18, opts: { cutoff: 3500, detune: 12 } }] };

// The chorus, as the 1910 score has it (each of its quarter notes is a beat: two eighth steps)
const CH = '*A#4 B4 - G4 - A4 - *A#4 | B4 *A#4 B4 *A#4 B4 D5 = = | *A#4 B4 - G4 - - - A4 | C5 D5 C5 A4 F#4 = = = | '
         + '*A#4 B4 - G4 - - - B4 | D5 E5 D5 B4 G4 = = = | E5 *D#5 E5 *C#5 D5 B4 A4 G4 | B4 G4 A4 G4 = = = . | ';
// the same with held chords at each phrase end (the drops)
const CH_BIG = '*A#4 B4 - G4 - A4 - *A#4 | B4 *A#4 B4 *A#4 B4 G4+D5 = = | *A#4 B4 - G4 - - - A4 | C5 D5 C5 A4 F#4+C5 = = = | '
             + '*A#4 B4 - G4 - - - B4 | D5 E5 D5 B4 G4+B4 = = = | E5 *D#5 E5 *C#5 D5 B4 A4 G4 | B4 G4 A4 G4+D5 = = = . | ';
// and an octave up (the clarinet)
const CH_UP = '*A#5 B5 - G5 - A5 - *A#5 | B5 *A#5 B5 *A#5 B5 D6 = = | *A#5 B5 - G5 - - - A5 | C6 D6 C6 A5 F#5 = = = | '
            + '*A#5 B5 - G5 - - - B5 | D6 E6 D6 B5 G5 = = = | E6 *D#6 E6 *C#6 D6 B5 A5 G5 | B5 G5 A5 G5 = = = . | ';
const CH_CHORDS = 'G G G D7 G G A7,D7 G';
// the deck (BeatBoxed's own): horn chords, a stab and a push
const DECK = 'G4+B4 - . G4+B4 . . G4+B4 . | C5+E5 - . C5+E5 . . C5+E5 . | B4+D5 - . B4+D5 . . A4+C5 . | A4+C5 = = = . . . . | '
           + 'G4+B4 - . G4+B4 . . G4+B4 . | C5+E5 - . C5+E5 . . C5+E5 . | A4+C5 - . A4+C5 . . F#4+C5 . | G4+B4 = = = . . . . | ';
// the steam whistle (a whistle is a chord), held, and the turns between
const WHISTLES = 'B4+D5 = = = = = . . | ~> ~ ~ ~ . . . . | A4+C5 = = = = = . . | ~< ~ ~ ~ . . . . | '
               + 'B4+D5 = = = = = . . | C5+E5 = = = = = . . | A4+C5 = = = = = . . | ~> ~ ~ ~ . . . . | ';

export default {
  format: 1,
  id: 'steamboat-bill',
  title: 'Steamboat Bill',
  after: 'The Leighton Brothers, Steamboat Bill (1910)',
  genre: 'Electro swing',
  vibe: 'Full steam down the river, whistle wide open',
  bpm: 120,
  key: 'G major',
  swing: 0.3,
  theme: { scene: 'skyline', hues: [35, 190], corona: 38 },
  duck: 0.4,
  delay: { beats: 0.75, feedback: 0.3 },
  lead: { ...HORNS, bus: { reverb: 0.3, delay: 0.2 } },

  layers: [
    // the old record, always turning
    { name: 'crackle', core: true, part: 'drums', pattern: { crackle: 'x...x...x...x...' },
      kit: { crackle: { inst: 'crackle', gain: 0.55 } }, bus: { gain: 0.45 } },
    // the 78's band: a slapped upright and a banjo in two-beat, brushes, all through the gramophone
    { name: 'oldbass', core: true, only: ['intro', 'v1', 'breakdown', 'outro'], part: 'line', inst: 'upright', octave: 2, step: 0.5,
      pattern: '1 . 5, . 1 . 5, .', opts: { bright: 0.4, decay: 0.8 }, legato: 0.8, bus: { gain: 1.1, lofi: [180, 3600], crush: 10, reverb: 0.2 } },
    { name: 'oldbanjo', core: true, only: ['intro', 'v1', 'breakdown', 'outro'], part: 'chords', inst: 'guitar', center: 62, pattern: '..x...x...x...x.',
      legato: 0.5, opts: { bright: 1, decay: 0.35, gain: 0.55 }, bus: { gain: 0.55, lofi: [400, 4200], crush: 10, reverb: 0.25, pan: -0.25 } },
    { name: 'brushes', enter: 0.1, only: ['v1', 'breakdown'], part: 'drums', pattern: { brush: '..x.g.x.g.x.g.x.' },
      kit: { brush: { inst: 'snare', gain: 0.35, opts: { decay: 0.3, freq: 3500 } } }, bus: { gain: 0.6, lofi: [500, 4500], reverb: 0.2, pan: 0.2 } },
    // the club: a walking upright, then a pumping house bass
    { name: 'walk', core: true, only: ['v2', 'deck'], part: 'line', inst: 'upright', octave: 2, step: 0.5,
      pattern: '1 . 3 . 5 . 7 . 8 . 5 . 3 . 5 .', opts: { bright: 0.45, decay: 0.9 }, legato: 0.85, bus: { gain: 1.2, reverb: 0.1 } },
    { name: 'housebass', core: true, only: ['build', 'drop', 'drop2', 'build2', 'final'], part: 'line', inst: 'bass', octave: 1,
      pattern: '1 . 8 . 1 . 8 . 1 . 8 . 5 . 8 .', opts: { cutoff: 520, q: 5, blip: 4, sustain: 0.5, drive: 1 }, legato: 0.7, bus: { gain: 0.85, reverb: 0.05 } },
    { name: 'drums', enter: 0.15, skip: ['intro', 'v1', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', clap: '....x.......x...', snare: '....x.......x...', closed: 'xgxgxgxgxgxgxgxg', open: '..o...o...o...o.' },
                 v2: { kick: 'x...x...x...x...', snare: '....x.......x...', closed: 'x.xgx.xgx.xgx.xg' },
                 deck: { kick: 'x...x...x...x...', clap: '....x.......x...', rim: '..x.....x.x...x.', closed: 'xgxgxgxgxgxgxgxg' },
                 build: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.', closed: 'xgxgxgxgxgxgxgxg' } },
      fill: { kick: 'x...x...x...x...', snare: '........x.xxxxXX' },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 140, end: 48, decay: 0.32, click: 0.35, drive: 0.8 } },
             clap: { inst: 'clap', gain: 0.75 }, snare: { inst: 'snare', gain: 0.45, opts: { decay: 0.14, freq: 2600 } }, rim: { inst: 'rim', gain: 0.45 },
             open: { inst: 'hat', gain: 0.55, opts: { freq: 8500 } }, closed: { inst: 'hat', gain: 0.32, opts: { freq: 9000 } } },
      bus: { gain: 0.95, reverb: 0.18 } },
    // chopped piano on the off-beats, a little dusty
    { name: 'piano', enter: 0.3, only: ['v2', 'deck', 'drop', 'drop2', 'final'], part: 'chords', inst: 'piano', center: 64,
      pattern: '..x...x...x.x...', legato: 0.3, opts: { gain: 0.8, r: 0.12 }, bus: { gain: 0.55, lofi: [250, 7500], reverb: 0.3, pan: -0.2 } },
    // the horn section's stabs, and its swells under the long notes
    { name: 'section', enter: 0.5, only: ['deck', 'drop', 'drop2', 'final'], part: 'chords', inst: 'trumpet', center: 67,
      pattern: { default: '..x...x.....x.x.', deck: '......x.......x.' }, legato: 0.3, opts: { a: 0.01, r: 0.08, scoop: 30, vibrato: 0 },
      bus: { gain: 0.5, reverb: 0.3, pan: 0.25 } },
    { name: 'bones', enter: 0.6, only: ['drop', 'final'], part: 'chords', inst: 'brass', center: 55, pattern: 'x-------x-------', legato: 0.9,
      opts: { cutoff: 1800, a: 0.08, r: 0.2 }, bus: { gain: 0.4, reverb: 0.3, pan: -0.25 } },
    { name: 'choir', enter: 0.75, only: ['drop2', 'breakdown'], part: 'chords', inst: 'choir', center: 70, legato: 1,
      opts: { vowel: 'oo', a: 0.2, r: 0.6 }, bus: { gain: 0.45, reverb: 0.6, lofi: [250, 6000] } },
    { name: 'shaker', enter: 0.85, only: ['drop', 'drop2', 'final'], part: 'drums', pattern: { shake: 'x.xxx.xxx.xxx.xx' },
      kit: { shake: { inst: 'shaker', gain: 0.4 } }, bus: { gain: 0.6, reverb: 0.1, pan: 0.35 } },
  ],

  sections: {
    intro: { chords: 'G G D7 D7', lead: WHISTLE, melody: 'B4+D5 = = = = = . . | ~> ~ ~ ~ . . . . | A4+C5 = = = = = . . | ~< ~ ~ ~ . . . . | ' },
    v1: { chords: CH_CHORDS, lead: MUTED, melody: CH },                   // the old 78
    v2: { chords: CH_CHORDS, lead: CLARINET, melody: CH, fx: { scratch: true } },   // the club takes over
    deck: { chords: 'G C G D7 G C D7 G', lead: STAB, melody: DECK },        // horn chords
    build: {
      chords: 'G C G D7', lead: HORNS, fx: { riser: 4, sweep: 4, scratch: true },
      melody: 'B4 . *A#4 B4 . . D5 . | C5 . B4 C5 . . E5 . | B4 . *A#4 B4 . . D5 . | A4 . A4 . A4 A4 A4 A4 | ',
    },
    drop: { chords: CH_CHORDS, lead: HORNS, melody: CH_BIG, fx: { crash: true, impact: true } },
    drop2: { chords: CH_CHORDS, lead: HIGH, melody: CH_UP, fx: { crash: true } },   // an octave up
    breakdown: { chords: 'G G D7 D7 G C D7 G', lead: WHISTLE, melody: WHISTLES, fx: { down: true } },   // back on the record
    build2: { extends: 'build' },
    final: { extends: 'drop', transpose: 2 },                             // a step up
    outro: {
      chords: 'A7,D7 G G G', lead: MUTED, transpose: 2,
      melody: 'E5 *D#5 E5 *C#5 D5 B4 A4 G4 | B4 G4 A4 G4 = = . . | ~> ~ ~ ~ . . . . | B4+D5 = = = = = . . | ',
    },
  },
  form: ['intro', 'v1', 'v2', 'deck', 'build', 'drop', 'drop2', 'breakdown', 'build2', 'final', 'outro'],
};
