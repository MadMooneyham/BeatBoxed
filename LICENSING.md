# BeatBoxed licensing

BeatBoxed is free software under the GNU General Public License, version 3 only (`GPL-3.0-only`, full text in
`LICENSE`): the browser game and the FM-1 controller firmware alike. The firmware has to be, since it builds on
Felucca's platform through Penumbra, and the whole repository takes the same licence. If you distribute BeatBoxed
or anything derived from it, give your recipients its complete source under the same licence.

## Where the code comes from

| What | Origin | Licence |
| --- | --- | --- |
| `firmware/fw/hal/`, `firmware/fw/loader/`, `firmware/fw/src/{libc,lcd,gfx,usb,storage,ota}.c`, `firmware/tools/` (build, package, install), `js/vendor/fm1ota.js`, `js/vendor/fm1pkg.js` (the web installer) | [Felucca](https://github.com/hugelton/Felucca), Copyright (C) 2026 Leo Kuroshita (@kurogedelic), Hügelton Instruments, through X0X (charlesvestal) and Penumbra (Lunar Eclipse Forge); `usb.c` names the product "BeatBoxed FM-1" | GPL-3.0-only |
| `firmware/fw/src/app/{panel,plat_fm1}.c`, `firmware/fw/src/install_screen.c`, `firmware/fw/src/app/main_fm1.c` (trimmed) | Penumbra, after Felucca and X0X | GPL-3.0-only |
| The second core's start-up and job hand-off (`firmware/fw/hal/fm1_cpu1.*`, unused by the controller) | X0X, after Melodee (keremimo) and Jangada (zednaked) | GPL-3.0-only |
| `dsp/x0x/` and the `js/wasm/x0x.wasm` built from it: the TB-303, TR-808 and TR-909 engines with the 909's cymbal samples (and the effects bus, kept but no longer built) | [X0X](https://github.com/charlesvestal/fm1-x0x) (charlesvestal), unchanged; its parts' own origins (Open303, schwung-303, 8W8, 9W9, ER-99) in `dsp/x0x/X0X-LICENSING.md` | GPL-3.0 |
| `dsp/fm106/`: the Juno chorus, the Dimension and the hall (kept, no longer built as effects) and the engine, below | [FM-106](https://github.com/PatttF/fm-106) (PatttF), unchanged, after Ultramaster KR-106 and Melodee; its notes in `dsp/fm106/FM106-LICENSING.md` | GPL-3.0-only |
| `dsp/faust/` and the `js/wasm/fx.wasm` built from it (`dsp/wasm/fx.c`, `js/fx.js`, `js/worklets/fx.js`): the hall, room, delay, chorus, Dimension and glue | BeatBoxed, in Faust; `dsp/faust/gen/` is generated from Faust's standard libraries (GRAME and Julius O. Smith III; Zita-Rev1 after Fons Adriaensen), whose LGPL exception and STK-4.3 licence let generated code take any licence; `dsp/faust/include/faust/gui/CInterface.h` is a Faust architecture file (GRAME, LGPL-2.1 with the same exception), unmodified; the C is linked against zig's wasi-libc (MIT and others) | GPL-3.0-only |
| `js/wasm/juno.wasm` (`dsp/wasm/juno.c`), `js/juno.js`, `js/worklets/juno.js`: the Juno-106 that plays the pads | FM-106's sound engine (`dsp/fm106/fm106_engine.h` and the headers it includes: voices, filter, envelopes, LFO, chorus, factory patches), unchanged, from the same commit as `dsp/fm106/`; none of its firmware | GPL-3.0-only |
| `dsp/monohull/` and the `js/wasm/mono.wasm` built from it (`dsp/wasm/mono.c`, `js/mono.js`, `js/worklets/mono.js`): the lead, bass, reese, pluck and hoover, from its factory patches | [Monohull](https://github.com/markterm/monohull) (markterm), unchanged; its Mutable Instruments and Open303 parts under their MIT licences, in `dsp/monohull/` | GPL-3.0-only |
| Everything else: the game (`index.html`, `css/`, `js/`, `songs/`, `tools/`), the controller app (`firmware/fw/src/beatboxed.c`, `firmware/fw/src/app/{controller.c,beatboxed.h}`) | BeatBoxed (Lunar Eclipse Forge) | GPL-3.0-only |

## Third-party material

| What | Licence | Where |
| --- | --- | --- |
| The recorded instruments in `samples/` (piano, strings, brass, woodwinds, harp, pipe organ, mallets, upright bass, percussion), made by `tools/build-samples.py`: Versilian Studios' VSCO 2 Community Edition and Versilian Community Sample Library; details in `SAMPLES.md` | CC0 1.0 | <https://github.com/sgossner/VSCO-2-CE>, <https://github.com/sgossner/VCSL> |
| The recorded drum kits `samples/kit-studio`, `samples/kit-lofi`: Virtuosity Drums (Versilian Studios and Karoryfer Samples) | CC0 1.0 | <https://github.com/sfzinstruments/virtuosity_drums> |
| The choir `samples/choir-ah`, `choir-oh`, `choir-oo`: made from VocalSet (Julia Wilkins, Prem Seetharaman, Alison Wahl, Bryan Pardo, "VocalSet: A Singing Voice Dataset", ISMIR 2018), its singers' long tones mixed into ensembles | CC BY 4.0: credit as given; the mixes are changes to it | <https://zenodo.org/records/1442513> |
| The electric piano `samples/rhodes`: jRhodes3d (Jeff Learman), a 1977 Rhodes Mark I Stage 73 | CC BY 4.0: samples from jRhodes3d, <https://github.com/sfzinstruments/jlearman.jRhodes3d> | <https://github.com/sfzinstruments/jlearman.jRhodes3d> |
| Barlow Semi Condensed (The Barlow Project Authors), the firmware's screen face, and the lettering on the hub card (`assets/card.png`) | SIL OFL 1.1 | `firmware/assets/fonts/` |
| JieLi AC79 SDK: `uboot.boot`, `cfg_tool.bin`, `eq_cfg_hw.bin` are read from your SDK checkout at build time and placed in the package; no SDK files are in this tree | Apache-2.0 | <https://gitee.com/Jieli-Tech/fw-AC79_AIoT_SDK> |

## Trademarks

"M-VAVE" and "FM-1" are trademarks of their respective owners. BeatBoxed is independent; it is not affiliated
with, endorsed by or supported by M-VAVE. The FM-1 drawn in the game, and its seven finishes, are there so players
see their own instrument.

## Radio

The controller firmware, like Penumbra, X0X and Felucca, never enables the Bluetooth / Wi-Fi radio.
