/* ------------------------------------------------------------
name: "bbchorus"
Code generated with Faust 2.81.10 (https://faust.grame.fr)
Compilation options: -lang c -ct 1 -cn bb_chorus -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1
------------------------------------------------------------ */

#ifndef  __bb_chorus_H__
#define  __bb_chorus_H__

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

static float bb_chorus_faustpower2_f(float value) {
	return value * value;
}

#ifndef FAUSTCLASS 
#define FAUSTCLASS bb_chorus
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
	float fConst3;
	float fConst4;
	float fConst5;
	float fConst6;
	float fConst7;
	float fConst8;
	float fConst9;
	float fConst10;
	float fRec1[3];
	int IOTA0;
	float fVec1[4096];
	FAUSTFLOAT fEntry0;
	float fConst11;
	float fRec2[2];
	float fConst12;
	float fConst13;
	float fConst14;
	float fRec3[2];
	float fRec4[2];
	float fConst15;
	float fRec0[3];
	float fRec5[2];
	float fRec6[3];
} bb_chorus;

bb_chorus* newbb_chorus() { 
	bb_chorus* dsp = (bb_chorus*)calloc(1, sizeof(bb_chorus));
	return dsp;
}

void deletebb_chorus(bb_chorus* dsp) { 
	free(dsp);
}

