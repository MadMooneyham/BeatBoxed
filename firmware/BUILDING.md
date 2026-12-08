# Building the BeatBoxed controller firmware

The build is Penumbra's (Felucca's before it), trimmed to a controller: the platform layer unchanged, a small app.
It makes, in `build/`:

| File | What |
| --- | --- |
| `beatboxed.bin` | the firmware app |
| `loader/ota.bin` | the update loader (Felucca's, unchanged) |
| `beatboxed-fm1.fwsc` | the installable package, identity `FM-1_760` (BeatBoxed's number is 76: Penumbra 73, Ombak 74, Tsukimi 75) |

## Prerequisites

The same as Penumbra's (its BUILDING.md has the details):

- Python 3 with Pillow.
- The JieLi Linux toolchain in `~/.jieli/toolchain` (`tools/get_toolchain.sh`). It is Linux x86-64 only; on macOS
  the build runs it in Docker.
- The JieLi AC79 SDK (Apache-2.0) in `~/fw-AC79_AIoT_SDK`: the package uses three of its files.

On this machine (WSL Ubuntu): `. ~/fm1/env.sh` first.

## Build

```sh
./build.sh                    # build/beatboxed-fm1.fwsc
./build.sh --release 1.0      # build/beatboxed-fm1-1.0.fwsc, identity FM-1_76010000
```

Then copy the package to `firmware/beatboxed-fm1.fwsc`: that's the file the game page serves to its installer.

## Install

From the game page (Setup, "Install the controller firmware"), or from the command line:

```sh
python3 tools/fm1_install.py build/beatboxed-fm1.fwsc     # needs: pip3 install mido python-rtmidi
python3 tools/fm1_install.py --info                       # what the connected FM-1 is running
```

To go back to another firmware, install it with its own installer. Penumbra's web installer can also put M-VAVE's
firmware back.

## What's where

- `fw/hal/`, `fw/loader/`, `fw/app.ld`, `fw/crt0.S`: the hardware layer, the update loader and the start-up,
  Penumbra's (Felucca's), unchanged.
- `fw/src/{libc,lcd,gfx,usb,storage,ota,install_screen}.c`, `fw/src/app/{plat.h,plat_fm1.c,panel.c}`: the
  platform, Penumbra's, unchanged except the USB product name in `usb.c` ("BeatBoxed FM-1").
- `fw/src/beatboxed.c`: the one compilation unit. `fw/src/app/main_fm1.c`: boot, the input timer and the main loop
  (no audio). `fw/src/app/controller.c`: the controller and its screen. `fw/src/app/beatboxed.h`: its MIDI.
- `PROTOCOL.md`: the MIDI it speaks.

Tested on David's FM-1 (2026-12-07): it installs from the game page, and the game plays well with it.

## A release

`./build.sh --release X.Y`, then copy `build/beatboxed-fm1-X.Y.fwsc` to `firmware/beatboxed-fm1.fwsc` (the page's
installer serves it) and attach it to the GitHub release `vX.Y`. The Firmware Hub picks up each new release with
its `.fwsc` by itself (its listing is `fmhub.json` in the repository root). 1.0's controller source is the
2026-12-07 build that was tested, rebuilt with its version.
