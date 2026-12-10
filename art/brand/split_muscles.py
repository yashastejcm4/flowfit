"""Split each lime-highlighted muscle picture into a grey picture + a mask of the highlight.
usage: python3 split.py <orig_dir> <out_dir>"""
import sys, colorsys, pathlib
from PIL import Image
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
(out / 'tint').mkdir(parents=True, exist_ok=True)
def ss(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
for f in sorted(src.glob('*.webp')):
    im = Image.open(f).convert('RGBA'); w, h = im.size
    base = Image.new('RGBA', (w, h)); mask = Image.new('RGB', (w, h))
    P = im.load(); B = base.load(); M = mask.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = P[x, y]
            hh, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255); hd = hh * 360
            hue = ss(35, 50, hd) * (1 - ss(105, 125, hd))
            wt = ss(0.10, 0.35, s) * hue if a else 0
            L = round(0.2126 * r + 0.7152 * g + 0.0722 * b)
            B[x, y] = tuple(round(c * (1 - wt) + L * wt) for c in (r, g, b)) + (a,)
            m = round(wt * 255); M[x, y] = (m, m, m)
    base.save(out / f.name, 'WEBP', lossless=True)
    mask.save(out / 'tint' / f.name, 'WEBP', lossless=True)
print('done')
