"""Render vertical (1080x1920) Bone Health adverts from app screenshots + ElevenLabs voiceover."""
import os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
SHOTS = "/home/user/Stroke-and-Spine/BoneHealth/Screenshots"
ICON = "/home/user/Stroke-and-Spine/BoneHealth/BoneHealth/Resources/Assets.xcassets/AppIcon.appiconset/AppIcon.png"
OUT = os.path.join(ROOT, "out"); os.makedirs(OUT, exist_ok=True)
TMP = os.path.join(ROOT, "tmp"); os.makedirs(TMP, exist_ok=True)
W, H, FPS = 1080, 1920, 30
VOICE_DELAY = 0.4  # seconds of quiet before the voice starts
XF = 0.35          # crossfade length

F = "/usr/share/fonts/opentype/inter/"
def font(name, size): return ImageFont.truetype(F + name, size)
HEAD = lambda s: font("InterDisplay-ExtraBold.otf", s)
BOLD = lambda s: font("Inter-Bold.otf", s)
SEMI = lambda s: font("Inter-SemiBold.otf", s)
REG = lambda s: font("Inter-Regular.otf", s)

TOP, BOTTOM = (8, 72, 96), (18, 96, 196)  # teal to blue, matching the app icon
CREAM = (247, 241, 230)

def background():
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / (H - 1)
        d.line([(0, y), (W, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(TOP, BOTTOM)))
    # soft glow
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse([-300, 900, W + 300, 2600], fill=60)
    glow = glow.filter(ImageFilter.GaussianBlur(160))
    img = Image.composite(Image.new("RGB", (W, H), (120, 210, 230)), img, glow)
    return img

def wrap(d, text, f, width):
    lines = []
    for para in text.split("\n"):
        words, line = para.split(), ""
        for w in words:
            trial = (line + " " + w).strip()
            if d.textlength(trial, font=f) <= width: line = trial
            else: lines.append(line); line = w
        lines.append(line)
    return lines

def draw_text(d, text, f, y, fill="white", width=940, spacing=1.12, align="center"):
    lines = wrap(d, text, f, width)
    lh = int(f.size * spacing)
    for i, ln in enumerate(lines):
        tw = d.textlength(ln, font=f)
        x = (W - tw) / 2 if align == "center" else (W - width) / 2
        d.text((x, y + i * lh), ln, font=f, fill=fill)
    return y + len(lines) * lh

def rounded(img, r):
    m = Image.new("L", img.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, img.size[0] - 1, img.size[1] - 1], r, fill=255)
    out = img.convert("RGBA"); out.putalpha(m); return out

def phone(shot, height):
    s = Image.open(os.path.join(SHOTS, shot)).convert("RGB")
    sw = int(s.width * height / s.height)
    s = s.resize((sw, height), Image.LANCZOS)
    bez = 16
    frame = Image.new("RGBA", (sw + 2 * bez, height + 2 * bez), (0, 0, 0, 0))
    ImageDraw.Draw(frame).rounded_rectangle([0, 0, frame.width - 1, frame.height - 1], 78, fill=(18, 18, 22, 255))
    frame.alpha_composite(rounded(s, 64), (bez, bez))
    return frame

def paste_shadowed(base, layer, xy):
    sh = Image.new("RGBA", base.size, (0, 0, 0, 0))
    a = layer.split()[3].point(lambda v: int(v * 0.45))
    blk = Image.new("RGBA", layer.size, (0, 20, 40, 255)); blk.putalpha(a)
    sh.alpha_composite(blk, (xy[0], xy[1] + 30))
    sh = sh.filter(ImageFilter.GaussianBlur(36))
    base.alpha_composite(sh); base.alpha_composite(layer, xy)

