/* ------------------------------------------------------------
name: "bbsuper"
Code generated with Faust 2.81.10 (https://faust.grame.fr)
Compilation options: -lang c -ct 1 -cn bb_super -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1
------------------------------------------------------------ */

#ifndef  __bb_super_H__
#define  __bb_super_H__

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

static float bb_super_faustpower4_f(float value) {
	return value * value * value * value;
}
static float bb_super_faustpower3_f(float value) {
	return value * value * value;
}
static float bb_super_faustpower2_f(float value) {
	return value * value;
}

#ifndef FAUSTCLASS 
#define FAUSTCLASS bb_super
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
	int fSampleRate;
	float fConst0;
	float fConst1;
	FAUSTFLOAT fHslider1;
	float fVec1[2];
	FAUSTFLOAT fHslider2;
	int iVec2[2];
	FAUSTFLOAT fHslider3;
	FAUSTFLOAT fHslider4;
	float fConst2;
	int iRec2[2];
	FAUSTFLOAT fHslider5;
	float fConst3;
	FAUSTFLOAT fHslider6;
	float fRec1[2];
	float fConst4;
	float fRec0[2];
	FAUSTFLOAT fHslider7;
	FAUSTFLOAT fHslider8;
	FAUSTFLOAT fHslider9;
	FAUSTFLOAT fHslider10;
	float fRec4[2];
	float fRec3[2];
	FAUSTFLOAT fHslider11;
	FAUSTFLOAT fHslider12;
	FAUSTFLOAT fHslider13;
	FAUSTFLOAT fHslider14;
	float fRec6[2];
	float fRec5[2];
	FAUSTFLOAT fHslider15;
	FAUSTFLOAT fHslider16;
	FAUSTFLOAT fHslider17;
	float fConst5;
	FAUSTFLOAT fHslider18;
	float fConst6;
	float fRec7[2];
	FAUSTFLOAT fHslider19;
	FAUSTFLOAT fHslider20;
	FAUSTFLOAT fHslider21;
	float fRec13[2];
	FAUSTFLOAT fHslider22;
	FAUSTFLOAT fHslider23;
	FAUSTFLOAT fHslider24;
	FAUSTFLOAT fHslider25;
	float fConst7;
	FAUSTFLOAT fHslider26;
	FAUSTFLOAT fHslider27;
	FAUSTFLOAT fHslider28;
	float fRec14[2];
	float fVec3[2];
	float fVec4[2];
	int IOTA0;
	float fVec5[4096];
	float fConst8;
	FAUSTFLOAT fHslider29;
	float fConst9;
	FAUSTFLOAT fHslider30;
	FAUSTFLOAT fHslider31;
	FAUSTFLOAT fHslider32;
	float fRec15[2];
	float fVec6[2];
	FAUSTFLOAT fHslider33;
	FAUSTFLOAT fHslider34;
	float fRec16[2];
	float fVec7[2];
	float fRec17[2];
	float fVec8[2];
	float fRec18[2];
	float fVec9[2];
	float fRec19[2];
	float fVec10[2];
	float fRec20[2];
	float fVec11[2];
	float fRec21[2];
	float fVec12[2];
	FAUSTFLOAT fHslider35;
	float fRec22[2];
	float fVec13[2];
	float fRec23[2];
	float fVec14[2];
	float fRec24[2];
	float fVec15[2];
	float fRec25[2];
	float fVec16[2];
	float fRec26[2];
	float fVec17[2];
	float fRec27[2];
	float fVec18[2];
	float fRec28[2];
	float fVec19[2];
	FAUSTFLOAT fHslider36;
	FAUSTFLOAT fHslider37;
	FAUSTFLOAT fHslider38;
	float fRec8[2];
	float fRec9[2];
	float fRec10[2];
	float fRec11[2];
	FAUSTFLOAT fHslider39;
	FAUSTFLOAT fHslider40;
	float fRec29[2];
	float fRec30[2];
	float fRec31[2];
	float fRec32[2];
} bb_super;

bb_super* newbb_super() { 
	bb_super* dsp = (bb_super*)calloc(1, sizeof(bb_super));
	return dsp;
}

void deletebb_super(bb_super* dsp) { 
	free(dsp);
}