void metadatabb_chorus(MetaGlue* m) { 
	m->declare(m->metaInterface, "basics.lib/name", "Faust Basic Element Library");
	m->declare(m->metaInterface, "basics.lib/version", "1.22.0");
	m->declare(m->metaInterface, "compile_options", "-lang c -ct 1 -cn bb_chorus -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1");
	m->declare(m->metaInterface, "delays.lib/fdelay3:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "delays.lib/fdelayltv:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "delays.lib/name", "Faust Delay Library");
	m->declare(m->metaInterface, "delays.lib/version", "1.2.0");
	m->declare(m->metaInterface, "filename", "chorus.dsp");
	m->declare(m->metaInterface, "filters.lib/fir:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/fir:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/fir:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/iir:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/iir:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/iir:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/lowpass0_highpass1", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/lowpass0_highpass1:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/lowpass:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/lowpass:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/lowpass:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/name", "Faust Filters Library");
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
	m->declare(m->metaInterface, "name", "bbchorus");
	m->declare(m->metaInterface, "oscillators.lib/lf_sawpos:author", "Bart Brouns, revised by Stéphane Letz");
	m->declare(m->metaInterface, "oscillators.lib/lf_sawpos:licence", "STK-4.3");
	m->declare(m->metaInterface, "oscillators.lib/lf_triangle:author", "Bart Brouns");
	m->declare(m->metaInterface, "oscillators.lib/lf_triangle:licence", "STK-4.3");
	m->declare(m->metaInterface, "oscillators.lib/name", "Faust Oscillator Library");
	m->declare(m->metaInterface, "oscillators.lib/saw1:author", "Bart Brouns");
	m->declare(m->metaInterface, "oscillators.lib/saw1:licence", "STK-4.3");
	m->declare(m->metaInterface, "oscillators.lib/version", "1.6.0");
	m->declare(m->metaInterface, "platform.lib/name", "Generic Platform Library");
	m->declare(m->metaInterface, "platform.lib/version", "1.3.0");
	m->declare(m->metaInterface, "signals.lib/name", "Faust Signal Routing Library");
	m->declare(m->metaInterface, "signals.lib/version", "1.6.0");
}

int getSampleRatebb_chorus(bb_chorus* RESTRICT dsp) {
	return dsp->fSampleRate;
}

int getNumInputsbb_chorus(bb_chorus* RESTRICT dsp) {
	return 2;
}
int getNumOutputsbb_chorus(bb_chorus* RESTRICT dsp) {
	return 2;
}

void classInitbb_chorus(int sample_rate) {
}

void instanceResetUserInterfacebb_chorus(bb_chorus* dsp) {
	dsp->fEntry0 = (FAUSTFLOAT)(1.0f);
}

void instanceClearbb_chorus(bb_chorus* dsp) {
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
		for (l1 = 0; l1 < 3; l1 = l1 + 1) {
			dsp->fRec1[l1] = 0.0f;
		}
	}
	dsp->IOTA0 = 0;
	/* C99 loop */
	{
		int l2;
		for (l2 = 0; l2 < 4096; l2 = l2 + 1) {
			dsp->fVec1[l2] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l3;
		for (l3 = 0; l3 < 2; l3 = l3 + 1) {
			dsp->fRec2[l3] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l4;
		for (l4 = 0; l4 < 2; l4 = l4 + 1) {
			dsp->fRec3[l4] = 0.0f;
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
		for (l6 = 0; l6 < 3; l6 = l6 + 1) {
			dsp->fRec0[l6] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l7;
		for (l7 = 0; l7 < 2; l7 = l7 + 1) {
			dsp->fRec5[l7] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l8;
		for (l8 = 0; l8 < 3; l8 = l8 + 1) {
			dsp->fRec6[l8] = 0.0f;
		}
	}
}

void instanceConstantsbb_chorus(bb_chorus* dsp, int sample_rate) {
	dsp->fSampleRate = sample_rate;
	dsp->fConst0 = fminf(1.92e+05f, fmaxf(1.0f, (float)(dsp->fSampleRate)));
	dsp->fConst1 = tanf(25132.742f / dsp->fConst0);
	dsp->fConst2 = 2.0f * (1.0f - 1.0f / bb_chorus_faustpower2_f(dsp->fConst1));
	dsp->fConst3 = 1.0f / dsp->fConst1;
	dsp->fConst4 = (dsp->fConst3 + -1.4142135f) / dsp->fConst1 + 1.0f;
	dsp->fConst5 = 1.0f / ((dsp->fConst3 + 1.4142135f) / dsp->fConst1 + 1.0f);
	dsp->fConst6 = tanf(29845.13f / dsp->fConst0);
	dsp->fConst7 = 2.0f * (1.0f - 1.0f / bb_chorus_faustpower2_f(dsp->fConst6));
	dsp->fConst8 = 1.0f / dsp->fConst6;
	dsp->fConst9 = (dsp->fConst8 + -1.4142135f) / dsp->fConst6 + 1.0f;
	dsp->fConst10 = 1.0f / ((dsp->fConst8 + 1.4142135f) / dsp->fConst6 + 1.0f);
	dsp->fConst11 = 1.0f / dsp->fConst0;
	dsp->fConst12 = 44.1f / dsp->fConst0;
	dsp->fConst13 = 1.0f - dsp->fConst12;
	dsp->fConst14 = 22.05f / dsp->fConst0;
	dsp->fConst15 = 0.001f * dsp->fConst0;
}
	
void instanceInitbb_chorus(bb_chorus* dsp, int sample_rate) {
	instanceConstantsbb_chorus(dsp, sample_rate);
	instanceResetUserInterfacebb_chorus(dsp);
	instanceClearbb_chorus(dsp);
}

void initbb_chorus(bb_chorus* dsp, int sample_rate) {
	classInitbb_chorus(sample_rate);
	instanceInitbb_chorus(dsp, sample_rate);
}

void buildUserInterfacebb_chorus(bb_chorus* dsp, UIGlue* ui_interface) {
	ui_interface->openVerticalBox(ui_interface->uiInterface, "bbchorus");
	ui_interface->declare(ui_interface->uiInterface, &dsp->fEntry0, "idx", "0");
	ui_interface->addNumEntry(ui_interface->uiInterface, "mode", &dsp->fEntry0, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)3.0f, (FAUSTFLOAT)1.0f);
	ui_interface->closeBox(ui_interface->uiInterface);
}

void computebb_chorus(bb_chorus* dsp, int count, FAUSTFLOAT** RESTRICT inputs, FAUSTFLOAT** RESTRICT outputs) {
	FAUSTFLOAT* input0 = inputs[0];
	FAUSTFLOAT* input1 = inputs[1];
	FAUSTFLOAT* output0 = outputs[0];
	FAUSTFLOAT* output1 = outputs[1];
	float fSlow0 = (float)(dsp->fEntry0);
	int iSlow1 = (int)(fSlow0);
	int iSlow2 = iSlow1 >= 2;
	int iSlow3 = iSlow1 >= 1;
	int iSlow4 = iSlow1 >= 3;
	float fSlow5 = dsp->fConst11 * ((iSlow2) ? ((iSlow4) ? 9.75f : 0.863f) : ((iSlow3) ? 0.513f : 0.0f));
	float fSlow6 = ((iSlow2) ? ((iSlow4) ? 3.22f : 1.66f) : ((iSlow3) ? 1.54f : 0.0f));
	float fSlow7 = ((iSlow2) ? ((iSlow4) ? 3.56f : 5.35f) : ((iSlow3) ? 5.15f : 0.0f));
	float fSlow8 = dsp->fConst14 * (fSlow7 - fSlow6);
	float fSlow9 = dsp->fConst14 * (fSlow6 + fSlow7);
	float fSlow10 = dsp->fConst12 * (float)(fSlow0 > 0.0f);
	/* C99 loop */
	{
		int i0;
		for (i0 = 0; i0 < count; i0 = i0 + 1) {
			dsp->iVec0[0] = 1;
			float fTemp0 = 0.5f * ((float)(input0[i0]) + (float)(input1[i0])) - dsp->fConst10 * (dsp->fConst9 * dsp->fRec1[2] + dsp->fConst7 * dsp->fRec1[1]);
			dsp->fRec1[0] = ((fabsf(fTemp0) > 1.1754944e-38f) ? fTemp0 : 0.0f);
			float fTemp1 = dsp->fRec1[2] + dsp->fRec1[0] + 2.0f * dsp->fRec1[1];
			dsp->fVec1[dsp->IOTA0 & 4095] = fTemp1;
			float fTemp2 = ((1 - dsp->iVec0[1]) ? 0.0f : dsp->fRec2[1] + fSlow5);
			float fTemp3 = fTemp2 - floorf(fTemp2);
			dsp->fRec2[0] = ((fabsf(fTemp3) > 1.1754944e-38f) ? fTemp3 : 0.0f);
			float fTemp4 = fSlow8 + dsp->fConst13 * dsp->fRec3[1];
			dsp->fRec3[0] = ((fabsf(fTemp4) > 1.1754944e-38f) ? fTemp4 : 0.0f);
			float fTemp5 = dsp->fRec3[0] * (2.0f * (1.0f - fabsf(2.0f * dsp->fRec2[0] + -1.0f)) + -1.0f);
			float fTemp6 = fSlow9 + dsp->fConst13 * dsp->fRec4[1];
			dsp->fRec4[0] = ((fabsf(fTemp6) > 1.1754944e-38f) ? fTemp6 : 0.0f);
			float fTemp7 = dsp->fConst15 * (dsp->fRec4[0] + fTemp5);
			float fTemp8 = fTemp7 + -0.999995f;
			int iTemp9 = (int)(fTemp8);
			float fTemp10 = floorf(fTemp8);
			float fTemp11 = fTemp7 + (-2.0f - fTemp10);
			float fTemp12 = fTemp7 + (-1.0f - fTemp10);
			float fTemp13 = fTemp7 - fTemp10;
			float fTemp14 = fTemp13 * fTemp12;
			float fTemp15 = dsp->fConst10 * ((fTemp7 + (-3.0f - fTemp10)) * (fTemp11 * (0.5f * fTemp13 * dsp->fVec1[(dsp->IOTA0 - min_i(2048, max_i(0, iTemp9 + 1))) & 4095] - 0.16666667f * dsp->fVec1[(dsp->IOTA0 - min_i(2048, max_i(0, iTemp9))) & 4095] * fTemp12) - 0.5f * fTemp14 * dsp->fVec1[(dsp->IOTA0 - min_i(2048, max_i(0, iTemp9 + 2))) & 4095]) + 0.16666667f * fTemp14 * fTemp11 * dsp->fVec1[(dsp->IOTA0 - min_i(2048, max_i(0, iTemp9 + 3))) & 4095]) - dsp->fConst5 * (dsp->fConst4 * dsp->fRec0[2] + dsp->fConst2 * dsp->fRec0[1]);
			dsp->fRec0[0] = ((fabsf(fTemp15) > 1.1754944e-38f) ? fTemp15 : 0.0f);
			float fTemp16 = fSlow10 + dsp->fConst13 * dsp->fRec5[1];
			dsp->fRec5[0] = ((fabsf(fTemp16) > 1.1754944e-38f) ? fTemp16 : 0.0f);
			output0[i0] = (FAUSTFLOAT)(dsp->fConst5 * dsp->fRec5[0] * (dsp->fRec0[2] + dsp->fRec0[0] + 2.0f * dsp->fRec0[1]));
			float fTemp17 = dsp->fConst15 * (dsp->fRec4[0] - fTemp5);
			float fTemp18 = fTemp17 + -0.999995f;
			int iTemp19 = (int)(fTemp18);
			float fTemp20 = floorf(fTemp18);
			float fTemp21 = fTemp17 + (-2.0f - fTemp20);
			float fTemp22 = fTemp17 + (-1.0f - fTemp20);
			float fTemp23 = fTemp17 - fTemp20;
			float fTemp24 = fTemp23 * fTemp22;
			float fTemp25 = dsp->fConst10 * ((fTemp17 + (-3.0f - fTemp20)) * (fTemp21 * (0.5f * fTemp23 * dsp->fVec1[(dsp->IOTA0 - min_i(2048, max_i(0, iTemp19 + 1))) & 4095] - 0.16666667f * dsp->fVec1[(dsp->IOTA0 - min_i(2048, max_i(0, iTemp19))) & 4095] * fTemp22) - 0.5f * fTemp24 * dsp->fVec1[(dsp->IOTA0 - min_i(2048, max_i(0, iTemp19 + 2))) & 4095]) + 0.16666667f * fTemp24 * fTemp21 * dsp->fVec1[(dsp->IOTA0 - min_i(2048, max_i(0, iTemp19 + 3))) & 4095]) - dsp->fConst5 * (dsp->fConst4 * dsp->fRec6[2] + dsp->fConst2 * dsp->fRec6[1]);
			dsp->fRec6[0] = ((fabsf(fTemp25) > 1.1754944e-38f) ? fTemp25 : 0.0f);
			output1[i0] = (FAUSTFLOAT)(dsp->fConst5 * dsp->fRec5[0] * (dsp->fRec6[2] + dsp->fRec6[0] + 2.0f * dsp->fRec6[1]));
			dsp->iVec0[1] = dsp->iVec0[0];
			dsp->fRec1[2] = dsp->fRec1[1];
			dsp->fRec1[1] = dsp->fRec1[0];
			dsp->IOTA0 = dsp->IOTA0 + 1;
			dsp->fRec2[1] = dsp->fRec2[0];
			dsp->fRec3[1] = dsp->fRec3[0];
			dsp->fRec4[1] = dsp->fRec4[0];
			dsp->fRec0[2] = dsp->fRec0[1];
			dsp->fRec0[1] = dsp->fRec0[0];
			dsp->fRec5[1] = dsp->fRec5[0];
			dsp->fRec6[2] = dsp->fRec6[1];
			dsp->fRec6[1] = dsp->fRec6[0];
		}
	}
}

#ifdef __cplusplus
}
#endif

#endif
