/* SPDX-License-Identifier: GPL-3.0-only
 * Monohull (Mark Termini's monosynth firmware for the FM-1, GPL-3.0; its DSP in dsp/monohull/, unchanged) for the
 * browser: VOICES copies of its one-voice synth in one instance, so a channel can play chords and overlapping
 * notes, each copy exactly Monohull's voice. The worklet (js/worklets/mono.js) picks which copy plays a note.
 *
 *   mono_init(rate)                  every copy on mh_patch_default, the reverb and delay off (the song's bus has them)
 *   mono_name() -> char[64]          a parameter's name (mh_params.c) written here, then mono_find() -> its index
 *   mono_set(index, value)           set on every copy (ramped from the next control block, as on the unit)
 *   mono_on(voice, note, vel 0..1), mono_off(voice, note)
 *   mono_active(voice)               still sounding (gate or envelope)
 *   mono_render(n <= 128)            every sounding copy summed into mono_out_l / mono_out_r
 */
#include "mh_synth.h"
#include "mh_params.h"
#include <string.h>

#define VOICES 8

void *memset(void *d, int c, size_t n) { unsigned char *p = d; while (n--) *p++ = (unsigned char)c; return d; }
void *memcpy(void *d, const void *s, size_t n) { unsigned char *p = d; const unsigned char *q = s; while (n--) *p++ = *q++; return d; }
void *memmove(void *d, const void *s, size_t n) { unsigned char *p = d; const unsigned char *q = s; if (p < q) while (n--) *p++ = *q++; else { p += n; q += n; while (n--) *--p = *--q; } return d; }
int strcmp(const char *a, const char *b) { while (*a && *a == *b) { a++; b++; } return (unsigned char)*a - (unsigned char)*b; }
/* (sin and cos: only the chorus's set-up calls them, with double precision) */
static double wrap(double x) { const double tau = 6.283185307179586; x -= tau * (double)(long long)(x / tau); if (x > 3.141592653589793) x -= tau; if (x < -3.141592653589793) x += tau; return x; }
double sin(double x) { x = wrap(x); double x2 = x * x, t = x, s = x; for (int k = 1; k < 12; k++) { t *= -x2 / ((2 * k) * (2 * k + 1)); s += t; } return s; }
double cos(double x) { return sin(x + 1.5707963267948966); }

static mh_synth V[VOICES];
static float out_l[128], out_r[128], tmp_l[128], tmp_r[128];
static char name[64];

#define EXPORT(n) __attribute__((export_name(n)))

EXPORT("mono_init") void mono_init(float rate) {
    for (int v = 0; v < VOICES; v++) {
        mh_synth_init(&V[v], rate, 0x9E3779B9u * (unsigned)(v + 1));
        mh_synth_set_limits(&V[v], MH_UNISON_MAX, 1, 1, 0);
    }
}
EXPORT("mono_name") char *mono_name(void) { return name; }
EXPORT("mono_find") int mono_find(void) { return mh_param_find(name); }
EXPORT("mono_set") void mono_set(int index, float value) {
    for (int v = 0; v < VOICES; v++) mh_param_set(mh_synth_patch(&V[v]), index, value);
}
EXPORT("mono_on") void mono_on(int v, int note, float vel) { mh_synth_note_on(&V[v], note, vel); }
EXPORT("mono_off") void mono_off(int v, int note) { mh_synth_note_off(&V[v], note); }
EXPORT("mono_active") int mono_active(int v) { return V[v].gate || V[v].aenv.stage != MH_ENV_IDLE; }
EXPORT("mono_out_l") float *mono_out_l(void) { return out_l; }
EXPORT("mono_out_r") float *mono_out_r(void) { return out_r; }
EXPORT("mono_size") int mono_size(void) { return (int)sizeof V; }

EXPORT("mono_render") void mono_render(int n) {
    for (int i = 0; i < n; i++) out_l[i] = out_r[i] = 0.f;
    for (int v = 0; v < VOICES; v++) {
        if (!mono_active(v)) continue;
        mh_synth_render(&V[v], tmp_l, tmp_r, n);
        for (int i = 0; i < n; i++) { out_l[i] += tmp_l[i]; out_r[i] += tmp_r[i]; }
    }
}
