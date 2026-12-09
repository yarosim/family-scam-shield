#!/usr/bin/env python3
"""Render assets/og.png (1200x630) for The Family Scam Shield landing page.

Text and flat shapes only. No photographs. Requires Pillow.
Run from the repo root: python3 scripts/render_og.py
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "og.png"
WIDTH, HEIGHT = 1200, 630

NAVY = (27, 42, 65)
GOLD = (201, 137, 31)
CREAM = (246, 241, 232)
CREAM_DIM = (214, 204, 188)

SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
SANS = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
SANS_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"


def font(path, size):
    return ImageFont.truetype(path, size)


def main():
    image = Image.new("RGB", (WIDTH, HEIGHT), NAVY)
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, WIDTH, 18), fill=GOLD)
    draw.rectangle((0, HEIGHT - 18, WIDTH, HEIGHT), fill=GOLD)

    # Two bars: a pause mark, not a person.
    draw.rounded_rectangle((78, 168, 112, 292), radius=8, fill=GOLD)
    draw.rounded_rectangle((132, 168, 166, 292), radius=8, fill=GOLD)

    x = 210
    draw.text((x, 78), "THE FAMILY SCAM SHIELD", font=font(SANS_BOLD, 28), fill=GOLD)
    draw.text((x, 156), "The Pause Rule", font=font(SERIF, 92), fill=CREAM)
    draw.text((x, 278), "Book 1  ·  A short guide for families", font=font(SANS, 36), fill=CREAM)
    draw.text((x, 390), "Free one-page Family Safety Plan", font=font(SANS_BOLD, 40), fill=GOLD)
    draw.text(
        (x, 470),
        "Educational. Not legal or financial advice.",
        font=font(SANS, 28),
        fill=CREAM_DIM,
    )
    draw.text((x, 548), "PNS Global LLC", font=font(SANS, 24), fill=CREAM_DIM)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    image.save(OUT, "PNG", optimize=True)
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
