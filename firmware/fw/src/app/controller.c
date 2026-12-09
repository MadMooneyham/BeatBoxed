/* SPDX-License-Identifier: GPL-3.0-only */
/* BeatBoxed's controller: the FM-1 as the game's controller over USB MIDI (beatboxed.h, PROTOCOL.md).
 * Every key is a fixed note, every knob a relative turn, every button a CC, whatever page or hold (there are
 * none). The game sends back the keys' and buttons' lights and what the screen shows. The FM-1 makes no sound.
 * Part of the unity build (beatboxed.c), after the platform. */

static uint32_t keys_prev, btn_prev;             /* what was down last time (bits: key k, B_*) */
static uint32_t host_lit, host_dim, host_btn;    /* the lights the game asked for */
static int32_t master_sent = -1;
static struct {
    uint32_t combo, full, judge, state;          /* from the game: CC 102-106 */
    uint32_t life, failmode, score, grade, lamp, moment;   /* CC 107-114 */
    uint32_t judge_ms, last_ms, flash_ms;        /* when the judgement came; the game last spoke; a milestone */
    uint8_t dirty_top, dirty_low, dirty_all, shown;   /* what needs drawing; 0 nothing, 1 idle, 2 play, 3 moment, 4 results */
} scr;

static void bb_send(uint32_t st, uint32_t d1, uint32_t d2)
{
    plat_midi_out((st >> 4) | st << 8 | (d1 & 0x7Fu) << 16 | (d2 & 0x7Fu) << 24);
}

static uint32_t isqrt(uint32_t v)
{
    uint32_t r = 0, b = 1u << 30;
    while (b > v)
        b >>= 2;
    for (; b; b >>= 2) {
        if (v >= r + b) {
            v -= r + b;
            r = (r >> 1) + b;
        } else {
            r >>= 1;
        }
    }
    return r;
}

/* ------------------------------------------------------------------ the hands, out --- */
static void ctl_input(void)
{
    uint32_t keys = plat_keys(), btn = plat_buttons(), ch, i;
    for (ch = keys ^ keys_prev, i = 0; ch; ch >>= 1, i++)
        if (ch & 1u)
            bb_send(((keys >> i) & 1u ? 0x90u : 0x80u) | BB_CH, BB_NOTE0 + i, (keys >> i) & 1u ? 100u : 0u);
    keys_prev = keys;
    for (ch = btn ^ btn_prev, i = 0; ch; ch >>= 1, i++)
        if (ch & 1u)
            bb_send(0xB0u | BB_CH, BB_BTN_CC0 + i, (btn >> i) & 1u ? 127u : 0u);
    btn_prev = btn;
    for (i = 0; i < NE; i++) {                   /* a turn: how far and which way, as Penumbra's CC RELATIVE */
        int32_t e = plat_enc((int)i);
        if (e) {
            int32_t n = clamp(e < 0 ? -e : e, 1, 63);
            bb_send(0xB0u | BB_CH, BB_ENC_CC[i], (uint32_t)(e > 0 ? 64 + n : 64 - n));
        }
    }
    {                                            /* MASTER: the game's volume (its pot, 0..127, settled) */
        int32_t v = (int32_t)(isqrt(plat_master() << 8) >> 3);   /* (master_q12 is the pot squared: undo it) */
        v = clamp(v, 0, 127);
        if (master_sent < 0 || v - master_sent > 1 || master_sent - v > 1 || ((v == 0 || v == 127) && v != master_sent)) {
            master_sent = v;
            bb_send(0xB0u | BB_CH, BB_CC_MASTER, (uint32_t)v);
        }
    }
}

