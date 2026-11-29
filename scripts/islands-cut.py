import sys, glob
from PIL import Image, ImageDraw, ImageFilter
src, out = sys.argv[1], sys.argv[2]
names = {'7f2m8c': 'usapang', 'fyyae9': 'kanegosyo', '9mxti6': 'kasosyo'}
for f in glob.glob(src + '/*.jpeg'):
    name = next(v for k, v in names.items() if k in f)
    im = Image.open(f).convert('RGB')
    W, H = im.size
    mark = (255, 0, 255)
    fill = im.copy()
    # flood the white backdrop in from the border
    for p in [(x, y) for x in range(0, W, 32) for y in (0, H - 1)] + [(x, y) for y in range(0, H, 32) for x in (0, W - 1)]:
        if fill.getpixel(p) != mark and min(fill.getpixel(p)) > 225:
            ImageDraw.floodfill(fill, p, mark, thresh=26)
    alpha = Image.new('L', im.size, 255)
    a, px = alpha.load(), fill.load()
    for y in range(H):
        for x in range(W):
            if px[x, y] == mark: a[x, y] = 0
    alpha = alpha.filter(ImageFilter.MinFilter(3))   # shave the pale fringe
    rgba = im.convert('RGBA'); rgba.putalpha(alpha)
    box = alpha.getbbox()
    rgba = rgba.crop(box)
    rgba.save(f'{out}/{name}-full.png')
    print(name, rgba.size, box)
