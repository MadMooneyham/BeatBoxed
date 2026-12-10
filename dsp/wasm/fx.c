/* SPDX-License-Identifier: GPL-3.0-only */
/* BeatBoxed's effects, from FM-1 firmwares on TheFirmwareHub (see dsp/README.md): one effect per WebAssembly
 * instance, chosen by fx_init. The worklet (js/worklets/fx.js) fills in_l / in_r, calls fx_process(n) and reads
 * out_l / out_r; knobs between calls (fx_set). Sends return only what they add (the wet), inserts the whole sound.
 *
 *   kind 0  CHORUS     FM-106's Juno chorus (MN3009 BBD, after Ultramaster KR-106): param 0 mode (1 I, 2 II, 3 I+II)
 *   kind 1  HALL       FM-106's hall (Lexicon 224XL / 480L style, a figure-8 tank): 0 decay, 1 shimmer (0..127)
 *   kind 2  ROOM       X0X's ROOM (luchak's 8-line FDN): fxbus knobs FX_RV_* (fxbus.h)
 *   kind 3  DELAY      X0X's delay (9W9's, with X0X's TAPE and ping-pong): fxbus knobs FX_DL_*, fx_bpm
 *   kind 4  GLUE       X0X's master (9W9's distortion and one-knob glue compressor): FX_DIST, FX_DRIVE, FX_COMP
 *   kind 5  DIMENSION  FM-106's Dimension D style widener: 0 mode (1..4), 1 mix, 2 width, 3 colour
 *
 * Levels: floats, 1.0 full scale (FM-106 works in Q15 integers: scaled at the door). */
#include <stdint.h>
#include "fxbus.h"
#include "fm106_chorus.h"
#include "fm106_dimension.h"
#include "fm106_reverb.h"

void *memset(void *d, int c, unsigned long n) { unsigned char *p = d; while (n--) *p++ = (unsigned char)c; return d; }
void *memcpy(void *d, const void *s, unsigned long n) { unsigned char *p = d; const unsigned char *q = s; while (n--) *p++ = *q++; return d; }
void *memmove(void *d, const void *s, unsigned long n) {
    unsigned char *p = d; const unsigned char *q = s;
    if (p < q) while (n--) *p++ = *q++; else { p += n; q += n; while (n--) *--p = *--q; }
    return d;
}

#define MAXN 128
#define DLY_LEN 88200                      /* X0X's: two seconds */
static int kind;
static float in_l[MAXN], in_r[MAXN], out_l[MAXN], out_r[MAXN], mono[MAXN], zero[MAXN];
static int32_t st[MAXN * 2];
static int16_t dly_buf[DLY_LEN];
static fxbus_t bus;
static fm106_chorus_t chorus;
static fm106_dimension_t dim;
static fm106_reverb_t hall;

/* (HEAD: each effect is fed 6 dB down and its output brought back up: they are the hardware's fixed-point code,
 * 16-bit delay lines and a saturating loop, and the sends stack many sounds at once, which crackled) */
#define HEAD 0.5f
static int32_t q15(float x) { x *= 32767.0f * HEAD; return (int32_t)(x > 1e9f ? 1e9f : x < -1e9f ? -1e9f : x); }

__attribute__((export_name("fx_init"))) void fx_init(int k)
{
    kind = k;
    if (k == 0) { fm106_chorus_init(&chorus); chorus.mode = FM106_CHORUS_I; }
    else if (k == 1) { fm106_reverb_init(&hall); hall.on = 1; hall.mix = 127; hall.shimmer = 0; hall.decay = 70; }
    else if (k == 5) { fm106_dimension_init(&dim); dim.mode = 1; }
    else {
        fxbus_init(&bus, dly_buf, DLY_LEN);
        fxbus_set(&bus, FX_VOLUME, 127);                  /* (the fxbus as one effect: unity out, the rest off) */
        fxbus_set(&bus, FX_DIST, 0);
        fxbus_set(&bus, FX_COMP, 0);
        fxbus_set(&bus, FX_RV_LEVEL, k == 2 ? 106 : 0);   /* (106 of 127: 1.0 on RvLvl's 0..1.2) */
        fxbus_set(&bus, FX_DL_LEVEL, k == 3 ? 106 : 0);
    }
}
__attribute__((export_name("fx_in_l"))) float *fx_in_l(void) { return in_l; }
__attribute__((export_name("fx_in_r"))) float *fx_in_r(void) { return in_r; }
__attribute__((export_name("fx_out_l"))) float *fx_out_l(void) { return out_l; }
__attribute__((export_name("fx_out_r"))) float *fx_out_r(void) { return out_r; }
__attribute__((export_name("fx_bpm"))) void fx_bpm(float bpm) { if (kind >= 2 && kind <= 4) fxbus_set_bpm(&bus, bpm); }

__attribute__((export_name("fx_set"))) void fx_set(int param, int value)
{
    switch (kind) {
    case 0: if (param == 0) chorus.mode = (uint8_t)value; break;
    case 1: if (param == 0) hall.decay = (uint8_t)value; else if (param == 1) hall.shimmer = (uint8_t)value; break;
    case 5:
        if (param == 0) dim.mode = (uint8_t)value; else if (param == 1) dim.mix = (uint8_t)value;
        else if (param == 2) dim.width = (uint8_t)value; else if (param == 3) dim.color = (uint8_t)value;
        break;
    default: fxbus_set(&bus, param, value);
    }
}

__attribute__((export_name("fx_process"))) void fx_process(int n)
{
    if (n > MAXN) n = MAXN;
    switch (kind) {
    case 0:                                               /* the Juno's chorus is mono in; only its wet comes back */
        for (int i = 0; i < n; i++) {
            int32_t x = q15(0.5f * (in_l[i] + in_r[i])), l, r;
            fm106_chorus_process(&chorus, x, &l, &r);
            float dry = (float)fm106_soft_limit(x) * (21209.0f / 32768.0f);
            out_l[i] = ((float)l - dry) * (1.0f / (32767.0f * HEAD));
            out_r[i] = ((float)r - dry) * (1.0f / (32767.0f * HEAD));
        }
        break;
    case 1: case 5:
        for (int i = 0; i < n; i++) { st[2 * i] = q15(in_l[i]); st[2 * i + 1] = q15(in_r[i]); }
        if (kind == 1) fm106_reverb_run(&hall, st, (uint32_t)n); else fm106_dimension_run(&dim, st, (uint32_t)n);
        for (int i = 0; i < n; i++) { out_l[i] = st[2 * i] * (1.0f / (32767.0f * HEAD)); out_r[i] = st[2 * i + 1] * (1.0f / (32767.0f * HEAD)); }
        break;
    case 2: case 3:
        for (int i = 0; i < n; i++) mono[i] = 0.5f * HEAD * (in_l[i] + in_r[i]);
        fxbus_process_st(&bus, zero, zero, kind == 2 ? mono : zero, kind == 3 ? mono : zero, out_l, out_r, n);
        for (int i = 0; i < n; i++) { out_l[i] *= 1.0f / HEAD; out_r[i] *= 1.0f / HEAD; }
        break;
    default:
        for (int i = 0; i < n; i++) { in_l[i] *= HEAD; in_r[i] *= HEAD; }
        fxbus_process_st(&bus, in_l, in_r, zero, zero, out_l, out_r, n);
        for (int i = 0; i < n; i++) { out_l[i] *= 1.0f / HEAD; out_r[i] *= 1.0f / HEAD; }
    }
}
