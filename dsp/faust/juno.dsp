// SPDX-License-Identifier: GPL-3.0-only
// BeatBoxed's Juno-style pad voice: an antialiased DCO saw (pulse and sub there, off in the patch), the high-pass, a
// four-pole low-pass (Faust's virtual-analog ladder in place of the IR3109), one ADSR on the filter and the amp, a
// slow LFO on the cutoff. Its knobs are FM-106's, 0..127 with FM-106's tables (js/juno.js), and their defaults are
// the patch BeatBoxed's pad has always played, A14 Flutes. One note per instance (bbsynth.lib, dsp/wasm/synth.c);
// the chorus is the door's, on the sum.
declare name "bbjuno";
import("bbsynth.lib");

cutoff = hslider("cutoff", 55, 0, 127, 1);   reso = hslider("reso", 32, 0, 127, 1);       envmod = hslider("envmod", 10, 0, 127, 1);   lfomod = hslider("lfomod", 11, 0, 127, 1);
kbd = hslider("kbd", 41, 0, 127, 1);         attack = hslider("attack", 23, 0, 127, 1);   decay = hslider("decay", 81, 0, 127, 1);     sustain = hslider("sustain", 0, 0, 127, 1);
release = hslider("release", 18, 0, 127, 1); level = hslider("level", 127, 0, 127, 1);    lforate = hslider("lforate", 60, 0, 127, 1); hpfmode = hslider("hpf", 3, 0, 127, 1);
saw = hslider("saw", 1, 0, 127, 1);          pulse = hslider("pulse", 0, 0, 127, 1);      sub = hslider("sub", 0, 0, 127, 1);          pwmdepth = hslider("pwm", 0, 0, 127, 1);

// FM-106's envelope times (fm106_tables.h, the D7811G at 236.2 Hz): the attack's ramp, the decay's and release's
// 60 dB fall (knob 0..65; past that the last)
ATK = waveform{0.004, 0.008, 0.017, 0.025, 0.034, 0.047, 0.055, 0.064, 0.068, 0.08, 0.089, 0.093, 0.102, 0.114, 0.123, 0.131, 0.135, 0.144, 0.157, 0.165, 0.169, 0.182, 0.191, 0.199, 0.207, 0.212, 0.224, 0.233, 0.237, 0.25, 0.258, 0.267, 0.271, 0.284, 0.288, 0.301, 0.305, 0.318, 0.322, 0.334, 0.339, 0.347, 0.36, 0.364, 0.377, 0.385, 0.394, 0.402, 0.406, 0.419, 0.423, 0.432, 0.44, 0.449, 0.457, 0.466, 0.478, 0.483, 0.495, 0.5, 0.508, 0.521, 0.529, 0.538, 0.542, 0.559, 0.572, 0.584, 0.601, 0.61, 0.627, 0.643, 0.665, 0.677, 0.694, 0.715, 0.741, 0.766, 0.783, 0.809, 0.838, 0.868, 0.893, 0.927, 0.965, 1.008, 1.054, 1.084, 1.105, 1.139, 1.16, 1.198, 1.219, 1.262, 1.287, 1.338, 1.363, 1.418, 1.448, 1.511, 1.545, 1.613, 1.655, 1.736, 1.782, 1.875, 1.93, 2.041, 2.104, 2.104, 2.168, 2.168, 2.24, 2.24, 2.316, 2.316, 2.392, 2.392, 2.481, 2.481, 2.57, 2.57, 2.671, 2.777, 2.891, 3.018, 3.154, 3.306};
REL = waveform{0.011, 0.017, 0.025, 0.035, 0.051, 0.062, 0.069, 0.078, 0.089, 0.102, 0.118, 0.141, 0.172, 0.219, 0.297, 0.453, 0.468, 0.484, 0.502, 0.52, 0.54, 0.561, 0.584, 0.609, 0.636, 0.666, 0.698, 0.734, 0.773, 0.817, 0.866, 0.921, 0.984, 1.055, 1.137, 1.233, 1.347, 1.483, 1.649, 1.857, 2.124, 2.481, 2.98, 3.729, 3.818, 3.913, 4.012, 4.116, 4.225, 4.341, 4.463, 4.592, 4.729, 4.874, 5.029, 5.193, 5.369, 5.557, 5.758, 5.975, 6.208, 6.46, 6.734, 7.031, 7.357, 7.713};
atkS = ATK, int(attack) : rdtable;
decS = REL, min(65, int(decay)) : rdtable;
relS = REL, min(65, int(release)) : rdtable;

env = adsr(atkS, decS, sustain / 127, relS, g);
lfo = os.lf_triangle(0.1 * pow(300, lforate / 127));
fq = glided(0);

pw = 0.5 + 0.45 * pwmdepth / 127 * lfo;
dco = os.sawN(3, fq) * (saw > 0) + os.pulsetrainN(3, fq, pw) * 2 * (pulse > 0) * 0.8 + os.squareN(3, fq * 0.5) * (sub > 0) * 0.7;

// the cutoff: the voice card's curve (about 6 Hz x 2^(knob / 9.1), measured on FM-106), the envelope up to 8 octaves,
// key tracking (127: an octave per octave), the LFO up to 2 octaves
fc = 6 * pow(2, cutoff / 9.1) * pow(2, envmod / 127 * 8 * env + kbd / 127 * semisFromC4(fq) / 12 + lfomod / 127 * 2 * lfo);
q = reso / 127;
// the Juno-106's high-pass: 0 a low boost, 1 flat, 2 and 3 cutting below about 240 Hz and 700 Hz
hp(x) = select2(hpfmode > 1.5, select2(hpfmode > 0.5, x : fi.lowshelf(1, 4, 90), x), x : fi.highpass(1, select2(hpfmode > 2.5, 240, 700)));

process = dco : hp : drv(0.15) : ladder(fc, q) : *(env * level / 127 * chokeGain * 0.5) <: _, _;
