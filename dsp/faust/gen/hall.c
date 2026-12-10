/* ------------------------------------------------------------
name: "bbhall"
Code generated with Faust 2.81.10 (https://faust.grame.fr)
Compilation options: -lang c -ct 1 -cn bb_hall -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1
------------------------------------------------------------ */

#ifndef  __bb_hall_H__
#define  __bb_hall_H__

#ifndef FAUSTFLOAT
#define FAUSTFLOAT float
#endif 


#ifdef __cplusplus
extern "C" {
#endif

#if defined(_WIN32)
#define RESTRICT __restrict
#else
#define RESTRICT __restrict__
#endif

#include <math.h>
#include <stdint.h>
#include <stdlib.h>

static float bb_hall_faustpower2_f(float value) {
	return value * value;
}

#ifndef FAUSTCLASS 
#define FAUSTCLASS bb_hall
#endif

#ifdef __APPLE__ 
#define exp10f __exp10f
#define exp10 __exp10
#endif
static inline int max_i(int a, int b) { return (a > b) ? a : b; }
static inline int min_i(int a, int b) { return (a < b) ? a : b; }

typedef struct {
	FAUSTFLOAT fHslider0;
	int fSampleRate;
	float fConst0;
	float fConst1;
	float fConst2;
	float fConst3;
	float fConst4;
	float fConst5;
	float fConst6;
	float fConst7;
	float fRec11[2];
	float fConst8;
	float fRec10[2];
	int IOTA0;
	float fVec0[65536];
	float fConst9;
	int iConst10;
	float fVec1[4096];
	int iConst11;
	float fVec2[8192];
	int iConst12;
	float fRec8[2];
	float fConst13;
	float fConst14;
	float fConst15;
	float fRec15[2];
	float fConst16;
	float fRec14[2];
	float fVec3[32768];
	float fConst17;
	int iConst18;
	float fVec4[4096];
	int iConst19;
	float fRec12[2];
	float fConst20;
	float fConst21;
	float fConst22;
	float fRec19[2];
	float fConst23;
	float fRec18[2];
	float fVec5[32768];
	float fConst24;
	int iConst25;
	float fVec6[8192];
	int iConst26;
	float fRec16[2];
	float fConst27;
	float fConst28;
	float fConst29;
	float fRec23[2];
	float fConst30;
	float fRec22[2];
	float fVec7[32768];
	float fConst31;
	int iConst32;
	float fVec8[4096];
	int iConst33;
	float fRec20[2];
	float fConst34;
	float fConst35;
	float fConst36;
	float fRec27[2];
	float fConst37;
	float fRec26[2];
	float fVec9[65536];
	float fConst38;
	int iConst39;
	float fVec10[4096];
	float fVec11[8192];
	int iConst40;
	float fRec24[2];
	float fConst41;
	float fConst42;
	float fConst43;
	float fRec31[2];
	float fConst44;
	float fRec30[2];
	float fVec12[65536];
	float fConst45;
	int iConst46;
	float fVec13[8192];
	int iConst47;
	float fRec28[2];
	float fConst48;
	float fConst49;
	float fConst50;
	float fRec35[2];
	float fConst51;
	float fRec34[2];
	float fVec14[65536];
	float fConst52;
	int iConst53;
	float fVec15[8192];
	int iConst54;
	float fRec32[2];
	float fConst55;
	float fConst56;
	float fConst57;
	float fRec39[2];
	float fConst58;
	float fRec38[2];
	float fVec16[65536];
	float fConst59;
	int iConst60;
	float fVec17[4096];
	int iConst61;
	float fRec36[2];
	float fRec0[3];
	float fRec1[3];
	float fRec2[3];
	float fRec3[3];
	float fRec4[3];
	float fRec5[3];
	float fRec6[3];
	float fRec7[3];
} bb_hall;

bb_hall* newbb_hall() { 
	bb_hall* dsp = (bb_hall*)calloc(1, sizeof(bb_hall));
	return dsp;
}

void deletebb_hall(bb_hall* dsp) { 
	free(dsp);
}

void metadatabb_hall(MetaGlue* m) { 
	m->declare(m->metaInterface, "basics.lib/name", "Faust Basic Element Library");
	m->declare(m->metaInterface, "basics.lib/version", "1.22.0");
	m->declare(m->metaInterface, "compile_options", "-lang c -ct 1 -cn bb_hall -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1");
	m->declare(m->metaInterface, "delays.lib/name", "Faust Delay Library");
	m->declare(m->metaInterface, "delays.lib/version", "1.2.0");
	m->declare(m->metaInterface, "filename", "hall.dsp");
	m->declare(m->metaInterface, "filters.lib/allpass_comb:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/allpass_comb:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/allpass_comb:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/lowpass0_highpass1", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/lowpass0_highpass1:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/lowpass:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/lowpass:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/lowpass:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/name", "Faust Filters Library");
	m->declare(m->metaInterface, "filters.lib/tf1:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/tf1:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/tf1:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/tf1s:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/tf1s:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/tf1s:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/version", "1.7.1");
	m->declare(m->metaInterface, "maths.lib/author", "GRAME");
	m->declare(m->metaInterface, "maths.lib/copyright", "GRAME");
	m->declare(m->metaInterface, "maths.lib/license", "LGPL with exception");
	m->declare(m->metaInterface, "maths.lib/name", "Faust Math Library");
	m->declare(m->metaInterface, "maths.lib/version", "2.9.0");
	m->declare(m->metaInterface, "name", "bbhall");
	m->declare(m->metaInterface, "platform.lib/name", "Generic Platform Library");
	m->declare(m->metaInterface, "platform.lib/version", "1.3.0");
	m->declare(m->metaInterface, "reverbs.lib/name", "Faust Reverb Library");
	m->declare(m->metaInterface, "reverbs.lib/version", "1.4.0");
	m->declare(m->metaInterface, "routes.lib/hadamard:author", "Remy Muller, revised by Romain Michon");
	m->declare(m->metaInterface, "routes.lib/name", "Faust Signal Routing Library");
	m->declare(m->metaInterface, "routes.lib/version", "1.2.0");
	m->declare(m->metaInterface, "signals.lib/name", "Faust Signal Routing Library");
	m->declare(m->metaInterface, "signals.lib/version", "1.6.0");
}

int getSampleRatebb_hall(bb_hall* RESTRICT dsp) {
	return dsp->fSampleRate;
}

int getNumInputsbb_hall(bb_hall* RESTRICT dsp) {
	return 2;
}
int getNumOutputsbb_hall(bb_hall* RESTRICT dsp) {
	return 2;
}

void classInitbb_hall(int sample_rate) {
}

void instanceResetUserInterfacebb_hall(bb_hall* dsp) {
	dsp->fHslider0 = (FAUSTFLOAT)(7e+01f);
}

void instanceClearbb_hall(bb_hall* dsp) {
	/* C99 loop */
	{
		int l0;
		for (l0 = 0; l0 < 2; l0 = l0 + 1) {
			dsp->fRec11[l0] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l1;
		for (l1 = 0; l1 < 2; l1 = l1 + 1) {
			dsp->fRec10[l1] = 0.0f;
		}
	}
	dsp->IOTA0 = 0;
	/* C99 loop */
	{
		int l2;
		for (l2 = 0; l2 < 65536; l2 = l2 + 1) {
			dsp->fVec0[l2] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l3;
		for (l3 = 0; l3 < 4096; l3 = l3 + 1) {
			dsp->fVec1[l3] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l4;
		for (l4 = 0; l4 < 8192; l4 = l4 + 1) {
			dsp->fVec2[l4] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l5;
		for (l5 = 0; l5 < 2; l5 = l5 + 1) {
			dsp->fRec8[l5] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l6;
		for (l6 = 0; l6 < 2; l6 = l6 + 1) {
			dsp->fRec15[l6] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l7;
		for (l7 = 0; l7 < 2; l7 = l7 + 1) {
			dsp->fRec14[l7] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l8;
		for (l8 = 0; l8 < 32768; l8 = l8 + 1) {
			dsp->fVec3[l8] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l9;
		for (l9 = 0; l9 < 4096; l9 = l9 + 1) {
			dsp->fVec4[l9] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l10;
		for (l10 = 0; l10 < 2; l10 = l10 + 1) {
			dsp->fRec12[l10] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l11;
		for (l11 = 0; l11 < 2; l11 = l11 + 1) {
			dsp->fRec19[l11] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l12;
		for (l12 = 0; l12 < 2; l12 = l12 + 1) {
			dsp->fRec18[l12] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l13;
		for (l13 = 0; l13 < 32768; l13 = l13 + 1) {
			dsp->fVec5[l13] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l14;
		for (l14 = 0; l14 < 8192; l14 = l14 + 1) {
			dsp->fVec6[l14] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l15;
		for (l15 = 0; l15 < 2; l15 = l15 + 1) {
			dsp->fRec16[l15] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l16;
		for (l16 = 0; l16 < 2; l16 = l16 + 1) {
			dsp->fRec23[l16] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l17;
		for (l17 = 0; l17 < 2; l17 = l17 + 1) {
			dsp->fRec22[l17] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l18;
		for (l18 = 0; l18 < 32768; l18 = l18 + 1) {
			dsp->fVec7[l18] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l19;
		for (l19 = 0; l19 < 4096; l19 = l19 + 1) {
			dsp->fVec8[l19] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l20;
		for (l20 = 0; l20 < 2; l20 = l20 + 1) {
			dsp->fRec20[l20] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l21;
		for (l21 = 0; l21 < 2; l21 = l21 + 1) {
			dsp->fRec27[l21] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l22;
		for (l22 = 0; l22 < 2; l22 = l22 + 1) {
			dsp->fRec26[l22] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l23;
		for (l23 = 0; l23 < 65536; l23 = l23 + 1) {
			dsp->fVec9[l23] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l24;
		for (l24 = 0; l24 < 4096; l24 = l24 + 1) {
			dsp->fVec10[l24] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l25;
		for (l25 = 0; l25 < 8192; l25 = l25 + 1) {
			dsp->fVec11[l25] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l26;
		for (l26 = 0; l26 < 2; l26 = l26 + 1) {
			dsp->fRec24[l26] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l27;
		for (l27 = 0; l27 < 2; l27 = l27 + 1) {
			dsp->fRec31[l27] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l28;
		for (l28 = 0; l28 < 2; l28 = l28 + 1) {
			dsp->fRec30[l28] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l29;
		for (l29 = 0; l29 < 65536; l29 = l29 + 1) {
			dsp->fVec12[l29] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l30;
		for (l30 = 0; l30 < 8192; l30 = l30 + 1) {
			dsp->fVec13[l30] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l31;
		for (l31 = 0; l31 < 2; l31 = l31 + 1) {
			dsp->fRec28[l31] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l32;
		for (l32 = 0; l32 < 2; l32 = l32 + 1) {
			dsp->fRec35[l32] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l33;
		for (l33 = 0; l33 < 2; l33 = l33 + 1) {
			dsp->fRec34[l33] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l34;
		for (l34 = 0; l34 < 65536; l34 = l34 + 1) {
			dsp->fVec14[l34] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l35;
		for (l35 = 0; l35 < 8192; l35 = l35 + 1) {
			dsp->fVec15[l35] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l36;
		for (l36 = 0; l36 < 2; l36 = l36 + 1) {
			dsp->fRec32[l36] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l37;
		for (l37 = 0; l37 < 2; l37 = l37 + 1) {
			dsp->fRec39[l37] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l38;
		for (l38 = 0; l38 < 2; l38 = l38 + 1) {
			dsp->fRec38[l38] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l39;
		for (l39 = 0; l39 < 65536; l39 = l39 + 1) {
			dsp->fVec16[l39] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l40;
		for (l40 = 0; l40 < 4096; l40 = l40 + 1) {
			dsp->fVec17[l40] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l41;
		for (l41 = 0; l41 < 2; l41 = l41 + 1) {
			dsp->fRec36[l41] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l42;
		for (l42 = 0; l42 < 3; l42 = l42 + 1) {
			dsp->fRec0[l42] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l43;
		for (l43 = 0; l43 < 3; l43 = l43 + 1) {
			dsp->fRec1[l43] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l44;
		for (l44 = 0; l44 < 3; l44 = l44 + 1) {
			dsp->fRec2[l44] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l45;
		for (l45 = 0; l45 < 3; l45 = l45 + 1) {
			dsp->fRec3[l45] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l46;
		for (l46 = 0; l46 < 3; l46 = l46 + 1) {
			dsp->fRec4[l46] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l47;
		for (l47 = 0; l47 < 3; l47 = l47 + 1) {
			dsp->fRec5[l47] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l48;
		for (l48 = 0; l48 < 3; l48 = l48 + 1) {
			dsp->fRec6[l48] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l49;
		for (l49 = 0; l49 < 3; l49 = l49 + 1) {
			dsp->fRec7[l49] = 0.0f;
		}
	}
}

void instanceConstantsbb_hall(bb_hall* dsp, int sample_rate) {
	dsp->fSampleRate = sample_rate;
	dsp->fConst0 = fminf(1.92e+05f, fmaxf(1.0f, (float)(dsp->fSampleRate)));
	dsp->fConst1 = floorf(0.174713f * dsp->fConst0 + 0.5f);
	dsp->fConst2 = dsp->fConst1 / dsp->fConst0;
	dsp->fConst3 = 7.6752834f * dsp->fConst2;
	dsp->fConst4 = cosf(34557.52f / dsp->fConst0);
	dsp->fConst5 = 1.0f / tanf(628.31854f / dsp->fConst0);
	dsp->fConst6 = 1.0f - dsp->fConst5;
	dsp->fConst7 = 1.0f / (dsp->fConst5 + 1.0f);
	dsp->fConst8 = 6.6741595f * dsp->fConst2;
	dsp->fConst9 = floorf(0.022904f * dsp->fConst0 + 0.5f);
	dsp->iConst10 = (int)(fminf(32768.0f, fmaxf(0.0f, dsp->fConst1 - dsp->fConst9)));
	dsp->iConst11 = (int)(fminf(8192.0f, fmaxf(0.0f, 0.02f * dsp->fConst0)));
	dsp->iConst12 = (int)(fminf(8192.0f, fmaxf(0.0f, dsp->fConst9 + -1.0f)));
	dsp->fConst13 = floorf(0.153129f * dsp->fConst0 + 0.5f);
	dsp->fConst14 = dsp->fConst13 / dsp->fConst0;
	dsp->fConst15 = 7.6752834f * dsp->fConst14;
	dsp->fConst16 = 6.6741595f * dsp->fConst14;
	dsp->fConst17 = floorf(0.020346f * dsp->fConst0 + 0.5f);
	dsp->iConst18 = (int)(fminf(32768.0f, fmaxf(0.0f, dsp->fConst13 - dsp->fConst17)));
	dsp->iConst19 = (int)(fminf(4096.0f, fmaxf(0.0f, dsp->fConst17 + -1.0f)));
	dsp->fConst20 = floorf(0.127837f * dsp->fConst0 + 0.5f);
	dsp->fConst21 = dsp->fConst20 / dsp->fConst0;
	dsp->fConst22 = 7.6752834f * dsp->fConst21;
	dsp->fConst23 = 6.6741595f * dsp->fConst21;
	dsp->fConst24 = floorf(0.031604f * dsp->fConst0 + 0.5f);
	dsp->iConst25 = (int)(fminf(32768.0f, fmaxf(0.0f, dsp->fConst20 - dsp->fConst24)));
	dsp->iConst26 = (int)(fminf(8192.0f, fmaxf(0.0f, dsp->fConst24 + -1.0f)));
	dsp->fConst27 = floorf(0.125f * dsp->fConst0 + 0.5f);
	dsp->fConst28 = dsp->fConst27 / dsp->fConst0;
	dsp->fConst29 = 7.6752834f * dsp->fConst28;
	dsp->fConst30 = 6.6741595f * dsp->fConst28;
	dsp->fConst31 = floorf(0.013458f * dsp->fConst0 + 0.5f);
	dsp->iConst32 = (int)(fminf(32768.0f, fmaxf(0.0f, dsp->fConst27 - dsp->fConst31)));
	dsp->iConst33 = (int)(fminf(4096.0f, fmaxf(0.0f, dsp->fConst31 + -1.0f)));
	dsp->fConst34 = floorf(0.210389f * dsp->fConst0 + 0.5f);
	dsp->fConst35 = dsp->fConst34 / dsp->fConst0;
	dsp->fConst36 = 7.6752834f * dsp->fConst35;
	dsp->fConst37 = 6.6741595f * dsp->fConst35;
	dsp->fConst38 = floorf(0.024421f * dsp->fConst0 + 0.5f);
	dsp->iConst39 = (int)(fminf(65536.0f, fmaxf(0.0f, dsp->fConst34 - dsp->fConst38)));
	dsp->iConst40 = (int)(fminf(8192.0f, fmaxf(0.0f, dsp->fConst38 + -1.0f)));
	dsp->fConst41 = floorf(0.192303f * dsp->fConst0 + 0.5f);
	dsp->fConst42 = dsp->fConst41 / dsp->fConst0;
	dsp->fConst43 = 7.6752834f * dsp->fConst42;
	dsp->fConst44 = 6.6741595f * dsp->fConst42;
	dsp->fConst45 = floorf(0.029291f * dsp->fConst0 + 0.5f);
	dsp->iConst46 = (int)(fminf(32768.0f, fmaxf(0.0f, dsp->fConst41 - dsp->fConst45)));
	dsp->iConst47 = (int)(fminf(8192.0f, fmaxf(0.0f, dsp->fConst45 + -1.0f)));
	dsp->fConst48 = floorf(0.256891f * dsp->fConst0 + 0.5f);
	dsp->fConst49 = dsp->fConst48 / dsp->fConst0;
	dsp->fConst50 = 7.6752834f * dsp->fConst49;
	dsp->fConst51 = 6.6741595f * dsp->fConst49;
	dsp->fConst52 = floorf(0.027333f * dsp->fConst0 + 0.5f);
	dsp->iConst53 = (int)(fminf(65536.0f, fmaxf(0.0f, dsp->fConst48 - dsp->fConst52)));
	dsp->iConst54 = (int)(fminf(8192.0f, fmaxf(0.0f, dsp->fConst52 + -1.0f)));
	dsp->fConst55 = floorf(0.219991f * dsp->fConst0 + 0.5f);
	dsp->fConst56 = dsp->fConst55 / dsp->fConst0;
	dsp->fConst57 = 7.6752834f * dsp->fConst56;
	dsp->fConst58 = 6.6741595f * dsp->fConst56;
	dsp->fConst59 = floorf(0.019123f * dsp->fConst0 + 0.5f);
	dsp->iConst60 = (int)(fminf(65536.0f, fmaxf(0.0f, dsp->fConst55 - dsp->fConst59)));
	dsp->iConst61 = (int)(fminf(4096.0f, fmaxf(0.0f, dsp->fConst59 + -1.0f)));
}
	
void instanceInitbb_hall(bb_hall* dsp, int sample_rate) {
	instanceConstantsbb_hall(dsp, sample_rate);
	instanceResetUserInterfacebb_hall(dsp);
	instanceClearbb_hall(dsp);
}

void initbb_hall(bb_hall* dsp, int sample_rate) {
	classInitbb_hall(sample_rate);
	instanceInitbb_hall(dsp, sample_rate);
}

void buildUserInterfacebb_hall(bb_hall* dsp, UIGlue* ui_interface) {
	ui_interface->openVerticalBox(ui_interface->uiInterface, "bbhall");
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider0, "idx", "0");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "decay", &dsp->fHslider0, (FAUSTFLOAT)7e+01f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->closeBox(ui_interface->uiInterface);
}

void computebb_hall(bb_hall* dsp, int count, FAUSTFLOAT** RESTRICT inputs, FAUSTFLOAT** RESTRICT outputs) {
	FAUSTFLOAT* input0 = inputs[0];
	FAUSTFLOAT* input1 = inputs[1];
	FAUSTFLOAT* output0 = outputs[0];
	FAUSTFLOAT* output1 = outputs[1];
	float fSlow0 = powf(15.555555f, 0.007874016f * (float)(dsp->fHslider0));
	float fSlow1 = expf(-(dsp->fConst3 / fSlow0));
	float fSlow2 = bb_hall_faustpower2_f(fSlow1);
	float fSlow3 = 1.0f - fSlow2;
	float fSlow4 = 1.0f - dsp->fConst4 * fSlow2;
	float fSlow5 = sqrtf(fmaxf(0.0f, bb_hall_faustpower2_f(fSlow4) / bb_hall_faustpower2_f(fSlow3) + -1.0f));
	float fSlow6 = fSlow4 / fSlow3;
	float fSlow7 = fSlow6 - fSlow5;
	float fSlow8 = expf(-(dsp->fConst8 / fSlow0)) / fSlow1 + -1.0f;
	float fSlow9 = fSlow1 * (fSlow5 + (1.0f - fSlow6));
	float fSlow10 = expf(-(dsp->fConst15 / fSlow0));
	float fSlow11 = bb_hall_faustpower2_f(fSlow10);
	float fSlow12 = 1.0f - fSlow11;
	float fSlow13 = 1.0f - dsp->fConst4 * fSlow11;
	float fSlow14 = sqrtf(fmaxf(0.0f, bb_hall_faustpower2_f(fSlow13) / bb_hall_faustpower2_f(fSlow12) + -1.0f));
	float fSlow15 = fSlow13 / fSlow12;
	float fSlow16 = fSlow15 - fSlow14;
	float fSlow17 = expf(-(dsp->fConst16 / fSlow0)) / fSlow10 + -1.0f;
	float fSlow18 = fSlow10 * (fSlow14 + (1.0f - fSlow15));
	float fSlow19 = expf(-(dsp->fConst22 / fSlow0));
	float fSlow20 = bb_hall_faustpower2_f(fSlow19);
	float fSlow21 = 1.0f - fSlow20;
	float fSlow22 = 1.0f - dsp->fConst4 * fSlow20;
	float fSlow23 = sqrtf(fmaxf(0.0f, bb_hall_faustpower2_f(fSlow22) / bb_hall_faustpower2_f(fSlow21) + -1.0f));
	float fSlow24 = fSlow22 / fSlow21;
	float fSlow25 = fSlow24 - fSlow23;
	float fSlow26 = expf(-(dsp->fConst23 / fSlow0)) / fSlow19 + -1.0f;
	float fSlow27 = fSlow19 * (fSlow23 + (1.0f - fSlow24));
	float fSlow28 = expf(-(dsp->fConst29 / fSlow0));
	float fSlow29 = bb_hall_faustpower2_f(fSlow28);
	float fSlow30 = 1.0f - fSlow29;
	float fSlow31 = 1.0f - dsp->fConst4 * fSlow29;
	float fSlow32 = sqrtf(fmaxf(0.0f, bb_hall_faustpower2_f(fSlow31) / bb_hall_faustpower2_f(fSlow30) + -1.0f));
	float fSlow33 = fSlow31 / fSlow30;
	float fSlow34 = fSlow33 - fSlow32;
	float fSlow35 = expf(-(dsp->fConst30 / fSlow0)) / fSlow28 + -1.0f;
	float fSlow36 = fSlow28 * (fSlow32 + (1.0f - fSlow33));
	float fSlow37 = expf(-(dsp->fConst36 / fSlow0));
	float fSlow38 = bb_hall_faustpower2_f(fSlow37);
	float fSlow39 = 1.0f - fSlow38;
	float fSlow40 = 1.0f - dsp->fConst4 * fSlow38;
	float fSlow41 = sqrtf(fmaxf(0.0f, bb_hall_faustpower2_f(fSlow40) / bb_hall_faustpower2_f(fSlow39) + -1.0f));
	float fSlow42 = fSlow40 / fSlow39;
	float fSlow43 = fSlow42 - fSlow41;
	float fSlow44 = expf(-(dsp->fConst37 / fSlow0)) / fSlow37 + -1.0f;
	float fSlow45 = fSlow37 * (fSlow41 + (1.0f - fSlow42));
	float fSlow46 = expf(-(dsp->fConst43 / fSlow0));
	float fSlow47 = bb_hall_faustpower2_f(fSlow46);
	float fSlow48 = 1.0f - fSlow47;
	float fSlow49 = 1.0f - dsp->fConst4 * fSlow47;
	float fSlow50 = sqrtf(fmaxf(0.0f, bb_hall_faustpower2_f(fSlow49) / bb_hall_faustpower2_f(fSlow48) + -1.0f));
	float fSlow51 = fSlow49 / fSlow48;
	float fSlow52 = fSlow51 - fSlow50;
	float fSlow53 = expf(-(dsp->fConst44 / fSlow0)) / fSlow46 + -1.0f;
	float fSlow54 = fSlow46 * (fSlow50 + (1.0f - fSlow51));
	float fSlow55 = expf(-(dsp->fConst50 / fSlow0));
	float fSlow56 = bb_hall_faustpower2_f(fSlow55);
	float fSlow57 = 1.0f - fSlow56;
	float fSlow58 = 1.0f - dsp->fConst4 * fSlow56;
	float fSlow59 = sqrtf(fmaxf(0.0f, bb_hall_faustpower2_f(fSlow58) / bb_hall_faustpower2_f(fSlow57) + -1.0f));
	float fSlow60 = fSlow58 / fSlow57;
	float fSlow61 = fSlow60 - fSlow59;
	float fSlow62 = expf(-(dsp->fConst51 / fSlow0)) / fSlow55 + -1.0f;
	float fSlow63 = fSlow55 * (fSlow59 + (1.0f - fSlow60));
	float fSlow64 = expf(-(dsp->fConst57 / fSlow0));
	float fSlow65 = bb_hall_faustpower2_f(fSlow64);
	float fSlow66 = 1.0f - fSlow65;
	float fSlow67 = 1.0f - dsp->fConst4 * fSlow65;
	float fSlow68 = sqrtf(fmaxf(0.0f, bb_hall_faustpower2_f(fSlow67) / bb_hall_faustpower2_f(fSlow66) + -1.0f));
	float fSlow69 = fSlow67 / fSlow66;
	float fSlow70 = fSlow69 - fSlow68;
	float fSlow71 = expf(-(dsp->fConst58 / fSlow0)) / fSlow64 + -1.0f;
	float fSlow72 = fSlow64 * (fSlow68 + (1.0f - fSlow69));
	/* C99 loop */
	{
		int i0;
		for (i0 = 0; i0 < count; i0 = i0 + 1) {
			float fTemp0 = dsp->fConst7 * (dsp->fConst6 * dsp->fRec11[1] - (dsp->fRec4[1] + dsp->fRec4[2]));
			dsp->fRec11[0] = ((fabsf(-fTemp0) > 1.1754944e-38f) ? -fTemp0 : 0.0f);
			float fTemp1 = fSlow9 * (dsp->fRec4[1] + fSlow8 * dsp->fRec11[0]) + fSlow7 * dsp->fRec10[1];
			dsp->fRec10[0] = ((fabsf(fTemp1) > 1.1754944e-38f) ? fTemp1 : 0.0f);
			dsp->fVec0[dsp->IOTA0 & 65535] = 0.35355338f * dsp->fRec10[0] + 1e-20f;
			dsp->fVec1[dsp->IOTA0 & 4095] = (float)(input0[i0]);
			float fTemp2 = 0.3f * dsp->fVec1[(dsp->IOTA0 - dsp->iConst11) & 4095];
			float fTemp3 = fTemp2 + dsp->fVec0[(dsp->IOTA0 - dsp->iConst10) & 65535] - 0.6f * dsp->fRec8[1];
			dsp->fVec2[dsp->IOTA0 & 8191] = fTemp3;
			float fTemp4 = dsp->fVec2[(dsp->IOTA0 - dsp->iConst12) & 8191];
			dsp->fRec8[0] = ((fabsf(fTemp4) > 1.1754944e-38f) ? fTemp4 : 0.0f);
			float fTemp5 = 0.6f * fTemp3;
			float fRec9 = ((fabsf(fTemp5) > 1.1754944e-38f) ? fTemp5 : 0.0f);
			float fTemp6 = dsp->fConst7 * (dsp->fConst6 * dsp->fRec15[1] - (dsp->fRec0[1] + dsp->fRec0[2]));
			dsp->fRec15[0] = ((fabsf(-fTemp6) > 1.1754944e-38f) ? -fTemp6 : 0.0f);
			float fTemp7 = fSlow18 * (dsp->fRec0[1] + fSlow17 * dsp->fRec15[0]) + fSlow16 * dsp->fRec14[1];
			dsp->fRec14[0] = ((fabsf(fTemp7) > 1.1754944e-38f) ? fTemp7 : 0.0f);
			dsp->fVec3[dsp->IOTA0 & 32767] = 0.35355338f * dsp->fRec14[0] + 1e-20f;
			float fTemp8 = dsp->fVec3[(dsp->IOTA0 - dsp->iConst18) & 32767] + fTemp2 - 0.6f * dsp->fRec12[1];
			dsp->fVec4[dsp->IOTA0 & 4095] = fTemp8;
			float fTemp9 = dsp->fVec4[(dsp->IOTA0 - dsp->iConst19) & 4095];
			dsp->fRec12[0] = ((fabsf(fTemp9) > 1.1754944e-38f) ? fTemp9 : 0.0f);
			float fTemp10 = 0.6f * fTemp8;
			float fRec13 = ((fabsf(fTemp10) > 1.1754944e-38f) ? fTemp10 : 0.0f);
			float fTemp11 = fRec13 + fRec9;
			float fTemp12 = dsp->fConst7 * (dsp->fConst6 * dsp->fRec19[1] - (dsp->fRec2[1] + dsp->fRec2[2]));
			dsp->fRec19[0] = ((fabsf(-fTemp12) > 1.1754944e-38f) ? -fTemp12 : 0.0f);
			float fTemp13 = fSlow27 * (dsp->fRec2[1] + fSlow26 * dsp->fRec19[0]) + fSlow25 * dsp->fRec18[1];
			dsp->fRec18[0] = ((fabsf(fTemp13) > 1.1754944e-38f) ? fTemp13 : 0.0f);
			dsp->fVec5[dsp->IOTA0 & 32767] = 0.35355338f * dsp->fRec18[0] + 1e-20f;
			float fTemp14 = dsp->fVec5[(dsp->IOTA0 - dsp->iConst25) & 32767] - (fTemp2 + 0.6f * dsp->fRec16[1]);
			dsp->fVec6[dsp->IOTA0 & 8191] = fTemp14;
			float fTemp15 = dsp->fVec6[(dsp->IOTA0 - dsp->iConst26) & 8191];
			dsp->fRec16[0] = ((fabsf(fTemp15) > 1.1754944e-38f) ? fTemp15 : 0.0f);
			float fTemp16 = 0.6f * fTemp14;
			float fRec17 = ((fabsf(fTemp16) > 1.1754944e-38f) ? fTemp16 : 0.0f);
			float fTemp17 = dsp->fConst7 * (dsp->fConst6 * dsp->fRec23[1] - (dsp->fRec6[1] + dsp->fRec6[2]));
			dsp->fRec23[0] = ((fabsf(-fTemp17) > 1.1754944e-38f) ? -fTemp17 : 0.0f);
			float fTemp18 = fSlow36 * (dsp->fRec6[1] + fSlow35 * dsp->fRec23[0]) + fSlow34 * dsp->fRec22[1];
			dsp->fRec22[0] = ((fabsf(fTemp18) > 1.1754944e-38f) ? fTemp18 : 0.0f);
			dsp->fVec7[dsp->IOTA0 & 32767] = 0.35355338f * dsp->fRec22[0] + 1e-20f;
			float fTemp19 = dsp->fVec7[(dsp->IOTA0 - dsp->iConst32) & 32767] - (fTemp2 + 0.6f * dsp->fRec20[1]);
			dsp->fVec8[dsp->IOTA0 & 4095] = fTemp19;
			float fTemp20 = dsp->fVec8[(dsp->IOTA0 - dsp->iConst33) & 4095];
			dsp->fRec20[0] = ((fabsf(fTemp20) > 1.1754944e-38f) ? fTemp20 : 0.0f);
			float fTemp21 = 0.6f * fTemp19;
			float fRec21 = ((fabsf(fTemp21) > 1.1754944e-38f) ? fTemp21 : 0.0f);
			float fTemp22 = fRec21 + fRec17 + fTemp11;
			float fTemp23 = dsp->fConst7 * (dsp->fConst6 * dsp->fRec27[1] - (dsp->fRec1[1] + dsp->fRec1[2]));
			dsp->fRec27[0] = ((fabsf(-fTemp23) > 1.1754944e-38f) ? -fTemp23 : 0.0f);
			float fTemp24 = fSlow45 * (dsp->fRec1[1] + fSlow44 * dsp->fRec27[0]) + fSlow43 * dsp->fRec26[1];
			dsp->fRec26[0] = ((fabsf(fTemp24) > 1.1754944e-38f) ? fTemp24 : 0.0f);
			dsp->fVec9[dsp->IOTA0 & 65535] = 0.35355338f * dsp->fRec26[0] + 1e-20f;
			dsp->fVec10[dsp->IOTA0 & 4095] = (float)(input1[i0]);
			float fTemp25 = 0.3f * dsp->fVec10[(dsp->IOTA0 - dsp->iConst11) & 4095];
			float fTemp26 = fTemp25 + 0.6f * dsp->fRec24[1] + dsp->fVec9[(dsp->IOTA0 - dsp->iConst39) & 65535];
			dsp->fVec11[dsp->IOTA0 & 8191] = fTemp26;
			float fTemp27 = dsp->fVec11[(dsp->IOTA0 - dsp->iConst40) & 8191];
			dsp->fRec24[0] = ((fabsf(fTemp27) > 1.1754944e-38f) ? fTemp27 : 0.0f);
			float fTemp28 = 0.6f * fTemp26;
			float fRec25 = ((fabsf(-fTemp28) > 1.1754944e-38f) ? -fTemp28 : 0.0f);
			float fTemp29 = dsp->fConst7 * (dsp->fConst6 * dsp->fRec31[1] - (dsp->fRec5[1] + dsp->fRec5[2]));
			dsp->fRec31[0] = ((fabsf(-fTemp29) > 1.1754944e-38f) ? -fTemp29 : 0.0f);
			float fTemp30 = fSlow54 * (dsp->fRec5[1] + fSlow53 * dsp->fRec31[0]) + fSlow52 * dsp->fRec30[1];
			dsp->fRec30[0] = ((fabsf(fTemp30) > 1.1754944e-38f) ? fTemp30 : 0.0f);
			dsp->fVec12[dsp->IOTA0 & 65535] = 0.35355338f * dsp->fRec30[0] + 1e-20f;
			float fTemp31 = dsp->fVec12[(dsp->IOTA0 - dsp->iConst46) & 65535] + fTemp25 + 0.6f * dsp->fRec28[1];
			dsp->fVec13[dsp->IOTA0 & 8191] = fTemp31;
			float fTemp32 = dsp->fVec13[(dsp->IOTA0 - dsp->iConst47) & 8191];
			dsp->fRec28[0] = ((fabsf(fTemp32) > 1.1754944e-38f) ? fTemp32 : 0.0f);
			float fTemp33 = 0.6f * fTemp31;
			float fRec29 = ((fabsf(-fTemp33) > 1.1754944e-38f) ? -fTemp33 : 0.0f);
			float fTemp34 = dsp->fConst7 * (dsp->fConst6 * dsp->fRec35[1] - (dsp->fRec3[1] + dsp->fRec3[2]));
			dsp->fRec35[0] = ((fabsf(-fTemp34) > 1.1754944e-38f) ? -fTemp34 : 0.0f);
			float fTemp35 = fSlow63 * (dsp->fRec3[1] + fSlow62 * dsp->fRec35[0]) + fSlow61 * dsp->fRec34[1];
			dsp->fRec34[0] = ((fabsf(fTemp35) > 1.1754944e-38f) ? fTemp35 : 0.0f);
			dsp->fVec14[dsp->IOTA0 & 65535] = 0.35355338f * dsp->fRec34[0] + 1e-20f;
			float fTemp36 = 0.6f * dsp->fRec32[1] + dsp->fVec14[(dsp->IOTA0 - dsp->iConst53) & 65535];
			dsp->fVec15[dsp->IOTA0 & 8191] = fTemp36 - fTemp25;
			float fTemp37 = dsp->fVec15[(dsp->IOTA0 - dsp->iConst54) & 8191];
			dsp->fRec32[0] = ((fabsf(fTemp37) > 1.1754944e-38f) ? fTemp37 : 0.0f);
			float fTemp38 = 0.6f * (fTemp25 - fTemp36);
			float fRec33 = ((fabsf(fTemp38) > 1.1754944e-38f) ? fTemp38 : 0.0f);
			float fTemp39 = dsp->fConst7 * (dsp->fConst6 * dsp->fRec39[1] - (dsp->fRec7[1] + dsp->fRec7[2]));
			dsp->fRec39[0] = ((fabsf(-fTemp39) > 1.1754944e-38f) ? -fTemp39 : 0.0f);
			float fTemp40 = fSlow72 * (dsp->fRec7[1] + fSlow71 * dsp->fRec39[0]) + fSlow70 * dsp->fRec38[1];
			dsp->fRec38[0] = ((fabsf(fTemp40) > 1.1754944e-38f) ? fTemp40 : 0.0f);
			dsp->fVec16[dsp->IOTA0 & 65535] = 0.35355338f * dsp->fRec38[0] + 1e-20f;
			float fTemp41 = 0.6f * dsp->fRec36[1] + dsp->fVec16[(dsp->IOTA0 - dsp->iConst60) & 65535];
			dsp->fVec17[dsp->IOTA0 & 4095] = fTemp41 - fTemp25;
			float fTemp42 = dsp->fVec17[(dsp->IOTA0 - dsp->iConst61) & 4095];
			dsp->fRec36[0] = ((fabsf(fTemp42) > 1.1754944e-38f) ? fTemp42 : 0.0f);
			float fTemp43 = 0.6f * (fTemp25 - fTemp41);
			float fRec37 = ((fabsf(fTemp43) > 1.1754944e-38f) ? fTemp43 : 0.0f);
			float fTemp44 = dsp->fRec36[1] + dsp->fRec32[1] + dsp->fRec28[1] + dsp->fRec24[1] + dsp->fRec20[1] + dsp->fRec16[1] + dsp->fRec8[1] + dsp->fRec12[1] + fRec37 + fRec33 + fRec29 + fRec25 + fTemp22;
			dsp->fRec0[0] = ((fabsf(fTemp44) > 1.1754944e-38f) ? fTemp44 : 0.0f);
			float fTemp45 = dsp->fRec20[1] + dsp->fRec16[1] + dsp->fRec8[1] + dsp->fRec12[1] + fTemp22 - (dsp->fRec36[1] + dsp->fRec32[1] + dsp->fRec28[1] + dsp->fRec24[1] + fRec37 + fRec33 + fRec25 + fRec29);
			dsp->fRec1[0] = ((fabsf(fTemp45) > 1.1754944e-38f) ? fTemp45 : 0.0f);
			float fTemp46 = fRec17 + fRec21;
			float fTemp47 = dsp->fRec28[1] + dsp->fRec24[1] + dsp->fRec8[1] + dsp->fRec12[1] + fRec29 + fRec25 + fTemp11 - (dsp->fRec36[1] + dsp->fRec32[1] + dsp->fRec20[1] + dsp->fRec16[1] + fRec37 + fRec33 + fTemp46);
			dsp->fRec2[0] = ((fabsf(fTemp47) > 1.1754944e-38f) ? fTemp47 : 0.0f);
			float fTemp48 = dsp->fRec36[1] + dsp->fRec32[1] + dsp->fRec8[1] + dsp->fRec12[1] + fRec37 + fRec33 + fTemp11 - (dsp->fRec28[1] + dsp->fRec24[1] + dsp->fRec20[1] + dsp->fRec16[1] + fRec29 + fRec25 + fTemp46);
			dsp->fRec3[0] = ((fabsf(fTemp48) > 1.1754944e-38f) ? fTemp48 : 0.0f);
			float fTemp49 = fRec9 + fRec21;
			float fTemp50 = fRec13 + fRec17;
			float fTemp51 = dsp->fRec32[1] + dsp->fRec24[1] + dsp->fRec16[1] + dsp->fRec12[1] + fRec33 + fRec25 + fTemp50 - (dsp->fRec36[1] + dsp->fRec28[1] + dsp->fRec20[1] + dsp->fRec8[1] + fRec37 + fRec29 + fTemp49);
			dsp->fRec4[0] = ((fabsf(fTemp51) > 1.1754944e-38f) ? fTemp51 : 0.0f);
			float fTemp52 = dsp->fRec36[1] + dsp->fRec28[1] + dsp->fRec16[1] + dsp->fRec12[1] + fRec37 + fRec29 + fTemp50 - (dsp->fRec32[1] + dsp->fRec24[1] + dsp->fRec20[1] + dsp->fRec8[1] + fRec33 + fRec25 + fTemp49);
			dsp->fRec5[0] = ((fabsf(fTemp52) > 1.1754944e-38f) ? fTemp52 : 0.0f);
			float fTemp53 = fRec9 + fRec17;
			float fTemp54 = fRec13 + fRec21;
			float fTemp55 = dsp->fRec36[1] + dsp->fRec24[1] + dsp->fRec20[1] + dsp->fRec12[1] + fRec37 + fRec25 + fTemp54 - (dsp->fRec32[1] + dsp->fRec28[1] + dsp->fRec16[1] + dsp->fRec8[1] + fRec33 + fRec29 + fTemp53);
			dsp->fRec6[0] = ((fabsf(fTemp55) > 1.1754944e-38f) ? fTemp55 : 0.0f);
			float fTemp56 = dsp->fRec32[1] + dsp->fRec28[1] + dsp->fRec20[1] + dsp->fRec12[1] + fRec33 + fRec29 + fTemp54 - (dsp->fRec36[1] + dsp->fRec24[1] + dsp->fRec16[1] + dsp->fRec8[1] + fRec37 + fRec25 + fTemp53);
			dsp->fRec7[0] = ((fabsf(fTemp56) > 1.1754944e-38f) ? fTemp56 : 0.0f);
			output0[i0] = (FAUSTFLOAT)(0.37f * (dsp->fRec1[0] + dsp->fRec2[0]));
			output1[i0] = (FAUSTFLOAT)(0.37f * (dsp->fRec1[0] - dsp->fRec2[0]));
			dsp->fRec11[1] = dsp->fRec11[0];
			dsp->fRec10[1] = dsp->fRec10[0];
			dsp->IOTA0 = dsp->IOTA0 + 1;
			dsp->fRec8[1] = dsp->fRec8[0];
			dsp->fRec15[1] = dsp->fRec15[0];
			dsp->fRec14[1] = dsp->fRec14[0];
			dsp->fRec12[1] = dsp->fRec12[0];
			dsp->fRec19[1] = dsp->fRec19[0];
			dsp->fRec18[1] = dsp->fRec18[0];
			dsp->fRec16[1] = dsp->fRec16[0];
			dsp->fRec23[1] = dsp->fRec23[0];
			dsp->fRec22[1] = dsp->fRec22[0];
			dsp->fRec20[1] = dsp->fRec20[0];
			dsp->fRec27[1] = dsp->fRec27[0];
			dsp->fRec26[1] = dsp->fRec26[0];
			dsp->fRec24[1] = dsp->fRec24[0];
			dsp->fRec31[1] = dsp->fRec31[0];
			dsp->fRec30[1] = dsp->fRec30[0];
			dsp->fRec28[1] = dsp->fRec28[0];
			dsp->fRec35[1] = dsp->fRec35[0];
			dsp->fRec34[1] = dsp->fRec34[0];
			dsp->fRec32[1] = dsp->fRec32[0];
			dsp->fRec39[1] = dsp->fRec39[0];
			dsp->fRec38[1] = dsp->fRec38[0];
			dsp->fRec36[1] = dsp->fRec36[0];
			dsp->fRec0[2] = dsp->fRec0[1];
			dsp->fRec0[1] = dsp->fRec0[0];
			dsp->fRec1[2] = dsp->fRec1[1];
			dsp->fRec1[1] = dsp->fRec1[0];
			dsp->fRec2[2] = dsp->fRec2[1];
			dsp->fRec2[1] = dsp->fRec2[0];
			dsp->fRec3[2] = dsp->fRec3[1];
			dsp->fRec3[1] = dsp->fRec3[0];
			dsp->fRec4[2] = dsp->fRec4[1];
			dsp->fRec4[1] = dsp->fRec4[0];
			dsp->fRec5[2] = dsp->fRec5[1];
			dsp->fRec5[1] = dsp->fRec5[0];
			dsp->fRec6[2] = dsp->fRec6[1];
			dsp->fRec6[1] = dsp->fRec6[0];
			dsp->fRec7[2] = dsp->fRec7[1];
			dsp->fRec7[1] = dsp->fRec7[0];
		}
	}
}

#ifdef __cplusplus
}
#endif

#endif
