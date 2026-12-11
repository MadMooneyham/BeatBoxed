# BeatBoxed songs

BeatBoxed Next works the StepMania way: each song is a folder of audio that was rendered beforehand, plus a chart
for each level. Nothing is synthesized during play. The audio is split into **stems**, grouped into four
**fullness tiers**. A song starts full, every tier playing from the audio's first sample, and only a real run
of misses takes tiers away (the top one first; the core never goes), bringing them back as the player recovers
(DESIGN.md, "Fullness"). A single miss never mutes anything.

The chart follows the music the way a DDR chart does: section by section, it follows whichever instrument leads
there, and each level can follow its own (Easy the bass, Normal the hook, Expert the busiest part). The vocal
line is never charted.

David makes the songs: his own originals with Suno, and versions of public-domain classics with Mureka (Suno at
first), each as up to 14 stems. `tools/bbimport.py` turns those into a song folder with four charts. `editor.html` is where the charts get
tidied by hand.

## A song folder

```
songs/
  index.json                  the song ids the menu shows, in order: ["audhd", "mountain-king", ...]
  audhd/
    song.json                 the title and credit, the timing, the stems in their tiers, the sections
    art.jpg                   the artwork (optional; the menu shows it beside the song)
    audio/core.ogg            the stems, mixed down tier by tier (Opus in Ogg, 48 kHz)
    audio/tier2.ogg
    audio/tier3.ogg
    audio/full.ogg
    charts/easy.json          one chart a level
    charts/normal.json
    charts/hard.json
    charts/expert.json
    analysis/source.json      the import's notes and measurements (for remaking the charts; the game never reads it)
```

Every audio file starts at the same moment, so they play sample-locked from one start time on the audio clock.

### song.json

```json
{
  "format": 2,
  "id": "mountain-king",
  "kind": "classic",
  "title": "In the Hall of the Mountain King",
  "artist": "Edvard Grieg",
  "credit": "",
  "after": "Edvard Grieg, Peer Gynt, Op. 23 (1875)",
  "genre": "Trance",
  "vibe": "One line for the menu.",
  "key": "B minor",
  "theme": { "scene": "tunnel", "hues": [120, 280], "corona": 300 },
  "length": 132.4,
  "artwork": "art.jpg",
  "timing": {
    "offset": 0.512,
    "bpms": [{ "beat": 0, "bpm": 138 }],
    "meter": [{ "beat": 0, "beats": 4 }],
    "locked": true
  },
  "stems": {
    "core":  [{ "file": "audio/core.ogg",  "from": ["Bass", "Keyboard"] }],
    "tier2": [{ "file": "audio/tier2.ogg", "from": ["Drums", "Percussion"] }],
    "tier3": [{ "file": "audio/tier3.ogg", "from": ["Synth", "Brass", "Vocals"] }],
    "full":  [{ "file": "audio/full.ogg",  "from": ["Backing Vocals", "FX"] }]
  },
  "fullness": { "tier2": 0.2, "tier3": 0.45, "full": 0.7 },
  "sections": [
    { "beat": 0, "name": "verse", "follow": { "expert": "Synth", "easy": "Bass" } },
    { "beat": 64, "name": "chorus", "follow": { "expert": "Keyboard", "normal": "Synth" } }
  ],
  "sectionsLocked": true,
  "levelDensity": { "hard": { "beats": 0.25, "secs": 0.22 } },
  "preview": { "start": 45.2, "length": 24 }
}
```

