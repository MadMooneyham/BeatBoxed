/* ------------------------------------------------------------
name: "bbglue"
Code generated with Faust 2.81.10 (https://faust.grame.fr)
Compilation options: -lang c -ct 1 -cn bb_glue -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1
------------------------------------------------------------ */

#ifndef  __bb_glue_H__
#define  __bb_glue_H__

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


#ifndef FAUSTCLASS 
#define FAUSTCLASS bb_glue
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
	FAUSTFLOAT fEntry0;
	FAUSTFLOAT fHslider0;
	float fConst2;
	float fConst3;
	float fRec1[2];
	FAUSTFLOAT fHslider1;
	float fConst4;
	float fRec0[2];
} bb_glue;

bb_glue* newbb_glue() { 
	bb_glue* dsp = (bb_glue*)calloc(1, sizeof(bb_glue));
	return dsp;
}

void deletebb_glue(bb_glue* dsp) { 
	free(dsp);
}

void metadatabb_glue(MetaGlue* m) { 
	m->declare(m->metaInterface, "analyzers.lib/amp_follower_ar:author", "Jonatan Liljedahl, revised by Romain Michon");
	m->declare(m->metaInterface, "analyzers.lib/name", "Faust Analyzer Library");
	m->declare(m->metaInterface, "analyzers.lib/version", "1.3.0");
	m->declare(m->metaInterface, "basics.lib/name", "Faust Basic Element Library");
	m->declare(m->metaInterface, "basics.lib/version", "1.22.0");
	m->declare(m->metaInterface, "compile_options", "-lang c -ct 1 -cn bb_glue -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1");
	m->declare(m->metaInterface, "compressors.lib/compression_gain_mono:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "compressors.lib/compression_gain_mono:copyright", "Copyright (C) 2014-2020 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "compressors.lib/compression_gain_mono:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "compressors.lib/compressor_stereo:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "compressors.lib/compressor_stereo:copyright", "Copyright (C) 2014-2020 by Julius O. Smith III <jos@ccrma.stanford.edu>");
	m->declare(m->metaInterface, "compressors.lib/compressor_stereo:license", "MIT-style STK-4.3 license");
	m->declare(m->metaInterface, "compressors.lib/name", "Faust Compressor Effect Library");
	m->declare(m->metaInterface, "compressors.lib/version", "1.6.0");
	m->declare(m->metaInterface, "filename", "glue.dsp");
	m->declare(m->metaInterface, "maths.lib/author", "GRAME");
	m->declare(m->metaInterface, "maths.lib/copyright", "GRAME");
	m->declare(m->metaInterface, "maths.lib/license", "LGPL with exception");
	m->declare(m->metaInterface, "maths.lib/name", "Faust Math Library");
	m->declare(m->metaInterface, "maths.lib/version", "2.9.0");
	m->declare(m->metaInterface, "name", "bbglue");
	m->declare(m->metaInterface, "platform.lib/name", "Generic Platform Library");
	m->declare(m->metaInterface, "platform.lib/version", "1.3.0");
	m->declare(m->metaInterface, "signals.lib/name", "Faust Signal Routing Library");
	m->declare(m->metaInterface, "signals.lib/onePoleSwitching:author", "Jonatan Liljedahl, revised by Dario Sanfilippo");
	m->declare(m->metaInterface, "signals.lib/onePoleSwitching:licence", "STK-4.3");
	m->declare(m->metaInterface, "signals.lib/version", "1.6.0");
}

int getSampleRatebb_glue(bb_glue* RESTRICT dsp) {
	return dsp->fSampleRate;
}

int getNumInputsbb_glue(bb_glue* RESTRICT dsp) {
	return 2;
}
int getNumOutputsbb_glue(bb_glue* RESTRICT dsp) {
	return 2;
}

void classInitbb_glue(int sample_rate) {
}

void instanceResetUserInterfacebb_glue(bb_glue* dsp) {
	dsp->fEntry0 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider0 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider1 = (FAUSTFLOAT)(0.0f);
}

