/* ------------------------------------------------------------
name: "bbjuno"
Code generated with Faust 2.81.10 (https://faust.grame.fr)
Compilation options: -lang c -ct 1 -cn bb_juno -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1
------------------------------------------------------------ */

#ifndef  __bb_juno_H__
#define  __bb_juno_H__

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

static float fbb_junoSIG0Wave0[66] = {0.011f,0.017f,0.025f,0.035f,0.051f,0.062f,0.069f,0.078f,0.089f,0.102f,0.118f,0.141f,0.172f,0.219f,0.297f,0.453f,0.468f,0.484f,0.502f,0.52f,0.54f,0.561f,0.584f,0.609f,0.636f,0.666f,0.698f,0.734f,0.773f,0.817f,0.866f,0.921f,0.984f,1.055f,1.137f,1.233f,1.347f,1.483f,1.649f,1.857f,2.124f,2.481f,2.98f,3.729f,3.818f,3.913f,4.012f,4.116f,4.225f,4.341f,4.463f,4.592f,4.729f,4.874f,5.029f,5.193f,5.369f,5.557f,5.758f,5.975f,6.208f,6.46f,6.734f,7.031f,7.357f,7.713f};
typedef struct {
	int fbb_junoSIG0Wave0_idx;
} bb_junoSIG0;

static bb_junoSIG0* newbb_junoSIG0() { return (bb_junoSIG0*)calloc(1, sizeof(bb_junoSIG0)); }
static void deletebb_junoSIG0(bb_junoSIG0* dsp) { free(dsp); }

int getNumInputsbb_junoSIG0(bb_junoSIG0* RESTRICT dsp) {
	return 0;
}
int getNumOutputsbb_junoSIG0(bb_junoSIG0* RESTRICT dsp) {
	return 1;
}

static void instanceInitbb_junoSIG0(bb_junoSIG0* dsp, int sample_rate) {
	dsp->fbb_junoSIG0Wave0_idx = 0;
}

static void fillbb_junoSIG0(bb_junoSIG0* dsp, int count, float* table) {
	/* C99 loop */
	{
		int i1;
		for (i1 = 0; i1 < count; i1 = i1 + 1) {
			table[i1] = fbb_junoSIG0Wave0[dsp->fbb_junoSIG0Wave0_idx];
			dsp->fbb_junoSIG0Wave0_idx = (1 + dsp->fbb_junoSIG0Wave0_idx) % 66;
		}
	}
}

static float fbb_junoSIG1Wave0[128] = {0.004f,0.008f,0.017f,0.025f,0.034f,0.047f,0.055f,0.064f,0.068f,0.08f,0.089f,0.093f,0.102f,0.114f,0.123f,0.131f,0.135f,0.144f,0.157f,0.165f,0.169f,0.182f,0.191f,0.199f,0.207f,0.212f,0.224f,0.233f,0.237f,0.25f,0.258f,0.267f,0.271f,0.284f,0.288f,0.301f,0.305f,0.318f,0.322f,0.334f,0.339f,0.347f,0.36f,0.364f,0.377f,0.385f,0.394f,0.402f,0.406f,0.419f,0.423f,0.432f,0.44f,0.449f,0.457f,0.466f,0.478f,0.483f,0.495f,0.5f,0.508f,0.521f,0.529f,0.538f,0.542f,0.559f,0.572f,0.584f,0.601f,0.61f,0.627f,0.643f,0.665f,0.677f,0.694f,0.715f,0.741f,0.766f,0.783f,0.809f,0.838f,0.868f,0.893f,0.927f,0.965f,1.008f,1.054f,1.084f,1.105f,1.139f,1.16f,1.198f,1.219f,1.262f,1.287f,1.338f,1.363f,1.418f,1.448f,1.511f,1.545f,1.613f,1.655f,1.736f,1.782f,1.875f,1.93f,2.041f,2.104f,2.104f,2.168f,2.168f,2.24f,2.24f,2.316f,2.316f,2.392f,2.392f,2.481f,2.481f,2.57f,2.57f,2.671f,2.777f,2.891f,3.018f,3.154f,3.306f};
typedef struct {
	int fbb_junoSIG1Wave0_idx;
} bb_junoSIG1;