- **kind** is `original` (David's own song: `artist` and `credit` are empty: the menu names no one) or `classic`
  (the composer as `artist`). Neither David nor the tool that made the version (Suno, Mureka) is credited.
  `credit` is an optional extra line, empty unless an import.json sets it.
- **timing** works as in StepMania. `offset` is the time in seconds into the audio where beat 0 falls. `bpms`
  lists the tempo changes by beat. `meter` gives the beats a bar from a given beat on. `locked` means the timing
  was set by hand in the editor, and a new import keeps it.
- **stems**: each tier is a list, so a tier can also hold several files with a `gain` each. The importer mixes
  each tier into one file, which keeps downloads and decoding small. `from` only records which Suno stems went in.
  (A song from the first BeatBoxed Next format may still have a `lead` stem: it simply always plays.)
- **fullness** (optional) is from the first format and no longer used: every tier plays from the start.
- **sections** split the song into parts, each starting on a bar. `follow` says which stem each level's notes
  come from there. A level without an entry follows the same stem as the level above it (Expert, then Hard,
  Normal, Easy), so a stem is written only where a level differs. The menu's preview starts at the first section
  called chorus or drop.
- **sectionsLocked** means the sections were set by hand in the editor, and a new import keeps them. Without it,
  the import suggests them again.
- **levelDensity** (written by the import) lets a level thin further than usual where an even spread of
  difficulties needs it (at a slow tempo, Hard's quarter beats would keep nearly every note).
- **preview** (optional): where in the audio the menu's preview starts, in seconds, and how long it loops.
- **key** is the scale the notes are laid on the white keys by. The importer picks the major, minor or harmonic
  minor scale that fits the harmony and puts most of the melody's notes on white keys (the melody: a stem named
  Lead, else the vocals where they sing through most of the song, which carry the tune even though they're never
  charted; else every instrument's notes). Notes outside it go to the
  black keys.

### Charts

```json
{
  "format": 2,
  "level": "hard",
  "source": "generated",
  "edited": false,
  "warnings": [],
  "flags": [{ "beat": 21.5, "why": "Synth: the audio hears pitch 64, the MIDI 65" }],
  "notes": [
    { "beat": 8, "w": 12, "p": 55 },
    { "beat": 8.75, "w": 12, "end": 10.5 },
    { "beat": 11, "turn": 1, "dir": "cw", "end": 15 },
    { "beat": 21.5, "b": 10 },
    { "beat": 24, "z": 3 }
  ]
}
```

One note per line. `beat` is where it lands (fractions for off-beats, e.g. 0.75 or 1/3 steps for triplets).
A key note has `w` (white key 1-16) or `b` (black key 1-11). `z` (zone 1-4) is allowed on Easy and Normal,
which only ask for the zone. `end` makes it a hold. A knob turn has `turn` (K1-K4), `dir` (`cw` or `ccw`) and
`end`. `p` is the MIDI pitch the note came from, which the game does not use. `edited: true` means the chart was
changed by hand, and a new import keeps it unless told otherwise. `flags` mark notes where the audio and Suno's
MIDI disagreed (see below), for the editor; the game ignores them.

What each level asks of the player stays as in BeatBoxed 1.x (DESIGN.md, "Difficulty and lanes"), whatever stem
it follows:

| Level | Keys | Knobs |
| --- | --- | --- |
| Easy | the zone; no black keys (a black note in an Easy chart is played as the white key beside it) | play themselves |
| Normal | the zone; any black key | any knob, either way |
| Hard | the key or its neighbour; a black key of the right group | the named knob, either way |
| Expert | the exact key | the named knob, the right way |

## Importing a Suno song

1. Put the Suno files in their own folder, one song a folder: `~/fm1/voice-refs/Suno/<song>/`. The stems are
   WAV, named as Suno names them (`AuDHD (Bass).wav`, or just `Bass.wav`). A full mix is optional; without one
   the stems are summed. Suno's MIDI files, if exported, go beside them (`AuDHD (Bass).mid`, or `bass.mid`).
   `cover.jpg` or `cover.png` becomes the artwork. `*:Zone.Identifier` files are ignored.

   **Mureka** gives lower-case stems with underscores (`brass_and_winds.wav`, `sound_effects.wav`, `lead.wav` ...),
   a `.mid` for each, and `*_lyrics.mid` duplicates for the sung stems. The importer knows that layout from the
   `_lyrics` files: it reads the names as words ("Brass and winds"), skips the `_lyrics` MIDI, and treats Mureka's `lead` as vocals (it holds sung phrases), so it is never charted.
   Mureka's MIDI has no beat map (one flat 120 BPM tempo), but its notes are in real time: they are lined up by
   their onsets, like Suno's, and its drum hits pin the tempo (to a hundredth of a BPM) and the beat's phase,
   which the drums' audio then trues up. A Mureka song is taken to keep one tempo throughout (it is rendered to
   one); the beat tracker that follows a changing tempo got lost on a few of them. Mureka is told by its stem
   names (`brass_and_winds`, `sound_effects`, `backing_vocal`, `flutes`) or its `_lyrics` files; `--maker Mureka`
   says so outright. `--bpm` gives the tempo by hand when the importer gets it wrong.

   A song that comes as one full mix, with no stems, can go in as the one WAV: the importer splits it into stems
   itself (below).

   **Zips**: a song can also come zipped (Mureka's `stems.zip`, or the whole song folder zipped). Give the zip as
   the source, or leave it in the song's folder. Every zip in a folder is that one song: Mureka's download is
   `stems.zip` with the audio and a small zip named after the song with its MIDI, and both are unpacked together. The importer unpacks it into a fresh folder of its own in
   `.stems-cache/` (never into David's folder, never over a file), taking out only audio (`.wav`, `.mp3`, `.flac`,
   `.ogg`) and MIDI, by name; symlinks, `__MACOSX/` and dotfiles stay inside, and a zip with an entry that points
   outside it (an absolute path or `..`) is refused whole. Nothing in a zip is ever run. It is unpacked again only
   when the zip changes. A folder with loose stems and a zip takes the loose stems, and says so.
2. Optionally write `import.json` there (see below).
3. Run, in WSL, saying what kind of song it is:

   ```sh
   cd ~/fm1/beatboxed-next
   .venv/bin/python tools/bbimport.py ~/fm1/voice-refs/Suno/AuDHD audhd --original
   .venv/bin/python tools/bbimport.py ~/fm1/voice-refs/Suno/SomeSong.zip --original      # the id: some-song
   .venv/bin/python tools/bbimport.py ~/fm1/voice-refs/Suno/HallOfTheMountainKingDubstep mountain-king \
       --classic "Edvard Grieg" --title "In the Hall of the Mountain King" --genre Dubstep \
       --after "Edvard Grieg, Peer Gynt (1875)"
   ```

   The id (the folder under `songs/`) may be left out: it is made from the zip's name, or the folder's (for a zip
   named only `stems`, its folder's): `HallOfTheMountainKingDubstep` becomes `hall-of-the-mountain-king-dubstep`.
   `--original` marks one of David's own songs: no artist is credited. `--classic COMPOSER` credits the composer. `--title`, `--genre` and `--after` set those menu
   details without writing an import.json into the source folder. Without either, a folder name the importer recognises (Mountain King, Nachtmusik,
   Bacchanale ...) counts as a classic, as does an earlier import or an import.json that says which; otherwise it
   stops and asks.

   It prints the tempo (and whether Suno's MIDI agrees), the tiers, how far each stem's notes agree with the MIDI,
   the key, the sections, which stem each level follows in each section, and each chart's notes, difficulty and
   warnings. Add the id to `songs/index.json`.
4. Open `http://localhost:8020/editor.html` (`sh serve.sh`), check the timing against the waveforms and the beat
   tick, check the stems the sections follow, and tidy the charts. Save with Ctrl+S.

What the importer does:

- **A full mix alone** (one audio file in the folder, or `--split`): Demucs (`htdemucs_6s`, run locally on the
  CPU, a few minutes a song) splits it into Drums, Bass, Vocals, Guitar, Piano and Other, which then go the same
  way as Suno's stems. They are kept in `.stems-cache/` in the worktree (git ignores it) and made again only when
  the mix changes; `--split-model htdemucs` gives four stems instead. With so few stems, the top tier would often
  be empty: the least present part of tier 3 (never the vocals) moves up to it. "Other" (whatever is left: often
  the melody, strings and pads) can be followed by a chart. The charts come from Basic Pitch alone.
- **Stems**: each file's name gives its kind (drums, bass, keyboard, strings, synth, guitar, brass, woodwinds,
  vocals, backing vocals, percussion, fx, lead; anything else is "other"). A file named full, mix or master is
  the full mix. A stem that is
  silent all the way through is left out.
- **Tiers**: bass, keyboard and strings go to core; drums and percussion to tier 2; synth, guitar, brass,
  woodwinds, lead and vocals to tier 3; backing vocals and fx to the full tier. Every tier is trimmed by the same
  gain, so all of them together peak at -1 dBFS and the balance is Suno's own.
- **Tempo and beat grid**: from the drums (or the summed stems). Suno's MIDI tempo, when there is one, is the
  hint (only when it is a real beat map: Mureka's flat 120 is ignored); its time 0 is not the audio's, so the
  phase always comes from the audio. A steady tempo is searched to
  0.01 BPM, checked for drift, rounded to the roundest tempo that keeps every beat within 12 ms, and beat 0 is
  set on the drum attacks to the sample. A tempo that changes gets a BPM for every four beats. Where the drums
  rest, the beats are filled in evenly. The downbeat is where the kick lands and the harmony changes.
- **Notes**: every instrument stem that could lead (synth, keyboard, guitar, brass, woodwinds, strings, bass, a
  lead, and the drums as hits) is turned into notes by Spotify's Basic Pitch. Each note gets an attack score from
  its stem, so a held note that Basic Pitch splits in two doesn't become two taps. Vocals and backing vocals are
  never charted.
- **Suno's MIDI, a second opinion**: Suno's own transcription has wrong semitones, missed and invented notes and
  loose timing, so it never decides alone. It is first moved onto the audio's clock (by the shift that lines up
  the most onsets: 385 ms for AuDHD). A note both hear is trusted most. A note where they hear different pitches,
  or that only the MIDI has (kept only where the audio has a clear attack), is flagged for the editor. Everything
  works without MIDI.
- **Sections**: the song is split on 4-bar lines where its sound changes (at least 4 bars a section), and each
  part is named chorus, verse, break, intro or outro by how loud it is.
- **Which stem each level follows**: for each section there are three candidates: the *hook* (the most prominent
  instrument, by loudness and note count), the *busiest* part, and a *sparse* part (the bass, or a pad's chord
  changes). Expert and Hard lean to the busiest, Normal to the hook, Easy to the sparse; of the ways to choose
  them, the one whose difficulties (the menu's rating) are most evenly spread from Easy to Expert wins, and a
  level may thin further (levelDensity) where that evens the spread.
- **Charts**: `tools/make-charts.mjs`, with the same code the editor uses (`js/levels.js`). Each level takes the
  notes of the stem its section follows, snapped to sixteenths or triplets, keeps those with a clear attack, lays
  them on the keys by scale step (a phrase that climbs moves right), and puts black keys where the music leaves
  the scale. Long notes become holds. Drum hits go to fixed keys (kick, tom, snare, hat, cymbal). Knob turns go
  where the music sweeps or brightens, where the stem Expert follows rests or a turn costs at most two notes,
  about one every 48 beats, the same turns on every level. Hard keeps quarter-beat notes 0.16 s apart, Normal
  half beats 0.22 s apart, and Easy notes on the beat a beat and 0.7 s apart (unless levelDensity says thinner).
  Where a level follows the same stem as Expert, it is thinned from Expert's chart, so hand edits to Expert carry
  down. Each chart is checked and its warnings saved with it.

Running it again re-analyses and re-encodes. Charts edited by hand, timing locked in the editor and sections set
there are kept. `--force-charts` remakes every chart, `--skip-audio` keeps the encoded audio, and `--kbps 160`
changes the Opus bitrate (128 by default). `node tools/make-charts.mjs songs/<id> --force` remakes the charts
alone, and `--from-expert` remakes the other three levels from an edited Expert chart.

### import.json

Every field is optional. Use it where the importer guessed wrong:

```json
{
  "kind": "classic",
  "title": "In the Hall of the Mountain King",
  "artist": "Edvard Grieg",
  "credit": "",
  "after": "Edvard Grieg, Peer Gynt, Op. 23 (1875)",
  "genre": "Trance",
  "vibe": "One line for the menu.",
  "theme": { "scene": "tunnel", "hues": [120, 280], "corona": 300 },
  "neverChart": ["Guitar"],
  "chartable": ["Percussion"],
  "categories": { "Other": "fx" },
  "tiers": { "Keyboard": "tier2", "Guitar": "full" },
  "gains": { "FX": 0.7 },
  "bpm": 138,
  "beatsPerBar": 4,
  "downbeat": 0,
  "changes": false,
  "key": "B minor",
  "timing": { "offset": 0.512, "bpms": [{ "beat": 0, "bpm": 138 }], "beatsPerBar": 4 },
  "fullness": { "tier3": 0.5 },
  "preview": { "start": 45.2, "length": 24 }
}
```

`neverChart` keeps a stem out of the charts; `chartable` lets in a stem that otherwise wouldn't be. `bpm` is a
hint for the tempo search (within 2.5 BPM). `downbeat` (0-3) says which beat of the first bar is the "one".
`changes: true` makes the importer fit a changing tempo. `timing` skips the search and takes the grid as given.
The menu details (title to theme, fullness, preview) go into song.json and win over what an earlier import wrote
there.

### The tools it needs

All of them are in the worktree's `.venv` (Python 3), which git ignores: librosa, scipy, soundfile and numpy for
the analysis, mido and pretty-midi for Suno's MIDI, and basic-pitch (installed without its TensorFlow dependency)
with onnxruntime for the notes. Encoding uses ffmpeg with libopus. Splitting a full mix also needs Demucs (MIT) with PyTorch for the CPU and
the `htdemucs_6s` weights (about 55 MB, fetched on first use); it isn't installed until David says yes. To make
the venv again:

```sh
python3 -m venv .venv
.venv/bin/pip install librosa scipy soundfile numpy onnxruntime pretty-midi mir-eval resampy mido
.venv/bin/pip install --no-deps basic-pitch
```

## The editor

`editor.html` is a vertical chart editor in the style of StepMania's and ArrowVortex's. The chart scrolls
upward past the cursor line, with the waveform of the stem the chart follows there (at this level) and the whole
song's beside it.

- **Lanes**: zones (and one black lane, except on Easy) on Easy and Normal; the 16 white and 11 black keys on Hard
  and Expert; K1-K4.
- **Placing**: click a lane to add or remove a note, drag down for a hold or a turn's length, and Shift-drag to
  select. The game's keys (Q-I, A-K, 1-0, -) or an FM-1 put a note at the cursor. Z X C V add a turn on K1-K4,
  and B flips a selected turn's direction. While playing, P records the keys you press at the moment you press
  them.
- **Moving**: [ and ] move a key, Alt + ↑ ↓ move in time, and the arrow keys and wheel scroll. The snap goes from
  1/4 to 1/192 (Left and Right change it), and Ctrl + wheel zooms.
- **Playback**: Space plays the stems from the cursor, at 1×, ¾× or ½×, with a tick on every beat or every note;
  the music can be muted to hear the ticks alone.
- **This section**: the section at the cursor, its name, and the stem each level follows there ("as ..." means the
  same as the level above). Changing a stem makes that section's notes again at the levels it changes (undo
  brings them back). A section can start on the cursor's bar, or be joined to the one before. Section lines and
  their stem at this level are drawn beside the chart. An orange **?** marks a note where the audio and Suno's
  MIDI disagreed: worth a listen.
- **Timing**: the beat 0 offset (nudges of 1 and 10 ms), beats a bar, the BPM list, and a tempo change at the
  cursor. Notes stay on their beats when the timing changes.
- **Levels**: "Make the easier levels again" remakes Hard, Normal and Easy (thinned from Expert's chart as it is
  now, where they follow the same stem). "Remake this level" starts the level again from the stems its sections
  follow. Revert goes back to the saved chart.
- **Saving**: Ctrl+S writes the charts, the timing and the sections into the song folder through `serve.py`.
  With another server, the editor downloads the charts instead.

Notes can't go before beat 0, which is the lead-in.

## Checking without sound

`?mute` on the game or the editor runs everything (the meters move, the stems play) and nothing reaches the
speakers. With `?autoplay` the chart plays itself; `?autoplay=0.7` hits about 70% of the notes, so you can watch
the tiers go and come back; `?knobs` keeps the level's knob turns without an FM-1; `?from=40` starts at bar 40.
