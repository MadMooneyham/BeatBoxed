// Canon in D: a classic, as future bass. Pachelbel's ground and his violin lines exactly as he wrote them
// (Canon and Gigue in D, c. 1680-1706, public domain), D major, 140 BPM with a half-time beat; his quarter note is
// our half note. A canon builds by itself: each line the player plays goes on behind while the next comes in:
//   the ground on a soft electric piano, vinyl-warm; the first violin line on a breathy saw; the second, the first
//   behind it as vocal chops; the quarter-note line on a pluck as the trap beat comes in; a build; the drop (the
//   running eighths on a bright saw over huge pumping chords that bend and wobble); a second drop where the player
//   takes the quarter-note line on the chops; a breakdown; the last drop a step up, every line at once.
// Format: see DESIGN.md "Song files".

// the electric piano, soft and warm
const KEYS = { inst: 'keys', opts: { r: 0.5 }, bus: { lofi: [200, 6000], reverb: 0.5, delay: 0.25 }, sparkle: false,
  with: [{ inst: 'supersaw', gain: 0.2, opts: { cutoff: 1500, voices: 5, detune: 12, a: 0.05, r: 0.6 } }] };
// a breathy saw, sliding into its notes
const AIR = { inst: 'supersaw', opts: { cutoff: 3200, voices: 7, detune: 16, bend: -50, bendTime: 0.1, a: 0.03, r: 0.4 }, sparkle: false,
  with: [{ inst: 'choir', gain: 0.4, opts: { vowel: 'ah', a: 0.05, r: 0.4 } }] };
// the vocal chops: a voice cut short, its vowel turning, a pluck for the attack
const CHOPS = { inst: 'talkbox', opts: { from: 'ah', to: 'ee', glide: 0.06 }, sparkle: false,
  with: [{ inst: 'supersaw', octave: 1, gain: 0.25, opts: { cutoff: 3000, voices: 5, env: 6, snap: 0.05, r: 0.08 } }, { inst: 'choir', gain: 0.3, opts: { vowel: 'oo', a: 0.01, r: 0.15 } }] };
const PLUCK = { inst: 'supersaw', opts: { cutoff: 2200, voices: 7, detune: 14, env: 7, snap: 0.05, a: 0.003, r: 0.15 }, sparkle: false,
  with: [{ inst: 'keys', gain: 0.35, opts: { r: 0.3 } }] };
// the drop: a bright saw singing the eighths, an octave of chops above
const SAW = { inst: 'supersaw', opts: { cutoff: 5500, voices: 11, detune: 24, env: 2, bend: -40, bendTime: 0.06, r: 0.25 }, sparkle: false,
  with: [{ inst: 'talkbox', octave: 1, gain: 0.25, opts: { from: 'ah', to: 'ee', glide: 0.05 } }] };

// Pachelbel's lines, four bars (the ground's eight chords) each; step 0.5, so a half note is four steps
const GROUND = 'D5 - - - A4 - - - | B4 - - - F#4 - - - | G4 - - - D4 - - - | G4 - - - A4 - - - | ';
const LINE1 = 'F#5 - - - E5 - - - | D5 - - - C#5 - - - | B4 - - - A4 - - - | B4 - - - C#5 - - - | ';
const LINE2 = 'D5 - - - C#5 - - - | B4 - - - A4 - - - | G4 - - - F#4 - - - | G4 - - - E4 - - - | ';
const LINE3 = 'D5 - F#5 - A5 - G5 - | F#5 - D5 - F#5 - E5 - | D5 - B4 - D5 - A5 - | G5 - B5 - A5 - G5 - | ';
const LINE4 = 'D5 C#5 D5 D4 C#4 A3 E4 F#4 | D4 D5 C#5 B4 C#5 F#5 A5 B5 | G5 F#5 E5 G5 F#5 E5 D5 C#5 | B4 A4 G4 F#4 E4 G4 F#4 E4 | ';
const held = (line) => line.replace(/ -/g, ' =');   // (the half notes held down)
const BOTH = 'F#5+D5 = = = E5+C#5 = = = | D5+B4 = = = C#5+A4 = = = | B4+G4 = = = A4+F#4 = = = | B4+G4 = = = C#5+E4 = = = | ';   // the two violins at once
const riff = (line) => line.replace(/\|/g, ' ');     // (the same lines in the backing: riffs take no bar marks)
const CYCLE = 'D,A Bm,F#m G,D G,A';

