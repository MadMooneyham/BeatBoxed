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
    uint32_t judge_ms, last_ms;                  /* when the judgement came; when the game last spoke */
    uint8_t dirty_top, dirty_low, shown;         /* what needs drawing; 0 nothing yet, 1 idle, 2 playing */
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
                if (scr.state != d2) scr.state = d2, scr.dirty_top = scr.dirty_low = 1;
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
 * how to connect. Playing: the combo in a ring that fills with the music, and the last judgement. */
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

static void draw_play_top(void)
{
    char b[12];
    int32_t x, y;
    const float f = (float)scr.full / 127.0f;
    cv_begin(240, 144, C_BG);
    for (y = 0; y < 144; y++)                    /* fullness: the ring fills clockwise from the top */
        for (x = 48; x < 192; x++) {
            int32_t dx = x - 120, dy = y - 72, d2 = dx * dx + dy * dy;
            if (d2 <= 68 * 68 && d2 >= 58 * 58) {
                float t = (fast_atan2((float)dx, (float)-dy) + 3.14159274f) / 6.28318548f;
                t = t < 0.5f ? t + 0.5f : t - 0.5f;   /* (0 at the top) */
                cv_pset(x, y, t <= f ? ring_col(t) : C_LINE);
            }
        }
    u32s(b, scr.combo);
    cv_text((240 - text_w(&FONT_M, b)) / 2, 54, &FONT_M, b, C_HI);
    cv_text((240 - text_w(&FONT_XS, "COMBO")) / 2, 84, &FONT_XS, "COMBO", C_GRAY);
    cv_blit(0, 4);
}

static void draw_play_low(int show_judge)
{
    static const char *const J[] = {"", "PERFECT", "GOOD", "OK", "MISS"};
    static const uint16_t JC[] = {C_BG, RGB(255, 243, 160), RGB(127, 240, 255), RGB(199, 166, 255), RGB(255, 93, 122)};
    char b[16];
    cv_begin(240, 88, C_BG);
    if (show_judge && scr.judge >= 1u && scr.judge <= 4u)
        cv_text((240 - text_w(&FONT_M, J[scr.judge])) / 2, 8, &FONT_M, J[scr.judge], JC[scr.judge]);
    u32s(b, scr.full * 100u / 127u);
    {
        char *p = b;
        while (*p) p++;
        p[0] = '%', p[1] = ' ', p[2] = 'F', p[3] = 'U', p[4] = 'L', p[5] = 'L', p[6] = 0;
    }
    cv_text((240 - text_w(&FONT_S, b)) / 2, 56, &FONT_S, b, C_GRAY);
    cv_blit(0, 150);
}

static void ctl_screen(void)
{
    static uint32_t last_draw, judge_up;
    static int usb_was = -1;
    const int usb_on = usb.config && !usb.suspended;
    const int playing = scr.state == 1u && fm1_ms - scr.last_ms < 4000u;
    if (fm1_ms - last_draw < 33u)                /* ~30 frames a second at most */
        return;
    if (!playing) {
        if (scr.shown != 1 || usb_on != usb_was) {
            draw_idle();
            scr.shown = 1;
            usb_was = usb_on;
        }
        last_draw = fm1_ms;
        return;
    }
    if (scr.shown != 2) {
        lcd_fill(0, 0, 240, 240, C_BG);
        scr.shown = 2;
        scr.dirty_top = scr.dirty_low = 1;
    }
    if (scr.dirty_top) {
        scr.dirty_top = 0;
        draw_play_top();
        last_draw = fm1_ms;
        return;                                  /* (one band a frame) */
    }
    if (scr.dirty_low) {
        scr.dirty_low = 0;
        judge_up = 1;
        draw_play_low(1);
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
