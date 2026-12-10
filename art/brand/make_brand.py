"""Flowfit brand assets from one source: the F mark.
Writes the SVG sources next to this file and the PNGs Capacitor uses into assets/.
Run from the repo root:  python3 art/brand/make_brand.py   (needs rsvg-convert)"""
import pathlib, subprocess

HERE = pathlib.Path(__file__).parent
OUT = pathlib.Path('assets')

# the F: top bar with a wave-curved underside, bottom bar on the same 45 degree slant (centre of the box ~512,512)
TOP = ("M380,297 L768,297 Q792,297 775,314 L649,440 Q632,457 608,457 "
       "L486,457 C392,457 316,540 262,664 Q242,694 238,656 C248,470 282,300 380,297 Z")
BOT = ("M484,567 L666,567 Q690,567 673,584 L547,710 Q530,727 506,727 "
       "L324,727 Q300,727 317,710 L443,584 Q460,567 484,567 Z")
MARK = f'<path d="{TOP}"/><path d="{BOT}"/>'
RED = '#E4484D'


def scale_at(k, cx=512, cy=512):
    return f'translate({cx} {cy}) scale({k}) translate(-512 -512)'


BG_DEFS = """
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FF7A6B"/><stop offset="0.45" stop-color="#E4484D"/><stop offset="1" stop-color="#B42436"/>
  </linearGradient>
  <linearGradient id="band" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0" stop-color="#FFB3A8" stop-opacity="0.45"/><stop offset="1" stop-color="#FF8C80" stop-opacity="0.08"/>
  </linearGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="0.7" y2="0.7">
    <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.30"/><stop offset="0.45" stop-color="#FFFFFF" stop-opacity="0"/>
  </linearGradient>"""
BG = """
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <path d="M0,760 C240,560 560,420 1024,380 L1024,520 C620,540 300,690 0,900 Z" fill="url(#band)"/>
  <path d="M0,690 C270,470 580,330 1024,290 L1024,340 C580,385 270,520 0,750 Z" fill="#FFC2B8" opacity="0.14"/>
  <rect width="1024" height="1024" fill="url(#sheen)"/>"""

# white frosted F, for use on the red background
WHITE_DEFS = f"""
  <linearGradient id="face" x1="0.1" y1="0" x2="0.7" y2="1">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.6" stop-color="#FFF1EF"/><stop offset="1" stop-color="#FFD3CF"/>
  </linearGradient>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26"/></filter>
  <filter id="soft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <clipPath id="markclip">{MARK}</clipPath>"""
WHITE_F = f"""
    <g fill="#7A1020" opacity="0.40" filter="url(#soft)" transform="translate(10 40)">{MARK}</g>
    <g fill="#F1A7A3" transform="translate(0 14)">{MARK}</g>
    <g fill="#E58C89" transform="translate(0 22)" opacity="0.6">{MARK}</g>
    <g fill="url(#face)">{MARK}</g>
    <g clip-path="url(#markclip)">
      <g fill="none" stroke="#FFFFFF" stroke-width="14" opacity="0.9" filter="url(#soft2)" transform="translate(4 8)">{MARK}</g>
      <g fill="none" stroke="#F2B3AE" stroke-width="18" opacity="0.55" filter="url(#soft2)" transform="translate(-4 -10)">{MARK}</g>
    </g>"""

# red F with depth, for the dark splash (matches the in-app logo)
RED_DEFS = f"""
  <linearGradient id="rface" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FF8A7E"/><stop offset="0.5" stop-color="#E4484D"/><stop offset="1" stop-color="#C23440"/>
  </linearGradient>
  <filter id="rdrop" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#000" flood-opacity=".45"/></filter>
  <clipPath id="rclip">{MARK}</clipPath>"""
RED_F = f"""
    <g filter="url(#rdrop)"><g fill="#8E1C28" transform="translate(0 14)">{MARK}</g><g fill="url(#rface)">{MARK}</g></g>
    <g clip-path="url(#rclip)">
      <g fill="none" stroke="rgba(255,255,255,.55)" stroke-width="9" transform="translate(0 8)">{MARK}</g>
      <g fill="none" stroke="rgba(0,0,0,.18)" stroke-width="9" transform="translate(0 -8)">{MARK}</g>
    </g>"""


def svg(body, defs='', size=1024, bg=None):
    fill = f'<rect width="{size}" height="{size}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">'
            f'<defs>{defs}</defs>{fill}{body}</svg>\n')


files = {
    # full app icon (store / legacy launchers)
    'icon-only': svg(BG + f'<g>{WHITE_F}</g>', BG_DEFS + WHITE_DEFS),
    # adaptive icon layers: the F kept inside the 66/108 safe circle so no launcher mask cuts it
    'icon-background': svg(BG, BG_DEFS),
    'icon-foreground': svg(f'<g transform="{scale_at(0.84)}">{WHITE_F}</g>', WHITE_DEFS),
    # Android 12+ launch screen icon: left empty on purpose. The F first appears in the app's opening animation,
    # so it never shows as a still logo, vanishes, and animates back in. (RED_F is kept for a still version if ever needed.)
    'splash-icon': svg('', '', 960),
}
for name, s in files.items():
    (HERE / f'{name}.svg').write_text(s)
size = {'splash-icon': 960}
for name in files:
    subprocess.run(['rsvg-convert', '-w', str(size.get(name, 1024)), str(HERE / f'{name}.svg'), '-o', str(OUT / f'{name}.png')], check=True)

# full splash images (older Android): just the app's dark background, for the same reason as splash-icon
splash = svg('', '', 2732, '#0A0A0A')
(HERE / 'splash.svg').write_text(splash)
for n in ('splash', 'splash-dark'):
    subprocess.run(['rsvg-convert', '-w', '2732', '-b', '#0A0A0A', str(HERE / 'splash.svg'), '-o', str(OUT / f'{n}.png')], check=True)

# flat marks for the web, docs and the notification icon
for n, c in (('mark-red', RED), ('mark-white', '#FFFFFF'), ('mark-dark', '#1A1320')):
    (HERE / f'{n}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="214 277 598 470" width="598" height="470"><g fill="{c}">{MARK}</g></svg>\n')
# opaque images stay RGB like before (no alpha channel)
from PIL import Image
for n in ('icon-only', 'icon-background', 'splash', 'splash-dark'):
    Image.open(OUT / f'{n}.png').convert('RGB').save(OUT / f'{n}.png', optimize=True)
print('brand assets written')
