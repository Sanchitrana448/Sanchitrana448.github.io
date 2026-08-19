"""Circular black-and-white hero portrait, built from the studio headshot.

The source (1664x2192) is shot against a flat purple backdrop, so the subject
can be keyed out on hue rather than guessed at geometrically. He is then
composited onto a synthetic grey studio gradient: his suit is nearly black, and
against a transparent circle it would vanish into the dark theme, leaving a
floating head. A mid grey backdrop separates him and reads the same either way.
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "Potrait_new.png")
OUT = os.path.join(ROOT, "assets", "img")

src = Image.open(SRC).convert("RGB")
a = np.asarray(src).astype(np.float32)
H, W, _ = a.shape
R, G, B = a[..., 0], a[..., 1], a[..., 2]

# ---- Key the backdrop -----------------------------------------------------
# The backdrop is strongly purple (red and blue high, green low); skin, hair and
# black tailoring all sit near zero on this measure.
P = (R + B) / 2 - G
HI, LO = 46.0, 20.0                      # >HI certainly backdrop, <LO certainly him
alpha = np.clip((HI - P) / (HI - LO), 0.0, 1.0)

am = Image.fromarray((alpha * 255).astype(np.uint8), "L")
am = am.filter(ImageFilter.MedianFilter(5))       # drop speckle
am = am.filter(ImageFilter.MinFilter(5))          # erode: bites off purple spill
am = am.filter(ImageFilter.GaussianBlur(1.2))     # anti-alias the cut

# ---- Frame ----------------------------------------------------------------
# Head runs y 96..870 and is centred near x 797. Sizing the square so the head
# fills ~52% of it gives a proper head-and-shoulders portrait; the headroom the
# source lacks is simply synthetic backdrop.
HEAD_TOP, HEAD_BOTTOM, HEAD_CX = 96, 870, 797
FRAME = int(round((HEAD_BOTTOM - HEAD_TOP) / 0.52))
ox = FRAME // 2 - HEAD_CX
oy = int(round(FRAME * 0.15)) - HEAD_TOP
print("frame", FRAME, "subject offset", (ox, oy))

# ---- Synthetic studio backdrop --------------------------------------------
yy, xx = np.mgrid[0:FRAME, 0:FRAME].astype(np.float32)
cx, cy = FRAME * 0.5, FRAME * 0.40
d = np.sqrt(((xx - cx) / (FRAME * 0.72)) ** 2 + ((yy - cy) / (FRAME * 0.78)) ** 2)
tone = 208 - 74 * np.clip(d, 0, 1) ** 1.35        # bright behind the head, falling off
bg = np.dstack([tone, tone, tone]).astype(np.uint8)
canvas = Image.fromarray(bg, "RGB")
canvas.paste(src, (ox, oy), am)

# ---- Tone -----------------------------------------------------------------
mono = canvas.convert("L")
mono = ImageEnhance.Contrast(mono).enhance(1.06)
mono = mono.filter(ImageFilter.UnsharpMask(radius=1.4, percent=52, threshold=3))
img = mono.convert("RGB")

# ---- Circle ---------------------------------------------------------------
OUT_SIZE = 780
img = img.resize((OUT_SIZE, OUT_SIZE), Image.LANCZOS)

SS = 4
mask = Image.new("L", (OUT_SIZE * SS, OUT_SIZE * SS), 0)
ImageDraw.Draw(mask).ellipse([0, 0, OUT_SIZE * SS - 1, OUT_SIZE * SS - 1], fill=255)
mask = mask.resize((OUT_SIZE, OUT_SIZE), Image.LANCZOS)

avatar = Image.new("RGBA", (OUT_SIZE, OUT_SIZE), (0, 0, 0, 0))
avatar.paste(img, (0, 0), mask)

avatar.save(os.path.join(OUT, "portrait.webp"), "WEBP", quality=90, method=6)
avatar.quantize(colors=256, method=Image.FASTOCTREE).save(
    os.path.join(OUT, "portrait.png"), "PNG", optimize=True
)
for f in ("portrait.webp", "portrait.png"):
    print("  %-16s %6.1f KB" % (f, os.path.getsize(os.path.join(OUT, f)) / 1024))
