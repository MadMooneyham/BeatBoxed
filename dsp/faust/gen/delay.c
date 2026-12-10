/* ------------------------------------------------------------
name: "bbdelay"
Code generated with Faust 2.81.10 (https://faust.grame.fr)
Compilation options: -lang c -ct 1 -cn bb_delay -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1
------------------------------------------------------------ */

#ifndef  __bb_delay_H__
#define  __bb_delay_H__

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

static float fbb_delaySIG0Wave0[13] = {0.125f,0.16666667f,0.25f,0.33333334f,0.375f,0.5f,0.6666667f,0.75f,1.0f,1.3333334f,1.5f,2.0f,3.0f};
typedef struct {
	int fbb_delaySIG0Wave0_idx;
} bb_delaySIG0;

static bb_delaySIG0* newbb_delaySIG0() { return (bb_delaySIG0*)calloc(1, sizeof(bb_delaySIG0)); }
static void deletebb_delaySIG0(bb_delaySIG0* dsp) { free(dsp); }

int getNumInputsbb_delaySIG0(bb_delaySIG0* RESTRICT dsp) {
	return 0;
}
int getNumOutputsbb_delaySIG0(bb_delaySIG0* RESTRICT dsp) {
	return 1;
}

static void instanceInitbb_delaySIG0(bb_delaySIG0* dsp, int sample_rate) {
	dsp->fbb_delaySIG0Wave0_idx = 0;
}

static void fillbb_delaySIG0(bb_delaySIG0* dsp, int count, float* table) {
	/* C99 loop */
	{
		int i1;
		for (i1 = 0; i1 < count; i1 = i1 + 1) {
			table[i1] = fbb_delaySIG0Wave0[dsp->fbb_delaySIG0Wave0_idx];
			dsp->fbb_delaySIG0Wave0_idx = (1 + dsp->fbb_delaySIG0Wave0_idx) % 13;
		}
	}
}

typedef struct {
	int iVec5[2];
	int iRec13[2];
} bb_delaySIG1;

static bb_delaySIG1* newbb_delaySIG1() { return (bb_delaySIG1*)calloc(1, sizeof(bb_delaySIG1)); }
static void deletebb_delaySIG1(bb_delaySIG1* dsp) { free(dsp); }

int getNumInputsbb_delaySIG1(bb_delaySIG1* RESTRICT dsp) {
	return 0;
}
int getNumOutputsbb_delaySIG1(bb_delaySIG1* RESTRICT dsp) {
	return 1;
}

static void instanceInitbb_delaySIG1(bb_delaySIG1* dsp, int sample_rate) {
	/* C99 loop */
	{
		int l16;
		for (l16 = 0; l16 < 2; l16 = l16 + 1) {
			dsp->iVec5[l16] = 0;
		}
	}
	/* C99 loop */
	{
		int l17;
		for (l17 = 0; l17 < 2; l17 = l17 + 1) {
			dsp->iRec13[l17] = 0;
		}
	}
}

static void fillbb_delaySIG1(bb_delaySIG1* dsp, int count, float* table) {
	/* C99 loop */
	{
		int i2;
		for (i2 = 0; i2 < count; i2 = i2 + 1) {
			dsp->iVec5[0] = 1;
			dsp->iRec13[0] = (dsp->iVec5[1] + dsp->iRec13[1]) % 65536;
			table[i2] = sinf(9.58738e-05f * (float)(dsp->iRec13[0]));
			dsp->iVec5[1] = dsp->iVec5[0];
			dsp->iRec13[1] = dsp->iRec13[0];
		}
	}
}

static float bb_delay_faustpower2_f(float value) {
	return value * value;
}
static float ftbl0bb_delaySIG0[13];
static float ftbl1bb_delaySIG1[65536];

#ifndef FAUSTCLASS 
#define FAUSTCLASS bb_delay
#endif

#ifdef __APPLE__ 
#define exp10f __exp10f
#define exp10 __exp10
#endif
static inline int max_i(int a, int b) { return (a > b) ? a : b; }
static inline int min_i(int a, int b) { return (a < b) ? a : b; }

