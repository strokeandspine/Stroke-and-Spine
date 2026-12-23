"""Draws the 1024x1024 app icon: a gently curved spine of rounded vertebrae on a teal
gradient. No transparency (App Store requirement). Run: python3 scripts/make_app_icon.py"""
import math, os
from PIL import Image, ImageDraw, ImageFilter

S = 1024
OUT = os.path.join(os.path.dirname(__file__), "..", "SpineCare", "Resources", "Assets.xcassets", "AppIcon.appiconset", "AppIcon.png")

# Background: diagonal gradient from deep teal to accent teal.
top, bottom = (0, 72, 92), (0, 140, 158)
bg = Image.new("RGB", (S, S))
px = bg.load()
for y in range(S):
    for x in range(S):
        t = (x * 0.35 + y * 0.65) / S
        px[x, y] = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))

layer = Image.new("RGBA", (S * 2, S * 2), (0, 0, 0, 0))  # 2x for smooth edges
d = ImageDraw.Draw(layer)
n = 7
for i in range(n):
    t = i / (n - 1)
    cy = (190 + t * 640) * 2
    cx = (512 + 26 * math.sin((t - 0.1) * math.pi * 1.8)) * 2
    w = (200 + 60 * t) * 2
    h = 70 * 2
    angle_tilt = 0
    alpha = 255
    d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=h / 2, fill=(255, 255, 255, alpha))
    # Discs between vertebrae: small soft dots.
    if i < n - 1:
        t2 = (i + 0.5) / (n - 1)
        dy = (190 + t2 * 640) * 2
        dx = (512 + 26 * math.sin((t2 - 0.1) * math.pi * 1.8)) * 2
        r = 16 * 2
        d.ellipse([dx - r, dy - r, dx + r, dy + r], fill=(160, 236, 240, 255))

layer = layer.resize((S, S), Image.LANCZOS)
shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
shadow.paste((0, 30, 40, 110), mask=layer.split()[3])
shadow = shadow.filter(ImageFilter.GaussianBlur(14))
bg = bg.convert("RGBA")
bg.alpha_composite(shadow, (0, 10))
bg.alpha_composite(layer)
bg.convert("RGB").save(OUT, "PNG")
print("wrote", os.path.normpath(OUT))
