// Habanera: Carmen's entrance, as moombahton. Bizet's opening phrase exactly as he wrote it (Carmen, Act I,
// "L'amour est un oiseau rebelle", 1875, public domain), D minor, 108 BPM, with the cello's habanera bass under it,
// the bass rhythm moombahton's own dembow grew out of. Only Bizet's notes, turned up each time round:
//   the cello alone; the phrase on a muted trumpet over congas; again through a talk box as the dembow kicks in;
//   a build (the phrase's first notes, faster and faster); the drop (a squealing Dutch-house lead, the cello's line
//   on an 808, stabs on the dembow); the second drop an octave down on a wobbling growl over tribal toms; a
//   breakdown on a Spanish guitar with castanets; a build; the last drop with horns, a choir and the phrase an
//   octave up.
// His 2/4 bar is two beats; each of his sixteenths is a step (step: 0.25). The triplets are bent straight into
// the dembow's sixteenths and the little turn on F is left out: style and rhythm, never notes. The chromatic notes
// (C#, B, G#) are the black keys.
// Format: see DESIGN.md "Song files".

// Carmen, smoky: a harmon-muted trumpet, a clarinet under it
const MUTED = { inst: 'trumpet', opts: { mute: 'harmon', scoop: 90, vibrato: 18 }, sparkle: false,
  with: [{ inst: 'clarinet', octave: -1, gain: 0.3, opts: { dark: 0.6 } }] };
// Carmen through a talk box (the vocal-chop voice), a saw behind it
const TALK = { inst: 'talkbox', opts: { from: 'ah', to: 'oo', glide: 0.08 }, sparkle: false,
  with: [{ inst: 'supersaw', gain: 0.22, opts: { cutoff: 2600, voices: 5, detune: 10, r: 0.1 } }, { inst: 'talkbox', octave: -1, gain: 0.3, opts: { from: 'oh', to: 'ah' } }] };
// the drop: the Dutch-house squeal (a screech bending up into each note), a stab and brass under it
const SQUEAL = { inst: 'screech', opts: { bend: 160, sweep: 2600, drive: 1.6 }, sparkle: false,
  with: [{ inst: 'supersaw', gain: 0.3, opts: { cutoff: 3600, voices: 7, detune: 16, env: 4, snap: 0.07, r: 0.12 } },
         { inst: 'brass', octave: -1, gain: 0.3, opts: { cutoff: 2400, a: 0.02, r: 0.2 } }] };
// an octave down: a wobbling growl (moombahcore), the squeal an octave up, quiet
const GROWL = { inst: 'wub', opts: { wubs: 2, lo: 300, hi: 2600, fm: 1.2, drive: 1.4, sub: 0.3 }, sparkle: false,
  with: [{ inst: 'screech', octave: 1, gain: 0.25, opts: { bend: 120, sweep: 2200, drive: 1.2 } }] };
// the breakdown: a Spanish guitar, the choir
const GUITAR = { inst: 'guitar', opts: { bright: 0.55, decay: 1.6, drive: 0, gain: 1 }, bus: { reverb: 0.55, delay: 0.25 }, sparkle: false,
  with: [{ inst: 'choir', gain: 0.35, opts: { vowel: 'ah', a: 0.15, r: 0.8 } }] };

// Bizet's phrase: r4 d8 cis | (c c c)3 b bes | a8 a16 a gis8 g | (f g f) e16 f g8 f | e8 ...
// Two of his bars to one of ours. `start`: the rest he opens on, or the E the last phrase ended on.
const PHRASE = (start) => `${start} . . . D5 . *C#5 . C5 . C5 C5 *B4 . Bb4 . | A4 . A4 A4 *G#4 . G4 . F4 . E4 F4 G4 . F4 . | `;
const THEME = (start) => PHRASE(start) + PHRASE('E4');                    // the phrase twice, as Carmen sings it
const PHRASE_UP = 'E5 . . . D6 . C#6 . C6 . C6 C6 B5 . Bb5 . A5 . A5 A5 G#5 . G5 . F5 . E5 F5 G5 . F5 .';   // (the horns, an octave up)
const PHRASE_LOW = (start) => `${start} . . . D4 . *C#4 . C4 . C4 C4 *B3 . Bb3 . | A3 . A3 A3 *G#3 . G3 . F3 . E3 F3 G3 . F3 . | `;
const THEME_LOW = (start) => PHRASE_LOW(start) + PHRASE_LOW('E3');
// the stabs: every note short, the player stabbing the tune (the same notes, chopped)
const CHORDS = 'Dm A7,Dm Dm A7,Dm';
// the cello's habanera: d8 r16 a16 f8 a8, every bar of his
const CELLO = 'D2 . . A1 F2 . A1 .';
// the phrase in long notes (the breakdown, in eighths): the chromatic fall, held
const LONG = `D5 = = = *C#5 = = = | C5 = = = *B4 = = = | Bb4 = = = A4 = . . | ~> ~ ~ ~ . . . . |
              A4 = *G#4 = G4 = = = | F4 = E4 = F4 = G4 = | F4 = = = = = . . | ~< ~ ~ ~ . . . . | `;