typedef struct {
	int iVec0[2];
	int fSampleRate;
	float fConst0;
	float fConst1;
	float fConst2;
	FAUSTFLOAT fHslider0;
	float fConst3;
	float fRec0[2];
	FAUSTFLOAT fHslider1;
	FAUSTFLOAT fEntry0;
	float fRec3[2];
	FAUSTFLOAT fEntry1;
	FAUSTFLOAT fHslider2;
	float fVec1[2];
	FAUSTFLOAT fHslider3;
	float fConst4;
	float fRec5[2];
	float fRec4[2];
	float fVec2[2];
	float fRec7[2];
	float fRec6[2];
	FAUSTFLOAT fHslider4;
	FAUSTFLOAT fHslider5;
	float fConst5;
	float fRec8[3];
	int IOTA0;
	float fVec3[1048576];
	FAUSTFLOAT fEntry2;
	FAUSTFLOAT fHslider6;
	float fRec9[2];
	float fRec10[2];
	float fRec11[2];
	float fRec12[2];
	float fVec4[2048];
	float fConst6;
	float fRec14[2];
	float fConst7;
	float fRec15[2];
	float fConst8;
	float fRec16[2];
	FAUSTFLOAT fHslider7;
	float fConst9;
	float fRec1[2];
	float fVec6[1048576];
	float fVec7[2048];
	float fRec2[2];
} bb_delay;

bb_delay* newbb_delay() { 
	bb_delay* dsp = (bb_delay*)calloc(1, sizeof(bb_delay));
	return dsp;
}

void deletebb_delay(bb_delay* dsp) { 
	free(dsp);
}

