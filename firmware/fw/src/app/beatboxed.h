/* SPDX-License-Identifier: GPL-3.0-only */
/* BeatBoxed's controller firmware: its name, version and the MIDI it speaks (see PROTOCOL.md). */
#pragma once
#include <stdint.h>
#include "plat.h"

#ifndef PEN_VERSION                      /* a release build passes its own (tools/build.py --release) */
#define PEN_VERSION "DEV"
#endif
#define FW_NAME "BEATBOXED"              /* the name on the screen */

/* The MIDI, all on channel 1 (PROTOCOL.md):
 *   FM-1 -> computer   key k (0 = F3 .. 26 = G5)   note BB_NOTE0 + k, on (velocity 100) and off
 *                      a knob turned               CC BB_ENC_CC[role], relative: 64 + n clockwise, 64 - n back
 *                      MASTER                      CC 7, 0..127
 *                      a button                    CC BB_BTN_CC0 + B_* (FX .. REC, OCT-, OCT+), 127 down, 0 up
 *   computer -> FM-1   a key's light               note on BB_NOTE0 + k: velocity 1..63 dim, 64..127 lit; 0 / off: dark
 *                      a button's light            CC BB_BTN_CC0 + B_*: 64..127 lit, else dark
 *                      the screen                  CC 102 fullness 0..127, 103 / 104 combo (high, low 7 bits),
 *                                                  105 a judgement (1 perfect, 2 good, 3 ok, 4 miss),
 *                                                  106 the game's state (0 menu, 1 playing, 2 results)
 *                      all lights off              CC 123 (ALL NOTES OFF) */
#define BB_CH 0u                         /* MIDI channel 1 */
#define BB_NOTE0 53u                     /* F3: the keys are chromatic, F3 .. G5 */
#define BB_BTN_CC0 20u
#define BB_CC_MASTER 7u
#define BB_CC_FULL 102u
#define BB_CC_COMBO_HI 103u
#define BB_CC_COMBO_LO 104u
#define BB_CC_JUDGE 105u
#define BB_CC_STATE 106u
/* the knobs as Penumbra's CONTROLLER mode numbered them: K1-K4 74-77, SELECT 78, ALGORITHM 79, PRESETS 80 */
static const uint8_t BB_ENC_CC[NE] = {78, 79, 80, 74, 75, 76, 77};   /* by EN_* (SELECT, ALGO, PRESET, K1..K4) */
