#!/usr/bin/env python3
# The Firmware Hub card (assets/card.png): an eighties game-box / movie-poster painting. A sunset over a neon
# grid, the note highway running out of the sun, and David's FM-1 (assets/fm1-photo.png, David's own photo) at the
# end of the lane in its perspective, given an airbrushed, hand-painted finish; a chrome title, glints and flares.
#   python3 tools/make-card.py            (needs Pillow and numpy; the lettering is the firmware's Barlow, SIL OFL)
import math, os, random
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, 'firmware', 'assets', 'fonts')
PHOTO = os.path.join(ROOT, 'assets', 'fm1-photo.png')
OUT = os.path.join(ROOT, 'assets', 'card.png')
S = 4
W = H = 480 * S
random.seed(1986)

def font(name, px): return ImageFont.truetype(os.path.join(FONTS, f'BarlowSemiCondensed-{name}.ttf'), int(px * S))
def lerp(a, b, t): t = max(0.0, min(1.0, t)); return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def ramp(stops, t):                                   # a colour from a list of (t, colour) stops
    for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
        if t <= t1: return lerp(c0, c1, (t - t0) / max(1e-6, t1 - t0))
    return stops[-1][1]
def glow(img, draw_fn, col, blur, strength=1.0):      # paint light: a shape, blurred, added on
    m = Image.new('L', img.size, 0)
    draw_fn(ImageDraw.Draw(m))
    m = m.filter(ImageFilter.GaussianBlur(blur))
    if strength != 1.0: m = m.point(lambda v: min(255, int(v * strength)))
    light = Image.new('RGB', img.size, col)
    return ImageChops.add(img, ImageChops.multiply(light, Image.merge('RGB', (m, m, m))))
def homography(src, dst):                             # coefficients mapping dst points back to src (PIL's PERSPECTIVE)
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        B += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(B, float)).tolist()

PINK, CYAN, GOLD, LIME, VIOLET = (255, 50, 170), (40, 235, 255), (255, 214, 90), (160, 255, 90), (150, 60, 255)
HZ = int(H * 0.47)                                    # the horizon
CX = W // 2

# ---- the sky: airbrushed, navy to violet to hot pink at the horizon, with streaks of cloud
img = Image.new('RGB', (W, H))
d = ImageDraw.Draw(img)
sky = [(0, (6, 4, 30)), (0.45, (52, 14, 110)), (0.78, (180, 30, 150)), (1.0, (255, 110, 120))]
for y in range(HZ):
    d.line([(0, y), (W, y)], fill=ramp(sky, y / HZ))
for _ in range(220):                                  # stars
    x, y = random.randrange(W), random.randrange(int(HZ * 0.62))
    r = random.choice((1, 1, 1, 2)) * S // 2 + 1
    d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 235, 255))
for i in range(7):                                    # long painted clouds catching the sunset
    y = HZ * (0.52 + i * 0.065)
    x0 = random.uniform(-0.2, 0.5) * W
    x1 = x0 + random.uniform(0.5, 0.9) * W
    img = glow(img, lambda g: g.ellipse([x0, y - 7 * S, x1, y + 7 * S], fill=170),
               ramp([(0, (120, 40, 200)), (1, (255, 150, 90))], i / 6), 9 * S, 0.8)

# ---- the sun: huge, striped, blazing
SR = int(W * 0.30)
SY = HZ - int(SR * 0.30)
img = glow(img, lambda g: g.ellipse([CX - SR * 1.5, SY - SR * 1.5, CX + SR * 1.5, SY + SR * 1.5], fill=150), (255, 60, 140), 60 * S)
img = glow(img, lambda g: g.ellipse([CX - SR * 1.08, SY - SR * 1.08, CX + SR * 1.08, SY + SR * 1.08], fill=200), (255, 150, 80), 24 * S)
rays = Image.new('L', (W, H), 0)
rd = ImageDraw.Draw(rays)
for k in range(28):
    a = math.pi + math.pi * (k / 27)
    rd.line([(CX, SY), (CX + math.cos(a) * W, SY + math.sin(a) * W)], fill=60, width=3 * S)
