# BeatBoxed

An original rhythm game played on the M-VAVE FM-1. The game runs in the browser, which shows the note highway and
makes all of the sound. The FM-1 is the controller. Play well and the music fills out, with more layers, a
brighter sound and more space. Miss and it thins out again. It never goes silent, and the notes you hit are the
melody itself.

Lunar Eclipse Forge. First milestone: a playable browser prototype. Plain JavaScript, Web MIDI and Web Audio,
no build step and no samples: every sound is synthesized in the browser.

## Run it

```sh
./serve.sh            # in WSL: serves http://localhost:8010
```

Open **http://localhost:8010** in Chrome or Edge (Web MIDI needs one of those, and localhost). Pick a track.

## The FM-1 (Penumbra 1.14)

1. Plug the FM-1 in over USB. The first time, the browser asks to allow MIDI.
2. On the FM-1, in SYSTEM: **MIDI CHANNEL** on (1 as made), **MIDI NOTES OUT** on, and **KNOBS** set to
   **CC RELATIVE**. Stay on HOME while playing, because the knobs only send their CCs there.
3. Turn the FM-1's own sound down or leave its output unplugged. The browser plays everything.
4. Press **Key learn** and play the sixteen white keys once each, left to right. (Penumbra sends the white
   keys in the scene's key, so the game has to learn which note is which key. Do it again after changing the
   scene or the octave.)
5. Do the **Latency tap test** once, with the speakers or headphones you'll play on.

| Lane | FM-1 | Computer keyboard |
| --- | --- | --- |
| 1-4 | White keys 1-4, 5-8, 9-12, 13-16 (any key in the group) | D F J K |
| Black | Any black key | Space |
| Knob | Any knob turned, ↻ or ↺ | ← → or the mouse wheel |

**Easy** (on the track list) keeps only the notes on the beat, about a beat apart. The rest play by themselves.

## Files

- `index.html`, `css/`: the page
- `js/main.js`: menus, key learn, the tap test, starting a track
- `js/game.js`: the clock, judging, fullness, score
- `js/sequencer.js`: plays the layers on the audio clock and opens or closes them from fullness
- `js/audio.js`: the synth engine (instruments, reverb, delay, the fullness tone)
- `js/song.js`, `js/theory.js`: turn a song file into a timeline and a chart
- `js/input.js`: Web MIDI from Penumbra, plus the keyboard fallback
- `js/render.js`: the highway and the meter
- `songs/`: the tracks. `songs/index.js` lists them
- `tools/check-songs.mjs`: `node tools/check-songs.mjs` compiles every track and prints any warnings

Debugging: `?autoplay` plays the chart by itself, and `?autoplay=0.5` hits about half the notes.

See [DESIGN.md](DESIGN.md) for the decisions and the song file format.
