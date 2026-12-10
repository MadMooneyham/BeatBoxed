# BeatBoxed: design

## What it is

An original rhythm game. Notes fall down a highway toward a hit line, and you play them on the FM-1. The twist
is **fullness**: how well you play decides how full the music is. The game owes nothing to any existing rhythm
game: the tracks, the visuals and the names are all its own.

## Principles

- **Fun to play comes first.** Generous windows, no penalty for stray presses, and never silence.
- **Fullness is the sound**, not an indicator. The meter only shows what you're hearing.
- **The browser does the game.** Sound, picture, timing and scoring all run in the browser. The FM-1, on
  BeatBoxed's controller firmware, is the controller; its key lights (the next note) and its screen add colour,
  but playing never needs a look at it.
- **Synthesized, original music.** No samples. Each track is built in layers so fullness has something to
  add and take away.
- **The screen is the FM-1.** Nobody should have to translate a picture into a controller layout mid-game, so
  the whole FM-1 is drawn and the notes land on its own keys.
- **Colorful and flashy.** "Maximum dopamine with this little toy" (David).

## The picture

- **The whole FM-1** at the bottom of the screen, drawn after the product photos: a rounded slab with a soft
  bevel, the keybed recessed into it, silicone keys that are tall pills with a light stripe down the middle
  (16 along the front, 11 in a row behind, the last of those tall), the labels printed under the back row
  (OP1 ... POLY) and the dots in its gaps, small knurled knobs with a white dot, the screen in a thick black
  bezel, and the buttons in a recessed tray. Black key *k* sits between white keys `BLACK_AFTER[k]` and the next
  one (as in Penumbra's `web/emu`).
- **Your FM-1's finish.** The menu offers the seven finishes the FM-1 is sold in (Black, Black & Green,
  White & Grey, White & Green, White & Blue, Purple, Orange: a retailer's variant list, December 2026). Their
  colours are sampled from the variant photos into `js/fm1-colors.js`: a body colour, plus a second colour for
  the keybed, the keys and the button tray. The drawn FM-1 takes the chosen one.
- **The key stripes are the lights.** A key's stripe glows its group's colour as a note heads for it, and the
  whole key flashes when pressed.
- **Distorted so the lanes stay clear.** On the real FM-1 the top panel (the screen, the knobs, the buttons)
  sits behind the keys, right where the highway has to come in. So the panel is split into two wings leaning
  along the highway's edges. The left wing holds the screen, MASTER, SELECT, PRESETS, ALGORITHM and OCT-/OCT+;
  the right wing holds K1-K4 and the 2 x 6 buttons. Everything stays on its own side, as on the instrument.
- **The highway** comes out of an eclipse on the horizon (Lunar Eclipse Forge) and lands on the keybed in
  perspective. White notes land on the front row, black notes on the back row, and knob turns come down as
  amber bands across the whole width, since any knob counts.
- **The drawn FM-1 plays along.** Keys light up before their notes arrive and flash when pressed. The drawn
  screen shows the combo, fullness as a ring and the layers playing. The knobs glow and spin with your turns,
  and the buttons run a light chase on the eighth notes that grows with fullness (all twelve in rainbow at
  0.86 and up).
- **Fullness shows everywhere**: the corona grows, the stars stream faster, the sky and the nebula clouds
  brighten, searchlight beams switch on one by one from 0.3 up, and the body's rim light gets stronger. The
  eclipse's rays are the music's own spectrum (an AnalyserNode on the master), lows at the top. A layer coming in flies in as a banner ("+ DRUMS").
- **Hits sparkle**: particle bursts in the note's colour (gold flecks for perfect, a rainbow for marvelous), a
  shock ring, a beam back up the lane on a perfect or better, and a popping judgement. The combo counter punches
  on every hit, turns gold at 50 and rainbow at 100; milestones from 50 spin light rays. With the life gauge on,
  its bar sits at the top and the screen's edges throb red when it is low. Notes leave light trails. Combo milestones (10, 25, 50, 75, 100 ...) flash the screen, shake it and throw up a big
  "50 COMBO!".
- **Colours mean places**: the four groups of white keys are cyan, lime, gold and pink everywhere (zones,
  notes, key lights), knob turns amber.
- **Black against white, at a glance** (David's playtest, 2026-12-07: the black-key notes didn't stand apart).
  White-key notes are bright pills in their group's colour. Black-key notes are dark like the keys: ink
  gems with a white rim and a white halo, a little larger, with a minimum size so they read far up the
  highway. In exact mode each black key also has its own dark slot down the highway, so the floor looks like
  the keyboard from above, and the black keys' stripes light white. In zone mode a black note is a dark bar
  across, rimmed in white and dotted like a row of keys; on Hard a shorter bar over its group of black keys,
  rimmed in the group's colour. Easy has no black notes. Each track picks its sky and corona hues
  (`theme` in its song file).

## Difficulty and lanes

| Level | Chart | A press counts when it is | A knob turn asks for |
| --- | --- | --- | --- |
| Easy | The notes on the beat, about a beat apart; the rest play by themselves | any white key in the note's zone; no black keys (a black note comes as a white one) | nothing: the turns play themselves |
| Normal | Every note | any white key in the note's zone; any black key for a black note | any knob, either way |
| Hard | Every note | the exact white key, or its neighbour (capped at "good"); any black key in the note's group | the named knob, K1-K4, either way |
| Expert | Every note | the exact key, white or black | the named knob, K1-K4, the right way |

**The black keys step up one level at a time** (David, 2026-12-10: "No black, full bar, zones, individual
keys"; before, a black note on Easy already needed the back row):

- **Easy: no black keys.** A black note becomes a white-key press in the zone of the nearest white pitch (the
  lower one on a tie), drawn as a white note there. It still sounds its own pitch.
- **Normal: the full bar.** Any black key counts; the note is a dark bar across the whole highway.
- **Hard: black zones.** The black keys come in four groups matching the white zones and their colours, each
  black key in the zone of the white key on its left: keys 1-3 (cyan), 4-6 (lime), 7-9 (gold), 10-11 (pink).
  Any key in the note's group counts. The note is a dark bar over its group's keys, rimmed in the group's
  colour, a dot a key, and the black lanes are edged in their group's colour.
- **Expert: the exact black key**, a dark gem on its own lane.

**First appearances** (Guitar Hero's way of teaching, David agreed 2026-12-10): a mechanic comes alone, in a
calm spot, before it is asked for fast. The song checker (`compile` in js/song.js, a console warning like the
turns' "a beat clear" one) warns when:

- the song's **first black note** (it first counts at Normal) is off the beat, or has another key note within a
  beat either side (a chord counts as busy);
- on Expert, the **first turn of each knob** is off the beat, or the four beats before it or after it hold more
  than four key notes (more than one a beat).

It only warns: whether to rewrite a flagged passage is David's call (no notes added without his go-ahead). The
fixes so far (David, 2026-12-10, song by song) never change the melody that sounds: a few notes beside the
first black note play themselves (`^`), a hold just before it only rings, a busy turn plays itself, or two
turns swap knob names. A song keeps one on purpose with `deliberate: { black: 'why', K3: 'why' }`: the
checker then notes it (console.info) instead of warning. The Entertainer's and the Habanera's black notes are
the tune itself (the off-beat pickup, the chromatic descent); the Toccata's opening and turns, and the
Bacchanale's K3 turn, are kept as they are.

**The knobs grow with the levels** (David's idea, 2026-12-08), as the keys go from zones to exact. The knob's name
comes at Hard and the direction only at Expert (David, 2026-12-10, evening out the steps: Hard had asked for the
direction and Expert for the name and direction at once). Below Expert a turn shows no arrows, so nothing asks for
a way it won't judge; on Expert the arrows are big, the first slice naming the knob:

- **With no FM-1 connected, the turns play themselves** on every level, as on Easy: the computer keyboard has no
  K1-K4. They aren't judged and don't count in the results; their sound sweeps along with the music. (`?knobs`
  keeps the level's turns without an FM-1, for testing.)
- **Expert's knobs wear the four key colours**: K1 cyan, K2 lime, K3 gold, K4 pink. A turn comes as a band in
  its knob's colour marked "K2", "TURN K2" when it arrives, and that knob glows (and wears its colour as a ring
  all along) on the drawn FM-1. A wrong knob, or the wrong way, costs nothing; it just doesn't count.
- **Each knob sounds its own on Expert**: K1 a noise sweep (everyone's turn sound), K2 a resonant saw zap, K3 a
  chord of fifths opening up, K4 a rising tone. Learning the knobs is also learning what they do.
- **Which knob**: the chart can name it (`~2>` is K2 clockwise, `~4<` K4 back); otherwise K1, K2, K3, K4 in
  turn through the song. (Taking the group of the notes nearby was tried first: melodies sit mid-keyboard, so it
  only ever gave K2 and K3.) Every track has turns in its intro and outro too, so all four come up.

- **Exact keys** come from the melody: one white key per scale step (as Penumbra's own white keys go), with the
  melody's range centred on the 16 keys, so a climbing phrase moves right. A black note (`*` in a chart) takes
  the black key nearest where its pitch would sit. The song's `key` (for example "A minor") sets the scale.
- **Zones** are the white keys in fours (1-4, 5-8, 9-12, 13-16). Melodies sit mostly mid-keyboard, which would
  leave the outer zones idle, so on the zone levels each pitch gets its zone by how often it's played,
  keeping low-to-high order. That means a zone note doesn't always fall in the zone that holds its exact key.

## Fullness

One number from 0 to 1 that moves slowly.

- Every judgement nudges a **target**: marvelous and perfect +0.035, great +0.028, good +0.018, miss -0.035. A stray press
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

## The sound

Not limited by the FM-1's hardware (David, 2026-12-08: "use very good sounding voices"), the voices spend what
a browser can. Still all synthesized, no samples.

- **The master chain**: a low shelf (+2 dB at 90 Hz), a dip in the mud (-2 dB at 320 Hz), air (+2.5 dB at 9 kHz),
  a glue compressor (2.5:1), soft saturation for warmth, and a limiter at -2 dB. The input sits low enough that the
  glue and the limiter only touch the peaks, so the mix keeps its punch and fullness keeps its range.
- **The room**: a stereo hall, rendered once: 18 ms pre-delay, early reflections different on each side, then a
  dense tail whose highs die faster than its lows. A high-pass keeps the bass out of it.
- **The delay**: tape-ish, darker and a little dirtier each repeat; or a ping-pong, each repeat on the other side.
- **The song's mix** (David, 2026-12-08: one shared mix made every classic sound alike): `mix: { room, size, wet,
  glue, ratio, warmth, pingpong, level }` sets the room (`hall`, `plate`, `room`, or a `gated` 80s burst), its
  length in seconds and level, the glue compressor's threshold and ratio, the master's saturation, the delay's
  kind, and `level`, the mix going into the master (dense mixes sit lower, so the glue and saturation stay gentle:
  David, 2026-12-08, "watch the distortion"). Leave `warmth` at its default: more grits up a dense mix.
- **The chorus**: two short delays swaying out of step, one each side. Pads, keys and supersaws send to it unless
  their bus says otherwise (`bus.chorus`).
- **The sidechain pump**: `duck: 0.3-0.5` in a song makes every layer but the drums dip under each kick and swell
  back over most of a beat (most of the dance tracks).
- **The voices**: a layered kick (a falling sine sub, a short body a fifth up, a click, through drive); a snare of
  two tuned shells, a bright rattle and a crack; 808-style metallic hats (six square waves at inharmonic pitches,
  rendered once, so a hat costs one buffer playback); pads of five voices spread across the stereo field with a
  filter that drifts by itself; a driven, doubled bass over a sine sub; a stereo pluck with a breath of noise; an
  FM bell with a detuned twin; a wider, slightly driven lead; an electric piano whose brightness follows the
  velocity, with a tine "bark" and stereo tremolo; the supersaw.
- **The genre voices** (David, 2026-12-08: "more genre-appropriate instruments"): a guitar (a plucked string,
  Karplus-Strong, rendered once per pitch; chords strum, `mute` for funk), a piano (stretched partials, two strings
  a hair apart and a felt hammer, rendered once per pitch and loudness), a string section (six bowed saws, late
  vibrato), a brass section (the filter blats open as the pitch scoops in), a drawbar organ (the footages, key
  click, a rotary speaker), a choir (two voices through a vowel's formants: `ah`, `oo`, `eh`), an 808 bass that
  drops into its note, toms, a rimshot, an 808 cowbell, congas (open or slapped), a crash and a ride (rendered
  once), and the build-up effects: uplifter, downlifter, impact.
- **Checking a mix without ears**: `js/render-test.js` renders tracks offline and measures them. Every track at
  full and at low fullness: no clipping, peaks under -0.5 dB, loudness mostly -8 to -10 dB RMS at full (Pixel
  Lantern Quest's chip voices around -12).

## Reward and punishment

What you hear and see answers how you play, beyond fullness:

- **The effects mix**: hits add to the reverb, delay and chorus and widen the stereo field; misses take it away
  fast (marvelous and perfect +0.05, great +0.035, good +0.015, a miss -0.12). A run of misses leaves the music dry, narrow and
  close; play back into it and the space opens up again.
- **Heat**: the combo heats the picture in tiers (10, 25, 50, 100): the scene pulses harder and moves faster, the
  edges glow (a rainbow from 50), the sparks thicken, the combo number grows. A miss cools it at once.
- **A miss** drains the colour from the picture for a moment and flashes the edges red.

## Note settings

Setup → Notes, kept in the browser: note speed; when a note's key lights, on the FM-1 and on the drawn keys (a
share of the highway's length: as the note appears, soon after (the default), halfway, just before it lands; David,
2026-12-08: the lights came on too late, with the note almost halfway down); note size; light trails; and effects,
Full or Calm (fewer sparks, a gentler heat and miss flash).

## The menu

Songs in a list, filtered by genre (chips) and sorted by difficulty, tempo, title or genre. Difficulty is 1-10 at
the chosen level, worked out from each chart: its notes a second on average and in its busiest four seconds, a
little for a fast tempo, and at Hard and Expert more for playing the real keys (more for black ones: a little at
Hard, which asks for a black key's group, more at Expert, which asks for the key; Easy has none). On a fixed
log scale (one more is about a third more demanding), so a new song never moves the others' numbers; it replaced
1-5 stars on 2026-12-09, when half the songs had five (David: "they all have the same ratings").
The highlighted song previews: its chorus plays (16 bars, looping, at near-full fullness) and its scene animates
behind the menu. The panel beside the list shows its tempo, key, length, difficulty, the four levels with your best
scores, and Play. From the FM-1: SELECT or K1-K4 scroll, ALGORITHM picks the level, PRESETS the genre, PLAY plays.

## Hitting

- Windows, either side of the note: marvelous ±25 ms, perfect ±50 ms, great ±100 ms, good ±150 ms. The
  outer ones are generous on purpose; marvelous is there for players chasing a clean run.
- **The score** (David, 2026-12-09: "a more standard scoring system"): 1,000,000 shared evenly over everything
  judged (each tap, each turn, each hold's end). Marvelous earns its whole share, perfect 98%, great 60%, good
  20%, a miss nothing. The combo multiplies nothing: the score says how well, not how long. A pressed key next to
  the note (Normal's "near") caps at great.
- **Grades**: AAA 990,000 and up, AA 950,000, A 900,000, B 800,000, C 700,000, D below that; E is a failed song.
  **Lamps**: FC (no miss, no dropped hold), PFC (nothing under perfect), MFC (all marvelous). A full combo ends
  the song with rays and fireworks.
- **Failing** is off unless the player turns it on (Setup, "Challenge"); no-fail stays the default, since fun
  comes first. *Life gauge*: it starts at 60%, a miss takes 8%, a dropped hold 4%, and marvelous, perfect,
  great and a hold kept to the end give a little back; empty ends the song. *Sudden death*: one miss or dropped
  hold ends it. A failed song drains to grey, slams FAILED, and goes to the results as an E; it stays out of the
  score board but counts in the stats.
- **Records** stay in the browser (js/records.js): a top-10 board for each song at each level, under the
  name set in Setup, and every play (up to 1,000) for the Stats tab: plays, clears, time played, every
  judgement, grades and lamps, each song's best, the latest plays.
- **Timing** runs on the audio clock. `AudioContext.getOutputTimestamp()` gives what is being heard right now,
  with output latency taken off. MIDI and keyboard events carry their own timestamps, so hits are judged when
  the key went down, not when a frame got round to them.
- **Latency tap test**: clicks at 100 BPM, four to count in and sixteen to tap along to. The median distance
  between the taps and the heard clicks is stored (localStorage) and taken off every hit.
- **Turn notes** are amber bands across the highway with ↻ or ↺ along them. The span is cut into half-beat slices,
  and a slice counts when any knob ticks in it: 90% of the slices is marvelous, 70% perfect, 45% great, 20% good. Turning the
  wrong way counts in full on Normal and Hard (only Expert needs the right way: see "Difficulty and lanes"). While you
  turn, the turn's sound follows your hand.
- **Easy** keeps the notes on the beat that are at least a beat and 0.7 s apart (at the tempo where the note is, so a
  song that speeds up thins out as it goes), and plays the turns itself. The notes it leaves
  out play by themselves, so the melody stays whole.
- **Chords** (David, 2026-12-08: "We can have chords and holds"): notes on the same beat are pressed together,
  each judged on its own key. On the zone levels, a chord's notes in the same zone (or two black notes, on Normal) are one
  press, the top one; on Easy a chord is its top note. The notes taken out still sound, played for the player.
- **Holds**: a note written with `=` has a tail up the lane to where it can be let go. The head is judged like
  any note; the hold's end is a second part of the score: kept to the end (a quarter beat short still counts)
  it is OK! and adds a little fullness, let go early it is NG. NG never breaks the combo or counts as a miss
  (it only loses the full-combo lamp, and on the failure modes costs life). Held, the tail lights up and shortens into the key, and the FM-1's key stays lit.
  Releases come from the keyboard's key-up and the controller's note-off.

## The FM-1: the BeatBoxed controller firmware

The game plays with the FM-1 running BeatBoxed's own controller firmware (`firmware/`), and with nothing else (and
the computer keyboard). David's decision, 2026-12-07, after playtesting on Penumbra.

**Why not Penumbra.** Penumbra sends its white keys as VOX plays them: in the scene's key and scale, at the
white keys' octave. A journey travels by itself (every 16 bars as made) and each scene can have its own key, so
which note a key sent kept changing, and presses landed in the wrong zone. Key learn, holding the scene over
MIDI and warnings were workarounds; a firmware of our own removes the cause. (Penumbra's knobs also only send
on HOME with nothing held, and its own sound answers the keys.)

**What the controller is.** Penumbra's platform (Felucca's hardware layer, USB, the update loader and the
installer protocol, the screen, the panel calibration), unchanged but for the USB name, with a small app:

- every key a fixed note (53-79, F3-G5, chromatic, as the keys are laid out), every knob a relative CC, MASTER
  a CC, every button a CC, always: no pages, no holds, no sound;
- the game sends back the keys' lights (dim as a note comes, lit just before) and the buttons', and what the
  screen shows: a ring that fills with the music, the combo, the last judgement; idle, the name and how to
  connect. All of it is extra colour: playing never needs a look at the FM-1;
- it names itself "BeatBoxed FM-1" over USB. The game finds it by that name, and every FM-1 web installer still
  finds it by "FM-1";
- package identity `FM-1_760` (Penumbra 73, Ombak 74, Tsukimi 75, BeatBoxed 76); a release build carries its
  version in it, `FM-1_76XXYYZZ` (1.0 is `FM-1_76010000`), and its screen says `CONTROLLER 1.0`.

The MIDI in full: `firmware/PROTOCOL.md`. Building and installing: `firmware/BUILDING.md`.

**Installing.** The game page serves the package (`firmware/beatboxed-fm1.fwsc`) to Felucca's web installer
(`js/vendor/`, as Penumbra's installer uses it): Setup, "Install the controller firmware". Going back to the
firmware a player had before is their own job, with that firmware's installer; a backup-and-return round trip
was considered and dropped, because the FM-1's update protocol can't read the installed firmware back.

**On the FM-1 itself**: PLAY starts a track (the last one, or the first) from the menu or the results, HOME
leaves a track, MASTER is the game's volume.

Charts still keep knob turns a beat clear of key notes (`song.js` warns): the hand needs the time to move.

## Song files

A track is one file in `songs/`, listed in `songs/index.js`. Copy an existing track to start a new one.

```js
export default {
  format: 1, id, title, genre, vibe, bpm,
  key: 'A minor',                                 // the scale the chart's notes are laid on the keys by
  theme: { scene: 'eclipse', hues: [300, 190], corona: 320 },   // the scene and its colours (HSL hues)
  delay: { beats: 0.75, feedback: 0.4 },         // the shared delay's time, in beats
  lead: { inst: 'lead', opts: {...}, bus: {...} }, // the voice the player's hits play
  layers: [ ... ],
  sections: { name: { chords, melody, step, mute, extends, transpose, fx, fill }, ... },
  form: ['intro', 'verse', 'chorus', ...],
};
```

**Layers**: `{ name, core: true | enter: 0..1, part, inst, opts, bus: { gain, reverb, delay, pan } }`, where
`part` is one of these (a bus can also take inserts, in this order: `lofi` (true, or `[low, high]` Hz: an old
record's band and honk), `hp`, `lp` (Hz), `drive` (0..3, saturation to distortion), `crush` (bits: a sampler's grit),
`phaser` (its sweep in Hz), `lpMove: { section: [from, to] }` (a low-pass ramping across that section, French
house's filtered loop or a build opening up; wide open elsewhere), `gate: 'x.xx...'` (a trance gate: the bus chopped
to that sixteenth pattern every bar)):

- `chords`: the bar's chord voiced near `center` (each tone placed as close to it as possible, so the voice
  leading takes care of itself), plus the root in octave `root` if given. `pattern` is a rhythm: `'x'` holds
  the whole bar, `'x...x...'` gives sixteenth steps and `-` holds a note on.
- `line`: chord-relative degrees, one token per `step` beats (0.25 as standard). `1 3 5 7` are the chord's
  own tones, `8 10 12` the same an octave up, `9` the ninth and `b` the slash bass. `'` goes up an octave and
  `,` down. `.` rests, `-` holds, and `!` accents. `octave` sets where the root sits.
- `drums`: `{ voice: 'x...x...' }`, where `x` is normal, `X` loud, `g` a ghost and `o` an open hat. `kit` maps
  each voice to an instrument, a gain and opts. A song's `drums: 'tr909'` (or `'tr808'`; a layer can have its own)
  plays the kit on that drum machine, X0X's own engine (dsp/README.md): kick, snare, clap, hat, open, tom (by its
  pitch), rim, cowbell, ride and crash become the machine's voices at the same loudness, the rest stay synth voices.
  A piece's `machine: { tune, decay, ... }` sets its knobs there (0..1); `synth: true` keeps it a synth voice.
  Genres: the 909 for house, techno, trance, acid, big room, bounce, Goa, darksynth and the hardstyle hats; the 808
  for moombahton, future bass, downtempo, synthwave. An `acid` voice is the TB-303 itself. `drums: 'studio'` or
  `'lofi'` plays it on a recorded acoustic kit instead (SAMPLES.md: kick, snare, rim, hats, toms, ride, crash; the
  rest as they were): studio for drum & bass, disco, beginner and ambient; lofi for lo-fi and boom bap.
- **Engines, never whole firmwares** (David, 2026-12-09: "Pull the voice code for everything we need. Do not use
  the firmwares that way. We cannot trust them."). From a hub firmware take only its sound code (voices, filters,
  envelopes, effects), built into a small wasm of our own with nothing else running: no screen, menus, flash, timers,
  USB or main loop. The first Juno ran FM-106's whole browser build; its render waited on the firmware's millisecond
  loop, and after about 70 seconds of Greensleeves' pad one render took 35 seconds and froze all the sound. The
  engine alone (`dsp/wasm/juno.c`) plays the same stream with its worst block under half a millisecond, matching the
  old pad within 0.2 dB in every octave. X0X (`dsp/x0x/`), Monohull (`dsp/monohull/`) and FM-106's effects already
  came this way; the effects and the synths are now our own in Faust (dsp/README.md), and only X0X still plays. Test a new engine by replaying a real song's stream into it in Node before it goes in.
- Recorded instruments: piano, strings, brass, flute, clarinet, upright, guitar (a Gretsch, plucked and muted; its
  `drive` through the synth's amp), choir and percussion play recordings
  (SAMPLES.md) with their synth voices as fallback; `opts: { synth: true }` asks for the synth. New voices with them:
  `horn`, `trombone`, `oboe`, `sax`, `harp`, `pipeorgan`, `vibes`, `glock`, `tubular`, `marimba`, `pizz`, `bongo`,
  `tambourine`, `claves`, `woodblock`. The drawbar organ stays synthesized: there is no free tonewheel recording.
- `pad` is a Juno-106 in Faust (js/juno.js, dsp/faust/juno.dsp: FM-106's knobs, envelope tables and A14 Flutes, its
  chorus I), 16 notes, held at full sustain, the song's `cutoff`, `a` and `r` turned into its knobs (measured on FM-106); a triangle or swept pad, or `synth: true`,
  stays the synth voice. The effects are BeatBoxed's own in Faust, in float (js/fx.js, dsp/README.md): Zita-Rev1 halls
  and room, a tape delay and ping-pong, a Juno-style chorus, with the knobs of the X0X and FM-106 effects they replaced
  (those popped under load); `gated` keeps its convolver. `?fx=off` hears the engine's own,
  `?samples=off` the synth voices instead of the recordings.
- `lead`, `bass`, `reese`, `pluck` and `hoover` are our analogue synth in Faust (js/mono.js, dsp/faust/voice.dsp and
  super.dsp, which keep the knobs of Monohull, the monosynth that played them before), each from one of its factory patches (SAW LEAD,
  FAT BASS, SUPERSAW) or its default saw, with the song's opts mapped on: cutoff in Hz, q to resonance, a / r / decay to its
  envelopes, the lead's `voices` to its two oscillators, the bass's `blip` to the filter envelope. Lead, pluck and hoover
  play chords (16 notes, a stolen note fading over 5 ms); the bass and reese are one voice, legato, with glide. `keys` is a recorded
  Rhodes (jRhodes3d). `opts: { synth: true }` asks for the synth voice.
- `riff`: exact notes, a hook that keeps its shape whatever the chord: `'F#4 F#4 A4 F#4 C#5 ...'`, one per `step`
  beats (0.25 as standard), looped through the section; `.` rests, `-` holds, `!` accents. A key change moves it.
- `notes`: a list of notes, played as written: `notes: [{ beat, note, dur, vel }]`, beats from the song's start.
  This is what a MIDI track becomes.

A `pattern` can also be `{ default: ..., <section>: ... }` to change per section. A section's `mute: [...]`
holds a layer out of that section whatever the fullness; a layer's `only: [sections]` keeps it to those (a
counter-melody for the choruses, say), and `skip: [sections]` keeps it out of them.

**Fills**: a drums layer's `fill` (a drum map, or `{ default, <section>: map }`) takes over the last bar of each
section, into whatever comes next. Not when the same section follows (a fill marks a change), not at the song's
end, and not where a section says `fill: false`.

**Sections**: `chords` gives one chord per bar (`%` repeats the last), and that sets the section's length.
`'D,A'` splits a bar between two chords (`'D,A,Bm,F#m'` four), for harmony that moves faster than the bar.
`melody` is the chart, one token per `step` beats (0.5, eighths, as standard):

| Token | Means |
| --- | --- |
| `E5`, `C#4`, `Bb3` | A note to hit on the white keys |
| `*A5` | A note to hit on the black keys (accents) |
| `D5+F#5` | A chord: the keys pressed together (`*` works on each) |
| `-` | The note before goes on sounding (it doesn't need holding) |
| `=` | The note before is held: keep the key down until here (see "Hitting") |
| `.` | Rest |
| `^` | Before a note or a turn (`^E5`, `^~>`): it plays itself. It sounds as written but is never in the chart, at any level (a hold marked so is just a note that rings), and the first-appearance check skips it |
| `~>` / `~<` | A knob turn starts, ↻ or ↺; `~2>` names the knob (K2) for Expert, keeping its place in the K1-K4 rotation (naming one moves no other) |
| `~` | The turn goes on |
| `\|` | A bar mark, for reading only |

**Building a song up**: a section can be a variation of another, and can carry its build-ups and drops:

- `extends: 'chorus'`: the chorus's chords and settings, with this section's own changes (a new `melody`, say).
  Layer patterns, `only` and fills keyed by the base section apply to its variations too.
- `transpose: 2`: a key change, in semitones. The backing and the melody's sound move; the keys the notes land
  on don't, so the player plays the same shapes higher. Give the sections after it the same `transpose` to stay
  in the new key.
- `bpm: 140` changes the tempo from that section on; `bpm: [126, 134]` speeds up (or slows) across the section.
  Everything runs through the compiled song's tempo map (`secAt(beat)`, `beatAt(sec)`, `spbAt(beat)`), so the
  judging, the picture and the sound stay together however the tempo moves.
- `beats: 5`: the section's bars have five beats (Mars's 5/4 in The Planets; `beats: 3` for 3/4), 4 when left out.
  Everything counted in bars follows: the chords (one a bar), the fill (the whole last bar), `riser`, `sweep` and
  `dive` (in bars), the trance gate (its steps across the bar), the bar lines on the highway and `?from=<bar>`.
  Patterns loop by their own length, so a layer playing there needs one that fits the bar: 20 sixteenths for 5/4,
  12 for 3/4 (keep such layers to those sections with `only`).
- `lead: { inst, opts }`: the tune changes instrument in this section (a piano before the drop, a synth after).
  It can bring a `bus` of its own (its sends and inserts: a lo-fi sampled piano, say).
- **The lead stack** (David, 2026-12-08: a single instrument on the tune sounded off): a song's or a section's
  `lead` can carry `with: [{ inst, opts, octave, gain }]`, voices doubling the tune quieter than the main one (a
  supersaw with a piano and a bell an octave up, say). Every track has one that suits its genre.
- `fx: { riser: 2, crash: true, impact: true, down: true, sweep: 4, scratch: true }`: a white-noise riser over the
  section's last bars (`riser: n` bars, `true` = 2) into the next section; a crash cymbal or a deep impact on its
  downbeat; a falling sweep over its first two bars; `sweep: n`, the whole backing thinned from the bottom up
  over the last n bars (a high-pass opening, back full on the next downbeat); `scratch`, two turntable scratches
  on its last beats. They play whatever the fullness, louder the fuller it is.
- **Sound like the genre** (David, 2026-12-08: the first classics sounded like a toy synth): each track leans
  on its genre's own voices and production (electro swing's muted trumpets and old-record band, big beat's
  crushed break and 303, electro house's dirty bass and pumping saws), not the soft general-purpose voices.
  Then further (the same day): each classic in a very distinct, synth-native genre, made the most typical example
  of it, with the genre's own mix (`mix`) and the composer's tune bent into its phrasing, the pitches kept.

The tracks follow a shape like: intro, verse, a build with a riser, chorus (crash), the verse again with a new
tune, build, chorus, a breakdown, the last chorus up a step, outro.

**Maximum stimulation** (David, 2026-12-09: Habanera's first cut "sounds a bit anemic"; "we are not hardware limited
to the FM-1 ... these songs need to sound amazing and be very progressive in order to elicit maximum dopamine
release ... pack a huge amount of stimulation and novelty into these very short songs"). Every song:

- **Something new every four bars.** Sections are four bars long (`extends` carries a section on with changes), and
  each one brings something: a layer in or out, a new lead stack, a beat switch-up, an ear-candy hit, a move on the
  backing. Nothing sits still for eight bars. Each four bars ends with a fill or a move (`fx`: `gap`, `stutter`,
  `tapestop`, `dive`, `swell`, `shout`, `riser`, `sweep`).
- **Dense**: 15-20 layers, the drops carrying most of them. Leads are stacks of three or four voices (an octave,
  a body, a bite). Drums are layered (a kick with a sub boom, a snare with a clap, hats, percussion, fills).
- **Moving space**: ping-pong delay throws, auto-panned percussion (`autopan`), filter rides (`lpMove`), risers and
  reverse swells into every drop, impacts and crashes on it, air horns and shouts where the genre has them.
- **Escalation**: each pass of the theme bigger than the last; the last drop the biggest (a key change, a faster
  tempo, or both, and everything at once).
- **Novelty, not a formula** (David, 2026-12-09: "only when it's appropriate for the context, not universally. It's
  all about novelty"). Every tool here is used where it fits the song and its genre, and no song should feel like
  the last one put through the same machine. Tempo changes are one such tool: Habanera eases in, pushes up, falls
  back for the breakdown and races into the last drop, but a song whose genre lives on a locked tempo keeps it.
  Ramps are `bpm: [from, to]`, jumps a plain `bpm`.
- The composer's notes stay exactly as written: the stimulation is all production, rhythm and arrangement.

The backing's moves (`fx`, on the backing only: the player's notes, shouts, horns and swells go on through them):
`gap: 1` cuts it dead for the last beat(s), `stutter: 2` chops it faster and faster over the last beats, `tapestop: 1`
slows it to a stop, `dive: 2` takes it under water over the last bars. Ear candy: `swell: 2` (a reverse cymbal into
the downbeat), `shout: true` (a crowd's HEY! on the last beat, or a list of beats), `horn: true` (air horns on the
downbeat). `shout`, `airhorn` and `laser` also work as drum voices in a kit. A bus can take `autopan: <Hz>`.

A section can give `bars: 8` instead of `chords` when no layer needs chords (only `drums` and `notes`
layers). A song can skip `form` and `sections` altogether and give `bars: 64`: one long section.

**The chart as a list**: `chart: { notes: [{ beat, pitch, dur, black }], turns: [{ beat, end, dir }] }`,
beats from the song's start, adds to (or replaces) the section melodies. This is what a MIDI melody track
becomes.

**Classics**: a song built on an out-of-copyright melody says so with `after: 'Composer, Work (year)'`; the menu
shows it as a "classic" with the credit. **The notes come from the most popular version we can use** (David,
2026-12-10: "Always preference the most popular rendition that we can use. Just don't add nonsense to it without
explicit planning and permission from me."): the version people know best, as long as it is out of copyright
itself, whether that's the composer's own score or a public-domain arrangement (Liszt's piano Danse Macabre, an
old printed edition). Never a still-copyrighted arrangement, edition or recording; when unsure which version is
the familiar one or whether it is free, ask David. Credit the arrangement too (`after: 'Saint-Saëns, Danse
macabre (1874), after Liszt's transcription'`). The arrangement around it is BeatBoxed's. **Style and rhythm,
never notes, unless David agrees** (David, 2026-12-09:
Swan Lake was "by far the best one", the only classic where every melodic moment is the composer's own; "the fun
is from really exaggerated representation of the genre juxtaposed with a familiar work"): change the genre, the
voices, the mix, the tempo, the phrasing, the octave, and how long or chopped the notes are, but never add notes or
phrases of our own without planning them with David and his go-ahead first. No invented interludes, counter-melodies, riffs or build melodies. Intros, builds, breakdowns
and outros use the composer's own fragments re-timed: a motif repeated faster into a drop, the tune in long held
notes in a breakdown, a phrase chopped into stabs. Backing made from the work's own harmony (its chords, arpeggios
of their tones, a bassline on their roots) is style and fine; held chords on the tune's long notes take their tones
from the work's chords. Push the genre to caricature instead of inventing material. Songs "in the style of" something have their own
riff and melody: the style is borrowed, never the tune.

**Which key a note lands on** comes from its pitch and the song's `key` (see "Difficulty and lanes").
`node tools/check-songs.mjs` prints how a chart spreads over the zones and keys, and warns when a melody spans
more than the 16 white keys.

**Instruments** (`js/audio.js`): kick, snare, clap, hat, shaker, tick, pad, bass (an acid line is `bass` with a high
`q` and `blip`), sub, pluck, bell (2-op FM), lead, flute, chip (pulse at any duty, or `wave: 'triangle'`), chipnoise
(stepped-noise kick, snare or hat), reese (detuned saws, a breathing filter), supersaw (seven saws spread in pitch and stereo), keys (an FM electric
piano), crackle (vinyl), riser (the turn sounds); and the genre voices: guitar (`bright`, `decay`, `mute`), piano,
strings (`a`, `r`, `cutoff`, `vibrato`), brass (the same), trumpet (`mute`: 'open', 'harmon', 'wah'; `scoop`,
`vibrato`), clarinet (`dark`), upright (a plucked double bass), organ (`bars`: six drawbar levels 0-8, `rotor`: 'fast'
or 'slow'), choir (`vowel`), bass808 (`glide`, `decay`, `drive`), tom (`pitch`), rim, cowbell (`pitched`: it plays the note, phonk's cowbell lead), conga (`pitch`,
`slap`), crash, ride, uplifter, downlifter, impact; the dance voices: acid (a 303: `cutoff`, `q`, `env`, `decay`,
`drive`; a '!' note is an accent), electro (the dirty electro-house bass: `cutoff`, `env`, `drive`, `wobble`), scratch
(`len`, `strokes`); supersaw also takes `env` (a stab's filter snap), `drive`, `sub`, `voices` (how many saws),
`bend` (cents it slides in from, future bass) with `bendTime`, and `wubs` (filter wobbles per note). The bass
music voices (David, 2026-12-08: "the most trance trance song that ever tranced"): wub (the dubstep growl: an FM
saw through a moving filter, `wubs`, `lo`, `hi`, `fm`, `drive`, `sub`), bounce (Melbourne bounce's squeaky lead:
`dive`, `q`, `decay`), screech (hardstyle's: `bend`, `sweep`, `drive`), hardkick and revbass (hardstyle's kick and
its reverse bass, drum voices: `note` Hz, `decay`/`len`, `drive`), hoover (the rave hoover: `swoop`, `cutoff`),
talkbox (a voice through a talk box, its vowel moving: `from`, `to`, `glide`); snare takes `gated` (the 80s gated
reverb: true or a hold time). `checkVoices()` in `js/render-test.js` renders each one alone.

**Swing**: `swing: 0.22` (the song's, or a layer's own) makes each off-beat sixteenth of the backing late by that
much of a sixteenth. The chart stays on the grid.

**Scenes**: `eclipse`, `aurora`, `tunnel` (rings of light out of a core: the fast tracks), `pixel` (an 8-bit sky,
a striped blocky sun), `skyline` (a city either side of the highway, its windows lighting up as the music fills).

## Ready for the creator (later)

David's plan: a song creator where players drop in a MIDI file and set custom animated backgrounds and
graphics. It isn't built yet; the base game is shaped so it won't need a rewrite:

- **Songs are pure data** (`format: 1`, no functions anywhere), so a level can be saved, shared and loaded as
  JSON. `compile()` reads built-in tracks and levels the same way. Bump `FORMAT` in `song.js` when the format
  changes, and keep reading the older ones.
- **MIDI-shaped input already works**: `notes` layers (a MIDI track as backing), the `chart` list (a MIDI
  melody as the chart), and songs with `bars` instead of chords. A MIDI import is a converter into these.
- **One library** (`js/library.js`): built-in tracks plus the player's levels, kept in this browser.
  Dropping a level file (`.json`) on the menu adds it, and it shows as "your level" with a remove button.
- **Safety**: a level is read with `JSON.parse`, never run as a script, so someone else's level can't run code.
  `validate()` checks it (id, title, tempo, a core layer, known parts, instruments and scene, and that it
  compiles to a chart of at most 15 minutes), and the menu escapes its text.
- **Scenes are pluggable** (`js/scenes.js`): everything behind the highway is a scene a song picks
  (`theme.scene`), coloured by `theme.hues` and `theme.corona`, given fullness, the beat and the music's
  spectrum. There are five (see "Scenes" above). Custom backgrounds become more scenes, or one scene that
  reads the level's own pictures and parameters.

## Tracks

The originals first, then the classics (the menu sorts them by difficulty, tempo, title or genre).
All are written for BeatBoxed (no samples, no covers). The classics take a public-domain melody from its
best-known free version (the composer's score or a public-domain arrangement), credited, and the arrangement is
BeatBoxed's own.

| Track | Genre | Key, tempo, length | Scene | Core, then the layers fullness brings in |
| --- | --- | --- | --- | --- |
| First Light Steps | Beginner | C major, 76, 2:57 | aurora, dawn | piano, soft strings; sub, shaker and soft kick (tom fills), bells, birds, nylon guitar, choir. Quarter notes on the beat. Last chorus up a step |
| Neon Causeway | Synthwave | A minor, 104, 2:37 | eclipse | saw pad, hat clock; octave bass, big snare and tom fills, arp, synth brass, bells, claps. A pre-chorus riser; last chorus up a step |
| Tidepool Lanterns | Ambient | D major, 80, 2:48 | aurora | triangle drone; sine sub, soft kick and shaker (rimshots in the choruses), cello, piano drops, choir, strings, fireflies. Last chorus up a step |
| Rainy Window Study | Lo-fi (swung) | F major, 80, 2:36 | eclipse, warm | electric piano, vinyl; round bass, dusty drums (rimshot verses, snare choruses), nylon guitar, strings, bells. A new tune for the last chorus |
| Paper Kites | Boom bap (swung) | F minor, 88, 2:44 | eclipse, amber | electric piano, vinyl; sine bass, boom-bap drums, a piano loop in the choruses, horn section, vibes, strings |
| Copper Tides | Downtempo | G minor, 92, 2:26 | aurora, copper | warm pad, shaker; bass, drums with tom fills, congas, clean guitar through the delay, electric piano, bells, strings |
| Glitter Ferry | Disco | G major, 118, 2:18 | eclipse, pink and gold | string section, hats; octave bass, four-on-the-floor with snare-roll fills, congas and cowbell, muted funk guitar, horn stabs, choir, bells. Builds with risers; last chorus up a half step |
| Open Late | House | C minor, 124, 2:04 | skyline | kick, piano stabs; offbeat bass, hats, claps and shaker, drawbar organ, choir chops, strings. Builds with risers; last chorus up a step |
| Concrete Lumen | Techno | E minor, 128, 2:00 | tunnel | kick, dark drone; offbeat bass, hats and claps, rimshots and toms, acid line, ride, stabs, bells. A breakdown and a long riser |
| Summit Signal | Trance | B minor, 138, 1:58 | tunnel, ice | pad, kick; rolling bass, hats and claps, snare-roll builds, arp, choir, gated supersaw, bells. Supersaw lead; last chorus up a step |
| Pixel Lantern Quest | Chiptune | C major, 140, 1:43 | pixel | pulse chords, noise hats; triangle bass, noise drums, fast arp, echo, harmony, bells. Last chorus up a step |
| Velocity Bloom | Drum & bass | D minor, 172, 2:14 | tunnel | pad, shaker; reese bass, the break, piano, arp, strings, ride and claps, choir. The chart moves in quarter notes (half-time), so it stays playable |
| Dust Engine | Trance | F# minor, 136, 1:46 | tunnel, amber | kick, pad; rolling bass, hats and snare-roll builds, a sixteenth-note supersaw riff, stabs, choir, bells. A turn-of-the-millennium anthem of its own |
| Phosphor Lines | Acid trance | A minor, 138, 1:51 | tunnel, lime and violet | the 303 closed down, a Juno pad; the kick, a rolling bass, hats and claps, a second square 303, rim and cowbell, stabs, zaps, a gated saw, plucks on the ping-pong, ride, strings, choir, bells. The 303 is the star, its filter riding every section; a hook of our own on a 303 stack, then a supersaw; the knobs as a second instrument: each of K1-K4 brought in alone in a calm spot, then two squelch sections trading hook stabs with turns. The first black key alone in the breakdown; the last drop a step up |
| Mycelium Drift | Progressive psy | E Phrygian, 138, 1:51 | aurora, green and violet | a Juno pad, bells; the kick and the psy roll (three sixteenths after each kick), hats, claps, a shaker, rim and woodblock, a squelching 303 in the deep sections, a sixteenth pluck arp, zaps, a gated saw at the peaks, strings and choir. Hypnotic and gentle: a few notes on white keys only (Phrygian's half step, then a slow climb) on a pluck, then wood (flute, marimba), then a warm detuned lead over a 303; each knob alone first; the one black key alone in the breakdown |
| Ode to Joy | Happy hardcore (Beethoven, 1824) | D major, 175-180, 1:50 | eclipse | a rave piano (driven, an octave doubling), a saw pad; the hardcore kick, offbeat bass, snare-roll builds, saw stabs, arp, choir, a hoover. Each statement dressed anew: a lone rave piano, a half-time beat creeping in, two drops on an eleven-voice saw over a hoover (the second skipping harder), a half-time break where a choir sings back every other two bars, a held breakdown, builds on his opening hammered faster, a breakdown of the tune in long notes, a build that pushes the tempo, two last drops a step up. The drops end their phrases on held chords |
| Ode to Joy (Big Room) | Big room (Beethoven, 1824) | D major, 128, 2:45 | skyline | saw pad (its filter opening through the builds), a grand piano; the festival kick, sub, bouncing octave bass, claps, toms and rimshots, congas, saw chords, brass, choir. A piano, claps creeping in, two drops on a driven saw stack (rolling bass and toms in the second), a stripped groove where brass calls and the player answers, a breakdown of the tune in long notes, the last drops a step up on festival horns |
| Hall of the Mountain King | Trance (Grieg, 1875) | B minor, 116-160, 2:12 | tunnel, green | plucked strings, strings; rolling bass, drums and snare-roll builds, a nine-voice saw riff of Grieg's first bar (low, twice as fast) and a trance-gated pad in the drops, timpani, brass, choir; a big hall and ping-pong delay. Speeds up all the way, as Grieg's does; the tune up a fifth the third time |
| Canon in D | Future bass (Pachelbel, c. 1680-1706) | D major, 140, 2:00 | aurora | a warm saw pad, a sub on the ground; a half-time trap beat, huge pumping chords that bend in and wobble, vocal chops, a choir. A canon: each line the player plays goes on behind the next (chops, choir, plucked saw, saw): the ground on a soft electric piano, the two violin lines on a breathy saw, the quarter-note line, the running eighths on a bright saw in the drop, the chops in the second; the breakdown plays both violins at once; the last drop a step up, every line at once |
| Greensleeves | Organic house (Ballet's lute book, c. 1590) | A minor, 118, 2:18 | aurora, green and gold | a Juno pad, a Rhodes rocking in threes; congas and bongos in triplets against a round four-on-the-floor, a shaker, claves, claps and hats, a rolling bass, a triplet pluck on the ping-pong, a marimba, strings, choir, birds. The 6/8 tune lilts in threes over the kick's fours: a breathy flute over a harp, a marimba, drops on a Monohull pluck stack and a soft saw lead with a choir, a breakdown on the Rhodes at half speed, a build on his first three notes, the last time a step up |
| Swan Lake | Darksynth (Tchaikovsky, 1876) | B minor, 112-120, 2:17 | eclipse, violet | a dark saw pad, a sequence on the delay, ghostly voices; a distorted sixteenth bass, the gated snare and tom fills, arp, driven brass, a reese growl, choir. The theme on a haunting saw, an analog lead, a huge, closed driven saw over low brass and a reese (held chords at each end), then an octave down on metal guitar power chords; a horror-film piano breakdown of the theme in long notes; the last drop with a saw an octave up |
| Habanera | Moombahton (Bizet, 1875) | D minor, 92-124, 2:05 | eclipse, red and gold | 14 four-bar sections, each bringing something new: Bizet's cello habanera on a plucked bass (an 808 in the drops), an old record, strings, auto-panned congas and claves, the dembow (half-time, full, open hats, a half-time switch-up), stabs, plucks on the ping-pong, horns, a reese, tribal toms, lasers, crowd shouts, castanets, flamenco strums, choir. The opening phrase only (the triplets bent into sixteenths, the turn on F left out) on a muted trumpet, a talk box, a squealing Dutch-house stack (bigger the second time), an octave down on a wobbling growl, a Spanish guitar in long notes; air horns, gaps, stutters, tape stops, a dive and reverse swells between them; tempo always moving: in at 92, pushing to 112 for the drops, back to 92 for the breakdown, a build racing to 120, the last drop a step up at 124, slowing out |
| Bacchanale | Goa trance (Saint-Saëns, 1877) | D minor, 140, 1:36 | tunnel, violet and gold | 14 four-bar sections at a locked tempo, over a drone on D: a snake charmer's pipe (a reedy clarinet, a flute, a breath of squeal) with tabla and a sitar's drone; the half kick, then the rolling bass and a 303 singing the theme low; a build of his opening run into a gap; drops on a goa saw lead with acid, a gated saw pad, zaps and ping-pong plucks, a bell answering; call and response (the band answers the player's bars on the pipe); a canon, the theme chasing itself an eighth behind over broken drums, into a tape stop; a temple breakdown (his theme in long notes on strings, flute and choir, a heartbeat kick); the last drop with everything, the theme low on a 303 too, then up a fourth; the pipe sinking at the end. The flutes' dance theme only, from the full score (Durand) |
| Toccata | Darksynth (Bach, BWV 565) | D minor, 76-120, 2:16 | skyline, blood red and violet | 14 sections: the opening flourish on a church organ, Adagio, a bell tolling; the third flourish and the great diminished chord as the tempo surges to 112; the Prestissimo runs as the drums and a pulsing bass kick in, then an octave up on a screaming synth; the cascade of broken chords (six bars) into a gap; drops on the runs (saw and organ together, organ stabs, a gated clap, toms); the chase, his sixteenths over the hammered A on a harpsichord-and-acid arp; the flourish on a choir in the dark with a heartbeat; the cascade as the build; the last drop, pushing to 120 (Prestissimo); his closing chords slowing to 66 (Molto adagio). His notes twice as long as written; from the Mutopia edition of the Bach-Gesellschaft score |
| Eine kleine Nachtmusik | Dubstep (Mozart, 1787) | G major, 140 half-time, 1:43 | eclipse, violet and red | dark and heavy (David, 2026-12-10: the French house cut "misses the vibe entirely"): 15 four-bar sections, the backing only his chords' roots and fifths (no bright thirds): a reese drone, low strings, a low choir, a tubular bell; his opening on a music box gone wrong (a piano an octave down through an old narrow record), then on a requiem (choir, low strings, low brass) over a heartbeat kick; a build of his arpeggio; drops on a growl an octave down with a reese two down and a closed saw (the opening, stuttered on a faster growl, ending on his chord), a half-time beat with a layered snare and clap, a sub, a wub on his roots, toms, rims and zaps; a grind on double-time drums with the reese up front; a breakdown of the opening in long notes; the last drops a step lower, heavier, with choir and brass; the music box winding down. Mozart's notes unchanged |
| The Entertainer | Acid house (Joplin, 1902) | C major, 124, 2:21 | tunnel, amber | a 909 kit (four on the floor, claps, open hats, rimshots), an acid line whose filter opens section by section, a second 303 answering, a sub, house organ stabs, cowbell, shaker. Joplin's introduction and first strain on a 303, the whole strain as the 909 jacks, his second strain on a square-wave 303 over the organ, a build, the drop on two 303s an octave apart, an organ breakdown of the strain in long notes, the last drop a step up. Each of his 2/4 bars is a bar, his sixteenths the chart's eighths |
| Steamboat Bill | Melbourne bounce (the Leighton Brothers, 1910) | G major, 128, 2:00 | skyline | a saw pad; a punchy kick, claps, shuffled hats, the bouncing octave bass, a sub, squeaks, saw stabs, choir, shaker. The chorus's first notes on a steam whistle (saws sliding up) with turns; the 1910 chorus on the squeaky bounce lead; the deck, the chorus chopped into stabs; a build; the drop with a fat octave under the lead; again an octave up; a breakdown of the chorus in long notes on the whistle; the last drop a step up |
| Can-Can | Hardstyle (Offenbach, 1858) | D major, 150, 2:10 | eclipse, pink and gold | a saw pad (filter moving); the hardstyle kick and its reverse bass, claps and hats, a euphoric arp, saw stabs, choir, ride. The galop's first notes as wide saw hits, with turns; the galop on a euphoric eleven-voice saw; the fortissimo strain; the race into the drop on his repeated notes (the kick rolling faster); the galop on the screech, the fortissimo strain in octaves on an anthem saw; the dancers' chorus sung over a half-time kick; a breakdown of the galop in long notes; both again a step up. Two of his 2/4 bars make a bar |
| The Planets | Medley (Holst, 1921) | E-flat major, 126 / 150 / 84 / 96-128, 3:46 | eclipse, red and gold | four planets, each its own scene and genre. Mars as industrial techno in 5/4 (`beats: 5`): his ostinato on G on a driven 303 and the timpani's toms, the bassoons' theme on driven brass over a pounding kick on all five beats, the oboes' rising line into a drop on a saw stack. Mercury as a skittering break at 150: the violins' two-bar figure in his two keys at once (the A-major bar on the black keys) on a glockenspiel over a recorded breakbeat, then run together in eighths. Venus, the breather at 84: the horn's call on horn, flute and choir over a harp, a breakdown of it in long notes. Jupiter as a festival anthem in 3/4 (`beats: 3`): his Andante maestoso tune on a piano and strings as the tempo ramps to 128, then on brass, a build on his first note chopped faster, the drop a step up on an eleven-voice saw with brass, choir, stabs and air horns. Risers, dives and swells between the planets. Each planet's lead stacks and layers are exported constants, ready to become songs of their own |
| Night on Bald Mountain | Dark psy (Mussorgsky, 1867, Rimsky-Korsakov's version, 1886) | D minor, 148, 1:50 | tunnel, green and violet | 17 four-bar sections at a locked tempo, over a drone on D: a forest at midnight (night wood, a tubular bell tolling), the violins' swirl (his sixteenth cell, A G# A C) far off on a pluck; his long theme rising on low strings and trombones in their own register (E3, D, E, F, G#, A), the first black key alone on its G#; the kick and the galloping roll, his cell in quarters and eighths, then on a screaming 303 that also plays the swirl low; the theme screaming at a beat a half note; builds of the cell tighter and tighter; drops on a dark reese and a closed, driven saw with acid, a hoover and trombones (the whole chart an octave below its first cut, every voice closed down: David found it too bright), the theme over toms and a second 303, a warp where the roll and acid break up into a tape stop; the kick gone in the trees for knob turns; a breakdown of the theme in his own long notes on strings, brass and a choir; the last drops a half step up, darker, ending on his theme at a run; the forest again, sinking. Each knob first alone (intro, groove, acid, theme). From Rimsky-Korsakov's 1886 full score (Bessel) |
| Scheherazade | Psytrance (Rimsky-Korsakov, 1888) | A minor (his themes on E), 145, 1:53 | tunnel, sea blue and gold | 17 four-bar sections at a locked tempo, over a drone on E: the sultan's theme (the opening's unison, E B, D C B, C G, A#) alone on trombones, tuba and strings, a breath before his A#, the first black key; Scheherazade's own, the solo violin's line (a long E, the triplets turning down, D E D, C D C, B C B, then A C D, F E D, straightened) on a violin and oboe over a harp and finger cymbals; the kick, the rolling bass and a 303 on the chords, her line twisting on a 303 with a screech, the sultan on it; a build of her turns faster and faster; drops on a bright full-on saw (her line in sixteenths), the sultan on a low saw with brass and a hoover, a darbuka and tambourine; her line an octave down chasing itself an eighth behind into a tape stop; a bazaar break of drums and knobs; a breakdown of her line in long notes; the last drops a step up. Each knob first alone (solo, groove, acid, sultan). From the Belaieff full score |
| Nimrod | Uplifting trance (Elgar, 1899) | E-flat major, 138, 1:58 | aurora, gold and sky blue | 17 four-bar sections: Elgar's first eight bars (the first violins, rehearsal 33), each of his 3/4 bars a 4/4 bar of quarter notes (his dotted rhythms kept), the chords from his bass; his first two bars in long notes over a pad and the kick, a knob alone in each; the theme on a pluck with a bell and Rhodes, bars 5-8 on a soft saw (his A natural the first black key, on a fourth beat); a lift on his last bar; three drops on a nine-voice supersaw over a gated saw, rolling bass and ride; the long breakdown, all eight bars on a grand piano with each eighth a beat (two of his bars in three of ours), strings and then a choir rising under it; a build on his first bar, faster and faster, into a gap; the euphoric last drops a step up with a choir, a saw an octave down and bells; his last two bars on the piano |
| Beethoven's Fifth | Hard trance (Beethoven, 1808) | C minor, 150, 1:55 | tunnel, blood red and amber | 18 four-bar sections at a locked tempo, his eighths as eighths (two of his 2/4 bars a bar): the motif with his fermatas on the orchestra alone, his timpani on C and G and a string tremolo on his chords throughout; the strings stacking it (second violins, violas, first violins entering in turn, bars 6-13); the driven kick and the offbeat rumble in; the horns' call (sounding B-flat, F, G, B-flat) on horns and a saw; the second theme dolce on a soft lead over strings (his D-flat the first black key); a timpani break with knobs; a build of the motif hammered faster; drops on a driven nine-voice saw with a hoover and a 303, hoover stabs, the call into the second theme as he has it, a tape stop; a breakdown of the motif and second theme in long notes with a choir; the last drops a step up with brass; fate again in C minor with his fermatas. From the Breitkopf & Härtel complete edition |
| Mars, the Bringer of War | Dark psy (Holst, 1921) | G Phrygian, 148, 2:02 | tunnel, blood red | 15 four-bar sections, all in his 5/4 (`beats: 5`) at a locked tempo, over a drone on G: his ostinato col legno on wood and his timpani, each knob first alone; the ostinato on a growling 303 an octave down as the kick comes in on one and three; the bassoons' theme (G, D, D-flat, C) on low brass, horns and a hoover, the D-flat the first black key; the psy roll in five; the oboes' rising line on a dark reed; his triplet hammered into a gap; drops on a reese over a closed, driven nine-voice saw with trombones and a hoover (the theme, the ostinato on the 303 then an octave up, the rising line into a tape stop), a gated saw and brass on his chords; a breakdown of the theme on a low choir and strings over the timpani's heartbeat, the ostinato back on wood; the last drops a half step up with everything; the ostinato on wood, the war passing over. The same three things of his as The Planets' Mars (the 1921 full score) |

**Easy** keeps the notes on the beat that are at least a beat and 0.7 s apart, so the fast tracks thin out too.

## Later

- More tracks.
- The controller's screen given more to show (the track's name, its scene's colours). (The firmware itself
  installed and played well on David's FM-1, 2026-12-07.)
- The song creator: MIDI in, custom animated backgrounds and graphics (see "Ready for the creator").
- Difficulty levels written into the charts.
