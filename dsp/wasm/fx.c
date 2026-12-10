/* SPDX-License-Identifier: GPL-3.0-only */
/* BeatBoxed's effects, written in Faust (dsp/faust/NAME.dsp, compiled to C in dsp/faust/gen/) and run here, one
 * effect per WebAssembly instance, chosen by fx_init. All in 32-bit float. The worklet (js/worklets/fx.js) fills
 * in_l / in_r, calls fx_process(n) and reads out_l / out_r; knobs between calls (fx_set). Sends return only what
 * they add (the wet), inserts the whole sound.
 *
 *   kind 0  CHORUS     the Juno's BBD chorus: param 0 mode (0 off, 1 I, 2 II, 3 I+II)
 *   kind 1  HALL       Zita-Rev1: 0 decay (0.9 .. 14 s over 0..127), 1 shimmer (accepted, unused)
 *   kind 2  ROOM       Zita-Rev1, short: X0X's ROOM knobs 4 decay, 5 tone, 6 hpf, 7 level
 *   kind 3  DELAY      the tempo delay: X0X's knobs 8 time .. 17 width, fx_bpm
 *   kind 4  GLUE       the master: 1 dist, 2 drive, 3 comp
 *   kind 5  DIMENSION  the Dimension D style widener: 0 mode (1..4), 1 mix, 2 width, 3 colour
 *
 * A knob is found by its [idx:N] metadata in the .dsp (the numbers js/fx.js FX uses); 99 is the delay's tempo. */
#include "faust/gui/CInterface.h"

#define DECL(n) \
    void *newbb_##n(void); \
    void initbb_##n(void *, int); \
    void buildUserInterfacebb_##n(void *, UIGlue *); \
    void computebb_##n(void *, int, float **, float **);
DECL(chorus) DECL(hall) DECL(room) DECL(delay) DECL(glue) DECL(dimension)

typedef struct {
    void *(*make)(void);
    void (*init)(void *, int);
    void (*ui)(void *, UIGlue *);
    void (*compute)(void *, int, float **, float **);
} fx_class;
#define CLS(n) { newbb_##n, initbb_##n, buildUserInterfacebb_##n, computebb_##n }
static const fx_class classes[6] = { CLS(chorus), CLS(hall), CLS(room), CLS(delay), CLS(glue), CLS(dimension) };

#define MAXN 128
#define NZ 128
static float in_l[MAXN], in_r[MAXN], out_l[MAXN], out_r[MAXN];
static float *ins[2] = { in_l, in_r }, *outs[2] = { out_l, out_r };
static float *zones[NZ];
static const fx_class *cls;
static void *dsp;

static void no_box(void *u, const char *l) { (void)u; (void)l; }
static void no_close(void *u) { (void)u; }
static void no_button(void *u, const char *l, float *z) { (void)u; (void)l; (void)z; }
static void no_slider(void *u, const char *l, float *z, float i, float lo, float hi, float s) { (void)u; (void)l; (void)z; (void)i; (void)lo; (void)hi; (void)s; }
static void no_bar(void *u, const char *l, float *z, float lo, float hi) { (void)u; (void)l; (void)z; (void)lo; (void)hi; }
static void no_sound(void *u, const char *l, const char *url, struct Soundfile **sf) { (void)u; (void)l; (void)url; (void)sf; }
static void on_declare(void *u, float *zone, const char *key, const char *value)
{
    (void)u;
    if (!zone || key[0] != 'i' || key[1] != 'd' || key[2] != 'x' || key[3]) return;
    int n = 0;
    for (const char *p = value; *p >= '0' && *p <= '9'; p++) n = n * 10 + (*p - '0');
    if (n < NZ) zones[n] = zone;
}

__attribute__((export_name("fx_init"))) void fx_init(int k, int sr)
{
    if (k < 0 || k > 5) k = 0;
    cls = &classes[k];
    dsp = cls->make();
    cls->init(dsp, sr);
    UIGlue ui = { 0 };
    ui.openTabBox = no_box; ui.openHorizontalBox = no_box; ui.openVerticalBox = no_box; ui.closeBox = no_close;
    ui.addButton = no_button; ui.addCheckButton = no_button;
    ui.addVerticalSlider = no_slider; ui.addHorizontalSlider = no_slider; ui.addNumEntry = no_slider;
    ui.addHorizontalBargraph = no_bar; ui.addVerticalBargraph = no_bar; ui.addSoundfile = no_sound;
    ui.declare = on_declare;
    cls->ui(dsp, &ui);
}
__attribute__((export_name("fx_in_l"))) float *fx_in_l(void) { return in_l; }
__attribute__((export_name("fx_in_r"))) float *fx_in_r(void) { return in_r; }
__attribute__((export_name("fx_out_l"))) float *fx_out_l(void) { return out_l; }
__attribute__((export_name("fx_out_r"))) float *fx_out_r(void) { return out_r; }
__attribute__((export_name("fx_set"))) void fx_set(int param, float value)
{
    if (param >= 0 && param < NZ && zones[param]) *zones[param] = value;
}
__attribute__((export_name("fx_bpm"))) void fx_bpm(float bpm) { fx_set(99, bpm); }
__attribute__((export_name("fx_process"))) void fx_process(int n)
{
    if (n > MAXN) n = MAXN;
    if (dsp) cls->compute(dsp, n, ins, outs);
}
