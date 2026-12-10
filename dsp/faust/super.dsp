// SPDX-License-Identifier: GPL-3.0-only
// BeatBoxed's supersaw voice (the hoover, and any patch with unison): two stacks of seven antialiased saws, detuned
// by Adam Szabo's measured JP-8000 offsets and curve and spread across the stereo field, a sub, a soft drive into
// a ladder per side, the filter, amp and mod envelopes, the mod slot (the hoover's pitch swoop). One note per
// instance (bbsynth.lib, dsp/wasm/synth.c).
declare name "bbsuper";
import("bbsynth.lib");

semi1 = hslider("osc1_semi", 0, -24, 24, 0.0001);     semi2 = hslider("osc2_semi", 0, -24, 24, 0.0001);
fine1 = hslider("osc1_fine", 0, -100, 100, 0.0001);   fine2 = hslider("osc2_fine", 0, -100, 100, 0.0001);
lvl1 = hslider("osc1_level", 1, 0, 1, 0.0001);        lvl2 = hslider("osc2_level", 0, 0, 1, 0.0001);
detune = hslider("detune", 0.3, 0, 1, 0.0001);        umix = hslider("unison_mix", 0.5, 0, 1, 0.0001);   spread = hslider("spread", 0.7, 0, 1, 0.0001);
sublvl = hslider("sub_level", 0, 0, 1, 0.0001);
drive = hslider("drive", 0.2, 0, 1, 0.0001);
cutoff = hslider("cutoff", 2000, 16, 20000, 0.0001);
res = hslider("resonance", 0.3, 0, 1, 0.0001);   basscomp = hslider("bass_comp", 0, 0, 1, 0.0001);
keytrack = hslider("key_track", 0.5, 0, 1, 0.0001);
fenvamt = hslider("fenv_amount", 2, -8, 8, 0.0001);   fenvvel = hslider("fenv_velocity", 0.3, 0, 1, 0.0001);
f_att = hslider("fenv_attack", 0.002, 0.0005, 10, 0.0001); f_dec = hslider("fenv_decay", 0.4, 0.001, 20, 0.0001); f_sus = hslider("fenv_sustain", 0.3, 0, 1, 0.0001); f_rel = hslider("fenv_release", 0.3, 0.001, 20, 0.0001);
a_att = hslider("aenv_attack", 0.002, 0.0005, 10, 0.0001); a_dec = hslider("aenv_decay", 0.5, 0.001, 20, 0.0001); a_sus = hslider("aenv_sustain", 0.8, 0, 1, 0.0001); a_rel = hslider("aenv_release", 0.2, 0.001, 20, 0.0001);
ma_ = hslider("menv_attack", 0.001, 0.0005, 10, 0.0001); m_dec = hslider("menv_decay", 0.3, 0.001, 20, 0.0001); m_sus = hslider("menv_sustain", 0, 0, 1, 0.0001); m_rel = hslider("menv_release", 0.3, 0.001, 20, 0.0001);
ampvel = hslider("amp_velocity", 0.5, 0, 1, 0.0001);
glide = hslider("glide", 0, 0, 5, 0.0001);
volume = hslider("volume", 0.43, 0, 1, 0.0001);
m1src = hslider("mod1_src", 0, 0, 11, 0.0001);        m1dst = hslider("mod1_dst", 0, 0, 21, 0.0001);  m1amt = hslider("mod1_amount", 0, -1, 1, 0.0001);

fenv = adsr(f_att, f_dec, f_sus, f_rel, g);
aenv = adsr(a_att, a_dec, a_sus, a_rel, g);
menv = adsr(ma_, m_dec, m_sus, m_rel, g);
src = ba.selectn(7, int(m1src), 0, 0, 0, fenv, aenv, menv, vel);
mod = m1amt * src;
dst(k) = int(m1dst) == k;

fq = glided(glide);
semis = mod * 24 * dst(1);
f1 = fq * pow(2, (semi1 + fine1 / 100 + semis) / 12);
f2 = fq * pow(2, (semi2 + fine2 / 100 + semis) / 12);

// Szabo: the seven saws' frequency offsets at full detune, the detune knob's curve, the centre and side levels
off = (-0.11002313, -0.06288439, -0.01952356, 0, 0.01991221, 0.06216538, 0.10745242);
amt = detune * (0.1 + 0.9 * detune * detune);
cg = -0.55366 * umix + 0.99785;
sg = -0.73764 * umix * umix + 1.2841 * umix + 0.044372;
// one saw of a stack, to the left and right by its offset (equal power)
saw7(f, k) = os.sawN(2, f * (1 + ba.take(k + 1, off) * amt)) * select2(k == 3, sg, cg) <: *(cos(a)), *(sin(a))
with { a = (1 + spread * ba.take(k + 1, off) / 0.11) * ma.PI / 4; };
stack(f, lvl) = par(k, 7, saw7(f, k)) :> par(i, 2, *(lvl * 0.45));

sub = os.squareN(3, f1 * 0.5) * sublvl * 0.7;
oscs = (stack(f1, lvl1), stack(f2, lvl2)) :> (_, _) : (+(sub), +(sub));

fc = cutoff * pow(2, fenvamt * fenv * (1 - fenvvel * (1 - vel)) + keytrack * semisFromC4(fq) / 12 + mod * 8 * dst(13));
amp = aenv * (1 - ampvel * (1 - vel)) * max(0, 1 + mod * dst(21)) * chokeGain * volume;

process = oscs : par(i, 2, drv(drive) : ladderComp(fc, res, basscomp) : *(amp));
