# BeatBoxed: design

## What it is

An original rhythm game. Notes fall down a highway toward a hit line, and you play them on the FM-1. The twist
is **fullness**: how well you play decides how full the music is. The game owes nothing to any existing rhythm
game: the tracks, the visuals and the names are all its own.

## Principles

- **Fun to play comes first.** Generous windows, no penalty for stray presses, and never silence.
- **Fullness is the sound**, not an indicator. The meter only shows what you're hearing.
- **The browser does the game.** Sound, picture, timing and scoring all run in the browser. The FM-1 is the
  controller, and playing never needs a look at its screen. Later, its key lights may add color (the next note
  lit, for example), but only as extras.
- **Synthesized, original music.** No samples. Each track is built in layers so fullness has something to
  add and take away.

## Fullness

One number from 0 to 1 that moves slowly.

- Every judgement nudges a **target**: perfect +0.035, good +0.028, ok +0.018, miss -0.035. A stray press
  counts for nothing. With these numbers, hitting about half the notes holds the music steady and anything
  better fills it up. A track starts at 0.22.
- The **meter** eases toward the target (time constant 1.2 s), so a single miss is never a cliff.
- **Layers** come and go on bar lines. Each non-core layer has an `enter` threshold (for example 0.15, 0.32,
  0.5, 0.7 and 0.86). It enters on the next bar line once fullness reaches its threshold, fading in over a
  beat, and leaves only when fullness falls 0.06 below the threshold, fading out over two beats. The 0.06 gap
  keeps a layer from flickering in and out.
- **Core layers** always play. However badly it goes, the track keeps its harmony and its pulse.
- **The mix itself** follows the meter all the time, between the bar lines. The backing music goes through a
  low-pass filter that opens from about 600 Hz at 0 to 18 kHz at 1, and its reverb send grows with it, so low
  fullness sounds close and muffled and high fullness sounds open and wide. Each layer also swells from 70%
  level at its own threshold to full 0.25 above it.
- The **player's notes** skip the fullness filter and always sound clear. Hitting a note plays that melody
  note on the track's lead voice. A missed note doesn't sound. From 0.85 up, an octave bell sparkles above
  each hit.

## Hitting

- Windows, either side of the note: perfect ±50 ms, good ±100 ms, ok ±150 ms. All three are generous on
  purpose.
- **Timing** runs on the audio clock. `AudioContext.getOutputTimestamp()` gives what is being heard right now,
  with output latency taken off. MIDI and keyboard events carry their own timestamps, so hits are judged when
  the key went down, not when a frame got round to them.
- **Latency tap test**: clicks at 100 BPM, four to count in and sixteen to tap along to. The median distance
  between the taps and the heard clicks is stored (localStorage) and taken off every hit.
- **Turn notes** (the knob lane) are ribbons with ↻ or ↺ along them. The span is cut into half-beat slices,
  and a slice counts when any knob ticks in it: 70% of the slices is perfect, 45% good, 20% ok. Turning the
  wrong way still counts at 70%. While you turn, a filtered noise riser follows your hand.
- **Easy** keeps the notes on the beat that are at least a beat apart, plus every turn. The notes it leaves
  out play by themselves, so the melody stays whole.

## The FM-1 as controller (Penumbra 1.14)

What Penumbra sends (from its `firmware/src/app/ui.c` and `engine.c`, and MANUAL.md section 9):

- **White keys**: notes on MIDI CHANNEL *N*, sent the way VOX plays them, in the scene's key and scale and at
  the white keys' octave. Which note a key sends depends on the scene, which is why there's **Key learn**:
  you play the sixteen keys left to right once, and the map is stored. A note the map doesn't know (after a
  scene or octave change) goes to the nearest learned note. These notes only go out with MIDI NOTES OUT on,
  always at velocity 100.
- **Black keys**: notes 36 to 46 on channel *N*+1, black 1 to 11, whatever the scene.
- **Knobs**: with SYSTEM > KNOBS set to CC RELATIVE or CC ABSOLUTE, HOME's seven knobs send CC 74 to 80 on
  *N*. RELATIVE (64 ± n) is the one to use. ABSOLUTE stops sending at 0 and 127, so a knob turned against
  its end goes quiet.
