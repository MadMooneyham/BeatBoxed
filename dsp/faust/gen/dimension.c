/* ------------------------------------------------------------
name: "bbdimension"
Code generated with Faust 2.81.10 (https://faust.grame.fr)
Compilation options: -lang c -ct 1 -cn bb_dimension -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1
------------------------------------------------------------ */

#ifndef  __bb_dimension_H__
#define  __bb_dimension_H__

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

static float bb_dimension_faustpower2_f(float value) {
	return value * value;
}

#ifndef FAUSTCLASS 
#define FAUSTCLASS bb_dimension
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
	float fConst4;
	float fRec1[3];
	int IOTA0;
	float fVec1[2048];
	FAUSTFLOAT fEntry0;
	float fConst5;
	float fRec2[2];
	float fRec3[2];
	float fConst6;
	FAUSTFLOAT fHslider2;
	float fRec4[2];
} bb_dimension;

bb_dimension* newbb_dimension() { 
	bb_dimension* dsp = (bb_dimension*)calloc(1, sizeof(bb_dimension));
	return dsp;
}

void deletebb_dimension(bb_dimension* dsp) { 
	free(dsp);
}

void metadatabb_dimension(MetaGlue* m) { 
	m->declare(m->metaInterface, "basics.lib/name", "Faust Basic Element Library");
	m->declare(m->metaInterface, "basics.lib/version", "1.22.0");
	m->declare(m->metaInterface, "compile_options", "-lang c -ct 1 -cn bb_dimension -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1");
	m->declare(m->metaInterface, "delays.lib/fdelay3:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "delays.lib/fdelayltv:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "delays.lib/name", "Faust Delay Library");
	m->declare(m->metaInterface, "delays.lib/version", "1.2.0");
	m->declare(m->metaInterface, "filename", "dimension.dsp");
	m->declare(m->metaInterface, "filters.lib/fir:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/fir:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/fir:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/iir:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "filters.lib/iir:copyright", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "filters.lib/iir:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "filters.lib/lowpass0_highpass1", "Copyright (C) 2003-2019 by Julius O. Smith III <jos@ccrma.stanford.edu>");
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
	m->declare(m->metaInterface, "name", "bbdimension");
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

int getSampleRatebb_dimension(bb_dimension* RESTRICT dsp) {
	return dsp->fSampleRate;
}

int getNumInputsbb_dimension(bb_dimension* RESTRICT dsp) {
	return 2;
}
int getNumOutputsbb_dimension(bb_dimension* RESTRICT dsp) {
	return 2;
}

void classInitbb_dimension(int sample_rate) {
}

void instanceResetUserInterfacebb_dimension(bb_dimension* dsp) {
	dsp->fHslider0 = (FAUSTFLOAT)(9e+01f);
	dsp->fHslider1 = (FAUSTFLOAT)(64.0f);
	dsp->fEntry0 = (FAUSTFLOAT)(1.0f);
	dsp->fHslider2 = (FAUSTFLOAT)(1e+02f);
}

void instanceClearbb_dimension(bb_dimension* dsp) {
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
		for (l2 = 0; l2 < 3; l2 = l2 + 1) {
			dsp->fRec1[l2] = 0.0f;
		}
	}
	dsp->IOTA0 = 0;
	/* C99 loop */
	{
		int l3;
		for (l3 = 0; l3 < 2048; l3 = l3 + 1) {
			dsp->fVec1[l3] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l4;
		for (l4 = 0; l4 < 2; l4 = l4 + 1) {
			dsp->fRec2[l4] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l5;
		for (l5 = 0; l5 < 2; l5 = l5 + 1) {
			dsp->fRec3[l5] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l6;
		for (l6 = 0; l6 < 2; l6 = l6 + 1) {
			dsp->fRec4[l6] = 0.0f;
		}
	}
}

void instanceConstantsbb_dimension(bb_dimension* dsp, int sample_rate) {
	dsp->fSampleRate = sample_rate;
	dsp->fConst0 = fminf(1.92e+05f, fmaxf(1.0f, (float)(dsp->fSampleRate)));
	dsp->fConst1 = 44.1f / dsp->fConst0;
	dsp->fConst2 = 1.0f - dsp->fConst1;
	dsp->fConst3 = 0.34724408f / dsp->fConst0;
	dsp->fConst4 = 12566.371f / dsp->fConst0;
	dsp->fConst5 = 1.0f / dsp->fConst0;
	dsp->fConst6 = 0.001f * dsp->fConst0;
}
	
void instanceInitbb_dimension(bb_dimension* dsp, int sample_rate) {
	instanceConstantsbb_dimension(dsp, sample_rate);
	instanceResetUserInterfacebb_dimension(dsp);
	instanceClearbb_dimension(dsp);
}

void initbb_dimension(bb_dimension* dsp, int sample_rate) {
	classInitbb_dimension(sample_rate);
	instanceInitbb_dimension(dsp, sample_rate);
}

void buildUserInterfacebb_dimension(bb_dimension* dsp, UIGlue* ui_interface) {
	ui_interface->openVerticalBox(ui_interface->uiInterface, "bbdimension");
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider1, "idx", "3");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "color", &dsp->fHslider1, (FAUSTFLOAT)64.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider0, "idx", "1");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "mix", &dsp->fHslider0, (FAUSTFLOAT)9e+01f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fEntry0, "idx", "0");
	ui_interface->addNumEntry(ui_interface->uiInterface, "mode", &dsp->fEntry0, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)4.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider2, "idx", "2");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "width", &dsp->fHslider2, (FAUSTFLOAT)1e+02f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->closeBox(ui_interface->uiInterface);
}