void instanceClearbb_glue(bb_glue* dsp) {
	/* C99 loop */
	{
		int l0;
		for (l0 = 0; l0 < 2; l0 = l0 + 1) {
			dsp->fRec1[l0] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l1;
		for (l1 = 0; l1 < 2; l1 = l1 + 1) {
			dsp->fRec0[l1] = 0.0f;
		}
	}
}

void instanceConstantsbb_glue(bb_glue* dsp, int sample_rate) {
	dsp->fSampleRate = sample_rate;
	dsp->fConst0 = fminf(1.92e+05f, fmaxf(1.0f, (float)(dsp->fSampleRate)));
	dsp->fConst1 = expf(-(2e+02f / dsp->fConst0));
	dsp->fConst2 = expf(-(6.6666665f / dsp->fConst0));
	dsp->fConst3 = expf(-(1e+02f / dsp->fConst0));
	dsp->fConst4 = 1.0f - dsp->fConst1;
}
	
void instanceInitbb_glue(bb_glue* dsp, int sample_rate) {
	instanceConstantsbb_glue(dsp, sample_rate);
	instanceResetUserInterfacebb_glue(dsp);
	instanceClearbb_glue(dsp);
}

void initbb_glue(bb_glue* dsp, int sample_rate) {
	classInitbb_glue(sample_rate);
	instanceInitbb_glue(dsp, sample_rate);
}

void buildUserInterfacebb_glue(bb_glue* dsp, UIGlue* ui_interface) {
	ui_interface->openVerticalBox(ui_interface->uiInterface, "bbglue");
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider1, "idx", "3");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "comp", &dsp->fHslider1, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fEntry0, "idx", "1");
	ui_interface->addNumEntry(ui_interface->uiInterface, "dist", &dsp->fEntry0, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)7.0f, (FAUSTFLOAT)1.0f);
	ui_interface->declare(ui_interface->uiInterface, &dsp->fHslider0, "idx", "2");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "drive", &dsp->fHslider0, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)127.0f, (FAUSTFLOAT)1.0f);
	ui_interface->closeBox(ui_interface->uiInterface);
}

void computebb_glue(bb_glue* dsp, int count, FAUSTFLOAT** RESTRICT inputs, FAUSTFLOAT** RESTRICT outputs) {
	FAUSTFLOAT* input0 = inputs[0];
	FAUSTFLOAT* input1 = inputs[1];
	FAUSTFLOAT* output0 = outputs[0];
	FAUSTFLOAT* output1 = outputs[1];
	float fSlow0 = (float)(dsp->fEntry0);
	int iSlow1 = fSlow0 > 0.5f;
	float fSlow2 = (float)((int)(fSlow0) + -1);
	float fSlow3 = 0.070866145f * (float)(dsp->fHslider0) + 1.0f;
	float fSlow4 = tanhf(0.06f * fSlow3 * fSlow2);
	float fSlow5 = 0.06f * fSlow2;
	float fSlow6 = 1.0f / fSlow3;
	float fSlow7 = (float)(dsp->fHslider1);
	float fSlow8 = 0.23622048f * fSlow7;
	float fSlow9 = 0.023622047f * fSlow7 + 1.0f;
	float fSlow10 = dsp->fConst4 * (1.0f / fmaxf(1.1920929e-07f, fSlow9) + -1.0f);
	float fSlow11 = powf(1e+01f, 0.005905512f * fSlow7 * (1.0f - 1.0f / fSlow9));
	/* C99 loop */
	{
		int i0;
		for (i0 = 0; i0 < count; i0 = i0 + 1) {
			float fTemp0 = (float)(input1[i0]);
			float fTemp1 = ((iSlow1) ? fSlow6 * (tanhf(fSlow3 * (fSlow5 + fTemp0)) - fSlow4) : fTemp0);
			float fTemp2 = (float)(input0[i0]);
			float fTemp3 = ((iSlow1) ? fSlow6 * (tanhf(fSlow3 * (fSlow5 + fTemp2)) - fSlow4) : fTemp2);
			float fTemp4 = fabsf(fabsf(fTemp3) + fabsf(fTemp1));
			float fTemp5 = ((fTemp4 > dsp->fRec1[1]) ? dsp->fConst3 : dsp->fConst2);
			float fTemp6 = fTemp4 * (1.0f - fTemp5) + dsp->fRec1[1] * fTemp5;
			dsp->fRec1[0] = ((fabsf(fTemp6) > 1.1754944e-38f) ? fTemp6 : 0.0f);
			float fTemp7 = fSlow10 * fmaxf(fSlow8 + 2e+01f * log10f(fmaxf(1.1754944e-38f, dsp->fRec1[0])), 0.0f) + dsp->fConst1 * dsp->fRec0[1];
			dsp->fRec0[0] = ((fabsf(fTemp7) > 1.1754944e-38f) ? fTemp7 : 0.0f);
			float fTemp8 = powf(1e+01f, 0.05f * dsp->fRec0[0]);
			output0[i0] = (FAUSTFLOAT)(fSlow11 * fTemp3 * fTemp8);
			output1[i0] = (FAUSTFLOAT)(fSlow11 * fTemp1 * fTemp8);
			dsp->fRec1[1] = dsp->fRec1[0];
			dsp->fRec0[1] = dsp->fRec0[0];
		}
	}
}

#ifdef __cplusplus
}
#endif

#endif
