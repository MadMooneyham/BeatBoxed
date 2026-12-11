# BeatBoxed songs

BeatBoxed Next works the StepMania way: each song is a folder of audio that was rendered beforehand, plus a chart
for each level. Nothing is synthesized during play. The audio is split into **stems**: the **lead** (the
player's part, which drops out on a miss) and the backing stems grouped into four **fullness tiers**, which come
and go as you play well or badly.

David makes the songs: a Suno version of a public-domain classic, split into up to 12 stems. `tools/bbimport.py`
turns those into a song folder with four charts. `editor.html` is where a chart gets tidied by hand.

## A song folder

```
songs/
  index.json                  the song ids the menu shows, in order: ["mountain-king", "nachtmusik", ...]
  mountain-king/
    song.json                 the title and credit, the timing, the stems in their tiers
    art.jpg                   the artwork (optional; the menu shows it beside the song)
    audio/core.ogg            the backing stems, mixed down tier by tier (Opus in Ogg, 48 kHz)
    audio/tier2.ogg
    audio/tier3.ogg
    audio/full.ogg
    audio/lead.ogg            the player's part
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
  "title": "In the Hall of the Mountain King",
  "artist": "Edvard Grieg",
  "credit": "Suno version by David",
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
    "core":  [{ "file": "audio/core.ogg",  "from": ["Bass", "Strings"] }],
    "tier2": [{ "file": "audio/tier2.ogg", "from": ["Drums", "Percussion"] }],
    "tier3": [{ "file": "audio/tier3.ogg", "from": ["Synth", "Brass"] }],
    "full":  [{ "file": "audio/full.ogg",  "from": ["Backing Vocals", "FX"] }],
    "lead":  { "file": "audio/lead.ogg", "from": ["Lead"] }
  },
  "fullness": { "tier2": 0.2, "tier3": 0.45, "full": 0.7 },
  "sections": [{ "beat": 64, "name": "drop" }],
  "preview": { "start": 45.2, "length": 24 }
}
```

- **timing** works as in StepMania. `offset` is the time in seconds into the audio where beat 0 falls. `bpms`
  lists the tempo changes by beat. `meter` gives the beats a bar from a given beat on. `locked` means the timing
  was set by hand in the editor, and a new import keeps it.
- **stems**: each tier is a list, so a tier can also hold several files with a `gain` each. The importer mixes
  each tier into one file, which keeps downloads and decoding small. `from` only records which Suno stems went in.
- **fullness** (optional) sets the level at which each tier comes in. The defaults are above. Core always plays.
- **sections** (optional) name parts of the song. The editor draws them and the menu's preview starts at the
  first one called chorus or drop.
- **preview** (optional): where in the audio the menu's preview starts, in seconds, and how long it loops.
- **key** is the scale the melody is laid on the white keys by. The importer picks the major, minor or harmonic
  minor scale that puts most of the lead's notes on white keys. Notes outside it go to the black keys.

### Charts

```json
{
  "format": 2,
  "level": "hard",
  "source": "generated",
  "edited": false,
  "warnings": [],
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
`end`. `p` is the lead's MIDI pitch the note came from, which the game does not use. `edited: true` means the
chart was changed by hand, and a new import keeps it unless told otherwise.

What each level asks of the player stays as in BeatBoxed 1.x (DESIGN.md, "Difficulty and lanes"):

| Level | Keys | Knobs |
| --- | --- | --- |
| Easy | the zone; no black keys (a black note in an Easy chart is played as the white key beside it) | play themselves |
| Normal | the zone; any black key | any knob, either way |
| Hard | the key or its neighbour; a black key of the right group | the named knob, either way |
| Expert | the exact key | the named knob, the right way |

## Importing a Suno song

1. Put the Suno files in `~/fm1/voice-refs/suno/<song>/`: the full mix and the stems, with the names Suno gives
   them (`Drums.wav`, `Bass.wav`, `Synth.wav`, `Lead.wav`, `Backing Vocals.wav` ...). Any of wav, mp3, flac,
   ogg, m4a and aiff is fine. A `cover.jpg` or `cover.png` there becomes the artwork.
2. Optionally write `import.json` there (see below).
3. Run, in WSL:

   ```sh
   cd ~/fm1/beatboxed-next
   .venv/bin/python tools/bbimport.py ~/fm1/voice-refs/suno/mountain-king mountain-king
   ```

   It prints the tempo, the key, which stem it took as the lead, the tiers, and each chart's note count and
   warnings. Add the id to `songs/index.json`.
4. Open `http://localhost:8020/editor.html` (`./serve.sh`), check the timing against the waveforms and the beat
   tick, and tidy the charts. Save with Ctrl+S.

What the importer does:

- **Stems**: each file's name gives its kind (drums, bass, keyboard, strings, synth, guitar, brass, woodwinds,
  vocals, backing vocals, percussion, fx, lead). A file named full, mix or master is the full mix. A stem that is
  silent all the way through is left out.
- **Tiers**: bass, keyboard and strings go to core; drums and percussion to tier 2; synth, guitar, brass,
  woodwinds and vocals to tier 3; backing vocals and fx to the full tier. Every tier is trimmed by the same gain,
  so all of them together peak at -1 dBFS and the balance is Suno's own.
