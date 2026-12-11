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
| Everything else: the game (`index.html`, `editor.html`, `css/`, `js/`, `tools/`, `serve.py`), the song folders' `song.json` and charts, the controller app (`firmware/fw/src/beatboxed.c`, `firmware/fw/src/app/{controller.c,beatboxed.h}`) | BeatBoxed (Lunar Eclipse Forge) | GPL-3.0-only |

## Third-party material

| What | Licence | Where |
| --- | --- | --- |
| The songs' audio and artwork (`songs/*/audio/`, `songs/*/art.jpg`): versions of public-domain classics and one original song (AuDHD), as stems mixed into four tiers. The compositions of the classics are in the public domain | David's to set (not yet decided) | `songs/` |
| Tools the importer runs on David's machine, not shipped with the game: Spotify's Basic Pitch and its model, librosa, onnxruntime, ffmpeg with libopus | Apache-2.0 (Basic Pitch), ISC (librosa), MIT (onnxruntime), LGPL/GPL (ffmpeg) | the worktree's `.venv/` (ignored by git) and the system |
| Barlow Semi Condensed (The Barlow Project Authors), the firmware's screen face, and the lettering on the hub card (`assets/card.png`) | SIL OFL 1.1 | `firmware/assets/fonts/` |
| JieLi AC79 SDK: `uboot.boot`, `cfg_tool.bin`, `eq_cfg_hw.bin` are read from your SDK checkout at build time and placed in the package; no SDK files are in this tree | Apache-2.0 | <https://gitee.com/Jieli-Tech/fw-AC79_AIoT_SDK> |

## Trademarks

"M-VAVE" and "FM-1" are trademarks of their respective owners. BeatBoxed is independent; it is not affiliated
with, endorsed by or supported by M-VAVE. The FM-1 drawn in the game, and its seven finishes, are there so players
see their own instrument.

## Radio

The controller firmware, like Penumbra, X0X and Felucca, never enables the Bluetooth / Wi-Fi radio.