rays = rays.filter(ImageFilter.GaussianBlur(3 * S))
img = ImageChops.add(img, ImageChops.multiply(Image.new('RGB', (W, H), (255, 120, 200)), Image.merge('RGB', [rays] * 3)))
sun = Image.new('L', (W, H), 0)
sd = ImageDraw.Draw(sun)
sd.ellipse([CX - SR, SY - SR, CX + SR, SY + SR], fill=255)
for i in range(8):
    yy = SY + int(SR * (0.02 + i * 0.12))
    sd.rectangle([0, yy, W, yy + int(S * (2 + i * 2.2))], fill=0)
sd.rectangle([0, HZ, W, H], fill=0)
sg = Image.new('RGB', (W, H))
sgd = ImageDraw.Draw(sg)
for y in range(SY - SR, SY + SR + 1):
    sgd.line([(0, y), (W, y)], fill=ramp([(0, (255, 250, 170)), (0.45, (255, 170, 60)), (1, (255, 40, 150))], (y - SY + SR) / (2 * SR)))
img.paste(sg, (0, 0), sun)

# ---- mountains, painted: dark violet faces, lit slopes in pink behind and cyan in front
for base, hmax, rim in (((60, 16, 110), 0.20, PINK), ((26, 8, 60), 0.13, CYAN)):
    pts, x = [(0, HZ)], -40 * S
    while x < W + 40 * S:
        x += random.randint(40, 90) * S
        far = abs(x - CX) / (W / 2)
        pts.append((x, HZ - int(H * hmax * random.uniform(0.35, 1.0) * (0.25 + 0.75 * far))))
    pts.append((W, HZ))
    d = ImageDraw.Draw(img)
    d.polygon(pts, fill=base)
    img = glow(img, lambda g: g.line(pts[1:-1], fill=120, width=4 * S), rim, 5 * S, 0.8)
    d = ImageDraw.Draw(img)
    for (x0, y0), (x1, y1) in zip(pts[1:-2], pts[2:-1]):
        if y1 > y0: d.line([(x0, y0), (x1, y1)], fill=rim, width=2 * S)

# ---- the floor: glossy black, a neon grid, the sun's reflection
d = ImageDraw.Draw(img)
for y in range(HZ, H):
    d.line([(0, y), (W, y)], fill=lerp((40, 6, 60), (6, 2, 16), ((y - HZ) / (H - HZ)) ** 0.5))
img = glow(img, lambda g: g.rectangle([CX - SR * 0.5, HZ, CX + SR * 0.5, H], fill=120), (255, 90, 150), 40 * S, 0.9)
grid = Image.new('L', (W, H), 0)
gd = ImageDraw.Draw(grid)
for i in range(1, 22):
    t = (i / 21) ** 2.3
    y = HZ + int(t * (H - HZ))
    gd.line([(0, y), (W, y)], fill=255, width=max(1, int(S * (0.6 + 2.2 * t))))