def screen_scene(headline, shot, sub=None):
    img = background().convert("RGBA"); d = ImageDraw.Draw(img)
    y = draw_text(d, headline, HEAD(86), 150)
    if sub: y = draw_text(d, sub, SEMI(40), y + 14, fill=(205, 235, 245))
    top = max(y + 50, 470)
    ph = phone(shot, H - top + 260)  # runs off the bottom edge, like a phone held up
    paste_shadowed(img, ph, ((W - ph.width) // 2, top))
    return img.convert("RGB")

def hook_scene(big, small=None, source=None, shot=None):
    img = background().convert("RGBA")
    if shot:  # faded phone behind the words
        ph = phone(shot, 1500); ph.putalpha(ph.split()[3].point(lambda v: int(v * 0.5)))
        img.alpha_composite(ph, ((W - ph.width) // 2, 1080))
    d = ImageDraw.Draw(img)
    f = HEAD(118)
    lines = wrap(d, big, f, 940); total = len(lines) * int(118 * 1.08)
    y = draw_text(d, big, f, (560 if shot else 700) - total // 2, spacing=1.08)
    if small: y = draw_text(d, small, SEMI(50), y + 40, fill=(205, 235, 245))
    if source: draw_text(d, source, REG(30), H - 170, fill=(180, 215, 230))
    return img.convert("RGB")

def book_cover(w=520):
    h = int(w * 1.5)
    c = Image.new("RGB", (w, h), CREAM); d = ImageDraw.Draw(c)
    d.rectangle([0, 0, 26, h], fill=(214, 202, 182))  # spine shading
    d.rectangle([60, 70, w - 34, 74], fill=(150, 60, 40))
    def ctext(t, f, y, fill):
        for i, ln in enumerate(wrap(d, t, f, w - 120)):
            d.text(((w + 26 - d.textlength(ln, font=f)) / 2, y + i * int(f.size * 1.1)), ln, font=f, fill=fill)
    ctext("THE", SEMI(34), 150, (150, 60, 40))
    ctext("STRONG BONE KITCHEN", HEAD(80), 205, (40, 40, 40))
    d.rectangle([60, h - 200, w - 34, h - 196], fill=(150, 60, 40))
    ctext("Dr. Gerard Deib", BOLD(38), h - 160, (60, 60, 60))
    return rounded(c, 10)

def book_scene(big, small=None):
    img = background().convert("RGBA"); d = ImageDraw.Draw(img)
    y = draw_text(d, big, HEAD(92), 170)
    if small: y = draw_text(d, small, SEMI(44), y + 18, fill=(205, 235, 245))
    cov = book_cover(560)
    paste_shadowed(img, cov, ((W - cov.width) // 2, max(y + 90, 620)))
    draw_text(ImageDraw.Draw(img), "Book cover shown is a placeholder", REG(26), H - 110, fill=(170, 205, 222))
    return img.convert("RGB")

def icon_scene(lines_top, line_bottom=None, small_book=False):
    img = background().convert("RGBA"); d = ImageDraw.Draw(img)
    ic = rounded(Image.open(ICON).convert("RGB").resize((360, 360), Image.LANCZOS), 80)
    paste_shadowed(img, ic, ((W - 360) // 2, 470))
    d = ImageDraw.Draw(img)
    y = draw_text(d, lines_top, HEAD(104), 900)
    if line_bottom: y = draw_text(d, line_bottom, SEMI(50), y + 24, fill=(205, 235, 245))
    if small_book:
        cov = book_cover(560); cov = cov.resize((250, int(cov.height * 250 / cov.width)), Image.LANCZOS); paste_shadowed(img, cov, ((W - cov.width) // 2, y + 70))
    return img.convert("RGB")

def end_scene(reader=False):
    img = background().convert("RGBA")
    ic = rounded(Image.open(ICON).convert("RGB").resize((340, 340), Image.LANCZOS), 76)
    paste_shadowed(img, ic, ((W - 340) // 2, 430))
    d = ImageDraw.Draw(img)
    y = draw_text(d, "Bone Health", HEAD(120), 840)
    if reader: y = draw_text(d, "The companion app to\nThe Strong Bone Kitchen", SEMI(44), y + 10, fill=(205, 235, 245))
    # "Coming soon" badge
    bw, bh = 760, 150; bx, by = (W - bw) // 2, y + 70
    d.rounded_rectangle([bx, by, bx + bw, by + bh], 75, fill=(255, 255, 255))
    d.text(((W - d.textlength("Coming soon to the", font=SEMI(34))) / 2, by + 22), "Coming soon to the", font=SEMI(34), fill=(20, 60, 90))
    d.text(((W - d.textlength("App Store", font=HEAD(62))) / 2, by + 62), "App Store", font=HEAD(62), fill=(10, 30, 50))
    draw_text(d, "For information and record keeping. Not medical advice.\nTalk to your doctor about your bone health.", REG(28), H - 200, fill=(180, 215, 230))
    return img.convert("RGB")

ADS = {
    "BoneHealth_FirstTime_15s": dict(audio="cold15.mp3", length=15.0, scenes=[
        (0.0,  lambda: hook_scene("Do you know your latest T-score?", shot="06-dexa-report.png")),
        (2.16, lambda: screen_scene("Your DEXA results", "06-dexa-report.png", "Every scan, every site, in one place")),
        (4.16, lambda: screen_scene("Medicines, calcium and exercise", "01-today.png", "One private place on your iPhone")),
        (8.92, lambda: screen_scene("Take charge of your bones", "08-dexa-trend.png", "See how you're doing over time")),
        (11.2, lambda: end_scene()),
    ]),
    "BoneHealth_FirstTime_30s": dict(audio="cold30.mp3", length=30.0, scenes=[
        (0.0,   lambda: hook_scene("1 in 2 women over 50", "will break a bone because of osteoporosis",
                                   source="Source: Bone Health & Osteoporosis Foundation")),
        (4.72,  lambda: screen_scene("Scans. Medicines.\nSupplements. Exercise.", "04-records.png", "It's a lot to juggle")),
        (10.32, lambda: screen_scene("Now it's all together", "01-today.png")),
        (12.56, lambda: screen_scene("Snap your DEXA report", "06-dexa-report.png", "The app reads the numbers for you")),
        (15.68, lambda: screen_scene("Medicine reminders", "17-alendronate-plan.png")),
        (17.04, lambda: screen_scene("Calcium and vitamin D targets", "22-supplement-history.png")),
        (19.36, lambda: screen_scene("Safe, guided exercise", "29-exercise-sit-to-stand.png")),
        (20.84, lambda: screen_scene("Share a clear summary with your doctor", "37-summary-pdf.png")),
        (23.16, lambda: screen_scene("Private. On your iPhone.", "41-privacy.png", "No account. No ads. No tracking.")),
        (25.32, lambda: end_scene()),
    ]),
    "BoneHealth_BookReaders_15s": dict(audio="readers15.mp3", length=15.0, scenes=[
        (0.0,  lambda: book_scene("Loved The Strong Bone Kitchen?")),
        (1.84, lambda: screen_scene("Put it into practice every day", "01-today.png")),
        (4.24, lambda: screen_scene("Calcium and vitamin D", "22-supplement-history.png", "Track your daily targets")),
        (6.8,  lambda: screen_scene("Medicines and exercise", "26-exercise.png")),
        (8.64, lambda: screen_scene("Make the habits stick", "02-today-more.png")),
        (11.12, lambda: end_scene(reader=True)),
    ]),
    "BoneHealth_BookReaders_30s": dict(audio="readers30.mp3", length=30.0, scenes=[
        (0.0,   lambda: book_scene("You've read the book.", "You know what your bones need.")),
        (4.08,  lambda: screen_scene("Now make it happen, every day", "01-today.png")),
        (6.56,  lambda: icon_scene("Bone Health", "The companion app from\nDr. Gerard Deib", small_book=True)),
        (9.72,  lambda: screen_scene("Calcium, vitamin D and magnesium", "22-supplement-history.png")),
        (12.64, lambda: screen_scene("Medicine reminders", "17-alendronate-plan.png")),
        (14.32, lambda: screen_scene("Safe, guided exercise", "29-exercise-sit-to-stand.png")),
        (16.0,  lambda: screen_scene("DEXA results ready for your doctor", "37-summary-pdf.png")),
        (19.12, lambda: screen_scene("Progress you can see", "08-dexa-trend.png")),
        (22.08, lambda: end_scene(reader=True)),
    ]),
}

def render(name, spec):
    starts = [0.0] + [t + VOICE_DELAY for t, _ in spec["scenes"][1:]]
    ends = starts[1:] + [spec["length"]]
    clips = []
    for i, ((_, make), s, e) in enumerate(zip(spec["scenes"], starts, ends)):
        png = os.path.join(TMP, f"{name}_{i:02d}.png"); make().save(png)
        dur = e - s + (XF if i < len(starts) - 1 else 0)
        clip = os.path.join(TMP, f"{name}_{i:02d}.mp4")
        # gentle push-in; the end card stays still
        zoom = "0" if i == len(starts) - 1 else "0.045"
        vf = (f"scale=w='trunc({W}*(1+{zoom}*t/{dur:.3f})/2)*2':h=-2:eval=frame,"
              f"crop={W}:{H},setsar=1,fps={FPS},format=yuv420p")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-loop", "1", "-framerate", str(FPS), "-i", png,
                        "-t", f"{dur:.3f}", "-vf", vf, "-c:v", "libx264", "-preset", "medium", "-crf", "18", clip], check=True)
        clips.append((clip, dur))
    # crossfade chain
    inputs, fc, prev, offset = [], [], "0:v", 0.0
    for i, (c, d) in enumerate(clips):
        inputs += ["-i", c]
    for i in range(1, len(clips)):
        offset += clips[i - 1][1] - XF
        out = f"v{i}"
        fc.append(f"[{prev}][{i}:v]xfade=transition=fade:duration={XF}:offset={offset:.3f}[{out}]")
        prev = out
    a = len(clips)
    fc.append(f"[{a}:a]adelay={int(VOICE_DELAY*1000)}:all=1,apad,atrim=0:{spec['length']},"
              f"afade=t=out:st={spec['length']-0.4}:d=0.4,loudnorm=I=-16:TP=-1.5[a]")
    final = os.path.join(OUT, name + ".mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", *inputs, "-i", os.path.join(ROOT, "audio", spec["audio"]),
                    "-filter_complex", ";".join(fc), "-map", f"[{prev}]", "-map", "[a]",
                    "-t", str(spec["length"]), "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", final], check=True)
    print(final)

if __name__ == "__main__":
    only = sys.argv[1:] or list(ADS)
    for n in only: render(n, ADS[n])
