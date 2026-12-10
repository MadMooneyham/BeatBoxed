/* ------------------------------------------------------------
name: "bbvoice"
Code generated with Faust 2.81.10 (https://faust.grame.fr)
Compilation options: -lang c -ct 1 -cn bb_voice -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1
------------------------------------------------------------ */

#ifndef  __bb_voice_H__
#define  __bb_voice_H__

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

/* link with : "" */
#include <math.h>
#include <stdint.h>
#include <stdlib.h>

typedef struct {
	int iVec1[2];
	int iRec2[2];
} bb_voiceSIG0;

static bb_voiceSIG0* newbb_voiceSIG0() { return (bb_voiceSIG0*)calloc(1, sizeof(bb_voiceSIG0)); }
static void deletebb_voiceSIG0(bb_voiceSIG0* dsp) { free(dsp); }

int getNumInputsbb_voiceSIG0(bb_voiceSIG0* RESTRICT dsp) {
	return 0;
}
int getNumOutputsbb_voiceSIG0(bb_voiceSIG0* RESTRICT dsp) {
	return 1;
}

static void instanceInitbb_voiceSIG0(bb_voiceSIG0* dsp, int sample_rate) {
	/* C99 loop */
	{
		int l3;
		for (l3 = 0; l3 < 2; l3 = l3 + 1) {
			dsp->iVec1[l3] = 0;
		}
	}
	/* C99 loop */
	{
		int l4;
		for (l4 = 0; l4 < 2; l4 = l4 + 1) {
			dsp->iRec2[l4] = 0;
		}
	}
}

static void fillbb_voiceSIG0(bb_voiceSIG0* dsp, int count, float* table) {
	/* C99 loop */
	{
		int i1;
		for (i1 = 0; i1 < count; i1 = i1 + 1) {
			dsp->iVec1[0] = 1;
			dsp->iRec2[0] = (dsp->iVec1[1] + dsp->iRec2[1]) % 65536;
			table[i1] = sinf(9.58738e-05f * (float)(dsp->iRec2[0]));
			dsp->iVec1[1] = dsp->iVec1[0];
			dsp->iRec2[1] = dsp->iRec2[0];
		}
	}
}

static float ftbl0bb_voiceSIG0[65536];
static float bb_voice_faustpower4_f(float value) {
	return value * value * value * value;
}
static float bb_voice_faustpower3_f(float value) {
	return value * value * value;
}
static float bb_voice_faustpower2_f(float value) {
	return value * value;
}

#ifndef FAUSTCLASS 
#define FAUSTCLASS bb_voice
#endif

#ifdef __APPLE__ 
#define exp10f __exp10f
#define exp10 __exp10
#endif
static inline int max_i(int a, int b) { return (a > b) ? a : b; }
static inline int min_i(int a, int b) { return (a < b) ? a : b; }

typedef struct {
	FAUSTFLOAT fHslider0;
	int iVec0[3];
	FAUSTFLOAT fHslider1;
	int fSampleRate;
	float fConst0;
	float fConst1;
	float fRec0[2];
	FAUSTFLOAT fHslider2;
	FAUSTFLOAT fHslider3;
	float fRec1[2];
	float fConst2;
	FAUSTFLOAT fHslider4;
	float fVec2[2];
	FAUSTFLOAT fHslider5;
	int iVec3[2];
	FAUSTFLOAT fHslider6;
	FAUSTFLOAT fHslider7;
	float fConst3;
	int iRec5[2];
	FAUSTFLOAT fHslider8;
	FAUSTFLOAT fHslider9;
	float fRec4[2];
	float fConst4;
	float fRec3[2];
	FAUSTFLOAT fHslider10;
	FAUSTFLOAT fHslider11;
	FAUSTFLOAT fHslider12;
	FAUSTFLOAT fHslider13;
	float fRec7[2];
	float fRec6[2];
	FAUSTFLOAT fHslider14;
	FAUSTFLOAT fHslider15;
	FAUSTFLOAT fHslider16;
	FAUSTFLOAT fHslider17;
	float fRec9[2];
	float fRec8[2];
	FAUSTFLOAT fHslider18;
	FAUSTFLOAT fHslider19;
	FAUSTFLOAT fHslider20;
	float fConst5;
	FAUSTFLOAT fHslider21;
	float fConst6;
	float fRec10[2];
	FAUSTFLOAT fHslider22;
	FAUSTFLOAT fHslider23;
	FAUSTFLOAT fHslider24;
	FAUSTFLOAT fHslider25;
	float fRec17[2];
	FAUSTFLOAT fHslider26;
	FAUSTFLOAT fHslider27;
	FAUSTFLOAT fHslider28;
	FAUSTFLOAT fHslider29;
	float fConst7;
	FAUSTFLOAT fHslider30;
	FAUSTFLOAT fHslider31;
	int iRec18[2];
	FAUSTFLOAT fHslider32;
	FAUSTFLOAT fHslider33;
	int iRec19[2];
	FAUSTFLOAT fHslider34;
	FAUSTFLOAT fHslider35;
	FAUSTFLOAT fHslider36;
	FAUSTFLOAT fHslider37;
	float fRec20[2];
	float fVec4[2];
	float fVec5[2];
	int IOTA0;
	float fVec6[4096];
	float fConst8;
	FAUSTFLOAT fHslider38;
	float fConst9;
	float fConst10;
	FAUSTFLOAT fHslider39;
	FAUSTFLOAT fHslider40;
	FAUSTFLOAT fHslider41;
	float fRec21[2];
	FAUSTFLOAT fHslider42;
	float fRec23[2];
	float fVec7[2];
	float fVec8[2];
	float fVec9[4096];
	float fRec22[2];
	float fConst11;
	FAUSTFLOAT fHslider43;
	FAUSTFLOAT fHslider44;
	float fRec24[2];
	float fVec10[2];
	float fVec11[2];
	FAUSTFLOAT fHslider45;
	float fRec25[2];
	FAUSTFLOAT fHslider46;
	float fRec27[2];
	float fVec12[2];
	float fVec13[2];
	float fVec14[4096];
	float fRec26[2];
	FAUSTFLOAT fHslider47;
	float fRec28[2];
	float fVec15[2];
	float fVec16[2];
	FAUSTFLOAT fHslider48;
	FAUSTFLOAT fHslider49;
	float fRec12[2];
	float fRec13[2];
	float fRec14[2];
	float fRec15[2];
	float fRec16[2];
	FAUSTFLOAT fHslider50;
	float fConst12;
	float fRec11[2];
	FAUSTFLOAT fHslider51;
	FAUSTFLOAT fHslider52;
} bb_voice;

bb_voice* newbb_voice() { 
	bb_voice* dsp = (bb_voice*)calloc(1, sizeof(bb_voice));
	return dsp;
}

void deletebb_voice(bb_voice* dsp) { 
	free(dsp);
}

