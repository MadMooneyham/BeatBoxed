/* SPDX-License-Identifier: GPL-3.0-only */
/* BeatBoxed's synths, written in Faust (dsp/faust/voice.dsp, super.dsp, juno.dsp; the chorus.dsp effect), one
 * channel per WebAssembly instance. Each Faust instance is one voice; this door runs NV of them and decides which
 * plays a note. All in 32-bit float.
 *
 *   synth_init(kind, rate)        kind 0 the analogue voice, 1 the supersaw, 2 the Juno pad
 *   synth_name() -> char[64]      a knob's name written here, then synth_find() -> its index (-1: not this synth's)
 *   synth_set(index, value)       on every voice (and the door's own: chorus, chorus_mix, legato, glide_legato)
 *   synth_start(poly)             after the knobs: poly plays up to POLY notes at once; without it, or where the
 *                                 patch glides, one voice plays a note stack (last note wins; legato, glide)
 *   synth_on(note, vel 0..1), synth_off(note)
 *   synth_render(n <= 128)        the sounding voices summed (and through the chorus) into synth_out_l / _r
 *
 * When POLY notes already sound, the oldest releasing one (else the oldest held) is stolen: it fades out in about
 * 5 ms on a voice of its own while the new note starts on a free one (NV > POLY leaves room for the fades). A
 * voice that has gone quiet is cleared (every state back to zero) and costs nothing until its next note. */
#include "faust/gui/CInterface.h"
#include <math.h>
#include <string.h>

#define DECL(n) \
    void *newbb_##n(void); \
    void initbb_##n(void *, int); \
    void instanceClearbb_##n(void *); \
    void buildUserInterfacebb_##n(void *, UIGlue *); \
    void computebb_##n(void *, int, float **, float **);
DECL(voice) DECL(super) DECL(juno) DECL(chorus)

typedef struct {
    void *(*make)(void);
    void (*init)(void *, int);
    void (*clear)(void *);
    void (*ui)(void *, UIGlue *);
    void (*compute)(void *, int, float **, float **);
} synth_class;
#define CLS(n) { newbb_##n, initbb_##n, instanceClearbb_##n, buildUserInterfacebb_##n, computebb_##n }
static const synth_class classes[3] = { CLS(voice), CLS(super), CLS(juno) };
static const synth_class chorus_class = CLS(chorus);

#define NV 20
#define POLY 16
#define NP 96
#define MAXN 128
enum { FREE, HELD, RELEASING, CHOKING };
typedef struct {
    void *dsp;
    float *z[NP];
    int state, note, quiet, choke_left;
    unsigned age;
    float trig;
} voice_t;

static const synth_class *cls;
static voice_t V[NV];
static const char *labels[NP];
static int np, rate;
static int I_FREQ = -1, I_GATE = -1, I_VEL = -1, I_TRIG = -1, I_CHOKE = -1, I_SNAP = -1, I_GLIDE = -1;
static int poly, legato = 1, glide_legato;
static float glide;
static int stack[16], sp;
static unsigned clock;
static void *chorus;
static float *chorus_mode_zone;
static int ch_mode;
static float ch_mix = 1.f;
static float out_l[MAXN], out_r[MAXN], tl[MAXN], tr[MAXN], cl[MAXN], cr[MAXN];
static float *vout[2] = { tl, tr }, *cin[2] = { out_l, out_r }, *cout[2] = { cl, cr };
static float *noin[2] = { tl, tr };
static char name[64];

