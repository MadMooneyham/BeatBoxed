# dsp: other people's instruments, in the browser

The voices here are engines from the FM-1's open-source firmwares, compiled to WebAssembly so the game plays them
exactly as they sound on the unit, at its own 44.1 kHz. Each lives in a folder of its own, copied unchanged from its
project (with that project's licensing notes and the commit it came from in `SOURCE.txt`); `wasm/` holds the thin C
doors BeatBoxed opens into them, and `build.sh` makes the `.wasm` files in `js/wasm/` (committed: playing needs only
the browser).

| Folder | Engine | From | Licence |
| --- | --- | --- | --- |
| `x0x/` | TB-303 (`bass303`: Open303 by Robin Schmidt, with schwung-303's drive), TR-808 (`drum808`: 8W8), TR-909 (`drum909`: 9W9 after ER-99, with its cymbal samples) | [X0X](https://github.com/charlesvestal/fm1-x0x) by Charles Vestal; see `x0x/X0X-LICENSING.md` for each part's own origin | GPL-3.0 |

In the game: `js/x0x.js` loads them and plays them through `js/worklets/x0x.js`, one instrument per channel; the
voices `tb303`, `tr808`, `tr909` (and `acid`, which is the 303) in `js/audio.js`; a song puts its drums on a machine
with `drums: 'tr909'` (DESIGN.md "Song files").

Building: `pip install ziglang` (in a venv), then `ZIG="venv/bin/python -m ziglang" sh dsp/build.sh`.
`x0x/x0x_drum_samples.h` and `x0x_drum_tables.h` are made by X0X's own `tools/gen_drum_samples.py`.