static bb_junoSIG1* newbb_junoSIG1() { return (bb_junoSIG1*)calloc(1, sizeof(bb_junoSIG1)); }
static void deletebb_junoSIG1(bb_junoSIG1* dsp) { free(dsp); }

int getNumInputsbb_junoSIG1(bb_junoSIG1* RESTRICT dsp) {
	return 0;
}
int getNumOutputsbb_junoSIG1(bb_junoSIG1* RESTRICT dsp) {
	return 1;
}

static void instanceInitbb_junoSIG1(bb_junoSIG1* dsp, int sample_rate) {
	dsp->fbb_junoSIG1Wave0_idx = 0;
}

static void fillbb_junoSIG1(bb_junoSIG1* dsp, int count, float* table) {
	/* C99 loop */
	{
		int i2;
		for (i2 = 0; i2 < count; i2 = i2 + 1) {
			table[i2] = fbb_junoSIG1Wave0[dsp->fbb_junoSIG1Wave0_idx];
			dsp->fbb_junoSIG1Wave0_idx = (1 + dsp->fbb_junoSIG1Wave0_idx) % 128;
		}
	}
}

static float ftbl0bb_junoSIG0[66];
static float ftbl1bb_junoSIG1[128];
static float bb_juno_faustpower4_f(float value) {
	return value * value * value * value;
}
static float bb_juno_faustpower3_f(float value) {
	return value * value * value;
}
static float bb_juno_faustpower2_f(float value) {
	return value * value;
}

#ifndef FAUSTCLASS 
#define FAUSTCLASS bb_juno
#endif

#ifdef __APPLE__ 
#define exp10f __exp10f
#define exp10 __exp10
#endif
static inline int max_i(int a, int b) { return (a > b) ? a : b; }
static inline int min_i(int a, int b) { return (a < b) ? a : b; }

typedef struct {
	int iVec0[3];
	int fSampleRate;
	float fConst0;
	float fConst1;
	FAUSTFLOAT fHslider0;
	float fConst2;
	float fRec0[2];
	FAUSTFLOAT fHslider1;
	float fConst3;
	float fRec6[2];
	FAUSTFLOAT fHslider2;
	FAUSTFLOAT fHslider3;
	FAUSTFLOAT fHslider4;
	float fConst4;
	FAUSTFLOAT fHslider5;
	float fVec1[2];
	FAUSTFLOAT fHslider6;
	int iVec2[2];
	FAUSTFLOAT fHslider7;
	FAUSTFLOAT fHslider8;
	float fConst5;
	int iRec10[2];
	FAUSTFLOAT fHslider9;
	float fConst6;
	FAUSTFLOAT fHslider10;
	float fRec9[2];
	float fConst7;
	float fRec8[2];
	FAUSTFLOAT fHslider11;
	FAUSTFLOAT fHslider12;
	float fConst8;
	FAUSTFLOAT fHslider13;
	FAUSTFLOAT fHslider14;
	float fRec12[2];
	float fVec3[2];
	float fVec4[2];
	int IOTA0;
	float fVec5[4096];
	float fConst9;
	FAUSTFLOAT fHslider15;
	float fRec13[2];
	float fVec6[2];
	float fVec7[2];
	float fVec8[4096];
	FAUSTFLOAT fHslider16;
	FAUSTFLOAT fHslider17;
	float fRec14[2];
	float fVec9[2];
	float fVec10[2];
	FAUSTFLOAT fHslider18;
	float fVec11[2];
	float fConst10;
	float fConst11;
	float fConst12;
	float fConst13;
	float fConst14;
	float fRec11[2];
	float fConst15;
	float fRec15[2];
	float fConst16;
	float fRec16[2];
	float fRec1[2];
	float fRec2[2];
	float fRec3[2];
	float fRec4[2];
	FAUSTFLOAT fHslider19;
} bb_juno;

bb_juno* newbb_juno() { 
	bb_juno* dsp = (bb_juno*)calloc(1, sizeof(bb_juno));
	return dsp;
}

void deletebb_juno(bb_juno* dsp) { 
	free(dsp);
}

