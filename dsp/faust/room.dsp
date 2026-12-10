// SPDX-License-Identifier: GPL-3.0-only
// BeatBoxed's room: a send, wet only, stereo. Zita-Rev1 (Faust's reverbs.lib) with a short pre-delay and decay,
// in 32-bit float, with X0X's ROOM knobs (decay, tone, hpf, level: 0..127, its defaults).
declare name "bbroom";
import("stdfaust.lib");

decay = hslider("decay[idx:4]", 73, 0, 127, 1);
tone = hslider("tone[idx:5]", 57, 0, 127, 1);
hpf = hslider("hpf[idx:6]", 62, 0, 127, 1);
level = hslider("level[idx:7]", 106, 0, 127, 1) / 127 * 1.2 : si.smoo;  // X0X's RvLvl: 0..1.2, 106 = 1.0

t60 = 0.25 * pow(12, decay / 127);       // 0.25 .. 3 s (the engine's room sizes land near 0.8 .. 1.2 s)
fdamp = 1500 * pow(8, tone / 127);       // highs die at half the time above 1.5 .. 12 kHz
fhp = 20 * pow(100, hpf / 127);          // the send's low cut: 20 Hz .. 2 kHz (62: about 190 Hz)

process = par(i, 2, fi.highpass(2, fhp))
  : re.zita_rev1_stereo(6, 250, fdamp, t60, t60, 192000)
  : par(i, 2, fi.lowpass(1, fdamp * 1.5) : *(level));
