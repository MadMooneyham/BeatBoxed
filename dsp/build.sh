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

# The effects, written in Faust (faust/*.dsp): the hall, room, tempo delay, Juno chorus, Dimension and glue. The C
# Faust makes from them is committed in faust/gen/, so this step needs only zig; with FAUST set to a Faust 2.81
# compiler (e.g. FAUST=~/fm1/tools/faust/faust.sh) it remakes that C first. Zig's wasi libc gives the maths and malloc.
if [ -n "$FAUST" ]; then
  for f in faust/*.dsp; do n=$(basename "$f" .dsp); $FAUST -lang c -cn "bb_$n" -ftz 1 "$f" -o "faust/gen/$n.c"; done
fi
$ZIG cc -target wasm32-wasi -O3 -msimd128 -mexec-model=reactor -Ifaust/include -include faust/gui/CInterface.h \
  -Wl,--export-memory -Wl,--strip-all -Wl,-z,stack-size=131072 -o ../js/wasm/fx.wasm wasm/fx.c faust/gen/*.c
# The Juno-106: FM-106's sound engine alone (PatttF, GPL-3.0), no firmware around it
$ZIG cc $CFLAGS -std=gnu99 -Iwasm/libc -Ifm106 -o ../js/wasm/juno.wasm wasm/juno.c
# Monohull: the lead, bass, reese, pluck and hoover (markterm, GPL-3.0); wasm/libc/ declares the few libc calls it makes
$ZIG cc $CFLAGS -Iwasm/libc -Imonohull -o ../js/wasm/mono.wasm wasm/mono.c monohull/mh_*.c
ls -l ../js/wasm/