void metadatabb_juno(MetaGlue* m) { 
	m->declare(m->metaInterface, "analyzers.lib/name", "Faust Analyzer Library");
	m->declare(m->metaInterface, "analyzers.lib/version", "1.3.0");
	m->declare(m->metaInterface, "basics.lib/name", "Faust Basic Element Library");
	m->declare(m->metaInterface, "basics.lib/version", "1.22.0");
	m->declare(m->metaInterface, "compile_options", "-lang c -ct 1 -cn bb_juno -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1");
	m->declare(m->metaInterface, "envelopes.lib/adsre:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "envelopes.lib/adsre:licence", "STK-4.3");
	m->declare(m->metaInterface, "envelopes.lib/author", "GRAME");
	m->declare(m->metaInterface, "envelopes.lib/copyright", "GRAME");
	m->declare(m->metaInterface, "envelopes.lib/license", "LGPL with exception");
	m->declare(m->metaInterface, "envelopes.lib/name", "Faust Envelope Library");
	m->declare(m->metaInterface, "envelopes.lib/version", "1.3.0");
	m->declare(m->metaInterface, "filename", "juno.dsp");
	m->declare(m->metaInterface, "filters.lib/filterbank:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/filterbank:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/filterbank:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/highpass:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/highpass:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/lowpass0_highpass1", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/lowpass0_highpass1:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/lowpass:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/lowpass:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/lowpass:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/lowshelf:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/lowshelf:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/lowshelf:license", "MIT-style STK-4.3 license");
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
	m->declare(m->metaInterface, "name", "bbjuno");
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

int getSampleRatebb_juno(bb_juno* RESTRICT dsp) {
	return dsp->fSampleRate;
}

int getNumInputsbb_juno(bb_juno* RESTRICT dsp) {
	return 0;
}
int getNumOutputsbb_juno(bb_juno* RESTRICT dsp) {
	return 2;
}

void classInitbb_juno(int sample_rate) {
	bb_junoSIG0* sig0 = newbb_junoSIG0();
	instanceInitbb_junoSIG0(sig0, sample_rate);
	fillbb_junoSIG0(sig0, 66, ftbl0bb_junoSIG0);
	bb_junoSIG1* sig1 = newbb_junoSIG1();
	instanceInitbb_junoSIG1(sig1, sample_rate);
	fillbb_junoSIG1(sig1, 128, ftbl1bb_junoSIG1);
	deletebb_junoSIG0(sig0);
	deletebb_junoSIG1(sig1);
}

void instanceResetUserInterfacebb_juno(bb_juno* dsp) {
	dsp->fHslider0 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider1 = (FAUSTFLOAT)(6e+01f);
	dsp->fHslider2 = (FAUSTFLOAT)(11.0f);
	dsp->fHslider3 = (FAUSTFLOAT)(4.4e+02f);
	dsp->fHslider4 = (FAUSTFLOAT)(41.0f);
	dsp->fHslider5 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider6 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider7 = (FAUSTFLOAT)(18.0f);
	dsp->fHslider8 = (FAUSTFLOAT)(23.0f);
	dsp->fHslider9 = (FAUSTFLOAT)(81.0f);
	dsp->fHslider10 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider11 = (FAUSTFLOAT)(1e+01f);
	dsp->fHslider12 = (FAUSTFLOAT)(55.0f);
	dsp->fHslider13 = (FAUSTFLOAT)(32.0f);
	dsp->fHslider14 = (FAUSTFLOAT)(3.0f);
	dsp->fHslider15 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider16 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider17 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider18 = (FAUSTFLOAT)(1.0f);
	dsp->fHslider19 = (FAUSTFLOAT)(127.0f);
}

void instanceClearbb_juno(bb_juno* dsp) {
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
			dsp->fRec6[l2] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l3;
		for (l3 = 0; l3 < 2; l3 = l3 + 1) {
			dsp->fVec1[l3] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l4;
		for (l4 = 0; l4 < 2; l4 = l4 + 1) {
			dsp->iVec2[l4] = 0;
		}
	}
	/* C99 loop */
	{
		int l5;
		for (l5 = 0; l5 < 2; l5 = l5 + 1) {
			dsp->iRec10[l5] = 0;
		}
	}
	/* C99 loop */
	{
		int l6;
		for (l6 = 0; l6 < 2; l6 = l6 + 1) {
			dsp->fRec9[l6] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l7;
		for (l7 = 0; l7 < 2; l7 = l7 + 1) {
			dsp->fRec8[l7] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l8;
		for (l8 = 0; l8 < 2; l8 = l8 + 1) {
			dsp->fRec12[l8] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l9;
		for (l9 = 0; l9 < 2; l9 = l9 + 1) {
			dsp->fVec3[l9] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l10;
		for (l10 = 0; l10 < 2; l10 = l10 + 1) {
			dsp->fVec4[l10] = 0.0f;
		}
	}
	dsp->IOTA0 = 0;
	/* C99 loop */
	{
		int l11;
		for (l11 = 0; l11 < 4096; l11 = l11 + 1) {
			dsp->fVec5[l11] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l12;
		for (l12 = 0; l12 < 2; l12 = l12 + 1) {
			dsp->fRec13[l12] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l13;
		for (l13 = 0; l13 < 2; l13 = l13 + 1) {
			dsp->fVec6[l13] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l14;
		for (l14 = 0; l14 < 2; l14 = l14 + 1) {
			dsp->fVec7[l14] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l15;
		for (l15 = 0; l15 < 4096; l15 = l15 + 1) {
			dsp->fVec8[l15] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l16;
		for (l16 = 0; l16 < 2; l16 = l16 + 1) {
			dsp->fRec14[l16] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l17;
		for (l17 = 0; l17 < 2; l17 = l17 + 1) {
			dsp->fVec9[l17] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l18;
		for (l18 = 0; l18 < 2; l18 = l18 + 1) {
			dsp->fVec10[l18] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l19;
		for (l19 = 0; l19 < 2; l19 = l19 + 1) {
			dsp->fVec11[l19] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l20;
		for (l20 = 0; l20 < 2; l20 = l20 + 1) {
			dsp->fRec11[l20] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l21;
		for (l21 = 0; l21 < 2; l21 = l21 + 1) {
			dsp->fRec15[l21] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l22;
		for (l22 = 0; l22 < 2; l22 = l22 + 1) {
			dsp->fRec16[l22] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l23;
		for (l23 = 0; l23 < 2; l23 = l23 + 1) {
			dsp->fRec1[l23] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l24;
		for (l24 = 0; l24 < 2; l24 = l24 + 1) {
			dsp->fRec2[l24] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l25;
		for (l25 = 0; l25 < 2; l25 = l25 + 1) {
			dsp->fRec3[l25] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l26;
		for (l26 = 0; l26 < 2; l26 = l26 + 1) {
			dsp->fRec4[l26] = 0.0f;
		}
	}
}

void instanceConstantsbb_juno(bb_juno* dsp, int sample_rate) {
	dsp->fSampleRate = sample_rate;
	dsp->fConst0 = fminf(1.92e+05f, fmaxf(1.0f, (float)(dsp->fSampleRate)));
	dsp->fConst1 = expf(-(666.6667f / dsp->fConst0));
	dsp->fConst2 = 1.0f - dsp->fConst1;
	dsp->fConst3 = 0.1f / dsp->fConst0;
	dsp->fConst4 = expf(-(1.25e+03f / dsp->fConst0));
	dsp->fConst5 = 3.0f * dsp->fConst0;
	dsp->fConst6 = 1.0f / dsp->fConst0;
	dsp->fConst7 = 1.0f - dsp->fConst4;
	dsp->fConst8 = 6.2831855f / dsp->fConst0;
	dsp->fConst9 = 0.5f * dsp->fConst0;
	dsp->fConst10 = bb_juno_faustpower2_f(dsp->fConst0);
	dsp->fConst11 = tanf(282.74335f / dsp->fConst0);
	dsp->fConst12 = 1.0f / dsp->fConst11;
	dsp->fConst13 = 1.0f - dsp->fConst12;
	dsp->fConst14 = 1.0f / (dsp->fConst12 + 1.0f);
	dsp->fConst15 = dsp->fConst10 / dsp->fConst11;
	dsp->fConst16 = 3.1415927f / dsp->fConst0;
}
	
void instanceInitbb_juno(bb_juno* dsp, int sample_rate) {
	instanceConstantsbb_juno(dsp, sample_rate);
	instanceResetUserInterfacebb_juno(dsp);
	instanceClearbb_juno(dsp);
}

void initbb_juno(bb_juno* dsp, int sample_rate) {
	classInitbb_juno(sample_rate);
	instanceInitbb_juno(dsp, sample_rate);
}

void buildUserInterfacebb_juno(bb_juno* dsp, UIGlue* ui_interface) {
	ui_interface->openVerticalBox(ui_interface->uiInterface, "bbjuno");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "attack", &dsp->fHslider8, (FAUSTFLOAT)23.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "choke", &dsp->fHslider0, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "cutoff", &dsp->fHslider12, (FAUSTFLOAT)55.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "decay", &dsp->fHslider9, (FAUSTFLOAT)81.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "envmod", &dsp->fHslider11, (FAUSTFLOAT)1e+01f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "freq", &dsp->fHslider3, (FAUSTFLOAT)4.4e+02f, (FAUSTFLOAT)8.0f, (FAUSTFLOAT)2e+04f, (FAUSTFLOAT)0.001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "gate", &dsp->fHslider6, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "hpf", &dsp->fHslider14, (FAUSTFLOAT)3.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "kbd", &dsp->fHslider4, (FAUSTFLOAT)41.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "level", &dsp->fHslider19, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "lfomod", &dsp->fHslider2, (FAUSTFLOAT)11.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "lforate", &dsp->fHslider1, (FAUSTFLOAT)6e+01f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "pulse", &dsp->fHslider17, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "pwm", &dsp->fHslider16, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "release", &dsp->fHslider7, (FAUSTFLOAT)18.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "reso", &dsp->fHslider13, (FAUSTFLOAT)32.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "saw", &dsp->fHslider18, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "sub", &dsp->fHslider15, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "sustain", &dsp->fHslider10, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "trig", &dsp->fHslider5, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1e+09f, (FAUSTFLOAT)1.0f);
	ui_interface->closeBox(ui_interface->uiInterface);
}

void computebb_juno(bb_juno* dsp, int count, FAUSTFLOAT** RESTRICT inputs, FAUSTFLOAT** RESTRICT outputs) {
	FAUSTFLOAT* output0 = outputs[0];
	FAUSTFLOAT* output1 = outputs[1];
	float fSlow0 = dsp->fConst2 * (float)(dsp->fHslider0);
	float fSlow1 = dsp->fConst3 * powf(3e+02f, 0.007874016f * (float)(dsp->fHslider1));
	float fSlow2 = 0.015748031f * (float)(dsp->fHslider2);
	float fSlow3 = (float)(dsp->fHslider3);
	float fSlow4 = 0.011359803f * (float)(dsp->fHslider4);
	float fSlow5 = (float)(dsp->fHslider5);
	float fSlow6 = (float)(dsp->fHslider6);
	float fSlow7 = ftbl0bb_junoSIG0[min_i(65, (int)((float)(dsp->fHslider7)))];
	float fSlow8 = ftbl1bb_junoSIG1[(int)((float)(dsp->fHslider8))];
	int iSlow9 = (int)(dsp->fConst5 * fSlow8);
	float fSlow10 = ftbl0bb_junoSIG0[min_i(65, (int)((float)(dsp->fHslider9)))];
	float fSlow11 = 3.0f * fSlow8;
	float fSlow12 = 0.007874016f * (float)(dsp->fHslider10);
	float fSlow13 = 0.062992126f * (float)(dsp->fHslider11);
	float fSlow14 = 6.0f * powf(2.0f, 0.10989011f * (float)(dsp->fHslider12));
	float fSlow15 = 0.1646572f * (2e+01f * powf(0.007874016f * (float)(dsp->fHslider13), 1.5f) + -0.00010678119f);
	float fSlow16 = (float)(dsp->fHslider14);
	int iSlow17 = fSlow16 > 1.5f;
	int iSlow18 = fSlow16 > 0.5f;
	float fSlow19 = 0.029166667f * (float)((float)(dsp->fHslider15) > 0.0f);
	float fSlow20 = 0.003543307f * (float)(dsp->fHslider16);
	float fSlow21 = 0.06666667f * (float)((float)(dsp->fHslider17) > 0.0f);
	float fSlow22 = 0.041666668f * (float)((float)(dsp->fHslider18) > 0.0f);
	float fSlow23 = tanf(dsp->fConst16 * (float)(((fSlow16 > 2.5f) ? 700 : 240)));
	float fSlow24 = 1.0f / fSlow23;
	float fSlow25 = fSlow24 + 1.0f;
	float fSlow26 = 1.0f - fSlow24;
	float fSlow27 = 0.003937008f * (float)(dsp->fHslider19);
	/* C99 loop */
	{
		int i0;
		for (i0 = 0; i0 < count; i0 = i0 + 1) {
			dsp->iVec0[0] = 1;
			float fTemp0 = fSlow0 + dsp->fConst1 * dsp->fRec0[1];
			dsp->fRec0[0] = ((fabsf(fTemp0) > 1.1754944e-38f) ? fTemp0 : 0.0f);
			int iTemp1 = 1 - dsp->iVec0[1];
			float fTemp2 = ((iTemp1) ? 0.0f : fSlow1 + dsp->fRec6[1]);
			float fTemp3 = fTemp2 - floorf(fTemp2);
			dsp->fRec6[0] = ((fabsf(fTemp3) > 1.1754944e-38f) ? fTemp3 : 0.0f);
			float fTemp4 = 2.0f * (1.0f - fabsf(2.0f * dsp->fRec6[0] + -1.0f)) + -1.0f;
			float fRec7 = ((fabsf(fSlow3) > 1.1754944e-38f) ? fSlow3 : 0.0f);
			dsp->fVec1[0] = fSlow5;
			int iTemp5 = (fSlow6 * (float)(fSlow5 == dsp->fVec1[1])) > 0.0f;
			dsp->iVec2[0] = iTemp5;
			int iTemp6 = iTemp5 - dsp->iVec2[1];
			dsp->iRec10[0] = iTemp5 * (dsp->iRec10[1] + 1);
			int iTemp7 = (dsp->iRec10[0] < iSlow9) | (iTemp6 * (iTemp6 > 0));
			float fTemp8 = 0.1447178f * ((iTemp5) ? ((iTemp7) ? fSlow11 : fSlow10) : fSlow7);
			int iTemp9 = fabsf(fTemp8) < 1.1920929e-07f;
			float fTemp10 = ((iTemp9) ? 0.0f : expf(-(dsp->fConst6 / ((iTemp9) ? 1.0f : fTemp8))));
			float fTemp11 = (float)(iTemp5);
			float fTemp12 = (1.0f - fTemp10) * ((iTemp5) ? ((iTemp7) ? fTemp11 : fSlow12 * fTemp11) : 0.0f) + fTemp10 * dsp->fRec9[1];
			dsp->fRec9[0] = ((fabsf(fTemp12) > 1.1754944e-38f) ? fTemp12 : 0.0f);
			float fTemp13 = dsp->fConst7 * dsp->fRec9[0] + dsp->fConst4 * dsp->fRec8[1];
			dsp->fRec8[0] = ((fabsf(fTemp13) > 1.1754944e-38f) ? fTemp13 : 0.0f);
			float fTemp14 = tanf(dsp->fConst8 * powf(1e+01f, log10f(0.5f * fmaxf(2e+01f, fminf(1.8e+04f, fSlow14 * powf(2.0f, fSlow13 * dsp->fRec8[0] + fSlow4 * logf(0.0038221916f * fRec7) + fSlow2 * fTemp4))))));
			float fTemp15 = fTemp14 + 1.0f;
			float fTemp16 = fmaxf(0.5f * fRec7, 23.44895f);
			float fTemp17 = fmaxf(2e+01f, fabsf(fTemp16));
			float fTemp18 = ((iTemp1) ? 0.0f : dsp->fRec12[1] + dsp->fConst6 * fTemp17);
			float fTemp19 = fTemp18 - floorf(fTemp18);
			dsp->fRec12[0] = ((fabsf(fTemp19) > 1.1754944e-38f) ? fTemp19 : 0.0f);
			float fTemp20 = 2.0f * dsp->fRec12[0];
			float fTemp21 = bb_juno_faustpower3_f(fTemp20 + -1.0f);
			dsp->fVec3[0] = fTemp21 + (1.0f - fTemp20);
			float fTemp22 = (fTemp21 + (1.0f - (fTemp20 + dsp->fVec3[1]))) / fTemp17;
			dsp->fVec4[0] = fTemp22;
			float fTemp23 = (float)(dsp->iVec0[2]);
			float fTemp24 = fTemp23 * (fTemp22 - dsp->fVec4[1]) / fTemp17;
			dsp->fVec5[dsp->IOTA0 & 4095] = fTemp24;
			float fTemp25 = fmaxf(0.0f, fminf(2047.0f, dsp->fConst9 / fTemp16));
			int iTemp26 = (int)(fTemp25);
			float fTemp27 = floorf(fTemp25);
			float fTemp28 = fmaxf(fRec7, 23.44895f);
			float fTemp29 = fmaxf(2e+01f, fabsf(fTemp28));
			float fTemp30 = ((iTemp1) ? 0.0f : dsp->fRec13[1] + dsp->fConst6 * fTemp29);
			float fTemp31 = fTemp30 - floorf(fTemp30);
			dsp->fRec13[0] = ((fabsf(fTemp31) > 1.1754944e-38f) ? fTemp31 : 0.0f);
			float fTemp32 = 2.0f * dsp->fRec13[0];
			float fTemp33 = bb_juno_faustpower3_f(fTemp32 + -1.0f);
			dsp->fVec6[0] = fTemp33 + (1.0f - fTemp32);
			float fTemp34 = (fTemp33 + (1.0f - (fTemp32 + dsp->fVec6[1]))) / fTemp29;
			dsp->fVec7[0] = fTemp34;
			float fTemp35 = fTemp23 * (fTemp34 - dsp->fVec7[1]) / fTemp29;
			dsp->fVec8[dsp->IOTA0 & 4095] = fTemp35;
			float fTemp36 = fmaxf(0.0f, fminf(2047.0f, dsp->fConst0 * ((fSlow20 * fTemp4 + 0.5f) / fTemp28)));
			int iTemp37 = (int)(fTemp36);
			float fTemp38 = floorf(fTemp36);
			float fTemp39 = fmaxf(2e+01f, fabsf(fRec7));
			float fTemp40 = ((iTemp1) ? 0.0f : dsp->fRec14[1] + dsp->fConst6 * fTemp39);
			float fTemp41 = fTemp40 - floorf(fTemp40);
			dsp->fRec14[0] = ((fabsf(fTemp41) > 1.1754944e-38f) ? fTemp41 : 0.0f);
			float fTemp42 = 2.0f * dsp->fRec14[0];
			float fTemp43 = bb_juno_faustpower3_f(fTemp42 + -1.0f);
			dsp->fVec9[0] = fTemp43 + (1.0f - fTemp42);
			float fTemp44 = (fTemp43 + (1.0f - (fTemp42 + dsp->fVec9[1]))) / fTemp39;
			dsp->fVec10[0] = fTemp44;
			float fTemp45 = fSlow22 * (fTemp23 * (fTemp44 - dsp->fVec10[1]) / fTemp39) + fSlow21 * (fTemp35 - dsp->fVec8[(dsp->IOTA0 - iTemp37) & 4095] * (fTemp38 + (1.0f - fTemp36)) - (fTemp36 - fTemp38) * dsp->fVec8[(dsp->IOTA0 - (iTemp37 + 1)) & 4095]) + fSlow19 * (fTemp24 - dsp->fVec5[(dsp->IOTA0 - iTemp26) & 4095] * (fTemp27 + (1.0f - fTemp25)) - (fTemp25 - fTemp27) * dsp->fVec5[(dsp->IOTA0 - (iTemp26 + 1)) & 4095]);
			dsp->fVec11[0] = fTemp45;
			float fTemp46 = dsp->fConst14 * (dsp->fConst13 * dsp->fRec11[1] - dsp->fConst10 * (fTemp45 + dsp->fVec11[1]));
			dsp->fRec11[0] = ((fabsf(-fTemp46) > 1.1754944e-38f) ? -fTemp46 : 0.0f);
			float fTemp47 = fTemp45 - dsp->fVec11[1];
			float fTemp48 = dsp->fConst14 * (dsp->fConst13 * dsp->fRec15[1] - dsp->fConst15 * fTemp47);
			dsp->fRec15[0] = ((fabsf(-fTemp48) > 1.1754944e-38f) ? -fTemp48 : 0.0f);
			float fTemp49 = (dsp->fRec16[1] * fSlow26 - dsp->fConst10 * (fTemp47 / fSlow23)) / fSlow25;
			dsp->fRec16[0] = ((fabsf(-fTemp49) > 1.1754944e-38f) ? -fTemp49 : 0.0f);
			float fTemp50 = fTemp14 * ((1.3793104f * tanhf(0.95f * ((iSlow17) ? dsp->fRec16[0] : ((iSlow18) ? dsp->fConst10 * fTemp45 : dsp->fRec15[0] + 1.5848932f * dsp->fRec11[0]))) - fSlow15 * (1.0f - fTemp14 / fTemp15) * (dsp->fRec4[1] + fTemp14 * (dsp->fRec3[1] + fTemp14 * (dsp->fRec2[1] + fTemp14 * dsp->fRec1[1] / fTemp15) / fTemp15) / fTemp15)) / (fSlow15 * (bb_juno_faustpower4_f(fTemp14) / bb_juno_faustpower4_f(fTemp15)) + 1.0f) - dsp->fRec1[1]) / fTemp15;
			float fTemp51 = dsp->fRec1[1] + 2.0f * fTemp50;
			dsp->fRec1[0] = ((fabsf(fTemp51) > 1.1754944e-38f) ? fTemp51 : 0.0f);
			float fTemp52 = fTemp14 * (dsp->fRec1[1] + fTemp50 - dsp->fRec2[1]) / fTemp15;
			float fTemp53 = dsp->fRec2[1] + 2.0f * fTemp52;
			dsp->fRec2[0] = ((fabsf(fTemp53) > 1.1754944e-38f) ? fTemp53 : 0.0f);
			float fTemp54 = fTemp14 * (dsp->fRec2[1] + fTemp52 - dsp->fRec3[1]) / fTemp15;
			float fTemp55 = dsp->fRec3[1] + 2.0f * fTemp54;
			dsp->fRec3[0] = ((fabsf(fTemp55) > 1.1754944e-38f) ? fTemp55 : 0.0f);
			float fTemp56 = fTemp14 * (dsp->fRec3[1] + fTemp54 - dsp->fRec4[1]) / fTemp15;
			float fTemp57 = dsp->fRec4[1] + 2.0f * fTemp56;
			dsp->fRec4[0] = ((fabsf(fTemp57) > 1.1754944e-38f) ? fTemp57 : 0.0f);
			float fTemp58 = dsp->fRec4[1] + fTemp56;
			float fRec5 = ((fabsf(fTemp58) > 1.1754944e-38f) ? fTemp58 : 0.0f);
			float fTemp59 = fSlow27 * dsp->fRec8[0] * fRec5 * (1.0f - dsp->fRec0[0]);
			output0[i0] = (FAUSTFLOAT)(fTemp59);
			output1[i0] = (FAUSTFLOAT)(fTemp59);
			dsp->iVec0[2] = dsp->iVec0[1];
			dsp->iVec0[1] = dsp->iVec0[0];
			dsp->fRec0[1] = dsp->fRec0[0];
			dsp->fRec6[1] = dsp->fRec6[0];
			dsp->fVec1[1] = dsp->fVec1[0];
			dsp->iVec2[1] = dsp->iVec2[0];
			dsp->iRec10[1] = dsp->iRec10[0];
			dsp->fRec9[1] = dsp->fRec9[0];
			dsp->fRec8[1] = dsp->fRec8[0];
			dsp->fRec12[1] = dsp->fRec12[0];
			dsp->fVec3[1] = dsp->fVec3[0];
			dsp->fVec4[1] = dsp->fVec4[0];
			dsp->IOTA0 = dsp->IOTA0 + 1;
			dsp->fRec13[1] = dsp->fRec13[0];
			dsp->fVec6[1] = dsp->fVec6[0];
			dsp->fVec7[1] = dsp->fVec7[0];
			dsp->fRec14[1] = dsp->fRec14[0];
			dsp->fVec9[1] = dsp->fVec9[0];
			dsp->fVec10[1] = dsp->fVec10[0];
			dsp->fVec11[1] = dsp->fVec11[0];
			dsp->fRec11[1] = dsp->fRec11[0];
			dsp->fRec15[1] = dsp->fRec15[0];
			dsp->fRec16[1] = dsp->fRec16[0];
			dsp->fRec1[1] = dsp->fRec1[0];
			dsp->fRec2[1] = dsp->fRec2[0];
			dsp->fRec3[1] = dsp->fRec3[0];
			dsp->fRec4[1] = dsp->fRec4[0];
		}
	}
}

#ifdef __cplusplus
}
#endif

#endif