export default {
  format: 1,
  id: 'canon-in-d',
  title: 'Canon in D',
  after: 'Johann Pachelbel, Canon in D (c. 1680-1706)',
  drums: 'tr808',
  genre: 'Future bass',
  vibe: 'A canon that builds and builds, the chords breathing',
  bpm: 140,
  key: 'D major',
  theme: { scene: 'aurora', hues: [180, 40], corona: 45 },
  duck: 0.8,
  mix: { room: 'hall', size: 3, wet: 0.8, glue: -15, ratio: 3, pingpong: true, level: 0.85 },
  delay: { beats: 0.75, feedback: 0.4 },
  lead: { ...SAW, bus: { gain: 0.85, reverb: 0.35, delay: 0.25 } },

  layers: [
    // core: a warm pad and Pachelbel's ground underneath
    { name: 'pad', core: true, skip: ['drop', 'drop2', 'final'], part: 'chords', inst: 'supersaw', center: 64, legato: 1.02,
      opts: { cutoff: 1500, voices: 9, detune: 22, a: 0.4, r: 1.2 },
      bus: { gain: 0.42, reverb: 0.6, chorus: 0.3, lpMove: { intro: [400, 2000], build: [1000, 8000], breakdown: [600, 2500], build2: [1000, 8000] } } },
    { name: 'ground', core: true, part: 'line', inst: 'sub', octave: 2, step: 2, pattern: '1', legato: 0.95,
      opts: { a: 0.02 }, bus: { gain: 0.55, reverb: 0 } },
    // the future bass chords: swelling, bending in, wobbling, pumping under the kick
    { name: 'swells', core: true, only: ['drop', 'drop2', 'final'], part: 'chords', inst: 'supersaw', center: 66, legato: 0.9,
      pattern: { default: 'x.....x.....x.x.', drop2: 'x..x..x...x.x...' },
      opts: { cutoff: 3600, voices: 11, detune: 26, bend: -100, bendTime: 0.12, wubs: 2, a: 0.01, r: 0.3 },
      bus: { gain: 0.42, reverb: 0.45, chorus: 0.3 } },
    // the half-time trap beat
    { name: 'drums', enter: 0.15, skip: ['intro', 'v1', 'breakdown', 'outro'], part: 'drums',
      pattern: { default: { kick: 'x.........x.....', snare: '........x.......', clap: '........x.......', closed: 'x.x.x.x.x.xxx.x.', open: '..............o.' },
                 v2: { kick: 'x.........x.....', closed: 'x...x...x...x...' },
                 v3: { kick: 'x.........x.....', snare: '........x.......', closed: 'x.x.x.x.x.x.x.x.' },
                 build: { kick: 'x...x...x...x...', snare: 'x.x.x.x.xxxxxxxx', closed: 'x.x.x.x.x.x.x.x.' },
                 drop2: { kick: 'x.........x..x..', snare: '........x.......', clap: '........x.......', closed: 'xxx.x.x.xxxxx.x.', open: '......o.......o.' } },
      fill: { kick: 'x.........x.....', snare: '........x.xxXXXX', closed: 'xxxxxxxx........' },
      kit: { kick: { inst: 'kick', gain: 1, opts: { start: 150, end: 44, decay: 0.5, click: 0.4, drive: 0.8 } },
             snare: { inst: 'snare', gain: 0.75, opts: { decay: 0.2, freq: 2400 } }, clap: { inst: 'clap', gain: 0.6 },
             closed: { inst: 'hat', gain: 0.28, opts: { freq: 9500 } }, open: { inst: 'hat', gain: 0.45 } },
      bus: { gain: 0.95, reverb: 0.2 } },
    // the canon: the lines the player has played go on behind
    { name: 'canon1', core: true, only: ['v2', 'v3', 'drop', 'breakdown'], part: 'riff', inst: 'talkbox', step: 0.5, legato: 0.9,
      pattern: riff(LINE1), opts: { from: 'oo', to: 'ah', glide: 0.15 }, bus: { gain: 0.42, reverb: 0.6, delay: 0.3, pan: -0.2 } },
    { name: 'canon2', enter: 0.2, only: ['v3', 'drop', 'drop2'], part: 'riff', inst: 'choir', step: 0.5, legato: 1,
      pattern: riff(LINE2), opts: { vowel: 'oo', a: 0.2, r: 0.8 }, bus: { gain: 0.5, reverb: 0.7, pan: 0.2 } },
    { name: 'canon3', enter: 0.45, only: ['drop'], part: 'riff', inst: 'supersaw', step: 0.5,
      pattern: riff(LINE3), opts: { cutoff: 2000, voices: 5, env: 6, snap: 0.05, r: 0.1 }, bus: { gain: 0.3, reverb: 0.4, delay: 0.35, pan: 0.3 } },
    { name: 'canon4', core: true, only: ['drop2'], part: 'riff', inst: 'supersaw', step: 0.5,
      pattern: riff(LINE4), opts: { cutoff: 4000, voices: 9, detune: 20, env: 3, r: 0.15 }, bus: { gain: 0.38, reverb: 0.45, delay: 0.25, pan: -0.25 } },
    // the last drop: every line at once
    { name: 'all1', core: true, only: ['final'], part: 'riff', inst: 'talkbox', step: 0.5, legato: 0.9,
      pattern: riff(LINE1), opts: { from: 'oo', to: 'ah', glide: 0.15 }, bus: { gain: 0.4, reverb: 0.6, pan: -0.2 } },
    { name: 'all2', enter: 0.2, only: ['final'], part: 'riff', inst: 'choir', step: 0.5, legato: 1,
      pattern: riff(LINE2), opts: { vowel: 'ah', a: 0.1, r: 0.5 }, bus: { gain: 0.45, reverb: 0.6, pan: 0.2 } },
    { name: 'all3', enter: 0.45, only: ['final'], part: 'riff', inst: 'supersaw', step: 0.5,
      pattern: riff(LINE3), opts: { cutoff: 2400, voices: 5, env: 6, snap: 0.05, r: 0.1 }, bus: { gain: 0.3, reverb: 0.5, delay: 0.3, pan: 0.3 } },
    // a rising sweep of chops before each drop, glittering bells after
    { name: 'arp', enter: 0.6, skip: ['intro', 'v1', 'breakdown', 'outro'], part: 'line', inst: 'supersaw', octave: 5,
      pattern: '1 5 8 5 1 5 8 5 1 5 8 10 8 5 3 5', opts: { cutoff: 1800, voices: 3, detune: 8, env: 6, snap: 0.04, r: 0.08 },
      bus: { gain: 0.25, reverb: 0.35, delay: 0.45, pan: -0.3 } },
    { name: 'sparkle', enter: 0.86, skip: ['intro', 'v1'], part: 'line', inst: 'bell', octave: 6, step: 0.5, pattern: '8 . . 12 . . 10 .',
      opts: { decay: 1.2, index: 1.2, ratio: 2 }, bus: { gain: 0.25, reverb: 0.7, delay: 0.5 } },
  ],

  sections: {
    intro: { chords: CYCLE, lead: KEYS, melody: GROUND },                                       // the ground, alone
    v1: { chords: `${CYCLE} ${CYCLE}`, lead: AIR, melody: held(LINE1) + held(LINE1) },          // the first violin
    v2: { chords: `${CYCLE} ${CYCLE}`, lead: AIR, melody: held(LINE2) + held(LINE2) },          // the second, the first behind
    v3: { chords: `${CYCLE} ${CYCLE}`, lead: PLUCK, melody: LINE3 + LINE3 },                    // quarters, the beat comes in
    build: {
      chords: CYCLE, lead: PLUCK, fx: { riser: 4, sweep: 4 },
      melody: 'F#5 - F#5 - E5 - E5 - | D5 - D5 - C#5 - C#5 - | B4 . B4 . A4 . A4 . | B4 . B4 . C#5 . C#5 . | ',
    },
    drop: { chords: `${CYCLE} ${CYCLE}`, lead: SAW, melody: LINE4 + LINE4, fx: { crash: true, impact: true } },
    drop2: { chords: `${CYCLE} ${CYCLE}`, lead: CHOPS, melody: LINE3 + LINE3, fx: { crash: true } },   // the saw runs the eighths
    breakdown: {
      chords: `${CYCLE} ${CYCLE}`, lead: KEYS, fx: { down: true },
      melody: `F#5 - - - - - - - | ~> ~ ~ ~ ~ ~ . . | B4 - - - - - - - | ~< ~ ~ ~ ~ ~ . . | ` + BOTH,
    },
    build2: { extends: 'build' },
    final: { extends: 'drop', transpose: 2 },                                                    // a step up, every line at once
    outro: { chords: CYCLE, lead: KEYS, transpose: 2, melody: 'D5 - - - A4 - - - | B4 - - - F#4 - - - | G4 - - - D4 - - - | ~> ~ ~ ~ . . . . | ' },
  },
  form: ['intro', 'v1', 'v2', 'v3', 'build', 'drop', 'drop2', 'breakdown', 'build2', 'final', 'outro'],
};
