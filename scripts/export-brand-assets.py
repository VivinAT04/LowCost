"""Regenerate checked-in brand exports with Python 3 and librsvg's rsvg-convert."""
import json
import subprocess
from pathlib import Path

BRAND = Path(__file__).resolve().parents[1] / "assets" / "brand"
geometry = json.loads((BRAND / "geometry.json").read_text())
forest, champagne, ivory = "#092B23", "#D6C49A", "#F7F5EF"


def path(name, fill):
    return f'<path fill="{fill}" fill-rule="evenodd" d="{geometry[name]}"/>'


def svg(width, height, contents, title="LowCost"):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}" role="img" aria-label="{title}"><title>{title}</title>{contents}</svg>\n'


def vector(name, image):
    (BRAND / f"{name}.svg").write_text(image)


def png(name, image, size):
    subprocess.run(
        ["rsvg-convert", "--width", str(size), "--height", str(size), "--output", str(BRAND / f"{name}.png")],
        input=image.encode(),
        check=True,
    )


def mark_at(fill, scale, x, y):
    return f'<g transform="translate({x} {y}) scale({scale})">{path("mark", fill)}</g>'


def wordmark_at(fill, x, y):
    return f'<g transform="translate({x} {y})">{path("wordmark", fill)}</g>'


for name, color in [("forest", forest), ("champagne", champagne), ("black", "#111111"), ("white", "#FFFFFF")]:
    vector(f"monogram-{name}", svg(100, 100, path("mark", color), "LowCost LC monogram"))
    vector(f"wordmark-{name}", svg(180, 38, path("wordmark", color)))

for name, color in [("light", forest), ("dark", ivory)]:
    vector(f"lockup-{name}", svg(238, 50, mark_at(color, 0.48, 0, 1) + wordmark_at(color, 57, 5)))

field = '<defs><linearGradient id="field" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#174638"/><stop offset="1" stop-color="#092B23"/></linearGradient></defs>'
background = field + '<rect width="100" height="100" fill="url(#field)"/>'
app_icon = svg(100, 100, background + mark_at(champagne, 0.75, 12.5, 12.5))
vector("app-icon-master", app_icon)
png("app-icon", app_icon, 1024)
png("android-adaptive-background", svg(100, 100, background), 1024)
png("android-adaptive-foreground", svg(100, 100, mark_at(champagne, 0.64, 18, 18)), 1024)
png("android-adaptive-monochrome", svg(100, 100, mark_at("#FFFFFF", 0.64, 18, 18)), 1024)

favicon = svg(100, 100, f'<rect width="100" height="100" rx="18" fill="{forest}"/>' + mark_at(champagne, 0.91, 4.5, 4.5))
vector("favicon", favicon)
png("favicon", favicon, 64)

for name, ink, paper in [("light", forest, ivory), ("dark", champagne, "#0B1915")]:
    png(f"splash-{name}", svg(100, 100, path("mark", ink)), 512)
    vector(f"splash-{name}-preview", svg(360, 720, f'<rect width="360" height="720" fill="{paper}"/>' + mark_at(ink, 0.9, 135, 315)))
