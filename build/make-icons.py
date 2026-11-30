"""Derive the full icon set from the studio's artwork.

Pipeline
--------
One artwork source: `assets/images/brand/icon-source.webp` — the photoreal
chrome-and-red R. The script finds the mark inside the frame (ignoring the
vignette and the outer glow), crops a square around it, rounds the corners and
writes every favicon / app icon size.

Output:  favicon.ico (site root, 16/32/48)
         assets/images/brand/icon-16.png
         assets/images/brand/icon-32.png
         assets/images/brand/icon-192.png
         assets/images/brand/icon-512.png
         assets/images/brand/icon-maskable-512.png
         assets/images/og/apple-touch-icon.png

Re-run it any time after replacing the source artwork; the head tags and
`site.webmanifest` already point at these filenames.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / "assets" / "images" / "brand"
OG = ROOT / "assets" / "images" / "og"

SOURCE = BRAND / "icon-source.webp"

RADIUS_RATIO = 108 / 512  # rounded square, ~21 %
PADDING = 0.2  # crop margin around the mark


def artwork_square(img):
    """Crop a square out of the artwork, framed on the mark itself.

    The threshold sits above the red bloom and the vignette, so the box follows
    the bright chrome body instead of the glow that spills off both sides. The
    square is cut straight out of the source — no paste fill, so the icon has no
    seam where the frame meets the artwork.
    """
    rgb = img.convert("RGB")
    mask = rgb.convert("L").point(lambda value: 255 if value > 170 else 0)
    box = mask.getbbox() or (0, 0, rgb.width, rgb.height)

    left, top, right, bottom = box
    cx, cy = (left + right) / 2, (top + bottom) / 2
    side = int(max(right - left, bottom - top) * (1 + PADDING))
    side = max(64, min(side, rgb.width, rgb.height))

    x0 = max(0, min(rgb.width - side, int(round(cx - side / 2))))
    y0 = max(0, min(rgb.height - side, int(round(cy - side / 2))))
    return rgb.crop((x0, y0, x0 + side, y0 + side))


def rounded(img, size):
    out = img.convert("RGBA").resize((size, size), Image.LANCZOS)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, size - 1, size - 1), radius=round(size * RADIUS_RATIO), fill=255
    )
    out.putalpha(mask)
    return out


def sharp(img, size):
    if size > 64:
        return img
    return img.filter(ImageFilter.UnsharpMask(radius=0.8, percent=60, threshold=1))


def save_png(img, path, colors=None):
    """Icons are graded artwork; 256 colours keeps the glow and drops the bulk."""
    if colors:
        img = img.quantize(colors=colors, method=Image.FASTOCTREE, dither=Image.FLOYDSTEINBERG)
    img.save(path, optimize=True, compress_level=9)


def main():
    OG.mkdir(parents=True, exist_ok=True)
    BRAND.mkdir(parents=True, exist_ok=True)

    square = artwork_square(Image.open(SOURCE)).resize((512, 512), Image.LANCZOS)

    save_png(rounded(square, 512), BRAND / "icon-512.png", colors=256)
    save_png(rounded(square, 192), BRAND / "icon-192.png", colors=256)

    # 16/32 px cannot carry the artwork's detail, so they get a tighter frame
    # and a little more punch — at tab size that reads as the same mark.
    tight = square.crop((26, 26, 486, 486))
    tight = ImageEnhance.Brightness(tight).enhance(1.06)
    tight = ImageEnhance.Contrast(tight).enhance(1.14)
    save_png(sharp(rounded(tight, 32), 32), BRAND / "icon-32.png")
    save_png(sharp(rounded(tight, 16), 16), BRAND / "icon-16.png")

    # Apple touch icon: iOS rounds the corners itself, so ship the full square.
    save_png(square.resize((180, 180), Image.LANCZOS), OG / "apple-touch-icon.png", colors=256)

    # Maskable: the mark inside the 80 % safe area on the brand background.
    maskable = Image.new("RGB", (512, 512), "#071426")
    inner = square.resize((410, 410), Image.LANCZOS)
    maskable.paste(inner, ((512 - 410) // 2, (512 - 410) // 2))
    save_png(maskable, BRAND / "icon-maskable-512.png", colors=256)

    # Legacy multi-size favicon at the site root.
    rounded(square, 512).save(
        ROOT / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)]
    )

    for path in (
        BRAND / "icon-16.png",
        BRAND / "icon-32.png",
        BRAND / "icon-192.png",
        BRAND / "icon-512.png",
        BRAND / "icon-maskable-512.png",
        OG / "apple-touch-icon.png",
        ROOT / "favicon.ico",
    ):
        print(f"  {path.relative_to(ROOT).as_posix():<44} {path.stat().st_size / 1024:6.1f} KB")


if __name__ == "__main__":
    main()