/* ------------------------------------------------------------------ the game, in --- */
static void ctl_midi(void)
{
    uint32_t pkt;
    int guard = 64;
    while (guard-- && plat_midi_in(&pkt)) {
        uint32_t st = (pkt >> 8) & 0xFFu, d1 = (pkt >> 16) & 0x7Fu, d2 = (pkt >> 24) & 0x7Fu, ty = st & 0xF0u;
        if ((st & 0x0Fu) != BB_CH || st < 0x80u)
            continue;
        scr.last_ms = fm1_ms;
        if ((ty == 0x90u || ty == 0x80u) && d1 >= BB_NOTE0 && d1 < BB_NOTE0 + NKEYS) {
            uint32_t bit = 1u << (d1 - BB_NOTE0), v = ty == 0x90u ? d2 : 0u;
            host_lit = v >= 64u ? host_lit | bit : host_lit & ~bit;
            host_dim = v && v < 64u ? host_dim | bit : host_dim & ~bit;
        } else if (ty == 0xB0u) {
            if (d1 >= BB_BTN_CC0 && d1 < BB_BTN_CC0 + NB) {
                uint32_t bit = 1u << (d1 - BB_BTN_CC0);
                host_btn = d2 >= 64u ? host_btn | bit : host_btn & ~bit;
            } else if (d1 == 123u) {
                host_lit = host_dim = host_btn = 0;
            } else if (d1 == BB_CC_FULL) {
                if (scr.full != d2) scr.full = d2, scr.dirty_top = 1;
            } else if (d1 == BB_CC_COMBO_HI) {
                scr.combo = (scr.combo & 127u) | d2 << 7;
            } else if (d1 == BB_CC_COMBO_LO) {
                scr.combo = (scr.combo & ~127u) | d2;   /* (the low half comes second: draw then) */
                scr.dirty_top = 1;
            } else if (d1 == BB_CC_JUDGE) {
                scr.judge = d2, scr.judge_ms = fm1_ms, scr.dirty_low = 1;
            } else if (d1 == BB_CC_STATE) {
                if (scr.state != d2) {
                    scr.state = d2, scr.dirty_top = scr.dirty_low = scr.dirty_all = 1;
                    if (d2 != 1u) scr.moment = 0;    /* (a new song, or the results: the moment is over) */
                    if (d2 == 1u) scr.score = 0, scr.flash_ms = 0;
                }
            } else if (d1 == BB_CC_LIFE) {
                if (scr.life != d2) scr.life = d2, scr.dirty_low = 1;
            } else if (d1 == BB_CC_FAILMODE) {
                scr.failmode = d2, scr.dirty_low = 1;
            } else if (d1 == BB_CC_SCORE_HI) {
                scr.score = (scr.score & 0x3FFFu) | d2 << 14;
            } else if (d1 == BB_CC_SCORE_MID) {
                scr.score = (scr.score & ~(0x7Fu << 7)) | d2 << 7;
            } else if (d1 == BB_CC_SCORE_LO) {
                scr.score = (scr.score & ~0x7Fu) | d2;   /* (the low part comes last: draw then) */
                scr.dirty_low = 1;
            } else if (d1 == BB_CC_GRADE) {
                scr.grade = d2;
            } else if (d1 == BB_CC_LAMP) {
                scr.lamp = d2;
            } else if (d1 == BB_CC_MOMENT) {
                if (d2 == 6u) scr.flash_ms = fm1_ms ? fm1_ms : 1u, scr.dirty_top = 1;   /* a milestone: the ring flashes */
                else if (d2) scr.moment = d2, scr.dirty_all = 1;
            } else if (d1 == BB_CC_HELLO) {
                bb_send(0xB0u | BB_CH, BB_CC_HELLO, BB_PROTO);   /* the game asks what we speak */
            }
        }
    }
}

static void ctl_leds(void)
{
    plat_glow(1);                                /* the unlit buttons glow dimly, readable in the dark */
    plat_keys_dim(host_dim & ~(host_lit | keys_prev));
    plat_leds(host_btn | btn_prev, host_lit | keys_prev);   /* (what is held lights at once, before the game answers) */
}

/* ------------------------------------------------------------------ the screen --- */
/* Optional colour: nothing here is needed to play (the game is on the computer's screen). Idle: the name and
 * how to connect. Playing: the combo in a ring that fills with the music, the last judgement, the score, and the
 * life gauge when failing is on. The song's end: FAILED, CLEAR or the full-combo lamp. Then the results. */
