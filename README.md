# BeatBoxed

An original rhythm game played on the M-VAVE FM-1. The game runs in the browser, which shows the note highway and
plays the music. The FM-1 is the controller. A song plays as a full band from the first note. Miss a run of notes and the
band thins out, a layer at a time; play your way back and it fills in again. A single miss never mutes anything,
and it never goes silent.

Lunar Eclipse Forge. 18 tracks: public-domain classics remade in modern styles, from dubstep and trap to
synthwave and electro swing, and an original. Each song is a folder of recorded audio stems plus a chart for each
level, the StepMania way. Plain JavaScript, Web MIDI and Web Audio, no build step.

`tools/bbimport.py` turns a song's stems into a song folder with charts made automatically, and `editor.html` is
where the charts are tidied by hand. [SONGS.md](SONGS.md) has the song format, the import and the editor.

## Play it

**https://madmooneyham.github.io/BeatBoxed/** in Chrome or Edge (Web MIDI needs one of those). The site is
published by `.github/workflows/pages.yml` from every push to main.

To run it locally:

```sh
sh serve.sh           # in WSL: serves http://localhost:8020 (BeatBoxed 1.x keeps 8010)
```

Then open **http://localhost:8020** (Web MIDI needs localhost or https) and pick a song, or
**http://localhost:8020/editor.html** for the chart editor. `serve.py` also takes the editor's saves.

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

The **level** says how close the chart is to the real part:

| Level | The chart | About |
| --- | --- | --- |
| Easy | The outline of the tune, in whole phrases | 1.5 notes a second |
| Normal | The main line, without its fastest details, a few chords | 2.5 |
| Hard | Nearly the whole part, with chords and fast runs | 3.5 |
| Expert | The part as it is played | 5 |

The **playing style** says how strict the keys and knobs are. It is the same choice at every level, and stricter
adds to your score (grades count accuracy only). The menu has three presets, Relaxed (+0%), Standard (+30%) and
Strict (+50%); Setup has each setting:

| Setting | Choices, and what each adds to the score |
| --- | --- |
| White keys | Zones: any of the four keys in the colour (+0%) · Nearby: the key or the one next to it, a Great at most (+10%) · Exact (+20%) |
| Black keys | Off: those notes move to white keys (+0%) · Any black key (+5%) · The right group (+10%) · Exact (+15%) |
| Knob turns | They play themselves (+0%) · Any knob (+5%) · The named knob (+10%) · The named knob, the right way (+15%) |

Without an FM-1 the knob turns play themselves and add nothing.

Notes on the same beat are chords, joined by a bright bar and rimmed in white: press them together. A note with a tail is a hold: keep the key down to the
end of the tail for bonus points (letting go early is never a miss).

**Practice** (beside Play, and after a song for the bars that went worst) slows a song to 50-90% at the same pitch and
loops any part of it: drag over the bars, or pick a section. It can speed up by itself after a good pass, ↑ and ↓
change the speed while you play, and nothing is scored or thinned.

**Setup → Notes** has the note speed, when the keys light up (on the FM-1 and on screen: as the note appears,
halfway, or just before it lands), the note size, light trails, and Full or Calm effects.

No FM-1? The computer keyboard is laid out like Penumbra's web emulator: white keys 1-8 on Q-I, 9-16 on A-K,
black keys 1-11 on 1-0 and -, and ← → or the mouse wheel for the knobs. The drawn keys show their letters once
you play from the keyboard.

## Files

- `index.html`, `css/`: the page
- `js/main.js`: menus, installing the controller firmware, the tap test, starting a track, the FM-1's lights
- `js/game.js`: the clock, judging, the miss pressure that thins the music, score
- `js/stems.js`: the audio engine (one AudioContext, a safety limiter) and the loading and decoding of a song's stems
- `js/player.js`: plays a song's stems sample-locked on the audio clock: the tiers fading in and out on bar lines
  as the misses build up (a song starts full), the knob turns sweeping filters, the tape stop on a fail (a miss mutes nothing, as in DDR)
- `js/song.js`: reads a song folder and turns a level's chart into notes; the levels, the playing styles and the tempo map
- `js/practice.js`: the practice panel, its speeds and loops; `js/stretch.js`: slows the sound without changing its pitch
- `js/phrases.js`: picks the phrases the charts follow, lays them on the keys and makes them simpler level by level
- `js/levels.js`: makes the charts from the import's notes (shared by `tools/make-charts.mjs` and the editor);
  `js/theory.js`: scales
- `editor.html`, `js/editor.js`, `css/editor.css`: the chart editor
- `tools/bbimport.py`: a song's stems (and MIDI, if any) into a song folder; `tools/make-charts.mjs`: the charts
- `serve.py`, `serve.sh`: the local server, which also saves the editor's charts
- `js/input.js`: Web MIDI from the controller firmware (and its lights and screen back), plus the keyboard fallback
- `js/vendor/`: the FM-1 web installer (Felucca's, as Penumbra uses it)
- `firmware/`: the FM-1 controller firmware (C, built with JieLi's toolchain); `firmware/beatboxed-fm1.fwsc` is
  the package the page installs
- `LICENSE`, `LICENSING.md`: GPL-3.0-only, and where the code comes from
- `js/render.js`: the picture (the eclipse, the highway, the drawn FM-1, the sparkle)
- `js/fm1-colors.js`: the FM-1's seven finishes; `js/color.js`: colour helpers
- `js/scenes.js`: the backgrounds behind the highway (`js/scenes-themed.js`: the ones made for particular songs); each song has
  its own, and the menu and Setup can pick another
- `js/menu.js`, `js/preview.js`: the song menu (sorting, difficulty) and the preview of the highlighted
  song, played from its own stems
- `js/library.js`: loads the song folders listed in `songs/index.json`
- `songs/`: the song folders (SONGS.md)
- `fmhub.json`, `assets/card.png`: The Firmware Hub's listing and its card; `tools/make-card.py` draws the card
  (`python3 tools/make-card.py`, needs Pillow)
- `cheatsheet/`: the one-page cheat sheet (the hub's sheet key links to it)
- `RELEASE-2.1.md`: what's in this release (`RELEASE-2.0.md`, `RELEASE-1.2.md`, `RELEASE-1.0.md`: the earlier ones)

Pick your FM-1's finish on the menu (the seven it is sold in), and the drawn one matches.

Debugging: `?mute` runs everything with nothing reaching the speakers, `?autoplay` plays the chart by itself,
`?autoplay=0.5` hits about half the notes, `?knobs` keeps the knob turns without an FM-1, `?from=36` starts a
song at bar 36, and `?dpr=1` draws at one pixel per CSS pixel (for screenshots).

See [DESIGN.md](DESIGN.md) for the decisions and [SONGS.md](SONGS.md) for the song folders.
