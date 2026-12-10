// SPDX-License-Identifier: GPL-3.0-only
// BeatBoxed's hall (and plate): a send, wet only, stereo. Faust's Zita-Rev1 (Fons Adriaensen's design, in Julius
// Smith's reverbs.lib), all in 32-bit float. DECAY keeps FM-106's range, 0.9 s .. 14 s over 0..127, so the engine's
// size -> decay mapping (js/audio.js setMix) carries over.
declare name "bbhall";
import("stdfaust.lib");

decay = hslider("decay[idx:0]", 70, 0, 127, 1);
// (SHIMMER, idx 1, is accepted and does nothing: no song or the engine sets it)
t60 = 0.9 * pow(14.0 / 0.9, decay / 127.0);

// 20 ms pre-delay; lows (below 200 Hz) ring a little longer, highs past 5.5 kHz die at half the time
process = re.zita_rev1_stereo(20, 200, 5500, t60 * 1.15, t60, 192000);
