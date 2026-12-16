# BeatBoxed: design

## What it is

An original rhythm game. Notes fall down a highway toward a hit line, and you play them on the FM-1. The twist
is **fullness**: how well you play decides how full the music is. The game owes nothing to any existing rhythm
game: the tracks, the visuals and the names are all its own.

## Principles

- **Fun to play comes first.** Generous windows, no penalty for stray presses, and never silence. A song starts full, as recorded.
- **Fullness is the sound**, not an indicator. The meter only shows what you're hearing.
- **The browser does the game.** Sound, picture, timing and scoring all run in the browser. The FM-1, on
  BeatBoxed's controller firmware, is the controller; its key lights (the next note) and its screen add colour,
  but playing never needs a look at it.
- **Pre-rendered stems, the StepMania way** (BeatBoxed Next, 2026-12-11; 1.x synthesized everything). A song is
  a folder of audio stems and a chart for each level (SONGS.md). Nothing is synthesized during play: the music is
  David's Suno versions of public-domain classics, split into stems so fullness has something to add and take
  away.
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
  the keyboard from above, and the black keys' stripes light white. A black note is a dark gem on its own key.

## Difficulty and lanes

**The level is the chart; the playing style is the player's** (David, 2026-12-12: the difficulty settings "could be moved
into settings, and the difficulties could be defined by how accurate the notes are to actually playing", and
"percentage score modifiers"). Before, each level also fixed how strict the keys and knobs were.

| Level | The chart | About |
| --- | --- | --- |
| Easy | The outline of the tune, in whole phrases | 1.5 notes a second |
| Normal | The main line, without its fastest details, a few chords | 2.5 |
| Hard | Nearly the whole part, with chords and fast runs | 3.5 |
| Expert | The part as it is played | 5 |

The style has three settings, the same choices at every level (js/song.js `STYLE`), each adding to the score:

| Setting | Choices, and what each adds to the score |
| --- | --- |
| White keys | Zones: any of the four keys in the colour (+0%) · Nearby: the key or the one next to it, a Great at most (+10%) · Exact (+20%) |
| Black keys | Off: those notes move to white keys (+0%) · Any black key (+5%) · The right group (+10%) · Exact (+15%) |
| Knob turns | They play themselves (+0%) · Any knob (+5%) · The named knob (+10%) · The named knob, the right way (+15%) |

Relaxed, Standard and Strict set all three. The bonus multiplies the score (up to half as much again); the
accuracy and the grade are worked out without it. One score board a level, each entry showing its accuracy. The style is fixed when a
song starts. A song whose charts are remade by new rules (`chartsVersion` in song.json) starts with empty boards.

- **Black keys off**: a black note becomes a press on the white key to its left.
- **Any black key**, **by group** and **exact** differ only in what counts as a hit. The note is always a dark gem on
  its own key's lane, and that key lights up (David, 2026-12-12: "always render the black notes as the exact note, and
  just change the scoring behavior"; as bars they looked too much like chords). The four groups match the white
  zones, each black key in the zone of the white key on its left: keys 1-3 (cyan), 4-6 (lime), 7-9 (gold), 10-11
  (pink); by group, the black lanes are edged in their group's colour.
- Two notes of a chord that a style makes one (the same zone, say) are one note.

**The knobs.** Only "the named knob, the right way" shows arrows, so nothing asks for a way it won't judge:

- **With no FM-1 connected, the turns play themselves** whatever the style, and add nothing: the computer keyboard has no
  K1-K4. They aren't judged and don't count in the results; their sound sweeps along with the music. (`?knobs`
  keeps the style's turns without an FM-1, for testing.)
- **Named knobs wear the four key colours**: K1 cyan, K2 lime, K3 gold, K4 pink. A turn comes as a band in
  its knob's colour marked "K2", "TURN K2" when it arrives, and that knob glows (and wears its colour as a ring
  all along) on the drawn FM-1. A wrong knob, or the wrong way, costs nothing; it just doesn't count.
