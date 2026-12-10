// Classical Rave Relay: four classics handed on like a baton, the tempo climbing from 120 to 172.
// The composers' notes exactly as their scores have them; the arrangement BeatBoxed's:
//   DANSE MACABRE (Saint-Saëns, 1874; Durand's full score) as phonk in his 3/4: the solo violin's tritone on its
//   tuned-down string (A and E-flat against D and A) on a fiddle over pizzicato and a distorted 808; the flute's
//   waltz on a pitched 808 cowbell with marimba bones; the waltz again in the drop; the fiddle chopped, speeding up.
//   RIDE OF THE VALKYRIES (Wagner, Die Walküre, 1856; read from G. Schirmer's 1904 vocal score) as melodic dubstep at
//   140: his theme as it enters at the start of Act III, each of his 9/8 bars six beats in half time, first on brass,
//   then two drops on a bending saw stack (the second an octave up, with a growl).
//   FLIGHT OF THE BUMBLEBEE (Rimsky-Korsakov, The Tale of Tsar Saltan, 1900; his own vocal score) as jungle at 160:
//   his chromatic runs, his sixteenths as eighths, over a recorded break, a reese and a sub; a breather of his
//   first run at half speed; his first bars again, racing up to 172.
//   CAN-CAN (Offenbach, 1858) as hardstyle at 172, the finale: the galop, the fortissimo strain, the race, the
//   galop on the screech. The tunes and lead stacks are Can-Can's own (songs/can-can.js).
// One key for the keys: every tune is written in A minor / C major here and `transpose` (with a lead an octave up
// where needed) makes it sound in the composer's own key, so all three fit the sixteen keys. Their accidentals
// are the black keys.
// Format: see DESIGN.md "Song files".

import { HITS, EUPHORIC, SCREECH, ANTHEM, GALOP, GALOP2, FF, FF2, FF_OCT, FF_OCT2, RACE } from './can-can.js';

// ---- writing a tune in the song's key: every note moved n semitones; a sharp is a black key ('*')
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const shift = (str, n) => str.replace(/\*?([A-G])(#|b)?(\d)/g, (_, l, acc, o) => {
  const m = (+o + 1) * 12 + PC[l] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) + n;
  const name = NAMES[m % 12];
  return (name.includes('#') ? '*' : '') + name + (Math.floor(m / 12) - 1);
});
// a lead stack an octave (or k octaves) up, its doubling voices too
const up = (L, k = 1) => ({ ...L, octave: (L.octave ?? 0) + k, with: (L.with ?? []).map((w) => ({ ...w, octave: (w.octave ?? 0) + k })) });

// ================================================================== DANSE MACABRE (beats: 3, step 0.5; written +2)
// the solo violin, bars 3-10: open A and his E string tuned down to E-flat, against D and A
const FIDDLE_RAW = 'A4+Eb5 = = = = = | D4+A4 = = = = = | A4+Eb5 = = = A4+Eb5 - | D4+A4 = = = D4+A4 - | '
  + 'A4+Eb5 A4+Eb5 A4+Eb5 - D4+A4 - | A4+Eb5 A4+Eb5 A4+Eb5 - D4+A4 - | A4+Eb5 - D4+A4 - A4+Eb5 - | D4+A4 - A4+Eb5 - D4+A4 - | ';
const FIDDLE_CHOP_RAW = 'A4+Eb5 A4+Eb5 A4+Eb5 - D4+A4 - | A4+Eb5 A4+Eb5 A4+Eb5 - D4+A4 - | A4+Eb5 - D4+A4 - A4+Eb5 - | D4+A4 - A4+Eb5 - D4+A4 - | ';
// the first flute's waltz (bars 1-9 of his theme: G minor, then A-flat)
const WALTZ_RAW = '. . G4 Bb4 G4 A4 | Bb4 - A4 Bb4 G4 Bb4 | A4 G4 G4 Bb4 G4 A4 | Bb4 - A4 Bb4 G4 Bb4 | '
  + 'Ab4 . Ab4 C5 Ab4 Bb4 | C5 - Bb4 C5 Ab4 C5 | Bb4 Ab4 Ab4 C5 Ab4 Bb4 | C5 - Ab4 C5 Bb4 Ab4 | G4 - . . . . | ';
