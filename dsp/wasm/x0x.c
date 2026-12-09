/* SPDX-License-Identifier: GPL-3.0-only */
/* BeatBoxed's door into X0X's drum machines and 303 (dsp/x0x/, by Charles Vestal, GPL-3.0: see
 * dsp/README.md): one instrument per WebAssembly instance, chosen by x0x_init. The worklet
 * (js/worklets/x0x.js) sets knobs and plays notes between render calls, sample-exactly.
 *
 *   kind 0: a TB-303 (bass303)          note_on(note, accent, slide), note_off(), set(param, 0..127)
 *   kind 1: a TR-808 kit (drum808)      trigger(track, vel 0..1), set_drum(track, param, 0..127)
 *   kind 2: a TR-909 kit (drum909)      the same
 *
 * render(n) fills out_l / out_r (n <= 128) and returns nothing; the worklet reads them at x0x_out(). */
#include <stdint.h>
#include "bass303.h"
#include "drum808.h"
#include "drum909.h"

/* the compiler may call these for struct copies and clears; there is no libc here */
void *memset(void *d, int c, unsigned long n) { unsigned char *p = d; while (n--) *p++ = (unsigned char)c; return d; }
void *memcpy(void *d, const void *s, unsigned long n) { unsigned char *p = d; const unsigned char *q = s; while (n--) *p++ = *q++; return d; }
void *memmove(void *d, const void *s, unsigned long n) {
    unsigned char *p = d; const unsigned char *q = s;
    if (p < q) while (n--) *p++ = *q++; else { p += n; q += n; while (n--) *--p = *--q; }
    return d;
}

#define MAXN 128
static int kind;
static bass303_t b303;
static drum808_t d808;
static drum909_t d909;
static float out_l[MAXN], out_r[MAXN], rev[MAXN], dly[MAXN];

__attribute__((export_name("x0x_init"))) void x0x_init(int k)
{
    kind = k;
    if (k == 0) bass303_init(&b303);
    else if (k == 1) { drum808_init(&d808); drum808_pan_settle(&d808); }
    else { drum909_init(&d909); drum909_pan_settle(&d909); }
}
__attribute__((export_name("x0x_out_l"))) float *x0x_out_l(void) { return out_l; }
__attribute__((export_name("x0x_out_r"))) float *x0x_out_r(void) { return out_r; }
__attribute__((export_name("x0x_note_on"))) void x0x_note_on(int note, int accent, int slide) { if (kind == 0) bass303_note_on(&b303, note, accent, slide); }
__attribute__((export_name("x0x_note_off"))) void x0x_note_off(void) { if (kind == 0) bass303_note_off(&b303); }
__attribute__((export_name("x0x_set"))) void x0x_set(int track, int param, int value)
{
    if (kind == 0) bass303_set(&b303, param, value);
    else if (kind == 1) drum808_set(&d808, track, param, value);
    else drum909_set(&d909, track, param, value);
}
__attribute__((export_name("x0x_trigger"))) void x0x_trigger(int track, float vel)
{
    if (kind == 1) drum808_trigger(&d808, track, vel);
    else if (kind == 2) drum909_trigger(&d909, track, vel);
}
__attribute__((export_name("x0x_pan_settle"))) void x0x_pan_settle(void)
{
    if (kind == 1) drum808_pan_settle(&d808); else if (kind == 2) drum909_pan_settle(&d909);
}
/* the knobs, for the engine to find them by name: how many a track has, and each one's name, top and default */
static const x0x_param_t *param(int track, int i)
{
    return kind == 0 ? bass303_param(i) : kind == 1 ? drum808_param(track, i) : drum909_param(track, i);
}
__attribute__((export_name("x0x_nparams"))) int x0x_nparams(int track)
{
    return kind == 0 ? bass303_nparams() : kind == 1 ? drum808_nparams(track) : drum909_nparams(track);
}
__attribute__((export_name("x0x_param_name"))) const char *x0x_param_name(int track, int i) { const x0x_param_t *p = param(track, i); return p ? p->name : 0; }
__attribute__((export_name("x0x_param_max"))) int x0x_param_max(int track, int i) { const x0x_param_t *p = param(track, i); return p ? p->max : 0; }
__attribute__((export_name("x0x_param_def"))) int x0x_param_def(int track, int i) { const x0x_param_t *p = param(track, i); return p ? p->def : 0; }

__attribute__((export_name("x0x_render"))) void x0x_render(int n)
{
    int i;
    for (i = 0; i < n; i++) out_l[i] = out_r[i] = rev[i] = dly[i] = 0.0f;
    if (kind == 0) { bass303_render(&b303, out_l, n); for (i = 0; i < n; i++) out_r[i] = out_l[i]; }
    else if (kind == 1) drum808_render_st(&d808, out_l, out_r, rev, dly, n);
    else drum909_render_st(&d909, out_l, out_r, rev, dly, n);
}
