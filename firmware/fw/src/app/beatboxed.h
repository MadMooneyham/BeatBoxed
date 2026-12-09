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
 *                                                  105 a judgement (1 perfect, 2 great, 3 good, 4 miss,
 *                                                      5 marvelous, 6 a hold kept, 7 a hold dropped),
 *                                                  106 the game's state (0 menu, 1 playing, 2 results),
 *                                                  107 life 0..127, 108 failing (0 off, 1 life, 2 sudden death),
 *                                                  109 / 110 / 111 the score (7 bits each, high first),
 *                                                  112 the grade (0 AAA .. 6 E), 113 the lamp (0 clear, 1 FC,
 *                                                      2 PFC, 3 MFC, 4 failed), 114 a moment (1 failed,
 *                                                      2 clear, 3 FC, 4 PFC, 5 MFC, 6 a combo milestone)
 *                      all lights off              CC 123 (ALL NOTES OFF)
 *   both ways          hello                       CC 118: the game asks, the FM-1 answers with BB_PROTO
 *                                                  (the 1.0 controller doesn't answer: protocol 1) */
#define BB_CH 0u                         /* MIDI channel 1 */
#define BB_NOTE0 53u                     /* F3: the keys are chromatic, F3 .. G5 */
#define BB_BTN_CC0 20u
#define BB_CC_MASTER 7u
#define BB_CC_FULL 102u
#define BB_CC_COMBO_HI 103u
#define BB_CC_COMBO_LO 104u
#define BB_CC_JUDGE 105u
#define BB_CC_STATE 106u
#define BB_CC_LIFE 107u
#define BB_CC_FAILMODE 108u
#define BB_CC_SCORE_HI 109u
#define BB_CC_SCORE_MID 110u
#define BB_CC_SCORE_LO 111u
#define BB_CC_GRADE 112u
#define BB_CC_LAMP 113u
#define BB_CC_MOMENT 114u
#define BB_CC_HELLO 118u
#define BB_PROTO 2u                      /* what this controller speaks: 1.0 was 1 (and didn't say) */
/* the knobs as Penumbra's CONTROLLER mode numbered them: K1-K4 74-77, SELECT 78, ALGORITHM 79, PRESETS 80 */
static const uint8_t BB_ENC_CC[NE] = {78, 79, 80, 74, 75, 76, 77};   /* by EN_* (SELECT, ALGO, PRESET, K1..K4) */