const FIDDLE = shift(FIDDLE_RAW, 2), FIDDLE_CHOP = shift(FIDDLE_CHOP_RAW, 2), WALTZ = shift(WALTZ_RAW, 2);
// (dmB, the first time: the B-flat before the first black note plays itself, so the A-flat comes alone)
const WALTZ_FIRST = shift(WALTZ_RAW.replace('G4 Bb4 | Ab4', 'G4 ^Bb4 | Ab4'), 2);
const WALTZ_CH = 'Am Am E7 Am Gm Gm Gm Gm Am Am';          // (written: G minor's harmony a step up)

export const DANSE_FIDDLE_LEAD = { inst: 'strings', opts: { a: 0.02, r: 0.4, vibrato: 7, cutoff: 4500 }, sparkle: false,
  with: [{ inst: 'pizz', gain: 0.45 }, { inst: 'organ', octave: -1, gain: 0.18, opts: { bars: [8, 0, 8, 0, 0, 0], rotor: 'slow' } }] };
export const DANSE_COWBELL_LEAD = { inst: 'cowbell', opts: { pitched: true }, sparkle: false,
  with: [{ inst: 'pluck', gain: 0.55, opts: { cutoff: 2600, decay: 0.15 } }, { inst: 'marimba', octave: 1, gain: 0.25 },
         { inst: 'bass808', octave: -2, gain: 0.3, opts: { decay: 0.25, drive: 2 } }] };
export const DANSE_DROP_LEAD = { ...DANSE_COWBELL_LEAD,
  with: [...DANSE_COWBELL_LEAD.with, { inst: 'lead', gain: 0.3, opts: { cutoff: 2600, a: 0.005, r: 0.1, drive: 1.2 } }] };

const DANSE = ['dmA', 'dmB', 'dmC', 'dmD'];
export const DANSE_LAYERS = [
  { name: 'dkick', enter: 0.12, only: DANSE, skip: ['dmA'], drums: 'tr808', part: 'drums',
    pattern: { default: { kick: 'x......x....', clap: '........x...', hat: 'x.x.x.x.x.x.', cb: '..x.....x.x.' },
               dmB: { kick: 'x...........', hat: 'x...x...x...' } },
    fill: { kick: 'x......x....', clap: '....x...xxxx', hat: 'xxxxxxxxxxxx' },
    kit: { kick: { inst: 'kick', gain: 0.3 }, clap: { inst: 'clap', gain: 0.6 }, hat: { inst: 'hat', gain: 0.3 }, cb: { inst: 'cowbell', gain: 0.2 } },
    bus: { gain: 0.95, reverb: 0.12, drive: 0.5 } },
  { name: 'd808', enter: 0.15, only: DANSE, skip: ['dmA'], part: 'line', inst: 'bass808', octave: 1, step: 0.5,
    pattern: '1 - - - - - 1 - - - 5 -', opts: { glide: 0.06, decay: 0.7, drive: 2.4 }, legato: 0.95, bus: { gain: 0.5, reverb: 0 } },
  // his accompaniment: the chord on beats two and three
  { name: 'dpizz', core: true, only: DANSE, part: 'chords', inst: 'pizz', center: 60, pattern: '....x...x...', legato: 0.5,
    bus: { gain: 0.42, reverb: 0.35, pan: -0.2 } },
  { name: 'bones', enter: 0.45, only: ['dmC', 'dmD'], part: 'drums', pattern: { w: 'x.x.x.x..xx.' },
    kit: { w: { inst: 'woodblock', gain: 0.35 } }, bus: { gain: 0.45, reverb: 0.3, autopan: 0.6 } },
];

// ================================================================== RIDE OF THE VALKYRIES (beats: 6 at 140; written -2)
// his theme as it enters at the start of Act III, marcato (9/8, B minor): each of his bars is a bar of six beats
// (his dotted quarter two beats, so it rides in half time); a step a sixteenth (1/3 beat). The long F-sharp held
// over, as he holds it, before the next statement.
const RIDE_RAW = 'B3 - - F#3 B3 - D4 - - - - - B3 - - - - - | D4 - - B3 D4 - F#4 - - - - - D4 - - - - - | '
  + 'F#4 - - D4 F#4 - A4 - - - - - A3 - - - - - | D4 - - A3 D4 - F#4 = = = = = = = = = = = | = = = = = = = = = = = = . . . . . . | ';
