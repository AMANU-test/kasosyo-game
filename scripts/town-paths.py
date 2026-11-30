"""Finds where townsfolk can walk on each island picture without stepping on a building, bench or lamp.

Reads every 8-frame island strip in public/islands and compares it with scripts/bare.png, the same island with
nothing on it (rendered from islands.py's bare island). Open ground is grass or path stone that looks the same as
on the bare island in every frame, so anything built or standing there, and its shadow, is off-limits. Then it and picks up to three straight walks along the island's grid where the whole figure stays over open
ground. Writes src/data/town.json: { "<island>-<stage>": [[x0, y0, x1, y1], ...] } with feet positions in art pixels
from the top-left of a frame. Run it again whenever the islands are re-rendered:
    python3 -I scripts/town-paths.py
"""
import glob, json, os
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Only the ground under the feet and in front of the figure must be open: figures are drawn on top, so anything
# behind them (higher up the picture) is correctly hidden by the figure.
FIG_W, FIG_UP, FIG_DOWN = 18, 3, 10     # box around the feet: width, pixels above, open ground needed in front
MIN_WALK = 20                           # shorter than this and nobody is placed there: everyone keeps walking


def open_ground(rgb):
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    grass = (g > r + 12) & (g > b + 8) & (g > 70)
    stones = (r > 165) & (g > 150) & (b > 115) & (abs(r - g) < 40) & (r - b < 75)
    return grass | stones


def frames(path, blur=0):
    im = Image.open(path).convert('RGBA')
    fw = im.width // 8
    out = []
    for i in range(8):
        f = im.crop((i * fw, 0, (i + 1) * fw, im.height))
        out.append(np.asarray(f.filter(ImageFilter.BoxBlur(blur)) if blur else f).astype(int))
    return out


BARE = frames(os.path.join(ROOT, 'scripts/bare.png'))
# each picture has its own palette, so grass texture differs pixel by pixel: compare softened copies instead
BARE_SOFT = frames(os.path.join(ROOT, 'scripts/bare.png'), 2)


def inner_top(bare, h, shrink=0.8):
    """The island's flat top as a diamond (from the bare island's grass), pulled in from the rim."""
    g = open_ground(bare[..., :3].astype(np.uint8)) & (bare[..., 3] > 0)
    ys, xs = np.nonzero(g)
    left, right, top = xs.min(), xs.max(), ys.min()
    mid_y = int(np.median(ys[(xs < left + 4)]))              # left and right corners sit at the diamond's middle
    cx, cy = (left + right) / 2, mid_y
    rx, ry = (right - left) / 2 * shrink, (mid_y - top) * shrink
    yy, xx = np.mgrid[0:bare.shape[0], 0:bare.shape[1]]
    inside = np.abs(xx - cx) / rx + np.abs(yy - cy) / ry <= 1
    out = np.zeros((h, bare.shape[1]), bool)
    out[h - bare.shape[0]:] = inside
    return out


def walkable(path):
    town, soft = frames(path), frames(path, 2)
    h = town[0].shape[0]
    m = np.ones(town[0].shape[:2], bool)
    for f, fs, bare, bs in zip(town, soft, BARE, BARE_SOFT):
        # both pictures share the island's rock, so line them up at the bottom
        base, base_s = np.zeros_like(f), np.zeros_like(fs)
        base[h - bare.shape[0]:], base_s[h - bs.shape[0]:] = bare, bs
        same = np.abs(fs[..., :3] - base_s[..., :3]).sum(-1) < 40
        m &= open_ground(f[..., :3].astype(np.uint8)) & (f[..., 3] > 0) & same & (base[..., 3] > 0)
    return m & inner_top(BARE[0], h)


def clear(m, x, y):
    h, w = m.shape
    x0, x1, y0, y1 = x - FIG_W // 2, x + FIG_W // 2, y - FIG_UP, y + FIG_DOWN
    if x0 < 0 or y0 < 0 or x1 >= w or y1 >= h:
        return False
    return m[y0:y1, x0:x1].mean() > 0.93


def paths(m):
    h, w = m.shape
    found = []
    for y in range(0, h, 3):
        for x in range(0, w, 3):
            for d in (1, -1):                       # along the grid: 2 across, 1 down (or up)
                if not clear(m, x, y):
                    continue
                n = 0
                while clear(m, x + 2 * (n + 1), y + d * (n + 1)):
                    n += 1
                if n * 2 >= MIN_WALK:
                    found.append((min(n * 2, 64), x, y, x + 2 * min(n, 32), y + d * min(n, 32)))
    found.sort(reverse=True)
    # spread the walks out as far as the island allows: try wide spacing first, then closer
    for gap in (90, 64, 48, 34):
        picked = []
        for L, x0, y0, x1, y1 in found:
            mid = ((x0 + x1) / 2, (y0 + y1) / 2)
            if all(abs(mid[0] - b[0]) + 2 * abs(mid[1] - b[1]) > gap for b in (p[1] for p in picked)):
                picked.append(((x0, y0, x1, y1), mid))
            if len(picked) == 3:
                return [list(map(int, p[0])) for p in picked]
    return [list(map(int, p[0])) for p in picked]


out = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'public/islands/*-[1-4].png'))):
    name = os.path.basename(f)[:-4]
    out[name] = paths(walkable(f))
    print(name, out[name])
json.dump(out, open(os.path.join(ROOT, 'src/data/town.json'), 'w'), indent=1)