static float fast_atan2(float y, float x)        /* (|error| < 0.01 rad: plenty for a ring) */
{
    float ax = fm_fabsf(x), ay = fm_fabsf(y), a, s, r;
    if (ax < 1e-6f && ay < 1e-6f)
        return 0.0f;
    a = ax > ay ? ay / ax : ax / ay;
    s = a * a;
    r = ((-0.0464964749f * s + 0.15931422f) * s - 0.327622764f) * s * a + a;
    if (ay > ax)
        r = 1.57079637f - r;
    if (x < 0.0f)
        r = 3.14159274f - r;
    return y < 0.0f ? -r : r;
}

static uint16_t ring_col(float t)                /* the game's zone colours round the ring: cyan, lime, gold, pink */
{
    static const uint8_t C[5][3] = {{46, 230, 255}, {107, 255, 94}, {255, 210, 63}, {255, 79, 176}, {255, 79, 176}};
    int32_t i = (int32_t)(t * 3.0f);
    float f = t * 3.0f - (float)i;
    i = clamp(i, 0, 3);
    return RGB((uint32_t)(C[i][0] + (C[i + 1][0] - C[i][0]) * f), (uint32_t)(C[i][1] + (C[i + 1][1] - C[i][1]) * f),
               (uint32_t)(C[i][2] + (C[i + 1][2] - C[i][2]) * f));
}

static void u32s(char *b, uint32_t v)
{
    char t[12];
    int n = 0;
    do t[n++] = (char)('0' + v % 10u); while ((v /= 10u) && n < 11);
    while (n)
        *b++ = t[--n];
    *b = 0;
}

static void u32s_pad(char *b, uint32_t v, int digits)   /* the score as the game shows it: 0012345 */
{
    char t[12];
    int n = 0, i;
    u32s(t, v);
    while (t[n]) n++;
    for (i = n; i < digits; i++) *b++ = '0';
    for (i = 0; i <= n; i++) *b++ = t[i];
}

/* text centred at y, with a dark edge so it reads over the rays */
static void text_mid(int32_t y, const felucca_font_t *f, const char *s, uint16_t c, int edge)
{
    int32_t x = (240 - text_w(f, s)) / 2;
    if (edge) {
        cv_text(x - 2, y, f, s, C_BLACK); cv_text(x + 2, y, f, s, C_BLACK);
        cv_text(x, y - 2, f, s, C_BLACK); cv_text(x, y + 2, f, s, C_BLACK);
    }
    cv_text(x, y, f, s, c);
}

/* each letter in the next colour round the ring (MARVELOUS, the full-combo lamps) */
static void text_rainbow(int32_t y, const felucca_font_t *f, const char *s, uint32_t phase)
{
    int32_t x = (240 - text_w(f, s)) / 2, i;
    char one[2] = {0, 0};
    for (i = 0; s[i]; i++) {
        one[0] = s[i];
        x = cv_text(x, y, f, one, ring_col((float)((i * 37u + phase) % 100u) / 100.0f));
    }
}

static void draw_idle(void)
{
    const int usb_on = usb.config && !usb.suspended;
    lcd_fill(0, 0, 240, 240, C_BG);
    cv_begin(240, 144, C_BG);
    {                                            /* a ring of the four colours, the name inside */
        int32_t x, y;
        for (y = 0; y < 144; y++)
            for (x = 50; x < 190; x++) {
                int32_t dx = x - 120, dy = y - 72, d2 = dx * dx + dy * dy;
                if (d2 <= 62 * 62 && d2 >= 54 * 54) {
                    float t = (fast_atan2((float)dx, (float)-dy) + 3.14159274f) / 6.28318548f;
                    cv_pset(x, y, ring_col(t));
                }
            }
    }
    cv_text((240 - text_w(&FONT_M, FW_NAME)) / 2, 58, &FONT_M, FW_NAME, C_HI);
    cv_blit(0, 10);
    cv_begin(240, 80, C_BG);
    cv_text((240 - text_w(&FONT_S, "CONTROLLER " PEN_VERSION)) / 2, 0, &FONT_S, "CONTROLLER " PEN_VERSION, C_GRAY);
    {
        const char *a = usb_on ? "CONNECTED" : "PLUG INTO A COMPUTER", *b = usb_on ? "OPEN BEATBOXED IN CHROME" : "WITH THE USB CABLE";
        cv_text((240 - text_w(&FONT_S, a)) / 2, 26, &FONT_S, a, usb_on ? RGB(107, 255, 94) : C_AMB);
        cv_text((240 - text_w(&FONT_XS, b)) / 2, 50, &FONT_XS, b, C_GRAY);
    }
    cv_blit(0, 156);
    lcd_sync();
}