void metadatabb_super(MetaGlue* m) { 
	m->declare(m->metaInterface, "basics.lib/name", "Faust Basic Element Library");
	m->declare(m->metaInterface, "basics.lib/version", "1.22.0");
	m->declare(m->metaInterface, "compile_options", "-lang c -ct 1 -cn bb_super -es 1 -mcd 16 -mdd 1024 -mdy 33 -single -ftz 1");
	m->declare(m->metaInterface, "envelopes.lib/adsre:author", "Julius O. Smith III");
	m->declare(m->metaInterface, "envelopes.lib/adsre:licence", "STK-4.3");
	m->declare(m->metaInterface, "envelopes.lib/author", "GRAME");
	m->declare(m->metaInterface, "envelopes.lib/copyright", "GRAME");
	m->declare(m->metaInterface, "envelopes.lib/license", "LGPL with exception");
	m->declare(m->metaInterface, "envelopes.lib/name", "Faust Envelope Library");
	m->declare(m->metaInterface, "envelopes.lib/version", "1.3.0");
	m->declare(m->metaInterface, "filename", "super.dsp");
	m->declare(m->metaInterface, "maths.lib/author", "GRAME");
	m->declare(m->metaInterface, "maths.lib/copyright", "GRAME");
	m->declare(m->metaInterface, "maths.lib/license", "LGPL with exception");
	m->declare(m->metaInterface, "maths.lib/name", "Faust Math Library");
	m->declare(m->metaInterface, "maths.lib/version", "2.9.0");
	m->declare(m->metaInterface, "name", "bbsuper");
	m->declare(m->metaInterface, "oscillators.lib/lf_sawpos:author", "Bart Brouns, revised by Stéphane Letz");
	m->declare(m->metaInterface, "oscillators.lib/lf_sawpos:licence", "STK-4.3");
	m->declare(m->metaInterface, "oscillators.lib/name", "Faust Oscillator Library");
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

int getSampleRatebb_super(bb_super* RESTRICT dsp) {
	return dsp->fSampleRate;
}

int getNumInputsbb_super(bb_super* RESTRICT dsp) {
	return 0;
}
int getNumOutputsbb_super(bb_super* RESTRICT dsp) {
	return 2;
}

void classInitbb_super(int sample_rate) {
}

void instanceResetUserInterfacebb_super(bb_super* dsp) {
	dsp->fHslider0 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider1 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider2 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider3 = (FAUSTFLOAT)(0.3f);
	dsp->fHslider4 = (FAUSTFLOAT)(0.002f);
	dsp->fHslider5 = (FAUSTFLOAT)(0.4f);
	dsp->fHslider6 = (FAUSTFLOAT)(0.3f);
	dsp->fHslider7 = (FAUSTFLOAT)(0.2f);
	dsp->fHslider8 = (FAUSTFLOAT)(0.002f);
	dsp->fHslider9 = (FAUSTFLOAT)(0.5f);
	dsp->fHslider10 = (FAUSTFLOAT)(0.8f);
	dsp->fHslider11 = (FAUSTFLOAT)(0.3f);
	dsp->fHslider12 = (FAUSTFLOAT)(0.001f);
	dsp->fHslider13 = (FAUSTFLOAT)(0.3f);
	dsp->fHslider14 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider15 = (FAUSTFLOAT)(1.0f);
	dsp->fHslider16 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider17 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider18 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider19 = (FAUSTFLOAT)(1.0f);
	dsp->fHslider20 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider21 = (FAUSTFLOAT)(4.4e+02f);
	dsp->fHslider22 = (FAUSTFLOAT)(0.5f);
	dsp->fHslider23 = (FAUSTFLOAT)(0.3f);
	dsp->fHslider24 = (FAUSTFLOAT)(2.0f);
	dsp->fHslider25 = (FAUSTFLOAT)(2e+03f);
	dsp->fHslider26 = (FAUSTFLOAT)(0.3f);
	dsp->fHslider27 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider28 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider29 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider30 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider31 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider32 = (FAUSTFLOAT)(0.3f);
	dsp->fHslider33 = (FAUSTFLOAT)(0.7f);
	dsp->fHslider34 = (FAUSTFLOAT)(0.5f);
	dsp->fHslider35 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider36 = (FAUSTFLOAT)(1.0f);
	dsp->fHslider37 = (FAUSTFLOAT)(0.2f);
	dsp->fHslider38 = (FAUSTFLOAT)(0.0f);
	dsp->fHslider39 = (FAUSTFLOAT)(0.5f);
	dsp->fHslider40 = (FAUSTFLOAT)(0.43f);
}

void instanceClearbb_super(bb_super* dsp) {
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
			dsp->fVec1[l1] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l2;
		for (l2 = 0; l2 < 2; l2 = l2 + 1) {
			dsp->iVec2[l2] = 0;
		}
	}
	/* C99 loop */
	{
		int l3;
		for (l3 = 0; l3 < 2; l3 = l3 + 1) {
			dsp->iRec2[l3] = 0;
		}
	}
	/* C99 loop */
	{
		int l4;
		for (l4 = 0; l4 < 2; l4 = l4 + 1) {
			dsp->fRec1[l4] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l5;
		for (l5 = 0; l5 < 2; l5 = l5 + 1) {
			dsp->fRec0[l5] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l6;
		for (l6 = 0; l6 < 2; l6 = l6 + 1) {
			dsp->fRec4[l6] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l7;
		for (l7 = 0; l7 < 2; l7 = l7 + 1) {
			dsp->fRec3[l7] = 0.0f;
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
		for (l9 = 0; l9 < 2; l9 = l9 + 1) {
			dsp->fRec5[l9] = 0.0f;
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
			dsp->fRec13[l11] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l12;
		for (l12 = 0; l12 < 2; l12 = l12 + 1) {
			dsp->fRec14[l12] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l13;
		for (l13 = 0; l13 < 2; l13 = l13 + 1) {
			dsp->fVec3[l13] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l14;
		for (l14 = 0; l14 < 2; l14 = l14 + 1) {
			dsp->fVec4[l14] = 0.0f;
		}
	}
	dsp->IOTA0 = 0;
	/* C99 loop */
	{
		int l15;
		for (l15 = 0; l15 < 4096; l15 = l15 + 1) {
			dsp->fVec5[l15] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l16;
		for (l16 = 0; l16 < 2; l16 = l16 + 1) {
			dsp->fRec15[l16] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l17;
		for (l17 = 0; l17 < 2; l17 = l17 + 1) {
			dsp->fVec6[l17] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l18;
		for (l18 = 0; l18 < 2; l18 = l18 + 1) {
			dsp->fRec16[l18] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l19;
		for (l19 = 0; l19 < 2; l19 = l19 + 1) {
			dsp->fVec7[l19] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l20;
		for (l20 = 0; l20 < 2; l20 = l20 + 1) {
			dsp->fRec17[l20] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l21;
		for (l21 = 0; l21 < 2; l21 = l21 + 1) {
			dsp->fVec8[l21] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l22;
		for (l22 = 0; l22 < 2; l22 = l22 + 1) {
			dsp->fRec18[l22] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l23;
		for (l23 = 0; l23 < 2; l23 = l23 + 1) {
			dsp->fVec9[l23] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l24;
		for (l24 = 0; l24 < 2; l24 = l24 + 1) {
			dsp->fRec19[l24] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l25;
		for (l25 = 0; l25 < 2; l25 = l25 + 1) {
			dsp->fVec10[l25] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l26;
		for (l26 = 0; l26 < 2; l26 = l26 + 1) {
			dsp->fRec20[l26] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l27;
		for (l27 = 0; l27 < 2; l27 = l27 + 1) {
			dsp->fVec11[l27] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l28;
		for (l28 = 0; l28 < 2; l28 = l28 + 1) {
			dsp->fRec21[l28] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l29;
		for (l29 = 0; l29 < 2; l29 = l29 + 1) {
			dsp->fVec12[l29] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l30;
		for (l30 = 0; l30 < 2; l30 = l30 + 1) {
			dsp->fRec22[l30] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l31;
		for (l31 = 0; l31 < 2; l31 = l31 + 1) {
			dsp->fVec13[l31] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l32;
		for (l32 = 0; l32 < 2; l32 = l32 + 1) {
			dsp->fRec23[l32] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l33;
		for (l33 = 0; l33 < 2; l33 = l33 + 1) {
			dsp->fVec14[l33] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l34;
		for (l34 = 0; l34 < 2; l34 = l34 + 1) {
			dsp->fRec24[l34] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l35;
		for (l35 = 0; l35 < 2; l35 = l35 + 1) {
			dsp->fVec15[l35] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l36;
		for (l36 = 0; l36 < 2; l36 = l36 + 1) {
			dsp->fRec25[l36] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l37;
		for (l37 = 0; l37 < 2; l37 = l37 + 1) {
			dsp->fVec16[l37] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l38;
		for (l38 = 0; l38 < 2; l38 = l38 + 1) {
			dsp->fRec26[l38] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l39;
		for (l39 = 0; l39 < 2; l39 = l39 + 1) {
			dsp->fVec17[l39] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l40;
		for (l40 = 0; l40 < 2; l40 = l40 + 1) {
			dsp->fRec27[l40] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l41;
		for (l41 = 0; l41 < 2; l41 = l41 + 1) {
			dsp->fVec18[l41] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l42;
		for (l42 = 0; l42 < 2; l42 = l42 + 1) {
			dsp->fRec28[l42] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l43;
		for (l43 = 0; l43 < 2; l43 = l43 + 1) {
			dsp->fVec19[l43] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l44;
		for (l44 = 0; l44 < 2; l44 = l44 + 1) {
			dsp->fRec8[l44] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l45;
		for (l45 = 0; l45 < 2; l45 = l45 + 1) {
			dsp->fRec9[l45] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l46;
		for (l46 = 0; l46 < 2; l46 = l46 + 1) {
			dsp->fRec10[l46] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l47;
		for (l47 = 0; l47 < 2; l47 = l47 + 1) {
			dsp->fRec11[l47] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l48;
		for (l48 = 0; l48 < 2; l48 = l48 + 1) {
			dsp->fRec29[l48] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l49;
		for (l49 = 0; l49 < 2; l49 = l49 + 1) {
			dsp->fRec30[l49] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l50;
		for (l50 = 0; l50 < 2; l50 = l50 + 1) {
			dsp->fRec31[l50] = 0.0f;
		}
	}
	/* C99 loop */
	{
		int l51;
		for (l51 = 0; l51 < 2; l51 = l51 + 1) {
			dsp->fRec32[l51] = 0.0f;
		}
	}
}

void instanceConstantsbb_super(bb_super* dsp, int sample_rate) {
	dsp->fSampleRate = sample_rate;
	dsp->fConst0 = fminf(1.92e+05f, fmaxf(1.0f, (float)(dsp->fSampleRate)));
	dsp->fConst1 = expf(-(1.25e+03f / dsp->fConst0));
	dsp->fConst2 = 3.0f * dsp->fConst0;
	dsp->fConst3 = 1.0f / dsp->fConst0;
	dsp->fConst4 = 1.0f - dsp->fConst1;
	dsp->fConst5 = expf(-(666.6667f / dsp->fConst0));
	dsp->fConst6 = 1.0f - dsp->fConst5;
	dsp->fConst7 = 6.2831855f / dsp->fConst0;
	dsp->fConst8 = 0.5f * dsp->fConst0;
	dsp->fConst9 = 0.029166667f * dsp->fConst0;
}
	
void instanceInitbb_super(bb_super* dsp, int sample_rate) {
	instanceConstantsbb_super(dsp, sample_rate);
	instanceResetUserInterfacebb_super(dsp);
	instanceClearbb_super(dsp);
}

void initbb_super(bb_super* dsp, int sample_rate) {
	classInitbb_super(sample_rate);
	instanceInitbb_super(dsp, sample_rate);
}

void buildUserInterfacebb_super(bb_super* dsp, UIGlue* ui_interface) {
	ui_interface->openVerticalBox(ui_interface->uiInterface, "bbsuper");
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "aenv_attack", &dsp->fHslider8, (FAUSTFLOAT)0.002f, (FAUSTFLOAT)0.0005f, (FAUSTFLOAT)1e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "aenv_decay", &dsp->fHslider9, (FAUSTFLOAT)0.5f, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)2e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "aenv_release", &dsp->fHslider7, (FAUSTFLOAT)0.2f, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)2e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "aenv_sustain", &dsp->fHslider10, (FAUSTFLOAT)0.8f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "amp_velocity", &dsp->fHslider39, (FAUSTFLOAT)0.5f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "bass_comp", &dsp->fHslider38, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "choke", &dsp->fHslider18, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "cutoff", &dsp->fHslider25, (FAUSTFLOAT)2e+03f, (FAUSTFLOAT)16.0f, (FAUSTFLOAT)2e+04f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "detune", &dsp->fHslider32, (FAUSTFLOAT)0.3f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "drive", &dsp->fHslider37, (FAUSTFLOAT)0.2f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "fenv_amount", &dsp->fHslider24, (FAUSTFLOAT)2.0f, (FAUSTFLOAT)-8.0f, (FAUSTFLOAT)8.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "fenv_attack", &dsp->fHslider4, (FAUSTFLOAT)0.002f, (FAUSTFLOAT)0.0005f, (FAUSTFLOAT)1e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "fenv_decay", &dsp->fHslider5, (FAUSTFLOAT)0.4f, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)2e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "fenv_release", &dsp->fHslider3, (FAUSTFLOAT)0.3f, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)2e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "fenv_sustain", &dsp->fHslider6, (FAUSTFLOAT)0.3f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "fenv_velocity", &dsp->fHslider23, (FAUSTFLOAT)0.3f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "freq", &dsp->fHslider21, (FAUSTFLOAT)4.4e+02f, (FAUSTFLOAT)8.0f, (FAUSTFLOAT)2e+04f, (FAUSTFLOAT)0.001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "gate", &dsp->fHslider2, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "glide", &dsp->fHslider20, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)5.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "key_track", &dsp->fHslider22, (FAUSTFLOAT)0.5f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "menv_attack", &dsp->fHslider12, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)0.0005f, (FAUSTFLOAT)1e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "menv_decay", &dsp->fHslider13, (FAUSTFLOAT)0.3f, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)2e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "menv_release", &dsp->fHslider11, (FAUSTFLOAT)0.3f, (FAUSTFLOAT)0.001f, (FAUSTFLOAT)2e+01f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "menv_sustain", &dsp->fHslider14, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "mod1_amount", &dsp->fHslider17, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)-1.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "mod1_dst", &dsp->fHslider16, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)21.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "mod1_src", &dsp->fHslider0, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)11.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc1_fine", &dsp->fHslider27, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)-1e+02f, (FAUSTFLOAT)1e+02f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc1_level", &dsp->fHslider36, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc1_semi", &dsp->fHslider28, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)-24.0f, (FAUSTFLOAT)24.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc2_fine", &dsp->fHslider30, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)-1e+02f, (FAUSTFLOAT)1e+02f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc2_level", &dsp->fHslider35, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "osc2_semi", &dsp->fHslider31, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)-24.0f, (FAUSTFLOAT)24.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "resonance", &dsp->fHslider26, (FAUSTFLOAT)0.3f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "snap", &dsp->fHslider19, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "spread", &dsp->fHslider33, (FAUSTFLOAT)0.7f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "sub_level", &dsp->fHslider29, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "trig", &dsp->fHslider1, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1e+09f, (FAUSTFLOAT)1.0f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "unison_mix", &dsp->fHslider34, (FAUSTFLOAT)0.5f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "vel", &dsp->fHslider15, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.001f);
	ui_interface->addHorizontalSlider(ui_interface->uiInterface, "volume", &dsp->fHslider40, (FAUSTFLOAT)0.43f, (FAUSTFLOAT)0.0f, (FAUSTFLOAT)1.0f, (FAUSTFLOAT)0.0001f);
	ui_interface->closeBox(ui_interface->uiInterface);
}

void computebb_super(bb_super* dsp, int count, FAUSTFLOAT** RESTRICT inputs, FAUSTFLOAT** RESTRICT outputs) {
	FAUSTFLOAT* output0 = outputs[0];
	FAUSTFLOAT* output1 = outputs[1];
	int iSlow0 = (int)((float)(dsp->fHslider0));
	int iSlow1 = iSlow0 >= 4;
	int iSlow2 = iSlow0 >= 2;
	int iSlow3 = iSlow0 >= 3;
	float fSlow4 = (float)(dsp->fHslider1);
	float fSlow5 = (float)(dsp->fHslider2);
	float fSlow6 = (float)(dsp->fHslider3);
	float fSlow7 = (float)(dsp->fHslider4);
	int iSlow8 = (int)(dsp->fConst2 * fSlow7);
	float fSlow9 = (float)(dsp->fHslider5);
	float fSlow10 = 3.0f * fSlow7;
	float fSlow11 = (float)(dsp->fHslider6);
	int iSlow12 = iSlow0 >= 6;
	int iSlow13 = iSlow0 >= 5;
	float fSlow14 = (float)(dsp->fHslider7);
	float fSlow15 = (float)(dsp->fHslider8);
	int iSlow16 = (int)(dsp->fConst2 * fSlow15);
	float fSlow17 = (float)(dsp->fHslider9);
	float fSlow18 = 3.0f * fSlow15;
	float fSlow19 = (float)(dsp->fHslider10);
	float fSlow20 = (float)(dsp->fHslider11);
	float fSlow21 = (float)(dsp->fHslider12);
	int iSlow22 = (int)(dsp->fConst2 * fSlow21);
	float fSlow23 = (float)(dsp->fHslider13);
	float fSlow24 = 3.0f * fSlow21;
	float fSlow25 = (float)(dsp->fHslider14);
	float fSlow26 = (float)(dsp->fHslider15);
	int iSlow27 = (int)((float)(dsp->fHslider16));
	float fSlow28 = (float)(dsp->fHslider17);
	float fSlow29 = fSlow28 * (float)(iSlow27 == 21);
	float fSlow30 = dsp->fConst6 * (float)(dsp->fHslider18);
	float fSlow31 = 8.0f * fSlow28 * (float)(iSlow27 == 13);
	int iSlow32 = (float)(dsp->fHslider19) > 0.5f;
	float fSlow33 = 0.3f * (float)(dsp->fHslider20);
	int iSlow34 = fabsf(fSlow33) < 1.1920929e-07f;
	float fSlow35 = ((iSlow34) ? 0.0f : expf(-(dsp->fConst3 / ((iSlow34) ? 1.0f : fSlow33))));
	float fSlow36 = (float)(dsp->fHslider21);
	float fSlow37 = fSlow36 * (1.0f - fSlow35);
	float fSlow38 = 1.442695f * (float)(dsp->fHslider22);
	float fSlow39 = 1.0f - fSlow26;
	float fSlow40 = (float)(dsp->fHslider24) * (1.0f - (float)(dsp->fHslider23) * fSlow39);
	float fSlow41 = (float)(dsp->fHslider25);
	float fSlow42 = powf((float)(dsp->fHslider26), 1.5f);
	float fSlow43 = 0.1646572f * (2e+01f * fSlow42 + -0.00010678119f);
	float fSlow44 = 24.0f * fSlow28 * (float)(iSlow27 == 1);
	float fSlow45 = (float)(dsp->fHslider28) + 0.01f * (float)(dsp->fHslider27);
	float fSlow46 = dsp->fConst9 * (float)(dsp->fHslider29);
	float fSlow47 = (float)(dsp->fHslider31) + 0.01f * (float)(dsp->fHslider30);
	float fSlow48 = (float)(dsp->fHslider32);
	float fSlow49 = fSlow48 * (0.9f * bb_super_faustpower2_f(fSlow48) + 0.1f);
	float fSlow50 = 0.10745242f * fSlow49 + 1.0f;
	float fSlow51 = (float)(dsp->fHslider33);
	float fSlow52 = 0.7853982f * (0.9768402f * fSlow51 + 1.0f);
	float fSlow53 = (float)(dsp->fHslider34);
	float fSlow54 = fSlow53 * (1.2841f - 0.73764f * fSlow53) + 0.044372f;
	float fSlow55 = 0.25f * fSlow54 * cosf(fSlow52);
	float fSlow56 = 0.06216538f * fSlow49 + 1.0f;
	float fSlow57 = 0.7853982f * (0.56513983f * fSlow51 + 1.0f);
	float fSlow58 = 0.25f * fSlow54 * cosf(fSlow57);
	float fSlow59 = 0.01991221f * fSlow49 + 1.0f;
	float fSlow60 = 0.7853982f * (0.1810201f * fSlow51 + 1.0f);
	float fSlow61 = 0.25f * fSlow54 * cosf(fSlow60);
	float fSlow62 = 0.99785f - 0.55366f * fSlow53;
	float fSlow63 = 0.17677669f * fSlow62;
	float fSlow64 = 1.0f - 0.01952356f * fSlow49;
	float fSlow65 = 0.7853982f * (1.0f - 0.17748691f * fSlow51);
	float fSlow66 = cosf(fSlow65);
	float fSlow67 = 1.0f - 0.06288439f * fSlow49;
	float fSlow68 = 0.7853982f * (1.0f - 0.57167625f * fSlow51);
	float fSlow69 = cosf(fSlow68);
	float fSlow70 = 1.0f - 0.11002313f * fSlow49;
	float fSlow71 = 0.7853982f * (1.0f - 1.0002103f * fSlow51);
	float fSlow72 = cosf(fSlow71);
	float fSlow73 = 0.25f * fSlow54;
	float fSlow74 = (float)(dsp->fHslider35);
	float fSlow75 = (float)(dsp->fHslider36);
	float fSlow76 = (float)(dsp->fHslider37);
	float fSlow77 = dsp->fConst8 * (6.0f * fSlow76 + 1.0f);
	float fSlow78 = 2.0f * ((3.2931433f * (float)(dsp->fHslider38) * fSlow42 + 1.0f) / (3.0f * fSlow76 + 1.0f));
	float fSlow79 = (float)(dsp->fHslider40) * (1.0f - (float)(dsp->fHslider39) * fSlow39);
	float fSlow80 = 0.25f * fSlow54 * sinf(fSlow52);
	float fSlow81 = 0.25f * fSlow54 * sinf(fSlow57);
	float fSlow82 = 0.25f * fSlow54 * sinf(fSlow60);
	float fSlow83 = sinf(fSlow65);
	float fSlow84 = sinf(fSlow68);
	float fSlow85 = sinf(fSlow71);
	float fSlow86 = 0.17677669f * fSlow62;
	/* C99 loop */
	{
		int i0;
		for (i0 = 0; i0 < count; i0 = i0 + 1) {
			dsp->iVec0[0] = 1;
			dsp->fVec1[0] = fSlow4;
			int iTemp0 = (fSlow5 * (float)(fSlow4 == dsp->fVec1[1])) > 0.0f;
			dsp->iVec2[0] = iTemp0;
			int iTemp1 = iTemp0 - dsp->iVec2[1];
			int iTemp2 = iTemp1 * (iTemp1 > 0);
			dsp->iRec2[0] = iTemp0 * (dsp->iRec2[1] + 1);
			int iTemp3 = (dsp->iRec2[0] < iSlow8) | iTemp2;
			float fTemp4 = 0.1447178f * ((iTemp0) ? ((iTemp3) ? fSlow10 : fSlow9) : fSlow6);
			int iTemp5 = fabsf(fTemp4) < 1.1920929e-07f;
			float fTemp6 = ((iTemp5) ? 0.0f : expf(-(dsp->fConst3 / ((iTemp5) ? 1.0f : fTemp4))));
			float fTemp7 = (float)(iTemp0);
			float fTemp8 = (1.0f - fTemp6) * ((iTemp0) ? ((iTemp3) ? fTemp7 : fSlow11 * fTemp7) : 0.0f) + fTemp6 * dsp->fRec1[1];
			dsp->fRec1[0] = ((fabsf(fTemp8) > 1.1754944e-38f) ? fTemp8 : 0.0f);
			float fTemp9 = dsp->fConst4 * dsp->fRec1[0] + dsp->fConst1 * dsp->fRec0[1];
			dsp->fRec0[0] = ((fabsf(fTemp9) > 1.1754944e-38f) ? fTemp9 : 0.0f);
			int iTemp10 = (dsp->iRec2[0] < iSlow16) | iTemp2;
			float fTemp11 = 0.1447178f * ((iTemp0) ? ((iTemp10) ? fSlow18 : fSlow17) : fSlow14);
			int iTemp12 = fabsf(fTemp11) < 1.1920929e-07f;
			float fTemp13 = ((iTemp12) ? 0.0f : expf(-(dsp->fConst3 / ((iTemp12) ? 1.0f : fTemp11))));
			float fTemp14 = (1.0f - fTemp13) * ((iTemp0) ? ((iTemp10) ? fTemp7 : fSlow19 * fTemp7) : 0.0f) + fTemp13 * dsp->fRec4[1];
			dsp->fRec4[0] = ((fabsf(fTemp14) > 1.1754944e-38f) ? fTemp14 : 0.0f);
			float fTemp15 = dsp->fConst4 * dsp->fRec4[0] + dsp->fConst1 * dsp->fRec3[1];
			dsp->fRec3[0] = ((fabsf(fTemp15) > 1.1754944e-38f) ? fTemp15 : 0.0f);
			int iTemp16 = (dsp->iRec2[0] < iSlow22) | iTemp2;
			float fTemp17 = 0.1447178f * ((iTemp0) ? ((iTemp16) ? fSlow24 : fSlow23) : fSlow20);
			int iTemp18 = fabsf(fTemp17) < 1.1920929e-07f;
			float fTemp19 = ((iTemp18) ? 0.0f : expf(-(dsp->fConst3 / ((iTemp18) ? 1.0f : fTemp17))));
			float fTemp20 = (1.0f - fTemp19) * ((iTemp0) ? ((iTemp16) ? fTemp7 : fSlow25 * fTemp7) : 0.0f) + fTemp19 * dsp->fRec6[1];
			dsp->fRec6[0] = ((fabsf(fTemp20) > 1.1754944e-38f) ? fTemp20 : 0.0f);
			float fTemp21 = dsp->fConst4 * dsp->fRec6[0] + dsp->fConst1 * dsp->fRec5[1];
			dsp->fRec5[0] = ((fabsf(fTemp21) > 1.1754944e-38f) ? fTemp21 : 0.0f);
			float fTemp22 = ((iSlow1) ? ((iSlow12) ? fSlow26 : ((iSlow13) ? dsp->fRec5[0] : dsp->fRec3[0])) : ((iSlow2) ? ((iSlow3) ? dsp->fRec0[0] : 0.0f) : 0.0f));
			float fTemp23 = fmaxf(0.0f, fSlow29 * fTemp22 + 1.0f);
			float fTemp24 = fSlow30 + dsp->fConst5 * dsp->fRec7[1];
			dsp->fRec7[0] = ((fabsf(fTemp24) > 1.1754944e-38f) ? fTemp24 : 0.0f);
			float fTemp25 = 1.0f - dsp->fRec7[0];
			float fTemp26 = ((iSlow32) ? fSlow36 : fSlow37 + fSlow35 * dsp->fRec13[1]);
			dsp->fRec13[0] = ((fabsf(fTemp26) > 1.1754944e-38f) ? fTemp26 : 0.0f);
			float fTemp27 = tanf(dsp->fConst7 * powf(1e+01f, log10f(0.5f * fmaxf(2e+01f, fminf(1.8e+04f, fSlow41 * powf(2.0f, fSlow40 * dsp->fRec0[0] + fSlow38 * logf(0.0038221916f * dsp->fRec13[0]) + fSlow31 * fTemp22))))));
			float fTemp28 = fTemp27 + 1.0f;
			float fTemp29 = fSlow43 * (bb_super_faustpower4_f(fTemp27) / bb_super_faustpower4_f(fTemp28)) + 1.0f;
			float fTemp30 = 1.0f - fTemp27 / fTemp28;
			float fTemp31 = fSlow44 * fTemp22;
			float fTemp32 = dsp->fRec13[0] * powf(2.0f, 0.083333336f * (fSlow45 + fTemp31));
			float fTemp33 = fmaxf(0.5f * fTemp32, 23.44895f);
			float fTemp34 = fmaxf(2e+01f, fabsf(fTemp33));
			int iTemp35 = 1 - dsp->iVec0[1];
			float fTemp36 = ((iTemp35) ? 0.0f : dsp->fRec14[1] + dsp->fConst3 * fTemp34);
			float fTemp37 = fTemp36 - floorf(fTemp36);
			dsp->fRec14[0] = ((fabsf(fTemp37) > 1.1754944e-38f) ? fTemp37 : 0.0f);
			float fTemp38 = 2.0f * dsp->fRec14[0];
			float fTemp39 = bb_super_faustpower3_f(fTemp38 + -1.0f);
			dsp->fVec3[0] = fTemp39 + (1.0f - fTemp38);
			float fTemp40 = (fTemp39 + (1.0f - (fTemp38 + dsp->fVec3[1]))) / fTemp34;
			dsp->fVec4[0] = fTemp40;
			float fTemp41 = (float)(dsp->iVec0[2]) * (fTemp40 - dsp->fVec4[1]) / fTemp34;
			dsp->fVec5[dsp->IOTA0 & 4095] = fTemp41;
			float fTemp42 = fmaxf(0.0f, fminf(2047.0f, dsp->fConst8 / fTemp33));
			int iTemp43 = (int)(fTemp42);
			float fTemp44 = floorf(fTemp42);
			float fTemp45 = fSlow46 * (fTemp41 - dsp->fVec5[(dsp->IOTA0 - iTemp43) & 4095] * (fTemp44 + (1.0f - fTemp42)) - (fTemp42 - fTemp44) * dsp->fVec5[(dsp->IOTA0 - (iTemp43 + 1)) & 4095]);
			float fTemp46 = dsp->fRec13[0] * powf(2.0f, 0.083333336f * (fSlow47 + fTemp31));
			float fTemp47 = fmaxf(2e+01f, fabsf(fSlow50 * fTemp46));
			float fTemp48 = ((iTemp35) ? 0.0f : dsp->fRec15[1] + dsp->fConst3 * fTemp47);
			float fTemp49 = fTemp48 - floorf(fTemp48);
			dsp->fRec15[0] = ((fabsf(fTemp49) > 1.1754944e-38f) ? fTemp49 : 0.0f);
			float fTemp50 = bb_super_faustpower2_f(2.0f * dsp->fRec15[0] + -1.0f);
			dsp->fVec6[0] = fTemp50;
			float fTemp51 = (fTemp50 - dsp->fVec6[1]) / fTemp47;
			float fTemp52 = fmaxf(2e+01f, fabsf(fSlow56 * fTemp46));
			float fTemp53 = ((iTemp35) ? 0.0f : dsp->fRec16[1] + dsp->fConst3 * fTemp52);
			float fTemp54 = fTemp53 - floorf(fTemp53);
			dsp->fRec16[0] = ((fabsf(fTemp54) > 1.1754944e-38f) ? fTemp54 : 0.0f);
			float fTemp55 = bb_super_faustpower2_f(2.0f * dsp->fRec16[0] + -1.0f);
			dsp->fVec7[0] = fTemp55;
			float fTemp56 = (fTemp55 - dsp->fVec7[1]) / fTemp52;
			float fTemp57 = fmaxf(2e+01f, fabsf(fSlow59 * fTemp46));
			float fTemp58 = ((iTemp35) ? 0.0f : dsp->fRec17[1] + dsp->fConst3 * fTemp57);
			float fTemp59 = fTemp58 - floorf(fTemp58);
			dsp->fRec17[0] = ((fabsf(fTemp59) > 1.1754944e-38f) ? fTemp59 : 0.0f);
			float fTemp60 = bb_super_faustpower2_f(2.0f * dsp->fRec17[0] + -1.0f);
			dsp->fVec8[0] = fTemp60;
			float fTemp61 = (fTemp60 - dsp->fVec8[1]) / fTemp57;
			float fTemp62 = fmaxf(2e+01f, fabsf(fTemp46));
			float fTemp63 = ((iTemp35) ? 0.0f : dsp->fRec18[1] + dsp->fConst3 * fTemp62);
			float fTemp64 = fTemp63 - floorf(fTemp63);
			dsp->fRec18[0] = ((fabsf(fTemp64) > 1.1754944e-38f) ? fTemp64 : 0.0f);
			float fTemp65 = bb_super_faustpower2_f(2.0f * dsp->fRec18[0] + -1.0f);
			dsp->fVec9[0] = fTemp65;
			float fTemp66 = (fTemp65 - dsp->fVec9[1]) / fTemp62;
			float fTemp67 = fmaxf(2e+01f, fabsf(fSlow64 * fTemp46));
			float fTemp68 = ((iTemp35) ? 0.0f : dsp->fRec19[1] + dsp->fConst3 * fTemp67);
			float fTemp69 = fTemp68 - floorf(fTemp68);
			dsp->fRec19[0] = ((fabsf(fTemp69) > 1.1754944e-38f) ? fTemp69 : 0.0f);
			float fTemp70 = bb_super_faustpower2_f(2.0f * dsp->fRec19[0] + -1.0f);
			dsp->fVec10[0] = fTemp70;
			float fTemp71 = (fTemp70 - dsp->fVec10[1]) / fTemp67;
			float fTemp72 = fmaxf(2e+01f, fabsf(fSlow67 * fTemp46));
			float fTemp73 = ((iTemp35) ? 0.0f : dsp->fRec20[1] + dsp->fConst3 * fTemp72);
			float fTemp74 = fTemp73 - floorf(fTemp73);
			dsp->fRec20[0] = ((fabsf(fTemp74) > 1.1754944e-38f) ? fTemp74 : 0.0f);
			float fTemp75 = bb_super_faustpower2_f(2.0f * dsp->fRec20[0] + -1.0f);
			dsp->fVec11[0] = fTemp75;
			float fTemp76 = (fTemp75 - dsp->fVec11[1]) / fTemp72;
			float fTemp77 = fmaxf(2e+01f, fabsf(fSlow70 * fTemp46));
			float fTemp78 = ((iTemp35) ? 0.0f : dsp->fRec21[1] + dsp->fConst3 * fTemp77);
			float fTemp79 = fTemp78 - floorf(fTemp78);
			dsp->fRec21[0] = ((fabsf(fTemp79) > 1.1754944e-38f) ? fTemp79 : 0.0f);
			float fTemp80 = bb_super_faustpower2_f(2.0f * dsp->fRec21[0] + -1.0f);
			dsp->fVec12[0] = fTemp80;
			float fTemp81 = (fTemp80 - dsp->fVec12[1]) / fTemp77;
			float fTemp82 = fmaxf(2e+01f, fabsf(fSlow50 * fTemp32));
			float fTemp83 = ((iTemp35) ? 0.0f : dsp->fRec22[1] + dsp->fConst3 * fTemp82);
			float fTemp84 = fTemp83 - floorf(fTemp83);
			dsp->fRec22[0] = ((fabsf(fTemp84) > 1.1754944e-38f) ? fTemp84 : 0.0f);
			float fTemp85 = bb_super_faustpower2_f(2.0f * dsp->fRec22[0] + -1.0f);
			dsp->fVec13[0] = fTemp85;
			float fTemp86 = (fTemp85 - dsp->fVec13[1]) / fTemp82;
			float fTemp87 = fmaxf(2e+01f, fabsf(fSlow56 * fTemp32));
			float fTemp88 = ((iTemp35) ? 0.0f : dsp->fRec23[1] + dsp->fConst3 * fTemp87);
			float fTemp89 = fTemp88 - floorf(fTemp88);
			dsp->fRec23[0] = ((fabsf(fTemp89) > 1.1754944e-38f) ? fTemp89 : 0.0f);
			float fTemp90 = bb_super_faustpower2_f(2.0f * dsp->fRec23[0] + -1.0f);
			dsp->fVec14[0] = fTemp90;
			float fTemp91 = (fTemp90 - dsp->fVec14[1]) / fTemp87;
			float fTemp92 = fmaxf(2e+01f, fabsf(fSlow59 * fTemp32));
			float fTemp93 = ((iTemp35) ? 0.0f : dsp->fRec24[1] + dsp->fConst3 * fTemp92);
			float fTemp94 = fTemp93 - floorf(fTemp93);
			dsp->fRec24[0] = ((fabsf(fTemp94) > 1.1754944e-38f) ? fTemp94 : 0.0f);
			float fTemp95 = bb_super_faustpower2_f(2.0f * dsp->fRec24[0] + -1.0f);
			dsp->fVec15[0] = fTemp95;
			float fTemp96 = (fTemp95 - dsp->fVec15[1]) / fTemp92;
			float fTemp97 = fmaxf(2e+01f, fabsf(fTemp32));
			float fTemp98 = ((iTemp35) ? 0.0f : dsp->fRec25[1] + dsp->fConst3 * fTemp97);
			float fTemp99 = fTemp98 - floorf(fTemp98);
			dsp->fRec25[0] = ((fabsf(fTemp99) > 1.1754944e-38f) ? fTemp99 : 0.0f);
			float fTemp100 = bb_super_faustpower2_f(2.0f * dsp->fRec25[0] + -1.0f);
			dsp->fVec16[0] = fTemp100;
			float fTemp101 = (fTemp100 - dsp->fVec16[1]) / fTemp97;
			float fTemp102 = fmaxf(2e+01f, fabsf(fSlow64 * fTemp32));
			float fTemp103 = ((iTemp35) ? 0.0f : dsp->fRec26[1] + dsp->fConst3 * fTemp102);
			float fTemp104 = fTemp103 - floorf(fTemp103);
			dsp->fRec26[0] = ((fabsf(fTemp104) > 1.1754944e-38f) ? fTemp104 : 0.0f);
			float fTemp105 = bb_super_faustpower2_f(2.0f * dsp->fRec26[0] + -1.0f);
			dsp->fVec17[0] = fTemp105;
			float fTemp106 = (fTemp105 - dsp->fVec17[1]) / fTemp102;
			float fTemp107 = fmaxf(2e+01f, fabsf(fSlow67 * fTemp32));
			float fTemp108 = ((iTemp35) ? 0.0f : dsp->fRec27[1] + dsp->fConst3 * fTemp107);
			float fTemp109 = fTemp108 - floorf(fTemp108);
			dsp->fRec27[0] = ((fabsf(fTemp109) > 1.1754944e-38f) ? fTemp109 : 0.0f);
			float fTemp110 = bb_super_faustpower2_f(2.0f * dsp->fRec27[0] + -1.0f);
			dsp->fVec18[0] = fTemp110;
			float fTemp111 = (fTemp110 - dsp->fVec18[1]) / fTemp107;
			float fTemp112 = fmaxf(2e+01f, fabsf(fSlow70 * fTemp32));
			float fTemp113 = ((iTemp35) ? 0.0f : dsp->fRec28[1] + dsp->fConst3 * fTemp112);
			float fTemp114 = fTemp113 - floorf(fTemp113);
			dsp->fRec28[0] = ((fabsf(fTemp114) > 1.1754944e-38f) ? fTemp114 : 0.0f);
			float fTemp115 = bb_super_faustpower2_f(2.0f * dsp->fRec28[0] + -1.0f);
			dsp->fVec19[0] = fTemp115;
			float fTemp116 = (fTemp115 - dsp->fVec19[1]) / fTemp112;
			float fTemp117 = (float)(dsp->iVec0[1]);
			float fTemp118 = fTemp27 * ((fSlow78 * tanhf(fSlow77 * (0.45f * fTemp117 * (fSlow75 * (fSlow73 * (fSlow72 * fTemp116 + fSlow69 * fTemp111 + fSlow66 * fTemp106) + fSlow63 * fTemp101 + fSlow61 * fTemp96 + fSlow58 * fTemp91 + fSlow55 * fTemp86) + fSlow74 * (fSlow73 * (fSlow72 * fTemp81 + fSlow69 * fTemp76 + fSlow66 * fTemp71) + fSlow63 * fTemp66 + fSlow61 * fTemp61 + fSlow58 * fTemp56 + fSlow55 * fTemp51)) + fTemp45)) - fSlow43 * fTemp30 * (dsp->fRec11[1] + fTemp27 * (dsp->fRec10[1] + fTemp27 * (dsp->fRec9[1] + fTemp27 * dsp->fRec8[1] / fTemp28) / fTemp28) / fTemp28)) / fTemp29 - dsp->fRec8[1]) / fTemp28;
			float fTemp119 = dsp->fRec8[1] + 2.0f * fTemp118;
			dsp->fRec8[0] = ((fabsf(fTemp119) > 1.1754944e-38f) ? fTemp119 : 0.0f);
			float fTemp120 = fTemp27 * (dsp->fRec8[1] + fTemp118 - dsp->fRec9[1]) / fTemp28;
			float fTemp121 = dsp->fRec9[1] + 2.0f * fTemp120;
			dsp->fRec9[0] = ((fabsf(fTemp121) > 1.1754944e-38f) ? fTemp121 : 0.0f);
			float fTemp122 = fTemp27 * (dsp->fRec9[1] + fTemp120 - dsp->fRec10[1]) / fTemp28;
			float fTemp123 = dsp->fRec10[1] + 2.0f * fTemp122;
			dsp->fRec10[0] = ((fabsf(fTemp123) > 1.1754944e-38f) ? fTemp123 : 0.0f);
			float fTemp124 = fTemp27 * (dsp->fRec10[1] + fTemp122 - dsp->fRec11[1]) / fTemp28;
			float fTemp125 = dsp->fRec11[1] + 2.0f * fTemp124;
			dsp->fRec11[0] = ((fabsf(fTemp125) > 1.1754944e-38f) ? fTemp125 : 0.0f);
			float fTemp126 = dsp->fRec11[1] + fTemp124;
			float fRec12 = ((fabsf(fTemp126) > 1.1754944e-38f) ? fTemp126 : 0.0f);
			output0[i0] = (FAUSTFLOAT)(fSlow79 * dsp->fRec3[0] * fRec12 * fTemp25 * fTemp23);
			float fTemp127 = fTemp27 * ((fSlow78 * tanhf(fSlow77 * (fTemp45 + 0.45f * fTemp117 * (fSlow75 * (fSlow86 * fTemp101 + fSlow73 * (fSlow85 * fTemp116 + fSlow84 * fTemp111 + fSlow83 * fTemp106) + fSlow82 * fTemp96 + fSlow81 * fTemp91 + fSlow80 * fTemp86) + fSlow74 * (fSlow86 * fTemp66 + fSlow73 * (fSlow85 * fTemp81 + fSlow84 * fTemp76 + fSlow83 * fTemp71) + fSlow82 * fTemp61 + fSlow81 * fTemp56 + fSlow80 * fTemp51)))) - fSlow43 * fTemp30 * (dsp->fRec32[1] + fTemp27 * (dsp->fRec31[1] + fTemp27 * (dsp->fRec30[1] + fTemp27 * dsp->fRec29[1] / fTemp28) / fTemp28) / fTemp28)) / fTemp29 - dsp->fRec29[1]) / fTemp28;
			float fTemp128 = dsp->fRec29[1] + 2.0f * fTemp127;
			dsp->fRec29[0] = ((fabsf(fTemp128) > 1.1754944e-38f) ? fTemp128 : 0.0f);
			float fTemp129 = fTemp27 * (dsp->fRec29[1] + fTemp127 - dsp->fRec30[1]) / fTemp28;
			float fTemp130 = dsp->fRec30[1] + 2.0f * fTemp129;
			dsp->fRec30[0] = ((fabsf(fTemp130) > 1.1754944e-38f) ? fTemp130 : 0.0f);
			float fTemp131 = fTemp27 * (dsp->fRec30[1] + fTemp129 - dsp->fRec31[1]) / fTemp28;
			float fTemp132 = dsp->fRec31[1] + 2.0f * fTemp131;
			dsp->fRec31[0] = ((fabsf(fTemp132) > 1.1754944e-38f) ? fTemp132 : 0.0f);
			float fTemp133 = fTemp27 * (dsp->fRec31[1] + fTemp131 - dsp->fRec32[1]) / fTemp28;
			float fTemp134 = dsp->fRec32[1] + 2.0f * fTemp133;
			dsp->fRec32[0] = ((fabsf(fTemp134) > 1.1754944e-38f) ? fTemp134 : 0.0f);
			float fTemp135 = dsp->fRec32[1] + fTemp133;
			float fRec33 = ((fabsf(fTemp135) > 1.1754944e-38f) ? fTemp135 : 0.0f);
			output1[i0] = (FAUSTFLOAT)(fSlow79 * dsp->fRec3[0] * fRec33 * fTemp25 * fTemp23);
			dsp->iVec0[2] = dsp->iVec0[1];
			dsp->iVec0[1] = dsp->iVec0[0];
			dsp->fVec1[1] = dsp->fVec1[0];
			dsp->iVec2[1] = dsp->iVec2[0];
			dsp->iRec2[1] = dsp->iRec2[0];
			dsp->fRec1[1] = dsp->fRec1[0];
			dsp->fRec0[1] = dsp->fRec0[0];
			dsp->fRec4[1] = dsp->fRec4[0];
			dsp->fRec3[1] = dsp->fRec3[0];
			dsp->fRec6[1] = dsp->fRec6[0];
			dsp->fRec5[1] = dsp->fRec5[0];
			dsp->fRec7[1] = dsp->fRec7[0];
			dsp->fRec13[1] = dsp->fRec13[0];
			dsp->fRec14[1] = dsp->fRec14[0];
			dsp->fVec3[1] = dsp->fVec3[0];
			dsp->fVec4[1] = dsp->fVec4[0];
			dsp->IOTA0 = dsp->IOTA0 + 1;
			dsp->fRec15[1] = dsp->fRec15[0];
			dsp->fVec6[1] = dsp->fVec6[0];
			dsp->fRec16[1] = dsp->fRec16[0];
			dsp->fVec7[1] = dsp->fVec7[0];
			dsp->fRec17[1] = dsp->fRec17[0];
			dsp->fVec8[1] = dsp->fVec8[0];
			dsp->fRec18[1] = dsp->fRec18[0];
			dsp->fVec9[1] = dsp->fVec9[0];
			dsp->fRec19[1] = dsp->fRec19[0];
			dsp->fVec10[1] = dsp->fVec10[0];
			dsp->fRec20[1] = dsp->fRec20[0];
			dsp->fVec11[1] = dsp->fVec11[0];
			dsp->fRec21[1] = dsp->fRec21[0];
			dsp->fVec12[1] = dsp->fVec12[0];
			dsp->fRec22[1] = dsp->fRec22[0];
			dsp->fVec13[1] = dsp->fVec13[0];
			dsp->fRec23[1] = dsp->fRec23[0];
			dsp->fVec14[1] = dsp->fVec14[0];
			dsp->fRec24[1] = dsp->fRec24[0];
			dsp->fVec15[1] = dsp->fVec15[0];
			dsp->fRec25[1] = dsp->fRec25[0];
			dsp->fVec16[1] = dsp->fVec16[0];
			dsp->fRec26[1] = dsp->fRec26[0];
			dsp->fVec17[1] = dsp->fVec17[0];
			dsp->fRec27[1] = dsp->fRec27[0];
			dsp->fVec18[1] = dsp->fVec18[0];
			dsp->fRec28[1] = dsp->fRec28[0];
			dsp->fVec19[1] = dsp->fVec19[0];
			dsp->fRec8[1] = dsp->fRec8[0];
			dsp->fRec9[1] = dsp->fRec9[0];
			dsp->fRec10[1] = dsp->fRec10[0];
			dsp->fRec11[1] = dsp->fRec11[0];
			dsp->fRec29[1] = dsp->fRec29[0];
			dsp->fRec30[1] = dsp->fRec30[0];
			dsp->fRec31[1] = dsp->fRec31[0];
			dsp->fRec32[1] = dsp->fRec32[0];
		}
	}
}

#ifdef __cplusplus
}
#endif

#endif
