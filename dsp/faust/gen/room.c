/* ------------------------------------------------------------
name: "bbroom"
Code generated with Faust 2.81.10 (https://faust.grame.fr)
Compilation options: -lang c -ct 1 -cn bb_room -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1
------------------------------------------------------------ */

#ifndef  __bb_room_H__
#define  __bb_room_H__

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

static float bb_room_faustpower2_f(float value) {
	return value * value;
}

#ifndef FAUSTCLASS 
#define FAUSTCLASS bb_room
#endif

#ifdef __APPLE__ 
#define exp10f __exp10f
#define exp10 __exp10
#endif
static inline int max_i(int a, int b) { return (a > b) ? a : b; }
static inline int min_i(int a, int b) { return (a < b) ? a : b; }

typedef struct {
	int fSampleRate;
	float fConst0;
	float fConst1;
	FAUSTFLOAT fHslider0;
	float fConst2;
	float fRec0[2];
	FAUSTFLOAT fHslider1;
	float fConst3;
	FAUSTFLOAT fHslider2;
	float fConst4;
	float fConst5;
	float fConst6;
	float fRec12[2];
	int IOTA0;
	float fVec0[65536];
	float fConst7;
	int iConst8;
	FAUSTFLOAT fHslider3;
	float fConst9;
	float fRec13[3];
	float fVec1[2048];
	int iConst10;
	float fVec2[8192];
	int iConst11;
	float fRec10[2];
	float fConst12;
	float fConst13;
	float fRec16[2];
	float fVec3[32768];
	float fConst14;
	int iConst15;
	float fVec4[4096];
	int iConst16;
	float fRec14[2];
	float fConst17;
	float fConst18;
	float fRec19[2];
	float fVec5[32768];
	float fConst19;
	int iConst20;
	float fVec6[8192];
	int iConst21;
	float fRec17[2];
	float fConst22;
	float fConst23;
	float fRec22[2];
	float fVec7[32768];
	float fConst24;
	int iConst25;
	float fVec8[4096];
	int iConst26;
	float fRec20[2];
	float fConst27;
	float fConst28;
	float fRec25[2];
	float fVec9[65536];
	float fConst29;
	int iConst30;
	float fRec26[3];
	float fVec10[2048];
	float fVec11[8192];
	int iConst31;
	float fRec23[2];
	float fConst32;
	float fConst33;
	float fRec29[2];
	float fVec12[65536];
	float fConst34;
	int iConst35;
	float fVec13[8192];
	int iConst36;
	float fRec27[2];
	float fConst37;
	float fConst38;
	float fRec32[2];
	float fVec14[65536];
	float fConst39;
	int iConst40;
	float fVec15[8192];
	int iConst41;
	float fRec30[2];
	float fConst42;
	float fConst43;
	float fRec35[2];
	float fVec16[65536];
	float fConst44;
	int iConst45;
	float fVec17[4096];
	int iConst46;
	float fRec33[2];
	float fRec2[2];
	float fRec3[2];
	float fRec4[2];
	float fRec5[2];
	float fRec6[2];
	float fRec7[2];
	float fRec8[2];
	float fRec9[2];
	float fVec18[2];
	float fRec1[2];
	float fVec19[2];
	float fRec36[2];
} bb_room;

bb_room* newbb_room() { 
	bb_room* dsp = (bb_room*)calloc(1, sizeof(bb_room));
	return dsp;
}

void deletebb_room(bb_room* dsp) { 
	free(dsp);
}

