// Steamboat Bill: an old riverboat song, as Melbourne bounce. The chorus exactly as the 1910 sheet music has it
// (the Leighton Brothers, public domain), G major, 128 BPM, with BeatBoxed's own interludes between:
//   the steam whistle (saws sliding up into a chord) and turns; the chorus on the squeaky bounce lead over a
//   kick and claps; the deck (the player stabs the chords); a build (snare roll, the backing swept away, a riser);
//   the drop (the bouncing octave bass, shuffled hats, the lead with a fat octave under it); the chorus an octave
//   up; a breakdown of held whistles; a build; the last drop a step up.
// The chromatic notes (A#, D#, C#) are the black keys.
// Format: see DESIGN.md "Song files".

// the steam whistle: wide saws sliding up into the chord, voices behind
const WHISTLE = { inst: 'supersaw', opts: { cutoff: 4500, voices: 9, detune: 20, bend: -180, bendTime: 0.25, a: 0.05, r: 0.5 },
  with: [{ inst: 'choir', gain: 0.5, opts: { vowel: 'oo', a: 0.08, r: 0.5 } }] };
// the bounce lead: squeaky, rubbery, an octave of fat saw under it
const BOUNCE = { inst: 'bounce', opts: { dive: 7, q: 11 },
  with: [{ inst: 'bounce', octave: -1, gain: 0.5, opts: { dive: 12, q: 8, decay: 0.18 } }, { inst: 'supersaw', gain: 0.18, opts: { cutoff: 3000, env: 4, snap: 0.06, r: 0.1 } }] };
// an octave up: the squeak dives a whole octave
const HIGH = { inst: 'bounce', opts: { dive: 12, q: 12, decay: 0.12 },
  with: [{ inst: 'bounce', octave: -1, gain: 0.55, opts: { dive: 7, q: 9 } }, { inst: 'supersaw', octave: -1, gain: 0.2, opts: { cutoff: 3500, env: 4, snap: 0.06 } }] };