/* building a voice's UI: its zones, in the order Faust gives them (the same for every instance of a class) */
static float **b_zones;
static const char **b_labels;
static int b_n;
static void no_box(void *u, const char *l) { (void)u; (void)l; }
static void no_close(void *u) { (void)u; }
static void no_button(void *u, const char *l, float *z) { (void)u; (void)l; (void)z; }
static void on_slider(void *u, const char *l, float *z, float i, float lo, float hi, float s)
{
    (void)u; (void)i; (void)lo; (void)hi; (void)s;
    if (b_n >= NP) return;
    if (b_labels) b_labels[b_n] = l;
    b_zones[b_n++] = z;
}
static void no_bar(void *u, const char *l, float *z, float lo, float hi) { (void)u; (void)l; (void)z; (void)lo; (void)hi; }
static void no_sound(void *u, const char *l, const char *url, struct Soundfile **sf) { (void)u; (void)l; (void)url; (void)sf; }
static void no_declare(void *u, float *z, const char *k, const char *v) { (void)u; (void)z; (void)k; (void)v; }
static int build(const synth_class *c, void *dsp, float **zones, const char **labs)
{
    UIGlue ui = { 0 };
    ui.openTabBox = no_box; ui.openHorizontalBox = no_box; ui.openVerticalBox = no_box; ui.closeBox = no_close;
    ui.addButton = no_button; ui.addCheckButton = no_button;
    ui.addVerticalSlider = on_slider; ui.addHorizontalSlider = on_slider; ui.addNumEntry = on_slider;
    ui.addHorizontalBargraph = no_bar; ui.addVerticalBargraph = no_bar; ui.addSoundfile = no_sound;
    ui.declare = no_declare;
    b_zones = zones; b_labels = labs; b_n = 0;
    c->ui(dsp, &ui);
    return b_n;
}
static int label_index(const char *s)
{
    for (int i = 0; i < np; i++) if (!strcmp(labels[i], s)) return i;
    return -1;
}

#define EXPORT(n) __attribute__((export_name(n)))

EXPORT("synth_init") void synth_init(int kind, int sr)
{
    if (kind < 0 || kind > 2) kind = 0;
    cls = &classes[kind];
    rate = sr;
    for (int v = 0; v < NV; v++) {
        V[v].dsp = cls->make();
        cls->init(V[v].dsp, sr);
        np = build(cls, V[v].dsp, V[v].z, v == 0 ? labels : 0);
        V[v].state = FREE;
    }
    I_FREQ = label_index("freq"); I_GATE = label_index("gate"); I_VEL = label_index("vel");
    I_TRIG = label_index("trig"); I_CHOKE = label_index("choke"); I_SNAP = label_index("snap");
    I_GLIDE = label_index("glide");
    float *cz[NP]; const char *cls_l[NP];
    chorus = chorus_class.make();
    chorus_class.init(chorus, sr);
    int n = build(&chorus_class, chorus, cz, cls_l);
    for (int i = 0; i < n; i++) if (!strcmp(cls_l[i], "mode")) chorus_mode_zone = cz[i];
    ch_mode = kind == 2 ? 1 : 0;                 /* the Juno's chorus I */
}
EXPORT("synth_name") char *synth_name(void) { return name; }
EXPORT("synth_find") int synth_find(void)
{
    if (!strcmp(name, "chorus")) return 1000;
    if (!strcmp(name, "chorus_mix")) return 1001;
    if (!strcmp(name, "glide_legato")) return 1002;
    if (!strcmp(name, "legato")) return 1003;
    int i = label_index(name);
    /* (the note's own controls are the door's) */
    if (i == I_FREQ || i == I_GATE || i == I_VEL || i == I_TRIG || i == I_CHOKE || i == I_SNAP) return -1;
    return i;
}
EXPORT("synth_set") void synth_set(int i, float v)
{
    switch (i) {
    case 1000: ch_mode = (int)v; return;         /* Monohull's: 1 I, 2 II, 3 I+II, 4 ensemble (here I+II) */
    case 1001: ch_mix = v; return;
    case 1002: glide_legato = v > 0.5f; return;
    case 1003: legato = v > 0.5f; return;
    }
    if (i < 0 || i >= np) return;
    if (i == I_GLIDE) glide = v;
    for (int k = 0; k < NV; k++) *V[k].z[i] = v;
}
EXPORT("synth_start") void synth_start(int p) { poly = p && glide <= 0.f; }

static void set(voice_t *v, int i, float x) { if (i >= 0) *v->z[i] = x; }
static void clear_voice(voice_t *v)
{
    cls->clear(v->dsp);
    set(v, I_GATE, 0); set(v, I_CHOKE, 0);
    v->state = FREE; v->quiet = 0;
}
static void start(voice_t *v, int note, float vel, int snap, int retrig)
{
    set(v, I_FREQ, 440.f * powf(2.f, (note - 69) / 12.f));
    set(v, I_SNAP, (float)snap);
    set(v, I_VEL, vel);
    set(v, I_CHOKE, 0);
    set(v, I_GATE, 1);
    if (retrig) set(v, I_TRIG, v->trig += 1.f);
    v->state = HELD; v->note = note; v->age = ++clock; v->quiet = 0;
}
static void choke_voice(voice_t *v)
{
    set(v, I_CHOKE, 1); set(v, I_GATE, 0);
    v->state = CHOKING; v->choke_left = rate / 80;   /* 12.5 ms: the 5 ms fade and then some */
}