const RIDE = shift(RIDE_RAW, -2), RIDE_CH = 'Am Am C C C';   // (written: B minor's harmony a step down)

export const RIDE_BRASS_LEAD = { inst: 'brass', opts: { a: 0.02, r: 0.5 }, sparkle: false,
  with: [{ inst: 'horn', gain: 0.5 }, { inst: 'strings', octave: 1, gain: 0.3, opts: { a: 0.03, r: 0.5 } }] };
export const RIDE_SAW_LEAD = { inst: 'supersaw', opts: { cutoff: 5200, voices: 11, detune: 26, bend: 120, bendTime: 0.08, env: 1.5, r: 0.4 }, sparkle: false,
  with: [{ inst: 'brass', octave: -1, gain: 0.35, opts: { a: 0.02, r: 0.4 } }, { inst: 'choir', gain: 0.3, opts: { vowel: 'ah', a: 0.03, r: 0.5 } }] };
export const RIDE_WUB_LEAD = { ...RIDE_SAW_LEAD,
  with: [...RIDE_SAW_LEAD.with, { inst: 'wub', octave: -1, gain: 0.35, opts: { wubs: 2, drive: 1.5 } }] };

const RIDE_SECS = ['vkA', 'vkB', 'vkC'];
// melodic dubstep in six-beat bars (24 sixteenths): the kick on one, the snare on four, half time
export const RIDE_LAYERS = [
  { name: 'vdrums', enter: 0.1, only: ['vkB', 'vkC'], part: 'drums',
    pattern: { kick: 'x.........x.............', snare: '............x...........', hat: 'x.x.x.x.x.x.x.x.x.x.x.x.', tick: '..x...x...x...x...x...x.' },
    fill: { kick: 'x.........x.............', snare: '............x.x.xxxxXXXX' },
    kit: { kick: { inst: 'kick', gain: 0.32 }, snare: { inst: 'snare', gain: 0.6 }, hat: { inst: 'hat', gain: 0.25 }, tick: { inst: 'hat', gain: 0.15, opts: { freq: 11000 } } },
    bus: { gain: 1.25, reverb: 0.2 } },
  { name: 'vsub', enter: 0.15, only: RIDE_SECS, part: 'line', inst: 'sub', octave: 1, step: 6, pattern: '1', legato: 0.98, bus: { gain: 0.6, reverb: 0 } },
  { name: 'vwub', enter: 0.3, only: ['vkB', 'vkC'], part: 'line', inst: 'wub', octave: 2, step: 0.5,
    pattern: '1 - - . 1 - . . 5 - - .', opts: { wubs: 2, drive: 1.6 }, legato: 0.9, bus: { gain: 0.6, reverb: 0.1 } },
  { name: 'vsaws', enter: 0.2, only: RIDE_SECS, part: 'chords', inst: 'supersaw', center: 64, legato: 1.02,
    opts: { cutoff: 2600, voices: 9, detune: 22, a: 0.2, r: 0.6 }, bus: { gain: 0.42, reverb: 0.5, lpMove: { vkA: [400, 5000] } } },
  { name: 'vchoir', enter: 0.6, only: ['vkC'], part: 'chords', inst: 'choir', center: 69, legato: 1.02,
    opts: { vowel: 'ah', a: 0.3, r: 0.8 }, bus: { gain: 0.5, reverb: 0.65 } },
];

