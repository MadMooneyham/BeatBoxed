// SPDX-License-Identifier: GPL-3.0-only
// BeatBoxed's Dimension D style widener: an insert, stereo in and out, 32-bit float. Two short delays swept in
// opposite directions by one slow triangle, each added to its own side and taken away from the other.
// MODE 1..4 deepens it, MIX how much, WIDTH how much each side takes from the other, COLOR its brightness.
declare name "bbdimension";
import("stdfaust.lib");

mode = nentry("mode[idx:0]", 1, 1, 4, 1);
mix = hslider("mix[idx:1]", 90, 0, 127, 1) / 127 : si.smoo;
width = hslider("width[idx:2]", 100, 0, 127, 1) / 127 : si.smoo;
color = hslider("color[idx:3]", 64, 0, 127, 1) / 127;

m4(a, b, c, d) = ba.selectn(4, int(mode) - 1, a, b, c, d);
depth = m4(0.15, 0.25, 0.35, 0.5) : si.smoo;   // ms
rate = m4(0.25, 0.25, 0.3, 0.5);
fc = 4000 * pow(4, color);
tri = os.lf_triangle(rate);
tap(t) = de.fdelay3(1024, t * ma.SR / 1000);

dim(l, r) = (l + mix * (a - width * b)) * g, (r + mix * (b - width * a)) * g
with {
  m = (l + r) * 0.5 : fi.lowpass(2, fc);
  a = m : tap(4 + depth * tri);
  b = m : tap(4 - depth * tri);
  g = 1 / (1 + 0.3 * mix);
};
process = dim;
