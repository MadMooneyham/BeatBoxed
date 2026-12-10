// SPDX-License-Identifier: GPL-3.0-only
// BeatBoxed's analogue-style voice (the lead, bass, reese and pluck): two antialiased morphing oscillators and a sub,
// a soft drive into a virtual-analog ladder, three envelopes (filter, amp, mod), two LFOs (vibrato with a delay and
// fade-in, the second on the cutoff), one modulation slot. One note per instance (bbsynth.lib, dsp/wasm/synth.c).
declare name "bbvoice";
import("bbsynth.lib");

shape1 = hslider("osc1_shape", 0, 0, 1, 0.0001);      shape2 = hslider("osc2_shape", 0, 0, 1, 0.0001);
pw1 = hslider("osc1_pw", 0.5, 0.02, 0.98, 0.0001);    pw2 = hslider("osc2_pw", 0.5, 0.02, 0.98, 0.0001);
semi1 = hslider("osc1_semi", 0, -24, 24, 0.0001);     semi2 = hslider("osc2_semi", 0, -24, 24, 0.0001);
fine1 = hslider("osc1_fine", 0, -100, 100, 0.0001);   fine2 = hslider("osc2_fine", 0, -100, 100, 0.0001);
lvl1 = hslider("osc1_level", 1, 0, 1, 0.0001);        lvl2 = hslider("osc2_level", 0, 0, 1, 0.0001);
sublvl = hslider("sub_level", 0, 0, 1, 0.0001);
noiselvl = hslider("noise_level", 0, 0, 1, 0.0001);
drive = hslider("drive", 0.2, 0, 1, 0.0001);
cutoff = hslider("cutoff", 2000, 16, 20000, 0.0001);
res = hslider("resonance", 0.3, 0, 1, 0.0001);   basscomp = hslider("bass_comp", 0, 0, 1, 0.0001);
keytrack = hslider("key_track", 0.5, 0, 1, 0.0001);
fenvamt = hslider("fenv_amount", 2, -8, 8, 0.0001);   fenvvel = hslider("fenv_velocity", 0.3, 0, 1, 0.0001);
f_att = hslider("fenv_attack", 0.002, 0.0005, 10, 0.0001); f_dec = hslider("fenv_decay", 0.4, 0.001, 20, 0.0001); f_sus = hslider("fenv_sustain", 0.3, 0, 1, 0.0001); f_rel = hslider("fenv_release", 0.3, 0.001, 20, 0.0001);
a_att = hslider("aenv_attack", 0.002, 0.0005, 10, 0.0001); a_dec = hslider("aenv_decay", 0.5, 0.001, 20, 0.0001); a_sus = hslider("aenv_sustain", 0.8, 0, 1, 0.0001); a_rel = hslider("aenv_release", 0.2, 0.001, 20, 0.0001);
ma_ = hslider("menv_attack", 0.001, 0.0005, 10, 0.0001); m_dec = hslider("menv_decay", 0.3, 0.001, 20, 0.0001); m_sus = hslider("menv_sustain", 0, 0, 1, 0.0001); m_rel = hslider("menv_release", 0.3, 0.001, 20, 0.0001);
ampvel = hslider("amp_velocity", 0.5, 0, 1, 0.0001);
l1rate = hslider("lfo1_rate", 5.5, 0.01, 50, 0.0001); l1delay = hslider("lfo1_delay", 0, 0, 5, 0.0001); l1fade = hslider("lfo1_fade", 0, 0, 5, 0.0001);
l2rate = hslider("lfo2_rate", 0.5, 0.01, 50, 0.0001); l2shape = hslider("lfo2_shape", 0, 0, 7, 0.0001);
vibrato = hslider("vibrato", 0, 0, 2, 0.0001);        l2cut = hslider("lfo2_cutoff", 0, -4, 4, 0.0001);
pwm = hslider("lfo1_pwm", 0, 0, 1, 0.0001);
menvp2 = hslider("menv_pitch2", 0, -48, 48, 0.0001);
glide = hslider("glide", 0, 0, 5, 0.0001);
hpf = hslider("hpf", 0, 0, 2000, 0.0001);
volume = hslider("volume", 0.43, 0, 1, 0.0001);
m1src = hslider("mod1_src", 0, 0, 11, 0.0001);        m1dst = hslider("mod1_dst", 0, 0, 21, 0.0001);  m1amt = hslider("mod1_amount", 0, -1, 1, 0.0001);

fenv = adsr(f_att, f_dec, f_sus, f_rel, g);
aenv = adsr(a_att, a_dec, a_sus, a_rel, g);
menv = adsr(ma_, m_dec, m_sus, m_rel, g);
lfo1 = os.lf_triangle(l1rate);
lfo2 = select2(l2shape > 0.5, os.lf_triangle(l2rate), os.osc(l2rate));
vibEnv = max(0, min(1, (since - l1delay) / max(0.001, l1fade)));

// the modulation slot: Monohull's sources and destinations, by their place in its enums (mh_synth.h)
src = ba.selectn(7, int(m1src), 0, lfo1, lfo2, fenv, aenv, menv, vel);
mod = m1amt * src;
dst(k) = int(m1dst) == k;

fq = glided(glide);
semis = vibrato * lfo1 * vibEnv + mod * 24 * dst(1);
f1 = fq * pow(2, (semi1 + fine1 / 100 + semis + mod * 24 * dst(2)) / 12);
f2 = fq * pow(2, (semi2 + fine2 / 100 + semis + mod * 24 * dst(3) + menvp2 * menv) / 12);
pwa = max(0.05, min(0.95, pw1 + pwm * lfo1 * 0.45 + mod * 0.5 * dst(4)));
pwb = max(0.05, min(0.95, pw2 + pwm * lfo1 * 0.45 + mod * 0.5 * dst(5)));

oscs = morph(shape1, pwa, f1) * lvl1 + morph(shape2, pwb, f2) * lvl2 + os.squareN(3, f1 * 0.5) * sublvl + no.noise * noiselvl;

fc = cutoff * pow(2, fenvamt * fenv * (1 - fenvvel * (1 - vel)) + keytrack * semisFromC4(fq) / 12 + l2cut * lfo2 + mod * 8 * dst(13));
amp = aenv * (1 - ampvel * (1 - vel)) * max(0, 1 + mod * dst(21)) * chokeGain * volume;

voice = oscs : drv(drive) : ladderComp(fc, max(0, min(1, res + mod * dst(14))), basscomp) : fi.highpass(1, max(10, hpf)) : *(amp);
process = voice <: _, _;
