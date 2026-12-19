"""Render the classics-atlas market icon as a 180x180 PNG.

The market accepts only GitHub-hosted raster images (png/jpg/webp); the
existing icon.svg is refused. This redraws the same design — an open book on
a deep-red rounded square — at 180px, the size the storefront card draws
(~96px) with headroom for HiDPI.

The page outlines follow icon.svg's own path commands, including its two cubic
curves, so the raster and the vector remain one design rather than two
lookalikes.

Run: python scripts/make-icon.py
"""

from pathlib import Path

from PIL import Image, ImageDraw

SIZE = 180
SUPERSAMPLE = 4  # draw big, downscale — cheap antialiasing for the curves
S = SIZE * SUPERSAMPLE
UNIT = S / 64  # icon.svg uses a 64-unit viewBox

# Palette taken from icon.svg so the raster and the vector stay one design.
BACKDROP = (140, 47, 47, 255)      # #8c2f2f
PAGE_LEFT = (245, 231, 200, 242)   # #f5e7c8 at .95
PAGE_RIGHT = (240, 217, 168, 235)  # #f0d9a8 at .92
SPINE = (140, 47, 47, 255)         # #8c2f2f


def px(v: float) -> float:
    """Scale one viewBox unit to device pixels."""
    return v * UNIT


def cubic(p0, p1, p2, p3, steps: int = 24):
    """Sample a cubic bezier, excluding the start point (already on the path)."""
    points = []
    for i in range(1, steps + 1):
        t = i / steps
        u = 1 - t
        x = (u ** 3) * p0[0] + 3 * (u ** 2) * t * p1[0] + 3 * u * (t ** 2) * p2[0] + (t ** 3) * p3[0]
        y = (u ** 3) * p0[1] + 3 * (u ** 2) * t * p1[1] + 3 * u * (t ** 2) * p2[1] + (t ** 3) * p3[1]
        points.append((x, y))
    return points


def left_page():
    """icon.svg: M14 16h16c3 0 5 2 5 5v27c0-2-2-4-5-4H14z — in device pixels."""
    pts = [(px(14), px(16)), (px(30), px(16))]
    # c3 0 5 2 5 5 — rounds the top-inner corner into the spine.
    pts += cubic((px(30), px(16)), (px(33), px(16)), (px(35), px(18)), (px(35), px(21)))
    pts += [(px(35), px(48))]
    # c0-2-2-4-5-4 — the curve that makes the bottom of the page read as paper.
    pts += cubic((px(35), px(48)), (px(35), px(46)), (px(33), px(44)), (px(30), px(44)))
    pts += [(px(14), px(44))]
    return pts


def mirror(points):
    """Reflect a page across the vertical centre line, as icon.svg's right page does."""
    return [(S - x, y) for (x, y) in points]


def build() -> Image.Image:
    canvas = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)

    # Rounded-square backdrop: radius 12/64 of the side, matching icon.svg.
    radius = int(px(12))
    draw.rounded_rectangle([0, 0, S - 1, S - 1], radius=radius, fill=BACKDROP)

    left = left_page()
    draw.polygon(left, fill=PAGE_LEFT)
    # The right page sits on top in the spine overlap, exactly as in the SVG.
    draw.polygon(mirror(left), fill=PAGE_RIGHT)

    # Spine: a vertical rule at the centre, 2/64 units wide.
    half = px(1)
    draw.rectangle([S / 2 - half, px(21), S / 2 + half, px(48)], fill=SPINE)

    return canvas.resize((SIZE, SIZE), Image.LANCZOS)


def main() -> None:
    here = Path(__file__).resolve().parent.parent
    out_dir = here / "assets"
    out_dir.mkdir(exist_ok=True)

    icon = build()
    target = out_dir / "icon-180.png"
    icon.save(target, "PNG", optimize=True)
    print(f"wrote {target} ({target.stat().st_size} bytes, {icon.width}x{icon.height})")


if __name__ == "__main__":
    main()