#define FLASH_MS 320u                            /* a combo milestone: the ring goes white this long */
#define GOLD RGB(255, 226, 122)

static void draw_play_top(void)
{
    char b[12];
    int32_t x, y;
    const float f = (float)scr.full / 127.0f;
    const int flash = scr.flash_ms && fm1_ms - scr.flash_ms < FLASH_MS;
    cv_begin(240, 144, C_BG);
    for (y = 0; y < 144; y++)                    /* fullness: the ring fills clockwise from the top */
        for (x = 48; x < 192; x++) {
            int32_t dx = x - 120, dy = y - 72, d2 = dx * dx + dy * dy;
            if (d2 <= (flash ? 71 * 71 : 68 * 68) && d2 >= (flash ? 55 * 55 : 58 * 58)) {
                float t = (fast_atan2((float)dx, (float)-dy) + 3.14159274f) / 6.28318548f;
                t = t < 0.5f ? t + 0.5f : t - 0.5f;   /* (0 at the top) */
                cv_pset(x, y, flash ? C_WHITE : t <= f ? ring_col(t) : C_LINE);
            }
        }
    u32s(b, scr.combo);                          /* the combo: gold from 50, a letter-by-letter rainbow from 100 */
    if (scr.combo >= 100u) text_rainbow(54, &FONT_M, b, fm1_ms / 40u);
    else cv_text((240 - text_w(&FONT_M, b)) / 2, 54, &FONT_M, b, flash || scr.combo >= 50u ? GOLD : C_HI);
    cv_text((240 - text_w(&FONT_XS, "COMBO")) / 2, 84, &FONT_XS, "COMBO", C_GRAY);
    cv_blit(0, 4);
}

static void draw_play_low(int show_judge)
{
    static const char *const J[] = {"", "PERFECT", "GREAT", "GOOD", "MISS", "MARVELOUS", "OK!", "NG"};
    static const uint16_t JC[] = {C_BG, RGB(255, 243, 160), RGB(127, 240, 255), RGB(199, 166, 255), RGB(255, 93, 122),
                                  C_WHITE, RGB(255, 210, 122), RGB(138, 130, 153)};
    char b[16];
    cv_begin(240, 88, C_BG);
    if (show_judge && scr.judge == 5u)
        text_rainbow(0, &FONT_M, J[5], fm1_ms / 30u);
    else if (show_judge && scr.judge >= 1u && scr.judge <= 7u)
        cv_text((240 - text_w(&FONT_M, J[scr.judge])) / 2, 0, &FONT_M, J[scr.judge], JC[scr.judge]);
    u32s_pad(b, scr.score, 7);
    cv_text((240 - text_w(&FONT_B, b)) / 2, 32, &FONT_B, b, C_HI);
    if (scr.failmode == 1u) {                    /* the life gauge: green, gold, then red and blinking */
        const int32_t w = 150, x0 = 45, y0 = 62, fill = (int32_t)(scr.life * (uint32_t)w / 127u);
        const int low = scr.life < 38u, blink = low && (fm1_ms / 160u) & 1u;
        const uint16_t c = scr.life > 76u ? RGB(107, 255, 94) : !low ? RGB(255, 210, 63) : RGB(255, 61, 94);
        cv_rect(x0 - 2, y0 - 2, w + 4, 14, low ? RGB(90, 14, 28) : C_LINE);
        cv_rect(x0, y0, w, 10, C_BG);
        if (!blink) cv_rect(x0, y0, fill < 2 ? 2 : fill, 10, c);
        cv_text((240 - text_w(&FONT_XS, low ? "DANGER" : "LIFE")) / 2, 74, &FONT_XS, low ? "DANGER" : "LIFE", low ? RGB(255, 93, 122) : C_GRAY);
    } else if (scr.failmode == 2u) {
        cv_text((240 - text_w(&FONT_S, "SUDDEN DEATH")) / 2, 60, &FONT_S, "SUDDEN DEATH", RGB(255, 93, 122));
    } else {
        u32s(b, scr.full * 100u / 127u);
        {
            char *p = b;
            while (*p) p++;
            p[0] = '%', p[1] = ' ', p[2] = 'F', p[3] = 'U', p[4] = 'L', p[5] = 'L', p[6] = 0;
        }
        cv_text((240 - text_w(&FONT_S, b)) / 2, 60, &FONT_S, b, C_GRAY);
    }
    cv_blit(0, 150);
}

