// SPDX-License-Identifier: GPL-3.0-only
// BeatBoxed's tempo delay: a send, wet only, stereo out, in 32-bit float. X0X's knobs and behaviour (after 9W9's
// delay and X0X's TAPE): a note division of the tempo; time changes crossfade instead of clicking; feedback
// through a darkening low-pass; TYPE 1 (TAPE) adds wow and flutter (WEAR) and a soft saturation in the loop (TAPE);
// WIDTH (or PING) turns it into a ping-pong.
declare name "bbdelay";
import("stdfaust.lib");

time = nentry("time[idx:8]", 7, 0, 12, 1);
feedback = hslider("feedback[idx:9]", 52, 0, 127, 1) / 127 * 0.85;
tone = hslider("tone[idx:10]", 51, 0, 127, 1) / 127;
level = hslider("level[idx:11]", 106, 0, 127, 1) / 127 * 1.2 : si.smoo;
hpf = hslider("hpf[idx:12]", 62, 0, 127, 1);
type = nentry("type[idx:13]", 0, 0, 1, 1);
wear = hslider("wear[idx:14]", 64, 0, 127, 1) / 127;
ping = nentry("ping[idx:15]", 0, 0, 1, 1);
tape = hslider("tape[idx:16]", 72, 0, 127, 1) / 127;
width = hslider("width[idx:17]", 0, 0, 127, 1) / 127;
bpm = hslider("bpm[idx:99]", 120, 20, 400, 0.001);

// X0X's divisions, in beats (js/fx.js DELAY_DIV)
divs = waveform{0.125, 0.16666667, 0.25, 0.33333333, 0.375, 0.5, 0.66666667, 0.75, 1.0, 1.33333333, 1.5, 2.0, 3.0};
beats = divs, int(time) : rdtable;
s0 = beats * 60 / bpm;
secs = ba.if(s0 > 4, s0 * 0.5, s0);      // too long: half of it, still on the beat

N = 524288;                              // the line: 2^19 samples (5.4 s at 96 kHz)
tp = type > 0.5;
depth = (0.1 + 1.9 * wear) * tp;
mid = 4;                                 // ms: the wow's own short line sits in the middle of its swing
lfo = (os.osc(0.55) * 0.7 + os.osc(0.83) * 0.3) * 1.5 * depth + os.osc(6.7) * 0.15 * depth;
dt = max(64, min(N - 4096, secs * ma.SR - mid * ma.SR / 1000));
line = de.sdelay(N, 2048, dt) : de.fdelay3(2048, (mid + lfo) * ma.SR / 1000);

drive = 1 + 3 * tape;
sat(x) = ba.if(tp, ma.tanh(x * drive) / drive, x);
fc = 600 * pow(20, tone) * (1 - 0.35 * tp);
fbp = sat : fi.lowpass(1, fc) : fi.dcblocker;
fb = feedback * (1 + 0.08 * tp);
w = max(width, ping) : si.smoo;

// (the right side keeps three quarters of the input in ping-pong, so the first repeat isn't all on the left)
mix(fL, fR, m) = m + fb * ((1 - w) * fL + w * fR), m * (1 - 0.25 * w) + fb * ((1 - w) * fR + w * fL);
core = (mix : (line, line)) ~ (fbp, fbp);

fhp = 20 * pow(100, hpf / 127);
process = (_, _ :> *(0.5) : fi.highpass(2, fhp)) : core : par(i, 2, *(level));
