"""Flowfit brand assets from one source: the Arrow F.
Writes the SVG sources next to this file, the PNGs Capacitor uses into assets/ and the notification icon.
Run from the repo root:  python3 art/brand/make_brand.py   (needs rsvg-convert and Pillow)

The F sits on a triangular grid: 12 units wide, 12 rows, only 30 and 60 degree angles, one corner radius.
Rules: soft light on the edges only (never a border line); light on dark, plain black on lime or white."""
import math, pathlib, subprocess
from PIL import Image

HERE = pathlib.Path(__file__).parent
OUT = pathlib.Path('assets')
ROW = math.sqrt(3) / 2
F = [(x, r * ROW) for x, r in ((0, 0), (12, 0), (10, 4), (5, 4), (11, 8), (8, 8), (6, 12))]
RADIUS = 1 / 3
CENTRE = (5.965686, 4.347108)  # balance point: halfway between the box centre and the centre of mass
LIME, BLACK = '#DCF25B', '#0A0A0A'


def mark(u, cx=512.0, cy=512.0):
    """The F as a path, u pixels to a unit, balanced on (cx, cy)."""
    pts = [(cx + (x - CENTRE[0]) * u, cy + (y - CENTRE[1]) * u) for x, y in F]
    out = ''
    for i, p in enumerate(pts):
        a, b = pts[i - 1], pts[(i + 1) % len(pts)]
        ua, ub = (a[0] - p[0], a[1] - p[1]), (b[0] - p[0], b[1] - p[1])
        la, lb = math.hypot(*ua), math.hypot(*ub)
        ua, ub = (ua[0] / la, ua[1] / la), (ub[0] / lb, ub[1] / lb)
        turn = (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])
        t = RADIUS * u / math.tan(math.acos(ua[0] * ub[0] + ua[1] * ub[1]) / 2)
        q, w = (p[0] + ua[0] * t, p[1] + ua[1] * t), (p[0] + ub[0] * t, p[1] + ub[1] * t)
        r = RADIUS * u
        out += f"{'L' if out else 'M'}{q[0]:.2f} {q[1]:.2f}A{r:.2f} {r:.2f} 0 0 {1 if turn > 0 else 0} {w[0]:.2f} {w[1]:.2f}"
    return out + 'Z'


def lit(u):
    """Lime F with soft light coming in from its edges, strongest at the top left. Returns (body, defs)."""
    p = mark(u)
    at = lambda x, y: (512 + (x - CENTRE[0]) * u, 512 + (y - CENTRE[1]) * u)
    (x1, y1), (x2, y2) = at(.6, 0), at(9, 8.7)
    g = f'gradientUnits="userSpaceOnUse" x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}"'
    blur = lambda n, v: (f'<filter id="{n}" filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">'
                         f'<feGaussianBlur stdDeviation="{v * u:.2f}"/></filter>')
    defs = f"""
  <linearGradient id="face" {g}><stop offset="0" stop-color="#D9F054"/><stop offset=".5" stop-color="#D2EB48"/><stop offset="1" stop-color="#B9D62C"/></linearGradient>
  <linearGradient id="fall" {g}><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".8"/><stop offset=".75" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity=".62"/></linearGradient>
  <mask id="dir" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024"><rect width="1024" height="1024" fill="url(#fall)"/></mask>
  <clipPath id="in"><path d="{p}"/></clipPath>
  {blur('wide', .47)}{blur('near', .167)}{blur('drop', .4)}"""
    frame = f'M-300 -300H1324V1324H-300Z{p}'
    body = f"""
  <path d="{p}" transform="translate(0 {.4 * u:.1f})" fill="#000" opacity=".5" filter="url(#drop)"/>
  <path d="{p}" fill="url(#face)"/>
  <g clip-path="url(#in)"><g mask="url(#dir)">
    <path d="{frame}" fill-rule="evenodd" fill="#F4FFB0" opacity=".95" transform="translate({.1 * u:.1f} {.133 * u:.1f})" filter="url(#wide)"/>
    <path d="{frame}" fill-rule="evenodd" fill="#FFFFF2" transform="translate({.04 * u:.1f} {.053 * u:.1f})" filter="url(#near)"/>
  </g></g>"""
    return body, defs


BG_DEFS = '<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B1D17"/><stop offset="1" stop-color="#0A0A0A"/></linearGradient>'
BG = '<rect width="1024" height="1024" fill="url(#bg)"/>'


def svg(body, defs='', size=1024, bg=None):
    fill = f'<rect width="{size}" height="{size}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">'
            f'<defs>{defs}</defs>{fill}{body}</svg>\n')


def png(name, size):
    subprocess.run(['rsvg-convert', '-w', str(size), str(HERE / f'{name}.svg'), '-o', str(OUT / f'{name}.png')], check=True)


full, full_defs = lit(50)
# adaptive icon: launchers can cut everything outside the 66/108 safe circle, which holds an F of up to 42 px a unit
front, front_defs = lit(36)
files = {
    'icon-only': svg(BG + full, BG_DEFS + full_defs),
    'icon-background': svg(BG, BG_DEFS),
    'icon-foreground': svg(front, front_defs),
    # Android 12+ launch screen icon: empty on purpose. The F first appears in the app's opening animation,
    # so it never shows as a still logo, vanishes, and animates back in.
    'splash-icon': svg('', '', 960),
}
for name, s in files.items():
    (HERE / f'{name}.svg').write_text(s)
    png(name, 960 if name == 'splash-icon' else 1024)

# full splash images (older Android): just the app's dark background, for the same reason
(HERE / 'splash.svg').write_text(svg('', '', 2732, BLACK))
png('splash', 2732)
(OUT / 'splash-dark.png').write_bytes((OUT / 'splash.png').read_bytes())

# flat marks for the web and docs
for n, c in (('mark-lime', LIME), ('mark-white', '#FFFFFF'), ('mark-dark', BLACK)):
    (HERE / f'{n}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><path d="{mark(76)}" fill="{c}"/></svg>\n')

# notification icon: Android wants one flat colour on transparent
pathlib.Path('native/android-res/drawable/ic_stat_flowfit.xml').write_text(f"""<!-- written by art/brand/make_brand.py -->
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#FFFFFFFF" android:pathData="{mark(1.75, 12, 12)}"/>
</vector>
""")

for n in ('icon-only', 'icon-background', 'splash', 'splash-dark'):
    Image.open(OUT / f'{n}.png').convert('RGB').save(OUT / f'{n}.png', optimize=True)
print('brand assets written')
print('app path (100 px a unit, centred on 700,700):', mark(100, 700, 700))
