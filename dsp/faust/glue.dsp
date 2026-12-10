// SPDX-License-Identifier: GPL-3.0-only
// BeatBoxed's master glue: an insert, stereo, 32-bit float, with X0X's three master knobs. DIST 0 is off and 1..7
// are soft saturations of rising asymmetry, DRIVE how hard; COMP a one-knob compressor (0: no compression).
declare name "bbglue";
import("stdfaust.lib");

dist = nentry("dist[idx:1]", 0, 0, 7, 1);
drive = hslider("drive[idx:2]", 0, 0, 127, 1) / 127;
comp = hslider("comp[idx:3]", 0, 0, 127, 1) / 127;

g = 1 + 9 * drive;
asym = (int(dist) - 1) * 0.06;
sh(x) = ba.if(dist > 0.5, (ma.tanh(g * (x + asym)) - ma.tanh(g * asym)) / g, x);

ratio = 1 + 3 * comp;
thresh = -30 * comp;
makeup = ba.db2linear(-thresh * (1 - 1 / ratio) * 0.5);

process = par(i, 2, sh) : co.compressor_stereo(ratio, thresh, 0.01, 0.15) : par(i, 2, *(makeup));