// the deck: chord stabs that bite
const STAB = { inst: 'supersaw', opts: { cutoff: 2800, voices: 9, detune: 18, env: 5, snap: 0.08, r: 0.12 },
  with: [{ inst: 'bounce', gain: 0.4, opts: { dive: 5, q: 9 } }] };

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
  genre: 'Melbourne bounce',
  vibe: 'Full steam down the river, whistle wide open',
  bpm: 128,
  key: 'G major',
  theme: { scene: 'skyline', hues: [35, 190], corona: 38 },
  duck: 0.5,
  mix: { room: 'plate', size: 1.8, wet: 0.7, glue: -16, pingpong: true, level: 0.92 },
  delay: { beats: 0.75, feedback: 0.3 },
  lead: { ...BOUNCE, bus: { reverb: 0.2, delay: 0.2 } },

  layers: [
    { name: 'pad', core: true, only: ['intro', 'v1', 'breakdown', 'outro'], part: 'chords', inst: 'supersaw', center: 62, legato: 1.02,
      opts: { cutoff: 1800, voices: 9, detune: 22, a: 0.1, r: 0.6 }, bus: { gain: 0.45, reverb: 0.5, lpMove: { intro: [500, 3000], breakdown: [600, 4000] } } },
    { name: 'drums', core: true, skip: ['intro', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', clap: '....x.......x...', snap: '..x...x...x...x.', open: '..o...o...o...o.', closed: 'x.xxx.xxx.xxx.xx' },
                 v1: { kick: 'x...x...x...x...', clap: '....x.......x...', closed: 'x.x.x.x.x.x.x.x.' },
                 deck: { kick: 'x...x...x...x...', clap: '....x.......x...', snap: '..x...x...x...x.', closed: 'x.xxx.xxx.xxx.xx' },
                 build: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.', closed: 'xxxxxxxxxxxxxxxx' } },
      fill: { kick: 'x...x...x...x...', snare: '....x.x.xxxxXXXX', tom: '............x.xx' },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 165, end: 50, decay: 0.26, click: 0.55, drive: 1 } },
             clap: { inst: 'clap', gain: 0.85 }, snap: { inst: 'rim', gain: 0.4 }, snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.1, freq: 3000 } },
             tom: { inst: 'tom', gain: 0.6, opts: { pitch: 180 } },
             open: { inst: 'hat', gain: 0.55, opts: { freq: 9000 } }, closed: { inst: 'hat', gain: 0.3, opts: { freq: 9500 } } },
      bus: { gain: 0.95, reverb: 0.12 } },
    // the bounce bass: off-beat octave jumps, rubbery
    { name: 'bass', core: true, skip: ['intro', 'breakdown', 'outro'], part: 'line', inst: 'bass', octave: 1,
      pattern: { default: '. . 8 . . . 1 . . . 8 . . 1 8 .', v1: '. . 1 . . . 1 . . . 1 . . . 1 .' },
      opts: { cutoff: 650, q: 7, blip: 6, sustain: 0.4, drive: 1.2 }, legato: 0.6, bus: { gain: 0.85, reverb: 0.04 } },
    { name: 'sub', enter: 0.2, only: ['drop', 'drop2', 'final'], part: 'line', inst: 'sub', octave: 1, step: 0.5, pattern: '1 - - - 1 - - -',
      opts: { a: 0.01 }, bus: { gain: 0.5, reverb: 0 } },
    // a squeaky counter-riff in the drops' gaps
    { name: 'squeaks', enter: 0.45, only: ['deck', 'drop', 'drop2', 'final'], part: 'line', inst: 'bounce', octave: 5,
      pattern: '. . . . . . . . . . . . 5 . 8 .', opts: { dive: 12, q: 12, decay: 0.08 }, bus: { gain: 0.35, reverb: 0.25, delay: 0.35, pan: 0.3 } },
    { name: 'stabs', enter: 0.6, only: ['drop', 'final'], part: 'chords', inst: 'supersaw', center: 67, pattern: '..x...x...x..x..', legato: 0.25,
      opts: { cutoff: 2600, env: 5, snap: 0.07 }, bus: { gain: 0.35, reverb: 0.25, pan: -0.25 } },
    { name: 'choir', enter: 0.75, only: ['drop2', 'breakdown'], part: 'chords', inst: 'choir', center: 70, legato: 1,
      opts: { vowel: 'ah', a: 0.15, r: 0.5 }, bus: { gain: 0.4, reverb: 0.6 } },
    { name: 'shaker', enter: 0.85, only: ['drop', 'drop2', 'final'], part: 'drums', pattern: { shake: 'x.xxx.xxx.xxx.xx' },
      kit: { shake: { inst: 'shaker', gain: 0.4 } }, bus: { gain: 0.55, reverb: 0.1, pan: 0.35 } },
  ],

  sections: {
    intro: { chords: 'G G D7 D7', lead: WHISTLE, melody: 'B4+D5 = = = = = . . | ~> ~ ~ ~ . . . . | A4+C5 = = = = = . . | ~< ~ ~ ~ . . . . | ' },
    v1: { chords: CH_CHORDS, lead: BOUNCE, melody: CH },
    deck: { chords: 'G C G D7 G C D7 G', lead: STAB, melody: DECK },
    build: {
      chords: 'G C G D7', lead: BOUNCE, fx: { riser: 4, sweep: 4 },
      melody: 'B4 . *A#4 B4 . . D5 . | C5 . B4 C5 . . E5 . | B4 . *A#4 B4 . . D5 . | A4 . A4 . A4 A4 A4 A4 | ',
    },
    drop: { chords: CH_CHORDS, lead: BOUNCE, melody: CH_BIG, fx: { crash: true, impact: true } },
    drop2: { chords: CH_CHORDS, lead: HIGH, melody: CH_UP, fx: { crash: true } },
    breakdown: { chords: 'G G D7 D7 G C D7 G', lead: WHISTLE, melody: WHISTLES, fx: { down: true } },
    build2: { extends: 'build' },
    final: { extends: 'drop', transpose: 2 },
    outro: {
      chords: 'A7,D7 G G G', lead: BOUNCE, transpose: 2,
      melody: 'E5 *D#5 E5 *C#5 D5 B4 A4 G4 | B4 G4 A4 G4 = = . . | ~> ~ ~ ~ . . . . | B4+D5 = = = = = . . | ',
    },
  },
  form: ['intro', 'v1', 'deck', 'build', 'drop', 'drop2', 'breakdown', 'build2', 'final', 'outro'],
};