export default {
  format: 1,
  id: 'habanera',
  title: 'Habanera',
  after: 'Georges Bizet, Carmen (1875)',
  genre: 'Moombahton',
  vibe: 'Seville after dark, a red rose and a dembow',
  bpm: 108,
  key: 'D minor',
  theme: { scene: 'eclipse', hues: [350, 28], corona: 12 },
  duck: 0.5,
  mix: { room: 'plate', size: 1.7, wet: 0.65, glue: -16, pingpong: true, level: 0.7 },
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { ...SQUEAL, bus: { gain: 0.85, reverb: 0.25, delay: 0.2 } },

  layers: [
    // Bizet's own bass: the cello, plucked, all the way through
    { name: 'cello', core: true, part: 'riff', inst: 'upright', step: 0.25, legato: 0.9, pattern: CELLO,
      opts: { bright: 0.35, decay: 0.9 }, bus: { gain: 0.8, reverb: 0.15 } },
    { name: 'strings', core: true, only: ['intro', 'theme', 'theme2', 'breakdown', 'outro'], part: 'chords', inst: 'strings', center: 62, legato: 1.02,
      opts: { a: 0.4, r: 0.8, cutoff: 3000, vibrato: 3 }, bus: { gain: 0.42, reverb: 0.5, lpMove: { intro: [500, 2500] } } },
    // congas and claves, the habanera in the hands
    { name: 'hands', core: true, skip: ['intro', 'build', 'build2', 'outro'], part: 'drums',
      pattern: { lo: 'x..x....x..x....', hi: '....x.x.....x.xx', clave: '...x..x....x..x.' },
      kit: { lo: { inst: 'conga', gain: 0.45, opts: { pitch: 180 } }, hi: { inst: 'conga', gain: 0.4, opts: { pitch: 280, slap: true } },
             clave: { inst: 'rim', gain: 0.35 } },
      bus: { gain: 0.7, reverb: 0.2, pan: 0.2 } },
    // the dembow: the kick on every beat, the snare on the habanera's offbeats
    { name: 'dembow', enter: 0.15, skip: ['intro', 'theme', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x...x...x...x...', snare: '...x..x....x..x.', hat: '..x...x...x...x.' },
                 theme2: { kick: 'x.......x.......', snare: '...x..x....x..x.' },
                 build: { kick: 'x...x...x...x...', snare: 'x.x.x.x.x.x.x.x.', hat: 'xxxxxxxxxxxxxxxx' } },
      fill: { kick: 'x...x...x.......', snare: '...x..x.x.xxXXXX' },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 150, end: 44, decay: 0.42, click: 0.45, drive: 1.1 } },
             snare: { inst: 'snare', gain: 0.85, opts: { decay: 0.14, freq: 2400 } }, hat: { inst: 'hat', gain: 0.32, opts: { freq: 9000 } } },
      bus: { gain: 0.95, reverb: 0.1 } },
    // the cello's line again on an 808, an octave up, sliding
    { name: '808', enter: 0.15, skip: ['intro', 'theme', 'theme2', 'breakdown', 'outro'], part: 'riff', inst: 'bass808', octave: 1, step: 0.25, legato: 1,
      pattern: CELLO, opts: { glide: 1.3, decay: 0.5, drive: 1 }, bus: { gain: 0.7, reverb: 0 } },
    { name: 'shaker', enter: 0.3, skip: ['intro', 'breakdown', 'outro'], part: 'drums', pattern: { shake: 'x.xxx.xxx.xxx.xx' },
      kit: { shake: { inst: 'shaker', gain: 0.35 } }, bus: { gain: 0.5, reverb: 0.1, pan: -0.3 } },
    // moombahton's stabs, on the dembow
    { name: 'stabs', enter: 0.45, only: ['drop', 'drop2', 'final'], part: 'chords', inst: 'supersaw', center: 64, pattern: '...x..x....x..x.', legato: 0.25,
      opts: { cutoff: 3000, voices: 9, detune: 18, env: 5, snap: 0.07 }, bus: { gain: 0.32, reverb: 0.25, pan: -0.2 } },
    { name: 'toms', enter: 0.4, only: ['drop2', 'final'], part: 'drums', pattern: { hi: '..x.....x.x.....', lo: '......x.....x.x.' },
      kit: { hi: { inst: 'tom', gain: 0.6, opts: { pitch: 190 } }, lo: { inst: 'tom', gain: 0.65, opts: { pitch: 110 } } },
      bus: { gain: 0.7, reverb: 0.25, pan: 0.25 } },
    { name: 'horns', enter: 0.6, only: ['drop', 'final'], part: 'chords', inst: 'brass', center: 62, pattern: 'x.......x.......', legato: 0.9,
      opts: { cutoff: 3200, a: 0.03, r: 0.3, vibrato: 3 }, bus: { gain: 0.38, reverb: 0.4, pan: 0.25 } },
    { name: 'choir', enter: 0.65, only: ['breakdown', 'final'], part: 'chords', inst: 'choir', center: 65, legato: 1.05,
      opts: { vowel: 'ah', a: 0.4, r: 1 }, bus: { gain: 0.42, reverb: 0.7 } },
    { name: 'castanets', core: true, only: ['breakdown'], part: 'drums', pattern: { c: 'x.xxx.x.x.xxx.x.' },
      kit: { c: { inst: 'tick', gain: 0.45 } }, bus: { gain: 0.8, reverb: 0.3, pan: -0.25 } },
    { name: 'octave', enter: 0.5, only: ['final'], part: 'riff', inst: 'brass', step: 0.25, legato: 0.9, pattern: PHRASE_UP,
      opts: { cutoff: 4000, a: 0.02, r: 0.2 }, bus: { gain: 0.3, reverb: 0.4, delay: 0.2, pan: -0.15 } },
  ],

  sections: {
    intro: {
      chords: 'Dm Dm Dm A7', lead: MUTED,
      melody: 'D5 = = = = = . . | ~> ~ ~ ~ . . . . | A4 = = = = = . . | ~< ~ ~ ~ . . . . | ',
    },
    theme: { chords: CHORDS, step: 0.25, lead: MUTED, melody: THEME('.') },
    theme2: { chords: CHORDS, step: 0.25, lead: TALK, melody: THEME('E4') },
    build: {
      chords: 'Dm Dm A7 A7', step: 0.25, lead: TALK, fx: { riser: 4, sweep: 4 },
      melody: 'E4 . . . D5 . . . *C#5 . . . D5 . . . | *C#5 . . . D5 . *C#5 . D5 . *C#5 . C5 . *B4 . | '
            + 'D5 . *C#5 . C5 . *B4 . D5 . *C#5 . C5 . *B4 . | D5 *C#5 C5 *B4 D5 *C#5 C5 *B4 D5 . D5 . D5 D5 D5 D5 | ',
    },
    drop: { chords: `${CHORDS} ${CHORDS}`, step: 0.25, lead: SQUEAL, melody: THEME('.') + THEME('E4'), fx: { crash: true, impact: true } },
    drop2: { chords: `${CHORDS} ${CHORDS}`, step: 0.25, lead: GROWL, melody: THEME_LOW('E3') + THEME_LOW('E3'), fx: { crash: true } },
    breakdown: { chords: 'Dm Dm Dm A7 A7 Dm Dm A7', lead: GUITAR, fx: { down: true }, melody: LONG },
    build2: { extends: 'build', melody: '. . . . D5 . . . *C#5 . . . D5 . . . | *C#5 . . . D5 . *C#5 . D5 . *C#5 . C5 . *B4 . | '
            + 'D5 . *C#5 . C5 . *B4 . D5 . *C#5 . C5 . *B4 . | D5 *C#5 C5 *B4 D5 *C#5 C5 *B4 D5 . D5 . D5 D5 D5 D5 | ' },
    final: { extends: 'drop' },                                          // horns, a choir, the phrase an octave up
    outro: {
      chords: 'Dm A7,Dm Dm Dm', step: 0.25, lead: MUTED,
      melody: PHRASE('E4') + 'E4 = = = = = = = . . . . . . . . | D4+A4 = = = = = = = = = = = . . . . | ',
    },
  },
  form: ['intro', 'theme', 'theme2', 'build', 'drop', 'drop2', 'breakdown', 'build2', 'final', 'outro'],
};