void metadatabb_delay(MetaGlue* m) { 
	m->declare(m->metaInterface, "basics.lib/name", "Faust Basic Element Library");
	m->declare(m->metaInterface, "basics.lib/version", "1.22.0");
	m->declare(m->metaInterface, "compile_options", "-lang c -ct 1 -cn bb_delay -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1");
	m->declare(m->metaInterface, "delays.lib/fdelay3:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "delays.lib/fdelayltv:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "delays.lib/name", "Faust Delay Library");
	m->declare(m->metaInterface, "delays.lib/version", "1.2.0");
	m->declare(m->metaInterface, "filename", "delay.dsp");
	m->declare(m->metaInterface, "filters.lib/dcblocker:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/dcblocker:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/dcblocker:license", "MIT-style STK-4.3 license");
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
	m->declare(m->metaInterface, "filters.lib/pole:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/pole:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/pole:license", "MIT-style STK-4.3 license");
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
	m->declare(m->metaInterface, "filters.lib/zero:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/zero:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/zero:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "maths.lib/author", "GRAME");
	m->declare(m->metaInterface, "maths.lib/copyright", "GRAME");
	m->declare(m->metaInterface, "maths.lib/license", "LGPL with exception");
	m->declare(m->metaInterface, "maths.lib/name", "Faust Math Library");
	m->declare(m->metaInterface, "maths.lib/version", "2.9.0");
	m->declare(m->metaInterface, "name", "bbdelay");
	m->declare(m->metaInterface, "oscillators.lib/name", "Faust Oscillator Library");
	m->declare(m->metaInterface, "oscillators.lib/version", "1.6.0");
	m->declare(m->metaInterface, "platform.lib/name", "Generic Platform Library");
	m->declare(m->metaInterface, "platform.lib/version", "1.3.0");
	m->declare(m->metaInterface, "signals.lib/name", "Faust Signal Routing Library");
	m->declare(m->metaInterface, "signals.lib/version", "1.6.0");
}

int getSampleRatebb_delay(bb_delay* RESTRICT dsp) {
	return dsp->fSampleRate;
}

int getNumInputsbb_delay(bb_delay* RESTRICT dsp) {
	return 2;
}
int getNumOutputsbb_delay(bb_delay* RESTRICT dsp) {
	return 2;
}

void classInitbb_delay(int sample_rate) {
	bb_delaySIG0* sig0 = newbb_delaySIG0();
	instanceInitbb_delaySIG0(sig0, sample_rate);
	fillbb_delaySIG0(sig0, 13, ftbl0bb_delaySIG0);
	bb_delaySIG1* sig1 = newbb_delaySIG1();
	instanceInitbb_delaySIG1(sig1, sample_rate);
	fillbb_delaySIG1(sig1, 65536, ftbl1bb_delaySIG1);
	deletebb_delaySIG0(sig0);
	deletebb_delaySIG1(sig1);
}

void instanceResetUserInterfacebb_delay(bb_delay* dsp) {
	dsp->fHslider0 = (FAUSTFLOAT)(106.0f);
	dsp->fHslider1 = (FAUSTFLOAT)(0.0f);
	dsp->fEntry0 = (FAUSTFLOAT)(0.0f);
	dsp->fEntry1 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider2 = (FAUSTFLOAT)(72.0f);
	dsp->fHslider3 = (FAUSTFLOAT)(51.0f);
	dsp->fHslider4 = (FAUSTFLOAT)(52.0f);
	dsp->fHslider5 = (FAUSTFLOAT)(62.0f);
	dsp->fEntry2 = (FAUSTFLOAT)(7.0f);
	dsp->fHslider6 = (FAUSTFLOAT)(1.2e+02f);
	dsp->fHslider7 = (FAUSTFLOAT)(64.0f);
}

void instanceClearbb_delay(bb_delay* dsp) {
	/* C99 loop */
	{
		int l0;
		for (l0 = 0; l0 < 2; l0 = l0 + 1) {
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
			dsp->fRec3[l2] = 0.0f;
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
			dsp->fRec5[l4] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l5;
		for (l5 = 0; l5 < 2; l5 = l5 + 1) {
			dsp->fRec4[l5] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l6;
		for (l6 = 0; l6 < 2; l6 = l6 + 1) {
			dsp->fVec2[l6] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l7;
		for (l7 = 0; l7 < 2; l7 = l7 + 1) {
			dsp->fRec7[l7] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l8;
		for (l8 = 0; l8 < 2; l8 = l8 + 1) {
			dsp->fRec6[l8] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l9;
		for (l9 = 0; l9 < 3; l9 = l9 + 1) {
			dsp->fRec8[l9] = 0.0f;
		}
	}
	dsp->IOTA0 = 0;
	/* C99 loop */
	{
		int l10;
		for (l10 = 0; l10 < 1048576; l10 = l10 + 1) {
			dsp->fVec3[l10] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l11;
		for (l11 = 0; l11 < 2; l11 = l11 + 1) {
			dsp->fRec9[l11] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l12;
		for (l12 = 0; l12 < 2; l12 = l12 + 1) {
			dsp->fRec10[l12] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l13;
		for (l13 = 0; l13 < 2; l13 = l13 + 1) {
			dsp->fRec11[l13] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l14;
		for (l14 = 0; l14 < 2; l14 = l14 + 1) {
			dsp->fRec12[l14] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l15;
		for (l15 = 0; l15 < 2048; l15 = l15 + 1) {
			dsp->fVec4[l15] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l18;
		for (l18 = 0; l18 < 2; l18 = l18 + 1) {
			dsp->fRec14[l18] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l19;
		for (l19 = 0; l19 < 2; l19 = l19 + 1) {
			dsp->fRec15[l19] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l20;
		for (l20 = 0; l20 < 2; l20 = l20 + 1) {
			dsp->fRec16[l20] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l21;
		for (l21 = 0; l21 < 2; l21 = l21 + 1) {
			dsp->fRec1[l21] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l22;
		for (l22 = 0; l22 < 1048576; l22 = l22 + 1) {
			dsp->fVec6[l22] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l23;
		for (l23 = 0; l23 < 2048; l23 = l23 + 1) {
			dsp->fVec7[l23] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l24;
		for (l24 = 0; l24 < 2; l24 = l24 + 1) {
			dsp->fRec2[l24] = 0.0f;
		}
	}
}

void instanceConstantsbb_delay(bb_delay* dsp, int sample_rate) {
	dsp->fSampleRate = sample_rate;
	dsp->fConst0 = fminf(1.92e+05f, fmaxf(1.0f, (float)(dsp->fSampleRate)));
	dsp->fConst1 = 44.1f / dsp->fConst0;
	dsp->fConst2 = 1.0f - dsp->fConst1;
	dsp->fConst3 = 0.4166929f / dsp->fConst0;
	dsp->fConst4 = 1884.9556f / dsp->fConst0;
	dsp->fConst5 = 62.831852f / dsp->fConst0;
	dsp->fConst6 = 6.7f / dsp->fConst0;
	dsp->fConst7 = 0.83f / dsp->fConst0;
	dsp->fConst8 = 0.55f / dsp->fConst0;
	dsp->fConst9 = 0.001f * dsp->fConst0;
}
	
void instanceInitbb_delay(bb_delay* dsp, int sample_rate) {
	instanceConstantsbb_delay(dsp, sample_rate);
	instanceResetUserInterfacebb_delay(dsp);
	instanceClearbb_delay(dsp);
}

void initbb_delay(bb_delay* dsp, int sample_rate) {
	classInitbb_delay(sample_rate);
	instanceInitbb_delay(dsp, sample_rate);
}

void buildUserInterfacebb_delay(bb_delay* dsp, UIGlue* ui_interface) {
	ui_interface->openVerticalBox(ui_interface->uiInterface, "bbdelay");
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider6, "idx", "99");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "bpm", &dsp->fHslider6, (FAUSTFLOAT)1.2e+02f, (FAUSTFLOAT)2e+01f, (FAUSTFLOAT)4e+02f, (FAUSTFLOAT)0.001f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider4, "idx", "9");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "feedback", &dsp->fHslider4, (FAUSTFLOAT)52.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider5, "idx", "12");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "hpf", &dsp->fHslider5, (FAUSTFLOAT)62.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider0, "idx", "11");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "level", &dsp->fHslider0, (FAUSTFLOAT)106.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fEntry0, "idx", "15");
	ui_interface->addNumEntry(ui_interface->uiInterface, "ping", &dsp->fEntry0, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider2, "idx", "16");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "tape", &dsp->fHslider2, (FAUSTFLOAT)72.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fEntry2, "idx", "8");
	ui_interface->addNumEntry(ui_interface->uiInterface, "time", &dsp->fEntry2, (FAUSTFLOAT)7.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)12.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider3, "idx", "10");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "tone", &dsp->fHslider3, (FAUSTFLOAT)51.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fEntry1, "idx", "13");
	ui_interface->addNumEntry(ui_interface->uiInterface, "type", &dsp->fEntry1, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider7, "idx", "14");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "wear", &dsp->fHslider7, (FAUSTFLOAT)64.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider1, "idx", "17");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "width", &dsp->fHslider1, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->closeBox(ui_interface->uiInterface);
}

void computebb_delay(bb_delay* dsp, int count, FAUSTFLOAT** RESTRICT inputs, FAUSTFLOAT** RESTRICT outputs) {
	FAUSTFLOAT* input0 = inputs[0];
	FAUSTFLOAT* input1 = inputs[1];
	FAUSTFLOAT* output0 = outputs[0];
	FAUSTFLOAT* output1 = outputs[1];
	float fSlow0 = dsp->fConst3 * (float)(dsp->fHslider0);
	float fSlow1 = dsp->fConst1 * fmaxf(0.007874016f * (float)(dsp->fHslider1), (float)(dsp->fEntry0));
	int iSlow2 = (float)(dsp->fEntry1) > 0.5f;
	float fSlow3 = 0.023622047f * (float)(dsp->fHslider2) + 1.0f;
	float fSlow4 = 1.0f / fSlow3;
	float fSlow5 = (float)(iSlow2);
	float fSlow6 = 1.0f / tanf(dsp->fConst4 * (1.0f - 0.35f * fSlow5) * powf(2e+01f, 0.007874016f * (float)(dsp->fHslider3)));
	float fSlow7 = 1.0f - fSlow6;
	float fSlow8 = 1.0f / (fSlow6 + 1.0f);
	float fSlow9 = 0.0066929134f * (float)(dsp->fHslider4) * (0.08f * fSlow5 + 1.0f);
	float fSlow10 = tanf(dsp->fConst5 * powf(1e+02f, 0.007874016f * (float)(dsp->fHslider5)));
	float fSlow11 = bb_delay_faustpower2_f(fSlow10);
	float fSlow12 = 2.0f * (1.0f - 1.0f / fSlow11);
	float fSlow13 = 1.0f / fSlow10;
	float fSlow14 = (fSlow13 + -1.4142135f) / fSlow10 + 1.0f;
	float fSlow15 = (fSlow13 + 1.4142135f) / fSlow10 + 1.0f;
	float fSlow16 = 1.0f / fSlow15;
	float fSlow17 = 1.0f / (fSlow11 * fSlow15);
	float fSlow18 = ftbl0bb_delaySIG0[(int)((float)(dsp->fEntry2))];
	float fSlow19 = (float)(dsp->fHslider6);
	float fSlow20 = 6e+01f / fSlow19 * fSlow18;
	float fSlow21 = fmaxf(64.0f, fminf(520192.0f, dsp->fConst0 * (((fSlow20 > 4.0f) ? 3e+01f / fSlow19 * fSlow18 : fSlow20) + -0.004f)));
	float fSlow22 = (0.01496063f * (float)(dsp->fHslider7) + 0.1f) * fSlow5;
	/* C99 loop */
	{
		int i0;
		for (i0 = 0; i0 < count; i0 = i0 + 1) {
			dsp->iVec0[0] = 1;
			float fTemp0 = fSlow0 + dsp->fConst2 * dsp->fRec0[1];
			dsp->fRec0[0] = ((fabsf(fTemp0) > 1.1754944e-38f) ? fTemp0 : 0.0f);
			float fTemp1 = fSlow1 + dsp->fConst2 * dsp->fRec3[1];
			dsp->fRec3[0] = ((fabsf(fTemp1) > 1.1754944e-38f) ? fTemp1 : 0.0f);
			float fTemp2 = 1.0f - dsp->fRec3[0];
			float fTemp3 = ((iSlow2) ? fSlow4 * tanhf(fSlow3 * dsp->fRec1[1]) : dsp->fRec1[1]);
			dsp->fVec1[0] = fTemp3;
			float fTemp4 = fSlow8 * (fSlow7 * dsp->fRec5[1] - (fTemp3 + dsp->fVec1[1]));
			dsp->fRec5[0] = ((fabsf(-fTemp4) > 1.1754944e-38f) ? -fTemp4 : 0.0f);
			float fTemp5 = dsp->fRec5[0] + 0.995f * dsp->fRec4[1] - dsp->fRec5[1];
			dsp->fRec4[0] = ((fabsf(fTemp5) > 1.1754944e-38f) ? fTemp5 : 0.0f);
			float fTemp6 = ((iSlow2) ? fSlow4 * tanhf(fSlow3 * dsp->fRec2[1]) : dsp->fRec2[1]);
			dsp->fVec2[0] = fTemp6;
			float fTemp7 = fSlow8 * (fSlow7 * dsp->fRec7[1] - (fTemp6 + dsp->fVec2[1]));
			dsp->fRec7[0] = ((fabsf(-fTemp7) > 1.1754944e-38f) ? -fTemp7 : 0.0f);
			float fTemp8 = dsp->fRec7[0] + 0.995f * dsp->fRec6[1] - dsp->fRec7[1];
			dsp->fRec6[0] = ((fabsf(fTemp8) > 1.1754944e-38f) ? fTemp8 : 0.0f);
			float fTemp9 = 0.5f * ((float)(input0[i0]) + (float)(input1[i0])) - fSlow16 * (fSlow14 * dsp->fRec8[2] + fSlow12 * dsp->fRec8[1]);
			dsp->fRec8[0] = ((fabsf(fTemp9) > 1.1754944e-38f) ? fTemp9 : 0.0f);
			float fTemp10 = dsp->fRec8[2] + (dsp->fRec8[0] - 2.0f * dsp->fRec8[1]);
			float fTemp11 = fSlow17 * fTemp10 + fSlow9 * (dsp->fRec3[0] * dsp->fRec6[0] + dsp->fRec4[0] * fTemp2);
			dsp->fVec3[dsp->IOTA0 & 1048575] = fTemp11;
			float fTemp12 = ((dsp->fRec9[1] != 0.0f) ? (((dsp->fRec10[1] > 0.0f) & (dsp->fRec10[1] < 1.0f)) ? dsp->fRec9[1] : 0.0f) : (((dsp->fRec10[1] == 0.0f) & (fSlow21 != dsp->fRec11[1])) ? 0.00048828125f : (((dsp->fRec10[1] == 1.0f) & (fSlow21 != dsp->fRec12[1])) ? -0.00048828125f : 0.0f)));
			dsp->fRec9[0] = ((fabsf(fTemp12) > 1.1754944e-38f) ? fTemp12 : 0.0f);
			float fTemp13 = fmaxf(0.0f, fminf(1.0f, dsp->fRec10[1] + fTemp12));
			dsp->fRec10[0] = ((fabsf(fTemp13) > 1.1754944e-38f) ? fTemp13 : 0.0f);
			float fTemp14 = (((dsp->fRec10[1] >= 1.0f) & (dsp->fRec12[1] != fSlow21)) ? fSlow21 : dsp->fRec11[1]);
			dsp->fRec11[0] = ((fabsf(fTemp14) > 1.1754944e-38f) ? fTemp14 : 0.0f);
			float fTemp15 = (((dsp->fRec10[1] <= 0.0f) & (dsp->fRec11[1] != fSlow21)) ? fSlow21 : dsp->fRec12[1]);
			dsp->fRec12[0] = ((fabsf(fTemp15) > 1.1754944e-38f) ? fTemp15 : 0.0f);
			int iTemp16 = (int)(fminf(524288.0f, fmaxf(0.0f, dsp->fRec11[0])));
			float fTemp17 = dsp->fVec3[(dsp->IOTA0 - iTemp16) & 1048575];
			int iTemp18 = (int)(fminf(524288.0f, fmaxf(0.0f, dsp->fRec12[0])));
			float fTemp19 = fTemp17 + dsp->fRec10[0] * (dsp->fVec3[(dsp->IOTA0 - iTemp18) & 1048575] - fTemp17);
			dsp->fVec4[dsp->IOTA0 & 2047] = fTemp19;
			int iTemp20 = 1 - dsp->iVec0[1];
			float fTemp21 = ((iTemp20) ? 0.0f : dsp->fConst6 + dsp->fRec14[1]);
			float fTemp22 = fTemp21 - floorf(fTemp21);
			dsp->fRec14[0] = ((fabsf(fTemp22) > 1.1754944e-38f) ? fTemp22 : 0.0f);
			float fTemp23 = ((iTemp20) ? 0.0f : dsp->fConst7 + dsp->fRec15[1]);
			float fTemp24 = fTemp23 - floorf(fTemp23);
			dsp->fRec15[0] = ((fabsf(fTemp24) > 1.1754944e-38f) ? fTemp24 : 0.0f);
			float fTemp25 = ((iTemp20) ? 0.0f : dsp->fConst8 + dsp->fRec16[1]);
			float fTemp26 = fTemp25 - floorf(fTemp25);
			dsp->fRec16[0] = ((fabsf(fTemp26) > 1.1754944e-38f) ? fTemp26 : 0.0f);
			float fTemp27 = dsp->fConst9 * (fSlow22 * (1.5f * (0.7f * ftbl1bb_delaySIG1[max_i(0, min_i((int)(65536.0f * dsp->fRec16[0]), 65535))] + 0.3f * ftbl1bb_delaySIG1[max_i(0, min_i((int)(65536.0f * dsp->fRec15[0]), 65535))]) + 0.15f * ftbl1bb_delaySIG1[max_i(0, min_i((int)(65536.0f * dsp->fRec14[0]), 65535))]) + 4.0f);
			float fTemp28 = fTemp27 + -0.999995f;
			int iTemp29 = (int)(fTemp28);
			int iTemp30 = min_i(2048, max_i(0, iTemp29 + 3));
			float fTemp31 = floorf(fTemp28);
			float fTemp32 = fTemp27 + (-2.0f - fTemp31);
			float fTemp33 = fTemp27 + (-1.0f - fTemp31);
			float fTemp34 = fTemp27 - fTemp31;
			float fTemp35 = fTemp34 * fTemp33;
			float fTemp36 = fTemp35 * fTemp32;
			int iTemp37 = min_i(2048, max_i(0, iTemp29 + 2));
			int iTemp38 = min_i(2048, max_i(0, iTemp29));
			int iTemp39 = min_i(2048, max_i(0, iTemp29 + 1));
			float fTemp40 = fTemp27 + (-3.0f - fTemp31);
			float fTemp41 = fTemp40 * (fTemp32 * (0.5f * fTemp34 * dsp->fVec4[(dsp->IOTA0 - iTemp39) & 2047] - 0.16666667f * dsp->fVec4[(dsp->IOTA0 - iTemp38) & 2047] * fTemp33) - 0.5f * fTemp35 * dsp->fVec4[(dsp->IOTA0 - iTemp37) & 2047]) + 0.16666667f * fTemp36 * dsp->fVec4[(dsp->IOTA0 - iTemp30) & 2047];
			dsp->fRec1[0] = ((fabsf(fTemp41) > 1.1754944e-38f) ? fTemp41 : 0.0f);
			float fTemp42 = fSlow17 * (1.0f - 0.25f * dsp->fRec3[0]) * fTemp10 + fSlow9 * (dsp->fRec3[0] * dsp->fRec4[0] + dsp->fRec6[0] * fTemp2);
			dsp->fVec6[dsp->IOTA0 & 1048575] = fTemp42;
			float fTemp43 = dsp->fVec6[(dsp->IOTA0 - iTemp16) & 1048575];
			float fTemp44 = fTemp43 + dsp->fRec10[0] * (dsp->fVec6[(dsp->IOTA0 - iTemp18) & 1048575] - fTemp43);
			dsp->fVec7[dsp->IOTA0 & 2047] = fTemp44;
			float fTemp45 = fTemp40 * (fTemp32 * (0.5f * fTemp34 * dsp->fVec7[(dsp->IOTA0 - iTemp39) & 2047] - 0.16666667f * fTemp33 * dsp->fVec7[(dsp->IOTA0 - iTemp38) & 2047]) - 0.5f * fTemp35 * dsp->fVec7[(dsp->IOTA0 - iTemp37) & 2047]) + 0.16666667f * fTemp36 * dsp->fVec7[(dsp->IOTA0 - iTemp30) & 2047];
			dsp->fRec2[0] = ((fabsf(fTemp45) > 1.1754944e-38f) ? fTemp45 : 0.0f);
			output0[i0] = (FAUSTFLOAT)(dsp->fRec1[0] * dsp->fRec0[0]);
			output1[i0] = (FAUSTFLOAT)(dsp->fRec0[0] * dsp->fRec2[0]);
			dsp->iVec0[1] = dsp->iVec0[0];
			dsp->fRec0[1] = dsp->fRec0[0];
			dsp->fRec3[1] = dsp->fRec3[0];
			dsp->fVec1[1] = dsp->fVec1[0];
			dsp->fRec5[1] = dsp->fRec5[0];
			dsp->fRec4[1] = dsp->fRec4[0];
			dsp->fVec2[1] = dsp->fVec2[0];
			dsp->fRec7[1] = dsp->fRec7[0];
			dsp->fRec6[1] = dsp->fRec6[0];
			dsp->fRec8[2] = dsp->fRec8[1];
			dsp->fRec8[1] = dsp->fRec8[0];
			dsp->IOTA0 = dsp->IOTA0 + 1;
			dsp->fRec9[1] = dsp->fRec9[0];
			dsp->fRec10[1] = dsp->fRec10[0];
			dsp->fRec11[1] = dsp->fRec11[0];
			dsp->fRec12[1] = dsp->fRec12[0];
			dsp->fRec14[1] = dsp->fRec14[0];
			dsp->fRec15[1] = dsp->fRec15[0];
			dsp->fRec16[1] = dsp->fRec16[0];
			dsp->fRec1[1] = dsp->fRec1[0];
			dsp->fRec2[1] = dsp->fRec2[0];
		}
	}
}

#ifdef __cplusplus
}
#endif

#endif