for k in range(-24, 25):
    gd.line([(CX, HZ), (CX + k * W / 7, H)], fill=255, width=S + S // 2)
img = ImageChops.add(img, ImageChops.multiply(Image.new('RGB', (W, H), (255, 40, 200)), Image.merge('RGB', [grid.filter(ImageFilter.GaussianBlur(4 * S))] * 3)))
img.paste((255, 120, 230), (0, 0), grid.point(lambda v: int(v * 0.75)))

# ---- the FM-1: David's photo, cut out, painted, and laid at the end of the lane
photo = Image.open(PHOTO).convert('RGB')
SRC = [(30, 69), (494, 67), (498, 347), (28, 346)]    # its corners in the photo
RW, RH = 1400, 846                                    # flattened, at about 3x
flat = photo.transform((RW, RH), Image.PERSPECTIVE, homography(SRC, [(0, 0), (RW, 0), (RW, RH), (0, RH)]), Image.BICUBIC)
flat = flat.filter(ImageFilter.ModeFilter(7)).filter(ImageFilter.MedianFilter(5))   # flattened into painted patches
flat = ImageEnhance.Color(flat).enhance(1.55)
flat = ImageEnhance.Contrast(flat).enhance(1.25)
flat = flat.filter(ImageFilter.UnsharpMask(radius=6, percent=120, threshold=2))
fd = ImageDraw.Draw(flat)
# its screen lit with the game: a ring filling, the combo
scx, scy, sr = int(RW * 0.375), int(RH * 0.27), int(RH * 0.15)
fd.rounded_rectangle([int(RW * 0.255), int(RH * 0.07), int(RW * 0.49), int(RH * 0.47)], radius=18, fill=(10, 6, 24))
flat = glow(flat, lambda g: g.arc([scx - sr, scy - sr, scx + sr, scy + sr], 140, 400, fill=255, width=16), PINK, 10)
fd = ImageDraw.Draw(flat)
fd.arc([scx - sr, scy - sr, scx + sr, scy + sr], 140, 400, fill=(255, 120, 210), width=12)
fd.arc([scx - sr, scy - sr, scx + sr, scy + sr], 400, 500, fill=(70, 40, 90), width=12)
cf = ImageFont.truetype(os.path.join(FONTS, 'BarlowSemiCondensed-Bold.ttf'), 70)
tb = fd.textbbox((0, 0), '99', font=cf)
fd.text((scx - (tb[2] - tb[0]) / 2 - tb[0], scy - (tb[3] - tb[1]) / 2 - tb[1]), '99', font=cf, fill=(255, 255, 255))
# the keys lit as notes land on them, and a painted sheen across the body
for u, col in ((0.215, CYAN), (0.43, LIME), (0.69, GOLD), (0.86, PINK)):
    x = int(RW * u)
    flat = glow(flat, lambda g: g.rounded_rectangle([x - 18, int(RH * 0.80), x + 18, int(RH * 0.96)], radius=16, fill=255), col, 14, 1.6)
    flat = glow(flat, lambda g: g.rounded_rectangle([x - 9, int(RH * 0.81), x + 9, int(RH * 0.95)], radius=9, fill=255), (255, 255, 255), 3, 0.9)
sheen = Image.new('L', (RW, RH), 0)
ImageDraw.Draw(sheen).polygon([(RW * 0.05, 0), (RW * 0.22, 0), (RW * 0.02, RH), (-RW * 0.15, RH)], fill=90)
flat = ImageChops.screen(flat, Image.merge('RGB', [sheen.filter(ImageFilter.GaussianBlur(30))] * 3))
fmask = Image.new('L', (RW, RH), 0)
ImageDraw.Draw(fmask).rounded_rectangle([0, 0, RW - 1, RH - 1], radius=int(RH * 0.07), fill=255)
# its place: keys toward us, the panel toward the sun
FB, FF = H * 0.785, H * 0.965                         # back and front edges on screen (a low, flat box)
FW = W * 0.97                                         # sides aimed at the vanishing point, like the lane
BW = FW * (FB - HZ) / (FF - HZ)
DST = [(CX - BW / 2, FB), (CX + BW / 2, FB), (CX + FW / 2, FF), (CX - FW / 2, FF)]
# the lane, out of the sun and onto the FM-1
lane_half = BW / 2                                    # the FM-1's own sides, carried back to the sun
lane = [(CX, HZ), (CX, HZ), (CX + lane_half, FB + 4 * S), (CX - lane_half, FB + 4 * S)]
img = glow(img, lambda g: g.polygon(lane, fill=120), VIOLET, 10 * S)
d = ImageDraw.Draw(img)
d.polygon(lane, fill=(24, 6, 44))
for k in (-0.5, 0, 0.5):
    d.line([(CX, HZ), (CX + k * 2 * lane_half, FB)], fill=(110, 50, 160), width=S)
for side, col in ((-1, CYAN), (1, PINK)):
    edge = [(CX, HZ), (CX + side * lane_half, FB + 4 * S)]
    img = glow(img, lambda g: g.line(edge, fill=255, width=8 * S), col, 7 * S)
    ImageDraw.Draw(img).line(edge, fill=(255, 255, 255), width=2 * S)
# notes rushing down the lane: game notes in the four columns, and big airbrushed music notes riding above them
def lane_at(y): return lane_half * (y - HZ) / (FB - HZ)
for t, ln, col in ((0.10, 0, CYAN), (0.18, 3, PINK), (0.30, 2, GOLD), (0.46, 1, LIME), (0.66, 3, PINK), (0.88, 0, CYAN), (0.88, 2, GOLD)):
    y = HZ + t * (FB - HZ)
    h = lane_at(y)
    x = CX - h + (ln + 0.5) * h / 2
    pw, ph = h / 4 * 0.80, (2 + 7 * t) * S
    y0 = HZ + max(0.0, t - 0.14) * (FB - HZ)
    tail = (CX + (x - CX) * (lane_at(y0) / h), y0)
    img = glow(img, lambda g: g.polygon([(x - pw * 0.7, y), (x + pw * 0.7, y), tail], fill=170), col, 3 * S)
    img = glow(img, lambda g: g.rounded_rectangle([x - pw, y - ph, x + pw, y + ph], radius=ph, fill=255), col, 7 * S)
    dd = ImageDraw.Draw(img)
    dd.rounded_rectangle([x - pw, y - ph, x + pw, y + ph], radius=ph, fill=lerp(col, (255, 255, 255), 0.25))
    dd.rounded_rectangle([x - pw * 0.8, y - ph * 0.75, x + pw * 0.8, y - ph * 0.15], radius=ph * 0.3, fill=lerp(col, (255, 255, 255), 0.75))

def note_shape(kind):                                 # a music note, drawn big on a mask, white on black
    m = Image.new('L', (400, 400), 0)
    g = ImageDraw.Draw(m)
    if kind == 'eighth':
        g.ellipse([70, 270, 200, 360], fill=255); g.rectangle([182, 60, 204, 320], fill=255)
        g.polygon([(204, 60), (204, 120), (262, 168), (280, 230), (268, 290), (300, 230), (296, 160), (250, 110)], fill=255)
    else:                                             # two eighths on a beam
        g.ellipse([30, 280, 150, 362], fill=255); g.ellipse([220, 250, 340, 332], fill=255)
        g.rectangle([132, 80, 152, 330], fill=255); g.rectangle([322, 50, 342, 300], fill=255)
        g.polygon([(132, 80), (342, 50), (342, 100), (132, 130)], fill=255)
    return m.rotate(12, resample=Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
def chrome(size):                                     # an airbrushed chrome ramp: sky-white, pink, a cyan horizon line, violet
    r = Image.new('RGB', (1, 256))
    stops = [(0, (255, 255, 255)), (0.35, (255, 140, 220)), (0.52, (120, 30, 140)), (0.55, (90, 240, 255)), (0.75, (255, 90, 200)), (1, (90, 30, 180))]
    for i in range(256): r.putpixel((0, i), ramp(stops, i / 255))
    return r.resize(size, Image.BICUBIC)
for t, off, kind, col in ((0.22, -0.55, 'eighth', CYAN), (0.40, 0.75, 'beamed', PINK), (0.62, -0.95, 'beamed', CYAN), (0.80, 1.15, 'eighth', PINK)):
    y = HZ + t * (FB - HZ)
    h = lane_at(y)
    size = int(h * 0.95)
    x, top = CX + off * h, int(y - size * 1.05)
    # its speed trail back toward the sun, airbrushed
    tx, ty = CX + off * lane_at(y - (y - HZ) * 0.45), y - (y - HZ) * 0.45 - size * 0.6
    img = glow(img, lambda g: g.polygon([(x - size * 0.22, top + size * 0.45), (x + size * 0.22, top + size * 0.55), (tx, ty)], fill=150), col, size * 0.06)
    m = note_shape(kind).resize((size, size), Image.LANCZOS)
    ox, oy = int(x - size / 2), top
    halo = Image.new('L', (W, H), 0); halo.paste(m, (ox, oy))
    img = ImageChops.add(img, ImageChops.multiply(Image.new('RGB', (W, H), col), Image.merge('RGB', [halo.filter(ImageFilter.GaussianBlur(size * 0.08))] * 3)))
    img.paste(chrome((size, size)), (ox, oy), m)
    edge = ImageChops.subtract(m, m.filter(ImageFilter.MinFilter(max(3, size // 40 * 2 + 1))))
    img.paste((255, 255, 255), (ox, oy), edge.point(lambda v: int(v * 0.7)))
    img = glow(img, lambda g: g.ellipse([x - size * 0.16, top + size * 0.70, x - size * 0.06, top + size * 0.76], fill=255), (255, 255, 255), size * 0.02)
# the FM-1's bloom on the floor, then the FM-1, its front face, rim lights
bloom = [(DST[0][0] - 30 * S, FB), (DST[1][0] + 30 * S, FB), (DST[2][0] + 20 * S, H), (DST[3][0] - 20 * S, H)]
img = glow(img, lambda g: g.polygon(bloom, fill=200), (255, 60, 200), 24 * S)
coef = homography([(0, 0), (RW, 0), (RW, RH), (0, RH)], DST)
warped = flat.transform((W, H), Image.PERSPECTIVE, coef, Image.BICUBIC)
wmask = fmask.transform((W, H), Image.PERSPECTIVE, coef, Image.BICUBIC)
d = ImageDraw.Draw(img)
d.polygon([DST[3], DST[2], (DST[2][0] - 6 * S, H + 2 * S), (DST[3][0] + 6 * S, H + 2 * S)], fill=(90, 50, 130))  # its front face
img.paste(warped, (0, 0), wmask)
edge = wmask.filter(ImageFilter.FIND_EDGES).point(lambda v: 255 if v > 40 else 0)
left = Image.new('L', (W, H), 0)
ImageDraw.Draw(left).rectangle([0, 0, CX, H], fill=255)
for m_, col in ((ImageChops.multiply(edge, left), CYAN), (ImageChops.multiply(edge, ImageChops.invert(left)), PINK)):
    m2 = m_.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(6 * S))
    img = ImageChops.add(img, ImageChops.multiply(Image.new('RGB', (W, H), col), Image.merge('RGB', [m2] * 3)))
    img.paste((255, 255, 255), (0, 0), m_.filter(ImageFilter.MaxFilter(3)).point(lambda v: int(v * 0.8)))

# ---- flash: glints on the corners and the sun, a lens flare, laser beams
def glint(img, x, y, r, col=(255, 255, 255)):
    img = glow(img, lambda g: g.ellipse([x - r * 0.4, y - r * 0.4, x + r * 0.4, y + r * 0.4], fill=255), col, r * 0.3)
    for a in (0, 90, 45, 135):
        rr = r if a % 90 == 0 else r * 0.45
        dx, dy = math.cos(math.radians(a)) * rr, math.sin(math.radians(a)) * rr
        img = glow(img, lambda g: g.line([(x - dx, y - dy), (x + dx, y + dy)], fill=255, width=2 * S), col, 1.5 * S, 1.3)
    return img
img = glint(img, *DST[1], 60 * S)
img = glint(img, DST[3][0] + 10 * S, DST[3][1] - 8 * S, 40 * S, (200, 255, 255))
img = glint(img, CX - SR * 0.55, SY - SR * 0.62, 34 * S, (255, 240, 200))
for f, r, col in ((0.3, 26, (255, 120, 200)), (0.55, 14, (120, 220, 255)), (0.75, 40, (255, 200, 120)), (1.05, 18, (180, 120, 255))):
    fx, fy = DST[1][0] + (CX - SR * 0.55 - DST[1][0]) * f, DST[1][1] + (SY - SR * 0.62 - DST[1][1]) * f
    img = glow(img, lambda g: g.ellipse([fx - r * S, fy - r * S, fx + r * S, fy + r * S], fill=90), col, 3 * S)
for x0, col in ((-0.1, CYAN), (1.1, PINK)):
    img = glow(img, lambda g: g.line([(x0 * W, HZ * 0.15), (CX, HZ)], fill=200, width=3 * S), col, 3 * S)

# ---- a painted finish: soft, a little grain
img = img.filter(ImageFilter.GaussianBlur(0.6 * S))
grain = Image.effect_noise((W, H), 22).filter(ImageFilter.GaussianBlur(1))
img = Image.blend(img, ImageChops.overlay(img, Image.merge('RGB', [grain] * 3)), 0.25)

# ---- the box: a black band with a fine grid, the series label, the chrome title, the badge
d = ImageDraw.Draw(img)
BAND = int(H * 0.115)
d.rectangle([0, 0, W, BAND], fill=(8, 6, 14))
for x in range(0, W, 10 * S): d.line([(x, 0), (x, BAND)], fill=(30, 26, 46), width=S)
for y in range(0, BAND, 10 * S): d.line([(0, y), (W, y)], fill=(30, 26, 46), width=S)
d.rectangle([0, BAND, W, BAND + 3 * S], fill=PINK)
d.rectangle([0, BAND + 3 * S, W, BAND + 5 * S], fill=CYAN)
M = 16 * S
lab = font('Bold', 16)
d.rectangle([M, 14 * S, M + 140 * S, 38 * S], fill=PINK)
d.text((M + 8 * S, 14 * S), 'RHYTHM SERIES', font=lab, fill=(10, 6, 20))
for i, col in enumerate((CYAN, GOLD, LIME)):
    d.rectangle([M + (146 + i * 12) * S, 14 * S, M + (154 + i * 12) * S, 38 * S], fill=col)
sf = font('SemiBold', 14)
d.text((W - M - 14 * S - d.textlength('FOR THE FM-1', font=sf), 17 * S), 'FOR THE FM-1', font=sf, fill=(235, 235, 245))
# the title: big chrome capitals, leaning forward, a hot outline and a deep shadow
tf = font('Bold', 92)
title = 'BEATBOXED'
tb = d.textbbox((0, 0), title, font=tf)
tw, th = tb[2] - tb[0], tb[3] - tb[1]
tx, ty = (W - tw) // 2 - tb[0] + 10 * S, BAND - th * 0.30 - tb[1]
mask = Image.new('L', (W, H), 0)
ImageDraw.Draw(mask).text((tx, ty), title, font=tf, fill=255)
lean = 0.22
mask = mask.transform(mask.size, Image.AFFINE, (1, lean, -lean * (ty + tb[3]), 0, 1, 0), Image.BICUBIC)
img.paste((20, 0, 40), (0, 0), mask.transform(mask.size, Image.AFFINE, (1, 0, -6 * S, 0, 1, -7 * S)))
outline = mask.filter(ImageFilter.MaxFilter(4 * S + 1))
img.paste(PINK, (0, 0), outline.filter(ImageFilter.MaxFilter(3 * S + 1)))
img.paste((255, 255, 255), (0, 0), outline)
mb = mask.getbbox()
chrome = Image.new('RGB', (W, H))
cd = ImageDraw.Draw(chrome)
for y in range(mb[1], mb[3] + 1):
    t = (y - mb[1]) / max(1, mb[3] - mb[1])
    cd.line([(0, y), (W, y)], fill=ramp([(0, (255, 255, 255)), (0.48, (90, 150, 245)), (0.5, (40, 10, 70)), (0.62, (150, 60, 140)), (1, (255, 210, 130))], t))
img.paste(chrome, (0, 0), mask)
img = glint(img, mb[2] - 14 * S, mb[1] + 10 * S, 36 * S)
# the badge, bottom right
d = ImageDraw.Draw(img)
bx, by, br = W - 50 * S, H - 50 * S, 38 * S
star = [(bx + (br if i % 2 == 0 else br * 0.8) * math.cos(math.pi * i / 14), by + (br if i % 2 == 0 else br * 0.8) * math.sin(math.pi * i / 14)) for i in range(28)]
d.polygon(star, fill=GOLD)
d.ellipse([bx - br * 0.72, by - br * 0.72, bx + br * 0.72, by + br * 0.72], fill=(14, 8, 24), outline=PINK, width=2 * S)
for line, px, dy in (('22', 20, -15), ('TRACKS', 10, 8)):
    bf = font('Bold', px)
    lb = d.textbbox((0, 0), line, font=bf)
    d.text((bx - (lb[2] - lb[0]) / 2 - lb[0], by + dy * S - (lb[3] - lb[1]) / 2 - lb[1]), line, font=bf, fill=GOLD)
d.rectangle([0, 0, W - 1, H - 1], outline=(8, 6, 14), width=4 * S)   # a thin frame

out = img.resize((480, 480), Image.LANCZOS)
out.save(OUT, optimize=True)
if os.path.getsize(OUT) > 290_000:                    # the hub takes 300 KB at most
    out.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).save(OUT, optimize=True)
print(OUT, os.path.getsize(OUT), 'bytes')
