/* SPDX-License-Identifier: GPL-3.0-only
 * The Juno-106 for the browser: FM-106's sound engine alone (dsp/fm106/fm106_engine.h, PatttF; GPL-3.0), its six
 * voices (the DCO, the measured IR3109 filter, the envelopes, the LFO), voice allocation, factory patches and its
 * HPF, VCA and BBD chorus. None of the firmware around it: no screen, menus, flash, USB, timers or main loop.
 * (BeatBoxed first ran FM-106's whole browser build; its render waited on the firmware's millisecond loop, and
 * after a minute or so of pad that loop stalled the audio thread for half a minute. David, 2026-12-09: "Pull the
 * voice code for everything we need. Do not use the firmwares that way. We cannot trust them.")
 *
 *   juno_init()                      the engine, on factory patch 0
 *   juno_preset(i)                   a factory patch (0..259; bank A is 0..64)
 *   juno_param(idx, v)               one of its parameters (fm106_param_set: 10 cutoff, 16..19 A D S R, ...)
 *   juno_on(note, vel), juno_off(note)
 *   juno_render(n <= 256)            n frames into juno_out_l / juno_out_r, -1..1 as FM-106's own browser build
 */
#include <stdint.h>
#include <stddef.h>

/* the hardware hooks the engine calls, as nothing: one core, no interrupts, no clock, no USB or Bluetooth */
#define DINGHY_DUAL_CORE 0
#define FELUCCA_UAC 0
#define FELUCCA_BLE 0
#define FM106_RAM_FUNC
static inline void fm1_irq_off(void) {}
static inline void fm1_irq_on(void) {}
static inline uint32_t fm1_ticks(void) { return 0; }
static volatile uint32_t fm1_ms;
static inline uint32_t fm106_now_ms(void) { return fm1_ms; }

void *memset(void *d, int c, size_t n) { unsigned char *p = d; while (n--) *p++ = (unsigned char)c; return d; }
void *memcpy(void *d, const void *s, size_t n) { unsigned char *p = d; const unsigned char *q = s; while (n--) *p++ = *q++; return d; }
void *memmove(void *d, const void *s, size_t n) { unsigned char *p = d; const unsigned char *q = s; if (p < q) while (n--) *p++ = *q++; else { p += n; q += n; while (n--) *--p = *--q; } return d; }
int strcmp(const char *a, const char *b) { while (*a && *a == *b) { a++; b++; } return (unsigned char)*a - (unsigned char)*b; }

#include "fm106_engine.h"

#define EXPORT(name) __attribute__((export_name(name)))

static int32_t buf[2 * 256];
static float out_l[256], out_r[256];

EXPORT("juno_init") void juno_init(void) {
    fm106_engine_init(&g_synth);
    fm106_load_preset(&g_synth, 0);
}
EXPORT("juno_preset") void juno_preset(int i) {
    fm106_load_preset(&g_synth, (uint32_t)i);
    g_synth.reverb.on = 0;                 /* (the song's channel has the room) */
}
EXPORT("juno_param") void juno_param(int idx, int v) { fm106_param_set(&g_synth, (uint8_t)idx, (uint8_t)v); }
EXPORT("juno_on") void juno_on(int note, int vel) { fm106_key_on(&g_synth, (uint32_t)note, (uint32_t)vel); }
EXPORT("juno_off") void juno_off(int note) { fm106_key_off(&g_synth, (uint32_t)note); }
EXPORT("juno_active") int juno_active(void) {
    for (uint32_t v = 0; v < FM106_NUM_VOICES; v++)
        if (g_synth.voice[v].gate || g_synth.voice[v].adsr.stage != FM106_ENV_IDLE) return 1;
    return 0;
}
EXPORT("juno_out_l") float *juno_out_l(void) { return out_l; }
EXPORT("juno_out_r") float *juno_out_r(void) { return out_r; }

EXPORT("juno_render") void juno_render(int n) {
    if (n < 1) return;
    if (n > 256) n = 256;
    fm106_audio_render(buf, (uint32_t)n);
    for (int i = 0; i < n; i++) {
        out_l[i] = (float)buf[2 * i] * (1.0f / 32768.0f);
        out_r[i] = (float)buf[2 * i + 1] * (1.0f / 32768.0f);
    }
}