void metadatabb_voice(MetaGlue* m) { 
	m->declare(m->metaInterface, "basics.lib/name", "Faust Basic Element Library");
	m->declare(m->metaInterface, "basics.lib/version", "1.22.0");
	m->declare(m->metaInterface, "compile_options", "-lang c -ct 1 -cn bb_voice -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1");
	m->declare(m->metaInterface, "envelopes.lib/adsre:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "envelopes.lib/adsre:licence", "STK-4.3");
	m->declare(m->metaInterface, "envelopes.lib/author", "GRAME");
	m->declare(m->metaInterface, "envelopes.lib/copyright", "GRAME");
	m->declare(m->metaInterface, "envelopes.lib/license", "LGPL with exception");
	m->declare(m->metaInterface, "envelopes.lib/name", "Faust Envelope Library");
	m->declare(m->metaInterface, "envelopes.lib/version", "1.3.0");
	m->declare(m->metaInterface, "filename", "voice.dsp");
	m->declare(m->metaInterface, "filters.lib/highpass:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/highpass:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/lowpass0_highpass1", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/lowpass0_highpass1:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/name", "Faust Filters Library");
	m->declare(m->metaInterface, "filters.lib/pole:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/pole:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/pole:license", "MIT-style STK-4.3 license");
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
	m->declare(m->metaInterface, "name", "bbvoice");
	m->declare(m->metaInterface, "noises.lib/name", "Faust Noise Generator Library");
	m->declare(m->metaInterface, "noises.lib/version", "1.5.0");
	m->declare(m->metaInterface, "oscillators.lib/lf_sawpos:author", "Bart Brouns, revised by Stéphane Letz");
	m->declare(m->metaInterface, "oscillators.lib/lf_sawpos:licence", "STK-4.3");
	m->declare(m->metaInterface, "oscillators.lib/lf_triangle:author", "Bart Brouns");
	m->declare(m->metaInterface, "oscillators.lib/lf_triangle:licence", "STK-4.3");
	m->declare(m->metaInterface, "oscillators.lib/name", "Faust Oscillator Library");
	m->declare(m->metaInterface, "oscillators.lib/saw1:author", "Bart Brouns");
	m->declare(m->metaInterface, "oscillators.lib/saw1:licence", "STK-4.3");
	m->declare(m->metaInterface, "oscillators.lib/sawN:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "oscillators.lib/sawN:license", "STK-4.3");
	m->declare(m->metaInterface, "oscillators.lib/version", "1.6.0");
	m->declare(m->metaInterface, "platform.lib/name", "Generic Platform Library");
	m->declare(m->metaInterface, "platform.lib/version", "1.3.0");
	m->declare(m->metaInterface, "signals.lib/name", "Faust Signal Routing Library");
	m->declare(m->metaInterface, "signals.lib/version", "1.6.0");
	m->declare(m->metaInterface, "vaeffects.lib/moogLadder:author", "Dario Sanfilippo");
	m->declare(m->metaInterface, "vaeffects.lib/moogLadder:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "vaeffects.lib/name", "Faust Virtual Analog Filter Effect Library");
	m->declare(m->metaInterface, "vaeffects.lib/version", "1.4.0");
}

int getSampleRatebb_voice(bb_voice* RESTRICT dsp) {
	return dsp->fSampleRate;
}

int getNumInputsbb_voice(bb_voice* RESTRICT dsp) {
	return 0;
}
int getNumOutputsbb_voice(bb_voice* RESTRICT dsp) {
	return 2;
}

void classInitbb_voice(int sample_rate) {
	bb_voiceSIG0* sig0 = newbb_voiceSIG0();
	instanceInitbb_voiceSIG0(sig0, sample_rate);
	fillbb_voiceSIG0(sig0, 65536, ftbl0bb_voiceSIG0);
	deletebb_voiceSIG0(sig0);
}

void instanceResetUserInterfacebb_voice(bb_voice* dsp) {
	dsp->fHslider0 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider1 = (FAUSTFLOAT)(5.5f);
	dsp->fHslider2 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider3 = (FAUSTFLOAT)(0.5f);
	dsp->fHslider4 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider5 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider6 = (FAUSTFLOAT)(0.3f);
	dsp->fHslider7 = (FAUSTFLOAT)(0.002f);
	dsp->fHslider8 = (FAUSTFLOAT)(0.4f);
	dsp->fHslider9 = (FAUSTFLOAT)(0.3f);
	dsp->fHslider10 = (FAUSTFLOAT)(0.2f);
	dsp->fHslider11 = (FAUSTFLOAT)(0.002f);
	dsp->fHslider12 = (FAUSTFLOAT)(0.5f);
	dsp->fHslider13 = (FAUSTFLOAT)(0.8f);
	dsp->fHslider14 = (FAUSTFLOAT)(0.3f);
	dsp->fHslider15 = (FAUSTFLOAT)(0.001f);
	dsp->fHslider16 = (FAUSTFLOAT)(0.3f);
	dsp->fHslider17 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider18 = (FAUSTFLOAT)(1.0f);
	dsp->fHslider19 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider20 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider21 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider22 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider23 = (FAUSTFLOAT)(1.0f);
	dsp->fHslider24 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider25 = (FAUSTFLOAT)(4.4e+02f);
	dsp->fHslider26 = (FAUSTFLOAT)(0.5f);
	dsp->fHslider27 = (FAUSTFLOAT)(0.3f);
	dsp->fHslider28 = (FAUSTFLOAT)(2.0f);
	dsp->fHslider29 = (FAUSTFLOAT)(2e+03f);
	dsp->fHslider30 = (FAUSTFLOAT)(0.3f);
	dsp->fHslider31 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider32 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider33 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider34 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider35 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider36 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider37 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider38 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider39 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider40 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider41 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider42 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider43 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider44 = (FAUSTFLOAT)(0.5f);
	dsp->fHslider45 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider46 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider47 = (FAUSTFLOAT)(0.5f);
	dsp->fHslider48 = (FAUSTFLOAT)(1.0f);
	dsp->fHslider49 = (FAUSTFLOAT)(0.2f);
	dsp->fHslider50 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider51 = (FAUSTFLOAT)(0.5f);
	dsp->fHslider52 = (FAUSTFLOAT)(0.43f);
}

void instanceClearbb_voice(bb_voice* dsp) {
	/* C99 loop */
	{
		int l0;
		for (l0 = 0; l0 < 3; l0 = l0 + 1) {
			dsp->iVec0[l0] = 0;
		}
	}
	/* C99 loop */
	{
		int l1;
		for (l1 = 0; l1 < 2; l1 = l1 + 1) {
			dsp->fRec0[l1] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l2;
		for (l2 = 0; l2 < 2; l2 = l2 + 1) {
			dsp->fRec1[l2] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l5;
		for (l5 = 0; l5 < 2; l5 = l5 + 1) {
			dsp->fVec2[l5] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l6;
		for (l6 = 0; l6 < 2; l6 = l6 + 1) {
			dsp->iVec3[l6] = 0;
		}
	}
	/* C99 loop */
	{
		int l7;
		for (l7 = 0; l7 < 2; l7 = l7 + 1) {
			dsp->iRec5[l7] = 0;
		}
	}
	/* C99 loop */
	{
		int l8;
		for (l8 = 0; l8 < 2; l8 = l8 + 1) {
			dsp->fRec4[l8] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l9;
		for (l9 = 0; l9 < 2; l9 = l9 + 1) {
			dsp->fRec3[l9] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l10;
		for (l10 = 0; l10 < 2; l10 = l10 + 1) {
			dsp->fRec7[l10] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l11;
		for (l11 = 0; l11 < 2; l11 = l11 + 1) {
			dsp->fRec6[l11] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l12;
		for (l12 = 0; l12 < 2; l12 = l12 + 1) {
			dsp->fRec9[l12] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l13;
		for (l13 = 0; l13 < 2; l13 = l13 + 1) {
			dsp->fRec8[l13] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l14;
		for (l14 = 0; l14 < 2; l14 = l14 + 1) {
			dsp->fRec10[l14] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l15;
		for (l15 = 0; l15 < 2; l15 = l15 + 1) {
			dsp->fRec17[l15] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l16;
		for (l16 = 0; l16 < 2; l16 = l16 + 1) {
			dsp->iRec18[l16] = 0;
		}
	}
	/* C99 loop */
	{
		int l17;
		for (l17 = 0; l17 < 2; l17 = l17 + 1) {
			dsp->iRec19[l17] = 0;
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
			dsp->fVec4[l19] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l20;
		for (l20 = 0; l20 < 2; l20 = l20 + 1) {
			dsp->fVec5[l20] = 0.0f;
		}
	}
	dsp->IOTA0 = 0;
	/* C99 loop */
	{
		int l21;
		for (l21 = 0; l21 < 4096; l21 = l21 + 1) {
			dsp->fVec6[l21] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l22;
		for (l22 = 0; l22 < 2; l22 = l22 + 1) {
			dsp->fRec21[l22] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l23;
		for (l23 = 0; l23 < 2; l23 = l23 + 1) {
			dsp->fRec23[l23] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l24;
		for (l24 = 0; l24 < 2; l24 = l24 + 1) {
			dsp->fVec7[l24] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l25;
		for (l25 = 0; l25 < 2; l25 = l25 + 1) {
			dsp->fVec8[l25] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l26;
		for (l26 = 0; l26 < 4096; l26 = l26 + 1) {
			dsp->fVec9[l26] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l27;
		for (l27 = 0; l27 < 2; l27 = l27 + 1) {
			dsp->fRec22[l27] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l28;
		for (l28 = 0; l28 < 2; l28 = l28 + 1) {
			dsp->fRec24[l28] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l29;
		for (l29 = 0; l29 < 2; l29 = l29 + 1) {
			dsp->fVec10[l29] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l30;
		for (l30 = 0; l30 < 2; l30 = l30 + 1) {
			dsp->fVec11[l30] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l31;
		for (l31 = 0; l31 < 2; l31 = l31 + 1) {
			dsp->fRec25[l31] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l32;
		for (l32 = 0; l32 < 2; l32 = l32 + 1) {
			dsp->fRec27[l32] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l33;
		for (l33 = 0; l33 < 2; l33 = l33 + 1) {
			dsp->fVec12[l33] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l34;
		for (l34 = 0; l34 < 2; l34 = l34 + 1) {
			dsp->fVec13[l34] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l35;
		for (l35 = 0; l35 < 4096; l35 = l35 + 1) {
			dsp->fVec14[l35] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l36;
		for (l36 = 0; l36 < 2; l36 = l36 + 1) {
			dsp->fRec26[l36] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l37;
		for (l37 = 0; l37 < 2; l37 = l37 + 1) {
			dsp->fRec28[l37] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l38;
		for (l38 = 0; l38 < 2; l38 = l38 + 1) {
			dsp->fVec15[l38] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l39;
		for (l39 = 0; l39 < 2; l39 = l39 + 1) {
			dsp->fVec16[l39] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l40;
		for (l40 = 0; l40 < 2; l40 = l40 + 1) {
			dsp->fRec12[l40] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l41;
		for (l41 = 0; l41 < 2; l41 = l41 + 1) {
			dsp->fRec13[l41] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l42;
		for (l42 = 0; l42 < 2; l42 = l42 + 1) {
			dsp->fRec14[l42] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l43;
		for (l43 = 0; l43 < 2; l43 = l43 + 1) {
			dsp->fRec15[l43] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l44;
		for (l44 = 0; l44 < 2; l44 = l44 + 1) {
			dsp->fRec16[l44] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l45;
		for (l45 = 0; l45 < 2; l45 = l45 + 1) {
			dsp->fRec11[l45] = 0.0f;
		}
	}
}

void instanceConstantsbb_voice(bb_voice* dsp, int sample_rate) {
	dsp->fSampleRate = sample_rate;
	dsp->fConst0 = fminf(1.92e+05f, fmaxf(1.0f, (float)(dsp->fSampleRate)));
	dsp->fConst1 = 1.0f / dsp->fConst0;
	dsp->fConst2 = expf(-(1.25e+03f / dsp->fConst0));
	dsp->fConst3 = 3.0f * dsp->fConst0;
	dsp->fConst4 = 1.0f - dsp->fConst2;
	dsp->fConst5 = expf(-(666.6667f / dsp->fConst0));
	dsp->fConst6 = 1.0f - dsp->fConst5;
	dsp->fConst7 = 6.2831855f / dsp->fConst0;
	dsp->fConst8 = 0.5f * dsp->fConst0;
	dsp->fConst9 = bb_voice_faustpower2_f(dsp->fConst0);
	dsp->fConst10 = 0.041666668f * dsp->fConst9;
	dsp->fConst11 = 4.0f / dsp->fConst0;
	dsp->fConst12 = 3.1415927f / dsp->fConst0;
}
	
void instanceInitbb_voice(bb_voice* dsp, int sample_rate) {
	instanceConstantsbb_voice(dsp, sample_rate);
	instanceResetUserInterfacebb_voice(dsp);
	instanceClearbb_voice(dsp);
}

void initbb_voice(bb_voice* dsp, int sample_rate) {
	classInitbb_voice(sample_rate);
	instanceInitbb_voice(dsp, sample_rate);
}

void buildUserInterfacebb_voice(bb_voice* dsp, UIGlue* ui_interface) {
	ui_interface->openVerticalBox(ui_interface->uiInterface, "bbvoice");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "aenv_attack", &dsp->fHslider11, (FAUSTFLOAT)0.002f, (FAUSTFLOAT)0.0005f, (FAUSTFLOAT)1e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "aenv_decay", &dsp->fHslider12, (FAUSTFLOAT)0.5f, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)2e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "aenv_release", &dsp->fHslider10, (FAUSTFLOAT)0.2f, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)2e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "aenv_sustain", &dsp->fHslider13, (FAUSTFLOAT)0.8f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "amp_velocity", &dsp->fHslider51, (FAUSTFLOAT)0.5f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "bass_comp", &dsp->fHslider31, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "choke", &dsp->fHslider21, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "cutoff", &dsp->fHslider29, (FAUSTFLOAT)2e+03f, (FAUSTFLOAT)16.0f, (FAUSTFLOAT)2e+04f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "drive", &dsp->fHslider49, (FAUSTFLOAT)0.2f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "fenv_amount", &dsp->fHslider28, (FAUSTFLOAT)2.0f, (FAUSTFLOAT)-8.0f, (FAUSTFLOAT)8.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "fenv_attack", &dsp->fHslider7, (FAUSTFLOAT)0.002f, (FAUSTFLOAT)0.0005f, (FAUSTFLOAT)1e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "fenv_decay", &dsp->fHslider8, (FAUSTFLOAT)0.4f, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)2e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "fenv_release", &dsp->fHslider6, (FAUSTFLOAT)0.3f, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)2e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "fenv_sustain", &dsp->fHslider9, (FAUSTFLOAT)0.3f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "fenv_velocity", &dsp->fHslider27, (FAUSTFLOAT)0.3f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "freq", &dsp->fHslider25, (FAUSTFLOAT)4.4e+02f, (FAUSTFLOAT)8.0f, (FAUSTFLOAT)2e+04f, (FAUSTFLOAT)0.001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "gate", &dsp->fHslider5, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "glide", &dsp->fHslider24, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)5.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "hpf", &dsp->fHslider50, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)2e+03f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "key_track", &dsp->fHslider26, (FAUSTFLOAT)0.5f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "lfo1_delay", &dsp->fHslider33, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)5.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "lfo1_fade", &dsp->fHslider34, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)5.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "lfo1_pwm", &dsp->fHslider43, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "lfo1_rate", &dsp->fHslider1, (FAUSTFLOAT)5.5f, (FAUSTFLOAT)0.01f, (FAUSTFLOAT)5e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "lfo2_cutoff", &dsp->fHslider22, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)-4.0f, (FAUSTFLOAT)4.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "lfo2_rate", &dsp->fHslider3, (FAUSTFLOAT)0.5f, (FAUSTFLOAT)0.01f, (FAUSTFLOAT)5e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "lfo2_shape", &dsp->fHslider2, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)7.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "menv_attack", &dsp->fHslider15, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)0.0005f, (FAUSTFLOAT)1e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "menv_decay", &dsp->fHslider16, (FAUSTFLOAT)0.3f, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)2e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "menv_pitch2", &dsp->fHslider39, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)-48.0f, (FAUSTFLOAT)48.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "menv_release", &dsp->fHslider14, (FAUSTFLOAT)0.3f, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)2e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "menv_sustain", &dsp->fHslider17, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "mod1_amount", &dsp->fHslider20, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)-1.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "mod1_dst", &dsp->fHslider19, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)21.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "mod1_src", &dsp->fHslider0, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)11.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "noise_level", &dsp->fHslider32, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc1_fine", &dsp->fHslider36, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)-1e+02f, (FAUSTFLOAT)1e+02f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc1_level", &dsp->fHslider48, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc1_pw", &dsp->fHslider47, (FAUSTFLOAT)0.5f, (FAUSTFLOAT)0.02f, (FAUSTFLOAT)0.98f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc1_semi", &dsp->fHslider37, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)-24.0f, (FAUSTFLOAT)24.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc1_shape", &dsp->fHslider46, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc2_fine", &dsp->fHslider40, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)-1e+02f, (FAUSTFLOAT)1e+02f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc2_level", &dsp->fHslider45, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc2_pw", &dsp->fHslider44, (FAUSTFLOAT)0.5f, (FAUSTFLOAT)0.02f, (FAUSTFLOAT)0.98f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc2_semi", &dsp->fHslider41, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)-24.0f, (FAUSTFLOAT)24.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc2_shape", &dsp->fHslider42, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "resonance", &dsp->fHslider30, (FAUSTFLOAT)0.3f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "snap", &dsp->fHslider23, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "sub_level", &dsp->fHslider38, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "trig", &dsp->fHslider4, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1e+09f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "vel", &dsp->fHslider18, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "vibrato", &dsp->fHslider35, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)2.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "volume", &dsp->fHslider52, (FAUSTFLOAT)0.43f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->closeBox(ui_interface->uiInterface);
}

void computebb_voice(bb_voice* dsp, int count, FAUSTFLOAT** RESTRICT inputs, FAUSTFLOAT** RESTRICT outputs) {
	FAUSTFLOAT* output0 = outputs[0];
	FAUSTFLOAT* output1 = outputs[1];
	int iSlow0 = (int)((float)(dsp->fHslider0));
	int iSlow1 = iSlow0 >= 4;
	int iSlow2 = iSlow0 >= 2;
	int iSlow3 = iSlow0 >= 1;
	float fSlow4 = dsp->fConst1 * (float)(dsp->fHslider1);
	int iSlow5 = iSlow0 >= 3;
	int iSlow6 = (float)(dsp->fHslider2) > 0.5f;
	float fSlow7 = dsp->fConst1 * (float)(dsp->fHslider3);
	float fSlow8 = (float)(dsp->fHslider4);
	float fSlow9 = (float)(dsp->fHslider5);
	float fSlow10 = (float)(dsp->fHslider6);
	float fSlow11 = (float)(dsp->fHslider7);
	int iSlow12 = (int)(dsp->fConst3 * fSlow11);
	float fSlow13 = (float)(dsp->fHslider8);
	float fSlow14 = 3.0f * fSlow11;
	float fSlow15 = (float)(dsp->fHslider9);
	int iSlow16 = iSlow0 >= 6;
	int iSlow17 = iSlow0 >= 5;
	float fSlow18 = (float)(dsp->fHslider10);
	float fSlow19 = (float)(dsp->fHslider11);
	int iSlow20 = (int)(dsp->fConst3 * fSlow19);
	float fSlow21 = (float)(dsp->fHslider12);
	float fSlow22 = 3.0f * fSlow19;
	float fSlow23 = (float)(dsp->fHslider13);
	float fSlow24 = (float)(dsp->fHslider14);
	float fSlow25 = (float)(dsp->fHslider15);
	int iSlow26 = (int)(dsp->fConst3 * fSlow25);
	float fSlow27 = (float)(dsp->fHslider16);
	float fSlow28 = 3.0f * fSlow25;
	float fSlow29 = (float)(dsp->fHslider17);
	float fSlow30 = (float)(dsp->fHslider18);
	int iSlow31 = (int)((float)(dsp->fHslider19));
	float fSlow32 = (float)(dsp->fHslider20);
	float fSlow33 = fSlow32 * (float)(iSlow31 == 21);
	float fSlow34 = dsp->fConst6 * (float)(dsp->fHslider21);
	float fSlow35 = 8.0f * fSlow32 * (float)(iSlow31 == 13);
	float fSlow36 = (float)(dsp->fHslider22);
	int iSlow37 = (float)(dsp->fHslider23) > 0.5f;
	float fSlow38 = 0.3f * (float)(dsp->fHslider24);
	int iSlow39 = fabsf(fSlow38) < 1.1920929e-07f;
	float fSlow40 = ((iSlow39) ? 0.0f : expf(-(dsp->fConst1 / ((iSlow39) ? 1.0f : fSlow38))));
	float fSlow41 = (float)(dsp->fHslider25);
	float fSlow42 = fSlow41 * (1.0f - fSlow40);
	float fSlow43 = 1.442695f * (float)(dsp->fHslider26);
	float fSlow44 = 1.0f - fSlow30;
	float fSlow45 = (float)(dsp->fHslider28) * (1.0f - (float)(dsp->fHslider27) * fSlow44);
	float fSlow46 = (float)(dsp->fHslider29);
	float fSlow47 = fSlow32 * (float)(iSlow31 == 14);
	float fSlow48 = (float)(dsp->fHslider30);
	float fSlow49 = 3.2931433f * (float)(dsp->fHslider31);
	float fSlow50 = 4.656613e-10f * (float)(dsp->fHslider32);
	float fSlow51 = (float)(iSlow31 == 1);
	float fSlow52 = 24.0f * fSlow32 * ((float)(iSlow31 == 2) + fSlow51);
	float fSlow53 = (float)(dsp->fHslider33);
	float fSlow54 = 1.0f / fmaxf(0.001f, (float)(dsp->fHslider34));
	float fSlow55 = (float)(dsp->fHslider35);
	float fSlow56 = (float)(dsp->fHslider37) + 0.01f * (float)(dsp->fHslider36);
	float fSlow57 = dsp->fConst10 * (float)(dsp->fHslider38);
	float fSlow58 = (float)(dsp->fHslider39);
	float fSlow59 = 24.0f * fSlow32 * (fSlow51 + (float)(iSlow31 == 3));
	float fSlow60 = (float)(dsp->fHslider41) + 0.01f * (float)(dsp->fHslider40);
	float fSlow61 = (float)(dsp->fHslider42);
	float fSlow62 = fmaxf(0.0f, 1.0f - fabsf(-(3.0f * (1.0f - fSlow61))));
	float fSlow63 = 3.0f * fSlow61;
	float fSlow64 = dsp->fConst11 * fmaxf(0.0f, 1.0f - fabsf(fSlow63 + -2.0f));
	float fSlow65 = 0.5f * fSlow32 * (float)(iSlow31 == 5);
	float fSlow66 = 0.45f * (float)(dsp->fHslider43);
	float fSlow67 = (float)(dsp->fHslider44);
	float fSlow68 = 0.083333336f * fmaxf(0.0f, 1.0f - fabsf(fSlow63 + -1.0f));
	float fSlow69 = 0.041666668f * fmaxf(0.0f, 1.0f - fabsf(fSlow63));
	float fSlow70 = (float)(dsp->fHslider45);
	float fSlow71 = (float)(dsp->fHslider46);
	float fSlow72 = fmaxf(0.0f, 1.0f - fabsf(-(3.0f * (1.0f - fSlow71))));
	float fSlow73 = 3.0f * fSlow71;
	float fSlow74 = dsp->fConst11 * fmaxf(0.0f, 1.0f - fabsf(fSlow73 + -2.0f));
	float fSlow75 = 0.5f * fSlow32 * (float)(iSlow31 == 4);
	float fSlow76 = (float)(dsp->fHslider47);
	float fSlow77 = 0.083333336f * fmaxf(0.0f, 1.0f - fabsf(fSlow73 + -1.0f));
	float fSlow78 = 0.041666668f * fmaxf(0.0f, 1.0f - fabsf(fSlow73));
	float fSlow79 = (float)(dsp->fHslider48);
	float fSlow80 = (float)(dsp->fHslider49);
	float fSlow81 = 0.5f * (6.0f * fSlow80 + 1.0f);
	float fSlow82 = 2.0f / (3.0f * fSlow80 + 1.0f);
	float fSlow83 = 1.0f / tanf(dsp->fConst12 * fmaxf(1e+01f, (float)(dsp->fHslider50)));
	float fSlow84 = 1.0f - fSlow83;
	float fSlow85 = 1.0f / (fSlow83 + 1.0f);
	float fSlow86 = (float)(dsp->fHslider52) * (1.0f - (float)(dsp->fHslider51) * fSlow44);
	/* C99 loop */
	{
		int i0;
		for (i0 = 0; i0 < count; i0 = i0 + 1) {
			dsp->iVec0[0] = 1;
			int iTemp0 = 1 - dsp->iVec0[1];
			float fTemp1 = ((iTemp0) ? 0.0f : fSlow4 + dsp->fRec0[1]);
			float fTemp2 = fTemp1 - floorf(fTemp1);
			dsp->fRec0[0] = ((fabsf(fTemp2) > 1.1754944e-38f) ? fTemp2 : 0.0f);
			float fTemp3 = 2.0f * (1.0f - fabsf(2.0f * dsp->fRec0[0] + -1.0f)) + -1.0f;
			float fTemp4 = ((iTemp0) ? 0.0f : fSlow7 + dsp->fRec1[1]);
			float fTemp5 = fTemp4 - floorf(fTemp4);
			dsp->fRec1[0] = ((fabsf(fTemp5) > 1.1754944e-38f) ? fTemp5 : 0.0f);
			float fTemp6 = ((iSlow6) ? ftbl0bb_voiceSIG0[max_i(0, min_i((int)(65536.0f * dsp->fRec1[0]), 65535))] : 2.0f * (1.0f - fabsf(2.0f * dsp->fRec1[0] + -1.0f)) + -1.0f);
			dsp->fVec2[0] = fSlow8;
			int iTemp7 = (fSlow9 * (float)(fSlow8 == dsp->fVec2[1])) > 0.0f;
			dsp->iVec3[0] = iTemp7;
			int iTemp8 = iTemp7 - dsp->iVec3[1];
			int iTemp9 = iTemp8 * (iTemp8 > 0);
			dsp->iRec5[0] = iTemp7 * (dsp->iRec5[1] + 1);
			int iTemp10 = (dsp->iRec5[0] < iSlow12) | iTemp9;
			float fTemp11 = 0.1447178f * ((iTemp7) ? ((iTemp10) ? fSlow14 : fSlow13) : fSlow10);
			int iTemp12 = fabsf(fTemp11) < 1.1920929e-07f;
			float fTemp13 = ((iTemp12) ? 0.0f : expf(-(dsp->fConst1 / ((iTemp12) ? 1.0f : fTemp11))));
			float fTemp14 = (float)(iTemp7);
			float fTemp15 = (1.0f - fTemp13) * ((iTemp7) ? ((iTemp10) ? fTemp14 : fSlow15 * fTemp14) : 0.0f) + fTemp13 * dsp->fRec4[1];
			dsp->fRec4[0] = ((fabsf(fTemp15) > 1.1754944e-38f) ? fTemp15 : 0.0f);
			float fTemp16 = dsp->fConst4 * dsp->fRec4[0] + dsp->fConst2 * dsp->fRec3[1];
			dsp->fRec3[0] = ((fabsf(fTemp16) > 1.1754944e-38f) ? fTemp16 : 0.0f);
			int iTemp17 = (dsp->iRec5[0] < iSlow20) | iTemp9;
			float fTemp18 = 0.1447178f * ((iTemp7) ? ((iTemp17) ? fSlow22 : fSlow21) : fSlow18);
			int iTemp19 = fabsf(fTemp18) < 1.1920929e-07f;
			float fTemp20 = ((iTemp19) ? 0.0f : expf(-(dsp->fConst1 / ((iTemp19) ? 1.0f : fTemp18))));
			float fTemp21 = (1.0f - fTemp20) * ((iTemp7) ? ((iTemp17) ? fTemp14 : fSlow23 * fTemp14) : 0.0f) + fTemp20 * dsp->fRec7[1];
			dsp->fRec7[0] = ((fabsf(fTemp21) > 1.1754944e-38f) ? fTemp21 : 0.0f);
			float fTemp22 = dsp->fConst4 * dsp->fRec7[0] + dsp->fConst2 * dsp->fRec6[1];
			dsp->fRec6[0] = ((fabsf(fTemp22) > 1.1754944e-38f) ? fTemp22 : 0.0f);
			int iTemp23 = (dsp->iRec5[0] < iSlow26) | iTemp9;
			float fTemp24 = 0.1447178f * ((iTemp7) ? ((iTemp23) ? fSlow28 : fSlow27) : fSlow24);
			int iTemp25 = fabsf(fTemp24) < 1.1920929e-07f;
			float fTemp26 = ((iTemp25) ? 0.0f : expf(-(dsp->fConst1 / ((iTemp25) ? 1.0f : fTemp24))));
			float fTemp27 = (1.0f - fTemp26) * ((iTemp7) ? ((iTemp23) ? fTemp14 : fSlow29 * fTemp14) : 0.0f) + fTemp26 * dsp->fRec9[1];
			dsp->fRec9[0] = ((fabsf(fTemp27) > 1.1754944e-38f) ? fTemp27 : 0.0f);
			float fTemp28 = dsp->fConst4 * dsp->fRec9[0] + dsp->fConst2 * dsp->fRec8[1];
			dsp->fRec8[0] = ((fabsf(fTemp28) > 1.1754944e-38f) ? fTemp28 : 0.0f);
			float fTemp29 = ((iSlow1) ? ((iSlow16) ? fSlow30 : ((iSlow17) ? dsp->fRec8[0] : dsp->fRec6[0])) : ((iSlow2) ? ((iSlow5) ? dsp->fRec3[0] : fTemp6) : ((iSlow3) ? fTemp3 : 0.0f)));
			float fTemp30 = fSlow34 + dsp->fConst5 * dsp->fRec10[1];
			dsp->fRec10[0] = ((fabsf(fTemp30) > 1.1754944e-38f) ? fTemp30 : 0.0f);
			float fTemp31 = ((iSlow37) ? fSlow41 : fSlow42 + fSlow40 * dsp->fRec17[1]);
			dsp->fRec17[0] = ((fabsf(fTemp31) > 1.1754944e-38f) ? fTemp31 : 0.0f);
			float fTemp32 = tanf(dsp->fConst7 * powf(1e+01f, log10f(0.5f * fmaxf(2e+01f, fminf(1.8e+04f, fSlow46 * powf(2.0f, fSlow45 * dsp->fRec3[0] + fSlow43 * logf(0.0038221916f * dsp->fRec17[0]) + fSlow36 * fTemp6 + fSlow35 * fTemp29))))));
			float fTemp33 = fTemp32 + 1.0f;
			float fTemp34 = powf(fmaxf(0.0f, fminf(1.0f, fSlow48 + fSlow47 * fTemp29)), 1.5f);
			float fTemp35 = 2e+01f * fTemp34 + -0.00010678119f;
			dsp->iRec18[0] = 1103515245 * dsp->iRec18[1] + 12345;
			dsp->iRec19[0] = iTemp7 * (dsp->iRec19[1] + 1);
			float fTemp36 = fSlow55 * fTemp3 * fmaxf(0.0f, fminf(1.0f, fSlow54 * (dsp->fConst1 * (float)(dsp->iRec19[0]) - fSlow53)));
			float fTemp37 = powf(2.0f, 0.083333336f * (fSlow56 + fTemp36 + fSlow52 * fTemp29));
			float fTemp38 = dsp->fRec17[0] * fTemp37;
			float fTemp39 = fmaxf(0.5f * fTemp38, 23.44895f);
			float fTemp40 = fmaxf(2e+01f, fabsf(fTemp39));
			float fTemp41 = ((iTemp0) ? 0.0f : dsp->fRec20[1] + dsp->fConst1 * fTemp40);
			float fTemp42 = fTemp41 - floorf(fTemp41);
			dsp->fRec20[0] = ((fabsf(fTemp42) > 1.1754944e-38f) ? fTemp42 : 0.0f);
			float fTemp43 = 2.0f * dsp->fRec20[0];
			float fTemp44 = bb_voice_faustpower3_f(fTemp43 + -1.0f);
			dsp->fVec4[0] = fTemp44 + (1.0f - fTemp43);
			float fTemp45 = (fTemp44 + (1.0f - (fTemp43 + dsp->fVec4[1]))) / fTemp40;
			dsp->fVec5[0] = fTemp45;
			float fTemp46 = (float)(dsp->iVec0[2]);
			float fTemp47 = fTemp46 * (fTemp45 - dsp->fVec5[1]) / fTemp40;
			dsp->fVec6[dsp->IOTA0 & 4095] = fTemp47;
			float fTemp48 = fmaxf(0.0f, fminf(2047.0f, dsp->fConst8 / fTemp39));
			int iTemp49 = (int)(fTemp48);
			float fTemp50 = floorf(fTemp48);
			float fTemp51 = powf(2.0f, 0.083333336f * (fSlow60 + fSlow59 * fTemp29 + fSlow58 * dsp->fRec8[0] + fTemp36));
			float fTemp52 = dsp->fRec17[0] * fTemp51;
			float fTemp53 = ((iTemp0) ? 0.0f : dsp->fConst1 * fTemp52 + dsp->fRec21[1]);
			float fTemp54 = fTemp53 - floorf(fTemp53);
			dsp->fRec21[0] = ((fabsf(fTemp54) > 1.1754944e-38f) ? fTemp54 : 0.0f);
			float fTemp55 = fmaxf(fTemp52, 23.44895f);
			float fTemp56 = fmaxf(2e+01f, fabsf(fTemp55));
			float fTemp57 = ((iTemp0) ? 0.0f : dsp->fRec23[1] + dsp->fConst1 * fTemp56);
			float fTemp58 = fTemp57 - floorf(fTemp57);
			dsp->fRec23[0] = ((fabsf(fTemp58) > 1.1754944e-38f) ? fTemp58 : 0.0f);
			float fTemp59 = 2.0f * dsp->fRec23[0];
			float fTemp60 = bb_voice_faustpower3_f(fTemp59 + -1.0f);
			dsp->fVec7[0] = fTemp60 + (1.0f - fTemp59);
			float fTemp61 = (fTemp60 + (1.0f - (fTemp59 + dsp->fVec7[1]))) / fTemp56;
			dsp->fVec8[0] = fTemp61;
			float fTemp62 = fTemp46 * (fTemp61 - dsp->fVec8[1]) / fTemp56;
			dsp->fVec9[dsp->IOTA0 & 4095] = fTemp62;
			float fTemp63 = fmaxf(0.0f, fminf(2047.0f, dsp->fConst8 / fTemp55));
			int iTemp64 = (int)(fTemp63);
			float fTemp65 = floorf(fTemp63);
			float fTemp66 = 0.999f * dsp->fRec22[1] + dsp->fConst10 * (fTemp62 - dsp->fVec9[(dsp->IOTA0 - iTemp64) & 4095] * (fTemp65 + (1.0f - fTemp63)) - (fTemp63 - fTemp65) * dsp->fVec9[(dsp->IOTA0 - (iTemp64 + 1)) & 4095]);
			dsp->fRec22[0] = ((fabsf(fTemp66) > 1.1754944e-38f) ? fTemp66 : 0.0f);
			float fTemp67 = fSlow66 * fTemp3;
			float fTemp68 = fmaxf(0.0f, fminf(2047.0f, dsp->fConst0 * (fmaxf(0.05f, fminf(0.95f, fSlow67 + fTemp67 + fSlow65 * fTemp29)) / fTemp55)));
			int iTemp69 = (int)(fTemp68);
			float fTemp70 = floorf(fTemp68);
			float fTemp71 = fmaxf(2e+01f, fabsf(fTemp52));
			float fTemp72 = ((iTemp0) ? 0.0f : dsp->fRec24[1] + dsp->fConst1 * fTemp71);
			float fTemp73 = fTemp72 - floorf(fTemp72);
			dsp->fRec24[0] = ((fabsf(fTemp73) > 1.1754944e-38f) ? fTemp73 : 0.0f);
			float fTemp74 = 2.0f * dsp->fRec24[0];
			float fTemp75 = bb_voice_faustpower3_f(fTemp74 + -1.0f);
			dsp->fVec10[0] = fTemp75 + (1.0f - fTemp74);
			float fTemp76 = (fTemp75 + (1.0f - (fTemp74 + dsp->fVec10[1]))) / fTemp71;
			dsp->fVec11[0] = fTemp76;
			float fTemp77 = ((iTemp0) ? 0.0f : dsp->fConst1 * fTemp38 + dsp->fRec25[1]);
			float fTemp78 = fTemp77 - floorf(fTemp77);
			dsp->fRec25[0] = ((fabsf(fTemp78) > 1.1754944e-38f) ? fTemp78 : 0.0f);
			float fTemp79 = fmaxf(fTemp38, 23.44895f);
			float fTemp80 = fmaxf(2e+01f, fabsf(fTemp79));
			float fTemp81 = ((iTemp0) ? 0.0f : dsp->fRec27[1] + dsp->fConst1 * fTemp80);
			float fTemp82 = fTemp81 - floorf(fTemp81);
			dsp->fRec27[0] = ((fabsf(fTemp82) > 1.1754944e-38f) ? fTemp82 : 0.0f);
			float fTemp83 = 2.0f * dsp->fRec27[0];
			float fTemp84 = bb_voice_faustpower3_f(fTemp83 + -1.0f);
			dsp->fVec12[0] = fTemp84 + (1.0f - fTemp83);
			float fTemp85 = (fTemp84 + (1.0f - (fTemp83 + dsp->fVec12[1]))) / fTemp80;
			dsp->fVec13[0] = fTemp85;
			float fTemp86 = fTemp46 * (fTemp85 - dsp->fVec13[1]) / fTemp80;
			dsp->fVec14[dsp->IOTA0 & 4095] = fTemp86;
			float fTemp87 = fmaxf(0.0f, fminf(2047.0f, dsp->fConst8 / fTemp79));
			int iTemp88 = (int)(fTemp87);
			float fTemp89 = floorf(fTemp87);
			float fTemp90 = 0.999f * dsp->fRec26[1] + dsp->fConst10 * (fTemp86 - dsp->fVec14[(dsp->IOTA0 - iTemp88) & 4095] * (fTemp89 + (1.0f - fTemp87)) - (fTemp87 - fTemp89) * dsp->fVec14[(dsp->IOTA0 - (iTemp88 + 1)) & 4095]);
			dsp->fRec26[0] = ((fabsf(fTemp90) > 1.1754944e-38f) ? fTemp90 : 0.0f);
			float fTemp91 = fmaxf(0.0f, fminf(2047.0f, dsp->fConst0 * (fmaxf(0.05f, fminf(0.95f, fSlow76 + fTemp67 + fSlow75 * fTemp29)) / fTemp79)));
			int iTemp92 = (int)(fTemp91);
			float fTemp93 = floorf(fTemp91);
			float fTemp94 = fmaxf(2e+01f, fabsf(fTemp38));
			float fTemp95 = ((iTemp0) ? 0.0f : dsp->fRec28[1] + dsp->fConst1 * fTemp94);
			float fTemp96 = fTemp95 - floorf(fTemp95);
			dsp->fRec28[0] = ((fabsf(fTemp96) > 1.1754944e-38f) ? fTemp96 : 0.0f);
			float fTemp97 = 2.0f * dsp->fRec28[0];
			float fTemp98 = bb_voice_faustpower3_f(fTemp97 + -1.0f);
			dsp->fVec15[0] = fTemp98 + (1.0f - fTemp97);
			float fTemp99 = (fTemp98 + (1.0f - (fTemp97 + dsp->fVec15[1]))) / fTemp94;
			dsp->fVec16[0] = fTemp99;
			float fTemp100 = fTemp32 * ((fSlow82 * tanhf(fSlow81 * (fSlow79 * (dsp->fConst9 * (fSlow78 * (fTemp46 * (fTemp99 - dsp->fVec16[1]) / fTemp94) + fSlow77 * (fTemp86 - dsp->fVec14[(dsp->IOTA0 - iTemp92) & 4095] * (fTemp93 + (1.0f - fTemp91)) - (fTemp91 - fTemp93) * dsp->fVec14[(dsp->IOTA0 - (iTemp92 + 1)) & 4095])) + fSlow74 * dsp->fRec17[0] * dsp->fRec26[0] * fTemp37 + fSlow72 * ftbl0bb_voiceSIG0[max_i(0, min_i((int)(65536.0f * dsp->fRec25[0]), 65535))]) + fSlow70 * (dsp->fConst9 * (fSlow69 * (fTemp46 * (fTemp76 - dsp->fVec11[1]) / fTemp71) + fSlow68 * (fTemp62 - dsp->fVec9[(dsp->IOTA0 - iTemp69) & 4095] * (fTemp70 + (1.0f - fTemp68)) - (fTemp68 - fTemp70) * dsp->fVec9[(dsp->IOTA0 - (iTemp69 + 1)) & 4095])) + fSlow64 * dsp->fRec17[0] * dsp->fRec22[0] * fTemp51 + fSlow62 * ftbl0bb_voiceSIG0[max_i(0, min_i((int)(65536.0f * dsp->fRec21[0]), 65535))]) + fSlow57 * (fTemp47 - dsp->fVec6[(dsp->IOTA0 - iTemp49) & 4095] * (fTemp50 + (1.0f - fTemp48)) - (fTemp48 - fTemp50) * dsp->fVec6[(dsp->IOTA0 - (iTemp49 + 1)) & 4095]) + fSlow50 * (float)(dsp->iRec18[0]))) * (fSlow49 * fTemp34 + 1.0f) - 0.1646572f * fTemp35 * (1.0f - fTemp32 / fTemp33) * (dsp->fRec15[1] + fTemp32 * (dsp->fRec14[1] + fTemp32 * (dsp->fRec13[1] + fTemp32 * dsp->fRec12[1] / fTemp33) / fTemp33) / fTemp33)) / (0.1646572f * (bb_voice_faustpower4_f(fTemp32) * fTemp35 / bb_voice_faustpower4_f(fTemp33)) + 1.0f) - dsp->fRec12[1]) / fTemp33;
			float fTemp101 = dsp->fRec12[1] + 2.0f * fTemp100;
			dsp->fRec12[0] = ((fabsf(fTemp101) > 1.1754944e-38f) ? fTemp101 : 0.0f);
			float fTemp102 = fTemp32 * (dsp->fRec12[1] + fTemp100 - dsp->fRec13[1]) / fTemp33;
			float fTemp103 = dsp->fRec13[1] + 2.0f * fTemp102;
			dsp->fRec13[0] = ((fabsf(fTemp103) > 1.1754944e-38f) ? fTemp103 : 0.0f);
			float fTemp104 = fTemp32 * (dsp->fRec13[1] + fTemp102 - dsp->fRec14[1]) / fTemp33;
			float fTemp105 = dsp->fRec14[1] + 2.0f * fTemp104;
			dsp->fRec14[0] = ((fabsf(fTemp105) > 1.1754944e-38f) ? fTemp105 : 0.0f);
			float fTemp106 = fTemp32 * (dsp->fRec14[1] + fTemp104 - dsp->fRec15[1]) / fTemp33;
			float fTemp107 = dsp->fRec15[1] + 2.0f * fTemp106;
			dsp->fRec15[0] = ((fabsf(fTemp107) > 1.1754944e-38f) ? fTemp107 : 0.0f);
			float fTemp108 = dsp->fRec15[1] + fTemp106;
			dsp->fRec16[0] = ((fabsf(fTemp108) > 1.1754944e-38f) ? fTemp108 : 0.0f);
			float fTemp109 = fSlow85 * (fSlow84 * dsp->fRec11[1] - fSlow83 * (dsp->fRec16[0] - dsp->fRec16[1]));
			dsp->fRec11[0] = ((fabsf(-fTemp109) > 1.1754944e-38f) ? -fTemp109 : 0.0f);
			float fTemp110 = fSlow86 * dsp->fRec6[0] * dsp->fRec11[0] * (1.0f - dsp->fRec10[0]) * fmaxf(0.0f, fSlow33 * fTemp29 + 1.0f);
			output0[i0] = (FAUSTFLOAT)(fTemp110);
			output1[i0] = (FAUSTFLOAT)(fTemp110);
			dsp->iVec0[2] = dsp->iVec0[1];
			dsp->iVec0[1] = dsp->iVec0[0];
			dsp->fRec0[1] = dsp->fRec0[0];
			dsp->fRec1[1] = dsp->fRec1[0];
			dsp->fVec2[1] = dsp->fVec2[0];
			dsp->iVec3[1] = dsp->iVec3[0];
			dsp->iRec5[1] = dsp->iRec5[0];
			dsp->fRec4[1] = dsp->fRec4[0];
			dsp->fRec3[1] = dsp->fRec3[0];
			dsp->fRec7[1] = dsp->fRec7[0];
			dsp->fRec6[1] = dsp->fRec6[0];
			dsp->fRec9[1] = dsp->fRec9[0];
			dsp->fRec8[1] = dsp->fRec8[0];
			dsp->fRec10[1] = dsp->fRec10[0];
			dsp->fRec17[1] = dsp->fRec17[0];
			dsp->iRec18[1] = dsp->iRec18[0];
			dsp->iRec19[1] = dsp->iRec19[0];
			dsp->fRec20[1] = dsp->fRec20[0];
			dsp->fVec4[1] = dsp->fVec4[0];
			dsp->fVec5[1] = dsp->fVec5[0];
			dsp->IOTA0 = dsp->IOTA0 + 1;
			dsp->fRec21[1] = dsp->fRec21[0];
			dsp->fRec23[1] = dsp->fRec23[0];
			dsp->fVec7[1] = dsp->fVec7[0];
			dsp->fVec8[1] = dsp->fVec8[0];
			dsp->fRec22[1] = dsp->fRec22[0];
			dsp->fRec24[1] = dsp->fRec24[0];
			dsp->fVec10[1] = dsp->fVec10[0];
			dsp->fVec11[1] = dsp->fVec11[0];
			dsp->fRec25[1] = dsp->fRec25[0];
			dsp->fRec27[1] = dsp->fRec27[0];
			dsp->fVec12[1] = dsp->fVec12[0];
			dsp->fVec13[1] = dsp->fVec13[0];
			dsp->fRec26[1] = dsp->fRec26[0];
			dsp->fRec28[1] = dsp->fRec28[0];
			dsp->fVec15[1] = dsp->fVec15[0];
			dsp->fVec16[1] = dsp->fVec16[0];
			dsp->fRec12[1] = dsp->fRec12[0];
			dsp->fRec13[1] = dsp->fRec13[0];
			dsp->fRec14[1] = dsp->fRec14[0];
			dsp->fRec15[1] = dsp->fRec15[0];
			dsp->fRec16[1] = dsp->fRec16[0];
			dsp->fRec11[1] = dsp->fRec11[0];
		}
	}
}

#ifdef __cplusplus
}
#endif

#endif
