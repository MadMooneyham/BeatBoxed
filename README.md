# BeatBoxed

An original rhythm game played on the M-VAVE FM-1. The game runs in the browser, which shows the note highway and
makes all of the sound. The FM-1 is the controller. Play well and the music fills out, with more layers, a
brighter sound and more space. Miss and it thins out again. It never goes silent, and the notes you hit are the
melody itself.

Lunar Eclipse Forge. Version 1.2. Plain JavaScript, Web MIDI and Web Audio, no build step: the synths, effects
and drum machines run in the browser (WebAssembly), and the acoustic instruments are free recordings (credits below).

Tracks across many genres, from a gentle beginner's piano to drum & bass: BeatBoxed's own, and classics whose
melodies come straight from their public-domain scores (Bach, Beethoven, Grieg, Pachelbel, Tchaikovsky, Mozart, Joplin,
Offenbach, Bizet, Saint-Saëns and the 1910 song Steamboat Bill), arranged anew. Each track builds as it
goes: new instruments, drops, breakdowns, key changes, chords to press together and notes to hold.

## Play it

**https://madmooneyham.github.io/BeatBoxed/** in Chrome or Edge (Web MIDI needs one of those). The site is
published by `.github/workflows/pages.yml` from every push to main.

To run it locally:

```sh
./serve.sh            # in WSL: serves http://localhost:8010
```

Then open **http://localhost:8010** (Web MIDI needs localhost or https). Pick a track.

Everything on one page, made to print: the
**[cheat sheet](https://madmooneyham.github.io/BeatBoxed/cheatsheet/)** (`cheatsheet/index.html`).

## The FM-1: the BeatBoxed controller firmware

The game plays with an FM-1 running BeatBoxed's own controller firmware (`firmware/`). It makes the FM-1 a plain,
silent controller: every key a fixed note, every knob a turn, every button a button, lights for the notes coming
and the combo on its screen.

1. Plug the FM-1 in over USB. The first time, the browser asks to allow MIDI.
2. Press **Install the controller firmware** (Setup) once, or install it from
   [The Firmware Hub](https://thefirmwarehub.com/) or from the release's `.fwsc`. It replaces the firmware on your FM-1. Going back is
   up to you: install your previous firmware with its own installer (Penumbra's web installer can also put
   M-VAVE's own firmware back).
3. Do the **Latency tap test** once, with the speakers or headphones you'll play on.

On the FM-1, **PLAY** starts a track, **HOME** leaves it, and **MASTER** is the game's volume. The MIDI it speaks
is in [firmware/PROTOCOL.md](firmware/PROTOCOL.md), and how to build it in
[firmware/BUILDING.md](firmware/BUILDING.md).

The screen shows the whole FM-1, and the notes land on its keys: what you see is what you press.

| Difficulty | Keys | Knob turns (the bands with ↻ / ↺) |
| --- | --- | --- |
| Easy | Zones (any white key in the lit group of four), only the main notes, no black keys (a black note comes as a white one). The rest play by themselves | They play themselves |
| Normal | Zones, every note; any black key for a black note | Any knob, either way |
| Hard | The real keys. A neighbouring key still counts (up to "good"); any black key in the note's group | The named knob (K1-K4, in its colour), either way |
| Expert | The real keys, exactly, black ones too | The named knob (K1-K4, in its colour), the right way |

Without an FM-1 the knob turns play themselves on every level.

Notes on the same beat are chords: press them together. A note with a tail is a hold: keep the key down to the
end of the tail for bonus points (letting go early is never a miss).

**Setup → Notes** has the note speed, when the keys light up (on the FM-1 and on screen: as the note appears,
halfway, or just before it lands), the note size, light trails, and Full or Calm effects.

No FM-1? The computer keyboard is laid out like Penumbra's web emulator: white keys 1-8 on Q-I, 9-16 on A-K,
black keys 1-11 on 1-0 and -, and ← → or the mouse wheel for the knobs. The drawn keys show their letters once
you play from the keyboard.

## Files

- `index.html`, `css/`: the page
- `js/main.js`: menus, installing the controller firmware, the tap test, starting a track, the FM-1's lights
- `js/game.js`: the clock, judging, fullness, score
- `js/sequencer.js`: plays the layers on the audio clock and opens or closes them from fullness
- `js/audio.js`: the synth engine (instruments, reverb, delay, the fullness tone)
- `js/mono.js`, `js/juno.js`, `js/fx.js`, `js/x0x.js`, `dsp/`: the synths and effects (BeatBoxed's own, in Faust)
  and the X0X drum machines, built to WebAssembly (`dsp/README.md`)
- `samples/`, `js/samples.js`, `SAMPLES.md`: the recorded instruments. With thanks to their makers: VSCO 2 CE and
  VCSL (Versilian Studios, CC0), Virtuosity Drums (Versilian Studios and Karoryfer Samples, CC0), Black And Green
  Guitars (Karoryfer Lecolds, recorded by Brian Wood, CC0), jRhodes3d (Jeff Learman, CC BY 4.0) and VocalSet
  (Wilkins, Seetharaman, Wahl and Pardo, CC BY 4.0); `SAMPLES.md` has which recording plays what
- `js/song.js`, `js/theory.js`: turn a song file into a timeline and a chart
- `js/input.js`: Web MIDI from the controller firmware (and its lights and screen back), plus the keyboard fallback
- `js/vendor/`: the FM-1 web installer (Felucca's, as Penumbra uses it)
- `firmware/`: the FM-1 controller firmware (C, built with JieLi's toolchain); `firmware/beatboxed-fm1.fwsc` is
  the package the page installs
- `LICENSE`, `LICENSING.md`: GPL-3.0-only, and where the code comes from
- `js/render.js`: the picture (the eclipse, the highway, the drawn FM-1, the sparkle)
- `js/fm1-colors.js`: the FM-1's seven finishes; `js/color.js`: colour helpers
- `js/scenes.js`: the backgrounds behind the highway (eclipse, aurora, tunnel, pixel, skyline), one per song
- `js/menu.js`, `js/preview.js`: the song menu (genres, sorting, difficulty stars) and the preview of the highlighted song
- `js/library.js`: every playable song (built-in tracks and levels dropped onto the menu), and level checking
- `songs/`: the tracks. `songs/index.js` lists them
- `tools/check-songs.mjs`: `node tools/check-songs.mjs` compiles every track and prints any warnings
- `fmhub.json`, `assets/card.png`: The Firmware Hub's listing and its card; `tools/make-card.py` draws the card
  (`python3 tools/make-card.py`, needs Pillow)
- `cheatsheet/`: the one-page cheat sheet (the hub's sheet key links to it)
- `RELEASE-1.2.md`: what's in this release (`RELEASE-1.0.md`: the first)

Pick your FM-1's finish on the menu (the seven it is sold in), and the drawn one matches.

A level file (`.json`, see DESIGN.md "Ready for the creator") dropped onto the menu joins the track list.

Checking the mix: on the page's console, `(await import('./js/render-test.js')).checkAll()` renders every track
offline and reports peak, loudness and clipping.

Debugging: `?autoplay` plays the chart by itself, `?autoplay=0.5` hits about half the notes, `?from=36`
starts a track at bar 36, and `?dpr=1` draws at one pixel per CSS pixel (for screenshots).

See [DESIGN.md](DESIGN.md) for the decisions and the song file format.
