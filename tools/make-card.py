#!/usr/bin/env python3
# The Firmware Hub card (assets/card.png): eighties synthwave art in an old game-box layout, all our own.
#   python3 tools/make-card.py            (needs Pillow; uses the firmware's Barlow fonts, SIL OFL)
# A black box with a fine grid, a series label, a chrome title, a framed window with a sunset, a neon grid
# floor and the note highway, and a badge. Drawn at 4x and scaled down.
import math, os, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, 'firmware', 'assets', 'fonts')
OUT = os.path.join(ROOT, 'assets', 'card.png')
S = 4                        # supersampling
W = H = 480 * S
OUT_SIZE = 480

def font(name, px): return ImageFont.truetype(os.path.join(FONTS, f'BarlowSemiCondensed-{name}.ttf'), px * S)
def lerp(a, b, t): return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(len(a)))

PINK, CYAN, PURPLE = (255, 60, 172), (40, 230, 255), (120, 40, 200)
SUN_TOP, SUN_BOT = (255, 230, 90), (255, 40, 140)

img = Image.new('RGB', (W, H), (8, 6, 14))
d = ImageDraw.Draw(img)

# the box: black with a fine grid (the old boxes' graph-paper look), brighter toward the top left
for x in range(0, W, 12 * S):
    d.line([(x, 0), (x, H)], fill=(26, 22, 40), width=S)
for y in range(0, H, 12 * S):
    d.line([(0, y), (W, y)], fill=(26, 22, 40), width=S)

# the series label, top left, in a coloured block
M = 22 * S
lab = font('Bold', 17)
d.rectangle([M, M, M + 196 * S, M + 30 * S], fill=PINK)
d.text((M + 10 * S, M + 3 * S), 'RHYTHM SERIES', font=lab, fill=(10, 6, 20))
d.rectangle([M + 200 * S, M, M + 214 * S, M + 30 * S], fill=CYAN)
d.rectangle([M + 218 * S, M, M + 226 * S, M + 30 * S], fill=(255, 210, 80))

# the window: the artwork in a frame
wx0, wy0, wx1, wy1 = M, 132 * S, W - M, H - 74 * S
art = Image.new('RGB', (wx1 - wx0, wy1 - wy0))
aw, ah = art.size
ad = ImageDraw.Draw(art)
hz = int(ah * 0.56)                                   # the horizon
for y in range(hz):                                   # the sky: deep purple into magenta at the horizon
    ad.line([(0, y), (aw, y)], fill=lerp((14, 6, 40), (190, 30, 120), (y / hz) ** 1.6))
random.seed(7)
for _ in range(90):                                   # stars
    x, y = random.randrange(aw), random.randrange(int(hz * 0.7))
    r = random.choice((1, 1, 2)) * S // 2 + 1
    ad.ellipse([x - r, y - r, x + r, y + r], fill=(255, 240, 255))
# the sun, striped, sitting on the horizon
cx, cr = aw // 2, int(aw * 0.27)
cy = hz - int(cr * 0.18)
sun = Image.new('L', art.size, 0)
sd = ImageDraw.Draw(sun)
sd.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], fill=255)
for i in range(7):                                    # the cuts grow toward the bottom
    yy = cy + int(cr * (0.05 + i * 0.14))
    sd.rectangle([0, yy, aw, yy + int(S * (2 + i * 1.6))], fill=0)
grad = Image.new('RGB', art.size)
gd = ImageDraw.Draw(grad)
for y in range(cy - cr, cy + cr + 1):
    gd.line([(0, y), (aw, y)], fill=lerp(SUN_TOP, SUN_BOT, (y - (cy - cr)) / (2 * cr)))
