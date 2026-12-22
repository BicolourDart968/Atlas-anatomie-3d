# Dessine les icônes de l'application (icones/*.png) : un os long incliné sur le fond de l'atlas, cerclé d'une orbite. Demande Pillow.
#   python outils/icones.py
import os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "icones")
BG, BONE, ORBIT = (13, 18, 23), (236, 230, 216), (228, 87, 46)
N = 2048


def layer(draw_it, angle):
    im = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    draw_it(ImageDraw.Draw(im))
    return im.rotate(angle, resample=Image.BICUBIC)


def bone(d):
    c, r = N / 2, 150
    d.rounded_rectangle([c - 92, c - 500, c + 92, c + 500], 60, fill=BONE)
    for s in (-1, 1):
        for x in (-1, 1):
            d.ellipse([c + x * 118 - r, c + s * 500 - r, c + x * 118 + r, c + s * 500 + r], fill=BONE)


def orbit(start, end):
    c = N / 2
    return lambda d: d.arc([c - 760, c - 250, c + 760, c + 250], start, end, fill=ORBIT, width=64)


def icon(scale, rounded):
    art = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    # L'arrière de l'orbite, l'os, puis l'avant de l'orbite.
    for part, angle in ((orbit(180, 360), 20), (bone, -35), (orbit(0, 180), 20)):
        art.alpha_composite(layer(part, angle))
    k = round(N * scale)
    art = art.resize((k, k), Image.LANCZOS)
    im = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle([0, 0, N - 1, N - 1], 440 if rounded else 0, fill=BG)
    im.alpha_composite(art, ((N - k) // 2, (N - k) // 2))
    return im


os.makedirs(OUT, exist_ok=True)
# Maskable : le dessin tient dans le cercle central de 80 %.
for name, size, scale, rounded in (("icone-192", 192, 1.05, True), ("icone-512", 512, 1.05, True), ("icone-maskable-512", 512, 0.95, False), ("apple-touch-icon", 180, 1, False)):
    im = icon(scale, rounded).resize((size, size), Image.LANCZOS)
    (im if rounded else im.convert("RGB")).save(os.path.join(OUT, name + ".png"), optimize=True)