EXPORT("synth_on") void synth_on(int note, float vel)
{
    if (poly) {
        int v = -1;
        for (int i = 0; i < NV; i++)
            if ((V[i].state == HELD || V[i].state == RELEASING) && V[i].note == note) { v = i; break; }
        if (v >= 0) { start(&V[v], note, vel, 1, 1); return; }   /* (the same note again: the same voice) */
        int count = 0, rel = -1, old = -1;
        for (int i = 0; i < NV; i++) {
            if (V[i].state == RELEASING) { count++; if (rel < 0 || V[i].age < V[rel].age) rel = i; }
            if (V[i].state == HELD) { count++; if (old < 0 || V[i].age < V[old].age) old = i; }
        }
        if (count >= POLY) choke_voice(&V[rel >= 0 ? rel : old]);
        for (int i = 0; i < NV && v < 0; i++) if (V[i].state == FREE) v = i;
        if (v < 0) {                             /* (every voice busy fading: the one nearest done) */
            for (int i = 0; i < NV; i++)
                if (V[i].state == CHOKING && (v < 0 || V[i].choke_left < V[v].choke_left)) v = i;
            if (v < 0) v = 0;
            clear_voice(&V[v]);
        }
        start(&V[v], note, vel, 1, 1);
        return;
    }
    /* one voice, a note stack */
    int k = 0;
    for (int i = 0; i < sp; i++) if (stack[i] != note) stack[k++] = stack[i];
    sp = k;
    if (sp == 16) { memmove(stack, stack + 1, 15 * sizeof *stack); sp--; }
    stack[sp++] = note;
    voice_t *v = &V[0];
    if (v->state == HELD) start(v, note, vel, glide <= 0.f, !legato);               /* legato: no new attack */
    else start(v, note, vel, glide <= 0.f || glide_legato || v->state == FREE, 1);
}
EXPORT("synth_off") void synth_off(int note)
{
    if (poly) {
        for (int i = 0; i < NV; i++)
            if (V[i].state == HELD && V[i].note == note) { set(&V[i], I_GATE, 0); V[i].state = RELEASING; }
        return;
    }
    int k = 0;
    for (int i = 0; i < sp; i++) if (stack[i] != note) stack[k++] = stack[i];
    sp = k;
    voice_t *v = &V[0];
    if (v->state != HELD) return;
    if (sp > 0) { if (v->note != stack[sp - 1]) start(v, stack[sp - 1], *v->z[I_VEL], glide <= 0.f, !legato); }
    else { set(v, I_GATE, 0); v->state = RELEASING; }
}
EXPORT("synth_out_l") float *synth_out_l(void) { return out_l; }
EXPORT("synth_out_r") float *synth_out_r(void) { return out_r; }
EXPORT("synth_voices") int synth_voices(void)
{
    int n = 0;
    for (int i = 0; i < NV; i++) n += V[i].state != FREE;
    return n;
}

EXPORT("synth_render") void synth_render(int n)
{
    if (n > MAXN) n = MAXN;
    for (int i = 0; i < n; i++) out_l[i] = out_r[i] = 0.f;
    for (int k = 0; k < NV; k++) {
        voice_t *v = &V[k];
        if (v->state == FREE) continue;
        cls->compute(v->dsp, n, noin, vout);
        float peak = 0.f;
        for (int i = 0; i < n; i++) {
            out_l[i] += tl[i]; out_r[i] += tr[i];
            float a = fabsf(tl[i]) + fabsf(tr[i]);
            if (a > peak) peak = a;
        }
        if (v->state == CHOKING) { if ((v->choke_left -= n) <= 0) clear_voice(v); }
        else if (v->state == RELEASING) {
            v->quiet = peak < 1e-4f ? v->quiet + n : 0;        /* -80 dB for 50 ms: done */
            if (v->quiet > rate / 20) clear_voice(v);
        }
    }
    if (ch_mode > 0 && chorus_mode_zone) {
        *chorus_mode_zone = (float)(ch_mode > 3 ? 3 : ch_mode);
        chorus_class.compute(chorus, n, cin, cout);
        float dry = 1.f - 0.5f * ch_mix, wet = 0.8f * ch_mix;
        for (int i = 0; i < n; i++) { out_l[i] = out_l[i] * dry + cl[i] * wet; out_r[i] = out_r[i] * dry + cr[i] * wet; }
    }
}
