# Three floating island towns for the game Home, one per SEDPI programme, as animated .blend files for the
# picture-to-pixel / blender-pixel-assets renderer. Design follows a ChatGPT mockup; all geometry is ours.
#   Blender -b -P scripts/islands.py -- <blend-dir>
#   scripts/render-islands.sh <blend-dir>
import bpy, math, os, random, sys
from mathutils import Vector

OUT = sys.argv[sys.argv.index('--') + 1]
FRAMES = 8


def srgb(h):
    return tuple(((int(h[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in (0, 2, 4))


def mat(h):
    m = bpy.data.materials.get(h)
    if not m:
        m = bpy.data.materials.new(h)
        m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*srgb(h), 1)
        b.inputs['Roughness'].default_value = 0.8
    return m


def keep(o, colour, parent=None):
    o.data.materials.append(mat(colour))
    if parent:
        o.parent = parent
        o.matrix_parent_inverse = parent.matrix_world.inverted()
    return o


def box(pos, size, colour, rz=0.0, ry=0.0, rx=0.0, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    o = bpy.context.object
    o.scale = size
    o.rotation_euler = (rx, ry, rz)
    return keep(o, colour, parent)


def cyl(pos, r, h, colour, verts=10, r2=None, rx=0.0, ry=0.0, rz=0.0, parent=None):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r if r2 is None else r2, depth=h, location=pos)
    o = bpy.context.object
    o.rotation_euler = (rx, ry, rz)
    return keep(o, colour, parent)


def ball(pos, scale, colour, sub=2, parent=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1, location=pos)
    o = bpy.context.object
    o.scale = scale if hasattr(scale, '__len__') else (scale,) * 3
    return keep(o, colour, parent)


def poly(name, ring_top, z_top, ring_bot, z_bot, colour):
    n = len(ring_top)
    verts = [(x, y, z_top) for x, y in ring_top] + [(x, y, z_bot) for x, y in ring_bot]
    faces = [list(range(n)), [n + i for i in reversed(range(n))]]
    faces += [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return keep(o, colour)


def empty(pos, name='move'):
    e = bpy.data.objects.new(name, None)
    e.location = pos
    bpy.context.collection.objects.link(e)
    bpy.context.view_layer.update()
    return e


def animate(o, fn):
    """fn(t in 0..1) -> dict of attribute: value. Keyed on every frame so the loop is exact."""
    base = {k: Vector(getattr(o, k)) for k in ('location', 'rotation_euler', 'scale')}
    for f in range(1, FRAMES + 1):
        for attr, value in fn((f - 1) / FRAMES, base).items():
            setattr(o, attr, value)
            o.keyframe_insert(attr, frame=f)


def wave(t, phase=0.0):
    return math.sin(2 * math.pi * (t + phase))


# ---------------------------------------------------------------- shared island

def outline(r, n=16, jag=0.12, squash=1.0):
    return [((r + random.uniform(-jag, jag)) * math.cos(2 * math.pi * i / n),
             (r + random.uniform(-jag, jag)) * math.sin(2 * math.pi * i / n) * squash) for i in range(n)]


def rock(pos, size, colour):
    o = box(pos, size, colour, rz=random.uniform(0, 1.5), ry=random.uniform(-0.12, 0.12), rx=random.uniform(-0.12, 0.12))
    return o


def island():
    R = 3.1
    top = outline(R)
    poly('grass', top, 0.0, top, -0.28, '6cbf2f')
    poly('lawn', outline(R - 0.35), 0.03, outline(R - 0.35), 0.0, '86d136')
    poly('earth', [(x * 0.98, y * 0.98) for x, y in top], -0.28, [(x * 0.86, y * 0.86) for x, y in top], -0.85, '9b5f35')
    poly('core', [(x * 0.86, y * 0.86) for x, y in top], -0.85, [(x * 0.3, y * 0.3) for x, y in top], -2.5, '6d4a3a')
    # hanging boulders make the jagged underside
    for ring, z, size, colours in [(2.72, -0.72, 0.72, ('b4a593', '8f8377')), (2.15, -1.38, 0.76, ('9d8f80', '766a60')),
                                   (1.4, -1.98, 0.72, ('857869', '655a52')), (0.55, -2.55, 0.68, ('766a60', '554b45'))]:
        n = max(4, int(ring * 7))
        for i in range(n):
            a = 2 * math.pi * i / n + random.uniform(-0.15, 0.15)
            s = size * random.uniform(0.75, 1.15)
            rock((ring * math.cos(a), ring * math.sin(a), z + random.uniform(-0.18, 0.1)), (s, s, s * 1.15), random.choice(colours))
    # grass drips over the edge, tufts and flowers
    for i in range(26):
        a = 2 * math.pi * i / 26
        ball((R * 0.97 * math.cos(a), R * 0.97 * math.sin(a), -0.12), (0.24, 0.24, random.uniform(0.16, 0.32)), random.choice(['55a82b', '6cbf2f']), 1)
    for _ in range(40):
        a, r = random.uniform(0, 6.28), random.uniform(1.7, R - 0.2)
        ball((r * math.cos(a), r * math.sin(a), 0.07), (0.1, 0.1, 0.09), random.choice(['55a82b', '9fe044', '9fe044', 'ffffff', 'ffcf02', 'ff6f73']), 1)
    # stone steps down the front
    for i in range(4):
        box((0.15, -R - 0.04 - i * 0.13, -0.1 - i * 0.24), (0.9, 0.38, 0.17), ['e3d8c4', 'cbbfab'][i % 2])
    # paving from the steps to the middle
    for i in range(22):
        box((random.uniform(-0.55, 0.75), random.uniform(-2.8, -0.7), 0.05), (0.38, 0.32, 0.05), random.choice(['e3d8c4', 'cbbfab', 'd6c9b3']), rz=random.uniform(-0.3, 0.3))


def tree(at, s=1.0, sway=None):
    x, y, z = at
    cyl((x, y, z + 0.35 * s), 0.14 * s, 0.72 * s, '7a4a28', 8)
    crown = empty((x, y, z + 0.75 * s))
    for dx, dy, dz, r, c in [(0, 0, 0.28, 0.48, '3f9b32'), (-0.3, -0.05, 0.1, 0.33, '338028'), (0.3, 0, 0.12, 0.34, '4fb336'),
                             (0, -0.22, 0.45, 0.3, '6fc93a'), (0.02, 0.2, 0.15, 0.36, '338028'), (-0.1, -0.1, 0.65, 0.24, '8ada40')]:
        ball((x + dx * s, y + dy * s, z + (0.75 + dz) * s), r * s, c, 2, parent=crown)
    if sway is not None:
        animate(crown, lambda t, b: {'location': b['location'] + Vector((0.045 * wave(t, sway), 0, 0))})


def bench(x, y, rz=0.0):
    c, s = math.cos(rz), math.sin(rz)
    box((x, y, 0.28), (0.85, 0.3, 0.09), 'c8853f', rz)
    box((x - s * 0.16, y + c * 0.16, 0.52), (0.85, 0.08, 0.24), 'b06f30', rz)
    for d in (-0.34, 0.34):
        box((x + c * d, y + s * d, 0.13), (0.09, 0.26, 0.26), '5a3a22', rz)


def fence(p0, p1, posts=4):
    a, b = Vector((*p0, 0)), Vector((*p1, 0))
    d = b - a
    for i in range(posts):
        p = a + d * (i / (posts - 1))
        box((p.x, p.y, 0.24), (0.13, 0.13, 0.48), '8f5c34')
    mid = a + d * 0.5
    for z in (0.18, 0.35):
        box((mid.x, mid.y, z), (d.length, 0.07, 0.08), 'b9813f', rz=math.atan2(d.y, d.x))


def lamp(x, y):
    cyl((x, y, 0.6), 0.06, 1.2, '2c3e5c', 8)
    box((x, y, 1.3), (0.24, 0.24, 0.26), 'ffd94a')
    cyl((x, y, 1.5), 0.21, 0.14, '2c3e5c', 4, r2=0.02, rz=0.785)


def butterfly(centre, radius, colour, phase):
    b = empty(centre)
    for sx in (-1, 1):
        ball((centre[0] + sx * 0.11, centre[1], centre[2]), (0.12, 0.05, 0.1), colour, 1, parent=b)
    ball(centre, (0.035, 0.05, 0.11), '2b1d14', 1, parent=b)
    animate(b, lambda t, base: {'location': base['location'] + Vector((radius * wave(t, phase), 0, 0.22 * wave(t * 2, phase))),
                                'scale': Vector((0.55 + 0.45 * abs(wave(t * 2, phase)), 1, 1))})


# ---------------------------------------------------------------- the three towns

def usapang(stage):
    island()
    grow = [0.0, 0.32, 0.55, 0.78, 1.0][stage]
    # stone ring round the money-learning tree
    for i in range(14):
        a = 2 * math.pi * i / 14
        box((0.85 * math.cos(a), 0.35 + 0.85 * math.sin(a), 0.1), (0.36, 0.22, 0.2), ['cbbfab', 'a89d8c'][i % 2], rz=a + 1.57)
    cyl((0, 0.35, 0.07), 0.82, 0.1, '6b4226', 14)
    crown = empty((0, 0.35, 0.6))
    if stage == 1:
        cyl((0, 0.35, 0.45), 0.08, 0.7, '86b82a', 8)
        for sx in (-1, 1):
            ball((sx * 0.3, 0.35, 0.86), (0.33, 0.18, 0.13), '9fe044', 2, parent=crown)
    else:
        h = 2.3 * grow
        cyl((0, 0.35, h / 2), 0.42 * grow, h, '7a4a28', 9, r2=0.24 * grow)
        for a in range(5):
            ang = a * 1.256 + 0.3
            cyl((0.42 * grow * math.cos(ang), 0.35 + 0.42 * grow * math.sin(ang), 0.14), 0.14 * grow, 0.75 * grow, '6b3f22', 6, r2=0.04,
                rx=-math.sin(ang) * 1.15, ry=math.cos(ang) * 1.15)
        for sx in (-1, 1):
            cyl((sx * 0.42 * grow, 0.35, h * 0.86), 0.13 * grow, 1.1 * grow, '7a4a28', 7, ry=sx * 0.8)
        top = h + 0.35 * grow
        clumps = [(0, 0, 0.35, 1.0, '3f9b32'), (-0.95, 0, 0.0, 0.72, '338028'), (0.98, 0.05, 0.05, 0.74, '4fb336'),
                  (-0.55, -0.4, 0.55, 0.66, '6fc93a'), (0.55, -0.35, 0.65, 0.62, '4fb336'), (0.0, -0.55, 0.05, 0.62, '338028'),
                  (0.0, -0.1, 1.15, 0.66, '6fc93a'), (-0.25, -0.65, 0.95, 0.36, '8ada40'), (0.6, -0.65, 0.3, 0.34, '8ada40'),
                  (-0.9, -0.45, 0.25, 0.32, '8ada40'), (0.2, 0.55, 0.4, 0.7, '338028')]
        for dx, dy, dz, r, c in clumps:
            ball((dx * grow, 0.35 + dy * grow, top + dz * grow), r * grow, c, 2, parent=crown)
        if stage == 4:
            for dx, dz in [(-0.8, 0.1), (-0.2, 0.55), (0.55, 0.05), (0.35, 0.9), (-0.55, 0.8), (0.95, 0.35)]:
                ball((dx, -0.62, top + dz), (0.14, 0.14, 0.18), 'ffcf02', 2, parent=crown)
    animate(crown, lambda t, b: {'location': b['location'] + Vector((0.06 * wave(t), 0, 0))})
    # notice board
    for dx in (-0.32, 0.32):
        box((1.75 + dx, -0.15, 0.35), (0.1, 0.1, 0.7), '7a4a28')
    box((1.75, -0.15, 0.85), (0.92, 0.12, 0.62), 'b9813f')
    box((1.75, -0.22, 0.85), (0.72, 0.05, 0.42), 'fdf3dc')
    box((1.68, -0.25, 0.93), (0.44, 0.03, 0.08), '274b7f')
    box((1.8, -0.25, 0.78), (0.5, 0.03, 0.08), 'f8961d')
    lamp(-2.1, -0.4)
    lamp(2.35, 0.75)
    bench(-1.45, -1.35, 0.35)
    bench(1.55, -1.45, -0.35)
    tree((-1.9, 1.4, 0), 0.85, sway=0.3)
    tree((2.0, 1.75, 0), 0.65, sway=0.6)
    fence((-2.75, 0.1), (-2.3, -1.5))
    butterfly((-1.25, -0.9, 1.35), 0.35, 'f36b36', 0.0)
    if stage > 2:
        butterfly((1.15, -0.8, 2.2), 0.3, '00aaad', 0.5)


def kanegosyo():
    island()
    # ground floor already built: a small shop with its front gable
    box((0.55, 0.55, 0.7), (1.7, 1.4, 1.4), 'f4ead5')
    box((0.55, 0.55, 0.09), (1.82, 1.52, 0.18), '8f8377')
    box((0.15, -0.17, 0.52), (0.44, 0.08, 1.0), '7a4a28')
    box((0.75, -0.17, 0.85), (0.4, 0.08, 0.42), '58b7e8')
    for i, w in enumerate([1.4, 1.0, 0.6, 0.25]):
        box((0.55, 0.55, 1.48 + i * 0.16), (w, 1.4, 0.17), 'f4ead5')
    for sx in (-1, 1):
        box((0.55 + sx * 0.5, 0.55, 1.75), (1.22, 1.62, 0.13), 'e8582a', ry=sx * 0.6)
    box((0.55, 0.55, 2.12), (0.2, 1.66, 0.15), 'b93f1e')
    # second wing still a timber frame
    for x in (-1.45, -0.85, -0.25):
        for y in (0.0, 1.15):
            box((x, y, 1.05), (0.13, 0.13, 2.1), '9c6230')
    for z in (0.95, 2.05):
        for y in (0.0, 1.15):
            box((-0.85, y, z), (1.34, 0.11, 0.11), 'b9813f')
        for x in (-1.45, -0.25):
            box((x, 0.575, z), (0.11, 1.26, 0.11), 'b9813f')
    for y in (0.0, 1.15):
        box((-1.15, y, 1.5), (0.09, 0.09, 1.2), 'b9813f', ry=0.52)
        box((-1.18, y, 2.42), (0.86, 0.1, 0.1), 'b9813f', ry=-0.7)
        box((-0.52, y, 2.42), (0.86, 0.1, 0.1), 'b9813f', ry=0.7)
    box((-0.85, 0.575, 2.7), (0.11, 1.26, 0.11), 'b9813f')
    box((-0.85, 0.575, 1.02), (1.2, 1.15, 0.07), 'd9a35c')
    # sari-sari counter with a striped awning and goods
    box((1.4, -0.95, 0.34), (1.25, 0.42, 0.62), 'c8853f')
    box((1.4, -0.95, 0.68), (1.35, 0.52, 0.08), 'e0a85a')
    for x in (0.8, 2.0):
        box((x, -1.18, 0.62), (0.08, 0.08, 1.24), '7a4a28')
    for i in range(7):
        box((0.8 + i * 0.2, -0.95, 1.22), (0.2, 0.68, 0.08), ['2f7fd6', 'ffffff'][i % 2], rx=0.3)
        box((0.8 + i * 0.2, -1.29, 1.05), (0.2, 0.06, 0.14), ['2f7fd6', 'ffffff'][i % 2])
    for i, c in enumerate(['e81e26', 'ffcf02', '6cbf2f', 'f36b36', '8a5882']):
        box((0.95 + i * 0.23, -1.03, 0.82), (0.16, 0.16, 0.2), c)
    # tower crane at the back with a swinging load
    for dx in (-0.14, 0.14):
        for dy in (-0.14, 0.14):
            box((1.95 + dx, 1.35 + dy, 1.75), (0.08, 0.08, 3.5), 'f5b400')
    for i in range(7):
        box((1.95, 1.21, 0.3 + i * 0.48), (0.44, 0.06, 0.06), 'd79a00', ry=0.78 if i % 2 else -0.78)
    box((1.95, 1.35, 0.1), (0.75, 0.75, 0.2), '8f8377')
    box((1.95, 1.35, 3.58), (0.48, 0.48, 0.3), 'ffcf02')
    box((0.9, 1.05, 3.72), (2.5, 0.15, 0.15), 'f5b400', rz=0.28)
    box((2.38, 1.47, 3.72), (0.62, 0.15, 0.15), 'f5b400', rz=0.28)
    box((2.62, 1.54, 3.62), (0.34, 0.34, 0.34), '5d6b7a')
    box((1.95, 1.35, 3.95), (0.09, 0.09, 0.5), 'd79a00')
    hook = empty((-0.15, 0.75, 3.65))
    box((-0.15, 0.75, 3.18), (0.05, 0.05, 0.95), '2b2b33', parent=hook)
    box((-0.15, 0.75, 2.65), (0.9, 0.2, 0.13), 'c8853f', parent=hook)
    animate(hook, lambda t, b: {'rotation_euler': Vector((0, 0.17 * wave(t), 0))})
    # building materials and cones
    for i in range(3):
        box((-1.75, -0.95 + i * 0.2, 0.12), (1.0, 0.16, 0.16), 'e0a85a', rz=0.25)
    for i in range(2):
        box((-1.75, -0.85 + i * 0.2, 0.29), (1.0, 0.16, 0.16), 'c8853f', rz=0.25)
    for x, y in [(2.25, 0.25), (2.4, 0.55), (2.45, 0.0)]:
        box((x, y, 0.17), (0.4, 0.26, 0.24), 'c4502c', rz=0.2)
    for x, y in [(-0.75, -1.55), (-0.4, -1.85), (0.9, -1.85)]:
        cyl((x, y, 0.24), 0.17, 0.42, 'f36b36', 8, r2=0.03)
        cyl((x, y, 0.25), 0.115, 0.09, 'ffffff', 8, r2=0.09)
        box((x, y, 0.05), (0.32, 0.32, 0.06), 'c64d1e')
    ball((-0.95, -1.05, 0.25), (0.3, 0.26, 0.28), '2f7fd6', 2)
    tree((-2.2, 0.95, 0), 0.8, sway=0.2)
    tree((2.55, -0.55, 0), 0.5, sway=0.7)
    fence((1.6, -2.25), (2.55, -1.3))


def kasosyo():
    island()
    pig = empty((-0.25, 0.55, 0.0))
    cx, cy = -0.25, 0.55
    for dx in (-0.6, 0.6):
        for dy in (-0.42, 0.45):
            cyl((cx + dx, cy + dy, 0.3), 0.24, 0.6, 'e0567f', 10, parent=pig)
            cyl((cx + dx, cy + dy, 0.07), 0.25, 0.14, 'a83a60', 10, parent=pig)
    ball((cx, cy, 1.35), (1.28, 1.02, 1.0), 'f47ca0', 4, parent=pig)
    # face turned to the front
    cyl((cx, cy - 1.07, 1.25), 0.4, 0.28, 'ffa3bd', 14, rx=1.5708, parent=pig)
    for dx in (-0.15, 0.15):
        ball((cx + dx, cy - 1.23, 1.25), (0.075, 0.04, 0.13), '8f2f52', 2, parent=pig)
    for dx in (-0.5, 0.5):
        eye = ball((cx + dx, cy - 0.9, 1.68), (0.115, 0.08, 0.15), '2b1d24', 2, parent=pig)
        ball((cx + dx + 0.035, cy - 0.98, 1.74), 0.04, 'ffffff', 1, parent=eye)
        animate(eye, lambda t, b: {'scale': Vector((b['scale'].x, b['scale'].y, b['scale'].z * (0.15 if abs(t - 0.75) < 0.01 else 1)))})
        cyl((cx + dx * 1.35, cy - 0.35, 2.35), 0.32, 0.55, 'e0567f', 4, r2=0.02, ry=dx * 0.9)
        bpy.context.object.parent = pig
        bpy.context.object.matrix_parent_inverse = pig.matrix_world.inverted()
        ball((cx + dx * 1.7, cy - 0.68, 1.35), (0.14, 0.06, 0.09), 'ff5f8f', 2, parent=pig)
    # slot with a sprout growing out of it: growth, not coins
    box((cx, cy, 2.34), (0.66, 0.2, 0.07), '8f2f52', parent=pig)
    sprout = empty((cx, cy, 2.35))
    cyl((cx, cy, 2.62), 0.055, 0.52, '55a82b', 7, parent=sprout)
    for sx in (-1, 1):
        ball((cx + sx * 0.23, cy, 2.9), (0.26, 0.13, 0.12), '8ada40', 2, parent=sprout)
    animate(sprout, lambda t, b: {'rotation_euler': Vector((0, 0.2 * wave(t, 0.2), 0))})
    animate(pig, lambda t, b: {'location': b['location'] + Vector((0, 0, 0.07 * (1 + wave(t)) / 2))})
    # meeting hut with a red roof
    box((1.75, -0.35, 0.45), (0.95, 0.85, 0.9), 'f4ead5')
    for sy in (-1, 1):
        box((1.75, -0.35 + sy * 0.27, 1.12), (1.2, 0.66, 0.11), 'd63a2f', rx=-sy * 0.62)
    box((1.75, -0.35, 1.32), (1.24, 0.14, 0.11), 'a8261e')
    box((1.75, -0.8, 0.36), (0.32, 0.07, 0.66), '7a4a28')
    for dx in (-0.3, 0.3):
        box((1.75 + dx, -0.8, 0.55), (0.18, 0.06, 0.24), '58b7e8')
    # co-op flag: a ring of six people-dots in programme colours
    cyl((1.25, 1.35, 1.5), 0.06, 3.0, '9aa7b5', 8)
    ball((1.25, 1.35, 3.04), 0.1, 'ffcf02', 2)
    for i in range(4):
        seg = empty((1.38 + i * 0.27, 1.35, 2.6))
        box((1.4 + i * 0.27, 1.35, 2.6), (0.29, 0.07, 0.72), 'ffffff', parent=seg)
        if i in (1, 2):
            for k, c in enumerate(['2f7fd6', 'e81e26', 'ffcf02']):
                ball((1.4 + i * 0.27, 1.29, 2.8 - k * 0.2), 0.08, c if i == 1 else ['6cbf2f', '00aaad', '8a5882'][k], 1, parent=seg)
        animate(seg, lambda t, b, i=i: {'location': b['location'] + Vector((0, 0, 0.05 * i * wave(t, -i * 0.2)))})
    fence((0.75, -1.95), (2.35, -1.35))
    bench(-1.45, -1.4, 0.3)
    tree((-2.3, 0.15, 0), 0.95, sway=0.1)
    tree((-1.75, 1.75, 0), 0.65, sway=0.5)
    tree((2.35, 0.65, 0), 0.55, sway=0.8)
    butterfly((-1.8, -0.7, 1.5), 0.3, 'ffcf02', 0.25)


def build(name, fn):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(11)
    fn()
    scene = bpy.context.scene
    scene.frame_start, scene.frame_end = 1, FRAMES
    col = bpy.data.collections.new('Island')
    scene.collection.children.link(col)
    for o in list(scene.collection.all_objects):
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f'{name}.blend'))


for stage in (1, 2, 3, 4):
    build(f'usapang-{stage}', lambda s=stage: usapang(s))
build('kanegosyo', kanegosyo)
build('kasosyo', kasosyo)
print('ISLANDS DONE')