glow = sun.filter(ImageFilter.GaussianBlur(18 * S))
art.paste((255, 70, 160), (0, 0), glow.point(lambda v: v * 0.55))
art.paste(grad, (0, 0), sun)
# mountains, dark against the sun, rimmed in cyan
random.seed(3)
pts, x = [(0, hz)], 0
while x < aw:
    x += random.randint(24, 60) * S
    pts.append((x, hz - random.randint(8, 46) * S if abs(x - cx) > cr * 0.55 else hz - random.randint(4, 14) * S))
pts.append((aw, hz))
ad.polygon(pts, fill=(22, 8, 44))
ad.line(pts[1:-1], fill=CYAN, width=S)
# the floor: a neon grid in perspective
ad.rectangle([0, hz, aw, ah], fill=(12, 4, 26))
for i in range(1, 16):                                # horizontal lines, closer together toward the horizon
    t = (i / 15) ** 2.2
    y = hz + int(t * (ah - hz))
    ad.line([(0, y), (aw, y)], fill=lerp((120, 20, 120), PINK, t), width=S + int(t * S))
for k in range(-14, 15):                              # lines running to the vanishing point
    ad.line([(cx, hz), (cx + k * aw // 7, ah)], fill=(170, 30, 150), width=S)
# the note highway, out of the sun to the bottom of the window
hw_top, hw_bot = aw * 0.03, aw * 0.40
D = ah - hz
def half(y): return hw_top + (hw_bot - hw_top) * ((y - hz) / D)
ad.polygon([(cx - hw_top, hz), (cx + hw_top, hz), (cx + hw_bot, ah), (cx - hw_bot, ah)], fill=(30, 10, 50))
for side, col in ((-1, CYAN), (1, PINK)):
    ad.line([(cx + side * hw_top, hz), (cx + side * hw_bot, ah)], fill=col, width=3 * S)
for k in (-1, 0, 1):                                  # the lane lines
    ad.line([(cx + k * hw_top / 2, hz), (cx + k * hw_bot / 2, ah)], fill=(80, 40, 110), width=S)
LANE_COLS = (CYAN, (150, 255, 90), (255, 210, 80), PINK)
def glow_layer(draw_fn, col, blur):
    m = Image.new('L', art.size, 0)
    draw_fn(ImageDraw.Draw(m))
    art.paste(col, (0, 0), m.filter(ImageFilter.GaussianBlur(blur)))
notes = [(0.08, 0), (0.14, 2), (0.21, 1), (0.29, 3)]
for t, lane in notes:                                 # pills on four lanes, larger as they come near
    y = hz + t * D
    h = half(y)
    lx = cx - h + (lane + 0.5) * (2 * h / 4)
    pw, ph = h / 4 * 0.8, (3 + 9 * t) * S
    col = LANE_COLS[lane]
    glow_layer(lambda g: g.rounded_rectangle([lx - pw, y - ph, lx + pw, y + ph], radius=ph, fill=200), col, 6 * S)
    ad.rounded_rectangle([lx - pw, y - ph, lx + pw, y + ph], radius=ph, fill=col, outline=(255, 255, 255), width=S)

# the FM-1, shooting down the lane toward us: riding the highway, a little wider than it, light trails behind
yb, yf = hz + 0.40 * D, hz + 0.84 * D                 # its back and front edges on the road
wb, wf = 2 * half(yb) * 1.55, 2 * half(yf) * 1.45
def P(u, v):                                          # a point on its top: u across, v back to front
    w = wb + (wf - wb) * v
    return (cx + (u - 0.5) * w, yb + (yf - yb) * v)
def quad(u0, u1, v0, v1): return [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)]
# light trails from its corners back toward the sun, and speed streaks on the road
vp = (cx, hz)
for (u, col) in ((0.0, CYAN), (0.12, CYAN), (0.88, PINK), (1.0, PINK)):
    x0, y0 = P(u, 0.3)
    for k, (wid, a) in enumerate(((10, 70), (4, 160), (2, 255))):
        glow_layer(lambda g: g.line([(x0, y0), (vp[0] + (x0 - vp[0]) * 0.12, vp[1] + (y0 - vp[1]) * 0.12)], fill=a, width=wid * S),
                   col, (6 - 2 * k) * S)
random.seed(11)
for _ in range(14):                                   # streaks rushing past on either side
    side = random.choice((-1, 1))
    t0 = random.uniform(0.15, 0.9)
    y0 = hz + t0 * D
    y1 = min(ah, y0 + random.uniform(0.08, 0.2) * D)
    off = random.uniform(1.05, 1.9)
    pts2 = [(cx + side * half(y0) * off, y0), (cx + side * half(y1) * off, y1)]
    glow_layer(lambda g: g.line(pts2, fill=220, width=2 * S), random.choice((CYAN, PINK, (255, 210, 80))), 2 * S)
# the hover glow underneath
gx, gy = P(0.5, 1.05)
glow_layer(lambda g: g.ellipse([gx - wf * 0.55, gy - 14 * S, gx + wf * 0.55, gy + 14 * S], fill=230), PINK, 12 * S)
# its body: the front face (thickness), then the top
BODY, RECESS, KEY = (48, 46, 58), (24, 22, 30), (220, 218, 228)
thick = 14 * S
fl, fr = P(0, 1), P(1, 1)
ad.polygon([fl, fr, (fr[0], fr[1] + thick), (fl[0], fl[1] + thick)], fill=(24, 22, 32))
ad.line([(fl[0], fl[1] + thick), (fr[0], fr[1] + thick)], fill=CYAN, width=S)
ad.polygon(quad(0, 1, 0, 1), fill=BODY)
ad.line(quad(0, 1, 0, 1) + [P(0, 0)], fill=(190, 180, 210), width=S)
# the panel at the back: the screen with its ring, four small knobs, K1-K4, the two rows of buttons
ad.polygon(quad(0.04, 0.15, 0.08, 0.40), fill=(6, 4, 10))
sx, sy = P(0.095, 0.24)
r = 5 * S
ad.ellipse([sx - r, sy - r * 0.75, sx + r, sy + r * 0.75], outline=PINK, width=S + S // 2)
for u, v in ((0.19, 0.13), (0.24, 0.13), (0.19, 0.31), (0.24, 0.31)):
    kx, ky = P(u, v)
    ad.ellipse([kx - 3 * S, ky - 2.4 * S, kx + 3 * S, ky + 2.4 * S], fill=(20, 18, 26), outline=(130, 125, 145), width=S)
for i in range(4):
    kx, ky = P(0.36 + i * 0.07, 0.17)
    ad.ellipse([kx - 4.5 * S, ky - 3.4 * S, kx + 4.5 * S, ky + 3.4 * S], fill=(16, 14, 22), outline=(150, 145, 170), width=S)
for row in range(2):
    for i in range(6):
        u = 0.66 + i * 0.05
        ad.polygon(quad(u, u + 0.032, 0.10 + row * 0.15, 0.20 + row * 0.15), fill=(80, 76, 94))
ad.polygon(quad(0.025, 0.975, 0.45, 0.97), fill=RECESS)
# the keys: eleven behind (the last tall), sixteen in front; two lit, as notes land
def key(u0, u1, v0, v1, lit=None):
    ad.polygon(quad(u0, u1, v0, v1), fill=KEY if lit is None else lerp(KEY, lit, 0.45))
    um = (u0 + u1) / 2
    ad.line([P(um, v0 + 0.04), P(um, v1 - 0.04)], fill=lit or (150, 148, 160), width=S)
for i in range(11):
    u = 0.05 + i * 0.083
    key(u, u + 0.052, 0.49, (0.66 if i < 10 else 0.94))
lit = {5: LANE_COLS[1], 11: PINK}
for i in range(16):
    u = 0.035 + i * 0.0583
    key(u, u + 0.044, 0.70, 0.94, lit.get(i))
for i, col in lit.items():                            # the lit keys glow, and beam up
    u = 0.035 + i * 0.0583 + 0.022
    bx0, by0 = P(u, 0.82)
    glow_layer(lambda g: g.ellipse([bx0 - 9 * S, by0 - 12 * S, bx0 + 9 * S, by0 + 12 * S], fill=170), col, 7 * S)
    glow_layer(lambda g: g.polygon([(bx0 - 3 * S, by0), (bx0 + 3 * S, by0), (bx0 + S, by0 - 60 * S), (bx0 - S, by0 - 60 * S)], fill=150), col, 3 * S)
# scanlines over the artwork
for y in range(0, ah, 3 * S):
    ad.line([(0, y), (aw, y)], fill=(0, 0, 0), width=S)
img.paste(Image.blend(art, art, 1), (wx0, wy0))
d.rectangle([wx0 - 3 * S, wy0 - 3 * S, wx1 + 3 * S, wy1 + 3 * S], outline=(235, 235, 245), width=3 * S)
d.rectangle([wx0 - 7 * S, wy0 - 7 * S, wx1 + 7 * S, wy1 + 7 * S], outline=PINK, width=S)

# the title: chrome letters, a pink drop shadow
tf = font('Bold', 74)
title = 'BEATBOXED'
tb = d.textbbox((0, 0), title, font=tf)
tw = tb[2] - tb[0]
tx, ty = (W - tw) // 2 - tb[0], 52 * S - tb[1]
mask = Image.new('L', (W, H), 0)
ImageDraw.Draw(mask).text((tx, ty), title, font=tf, fill=255)
shadow = mask.transform(mask.size, Image.AFFINE, (1, 0, -5 * S, 0, 1, -5 * S))
img.paste(PINK, (0, 0), shadow)
img.paste((20, 230, 255), (0, 0), mask.filter(ImageFilter.MaxFilter(2 * S + 1)).point(lambda v: 255 if v > 0 else 0))
chrome = Image.new('RGB', (W, H))
cd = ImageDraw.Draw(chrome)
y0, y1 = ty + tb[1], ty + tb[3]
for y in range(y0, y1 + 1):                           # sky blue top, a hard horizon, warm bottom: eighties chrome
    t = (y - y0) / max(1, y1 - y0)
    c = lerp((240, 250, 255), (90, 140, 230), t / 0.52) if t < 0.52 else lerp((60, 20, 80), (255, 200, 120), (t - 0.52) / 0.48)
    cd.line([(0, y), (W, y)], fill=c)
img.paste(chrome, (0, 0), mask)

# the strip under the window and the badge
sf = font('SemiBold', 16)
d.text((M, H - 52 * S), '22 TRACKS  ·  PLAY IT ON YOUR FM-1', font=sf, fill=(235, 235, 245))
bx, by, br = W - M - 34 * S, H - 40 * S, 30 * S
star = [(bx + (br if i % 2 == 0 else br * 0.78) * math.cos(math.pi * i / 12), by + (br if i % 2 == 0 else br * 0.78) * math.sin(math.pi * i / 12)) for i in range(24)]
d.polygon(star, fill=(255, 210, 80))
d.ellipse([bx - br * 0.7, by - br * 0.7, bx + br * 0.7, by + br * 0.7], fill=(10, 6, 20))
bf = font('Bold', 11)
for i, line in enumerate(('FM-1', 'READY')):
    lb = d.textbbox((0, 0), line, font=bf)
    d.text((bx - (lb[2] - lb[0]) / 2 - lb[0], by - 13 * S + i * 12 * S - lb[1] + 2 * S), line, font=bf, fill=(255, 210, 80))

os.makedirs(os.path.dirname(OUT), exist_ok=True)
img.resize((OUT_SIZE, OUT_SIZE), Image.LANCZOS).save(OUT, optimize=True)
print(OUT, OUT_SIZE, os.path.getsize(OUT), 'bytes')