// ================================================================== BUMBLEBEE (4/4 at 160, step 0.5: his sixteenths)
// his runs, bar by bar (A minor; the first four bars sound an octave above where they are written here)
const BB = [
  null,
  'E6 D#6 D6 C#6 D6 C#6 C6 B5', 'C6 B5 Bb5 A5 G#5 G5 F#5 F5', 'E5 D#5 D5 C#5 D5 C#5 C5 B4', 'C5 B4 A#4 A4 G#4 G4 F#4 F4',
  'E4 D#4 D4 C#4 D4 C#4 C4 B3', 'E4 D#4 D4 C#4 D4 C#4 C4 B3', 'E4 D#4 D4 C#4 C4 F4 E4 D#4', 'E4 D#4 D4 C#4 C4 C#4 D4 D#4',
  'E4 D#4 D4 C#4 C4 F4 E4 D#4', 'E4 D#4 D4 C#4 C4 C#4 D4 D#4', 'E4 D#4 D4 C#4 D4 C#4 C4 B3', 'C4 C#4 D4 D#4 E4 F4 E4 D4',
  'E4 D#4 D4 C#4 D4 C#4 C4 B3', 'C4 C#4 D4 D#4 E4 F#4 G4 G#4', 'A4 G#4 G4 F#4 F4 Bb4 A4 G#4', 'A4 G#4 G4 F#4 F4 F#4 G4 G#4',
];
const bb = (...n) => shift(n.map((i) => BB[i]).join(' | ') + ' | ', 0);
const BB_HIGH = shift(BB.slice(1, 5).join(' | ') + ' | ', -12);   // bars 1-4, written an octave down (the lead plays it up)
// the breather: his first run at half speed
const BB_SLOW = shift('E6 = D#6 = D6 = C#6 = | D6 = C#6 = C6 = B5 = | C6 = B5 = Bb5 = A5 = | G#5 = G5 = F#5 = F5 = | ', -12);

export const BEE_LEAD = { inst: 'lead', opts: { cutoff: 3200, a: 0.004, r: 0.07, voices: [['sawtooth', -5], ['sawtooth', 5]] }, sparkle: false,
  with: [{ inst: 'strings', gain: 0.3, opts: { a: 0.01, r: 0.1 } }, { inst: 'pluck', gain: 0.35, opts: { cutoff: 3000, decay: 0.1 } }] };

const BEE = ['bbA', 'bbB', 'bbC', 'bbD', 'bbE', 'bbF', 'bbG'];
export const BEE_LAYERS = [
  { name: 'jbreak', enter: 0.1, only: BEE, skip: ['bbE'], drums: 'studio', part: 'drums',
    pattern: { default: { kick: 'x.x.......x.....', snare: '....x..g.g..x..g', hat: 'x.x.x.x.x.x.x.x.' },
               bbB: { kick: 'x.........x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' } },
    fill: { snare: 'x.x.x.x.xxxxXXXX', kick: 'x.......x.......' },
    kit: { kick: { inst: 'kick', gain: 0.5 }, snare: { inst: 'snare', gain: 0.5 }, hat: { inst: 'hat', gain: 0.3 } },
    bus: { gain: 1.2, reverb: 0.15, drive: 0.4 } },
  { name: 'jsub', core: true, only: BEE, part: 'line', inst: 'sub', octave: 1, pattern: '1 - - - - - - - 1 - - - - - - -',
    legato: 0.95, bus: { gain: 0.42, reverb: 0 } },
  { name: 'jreese', enter: 0.25, only: BEE, skip: ['bbE'], part: 'line', inst: 'reese', octave: 2,
    pattern: '1 - - 1 - - 1 - - - 1 - 5 - - -', opts: { cutoff: 1100 }, legato: 0.9, bus: { gain: 0.8, reverb: 0.05 } },
  { name: 'jstabs', enter: 0.5, only: ['bbC', 'bbD', 'bbF', 'bbG'], part: 'chords', inst: 'brass', center: 64, pattern: 'x.....x.........',
    legato: 0.35, opts: { a: 0.01, r: 0.2 }, bus: { gain: 0.3, reverb: 0.4, delay: 0.3 } },
  { name: 'jpad', enter: 0.3, only: ['bbE'], part: 'chords', inst: 'choir', center: 64, legato: 1.02,
    opts: { vowel: 'oo', a: 0.4, r: 1 }, bus: { gain: 0.45, reverb: 0.7 } },
];

