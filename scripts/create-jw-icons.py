#!/usr/bin/env python3
"""Generate the official Mattermost mark in violet with a centred JW."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "assets/base/release/icons/android"
OUT = ROOT / "assets/override/release/icons/android"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
VIOLET = (109, 40, 217)
GOLD = "#FBBF24"


def font(size):
    return ImageFont.truetype(FONT, max(8, int(size)))


def violetise(image):
    image = image.convert("RGBA")
    pixels = image.load()
    for y in range(image.height):
        for x in range(image.width):
            r, g, b, a = pixels[x, y]
            if a and not (r > 235 and g > 235 and b > 235):
                pixels[x, y] = (*VIOLET, a)
    return image


def add_jw(image, adaptive=False):
    image = image.convert("RGBA")
    draw = ImageDraw.Draw(image)
    size = min(image.size)
    draw.text(
        (image.width / 2, image.height * 0.52),
        "JW",
        font=font(size * (0.18 if adaptive else 0.20)),
        fill=GOLD,
        anchor="mm",
        stroke_width=max(1, size // 400),
        stroke_fill=VIOLET,
    )
    return image


for folder in sorted(BASE.iterdir()):
    if not folder.is_dir() or folder.name == "mipmap-anydpi-v26":
        continue
    target = OUT / folder.name
    target.mkdir(parents=True, exist_ok=True)

    add_jw(violetise(Image.open(folder / "ic_launcher.png"))).save(target / "ic_launcher.png")
    add_jw(violetise(Image.open(folder / "ic_launcher_round.png"))).save(target / "ic_launcher_round.png")
    background = Image.open(folder / "ic_launcher_background.png")
    Image.new("RGBA", background.size, (*VIOLET, 255)).save(target / "ic_launcher_background.png")
    add_jw(Image.open(folder / "ic_launcher_foreground.png"), adaptive=True).save(target / "ic_launcher_foreground.png")
    # Keep the original monochrome Mattermost notification mark.
    Image.open(folder / "ic_notification.png").save(target / "ic_notification.png")

preview = Image.new("RGBA", (1300, 450), "#F3F4F6")
launcher = Image.open(OUT / "mipmap-xxxhdpi/ic_launcher.png").convert("RGBA").resize((360, 360), Image.Resampling.LANCZOS)
preview.paste(launcher, (60, 45), launcher)
round_icon = Image.open(OUT / "mipmap-xxxhdpi/ic_launcher_round.png").convert("RGBA").resize((360, 360), Image.Resampling.LANCZOS)
preview.paste(round_icon, (470, 45), round_icon)
adaptive = Image.open(OUT / "mipmap-xxxhdpi/ic_launcher_background.png").convert("RGBA").resize((360, 360), Image.Resampling.LANCZOS)
foreground = Image.open(OUT / "mipmap-xxxhdpi/ic_launcher_foreground.png").convert("RGBA").resize((360, 360), Image.Resampling.LANCZOS)
adaptive.alpha_composite(foreground)
mask = Image.new("L", (360, 360), 0)
ImageDraw.Draw(mask).ellipse((0, 0, 360, 360), fill=255)
preview.paste(adaptive, (880, 45), mask)
preview.save(ROOT / "assets/override/jw-icon-preview.png")
print(OUT)