- **Each knob sounds its own when it is named**: K1 a noise sweep (everyone's turn sound), K2 a resonant saw zap, K3 a
  chord of fifths opening up, K4 a rising tone. Learning the knobs is also learning what they do.
- **Which knob**: the chart can name it (`~2>` is K2 clockwise, `~4<` K4 back); otherwise K1, K2, K3, K4 in
  turn through the song. (Taking the group of the notes nearby was tried first: melodies sit mid-keyboard, so it
  only ever gave K2 and K3.) Every track has turns in its intro and outro too, so all four come up.

- **Exact keys** come from the melody: one white key per scale step (as Penumbra's own white keys go), with the
  melody's range centred on the 16 keys, so a climbing phrase moves right. A black note (`*` in a chart) takes
  the black key nearest where its pitch would sit. The song's `key` (for example "A minor") sets the scale.
- **Phrases stay together** (David, 2026-12-12: "keep streams and phrases a bit closer together unless there is musically
  a good reason to spread them"; js/phrases.js `layPhrases`). Within a phrase a pitch always has the same key and
  higher is always further right, but leaps are drawn in: steps stay steps, anything wider is two keys. Higher
  phrases sit further right, and one that follows straight on starts near where the last one ended.
- **Zones** are the white keys in fours (1-4, 5-8, 9-12, 13-16), and a note is in the zone its key is in.

## Fullness

**A song starts full and sounds as recorded** (David, 2026-12-11: "begin with the full mix and only subtract
when significant amount of notes are missed"). Every tier plays from the first sample of the audio, the lead-in
before beat 0 included, and nothing filters the stems.

- A song's stems are grouped into four tiers: **core** (bass, keys, strings: always playing, so the song keeps
  its harmony however badly it goes), **tier 2** (drums and percussion), **tier 3** (synths, guitars, brass,
  woodwinds, vocals) and **full** (backing vocals and effects).
- **The miss pressure** decides when one goes: a miss adds 1, any hit takes 0.6 away (never below 0; at most 13), more
  when something is missing (below, "Getting the music back").
  Stray presses and holds don't count. At 8 the full tier goes, at 10 tier 3, at 12 tier 2; each comes back
  once the pressure falls 3 below where it left. They go on bar lines, fading over a beat, and come back on the next beat.
- **Tuned so a decent player never loses anything**: in a simulation of AuDHD's charts, a player hitting 80% on
  Normal lost a tier in 0.4% of plays (for a moment), and a muted autoplay at 80% never did; one hitting half
  the notes hears the song thinned most of the time, and hits bring the tiers back.
- **The meter** (the picture's fullness: the corona, the stars, the FM-1's ring) shows the pressure: full at 0,
  easing down as it builds (time constant 1.2 s), so the picture warns before the music thins.
- **A miss mutes nothing** (as in DDR; David, 2026-12-11). Every stem, the vocals too, plays in its tier; the
  chart follows whichever instrument leads each section, so there is no one "lead" stem to take away. (Whether
  the followed stem should dip on a miss is David's call, not built.)
- **Or the music stays whole** (Setup, Challenge: "Misses thin out the music", on unless turned off; David,
  2026-12-16). Off, no tier ever leaves; the pressure still moves the meter and the picture.

## The sound

All of it is audio rendered beforehand, so the browser only plays and filters it.

- **Sync**: every stem of a song is decoded in full (Opus at 48 kHz, the context's own rate, so nothing is
  resampled) and started by one `start()` time on the audio clock, so they stay sample-locked for the whole song.
  The chart's clock is the same audio clock, through the song's StepMania-style timing (an offset and BPM changes).
- **The chain**: the tiers, each through its gate; then the knob filters (a high-pass, a low-pass and a peaking band, native BiquadFilters), the master
  volume and a safety limiter at -1.5 dB. The stems arrive mastered (the importer trims all tiers together to peak
  at -1 dBFS), so the limiter only catches a resonant sweep.
- **The knobs** sweep those filters during a turn: K1 a high-pass rising (or a low-pass falling, turned the other
  way), K2 a resonant low-pass, K3 a peaking wah, K4 a narrow radio band or a deep resonant low-pass. They spring
  back when the turn ends.
- **Failing** (when the player has it on) ends the song with a tape stop: the playback rate slides to nothing.
- **Pausing** (HOME or Esc in a song, 2026-12-16) suspends the audio context: its clock is the chart's clock, so
  the music and the notes stop together. PLAY (Enter) carries on after a count of 3, 2, 1 with the song still
  held; HOME (Esc) again leaves. A key let go while paused still counts, so a pause never keeps a hold going.
- **No audio buffer setting** (removed 2026-12-16): every sound is a recording played back, so nothing crackles
  under load, and judging takes the output latency off whatever the size; the context always asks for 30 ms.
- **Checking without ears**: the importer measures each tier's level offline, and `?mute` runs the game with the
  meters moving and nothing reaching the speakers.

## Reward and punishment

What you hear and see answers how you play, beyond fullness:

- **Heat**: the combo heats the picture in tiers (10, 25, 50, 100): the scene pulses harder and moves faster, the
  edges glow (a rainbow from 50), the sparks thicken, the combo number grows. A miss cools it at once.
- **A miss** drains the colour from the picture for a moment and flashes the edges red.

## Note settings

Setup → Notes, kept in the browser: note speed; when a note's key lights, on the FM-1 and on the drawn keys (a
share of the highway's length: as the note appears, soon after (the default), halfway, just before it lands; David,
2026-12-08: the lights came on too late, with the note almost halfway down); note size; light trails; and effects,
Full or Calm (fewer sparks, a gentler heat and miss flash).

## The menu

Songs in a list, sorted by difficulty, tempo or title. A song's genre shows on its own panel only (David, 2026-12-12). Difficulty is 1-10 at
the chosen level, worked out from each chart: its notes a second on average and in its busiest four seconds, a
little for a fast tempo, and at Hard and Expert more for playing the real keys (more for black ones: a little at
Hard, which asks for a black key's group, more at Expert, which asks for the key; Easy has none). On a fixed
log scale (one more is about a third more demanding), so a new song never moves the others' numbers; it replaced
1-5 stars on 2026-12-09, when half the songs had five (David: "they all have the same ratings").
The highlighted song previews from its own stems, every tier playing: from song.json's `preview`, else its first
chorus or drop, else a third of the way in, looping after 24 s; its scene animates behind the menu. The panel beside the list shows its tempo, key, length, difficulty, the four levels with your best
scores, and Play. From the FM-1: SELECT or K1-K4 scroll, ALGORITHM picks the level, PLAY plays.

**The menu** (David chose "the scene first, the FM-1 as accents", 2026-12-16; the default since the same evening,
the old one at `?v1`): the scene
fills the screen, the songs turn on a wheel down the left, the song shows as a poster (genre, a big title, LCD-style
readouts, four coloured level chips), and a guide along the bottom draws the FM-1's panel in your finish, the
controls that do something here lit and named. The whole menu works from the FM-1 alone (js/nav.js), one meaning
per control everywhere: SELECT (or K1-K4) moves the highlight, ALGORITHM changes it (the level on the song list),
PRESETS the playing style, PLAY confirms, HOME goes back, OCT− and OCT+ step through the tabs. Still needing the
mouse or keyboard: the player's name and "Clear scores" (a browser confirm).

## Hitting

- Windows, either side of the note: marvelous ±25 ms, perfect ±50 ms, great ±100 ms, good ±150 ms. The
  outer ones are generous on purpose; marvelous is there for players chasing a clean run.
- **Accuracy** (David, 2026-12-09: "a more standard scoring system"): 1,000,000 shared evenly over everything
  judged (each tap, each turn, each hold's end), shown as a percentage. Marvelous earns its whole share, perfect
  98%, great 60%, good 20%, a miss nothing. A pressed key next to the note (Normal's "near") caps at great.
- **The score** (David, 2026-12-16: "a combo based multiplier"; arcade-style, chosen over a combo bonus inside the
  million): each judgement earns 100 points times its value above times the combo's multiplier, ×2 from 10 in a
  row, ×3 from 25, ×4 from 50 (the picture's heat steps), back to ×1 on a miss; then the playing style's bonus. It
  has no top: long clean runs pay. The ×N sits beside the score, punching when it rises, and under the combo. The
  densest Expert chart all marvelous at ×4 and +50% comes to about a million, inside the FM-1 screen's 2,097,151.
  The scores from before had no multiplier and didn't compare, so they were cleared once (David, 2026-12-16).
- **Stray presses** (Setup, Challenge; David, 2026-12-16: mashing roughly in time kept long combos going): a key
  press that matches no note within the good window. *Free* (the default, as the game always was: vibing along is
  fun and nothing on screen judges it), *Break the combo* (the combo and its multiplier start again; accuracy
  untouched; +10%, Guitar Hero's overstrum) or *Count as misses* (that, and a note's share of the accuracy, the miss
  pressure and the life gauge; +20%, Friday Night Funkin' with ghost tapping off). Not counted before the first note
  is near or after the last, nor for a hold pressed again in its grace. Knob turns are never strays. Strays end a
  full combo; the HUD and the results count them (not on Free); a board entry shows ◆ or ◆◆. Practice is always Free.
- **Grades** come from the accuracy: AAA 99% and up, AA 95%, A 90%, B 80%, C 70%, D below that; E is a failed song.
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
  each judged on its own key. A chord is a shape for one hand (2026-12-12): a third is two white keys away, anything
  wider three, only an octave four; with zones it is always two zones side by side. A bright bar joins its notes,
  and they are rimmed in white, so it reads as one thing from far up the highway.
- **Holds**: a note written with `=` has a tail up the lane to where it can be let go. The head is judged like
  any note; the hold's end is a second part of the score: kept to the end (a quarter second short still counts, and a key let go can be pressed again within a quarter second)
  it is OK!, let go early it is NG. NG never breaks the combo or counts as a miss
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
pauses a track (PLAY carries on, HOME again leaves), MASTER is the game's volume.

Charts still keep knob turns a beat clear of key notes (`song.js` warns): the hand needs the time to move.

## Song folders

The format, the import from Suno and the chart editor are in [SONGS.md](SONGS.md). In short: `songs/<id>/` holds
`song.json` (the title and credit, the timing, the stems in their tiers, the sections and the stem each level
follows in each), `audio/` (each tier mixed into one Opus file) and `charts/<level>.json`. `tools/bbimport.py`
finds the beat grid and the key, turns every instrument stem into notes with Basic Pitch (Suno's MIDI, when there
is one, as a second opinion), suggests the sections and their stems, and writes the four charts; the editor
tidies them and can change any section's stem at any level.

**How charts are made** (js/phrases.js, js/levels.js; reworked 2026-12-12). Charts had too few notes, and phrases were
interrupted to put a note on another instrument, which broke the flow. Now:

- Every stem becomes one line of clear notes on the grid. A lone note an octave or so from both its neighbours is
  brought back to the line, or dropped if weak, unless the MIDI heard it too or the part does it again bars away.
- Lines are cut into phrases at their rests (a stream with none, every four bars). The phrases the chart follows are
  chosen over the whole song at once: the strongest part leads, and a change of instrument costs, so it only
  happens at a rest, for a whole phrase. The vocals are never charted.
- Knob turns go only between phrases, with a beat clear either side.
- Easier levels are made from the one above. Within a phrase, whole positions in the bar are kept or dropped
  together, so what is left keeps the part's rhythm; runs get a breath.
- Chords go only on strings of repeated notes (David, 2026-12-12: "only group for repeated note strings where the
  position doesn't change much"): three or more in a row on one key, with at most a third of the moves to the key
  beside it, where the music really has chords. The whole string gets one shape; in a fast one, every other note or
  so is a chord.

**Getting the music back** (David, 2026-12-12: once the stems went, "it is near impossible to recover"). The tiers had
been taking away the drums and the very instrument the notes follow. Now the tier with that instrument always
plays and the drums only get quieter; while anything is missing each hit in a row counts for more, so about seven
bring everything back, on the next beat rather than the next bar; and the pressure drains a little by itself.

**Practice** (David, 2026-12-12: "slow the songs down, and maybe loop segments"; js/practice.js, js/stretch.js). 50% to 100%
speed at the same pitch, over any bars, round and round with a bar to lead in. The part is mixed and stretched
before it plays (under a second or two), so nothing runs during play; the chart is the same one at a slower
tempo. The timing windows stay the same in milliseconds. No score is kept, and the music never thins. After a pass at
90% or better it can go up a speed by itself.

## Songs

AuDHD, David's own song (credited to no one, as he asked), is the first real one: 12 Suno stems and Suno's MIDI, in
`~/fm1/voice-refs/Suno/AuDHD/`. The classics came next, as Mureka versions: Hall of the Mountain King, then
sixteen more in one batch (Mureka's `stems.zip` and its MIDI zip, a folder each). The stand-ins rendered from
BeatBoxed 1.x that tested the path before them are gone.

AuDHD left the menu on 2026-12-14, at David's wish: its folder stays, but `songs/index.json` no longer lists it.

Two versions came with a stray burst of sound after their real ending: Eine kleine Nachtmusik is cut at 143.5 s and
Sakura no Rhythm at 191.9 s, in the audio, the charts and `analysis/source.json`. Their source stems still have it,
so a new import brings it back.

## Later

- David's Suno pilots imported, tidied and played end to end at all four levels; then more songs.
- The controller's screen given more to show (the song's name, its scene's colours).
- A changing tempo is found well only where the drums play; an intro whose tempo moves needs the editor's BPM
  table (Suno renders a steady tempo, which the importer finds to a fraction of a millisecond).