// ================================================================== CAN-CAN (4/4 at 172; written down 14, sounding as his)
const CC = (s) => shift(s, -14);
export const CAN_LAYERS_ONLY = ['ccA', 'ccB', 'ccC', 'ccD', 'ccE'];
const CAN = CAN_LAYERS_ONLY;
export const CAN_LAYERS = [
  { name: 'hkick', core: true, only: CAN, skip: ['ccE'], part: 'drums',
    pattern: { default: { kick: 'x...x...x...x...', rev: '..x...x...x...x.' }, ccC: { kick: 'x.x.x.x.x.x.x.x.' } },
    fill: { default: { kick: 'x...x...x...x...', rev: '..x...x...x.....' }, ccC: { kick: 'xxxxxxxxxxxxxxxx' } },
    kit: { kick: { inst: 'hardkick', gain: 1, opts: { note: 73.4, decay: 0.34, drive: 2.5 } },
           rev: { inst: 'revbass', gain: 0.8, opts: { note: 73.4, len: 0.16, drive: 2.2 } } },
    bus: { gain: 0.85, reverb: 0.06 } },
  { name: 'htops', enter: 0.15, only: CAN, skip: ['ccE'], part: 'drums',
    pattern: { default: { clap: '....x.......x...', open: '..o...o...o...o.', closed: 'x.x.x.x.x.x.x.x.' },
               ccC: { snare: 'x.x.x.x.x.x.x.x.', closed: 'xxxxxxxxxxxxxxxx' } },
    fill: { snare: '....x.x.xxxxXXXX' },
    kit: { clap: { inst: 'clap', gain: 0.7 }, snare: { inst: 'snare', gain: 0.6, opts: { decay: 0.12, freq: 2600 } },
           open: { inst: 'hat', gain: 0.5, opts: { freq: 8500 } }, closed: { inst: 'hat', gain: 0.25, opts: { freq: 9500 } } },
    bus: { gain: 0.85, reverb: 0.2 } },
  { name: 'harp', enter: 0.35, only: ['ccA', 'ccB', 'ccD'], part: 'line', inst: 'supersaw', octave: 4,
    pattern: '1 5 8 5 10 8 5 8 1 5 8 5 12 10 8 5', opts: { cutoff: 2200, voices: 5, detune: 14, env: 5, snap: 0.04, r: 0.08 },
    bus: { gain: 0.28, reverb: 0.35, delay: 0.3, pan: 0.2 } },
  { name: 'hstabs', enter: 0.55, only: ['ccD'], part: 'chords', inst: 'supersaw', center: 69, pattern: '..x...x...x...x.', legato: 0.25,
    opts: { cutoff: 3000, voices: 9, env: 4, snap: 0.07 }, bus: { gain: 0.3, reverb: 0.3, pan: -0.2 } },
  { name: 'hchoir', enter: 0.7, only: ['ccB', 'ccD', 'ccE'], part: 'chords', inst: 'choir', center: 72, legato: 1,
    opts: { vowel: 'ah', a: 0.2, r: 0.6 }, bus: { gain: 0.38, reverb: 0.6 } },
];
// his chords, written a step down (C major for D major)
const GALOP_CH = 'G7,C F,C G7,C D7,G G7,C F,C G7,C D7,C', FF_CH = 'C,C,Am,G G7,C C,C,Am,G D7,G7 C,C,Am,G G7,C C,C,Am,G D7,C';