/* rays spinning out from the centre in the ring's colours (the full-combo moment), on band y0..y0+h */
static void cv_rays(int32_t y0, int32_t h, uint32_t turn)
{
    int32_t x, y;
    for (y = 0; y < h; y++)
        for (x = 0; x < 240; x++) {
            int32_t dx = x - 120, dy = y + y0 - 110;
            float t = (fast_atan2((float)dx, (float)-dy) + 3.14159274f) / 6.28318548f;
            uint32_t ray = (uint32_t)(t * 20.0f + (float)turn / 100.0f) % 20u;
            if (ray & 1u)
                cv_pset(x, y, mix565(C_BG, ring_col(t), 150));
        }
}

/* The moment the song ends: FAILED, CLEAR, or a full combo (FC, PFC, MFC) in rays. Held until the results. */
static void draw_moment(void)
{
    static const char *const LAMP[] = {"", "", "CLEAR", "FC", "PFC", "MFC"};
    static const char *const SUB[] = {"", "", "", "FULL COMBO", "PERFECT FULL COMBO", "MARVELOUS FULL COMBO"};
    const uint32_t m = scr.moment;
    const uint16_t bg = m == 1u ? RGB(40, 4, 12) : C_BG;
    cv_begin(240, 144, bg);                      /* the top: the big word */
    if (m >= 3u) cv_rays(0, 144, fm1_ms / 30u);
    if (m == 1u) {
        text_mid(52, &FONT_L, "FAILED", RGB(255, 61, 94), 1);
    } else if (m >= 4u) {
        int32_t x = (240 - text_w(&FONT_L, LAMP[m])) / 2;
        cv_text(x - 2, 52, &FONT_L, LAMP[m], C_BLACK); cv_text(x + 2, 52, &FONT_L, LAMP[m], C_BLACK);
        text_rainbow(52, &FONT_L, LAMP[m], fm1_ms / 30u);
    } else {
        text_mid(52, &FONT_L, LAMP[m], m == 3u ? RGB(127, 240, 255) : C_HI, m >= 3u);
    }
    cv_blit(0, 0);
    cv_begin(240, 96, bg);                       /* the bottom: what it was */
    if (m >= 3u) cv_rays(144, 96, fm1_ms / 30u);
    if (m == 1u)
        text_mid(14, &FONT_S, scr.failmode == 2u ? "ONE MISS ENDS IT" : "THE LIFE GAUGE RAN OUT", RGB(255, 200, 210), 0);
    else if (m >= 3u)
        text_mid(10, &FONT_B, SUB[m], C_WHITE, 1);
    cv_blit(0, 144);
}