- **The lead**: a stem named lead or melody, else vocals, synth, keyboard, guitar, woodwinds, brass or strings,
  whichever is playing most of the time.
- **Tempo and beat grid**: from the drums (or the full mix). A steady tempo is searched to 0.01 BPM, checked for
  drift, rounded to the roundest tempo that keeps every beat within 12 ms, and beat 0 is set on the drum attacks
  to the sample. A tempo that changes gets a BPM for every four beats. Where the drums rest, the beats are filled
  in evenly. The downbeat is where the kick lands and the harmony changes.
- **Notes**: Spotify's Basic Pitch turns the lead stem into notes, one at a time. Each note gets an attack score
  from the lead stem itself, so a held note that Basic Pitch splits in two doesn't become two taps.
- **Charts**: `tools/make-charts.mjs`, with the same code the editor uses (`js/levels.js`). Expert snaps the
  notes to sixteenths or triplets, keeps those with a clear attack, lays them on the keys by scale step (a phrase
  that climbs moves right), and puts black keys where the melody leaves the scale. Long notes become holds. Knob
  turns go where the music sweeps or brightens (risers, filter moves), or where the lead rests, about one every
  48 beats. Hard, Normal and Easy are thinned from Expert: Hard keeps quarter-beat notes 0.16 s apart, Normal
  half beats 0.22 s apart, and Easy notes on the beat a beat and 0.7 s apart. Each chart is checked and its
  warnings saved with it.

Running it again re-analyses and re-encodes. Charts edited by hand and timing locked in the editor are kept.
`--force-charts` remakes every chart, `--skip-audio` keeps the encoded audio, and `--kbps 160` changes the
Opus bitrate (128 by default). `node tools/make-charts.mjs songs/<id> --force` remakes the charts alone, and
`--from-expert` remakes the other three levels from an edited Expert chart.

### import.json

Every field is optional. Use it where the importer guessed wrong:

```json
{
  "title": "In the Hall of the Mountain King",
  "artist": "Edvard Grieg",
  "credit": "Suno version by David",
  "after": "Edvard Grieg, Peer Gynt, Op. 23 (1875)",
  "genre": "Trance",
  "vibe": "One line for the menu.",
  "theme": { "scene": "tunnel", "hues": [120, 280], "corona": 300 },
  "lead": "Synth",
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
  "sections": [{ "beat": 64, "name": "drop" }],
  "preview": { "start": 45.2, "length": 24 }
}
```

`bpm` is a hint for the tempo search (within 2.5 BPM). `downbeat` (0-3) says which beat of the first bar is
the "one". `changes: true` makes the importer fit a changing tempo. `timing` skips the search and takes the
grid as given. The menu details (title to theme, fullness, sections, preview) go into song.json and win over
what an earlier import wrote there.

### The tools it needs

All of them are in the worktree's `.venv` (Python 3), which git ignores: librosa, scipy, soundfile and numpy for
the analysis, and basic-pitch (installed without its TensorFlow dependency) with onnxruntime for the notes.
Encoding uses ffmpeg with libopus. To make the venv again:

```sh
python3 -m venv .venv
.venv/bin/pip install librosa scipy soundfile numpy onnxruntime pretty-midi mir-eval resampy mido
.venv/bin/pip install --no-deps basic-pitch
```

## The editor

`editor.html` is a vertical chart editor in the style of StepMania's and ArrowVortex's. The chart scrolls
upward past the cursor line, with the lead's and the whole song's waveforms beside it.

- **Lanes**: zones (and one black lane, except on Easy) on Easy and Normal; the 16 white and 11 black keys on Hard
  and Expert; K1-K4.
- **Placing**: click a lane to add or remove a note, drag down for a hold or a turn's length, and Shift-drag to
  select. The game's keys (Q-I, A-K, 1-0, -) or an FM-1 put a note at the cursor. Z X C V add a turn on K1-K4,
  and B flips a selected turn's direction. While playing, P records the keys you press at the moment you press
  them.
- **Moving**: [ and ] move a key, Alt + ↑ ↓ move in time, and the arrow keys and wheel scroll. The snap goes from
  1/4 to 1/192 (Left and Right change it), and Ctrl + wheel zooms.
- **Playback**: Space plays the stems from the cursor, at 1×, ¾× or ½×, with a tick on every beat or every note,
  and the lead or the backing muted.
- **Timing**: the beat 0 offset (nudges of 1 and 10 ms), beats a bar, the BPM list, and a tempo change at the
  cursor. Notes stay on their beats when the timing changes.
- **Levels**: "Make the easier levels from Expert" remakes Hard, Normal and Easy from the Expert chart as it is
  now. "Remake this level" starts the level again from the import. Revert goes back to the saved chart.
- **Saving**: Ctrl+S writes the charts and the timing into the song folder through `serve.py`. With another
  server, the editor downloads the files instead.

Notes can't go before beat 0, which is the lead-in.

## Checking without sound

`?mute` on the game or the editor runs everything (the meters move, the stems play) and nothing reaches the
speakers. With `?autoplay` the chart plays itself; `?autoplay=0.7` hits about 70% of the notes, so you can watch
fullness and the lead drop out; `?knobs` keeps the level's knob turns without an FM-1; `?from=40` starts at bar 40.
