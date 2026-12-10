// SPDX-License-Identifier: GPL-3.0-only
// BeatBoxed's Juno chorus: mono in (the two sides summed), the wet back in stereo, 32-bit float. A BBD-style
// chorus after the Juno-60/106's: one triangle LFO sweeps a short delay up on the left and down on the right,
// band-limited before and after as the bucket brigade's filters do. MODE 1 = I, 2 = II, 3 = I+II, 0 = off.
declare name "bbchorus";
import("stdfaust.lib");

mode = nentry("mode[idx:0]", 1, 0, 3, 1);
sel(a, b, c) = ba.selectn(4, int(mode), 0, a, b, c);
rate = sel(0.513, 0.863, 9.75);
lo = sel(1.54, 1.66, 3.22);              // ms, the delay's swing (the Juno-60's measured values)
hi = sel(5.15, 5.35, 3.56);
c = (lo + hi) / 2 : si.smoo;
d = (hi - lo) / 2 : si.smoo;
on = mode > 0 : si.smoo;

tri = os.lf_triangle(rate);
tap(t) = de.fdelay3(2048, t * ma.SR / 1000);

process = (_, _ :> *(0.5) : fi.lowpass(2, 9500))
  <: (tap(c + d * tri), tap(c - d * tri))
  : par(i, 2, fi.lowpass(2, 8000) : *(on));