export default {
  format: 1,
  id: 'rave-relay',
  title: 'Classical Rave Relay',
  after: 'Camille Saint-Saëns, Danse macabre (1874); Richard Wagner, Die Walküre (1856; G. Schirmer vocal score, 1904); Nikolai Rimsky-Korsakov, The Tale of Tsar Saltan (1900); Jacques Offenbach, Orpheus in the Underworld (1858)',
  drums: 'tr909',
  genre: 'Medley',
  vibe: 'The classics hand the baton on, faster every time',
  bpm: 120,
  key: 'A minor',
  theme: { scene: 'tunnel', hues: [285, 45], corona: 310 },
  duck: 0.45,
  mix: { room: 'hall', size: 2.5, wet: 0.7, glue: -14, ratio: 3, pingpong: true, level: 1.15 },
  delay: { beats: 0.75, feedback: 0.35 },
  lead: { ...DANSE_COWBELL_LEAD, bus: { gain: 1.1, reverb: 0.3, delay: 0.2 } },

  layers: [
    { name: 'pad', core: true, part: 'chords', inst: 'pad', center: 57, legato: 1.02, opts: { a: 0.3, r: 0.8 },
      bus: { gain: 0.3, reverb: 0.5, lpMove: { dmA: [300, 1500], bbE: [600, 3000], ccE: [3000, 400] } } },
    ...DANSE_LAYERS, ...RIDE_LAYERS, ...BEE_LAYERS, ...CAN_LAYERS,
  ],

  sections: {
    // ---- DANSE MACABRE: midnight, the fiddle tunes up
    dmA: { beats: 3, bpm: 120, transpose: -2, chords: 'E7 E7 E7 E7 E7 E7 E7 E7 E7 E7', lead: DANSE_FIDDLE_LEAD, fx: { swell: 2 },
      melody: '~> ~ ~ ~ . . | . . . . . . | ' + FIDDLE },
    dmB: { beats: 3, transpose: -2, chords: WALTZ_CH, lead: DANSE_COWBELL_LEAD, fx: { riser: 2, gap: 1 },
      melody: WALTZ_FIRST + '. . ^~< ~ ~ ~ | ' },
    dmC: { beats: 3, transpose: -2, chords: WALTZ_CH, lead: DANSE_DROP_LEAD, fx: { crash: true, impact: true },
      melody: WALTZ + '. ^~> ~ ~ . . | ' },
    dmD: { beats: 3, bpm: [120, 140], transpose: -2, chords: 'E7 E7 E7 E7', lead: DANSE_FIDDLE_LEAD, fx: { riser: 4, stutter: 2 },
      melody: FIDDLE_CHOP },
    // ---- RIDE OF THE VALKYRIES: his theme on brass, then the drops
    vkA: { beats: 6, bpm: 140, step: 1 / 3, transpose: 2, chords: RIDE_CH, lead: RIDE_BRASS_LEAD, melody: RIDE, fx: { riser: 2, gap: 1 } },
    vkB: { beats: 6, step: 1 / 3, transpose: 2, chords: RIDE_CH, lead: RIDE_SAW_LEAD, melody: RIDE, fx: { crash: true, impact: true, swell: 2 } },
    vkC: { beats: 6, step: 1 / 3, transpose: 2, chords: RIDE_CH, lead: up(RIDE_WUB_LEAD), melody: RIDE, fx: { crash: true, dive: 1 } },
    // ---- FLIGHT OF THE BUMBLEBEE
    bbA: { bpm: 160, chords: 'E7 E7 E7 E7', lead: up(BEE_LEAD), melody: BB_HIGH, fx: { crash: true, impact: true } },
    bbB: { chords: 'Am Am Am,Dm Am,E7', lead: BEE_LEAD, melody: bb(5, 6, 7, 8) },
    bbC: { chords: 'Am Am,E7 Am Am,E7', lead: BEE_LEAD, melody: bb(9, 10, 11, 12), fx: { swell: 1 } },
    bbD: { chords: 'Am Am,E7 A7,Dm Dm,E7', lead: BEE_LEAD, melody: bb(13, 14, 15, 16), fx: { tapestop: 1 } },
    bbE: { chords: 'E7 E7 E7 E7', lead: up(BEE_LEAD), melody: BB_SLOW, fx: { down: true, swell: 2 } },
    bbF: { extends: 'bbA', fx: { crash: true, impact: true } },
    bbG: { extends: 'bbD', bpm: [160, 172], fx: { riser: 4, gap: 1 } },
    // ---- CAN-CAN, the finale
    ccA: { bpm: 172, transpose: 2, chords: GALOP_CH, lead: up(EUPHORIC), melody: CC(GALOP + GALOP2), fx: { crash: true, impact: true, horn: true } },
    ccB: { transpose: 2, chords: FF_CH, lead: up(ANTHEM), melody: CC(FF_OCT + FF_OCT2), fx: { crash: true } },
    ccC: { transpose: 2, chords: 'C,G7,C,G7 C,G7,C,G7 C G7', lead: up(HITS), melody: CC(RACE), fx: { riser: 4, sweep: 4 } },
    ccD: { transpose: 2, chords: GALOP_CH, lead: up(SCREECH), melody: CC(GALOP + GALOP2), fx: { crash: true, impact: true } },
    ccE: { transpose: 2, chords: 'C,G7,C,G7 C C C', lead: up(HITS), fx: { down: true },
      melody: CC('D6 A5 C#6 A5 D6 A5 C#6 A5 | D5+D6 = = = . . . . | ~> ~ ~ ~ . . . . | D5+F#5 = = = = = . . | ') },
  },
  form: [...DANSE, ...RIDE_SECS, ...BEE, ...CAN],
};