- **Lanes**: the 27 keys run C to D, two octaves and a note (16 white, 11 black). Lanes 1 to 4 are the white
  keys in groups of four (any key in the group hits). Lane 5 is any black key. Lane 6 is any knob.
- **Charts never ask for a turn within a beat of a key note.** While a white key is held, Penumbra uses the
  knobs to bend VOX, and while a black key is held it treats that as a hold. Either way the knobs stop sending
  their CCs. `song.js` warns when a chart breaks this rule.
- Penumbra's own sound still answers the keys (VOX on the white keys, drones latching on black keys 1 to 5).
  Turn the FM-1 down while playing.

## Song files

A track is one file in `songs/`, listed in `songs/index.js`. Copy an existing track to start a new one.

```js
export default {
  id, title, genre, vibe, bpm,
  delay: { beats: 0.75, feedback: 0.4 },         // the shared delay's time, in beats
  lead: { inst: 'lead', opts: {...}, bus: {...} }, // the voice the player's hits play
  layers: [ ... ],
  sections: { name: { chords, melody, step, mute }, ... },
  form: ['intro', 'verse', 'chorus', ...],
};
```

**Layers**: `{ name, core: true | enter: 0..1, part, inst, opts, bus: { gain, reverb, delay, pan } }`, where
`part` is one of these:

- `chords`: the bar's chord voiced near `center` (each tone placed as close to it as possible, so the voice
  leading takes care of itself), plus the root in octave `root` if given. `pattern` is a rhythm: `'x'` holds
  the whole bar, `'x...x...'` gives sixteenth steps and `-` holds a note on.
- `line`: chord-relative degrees, one token per `step` beats (0.25 as standard). `1 3 5 7` are the chord's
  own tones, `8 10 12` the same an octave up, `9` the ninth and `b` the slash bass. `'` goes up an octave and
  `,` down. `.` rests, `-` holds, and `!` accents. `octave` sets where the root sits.
- `drums`: `{ voice: 'x...x...' }`, where `x` is normal, `X` loud, `g` a ghost and `o` an open hat. `kit` maps
  each voice to an instrument, a gain and opts.

A `pattern` can also be `{ default: ..., <section>: ... }` to change per section. A section's `mute: [...]`
holds a layer out of that section whatever the fullness.

**Sections**: `chords` gives one chord per bar (`%` repeats the last), and that sets the section's length.
`melody` is the chart, one token per `step` beats (0.5, eighths, as standard):

| Token | Means |
| --- | --- |
| `E5`, `C#4`, `Bb3` | A note to hit (a white-key lane) |
| `*A5` | A note to hit on the black keys (accents) |
| `-` | The note before goes on sounding (it doesn't need holding) |
| `.` | Rest |
| `~>` / `~<` | A knob turn starts, ↻ or ↺ |
| `~` | The turn goes on |
| `\|` | A bar mark, for reading only |

**White-key lanes come from pitch**, low to high, so a phrase that climbs moves right along the keyboard. Each
pitch keeps one lane, and the cut points fall where the notes split into four equal parts, so all four lanes
get used.

**Instruments** (`js/audio.js`): kick, snare, clap, hat, shaker, tick, pad, bass, sub, pluck, bell (2-op FM),
lead, flute, chip (pulse/triangle), riser. Planned genres: synthwave and ambient (done), then techno, lo-fi,
drum & bass, chiptune and downtempo.

## Tracks

- **Neon Causeway**, synthwave, A minor, 104 BPM, 2:00. Core: saw pad and a hi-hat clock. Then octave bass,
  four-on-the-floor drums, a sixteenth-note arp, high bells, and open hats with claps.
- **Tidepool Lanterns**, ambient, D major, 80 BPM, 2:12. Core: a slow triangle drone pad. Then a sine sub, a
  soft kick with shaker, FM bells, a glass pad and fireflies (high bell pings).

## Later

- More tracks, one per planned genre.
- The FM-1's key lights as extra color: lighting the next note, flashing on hits. Never needed to play. This
  could come from a small game firmware, driven by the browser over SysEx (Penumbra's `backup.c` framing is a
  model).
- Difficulty levels written into the charts, and a chart editor in the browser.