/* The results: the grade, the lamp, the score, and what the buttons do. */
static void draw_results(void)
{
    static const char *const G[] = {"AAA", "AA", "A", "B", "C", "D", "E"};
    static const uint16_t GC[] = {C_WHITE, RGB(255, 243, 160), RGB(255, 210, 63), RGB(127, 240, 255),
                                  RGB(107, 255, 94), RGB(199, 166, 255), RGB(255, 93, 122)};
    static const char *const LAMP[] = {"CLEAR", "FULL COMBO", "PERFECT FULL COMBO", "MARVELOUS FULL COMBO", "FAILED"};
    char b[12];
    const uint32_t g = scr.grade <= 6u ? scr.grade : 6u, l = scr.lamp <= 4u ? scr.lamp : 0u;
    cv_begin(240, 144, C_BG);
    cv_text((240 - text_w(&FONT_XS, "RESULTS")) / 2, 4, &FONT_XS, "RESULTS", C_GRAY);
    if (g == 0u) text_rainbow(28, &FONT_L, G[0], 0);
    else text_mid(28, &FONT_L, G[g], GC[g], 0);
    if (l == 2u || l == 3u) text_rainbow(112, &FONT_B, LAMP[l], 0);
    else text_mid(112, &FONT_B, LAMP[l], l == 4u ? RGB(255, 93, 122) : l == 1u ? RGB(127, 240, 255) : C_GRAY, 0);
    cv_blit(0, 0);
    cv_begin(240, 96, C_BG);
    u32s(b, scr.score);
    {                                            /* 1,000,000: with commas, as on the page */
        char c[16];
        int n = 0, i, k = 0;
        while (b[n]) n++;
        for (i = 0; i < n; i++) {
            c[k++] = b[i];
            if ((n - 1 - i) % 3 == 0 && i != n - 1) c[k++] = ',';
        }
        c[k] = 0;
        text_mid(6, &FONT_M, c, C_HI, 0);
    }
    text_mid(52, &FONT_XS, "PLAY  AGAIN       HOME  SONGS", C_GRAY, 0);
    cv_blit(0, 144);
}

static void ctl_screen(void)
{
    static uint32_t last_draw, judge_up, flash_up, low_blink;
    static int usb_was = -1;
    const int usb_on = usb.config && !usb.suspended;
    const int playing = scr.state == 1u && fm1_ms - scr.last_ms < 4000u;
    const int results = scr.state == 2u && usb_on;
    if (fm1_ms - last_draw < 33u)                /* ~30 frames a second at most */
        return;
    if (results) {                               /* (stays up after the game goes quiet: unplugging ends it) */
        if (scr.shown != 4 || scr.dirty_all) {
            draw_results();
            scr.shown = 4;
            scr.dirty_all = 0;
        }
        last_draw = fm1_ms;
        return;
    }
    if (!playing) {
        if (scr.shown != 1 || usb_on != usb_was) {
            draw_idle();
            scr.shown = 1;
            usb_was = usb_on;
        }
        last_draw = fm1_ms;
        return;
    }
    if (scr.moment) {                            /* the end of the song: the rays turn, ~15 frames a second */
        if (scr.shown != 3 || scr.dirty_all || (scr.moment >= 3u && fm1_ms - last_draw >= 66u)) {
            draw_moment();
            scr.shown = 3;
            scr.dirty_all = 0;
            last_draw = fm1_ms;
        }
        return;
    }
    if (scr.shown != 2) {
        lcd_fill(0, 0, 240, 240, C_BG);
        scr.shown = 2;
        scr.dirty_top = scr.dirty_low = 1;
    }
    scr.dirty_all = 0;
    if (scr.flash_ms && fm1_ms - scr.flash_ms < FLASH_MS) flash_up = 1;
    else if (flash_up) flash_up = 0, scr.dirty_top = 1;   /* (the flash is over: back to the ring) */
    if (scr.combo >= 100u && fm1_ms - last_draw >= 100u) scr.dirty_top = 1;   /* (the rainbow moves) */
    if (scr.failmode == 1u && scr.life < 38u && fm1_ms / 160u != low_blink) low_blink = fm1_ms / 160u, scr.dirty_low = 1;
    if (scr.dirty_top) {
        scr.dirty_top = 0;
        draw_play_top();
        last_draw = fm1_ms;
        return;                                  /* (one band a frame) */
    }
    if (scr.dirty_low) {
        const int show = fm1_ms - scr.judge_ms <= 600u;
        scr.dirty_low = 0;
        judge_up = show;
        draw_play_low(show);
        last_draw = fm1_ms;
    } else if (judge_up && fm1_ms - scr.judge_ms > 600u) {
        judge_up = 0;                            /* the judgement goes after a moment */
        draw_play_low(0);
        last_draw = fm1_ms;
    }
}

/* ------------------------------------------------------------------ the main loop's part --- */
static void ctl_init(void)
{
    keys_prev = plat_keys();
    btn_prev = plat_buttons();
    scr.shown = 0;
}

static void ctl_poll(void)                       /* main loop, as often as it comes round */
{
    ctl_input();
    ctl_midi();
    ctl_leds();
    ctl_screen();
}
