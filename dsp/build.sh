#!/bin/sh
# Build the WebAssembly instruments in js/wasm/ from the C in dsp/ (see dsp/README.md). The .wasm files are
# committed, so playing needs only the browser; this is only for changing them.
# Needs zig, whose bundled clang targets wasm32: `pip install ziglang` (in a venv) gives `python -m ziglang`.
#   ZIG="path/to/venv/bin/python -m ziglang" sh dsp/build.sh
set -e
cd "$(dirname "$0")"
ZIG="${ZIG:-python3 -m ziglang}"
mkdir -p ../js/wasm
CFLAGS="-target wasm32-freestanding -O2 -ffp-contract=off -nostdlib -fno-builtin -Wl,--no-entry -Wl,--export-memory"

# X0X: the 303, the 808 and the 909 (Charles Vestal, GPL-3.0)
$ZIG cc $CFLAGS -Ix0x -o ../js/wasm/x0x.wasm wasm/x0x.c x0x/bass303.c x0x/drum808.c x0x/drum909.c

# BeatBoxed's own sound, written in Faust (faust/*.dsp, faust/bbsynth.lib). The C Faust makes from it is committed in
# faust/gen/, so this step needs only zig; with FAUST set to a Faust 2.81 compiler (e.g.
# FAUST=~/fm1/tools/faust/faust.sh) it remakes that C first. Zig's wasi libc gives the maths and malloc.
if [ -n "$FAUST" ]; then
  for f in faust/*.dsp; do n=$(basename "$f" .dsp); $FAUST -lang c -cn "bb_$n" -ftz 1 "$f" -o "faust/gen/$n.c"; done
fi
WASI="-target wasm32-wasi -O3 -msimd128 -mexec-model=reactor -Ifaust/include -include faust/gui/CInterface.h \
  -Wl,--export-memory -Wl,--strip-all -Wl,-z,stack-size=131072"
# the effects: the hall, room, tempo delay, Juno chorus, Dimension and glue
G=faust/gen
$ZIG cc $WASI -o ../js/wasm/fx.wasm wasm/fx.c $G/chorus.c $G/delay.c $G/dimension.c $G/glue.c $G/hall.c $G/room.c
# the synths: the analogue voice (lead, bass, reese, pluck), the supersaw (hoover) and the Juno pad, with the chorus
$ZIG cc $WASI -o ../js/wasm/synth.wasm wasm/synth.c $G/voice.c $G/super.c $G/juno.c $G/chorus.c
ls -l ../js/wasm/
