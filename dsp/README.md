# dsp: other people's instruments, in the browser

The X0X voices here are engines from the FM-1's open-source firmwares, compiled to WebAssembly so the game plays them
exactly as they sound on the unit, at its own 44.1 kHz; the effects and the synths are BeatBoxed's own, written in
Faust (`faust/`). Each firmware lives in a folder of its own, copied unchanged from its
project (with that project's licensing notes and the commit it came from in `SOURCE.txt`); `wasm/` holds the thin C
doors BeatBoxed opens into them, and `build.sh` makes the `.wasm` files in `js/wasm/` (committed: playing needs only
the browser).

| Folder | Engine | From | Licence |
| --- | --- | --- | --- |
| `x0x/` | TB-303 (`bass303`: Open303 by Robin Schmidt, with schwung-303's drive), TR-808 (`drum808`: 8W8), TR-909 (`drum909`: 9W9 after ER-99, with its cymbal samples); the effects bus (`fxbus`: luchak's ROOM reverb, 9W9's delay with X0X's TAPE and ping-pong, 9W9's distortion and glue compressor), kept for reference but no longer built: the Faust effects took its place | [X0X](https://github.com/charlesvestal/fm1-x0x) by Charles Vestal; see `x0x/X0X-LICENSING.md` for each part's own origin | GPL-3.0 |
| `fm106/` | The Juno chorus (Roland MN3009 BBD, hardware-calibrated), the Dimension D style widener, the Lexicon-style hall and the Juno-106 sound engine (`fm106_engine.h`: six voices, the measured IR3109 filter, the D7811G envelopes, its factory patches), which played the pad; none of it is built any more: the Faust effects and the Faust Juno pad (which keeps its knobs, envelope tables and A14 patch) took their place | [FM-106](https://github.com/PatttF/fm-106) by PatttF, after Ultramaster KR-106 (Kayrock Screenprinting) and Melodee (Kerem Kilic); see `fm106/FM106-LICENSING.md` | GPL-3.0 |
| `faust/` -> `../js/wasm/fx.wasm` | BeatBoxed's own effects, written in [Faust](https://faust.grame.fr) and all in 32-bit float: the hall and plate (`hall.dsp`) and the room (`room.dsp`), both Zita-Rev1 from Faust's `reverbs.lib`; the tempo delay with tape wow, flutter and saturation and a ping-pong (`delay.dsp`); a Juno-style BBD chorus (`chorus.dsp`); a Dimension D style widener (`dimension.dsp`); a master glue (`glue.dsp`). They keep the knobs of the X0X and FM-106 effects they replaced. -> `../js/wasm/synth.wasm`: the synths, through `wasm/synth.c` (16 notes at once, a stolen note fading over 5 ms; one gliding voice where a sound needs glide): the analogue voice (`voice.dsp`: two antialiased morphing oscillators, a sub and noise, a virtual-analog transistor ladder, three envelopes, two LFOs and a mod slot) for the lead, bass, reese and pluck; the supersaw (`super.dsp`: two stacks of seven antialiased saws) for the hoover; the Juno-106 pad (`juno.dsp`); `bbsynth.lib` what they share. They keep Monohull's and FM-106's knob names and ranges. `gen/` is the C Faust 2.81.10 made from them (committed, so building needs no Faust); `include/` Faust's C interface header; `wasm/fx.c` runs one per instance | BeatBoxed; Faust's libraries (GRAME, Julius O. Smith III; Zita-Rev1 after Fons Adriaensen) let the code made from them take any licence | GPL-3.0 |
| `monohull/` | Monohull's whole DSP: BLEP oscillators with unison, sync, FM and a sub; the transistor ladder, diode ladder, OTA, Sallen-Key and SVF filters; RC envelopes; its factory patches (`presets.h`). It played the lead, bass, reese, pluck and hoover; no longer built (the Faust synths took its place, keeping its knobs and factory patches) | [Monohull](https://github.com/markterm/monohull) by markterm (`monohull/SOURCE.txt`), with parts after Mutable Instruments and Open303 (MIT, in `monohull/`) | GPL-3.0 |

In the game: `js/x0x.js` loads them and plays them through `js/worklets/x0x.js`, one instrument per channel; the
voices `tb303`, `tr808`, `tr909` (and `acid`, which is the 303) in `js/audio.js`; a song puts its drums on a machine
with `drums: 'tr909'` (DESIGN.md "Song files"). The effects: `js/fx.js` and `js/worklets/fx.js` (`wasm/fx.c`, one
effect per instance, at the context's own rate) replace the engine's own room, chorus and delay (`Engine.useFx`,
`?fx=off` to compare). The fixed-point FM-1 effects they replaced popped under load (David, 2026-12-10). The synths:
`js/synth.js` loads `synth.wasm` and `js/worklets/synth.js` runs one per channel and sound; `js/mono.js` (the lead,
bass, reese, pluck and hoover, by Monohull's knobs) and `js/juno.js` (the pad, by FM-106's CC numbers) play them.

Building: `pip install ziglang` (in a venv), then `ZIG="venv/bin/python -m ziglang" sh dsp/build.sh`. To change an
effect or a synth, edit its `.dsp` and add `FAUST=path/to/faust` (2.81; Ubuntu's `faust` package works unpacked, with its
`faust-common` libraries) so the build remakes `faust/gen/` first.
`x0x/x0x_drum_samples.h` and `x0x_drum_tables.h` are made by X0X's own `tools/gen_drum_samples.py`.