void metadatabb_room(MetaGlue* m) { 
	m->declare(m->metaInterface, "basics.lib/name", "Faust Basic Element Library");
	m->declare(m->metaInterface, "basics.lib/version", "1.22.0");
	m->declare(m->metaInterface, "compile_options", "-lang c -ct 1 -cn bb_room -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1");
	m->declare(m->metaInterface, "delays.lib/name", "Faust Delay Library");
	m->declare(m->metaInterface, "delays.lib/version", "1.2.0");
	m->declare(m->metaInterface, "filename", "room.dsp");
	m->declare(m->metaInterface, "filters.lib/allpass_comb:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/allpass_comb:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/allpass_comb:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/fir:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/fir:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/fir:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/highpass:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/highpass:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/iir:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/iir:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/iir:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/lowpass0_highpass1", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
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
	m->declare(m->metaInterface, "filters.lib/tf2:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/tf2:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/tf2:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/tf2s:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/tf2s:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/tf2s:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/version", "1.7.1");
	m->declare(m->metaInterface, "maths.lib/author", "GRAME");
	m->declare(m->metaInterface, "maths.lib/copyright", "GRAME");
	m->declare(m->metaInterface, "maths.lib/license", "LGPL with exception");
	m->declare(m->metaInterface, "maths.lib/name", "Faust Math Library");
	m->declare(m->metaInterface, "maths.lib/version", "2.9.0");
	m->declare(m->metaInterface, "name", "bbroom");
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

int getSampleRatebb_room(bb_room* RESTRICT dsp) {
	return dsp->fSampleRate;
}

int getNumInputsbb_room(bb_room* RESTRICT dsp) {
	return 2;
}
int getNumOutputsbb_room(bb_room* RESTRICT dsp) {
	return 2;
}

void classInitbb_room(int sample_rate) {
}

void instanceResetUserInterfacebb_room(bb_room* dsp) {
	dsp->fHslider0 = (FAUSTFLOAT)(106.0f);
	dsp->fHslider1 = (FAUSTFLOAT)(57.0f);
	dsp->fHslider2 = (FAUSTFLOAT)(73.0f);
	dsp->fHslider3 = (FAUSTFLOAT)(62.0f);
}

void instanceClearbb_room(bb_room* dsp) {
	/* C99 loop */
	{
		int l0;
		for (l0 = 0; l0 < 2; l0 = l0 + 1) {
			dsp->fRec0[l0] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l1;
		for (l1 = 0; l1 < 2; l1 = l1 + 1) {
			dsp->fRec12[l1] = 0.0f;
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
		for (l3 = 0; l3 < 3; l3 = l3 + 1) {
			dsp->fRec13[l3] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l4;
		for (l4 = 0; l4 < 2048; l4 = l4 + 1) {
			dsp->fVec1[l4] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l5;
		for (l5 = 0; l5 < 8192; l5 = l5 + 1) {
			dsp->fVec2[l5] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l6;
		for (l6 = 0; l6 < 2; l6 = l6 + 1) {
			dsp->fRec10[l6] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l7;
		for (l7 = 0; l7 < 2; l7 = l7 + 1) {
			dsp->fRec16[l7] = 0.0f;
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
			dsp->fRec14[l10] = 0.0f;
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
		for (l12 = 0; l12 < 32768; l12 = l12 + 1) {
			dsp->fVec5[l12] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l13;
		for (l13 = 0; l13 < 8192; l13 = l13 + 1) {
			dsp->fVec6[l13] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l14;
		for (l14 = 0; l14 < 2; l14 = l14 + 1) {
			dsp->fRec17[l14] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l15;
		for (l15 = 0; l15 < 2; l15 = l15 + 1) {
			dsp->fRec22[l15] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l16;
		for (l16 = 0; l16 < 32768; l16 = l16 + 1) {
			dsp->fVec7[l16] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l17;
		for (l17 = 0; l17 < 4096; l17 = l17 + 1) {
			dsp->fVec8[l17] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l18;
		for (l18 = 0; l18 < 2; l18 = l18 + 1) {
			dsp->fRec20[l18] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l19;
		for (l19 = 0; l19 < 2; l19 = l19 + 1) {
			dsp->fRec25[l19] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l20;
		for (l20 = 0; l20 < 65536; l20 = l20 + 1) {
			dsp->fVec9[l20] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l21;
		for (l21 = 0; l21 < 3; l21 = l21 + 1) {
			dsp->fRec26[l21] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l22;
		for (l22 = 0; l22 < 2048; l22 = l22 + 1) {
			dsp->fVec10[l22] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l23;
		for (l23 = 0; l23 < 8192; l23 = l23 + 1) {
			dsp->fVec11[l23] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l24;
		for (l24 = 0; l24 < 2; l24 = l24 + 1) {
			dsp->fRec23[l24] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l25;
		for (l25 = 0; l25 < 2; l25 = l25 + 1) {
			dsp->fRec29[l25] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l26;
		for (l26 = 0; l26 < 65536; l26 = l26 + 1) {
			dsp->fVec12[l26] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l27;
		for (l27 = 0; l27 < 8192; l27 = l27 + 1) {
			dsp->fVec13[l27] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l28;
		for (l28 = 0; l28 < 2; l28 = l28 + 1) {
			dsp->fRec27[l28] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l29;
		for (l29 = 0; l29 < 2; l29 = l29 + 1) {
			dsp->fRec32[l29] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l30;
		for (l30 = 0; l30 < 65536; l30 = l30 + 1) {
			dsp->fVec14[l30] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l31;
		for (l31 = 0; l31 < 8192; l31 = l31 + 1) {
			dsp->fVec15[l31] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l32;
		for (l32 = 0; l32 < 2; l32 = l32 + 1) {
			dsp->fRec30[l32] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l33;
		for (l33 = 0; l33 < 2; l33 = l33 + 1) {
			dsp->fRec35[l33] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l34;
		for (l34 = 0; l34 < 65536; l34 = l34 + 1) {
			dsp->fVec16[l34] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l35;
		for (l35 = 0; l35 < 4096; l35 = l35 + 1) {
			dsp->fVec17[l35] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l36;
		for (l36 = 0; l36 < 2; l36 = l36 + 1) {
			dsp->fRec33[l36] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l37;
		for (l37 = 0; l37 < 2; l37 = l37 + 1) {
			dsp->fRec2[l37] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l38;
		for (l38 = 0; l38 < 2; l38 = l38 + 1) {
			dsp->fRec3[l38] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l39;
		for (l39 = 0; l39 < 2; l39 = l39 + 1) {
			dsp->fRec4[l39] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l40;
		for (l40 = 0; l40 < 2; l40 = l40 + 1) {
			dsp->fRec5[l40] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l41;
		for (l41 = 0; l41 < 2; l41 = l41 + 1) {
			dsp->fRec6[l41] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l42;
		for (l42 = 0; l42 < 2; l42 = l42 + 1) {
			dsp->fRec7[l42] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l43;
		for (l43 = 0; l43 < 2; l43 = l43 + 1) {
			dsp->fRec8[l43] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l44;
		for (l44 = 0; l44 < 2; l44 = l44 + 1) {
			dsp->fRec9[l44] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l45;
		for (l45 = 0; l45 < 2; l45 = l45 + 1) {
			dsp->fVec18[l45] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l46;
		for (l46 = 0; l46 < 2; l46 = l46 + 1) {
			dsp->fRec1[l46] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l47;
		for (l47 = 0; l47 < 2; l47 = l47 + 1) {
			dsp->fVec19[l47] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l48;
		for (l48 = 0; l48 < 2; l48 = l48 + 1) {
			dsp->fRec36[l48] = 0.0f;
		}
	}
}

void instanceConstantsbb_room(bb_room* dsp, int sample_rate) {
	dsp->fSampleRate = sample_rate;
	dsp->fConst0 = fminf(1.92e+05f, fmaxf(1.0f, (float)(dsp->fSampleRate)));
	dsp->fConst1 = 1.0f - 44.1f / dsp->fConst0;
	dsp->fConst2 = 0.4166929f / dsp->fConst0;
	dsp->fConst3 = 7068.5835f / dsp->fConst0;
	dsp->fConst4 = floorf(0.174713f * dsp->fConst0 + 0.5f);
	dsp->fConst5 = 27.631021f * (dsp->fConst4 / dsp->fConst0);
	dsp->fConst6 = 9424.778f / dsp->fConst0;
	dsp->fConst7 = floorf(0.022904f * dsp->fConst0 + 0.5f);
	dsp->iConst8 = (int)(fminf(32768.0f, fmaxf(0.0f, dsp->fConst4 - dsp->fConst7)));
	dsp->fConst9 = 62.831852f / dsp->fConst0;
	dsp->iConst10 = (int)(fminf(8192.0f, fmaxf(0.0f, 0.006f * dsp->fConst0)));
	dsp->iConst11 = (int)(fminf(8192.0f, fmaxf(0.0f, dsp->fConst7 + -1.0f)));
	dsp->fConst12 = floorf(0.153129f * dsp->fConst0 + 0.5f);
	dsp->fConst13 = 27.631021f * (dsp->fConst12 / dsp->fConst0);
	dsp->fConst14 = floorf(0.020346f * dsp->fConst0 + 0.5f);
	dsp->iConst15 = (int)(fminf(32768.0f, fmaxf(0.0f, dsp->fConst12 - dsp->fConst14)));
	dsp->iConst16 = (int)(fminf(4096.0f, fmaxf(0.0f, dsp->fConst14 + -1.0f)));
	dsp->fConst17 = floorf(0.127837f * dsp->fConst0 + 0.5f);
	dsp->fConst18 = 27.631021f * (dsp->fConst17 / dsp->fConst0);
	dsp->fConst19 = floorf(0.031604f * dsp->fConst0 + 0.5f);
	dsp->iConst20 = (int)(fminf(32768.0f, fmaxf(0.0f, dsp->fConst17 - dsp->fConst19)));
	dsp->iConst21 = (int)(fminf(8192.0f, fmaxf(0.0f, dsp->fConst19 + -1.0f)));
	dsp->fConst22 = floorf(0.125f * dsp->fConst0 + 0.5f);
	dsp->fConst23 = 27.631021f * (dsp->fConst22 / dsp->fConst0);
	dsp->fConst24 = floorf(0.013458f * dsp->fConst0 + 0.5f);
	dsp->iConst25 = (int)(fminf(32768.0f, fmaxf(0.0f, dsp->fConst22 - dsp->fConst24)));
	dsp->iConst26 = (int)(fminf(4096.0f, fmaxf(0.0f, dsp->fConst24 + -1.0f)));
	dsp->fConst27 = floorf(0.210389f * dsp->fConst0 + 0.5f);
	dsp->fConst28 = 27.631021f * (dsp->fConst27 / dsp->fConst0);
	dsp->fConst29 = floorf(0.024421f * dsp->fConst0 + 0.5f);
	dsp->iConst30 = (int)(fminf(65536.0f, fmaxf(0.0f, dsp->fConst27 - dsp->fConst29)));
	dsp->iConst31 = (int)(fminf(8192.0f, fmaxf(0.0f, dsp->fConst29 + -1.0f)));
	dsp->fConst32 = floorf(0.192303f * dsp->fConst0 + 0.5f);
	dsp->fConst33 = 27.631021f * (dsp->fConst32 / dsp->fConst0);
	dsp->fConst34 = floorf(0.029291f * dsp->fConst0 + 0.5f);
	dsp->iConst35 = (int)(fminf(32768.0f, fmaxf(0.0f, dsp->fConst32 - dsp->fConst34)));
	dsp->iConst36 = (int)(fminf(8192.0f, fmaxf(0.0f, dsp->fConst34 + -1.0f)));
	dsp->fConst37 = floorf(0.256891f * dsp->fConst0 + 0.5f);
	dsp->fConst38 = 27.631021f * (dsp->fConst37 / dsp->fConst0);
	dsp->fConst39 = floorf(0.027333f * dsp->fConst0 + 0.5f);
	dsp->iConst40 = (int)(fminf(65536.0f, fmaxf(0.0f, dsp->fConst37 - dsp->fConst39)));
	dsp->iConst41 = (int)(fminf(8192.0f, fmaxf(0.0f, dsp->fConst39 + -1.0f)));
	dsp->fConst42 = floorf(0.219991f * dsp->fConst0 + 0.5f);
	dsp->fConst43 = 27.631021f * (dsp->fConst42 / dsp->fConst0);
	dsp->fConst44 = floorf(0.019123f * dsp->fConst0 + 0.5f);
	dsp->iConst45 = (int)(fminf(65536.0f, fmaxf(0.0f, dsp->fConst42 - dsp->fConst44)));
	dsp->iConst46 = (int)(fminf(4096.0f, fmaxf(0.0f, dsp->fConst44 + -1.0f)));
}
	
void instanceInitbb_room(bb_room* dsp, int sample_rate) {
	instanceConstantsbb_room(dsp, sample_rate);
	instanceResetUserInterfacebb_room(dsp);
	instanceClearbb_room(dsp);
}

void initbb_room(bb_room* dsp, int sample_rate) {
	classInitbb_room(sample_rate);
	instanceInitbb_room(dsp, sample_rate);
}

void buildUserInterfacebb_room(bb_room* dsp, UIGlue* ui_interface) {
	ui_interface->openVerticalBox(ui_interface->uiInterface, "bbroom");
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider2, "idx", "4");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "decay", &dsp->fHslider2, (FAUSTFLOAT)73.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider3, "idx", "6");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "hpf", &dsp->fHslider3, (FAUSTFLOAT)62.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider0, "idx", "7");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "level", &dsp->fHslider0, (FAUSTFLOAT)106.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider1, "idx", "5");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "tone", &dsp->fHslider1, (FAUSTFLOAT)57.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->closeBox(ui_interface->uiInterface);
}

void computebb_room(bb_room* dsp, int count, FAUSTFLOAT** RESTRICT inputs, FAUSTFLOAT** RESTRICT outputs) {
	FAUSTFLOAT* input0 = inputs[0];
	FAUSTFLOAT* input1 = inputs[1];
	FAUSTFLOAT* output0 = outputs[0];
	FAUSTFLOAT* output1 = outputs[1];
	float fSlow0 = dsp->fConst2 * (float)(dsp->fHslider0);
	float fSlow1 = powf(8.0f, 0.007874016f * (float)(dsp->fHslider1));
	float fSlow2 = 1.0f / tanf(dsp->fConst3 * fSlow1);
	float fSlow3 = 1.0f - fSlow2;
	float fSlow4 = powf(12.0f, 0.007874016f * (float)(dsp->fHslider2));
	float fSlow5 = expf(-(dsp->fConst5 / fSlow4));
	float fSlow6 = bb_room_faustpower2_f(fSlow5);
	float fSlow7 = 1.0f - fSlow6;
	float fSlow8 = cosf(dsp->fConst6 * fSlow1);
	float fSlow9 = 1.0f - fSlow8 * fSlow6;
	float fSlow10 = sqrtf(fmaxf(0.0f, bb_room_faustpower2_f(fSlow9) / bb_room_faustpower2_f(fSlow7) + -1.0f));
	float fSlow11 = fSlow9 / fSlow7;
	float fSlow12 = fSlow11 - fSlow10;
	float fSlow13 = fSlow5 * (fSlow10 + (1.0f - fSlow11));
	float fSlow14 = tanf(dsp->fConst9 * powf(1e+02f, 0.007874016f * (float)(dsp->fHslider3)));
	float fSlow15 = bb_room_faustpower2_f(fSlow14);
	float fSlow16 = 2.0f * (1.0f - 1.0f / fSlow15);
	float fSlow17 = 1.0f / fSlow14;
	float fSlow18 = (fSlow17 + -1.4142135f) / fSlow14 + 1.0f;
	float fSlow19 = (fSlow17 + 1.4142135f) / fSlow14 + 1.0f;
	float fSlow20 = 1.0f / fSlow19;
	float fSlow21 = 1.0f / (fSlow15 * fSlow19);
	float fSlow22 = expf(-(dsp->fConst13 / fSlow4));
	float fSlow23 = bb_room_faustpower2_f(fSlow22);
	float fSlow24 = 1.0f - fSlow23;
	float fSlow25 = 1.0f - fSlow23 * fSlow8;
	float fSlow26 = sqrtf(fmaxf(0.0f, bb_room_faustpower2_f(fSlow25) / bb_room_faustpower2_f(fSlow24) + -1.0f));
	float fSlow27 = fSlow25 / fSlow24;
	float fSlow28 = fSlow27 - fSlow26;
	float fSlow29 = fSlow22 * (fSlow26 + (1.0f - fSlow27));
	float fSlow30 = expf(-(dsp->fConst18 / fSlow4));
	float fSlow31 = bb_room_faustpower2_f(fSlow30);
	float fSlow32 = 1.0f - fSlow31;
	float fSlow33 = 1.0f - fSlow8 * fSlow31;
	float fSlow34 = sqrtf(fmaxf(0.0f, bb_room_faustpower2_f(fSlow33) / bb_room_faustpower2_f(fSlow32) + -1.0f));
	float fSlow35 = fSlow33 / fSlow32;
	float fSlow36 = fSlow35 - fSlow34;
	float fSlow37 = fSlow30 * (fSlow34 + (1.0f - fSlow35));
	float fSlow38 = expf(-(dsp->fConst23 / fSlow4));
	float fSlow39 = bb_room_faustpower2_f(fSlow38);
	float fSlow40 = 1.0f - fSlow39;
	float fSlow41 = 1.0f - fSlow8 * fSlow39;
	float fSlow42 = sqrtf(fmaxf(0.0f, bb_room_faustpower2_f(fSlow41) / bb_room_faustpower2_f(fSlow40) + -1.0f));
	float fSlow43 = fSlow41 / fSlow40;
	float fSlow44 = fSlow43 - fSlow42;
	float fSlow45 = fSlow38 * (fSlow42 + (1.0f - fSlow43));
	float fSlow46 = expf(-(dsp->fConst28 / fSlow4));
	float fSlow47 = bb_room_faustpower2_f(fSlow46);
	float fSlow48 = 1.0f - fSlow47;
	float fSlow49 = 1.0f - fSlow8 * fSlow47;
	float fSlow50 = sqrtf(fmaxf(0.0f, bb_room_faustpower2_f(fSlow49) / bb_room_faustpower2_f(fSlow48) + -1.0f));
	float fSlow51 = fSlow49 / fSlow48;
	float fSlow52 = fSlow51 - fSlow50;
	float fSlow53 = fSlow46 * (fSlow50 + (1.0f - fSlow51));
	float fSlow54 = expf(-(dsp->fConst33 / fSlow4));
	float fSlow55 = bb_room_faustpower2_f(fSlow54);
	float fSlow56 = 1.0f - fSlow55;
	float fSlow57 = 1.0f - fSlow8 * fSlow55;
	float fSlow58 = sqrtf(fmaxf(0.0f, bb_room_faustpower2_f(fSlow57) / bb_room_faustpower2_f(fSlow56) + -1.0f));
	float fSlow59 = fSlow57 / fSlow56;
	float fSlow60 = fSlow59 - fSlow58;
	float fSlow61 = fSlow54 * (fSlow58 + (1.0f - fSlow59));
	float fSlow62 = expf(-(dsp->fConst38 / fSlow4));
	float fSlow63 = bb_room_faustpower2_f(fSlow62);
	float fSlow64 = 1.0f - fSlow63;
	float fSlow65 = 1.0f - fSlow8 * fSlow63;
	float fSlow66 = sqrtf(fmaxf(0.0f, bb_room_faustpower2_f(fSlow65) / bb_room_faustpower2_f(fSlow64) + -1.0f));
	float fSlow67 = fSlow65 / fSlow64;
	float fSlow68 = fSlow67 - fSlow66;
	float fSlow69 = fSlow62 * (fSlow66 + (1.0f - fSlow67));
	float fSlow70 = expf(-(dsp->fConst43 / fSlow4));
	float fSlow71 = bb_room_faustpower2_f(fSlow70);
	float fSlow72 = 1.0f - fSlow71;
	float fSlow73 = 1.0f - fSlow8 * fSlow71;
	float fSlow74 = sqrtf(fmaxf(0.0f, bb_room_faustpower2_f(fSlow73) / bb_room_faustpower2_f(fSlow72) + -1.0f));
	float fSlow75 = fSlow73 / fSlow72;
	float fSlow76 = fSlow75 - fSlow74;
	float fSlow77 = fSlow70 * (fSlow74 + (1.0f - fSlow75));
	float fSlow78 = 1.0f / (fSlow2 + 1.0f);
	/* C99 loop */
	{
		int i0;
		for (i0 = 0; i0 < count; i0 = i0 + 1) {
			float fTemp0 = fSlow0 + dsp->fConst1 * dsp->fRec0[1];
			dsp->fRec0[0] = ((fabsf(fTemp0) > 1.1754944e-38f) ? fTemp0 : 0.0f);
			float fTemp1 = fSlow13 * dsp->fRec6[1] + fSlow12 * dsp->fRec12[1];
			dsp->fRec12[0] = ((fabsf(fTemp1) > 1.1754944e-38f) ? fTemp1 : 0.0f);
			dsp->fVec0[dsp->IOTA0 & 65535] = 0.35355338f * dsp->fRec12[0] + 1e-20f;
			float fTemp2 = (float)(input0[i0]) - fSlow20 * (fSlow18 * dsp->fRec13[2] + fSlow16 * dsp->fRec13[1]);
			dsp->fRec13[0] = ((fabsf(fTemp2) > 1.1754944e-38f) ? fTemp2 : 0.0f);
			dsp->fVec1[dsp->IOTA0 & 2047] = fSlow21 * (dsp->fRec13[2] + (dsp->fRec13[0] - 2.0f * dsp->fRec13[1]));
			float fTemp3 = 0.3f * dsp->fVec1[(dsp->IOTA0 - dsp->iConst10) & 2047];
			float fTemp4 = fTemp3 + dsp->fVec0[(dsp->IOTA0 - dsp->iConst8) & 65535] - 0.6f * dsp->fRec10[1];
			dsp->fVec2[dsp->IOTA0 & 8191] = fTemp4;
			float fTemp5 = dsp->fVec2[(dsp->IOTA0 - dsp->iConst11) & 8191];
			dsp->fRec10[0] = ((fabsf(fTemp5) > 1.1754944e-38f) ? fTemp5 : 0.0f);
			float fTemp6 = 0.6f * fTemp4;
			float fRec11 = ((fabsf(fTemp6) > 1.1754944e-38f) ? fTemp6 : 0.0f);
			float fTemp7 = fSlow29 * dsp->fRec2[1] + fSlow28 * dsp->fRec16[1];
			dsp->fRec16[0] = ((fabsf(fTemp7) > 1.1754944e-38f) ? fTemp7 : 0.0f);
			dsp->fVec3[dsp->IOTA0 & 32767] = 0.35355338f * dsp->fRec16[0] + 1e-20f;
			float fTemp8 = dsp->fVec3[(dsp->IOTA0 - dsp->iConst15) & 32767] + fTemp3 - 0.6f * dsp->fRec14[1];
			dsp->fVec4[dsp->IOTA0 & 4095] = fTemp8;
			float fTemp9 = dsp->fVec4[(dsp->IOTA0 - dsp->iConst16) & 4095];
			dsp->fRec14[0] = ((fabsf(fTemp9) > 1.1754944e-38f) ? fTemp9 : 0.0f);
			float fTemp10 = 0.6f * fTemp8;
			float fRec15 = ((fabsf(fTemp10) > 1.1754944e-38f) ? fTemp10 : 0.0f);
			float fTemp11 = fRec15 + fRec11;
			float fTemp12 = fSlow37 * dsp->fRec4[1] + fSlow36 * dsp->fRec19[1];
			dsp->fRec19[0] = ((fabsf(fTemp12) > 1.1754944e-38f) ? fTemp12 : 0.0f);
			dsp->fVec5[dsp->IOTA0 & 32767] = 0.35355338f * dsp->fRec19[0] + 1e-20f;
			float fTemp13 = dsp->fVec5[(dsp->IOTA0 - dsp->iConst20) & 32767] - (fTemp3 + 0.6f * dsp->fRec17[1]);
			dsp->fVec6[dsp->IOTA0 & 8191] = fTemp13;
			float fTemp14 = dsp->fVec6[(dsp->IOTA0 - dsp->iConst21) & 8191];
			dsp->fRec17[0] = ((fabsf(fTemp14) > 1.1754944e-38f) ? fTemp14 : 0.0f);
			float fTemp15 = 0.6f * fTemp13;
			float fRec18 = ((fabsf(fTemp15) > 1.1754944e-38f) ? fTemp15 : 0.0f);
			float fTemp16 = fSlow45 * dsp->fRec8[1] + fSlow44 * dsp->fRec22[1];
			dsp->fRec22[0] = ((fabsf(fTemp16) > 1.1754944e-38f) ? fTemp16 : 0.0f);
			dsp->fVec7[dsp->IOTA0 & 32767] = 0.35355338f * dsp->fRec22[0] + 1e-20f;
			float fTemp17 = dsp->fVec7[(dsp->IOTA0 - dsp->iConst25) & 32767] - (fTemp3 + 0.6f * dsp->fRec20[1]);
			dsp->fVec8[dsp->IOTA0 & 4095] = fTemp17;
			float fTemp18 = dsp->fVec8[(dsp->IOTA0 - dsp->iConst26) & 4095];
			dsp->fRec20[0] = ((fabsf(fTemp18) > 1.1754944e-38f) ? fTemp18 : 0.0f);
			float fTemp19 = 0.6f * fTemp17;
			float fRec21 = ((fabsf(fTemp19) > 1.1754944e-38f) ? fTemp19 : 0.0f);
			float fTemp20 = fRec21 + fRec18 + fTemp11;
			float fTemp21 = fSlow53 * dsp->fRec3[1] + fSlow52 * dsp->fRec25[1];
			dsp->fRec25[0] = ((fabsf(fTemp21) > 1.1754944e-38f) ? fTemp21 : 0.0f);
			dsp->fVec9[dsp->IOTA0 & 65535] = 0.35355338f * dsp->fRec25[0] + 1e-20f;
			float fTemp22 = (float)(input1[i0]) - fSlow20 * (fSlow18 * dsp->fRec26[2] + fSlow16 * dsp->fRec26[1]);
			dsp->fRec26[0] = ((fabsf(fTemp22) > 1.1754944e-38f) ? fTemp22 : 0.0f);
			dsp->fVec10[dsp->IOTA0 & 2047] = fSlow21 * (dsp->fRec26[2] + (dsp->fRec26[0] - 2.0f * dsp->fRec26[1]));
			float fTemp23 = 0.3f * dsp->fVec10[(dsp->IOTA0 - dsp->iConst10) & 2047];
			float fTemp24 = fTemp23 + 0.6f * dsp->fRec23[1] + dsp->fVec9[(dsp->IOTA0 - dsp->iConst30) & 65535];
			dsp->fVec11[dsp->IOTA0 & 8191] = fTemp24;
			float fTemp25 = dsp->fVec11[(dsp->IOTA0 - dsp->iConst31) & 8191];
			dsp->fRec23[0] = ((fabsf(fTemp25) > 1.1754944e-38f) ? fTemp25 : 0.0f);
			float fTemp26 = 0.6f * fTemp24;
			float fRec24 = ((fabsf(-fTemp26) > 1.1754944e-38f) ? -fTemp26 : 0.0f);
			float fTemp27 = fSlow61 * dsp->fRec7[1] + fSlow60 * dsp->fRec29[1];
			dsp->fRec29[0] = ((fabsf(fTemp27) > 1.1754944e-38f) ? fTemp27 : 0.0f);
			dsp->fVec12[dsp->IOTA0 & 65535] = 0.35355338f * dsp->fRec29[0] + 1e-20f;
			float fTemp28 = dsp->fVec12[(dsp->IOTA0 - dsp->iConst35) & 65535] + fTemp23 + 0.6f * dsp->fRec27[1];
			dsp->fVec13[dsp->IOTA0 & 8191] = fTemp28;
			float fTemp29 = dsp->fVec13[(dsp->IOTA0 - dsp->iConst36) & 8191];
			dsp->fRec27[0] = ((fabsf(fTemp29) > 1.1754944e-38f) ? fTemp29 : 0.0f);
			float fTemp30 = 0.6f * fTemp28;
			float fRec28 = ((fabsf(-fTemp30) > 1.1754944e-38f) ? -fTemp30 : 0.0f);
			float fTemp31 = fSlow69 * dsp->fRec5[1] + fSlow68 * dsp->fRec32[1];
			dsp->fRec32[0] = ((fabsf(fTemp31) > 1.1754944e-38f) ? fTemp31 : 0.0f);
			dsp->fVec14[dsp->IOTA0 & 65535] = 0.35355338f * dsp->fRec32[0] + 1e-20f;
			float fTemp32 = 0.6f * dsp->fRec30[1] + dsp->fVec14[(dsp->IOTA0 - dsp->iConst40) & 65535];
			dsp->fVec15[dsp->IOTA0 & 8191] = fTemp32 - fTemp23;
			float fTemp33 = dsp->fVec15[(dsp->IOTA0 - dsp->iConst41) & 8191];
			dsp->fRec30[0] = ((fabsf(fTemp33) > 1.1754944e-38f) ? fTemp33 : 0.0f);
			float fTemp34 = 0.6f * (fTemp23 - fTemp32);
			float fRec31 = ((fabsf(fTemp34) > 1.1754944e-38f) ? fTemp34 : 0.0f);
			float fTemp35 = fSlow77 * dsp->fRec9[1] + fSlow76 * dsp->fRec35[1];
			dsp->fRec35[0] = ((fabsf(fTemp35) > 1.1754944e-38f) ? fTemp35 : 0.0f);
			dsp->fVec16[dsp->IOTA0 & 65535] = 0.35355338f * dsp->fRec35[0] + 1e-20f;
			float fTemp36 = 0.6f * dsp->fRec33[1] + dsp->fVec16[(dsp->IOTA0 - dsp->iConst45) & 65535];
			dsp->fVec17[dsp->IOTA0 & 4095] = fTemp36 - fTemp23;
			float fTemp37 = dsp->fVec17[(dsp->IOTA0 - dsp->iConst46) & 4095];
			dsp->fRec33[0] = ((fabsf(fTemp37) > 1.1754944e-38f) ? fTemp37 : 0.0f);
			float fTemp38 = 0.6f * (fTemp23 - fTemp36);
			float fRec34 = ((fabsf(fTemp38) > 1.1754944e-38f) ? fTemp38 : 0.0f);
			float fTemp39 = dsp->fRec33[1] + dsp->fRec30[1] + dsp->fRec27[1] + dsp->fRec23[1] + dsp->fRec20[1] + dsp->fRec17[1] + dsp->fRec10[1] + dsp->fRec14[1] + fRec34 + fRec31 + fRec28 + fRec24 + fTemp20;
			dsp->fRec2[0] = ((fabsf(fTemp39) > 1.1754944e-38f) ? fTemp39 : 0.0f);
			float fTemp40 = dsp->fRec20[1] + dsp->fRec17[1] + dsp->fRec10[1] + dsp->fRec14[1] + fTemp20 - (dsp->fRec33[1] + dsp->fRec30[1] + dsp->fRec27[1] + dsp->fRec23[1] + fRec34 + fRec31 + fRec24 + fRec28);
			dsp->fRec3[0] = ((fabsf(fTemp40) > 1.1754944e-38f) ? fTemp40 : 0.0f);
			float fTemp41 = fRec18 + fRec21;
			float fTemp42 = dsp->fRec27[1] + dsp->fRec23[1] + dsp->fRec10[1] + dsp->fRec14[1] + fRec28 + fRec24 + fTemp11 - (dsp->fRec33[1] + dsp->fRec30[1] + dsp->fRec20[1] + dsp->fRec17[1] + fRec34 + fRec31 + fTemp41);
			dsp->fRec4[0] = ((fabsf(fTemp42) > 1.1754944e-38f) ? fTemp42 : 0.0f);
			float fTemp43 = dsp->fRec33[1] + dsp->fRec30[1] + dsp->fRec10[1] + dsp->fRec14[1] + fRec34 + fRec31 + fTemp11 - (dsp->fRec27[1] + dsp->fRec23[1] + dsp->fRec20[1] + dsp->fRec17[1] + fRec28 + fRec24 + fTemp41);
			dsp->fRec5[0] = ((fabsf(fTemp43) > 1.1754944e-38f) ? fTemp43 : 0.0f);
			float fTemp44 = fRec11 + fRec21;
			float fTemp45 = fRec15 + fRec18;
			float fTemp46 = dsp->fRec30[1] + dsp->fRec23[1] + dsp->fRec17[1] + dsp->fRec14[1] + fRec31 + fRec24 + fTemp45 - (dsp->fRec33[1] + dsp->fRec27[1] + dsp->fRec20[1] + dsp->fRec10[1] + fRec34 + fRec28 + fTemp44);
			dsp->fRec6[0] = ((fabsf(fTemp46) > 1.1754944e-38f) ? fTemp46 : 0.0f);
			float fTemp47 = dsp->fRec33[1] + dsp->fRec27[1] + dsp->fRec17[1] + dsp->fRec14[1] + fRec34 + fRec28 + fTemp45 - (dsp->fRec30[1] + dsp->fRec23[1] + dsp->fRec20[1] + dsp->fRec10[1] + fRec31 + fRec24 + fTemp44);
			dsp->fRec7[0] = ((fabsf(fTemp47) > 1.1754944e-38f) ? fTemp47 : 0.0f);
			float fTemp48 = fRec11 + fRec18;
			float fTemp49 = fRec15 + fRec21;
			float fTemp50 = dsp->fRec33[1] + dsp->fRec23[1] + dsp->fRec20[1] + dsp->fRec14[1] + fRec34 + fRec24 + fTemp49 - (dsp->fRec30[1] + dsp->fRec27[1] + dsp->fRec17[1] + dsp->fRec10[1] + fRec31 + fRec28 + fTemp48);
			dsp->fRec8[0] = ((fabsf(fTemp50) > 1.1754944e-38f) ? fTemp50 : 0.0f);
			float fTemp51 = dsp->fRec30[1] + dsp->fRec27[1] + dsp->fRec20[1] + dsp->fRec14[1] + fRec31 + fRec28 + fTemp49 - (dsp->fRec33[1] + dsp->fRec23[1] + dsp->fRec17[1] + dsp->fRec10[1] + fRec34 + fRec24 + fTemp48);
			dsp->fRec9[0] = ((fabsf(fTemp51) > 1.1754944e-38f) ? fTemp51 : 0.0f);
			float fTemp52 = dsp->fRec3[0] + dsp->fRec4[0];
			dsp->fVec18[0] = fTemp52;
			float fTemp53 = fSlow78 * (0.37f * (fTemp52 + dsp->fVec18[1]) - fSlow3 * dsp->fRec1[1]);
			dsp->fRec1[0] = ((fabsf(fTemp53) > 1.1754944e-38f) ? fTemp53 : 0.0f);
			output0[i0] = (FAUSTFLOAT)(dsp->fRec1[0] * dsp->fRec0[0]);
			float fTemp54 = dsp->fRec3[0] - dsp->fRec4[0];
			dsp->fVec19[0] = fTemp54;
			float fTemp55 = fSlow78 * (0.37f * (fTemp54 + dsp->fVec19[1]) - fSlow3 * dsp->fRec36[1]);
			dsp->fRec36[0] = ((fabsf(fTemp55) > 1.1754944e-38f) ? fTemp55 : 0.0f);
			output1[i0] = (FAUSTFLOAT)(dsp->fRec0[0] * dsp->fRec36[0]);
			dsp->fRec0[1] = dsp->fRec0[0];
			dsp->fRec12[1] = dsp->fRec12[0];
			dsp->IOTA0 = dsp->IOTA0 + 1;
			dsp->fRec13[2] = dsp->fRec13[1];
			dsp->fRec13[1] = dsp->fRec13[0];
			dsp->fRec10[1] = dsp->fRec10[0];
			dsp->fRec16[1] = dsp->fRec16[0];
			dsp->fRec14[1] = dsp->fRec14[0];
			dsp->fRec19[1] = dsp->fRec19[0];
			dsp->fRec17[1] = dsp->fRec17[0];
			dsp->fRec22[1] = dsp->fRec22[0];
			dsp->fRec20[1] = dsp->fRec20[0];
			dsp->fRec25[1] = dsp->fRec25[0];
			dsp->fRec26[2] = dsp->fRec26[1];
			dsp->fRec26[1] = dsp->fRec26[0];
			dsp->fRec23[1] = dsp->fRec23[0];
			dsp->fRec29[1] = dsp->fRec29[0];
			dsp->fRec27[1] = dsp->fRec27[0];
			dsp->fRec32[1] = dsp->fRec32[0];
			dsp->fRec30[1] = dsp->fRec30[0];
			dsp->fRec35[1] = dsp->fRec35[0];
			dsp->fRec33[1] = dsp->fRec33[0];
			dsp->fRec2[1] = dsp->fRec2[0];
			dsp->fRec3[1] = dsp->fRec3[0];
			dsp->fRec4[1] = dsp->fRec4[0];
			dsp->fRec5[1] = dsp->fRec5[0];
			dsp->fRec6[1] = dsp->fRec6[0];
			dsp->fRec7[1] = dsp->fRec7[0];
			dsp->fRec8[1] = dsp->fRec8[0];
			dsp->fRec9[1] = dsp->fRec9[0];
			dsp->fVec18[1] = dsp->fVec18[0];
			dsp->fRec1[1] = dsp->fRec1[0];
			dsp->fVec19[1] = dsp->fVec19[0];
			dsp->fRec36[1] = dsp->fRec36[0];
		}
	}
}

#ifdef __cplusplus
}
#endif

#endif