void computebb_dimension(bb_dimension* dsp, int count, FAUSTFLOAT** RESTRICT inputs, FAUSTFLOAT** RESTRICT outputs) {
	FAUSTFLOAT* input0 = inputs[0];
	FAUSTFLOAT* input1 = inputs[1];
	FAUSTFLOAT* output0 = outputs[0];
	FAUSTFLOAT* output1 = outputs[1];
	float fSlow0 = dsp->fConst3 * (float)(dsp->fHslider0);
	float fSlow1 = tanf(dsp->fConst4 * powf(4.0f, 0.007874016f * (float)(dsp->fHslider1)));
	float fSlow2 = 2.0f * (1.0f - 1.0f / bb_dimension_faustpower2_f(fSlow1));
	float fSlow3 = 1.0f / fSlow1;
	float fSlow4 = (fSlow3 + -1.4142135f) / fSlow1 + 1.0f;
	float fSlow5 = 1.0f / ((fSlow3 + 1.4142135f) / fSlow1 + 1.0f);
	int iSlow6 = (int)((float)(dsp->fEntry0)) + -1;
	int iSlow7 = iSlow6 >= 2;
	int iSlow8 = iSlow6 >= 3;
	float fSlow9 = dsp->fConst5 * ((iSlow7) ? ((iSlow8) ? 0.5f : 0.3f) : 0.25f);
	float fSlow10 = dsp->fConst1 * ((iSlow7) ? ((iSlow8) ? 0.5f : 0.35f) : ((iSlow6 >= 1) ? 0.25f : 0.15f));
	float fSlow11 = dsp->fConst3 * (float)(dsp->fHslider2);
	/* C99 loop */
	{
		int i0;
		for (i0 = 0; i0 < count; i0 = i0 + 1) {
			dsp->iVec0[0] = 1;
			float fTemp0 = fSlow0 + dsp->fConst2 * dsp->fRec0[1];
			dsp->fRec0[0] = ((fabsf(fTemp0) > 1.1754944e-38f) ? fTemp0 : 0.0f);
			float fTemp1 = 0.3f * dsp->fRec0[0] + 1.0f;
			float fTemp2 = (float)(input1[i0]);
			float fTemp3 = (float)(input0[i0]);
			float fTemp4 = 0.5f * (fTemp3 + fTemp2) - fSlow5 * (fSlow4 * dsp->fRec1[2] + fSlow2 * dsp->fRec1[1]);
			dsp->fRec1[0] = ((fabsf(fTemp4) > 1.1754944e-38f) ? fTemp4 : 0.0f);
			float fTemp5 = fSlow5 * (dsp->fRec1[2] + dsp->fRec1[0] + 2.0f * dsp->fRec1[1]);
			dsp->fVec1[dsp->IOTA0 & 2047] = fTemp5;
			float fTemp6 = ((1 - dsp->iVec0[1]) ? 0.0f : dsp->fRec2[1] + fSlow9);
			float fTemp7 = fTemp6 - floorf(fTemp6);
			dsp->fRec2[0] = ((fabsf(fTemp7) > 1.1754944e-38f) ? fTemp7 : 0.0f);
			float fTemp8 = fSlow10 + dsp->fConst2 * dsp->fRec3[1];
			dsp->fRec3[0] = ((fabsf(fTemp8) > 1.1754944e-38f) ? fTemp8 : 0.0f);
			float fTemp9 = dsp->fRec3[0] * (2.0f * (1.0f - fabsf(2.0f * dsp->fRec2[0] + -1.0f)) + -1.0f);
			float fTemp10 = dsp->fConst6 * (4.0f - fTemp9);
			float fTemp11 = fTemp10 + -0.999995f;
			int iTemp12 = (int)(fTemp11);
			float fTemp13 = floorf(fTemp11);
			float fTemp14 = fTemp10 + (-2.0f - fTemp13);
			float fTemp15 = fTemp10 + (-1.0f - fTemp13);
			float fTemp16 = fTemp10 - fTemp13;
			float fTemp17 = fTemp16 * fTemp15;
			float fTemp18 = (fTemp10 + (-3.0f - fTemp13)) * (fTemp14 * (0.5f * fTemp16 * dsp->fVec1[(dsp->IOTA0 - min_i(1024, max_i(0, iTemp12 + 1))) & 2047] - 0.16666667f * dsp->fVec1[(dsp->IOTA0 - min_i(1024, max_i(0, iTemp12))) & 2047] * fTemp15) - 0.5f * fTemp17 * dsp->fVec1[(dsp->IOTA0 - min_i(1024, max_i(0, iTemp12 + 2))) & 2047]) + 0.16666667f * fTemp17 * fTemp14 * dsp->fVec1[(dsp->IOTA0 - min_i(1024, max_i(0, iTemp12 + 3))) & 2047];
			float fTemp19 = fSlow11 + dsp->fConst2 * dsp->fRec4[1];
			dsp->fRec4[0] = ((fabsf(fTemp19) > 1.1754944e-38f) ? fTemp19 : 0.0f);
			float fTemp20 = dsp->fConst6 * (fTemp9 + 4.0f);
			float fTemp21 = fTemp20 + -0.999995f;
			int iTemp22 = (int)(fTemp21);
			float fTemp23 = floorf(fTemp21);
			float fTemp24 = fTemp20 + (-2.0f - fTemp23);
			float fTemp25 = fTemp20 + (-1.0f - fTemp23);
			float fTemp26 = fTemp20 - fTemp23;
			float fTemp27 = fTemp26 * fTemp25;
			float fTemp28 = (fTemp20 + (-3.0f - fTemp23)) * (fTemp24 * (0.5f * fTemp26 * dsp->fVec1[(dsp->IOTA0 - min_i(1024, max_i(0, iTemp22 + 1))) & 2047] - 0.16666667f * dsp->fVec1[(dsp->IOTA0 - min_i(1024, max_i(0, iTemp22))) & 2047] * fTemp25) - 0.5f * fTemp27 * dsp->fVec1[(dsp->IOTA0 - min_i(1024, max_i(0, iTemp22 + 2))) & 2047]) + 0.16666667f * fTemp27 * fTemp24 * dsp->fVec1[(dsp->IOTA0 - min_i(1024, max_i(0, iTemp22 + 3))) & 2047];
			output0[i0] = (FAUSTFLOAT)((fTemp3 + dsp->fRec0[0] * (fTemp28 - dsp->fRec4[0] * fTemp18)) / fTemp1);
			output1[i0] = (FAUSTFLOAT)((fTemp2 + dsp->fRec0[0] * (fTemp18 - dsp->fRec4[0] * fTemp28)) / fTemp1);
			dsp->iVec0[1] = dsp->iVec0[0];
			dsp->fRec0[1] = dsp->fRec0[0];
			dsp->fRec1[2] = dsp->fRec1[1];
			dsp->fRec1[1] = dsp->fRec1[0];
			dsp->IOTA0 = dsp->IOTA0 + 1;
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
