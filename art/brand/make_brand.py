"""Flowfit brand assets: the Arrow F, always seen from the same tilted angle.
The app icon is the 3D render (3d/logo-3d.webp, made by 3d/logo3d.py). The notification icon and the flat marks are the same F as a flat shape.
Writes the SVG sources next to this file, the PNGs Capacitor uses into assets/ and the notification icon.
Run from the repo root:  python3 art/brand/make_brand.py   (needs rsvg-convert and Pillow), then  node scripts/splash-icon.mjs

The flat shape sits on a triangular grid: 12 units wide, 12 rows, only 30 and 60 degree angles, one corner radius.
Rules: soft light on the edges only (never a border line); light on dark, plain black on lime or white."""
import math, pathlib, subprocess
from PIL import Image

HERE = pathlib.Path(__file__).parent
OUT = pathlib.Path('assets')
ROW = math.sqrt(3) / 2
F = [(x - 5.966, 4.347 - r * ROW) for x, r in ((0, 0), (12, 0), (10, 4), (5, 4), (11, 8), (8, 8), (6, 12))]
RADIUS = 1 / 3
ZOOM, CENTRE = 1.03, (0.3038, -0.0293)  # keep these the same as LOGO_Z and LOGO_C in src/js/01e-logo.js
LIME, BLACK = '#DCF25B', '#0A0A0A'


def view(x, h):
    """A point of the flat F as the 3D logo's camera sees it: turned 30 degrees, from 10 degrees below."""
    y = -x / 2
    f = 42.5 / (42.5 + y * .9848078 + h * .1736482) * ZOOM
    return x * ROW * f - CENTRE[0], -(h * .9848078 - y * .1736482) * f - CENTRE[1]


def mark(u, cx=512.0, cy=512.0):
    """The F as a path, u pixels to a unit, balanced on (cx, cy)."""
    at = lambda p, d, t: '%.2f %.2f' % tuple(c + v * u for c, v in zip((cx, cy), view(p[0] + d[0] * t, p[1] + d[1] * t)))
    out = ''
    for i, p in enumerate(F):
        a, b = F[i - 1], F[(i + 1) % len(F)]
        ua, ub = [((q[0] - p[0]) / math.dist(q, p), (q[1] - p[1]) / math.dist(q, p)) for q in (a, b)]
        half = math.acos(ua[0] * ub[0] + ua[1] * ub[1]) / 2
        t = RADIUS / math.tan(half)
        q = t - 4 / 3 * math.tan((math.pi - 2 * half) / 4) * RADIUS
        out += f"{'L' if out else 'M'}{at(p, ua, t)}C{at(p, ua, q)} {at(p, ub, q)} {at(p, ub, t)}"
    return out + 'Z'


BG_DEFS = '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B1D17"/><stop offset="1" stop-color="#0A0A0A"/></linearGradient>'
BG = '<rect width="1024" height="1024" fill="url(#bg)"/>'


def svg(body, defs='', size=1024, bg=None):
    fill = f'<rect width="{size}" height="{size}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">'
            f'<defs>{defs}</defs>{fill}{body}</svg>\n')


def png(name, size):
    subprocess.run(['rsvg-convert', '-w', str(size), str(HERE / f'{name}.svg'), '-o', str(OUT / f'{name}.png')], check=True)


def render(width):
    """The 3D logo in the middle of an empty 1024 square."""
    im = Image.open(HERE / '3d' / 'logo-3d.webp').convert('RGBA')
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    sq = Image.new('RGBA', (1024, 1024))
    sq.paste(im, ((1024 - im.width) // 2, (1024 - im.height) // 2))
    return sq


# app icon: launchers can cut everything outside the 66/108 safe circle, which holds a logo of up to 510 px
(HERE / 'icon-background.svg').write_text(svg(BG, BG_DEFS))
png('icon-background', 1024)
render(490).save(OUT / 'icon-foreground.png', optimize=True)
Image.alpha_composite(Image.open(OUT / 'icon-background.png').convert('RGBA'), render(690)).convert('RGB').save(OUT / 'icon-only.png', optimize=True)
# the launch screen icon (splash-icon.png) comes from scripts/splash-icon.mjs

# full splash images (older Android): just the app's dark background
(HERE / 'splash.svg').write_text(svg('', '', 2732, BLACK))
png('splash', 2732)
(OUT / 'splash-dark.png').write_bytes((OUT / 'splash.png').read_bytes())

# flat marks for the web and docs
for n, c in (('mark-lime', LIME), ('mark-white', '#FFFFFF'), ('mark-dark', BLACK)):
    (HERE / f'{n}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><path d="{mark(76)}" fill="{c}"/></svg>\n')

# notification icon: Android wants one flat colour on transparent
pathlib.Path('native/android-res/drawable/ic_stat_flowfit.xml').write_text(f"""<!-- written by art/brand/make_brand.py -->
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#FFFFFFFF" android:pathData="{mark(1.8, 12, 12)}"/>
</vector>
""")

for n in ('icon-background', 'splash', 'splash-dark'):
    Image.open(OUT / f'{n}.png').convert('RGB').save(OUT / f'{n}.png', optimize=True)
print('brand assets written')
