"""Procedural generator for a set of 6 black & white Japanese-minimal avatars.

Each avatar is rendered at 2048x2048, downsampled to 1024x1024 PNG,
round, with pure black outside the circle.

Usage:  python3 generate.py [name ...]   (names: sakura love crown sphere angel symbol)
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

S = 2048                     # working resolution
OUT = 1024                   # final resolution
C = S / 2                    # circle centre
R = S * 0.49                 # circle radius
HERE = os.path.dirname(os.path.abspath(__file__))
MINCHO = "/usr/share/fonts/opentype/ipafont-mincho/ipam.ttf"

YY, XX = np.mgrid[0:S, 0:S].astype(np.float32)
DIST = np.hypot(XX - C, YY - C)


# ----------------------------------------------------------------- helpers
def blur(a, s):
    return ndimage.gaussian_filter(a.astype(np.float32), s)


def sstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def fbm(seed, base=3, octaves=7, pers=0.55, size=S):
    rng = np.random.default_rng(seed)
    out = np.zeros((size, size), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        n = base * 2 ** o
        g = rng.random((n + 1, n + 1)).astype(np.float32)
        out += amp * np.asarray(Image.fromarray(g, "F").resize((size, size), Image.BICUBIC))
        tot += amp
        amp *= pers
    out /= tot
    return (out - out.min()) / (out.max() - out.min())


def shift(a, dx, dy):
    return ndimage.shift(a, (dy, dx), order=1, mode="constant")


def local_frame(ox, oy, ang, ext):
    """Bounding box around (ox,oy) of half-size ext; returns slices and local u,v."""
    x0, x1 = int(max(0, ox - ext)), int(min(S, ox + ext))
    y0, y1 = int(max(0, oy - ext)), int(min(S, oy + ext))
    x = XX[y0:y1, x0:x1] - ox
    y = YY[y0:y1, x0:x1] - oy
    ca, sa = np.cos(ang), np.sin(ang)
    u = x * ca + y * sa
    v = -x * sa + y * ca
    return (slice(y0, y1), slice(x0, x1)), u, v


def paste_layer(img, sl, mask, color, shadow=0.0, shadow_blur=10, shadow_off=(6, 10),
                edge=0.0):
    """Composite a shape (mask, colour field) into img region with soft shadow + edge line."""
    if mask.size == 0:
        return
    region = img[sl]
    if shadow > 0:
        sh = blur(shift(mask, *shadow_off), shadow_blur)
        region *= 1 - shadow * sh
    region[:] = region * (1 - mask) + color * mask
    if edge > 0:
        line = np.clip(mask - blur(mask, 2.2), 0, 1)
        region -= edge * line
    img[sl] = region


def text_mask(text, size, font=MINCHO, dilate=0):
    f = ImageFont.truetype(font, size)
    im = Image.new("L", (S, S), 0)
    d = ImageDraw.Draw(im)
    bb = d.textbbox((0, 0), text, font=f)
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    d.text((C - w / 2 - bb[0], C - h / 2 - bb[1]), text, font=f, fill=255)
    m = np.asarray(im, np.float32) / 255
    if dilate:
        m = ndimage.grey_dilation(m, size=(dilate, dilate))
    return m


def finalize(img, name, rim=0.10):
    img = np.clip(img, 0, 1).astype(np.float32)
    # soft inner rim shading for a little depth
    img *= 1 - rim * sstep(0.80, 1.0, DIST / R)
    # fine film grain
    img += np.random.default_rng(7).normal(0, 0.006, img.shape).astype(np.float32)
    mask = np.clip(R - DIST + 0.5, 0, 1)
    img = np.clip(img, 0, 1) * mask
    out = Image.fromarray((img * 255 + 0.5).astype(np.uint8), "L")
    out = out.resize((OUT, OUT), Image.LANCZOS).convert("RGB")
    path = os.path.join(HERE, name)
    out.save(path, optimize=True)
    print("saved", path)


# ----------------------------------------------------------------- 1 sakura
def petal(img, cx, cy, ang, L, W, rng, base_off=0.06, tone=1.0, shadow=0.22):
    ox, oy = cx + np.cos(ang) * L * base_off, cy + np.sin(ang) * L * base_off
    sl, u, v = local_frame(ox, oy, ang, L * 1.15 + 70)
    t = np.clip(u / L, 0, 1.2)
    w = W * np.clip(t, 0, 1) ** 0.55 * (1 - 0.48 * np.clip(t, 0, 1) ** 4)
    av = np.abs(v)
    notch = 0.13 * L * np.clip(1 - av / (0.22 * W), 0, 1)
    inside = np.clip(w - av + 1, 0, 1) * np.clip(L - notch - u + 1, 0, 1) * np.clip(u + 1, 0, 1)
    if inside.max() <= 0:
        return
    d = np.hypot(XX[sl] - cx, YY[sl] - cy) / L
    col = 0.60 + 0.39 * sstep(0.04, 0.70, d)
    phi = v / (u + 0.2 * L)
    veins = 0.5 + 0.5 * np.cos(phi * 34 + rng.uniform(0, 6))
    col -= 0.035 * veins * (1 - np.clip(t, 0, 1)) ** 0.7
    col += 0.02 * sstep(0.85, 1.0, av / np.maximum(w, 1))  # bright translucent rim
    col *= tone
    paste_layer(img, sl, inside, col, shadow=shadow, shadow_blur=12, shadow_off=(5, 11),
                edge=0.16)


def blossom(img, cx, cy, Rb, a0, rng, tone=1.0):
    for k in range(5):
        ang = a0 + k * 2 * np.pi / 5 + rng.uniform(-0.08, 0.08)
        petal(img, cx, cy, ang, Rb * rng.uniform(0.93, 1.05), Rb * 0.56, rng, base_off=-0.12, tone=tone)
    # centre
    sl, u, v = local_frame(cx, cy, 0, Rb * 0.45)
    d = np.hypot(u, v)
    core = np.clip(Rb * 0.075 - d + 1, 0, 1)
    img[sl] *= 1 - 0.22 * blur(np.clip(Rb * 0.16 - d, 0, 1), 6)
    img[sl] = img[sl] * (1 - core) + 0.50 * core
    # stamens
    im = Image.new("L", (S, S), 0)
    dr = ImageDraw.Draw(im)
    for _ in range(22):
        a = rng.uniform(0, 2 * np.pi)
        ln = Rb * rng.uniform(0.20, 0.36)
        ex, ey = cx + np.cos(a) * ln, cy + np.sin(a) * ln
        dr.line([(cx, cy), (ex, ey)], fill=150, width=3)
        r = rng.uniform(5, 8)
        dr.ellipse([ex - r, ey - r, ex + r, ey + r], fill=235)
    m = np.asarray(im, np.float32) / 255
    img *= 1 - 0.55 * m


def sakura():
    rng = np.random.default_rng(11)
    img = 0.965 - 0.05 * sstep(0, 1, (XX + YY) / (2 * S)) + 0.02 * (fbm(1) - 0.5)
    # vertical calligraphy (original verse)
    lines = ["静かな春の夜に", "桜の花びらが舞う", "風はやさしく", "君の名を呼ぶ",
             "夢のように淡く", "儚い光の中で", "心はひとつに", "還ってゆく。"]
    f = ImageFont.truetype(MINCHO, 58)
    im = Image.new("L", (S, S), 0)
    dr = ImageDraw.Draw(im)
    x = 1600
    for i, ln in enumerate(lines):
        y = 380 + (i % 3) * 36
        for ch in ln:
            dr.text((x, y), ch, font=f, fill=255)
            y += 64
        x -= 80
    tm = np.asarray(im, np.float32) / 255
    tm *= 1 - 0.75 * sstep(800, 1150, YY)   # fade under the flowers
    img = img * (1 - 0.62 * tm)
    # small round mark like a seal dot
    img *= 1 - 0.55 * np.clip(16 - np.hypot(XX - 1690, YY - 330), 0, 1)

    # blossoms (back to front)
    blossom(img, 1230, 1080, 190, 0.3, rng, tone=0.97)
    blossom(img, 640, 1520, 240, 1.1, rng)
    blossom(img, 1080, 1430, 280, -0.4, rng)
    blossom(img, 790, 1170, 320, 0.8, rng)
    # falling petals
    for (px, py, a, L) in [(1400, 1500, -0.7, 95), (520, 900, 2.3, 80),
                           (1250, 1700, 1.4, 70), (1450, 1280, 3.6, 60)]:
        petal(img, px, py, a, L, L * 0.6, rng, base_off=0, shadow=0.15)
    # delicate haze
    fog = fbm(2, base=2) * sstep(400, 1900, YY + 0.4 * XX)
    img = img + (1 - img) * 0.22 * fog
    finalize(img, "01_sakura.png", rim=0.06)


# ----------------------------------------------------------------- 2 love
def love():
    img = 0.955 - 0.06 * sstep(0.2, 1.0, DIST / R)
    img -= 0.025 * sstep(0, 1, (YY - 200) / S)
    img += 0.015 * (fbm(3, base=24, octaves=4) - 0.5)          # paper fibre
    m = text_mask("愛", 1080, dilate=11)
    m = shift(m, 0, 30)
    img *= 1 - 0.20 * blur(shift(m, 10, 26), 20)                 # soft shadow
    ink = 0.26 + 0.05 * (fbm(4, base=6) - 0.5)
    img = img * (1 - m) + ink * m
    img = img + (1 - img) * 0.10 * fbm(5, base=2) * sstep(0.3, 1, DIST / R)  # haze
    finalize(img, "02_love.png", rim=0.05)


# ----------------------------------------------------------------- 3 crown
def crown():
    img = 0.66 - 0.12 * sstep(0, 1, YY / S) - 0.05 * sstep(0.5, 1, DIST / R)
    img += 0.03 * (fbm(6, base=2) - 0.5)
    # silhouette
    head = np.clip(275 - np.hypot(XX - C, YY - 860) + 1, 0, 1)
    body = np.clip(1 - np.hypot((XX - C) / 600, (YY - 1790) / 600), 0, 1)
    body = np.clip(body * 600, 0, 1)
    sil = np.maximum(head, body)
    img *= 1 - 0.28 * blur(sil, 40)                              # ambient shadow
    col = 0.22 + 0.06 * sstep(0, 1, (C - XX + 1100 - YY) / 1600)
    rimlight = np.clip(sil - blur(sil, 10), 0, 1) * sstep(1200, 600, YY + 0.6 * (XX - C))
    img = img * (1 - sil) + col * sil + 0.18 * rimlight

    # small white crown
    ang = np.deg2rad(-10)
    pts = [(-150, 0), (-155, -45), (-185, -175), (-82, -88), (0, -200),
           (82, -88), (185, -175), (155, -45), (150, 0)]
    cx, cy = C + 15, 605
    rot = [(cx + x * np.cos(ang) - y * np.sin(ang), cy + x * np.sin(ang) + y * np.cos(ang))
           for x, y in pts]
    im = Image.new("L", (S, S), 0)
    dr = ImageDraw.Draw(im)
    dr.polygon(rot, fill=255)
    for i in (2, 4, 6):
        bx, by = rot[i]
        dr.ellipse([bx - 19, by - 19, bx + 19, by + 19], fill=255)
    cm = np.asarray(im, np.float32) / 255
    band = Image.new("L", (S, S), 0)
    bp = [(-155, -45), (155, -45), (152, -30), (-152, -30)]
    ImageDraw.Draw(band).polygon(
        [(cx + x * np.cos(ang) - y * np.sin(ang), cy + x * np.sin(ang) + y * np.cos(ang))
         for x, y in bp], fill=255)
    bm = np.asarray(band, np.float32) / 255
    img *= 1 - 0.35 * blur(shift(cm, 6, 22), 14)
    glow = blur(cm, 45)
    img = img + (1 - img) * 0.45 * glow / glow.max()
    ccol = 0.99 - 0.16 * sstep(cy - 220, cy + 10, YY) - 0.12 * bm
    img = img * (1 - cm) + ccol * cm
    finalize(img, "03_crown.png", rim=0.08)


# ----------------------------------------------------------------- 4 sphere
def sphere():
    img = 0.92 - 0.50 * sstep(500, 1900, YY) + 0.04 * (fbm(8, base=2) - 0.5)
    img -= 0.10 * sstep(0.4, 1.0, DIST / R)
    sx, sy, sr = C, 960, 560
    # contact shadow
    sh = np.clip(1 - np.hypot((XX - sx) / 470, (YY - (sy + sr - 10)) / 70), 0, 1)
    img *= 1 - 0.55 * blur(sh, 28)
    nx = (XX - sx) / sr
    ny = (YY - sy) / sr
    rr = nx * nx + ny * ny
    nz = np.sqrt(np.clip(1 - rr, 0, 1))
    # reflection of view vector (0,0,1)
    rx, ry, rz = 2 * nz * nx, 2 * nz * ny, 2 * nz * nz - 1
    up = -ry
    sky = 0.70 + 0.28 * sstep(0.0, 0.9, up)
    ground = 0.26 + 0.22 * sstep(-1, -0.1, up)
    env = ground + (sky - ground) * sstep(-0.10, 0.18, up)
    L = np.array([-0.45, -0.55, 0.70]); L /= np.linalg.norm(L)
    spec = np.exp(-np.clip(1 - (rx * L[0] + ry * L[1] + rz * L[2]), 0, None) / 0.012)
    soft = np.exp(-np.clip(1 - (rx * L[0] + ry * L[1] + rz * L[2]), 0, None) / 0.15)
    diffuse = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
    col = 0.10 + 0.72 * env + 0.12 * diffuse + 0.20 * soft + 0.6 * spec
    col *= 0.80 + 0.20 * nz                                    # metallic falloff
    col += 0.08 * sstep(0.85, 1.0, np.sqrt(rr)) * sstep(0.0, 0.6, ny)   # bounce rim
    m = np.clip((1 - np.sqrt(rr)) * sr + 0.5, 0, 1)
    img = img * (1 - m) + col * m
    img = img + (1 - img) * 0.10 * blur(m * np.clip(col - 0.85, 0, 1), 30)  # bloom
    finalize(img, "04_sphere.png", rim=0.10)


# ----------------------------------------------------------------- 5 angel
def feather(img, ox, oy, ang, L, W, rng, bend=0.06, tone=1.0, shadow=0.36):
    sl, u, v = local_frame(ox, oy, ang, L * 1.05 + 70)
    t = np.clip(u / L, 0, 1)
    vb = v - bend * L * t ** 2
    side = np.where(vb < 0, 0.72, 1.0)
    w = 1.35 * W * t ** 0.35 * (1 - t) ** 0.30 * side
    jag = 1 - 0.10 * np.clip(np.sin(u / L * rng.uniform(14, 22) + rng.uniform(0, 6)), 0, 1) ** 6
    w = w * jag
    av = np.abs(vb)
    mask = np.clip(w - av + 1, 0, 1) * (u > 0) * (u < L)
    if mask.max() <= 0:
        return
    rel = av / np.maximum(w, 1)
    col = 0.975 - 0.07 * rel ** 3 - 0.07 * (vb < 0)
    phase = (u + av * 1.7) / 7.0
    col -= 0.045 * (0.5 + 0.5 * np.sin(2 * np.pi * phase)) * rel
    col -= 0.10 * (1 - t) ** 3                                 # shaded root
    rach = np.clip(2.6 * (1 - t) + 0.6 - av, 0, 1) * (t < 0.97)
    col = col * (1 - 0.18 * rach)
    col *= tone
    paste_layer(img, sl, mask, col, shadow=shadow, shadow_blur=16, shadow_off=(9, 14),
                edge=0.14)


def bezier(p0, p1, p2, t):
    return ((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
            (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1])


def angel():
    rng = np.random.default_rng(21)
    img = 0.93 - 0.10 * sstep(0, 1, (YY + 0.5 * XX) / S) + 0.03 * (fbm(9, base=2) - 0.5)
    # leading edge of the wing ("arm"): shoulder bottom-right -> wrist top -> tip left
    P0, P1, P2 = (1520, 1480), (1500, 720), (1040, 600)
    lerp = lambda a, b, t: a + (b - a) * t
    rows = [  # (count, s-range, length(s) fn, width, tone, bend, root inset)
        (24, (0.0, 1.0), lambda t: lerp(540, 800, t / 0.8) if t < 0.8 else lerp(800, 700, (t - 0.8) / 0.2), 76, 0.95, -0.06, 0),
        (20, (0.02, 0.98), lambda t: 0.58 * (lerp(540, 800, t / 0.8) if t < 0.8 else lerp(800, 700, (t - 0.8) / 0.2)), 84, 0.98, -0.04, 10),
        (18, (0.04, 0.96), lambda t: 280 + 40 * t, 90, 1.0, -0.03, 18),
        (16, (0.06, 0.95), lambda t: 160 + 20 * t, 82, 1.0, -0.02, 22),
    ]
    for (n, (s0, s1), Lf, W, tone, bend, inset) in rows:
        ts = np.linspace(s0, s1, n)
        for k, t in enumerate(ts):
            bx, by = bezier(P0, P1, P2, t)
            # feather direction: down-left at shoulder, sweeping to up-left at the tip
            ang = np.deg2rad(lerp(115, 208, t ** 1.1) + rng.uniform(-1.5, 1.5))
            ox, oy = bx + np.cos(ang) * inset, by + np.sin(ang) * inset
            light = 0.94 + 0.06 * t
            feather(img, ox, oy, ang, Lf(t) * rng.uniform(0.96, 1.04),
                    W * rng.uniform(0.94, 1.06), rng, bend=bend, tone=tone * light)
    # soft glow & mist
    img = 1 - (1 - img) * (1 - 0.25 * blur(img, 22))
    fog = fbm(10, base=2) * sstep(0, 1, (YY - 300) / S)
    img = img + (0.97 - img) * 0.30 * fog
    finalize(img, "05_angel.png", rim=0.06)


# ----------------------------------------------------------------- 6 symbol
def warp_sample(a, dx, dy):
    xi = np.clip(XX + dx, 0, S - 1).astype(np.int32)
    yi = np.clip(YY + dy, 0, S - 1).astype(np.int32)
    return a[yi, xi]


def symbol():
    img = 0.40 - 0.33 * sstep(0, 1, YY / S) - 0.06 * sstep(0.4, 1, DIST / R)
    # smoke: domain-warped ridged noise rising from below
    n1, n2, n3 = fbm(12, base=2), fbm(13, base=2), fbm(14, base=3)
    s = warp_sample(n3, 520 * (n1 - 0.5), 700 * (n2 - 0.5))
    ridge = 1 - np.abs(2 * s - 1)
    smoke = sstep(0.55, 1.0, ridge) ** 1.5 * sstep(0.15, 0.9, YY / S + 0.25 * (n1 - 0.5))
    smoke = blur(smoke, 14)
    img = img + (0.80 - img) * 0.26 * smoke
    m = text_mask("¿", 1250, dilate=9)
    m = shift(m, 0, -20)
    img *= 1 - 0.55 * blur(shift(m, 24, 34), 26)
    glow = blur(m, 60)
    img = img + (1 - img) * 0.35 * glow / glow.max()
    # emboss / bevel
    h = blur(m, 16)
    gy, gx = np.gradient(h)
    nxv, nyv, nzv = -gx * 40, -gy * 40, np.ones_like(h)
    nn = np.sqrt(nxv ** 2 + nyv ** 2 + nzv ** 2)
    Lx, Ly, Lz = -0.5, -0.6, 0.62
    lam = (nxv * Lx + nyv * Ly + nzv * Lz) / nn
    hx = (nxv * (Lx) + nyv * (Ly) + nzv * (Lz + 1)) / nn / np.sqrt(Lx**2 + Ly**2 + (Lz + 1)**2)
    spec = np.clip(hx, 0, 1) ** 40
    col = np.clip(0.55 + 0.55 * lam + 0.35 * spec, 0, 1)
    col = col - 0.10 * sstep(0, 1, (YY - 600) / 1000)
    img = img * (1 - m) + col * m
    # thin smoke drifting in front
    img = img + (0.9 - img) * 0.10 * smoke * sstep(0.5, 1, YY / S)
    finalize(img, "06_symbol.png", rim=0.12)


ALL = {"sakura": sakura, "love": love, "crown": crown,
       "sphere": sphere, "angel": angel, "symbol": symbol}

if __name__ == "__main__":
    for name in (sys.argv[1:] or ALL):
        ALL[name]()


# ----------------------------------------------------------------- variants close to the reference
def draw_wing(img, P0, k, rng, mirror=False):
    lerp = lambda a, b, t: a + (b - a) * t
    P1 = (P0[0] - 20 * k, P0[1] - 760 * k)
    P2 = (P0[0] - 480 * k, P0[1] - 880 * k)
    Lp = lambda t: lerp(540, 800, t / 0.8) if t < 0.8 else lerp(800, 700, (t - 0.8) / 0.2)
    rows = [
        (24, (0.0, 1.0), Lp, 76, 0.95, -0.06, 0),
        (20, (0.02, 0.98), lambda t: 0.58 * Lp(t), 84, 0.98, -0.04, 10),
        (18, (0.04, 0.96), lambda t: 280 + 40 * t, 90, 1.0, -0.03, 18),
        (16, (0.06, 0.95), lambda t: 160 + 20 * t, 82, 1.0, -0.02, 22),
    ]
    for (n, (s0, s1), Lf, W, tone, bend, inset) in rows:
        for t in np.linspace(s0, s1, n):
            bx, by = bezier(P0, P1, P2, t)
            ang = np.deg2rad(lerp(115, 208, t ** 1.1) + rng.uniform(-1.5, 1.5))
            ox, oy = bx + np.cos(ang) * inset * k, by + np.sin(ang) * inset * k
            if mirror:
                ox, ang, b = 2 * C - ox, np.pi - ang, -bend
            else:
                b = bend
            feather(img, ox, oy, ang, Lf(t) * k * rng.uniform(0.96, 1.04),
                    W * (0.55 + 0.45 * k) * rng.uniform(0.94, 1.06), rng,
                    bend=b, tone=tone * (0.94 + 0.06 * t))


def angel_pair():
    rng = np.random.default_rng(22)
    img = 0.95 - 0.07 * sstep(0, 1, (YY + 0.5 * XX) / S) + 0.02 * (fbm(9, base=2) - 0.5)
    draw_wing(img, (C - 70, 1560), 0.80, rng)
    draw_wing(img, (C - 70, 1560), 0.80, rng, mirror=True)
    img = 1 - (1 - img) * (1 - 0.25 * blur(img, 22))
    fog = fbm(10, base=2) * sstep(0, 1, (YY - 300) / S)
    img = img + (0.97 - img) * 0.30 * fog
    finalize(img, "05_angel_alt.png", rim=0.05)


def person_flat():
    """Flat profile-placeholder look like the reference, with a tiny white crown."""
    img = np.full((S, S), 0.62, np.float32) + 0.03 * (0.5 - YY / S)
    head = np.clip(265 - np.hypot(XX - C, YY - 860) + 1, 0, 1)
    body = np.clip((1 - np.hypot((XX - C) / 640, (YY - 1860) / 640)) * 640, 0, 1)
    sil = np.maximum(head, body)
    img = img * (1 - sil) + 0.25 * sil
    ang = np.deg2rad(-8)
    pts = [(-110, 0), (-135, -120), (-60, -62), (0, -140), (60, -62), (135, -120), (110, 0)]
    cx, cy = C + 10, 575
    rot = [(cx + x * np.cos(ang) - y * np.sin(ang), cy + x * np.sin(ang) + y * np.cos(ang)) for x, y in pts]
    im = Image.new("L", (S, S), 0)
    dr = ImageDraw.Draw(im)
    dr.polygon(rot, fill=255)
    for i in (1, 3, 5):
        bx, by = rot[i]
        dr.ellipse([bx - 14, by - 14, bx + 14, by + 14], fill=255)
    cm = np.asarray(im, np.float32) / 255
    img *= 1 - 0.25 * blur(shift(cm, 4, 14), 10)
    img = img * (1 - cm) + (0.98 - 0.08 * sstep(cy - 150, cy, YY)) * cm
    finalize(img, "03_crown_alt.png", rim=0.0)


ALL.update({"angel_pair": angel_pair, "person_flat": person_flat})
