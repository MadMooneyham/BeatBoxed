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
   scene or pressing OCT- / OCT+; the game warns when the key has moved.) The game keeps Penumbra on its
   scene while you play by setting ALIVE's TRAVELS to BY HAND (a setup checkbox turns this off).
5. Do the **Latency tap test** once, with the speakers or headphones you'll play on.

The screen shows the whole FM-1, and the notes land on its keys: what you see is what you press.

| Difficulty | Plays |
| --- | --- |
| Easy | Zones (any white key in the lit group of four, any black key for a black note), only the main notes. The rest play by themselves |
| Normal | Zones, every note |
| Hard | The real keys. A neighbouring key still counts (up to "good") |
| Expert | The real keys, exactly |

Knob turns (the amber bands with ↻ / ↺): turn any knob.

No FM-1? The computer keyboard is laid out like Penumbra's web emulator: white keys 1-8 on Q-I, 9-16 on A-K,
black keys 1-11 on 1-0 and -, and ← → or the mouse wheel for the knobs. The drawn keys show their letters once
you play from the keyboard.

## Files

- `index.html`, `css/`: the page
- `js/main.js`: menus, key learn, the tap test, starting a track
- `js/game.js`: the clock, judging, fullness, score
- `js/sequencer.js`: plays the layers on the audio clock and opens or closes them from fullness
- `js/audio.js`: the synth engine (instruments, reverb, delay, the fullness tone)
- `js/song.js`, `js/theory.js`: turn a song file into a timeline and a chart
- `js/input.js`: Web MIDI from Penumbra, plus the keyboard fallback
- `js/render.js`: the picture (the eclipse, the highway, the drawn FM-1, the sparkle)
- `js/fm1-colors.js`: the FM-1's seven finishes; `js/color.js`: colour helpers
- `js/scenes.js`: the backgrounds behind the highway (eclipse, aurora), one per song
- `js/library.js`: every playable song (built-in tracks and levels dropped onto the menu), and level checking
- `songs/`: the tracks. `songs/index.js` lists them
- `tools/check-songs.mjs`: `node tools/check-songs.mjs` compiles every track and prints any warnings

Pick your FM-1's finish on the menu (the seven it is sold in), and the drawn one matches.

A level file (`.json`, see DESIGN.md "Ready for the creator") dropped onto the menu joins the track list.

Debugging: `?autoplay` plays the chart by itself, `?autoplay=0.5` hits about half the notes, `?from=36`
starts a track at bar 36, and `?dpr=1` draws at one pixel per CSS pixel (for screenshots).

See [DESIGN.md](DESIGN.md) for the decisions and the song file format.
