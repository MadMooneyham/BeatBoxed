/* SPDX-License-Identifier: GPL-3.0-only */
/* BeatBoxed's controller firmware for the M-VAVE FM-1: one compilation unit for the platform and the app, as
 * Penumbra has it (Felucca's layout: the HAL is header-only, so everything that touches it is here). The
 * platform (HAL, USB, storage, the update entry, the screen) is Penumbra's, unchanged but for the USB name. The
 * app is a MIDI controller for the BeatBoxed game: no sound, no audio engine (see app/controller.c). */
#include <stdint.h>
#include "fm1_time.h"
#include "fm1_sys.h"
#include "fm1_irq.h"
#include "fm1_guard.h"
#include "fm1_input.h"
#include "fm1_timer.h"
#include "fm1_audio.h"
#include "fm1_adc.h"
#include "fm1_lcd_hw.h"
#include "fm1_cpu1.h"
#include "fm1_flash.h"
#include "fm1_xip.h"
#include "fm1_perf.h"

#include "libc.c"
#include "lcd.c"
#include "gfx.c"

static volatile uint32_t fm1_ms;  /* milliseconds since boot (TIMER4-based, TIMER5 ISR) */
#define RING_PUBLISH() __asm__ volatile("" ::: "memory")
static inline int32_t clamp(int32_t v, int32_t lo, int32_t hi) { return v < lo ? lo : v > hi ? hi : v; }

#include "app/plat.h"

#define FELUCCA_OTA 1             /* M-UPGRADE update entry: keeps the web installer working */
#ifndef PEN_CDC
#define PEN_CDC 0                 /* USB serial console off: one plain MIDI interface */
#endif
#define FELUCCA_CDC PEN_CDC
#define FELUCCA_UAC 0             /* no USB audio: the controller makes no sound */
#ifndef FELUCCA_ID
#define FELUCCA_ID "FM-1_760"     /* package identity (tools/build.py) */
#endif
#include "usb.c"

static uint8_t flash_ok;          /* JEDEC id matched at boot */
static void audio_silence(void) {}   /* (no audio here; storage and the updater call it before an erase) */
static int st_read(uint32_t off, void *dst, uint32_t n)   /* 256-byte IRQ-off windows */
{
    uint8_t *d = dst;
    while (n) {
        uint32_t k = n > 256u ? 256u : n, f = irq_save();
        int rc = FL_FAR(fl_read_ram)(off, d, k);
        irq_restore(f);
        if (rc)
            return rc;
        off += k;
        d += k;
        n -= k;
    }
    return 0;
}
static int st_erase(uint32_t off)
{
    uint32_t took;
    if (!FL_STORE_OK(off, 0x1000u))
        return -8;
    return fl_erase4k(off, &took);
}
static int st_prog(uint32_t off, const void *src, uint32_t n)
{
    if (!FL_STORE_OK(off, n))
        return -8;
    return fl_write(off, src, n);
}
#include "storage.c"              /* (only the panel's calibration is read: OBJ_PANEL, shared with Felucca's kin) */

struct bootguard_s { uint32_t magic, failed, pending; };
extern struct bootguard_s bootguard;
#include "ota.c"
static uint32_t ota_now_ms(void) { return fm1_ms; }
static void ota_idle(void) { fm1_wdt_feed(); }
static int ota_in_area(uint32_t off, uint32_t n) { return FL_IN(off, n, OTA_AREA, OTA_AREA + OTA_AREA_LEN); }
static int ota_erase(uint32_t off)
{
    uint32_t took;
    if (!ota_in_area(off, 0x1000u) || (off & 0xFFFu))
        return -8;
    return fl_erase4k(off, &took);
}
static int ota_prog(uint32_t off, const void *p, uint32_t n)
{
    if (!ota_in_area(off, n))
        return -8;
    return fl_write(off, p, n);
}
static int ota_fread(uint32_t off, void *p, uint32_t n) { return st_read(off, p, n); }
#include "install_screen.c"                       /* (the update loader draws the same screen, writing the package) */
static void ota_show(uint32_t step, int32_t code) /* an install's first part: read the package, stage its installer */
{
    static const char *const STEP[] = {"", "READING THE PACKAGE", "CHECKING IT", "COPYING ITS INSTALLER",
                                       "WAITING FOR THE COMPUTER", "STARTING ITS INSTALLER"};
    if (step == 1u || is_shown < 0) {
        is_open("PREPARING THE INSTALL");
        is_note("NOTHING CHANGES UNTIL IT IS ALL HERE");
    }
    if (step < 9u) {
        is_step(STEP[step < 6u ? step : 0]);
        is_bar(step, 5);
        return;
    }
    is_step(code == 1 ? "DRY RUN OK" : "NOT INSTALLED");
    is_note("NOTHING CHANGED: BEATBOXED CARRIES ON");
    fm1_delay_ms(1500);
    is_shown = -1;
}
static void ota_commit(const uint8_t *parm)
{
    bootguard.pending = 0;                              /* intentional reset */
    bootguard.failed = 0;                               /* a new install starts with a clean slate */
    usb_detach();
    fm1_delay_ms(30);
    fm1_enter_update(parm);
}

#include "app/beatboxed.h"
#include "app/panel.c"
#include "app/plat_fm1.c"
#include "app/controller.c"
#include "app/main_fm1.c"
