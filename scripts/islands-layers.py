import sys
from PIL import Image, ImageDraw
work, out = sys.argv[1], sys.argv[2]

def clear(im, seeds):
    """Knock out white sky trapped inside the crane lattice and scaffolding."""
    rgb = im.convert('RGB'); mark = (255, 0, 255)
    for p in seeds:
        if min(rgb.getpixel(p)) > 225: ImageDraw.floodfill(rgb, p, mark, thresh=26)
        else: print('seed not white', p, rgb.getpixel(p))
    a = im.getchannel('A'); al, px = a.load(), rgb.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y] == mark: al[x, y] = 0
    im.putalpha(a)

def save(im, name):
    im.save(f'{out}/{name}.webp', quality=90, method=6)
    print(name, im.size)

def split(im, box, name):
    """Cut a moving part into its own layer."""
    part = im.crop(box)
    im.paste((0, 0, 0, 0), box)
    save(part, name)

u = Image.open(f'{work}/usapang-full.png'); save(u, 'usapang')
n = Image.open(f'{work}/kanegosyo-full.png')
# any near-white left above the island is trapped sky, except the striped awning
px = n.load()
for y in range(300):
    for x in range(n.width):
        if not (340 < x < 485 and 190 < y < 300) and min(px[x, y][:3]) > 222: px[x, y] = (0, 0, 0, 0)
# hanging cable and beam become their own layer
part = Image.new('RGBA', (132, 99))
for box in [(392, 37, 420, 74), (343, 72, 469, 128)]:
    part.paste(n.crop(box), (box[0] - 338, box[1] - 37)); n.paste((0, 0, 0, 0), box)
n.paste((0, 0, 0, 0), (425, 126, 470, 135))
save(part, 'kanegosyo-beam'); save(n, 'kanegosyo')
k = Image.open(f'{work}/kasosyo-full.png')
split(k, (240, 0, 352, 56), 'kasosyo-sprout'); save(k, 'kasosyo')
