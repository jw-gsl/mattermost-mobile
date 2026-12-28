#!/usr/bin/env python3
"""Generate the distinct Mattermost-JW Android launcher icon set."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "assets/base/release/icons/android"
OUT = ROOT / "assets/override/release/icons/android"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
VIOLET = "#6D28D9"
GOLD = "#FBBF24"
WHITE = "#FFFFFF"


def font(size):
    return ImageFont.truetype(FONT, max(8, int(size)))


def monogram(canvas, box, adaptive=False):
    draw = ImageDraw.Draw(canvas)
    x1, y1, x2, y2 = box
    w, h = x2 - x1, y2 - y1
    # A gold corner accent remains visible inside adaptive-icon safe zones.
    accent_w = max(2, int(w * 0.09))
    draw.rounded_rectangle((x1 + w * 0.70, y1 + h * 0.10, x1 + w * 0.70 + accent_w, y1 + h * 0.30), radius=accent_w // 2, fill=GOLD)
    text = "JW"
    f = font(h * (0.50 if adaptive else 0.48))
    draw.text(((x1 + x2) / 2, (y1 + y2) / 2 + h * 0.03), text, font=f, fill=WHITE, anchor="mm", stroke_width=0)


def square(size, round_tile=False):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    margin = max(1, int(size * 0.02))
    if round_tile:
        draw.ellipse((margin, margin, size - margin, size - margin), fill=VIOLET)
    else:
        draw.rounded_rectangle((margin, margin, size - margin, size - margin), radius=int(size * 0.20), fill=VIOLET)
    monogram(im, (margin, margin, size - margin, size - margin))
    return im


for folder in sorted(BASE.iterdir()):
    if not folder.is_dir() or folder.name == "mipmap-anydpi-v26":
        continue
    target = OUT / folder.name
    target.mkdir(parents=True, exist_ok=True)
    launcher_size = Image.open(folder / "ic_launcher.png").size[0]
    round_size = Image.open(folder / "ic_launcher_round.png").size[0]
    bg_size = Image.open(folder / "ic_launcher_background.png").size[0]
    fg_size = Image.open(folder / "ic_launcher_foreground.png").size[0]
    notification_size = Image.open(folder / "ic_notification.png").size[0]

    square(launcher_size).save(target / "ic_launcher.png")
    square(round_size, round_tile=True).save(target / "ic_launcher_round.png")
    Image.new("RGBA", (bg_size, bg_size), VIOLET).save(target / "ic_launcher_background.png")

    foreground = Image.new("RGBA", (fg_size, fg_size), (0, 0, 0, 0))
    # Keep the monogram inside the central 66% adaptive-icon safe area.
    inset = fg_size * 0.18
    monogram(foreground, (inset, inset, fg_size - inset, fg_size - inset), adaptive=True)
    foreground.save(target / "ic_launcher_foreground.png")

    notification = Image.new("RGBA", (notification_size, notification_size), (0, 0, 0, 0))
    ImageDraw.Draw(notification).text((notification_size / 2, notification_size / 2), "JW", font=font(notification_size * 0.58), fill=WHITE, anchor="mm")
    notification.save(target / "ic_notification.png")

preview = Image.new("RGBA", (1300, 450), "#F3F4F6")
large = square(360)
preview.paste(large, (60, 45), large)
round_large = square(360, round_tile=True)
preview.paste(round_large, (470, 45), round_large)
adaptive = Image.new("RGBA", (360, 360), VIOLET)
fg = Image.open(OUT / "mipmap-xxxhdpi/ic_launcher_foreground.png").convert("RGBA").resize((360, 360), Image.Resampling.LANCZOS)
adaptive.alpha_composite(fg)
mask = Image.new("L", (360, 360), 0)
ImageDraw.Draw(mask).ellipse((0, 0, 360, 360), fill=255)
preview.paste(adaptive, (880, 45), mask)
preview.save(ROOT / "assets/override/jw-icon-preview.png")
print(OUT)
