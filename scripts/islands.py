# Three floating island towns for the game Home, one per SEDPI programme, each in four growth stages.
# Layout follows the Gemini concept pictures (square stone island, steps at the front corner); all geometry is ours.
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
# A square of side 2H, seen corner-on: the corner (-H,-H) points at the camera.
H = 2.6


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


def leaves(centre, radii, n, size, colours=('2f6b2a', '3f8a34', '57a63c', '78bd45'), parent=None):
    """A leafy crown: many small clumps on an ellipsoid, lighter towards the top."""
    c = Vector(centre)
    ball(c, [r * 0.82 for r in radii], colours[0], 2, parent=parent)
    for i in range(n):
        z = 1 - 2 * (i + 0.5) / n
        a = i * 2.39996
        d = Vector((math.sqrt(1 - z * z) * math.cos(a), math.sqrt(1 - z * z) * math.sin(a), z))
        p = c + Vector((d.x * radii[0], d.y * radii[1], d.z * radii[2]))
        level = min(len(colours) - 1, max(0, int((z + 1) / 2 * len(colours) + random.uniform(-0.7, 0.7))))
        ball(p, size * random.uniform(0.8, 1.2), colours[level], 1, parent=parent)


def bush(x, y, s=0.26, flowers=False):
    leaves((x, y, s * 0.8), (s, s, s * 0.85), 22, s * 0.36)
    if flowers:
        for i in range(6):
            a = i * 1.05
            ball((x + s * 0.8 * math.cos(a), y + s * 0.8 * math.sin(a), s * 1.15), 0.065,
                 ['ffffff', 'f36b36', 'b886b0', 'ffcf02'][i % 4], 1)


def bloom(x, y):
    for i in range(5):
        dx, dy = random.uniform(-0.18, 0.18), random.uniform(-0.18, 0.18)
        cyl((x + dx, y + dy, 0.07), 0.018, 0.14, '3f8a34', 5)
        ball((x + dx, y + dy, 0.16), 0.06, random.choice(['ffffff', 'ff7a7a', '8ab4ff', 'ffd34d']), 1)


def stone(x, y, z, sx, sy, sz):
    o = box((x, y, z), (sx, sy, sz), random.choice(['9a8a78', '8a7a6a', 'a89683', '7c6d60']))
    o.rotation_euler = (random.uniform(-.04, .04), random.uniform(-.04, .04), random.uniform(-.05, .05))
    bev = o.modifiers.new('b', 'BEVEL')
    bev.width = 0.07
    bev.segments = 1


def island():
    # grass slab, cut out at the front corner for the steps
    for (cx, cy, sx, sy) in [(0, 0.55, 2 * H, 2 * H - 1.1), (0.55, -H + 0.55, 2 * H - 1.1, 1.1)]:
        box((cx, cy, -0.11), (sx, sy, 0.22), '5f9e35')
        box((cx, cy, 0.01), (sx - 0.04, sy - 0.04, 0.04), '78b541')
    # stone columns underneath, longest at the front corner and the middle: the V shape
    step = 0.65
    n = int(2 * H / step)
    for i in range(n):
        for j in range(n):
            x, y = -H + step * (i + 0.5), -H + step * (j + 0.5)
            if x < -H + 1.1 and y < -H + 1.1:
                continue
            reach = math.hypot(x + H * 0.4, y + H * 0.4) / (H * 1.75)
            depth = 0.5 + 4.3 * max(0.0, 1 - reach) ** 1.15 + random.uniform(-0.2, 0.35)
            z = -0.22
            while depth > 0.05:
                h = min(depth, random.uniform(0.45, 0.75))
                shrink = 1.0 if z > -1.2 else (0.92 if z > -2.6 else 0.8)
                stone(x, y, z - h / 2, step * shrink * 1.02, step * shrink * 1.02, h * 0.98)
                z -= h
                depth -= h
    # grass hanging over the rim, and tufts
    for i in range(64):
        t = -H + 2 * H * (i % 16 + 0.5) / 16
        side = i // 16
        x, y = [(t, -H), (-H, t), (t, H), (H, t)][side]
        if x < -H + 1.15 and y < -H + 1.15:
            continue
        for k in range(3):
            dx, dy = random.uniform(-0.12, 0.12), random.uniform(-0.12, 0.12)
            cyl((x + dx, y + dy, -0.16), 0.0, random.uniform(0.2, 0.42), random.choice(['4e8a2c', '5f9e35', '78b541']), 5, r2=0.09)
        ball((x, y, 0.01), (0.17, 0.17, 0.09), random.choice(['5f9e35', '8cc74c']), 1)
    for _ in range(90):
        x, y = random.uniform(-H + 0.2, H - 0.2), random.uniform(-H + 0.2, H - 0.2)
        if x < -H + 1.3 and y < -H + 1.3:
            continue
        cyl((x, y, 0.08), 0.05, 0.1, random.choice(['8cc74c', '5f9e35', 'a4d65a']), 5, r2=0.0)
    # steps down to a little grass ledge, facing the corner
    c = -H + 1.1
    for i in range(5):
        d = c - 0.2 - i * 0.17
        box((d, d, -0.08 - i * 0.2), (0.24, 1.15 - i * 0.04, 0.16), ['c9b9a0', 'b3a28a'][i % 2], rz=math.radians(45))
    ledge = -H - 0.02
    box((ledge, ledge, -1.12), (0.9, 0.9, 0.18), '5f9e35', rz=math.radians(45))
    box((ledge, ledge, -1.0), (0.84, 0.84, 0.07), '84c048', rz=math.radians(45))
    stone(ledge + 0.1, ledge + 0.1, -1.55, 0.8, 0.8, 0.7)
    # cobbled path from the steps towards the middle
    for i in range(46):
        t = random.uniform(0, 1)
        d = c - 0.05 + t * 1.7
        off = random.uniform(-0.34, 0.34)
        cyl((d + off * 0.7, d - off * 0.7, 0.045), random.uniform(0.1, 0.15), 0.05,
            random.choice(['d8cbb2', 'c4b59c', 'b3a48c']), 7, rz=random.uniform(0, 3))


def tree(at, s=1.0, sway=None):
    x, y, z = at
    cyl((x, y, z + 0.3 * s), 0.12 * s, 0.62 * s, '6e4a2c', 8)
    crown = empty((x, y, z + 0.85 * s))
    leaves((x, y, z + 0.92 * s), (0.5 * s, 0.5 * s, 0.46 * s), 46, 0.15 * s, parent=crown)
    if sway is not None:
        animate(crown, lambda t, b: {'location': b['location'] + Vector((0.03 * wave(t, sway), 0, 0))})


def board(x, y):
    rz = math.radians(-45)
    for d in (-0.3, 0.3):
        box((x + d * 0.71, y - d * 0.71, 0.32), (0.09, 0.09, 0.64), '6e4a2c', rz)
    box((x, y, 0.78), (0.84, 0.1, 0.54), '9c6b3c', rz)
    for d in (-0.17, 0.17):
        box((x + d * 0.71 - 0.05, y - d * 0.71 - 0.05, 0.78), (0.27, 0.04, 0.36), 'f2e8d0', rz)


def crate(x, y, s=0.32, z=0.0):
    box((x, y, z + s / 2), (s, s, s), 'b9813f')
    box((x, y, z + s / 2), (s * 1.04, s * 0.18, s * 1.04), '8f5c34')


def planks(x, y, n=3):
    for layer in range(2):
        for i in range(n - layer):
            box((x, y + i * 0.2 + layer * 0.1, 0.1 + layer * 0.16), (1.0, 0.17, 0.15), ['d9a35c', 'c8853f'][(i + layer) % 2])


def cone(x, y):
    cyl((x, y, 0.24), 0.15, 0.4, 'f36b36', 8, r2=0.02)
    cyl((x, y, 0.25), 0.1, 0.08, 'ffffff', 8, r2=0.08)
    box((x, y, 0.05), (0.3, 0.3, 0.05), 'c64d1e')


def gable(cx, cy, z, w, d, colour, ridge, parts=2):
    """Gable roof with its triangle facing -y; parts=1 leaves the right half open."""
    for sx in (-1, 1)[:parts]:
        for row in range(5):
            t = (row + 0.5) / 5
            box((cx + sx * w / 2 * (1 - t), cy, z + 0.62 * t), (w / 9 + 0.06, d + 0.25, 0.09),
                colour if row % 2 == 0 else ridge, ry=sx * 0.86)
    box((cx, cy, z + 0.66), (0.16, d + 0.3, 0.12), ridge)


# ---------------------------------------------------------------- Usapang Pera: the money-learning tree

def usapang(stage):
    island()
    cx, cy = 0.45, 0.45
    for i in range(16):
        a = 2 * math.pi * i / 16
        box((cx + 0.8 * math.cos(a), cy + 0.8 * math.sin(a), 0.1), (0.3, 0.2, 0.16), ['b3a48c', '9a8a78'][i % 2], rz=a + 1.57)
    cyl((cx, cy, 0.06), 0.78, 0.1, '5a3a22', 16)
    crown = empty((cx, cy, 0.5))
    if stage == 1:
        cyl((cx, cy, 0.38), 0.065, 0.6, '6fae3a', 8)
        for sx in (-1, 1):
            ball((cx + sx * 0.25, cy - sx * 0.08, 0.72), (0.28, 0.16, 0.1), '9bd453', 2, parent=crown)
    else:
        g = [0, 0, 0.42, 0.7, 1.0][stage]
        h = 1.65 * g + 0.25
        cyl((cx, cy, h / 2), 0.34 * g, h, '6e4a2c', 9, r2=0.19 * g)
        for a in range(6):
            ang = a * 1.05 + 0.2
            cyl((cx + 0.4 * g * math.cos(ang), cy + 0.4 * g * math.sin(ang), 0.13), 0.12 * g, 0.75 * g, '5c3d24', 6, r2=0.03,
                rx=-math.sin(ang) * 1.2, ry=math.cos(ang) * 1.2)
        for sx, sy in [(-1, 0.2), (1, -0.2), (0.1, -1)]:
            cyl((cx + sx * 0.38 * g, cy + sy * 0.38 * g, h * 0.88), 0.1 * g, 1.0 * g, '6e4a2c', 7, ry=sx * 0.75, rx=-sy * 0.75)
        top = h + 0.5 * g
        for dx, dy, dz, r in [(0, 0, 0.35, 0.95), (-0.8, 0.1, -0.05, 0.6), (0.82, -0.05, -0.05, 0.6), (0.05, -0.65, -0.05, 0.55), (0, 0.65, 0.1, 0.6)]:
            leaves((cx + dx * g, cy + dy * g, top + dz * g), (r * g, r * g, r * g * 0.8), int(30 + 90 * r * g), 0.15 * max(g, 0.6), parent=crown)
        if stage == 4:
            for dx, dy, dz in [(-0.95, -0.5, 0.0), (-0.3, -1.12, 0.05), (0.4, -1.05, 0.35), (0.95, -0.55, 0.1), (-0.55, -0.85, 0.7), (0.15, -0.9, 0.95)]:
                ball((cx + dx, cy + dy, top + dz), (0.11, 0.11, 0.15), 'ffcf02', 2, parent=crown)
    animate(crown, lambda t, b: {'location': b['location'] + Vector((0.04 * wave(t), -0.02 * wave(t), 0))})
    bush(-1.9, -0.7, 0.25, True)
    bloom(-0.5, -1.75)
    fence((-2.45, 2.4), (0.2, 2.4), 8)
    if stage >= 2:
        bench(-1.6, 0.05, math.radians(90))
        bush(-2.0, 1.75, 0.34)
        bush(1.8, -2.0, 0.3, True)
        lamp(-2.2, 0.9)
        bloom(-1.75, -0.2)
    if stage >= 3:
        bench(0.1, -1.6, 0.0)
        lamp(1.0, -2.2)
        board(-1.35, 1.55)
        bush(2.05, 1.95, 0.4)
        bush(-0.7, 2.0, 0.28)
        fence((2.4, 2.4), (2.4, -0.3), 8)
        butterfly((-1.2, -0.9, 1.3), 0.3, 'f36b36', 0.0)
    if stage == 4:
        bush(2.05, 0.55, 0.32, True)
        bloom(1.35, -0.9)
        bloom(-1.1, 0.9)
        bloom(1.9, -1.35)
        butterfly((1.4, -1.4, 1.9), 0.25, '00aaad', 0.5)


# ---------------------------------------------------------------- KaNegosyo: a small store going up

def kanegosyo(stage):
    island()
    # dirt work yard
    for _ in range(40):
        cyl((random.uniform(-0.9, 1.2), random.uniform(-1.3, 0.1), 0.035), random.uniform(0.18, 0.34), 0.02, random.choice(['b58a5a', 'a97e50']), 9)
    x0, x1, y0, y1 = -1.2, 1.2, 0.15, 1.75
    box(((x0 + x1) / 2, (y0 + y1) / 2, 0.08), (x1 - x0 + 0.2, y1 - y0 + 0.2, 0.14), 'a89683')
    posts = [(x, y) for x in (x0, -0.4, 0.4, x1) for y in (y0, y1)]
    if stage == 1:
        for x, y in posts:
            box((x, y, 0.45), (0.13, 0.13, 0.75), '9c6230')
        box(((x0 + x1) / 2, y1, 0.8), (x1 - x0, 0.1, 0.1), 'b9813f')
        planks(-1.6, -0.9)
        planks(1.5, 0.4, 3)
        for x, y in [(0.35, -0.9), (0.75, -1.3), (-0.4, -0.5)]:
            cone(x, y)
    if stage == 2 or stage == 3:
        for x, y in posts:
            box((x, y, 0.85), (0.13, 0.13, 1.55), '9c6230')
        for z in (0.85, 1.62):
            for y in (y0, y1):
                box(((x0 + x1) / 2, y, z), (x1 - x0 + 0.1, 0.1, 0.1), 'b9813f')
            for x in (x0, x1):
                box((x, (y0 + y1) / 2, z), (0.1, y1 - y0, 0.1), 'b9813f')
        for x in (-0.8, 0.8):
            box((x, y0, 0.55), (0.08, 0.08, 1.1), '8f5c34', ry=0.7 if x < 0 else -0.7)
        planks(-1.75, -0.9)
        cone(0.4, -1.1)
        cone(0.85, -0.6)
    if stage == 2:
        for sx in (-1, 1):
            for y in (y0, (y0 + y1) / 2, y1):
                box((sx * 0.62, y, 2.02), (1.5, 0.09, 0.09), 'b9813f', ry=sx * 0.57)
        box((0, (y0 + y1) / 2, 2.43), (0.12, y1 - y0 + 0.2, 0.12), '8f5c34')
        for i in range(3):
            crate(1.6, 0.4 + i * 0.36)
    if stage == 3:
        box((0, y1 - 0.02, 0.88), (x1 - x0, 0.1, 1.45), 'e8dcc0')
        box((x0 + 0.03, (y0 + y1) / 2, 0.88), (0.1, y1 - y0, 1.45), 'e8dcc0')
        gable(0, (y0 + y1) / 2, 1.68, 2.6, y1 - y0, 'd8622e', 'b84a1e', parts=1)
        for y in (y0, y1):
            box((0.62, y, 2.02), (1.5, 0.09, 0.09), 'b9813f', ry=0.57)
    if stage == 4:
        box((0, (y0 + y1) / 2, 0.92), (x1 - x0, y1 - y0, 1.55), 'f2e8d0')
        for x in (x0, x1):
            box((x, y0, 0.9), (0.12, 0.12, 1.6), '8f5c34')
        for i, w in enumerate([2.0, 1.45, 0.9, 0.4]):
            box((0, y0 + 0.04, 1.75 + i * 0.13), (w, 0.08, 0.14), 'f2e8d0')
        gable(0, (y0 + y1) / 2, 1.68, 2.85, y1 - y0, 'd8622e', 'b84a1e')
        box((-0.72, y0 - 0.02, 0.6), (0.46, 0.08, 0.95), '6e4a2c')
        box((-0.72, y0 - 0.07, 1.22), (0.66, 0.06, 0.12), 'ffcf02')
        box((0.42, y0 - 0.02, 0.9), (1.1, 0.07, 0.62), '3d2a1c')
    if stage >= 3:
        # sari-sari counter and striped awning
        box((0.45, y0 - 0.38, 0.33), (1.25, 0.4, 0.58), 'b9813f')
        box((0.45, y0 - 0.38, 0.65), (1.36, 0.5, 0.08), 'd9a35c')
        for i in range(7):
            box((-0.15 + i * 0.2, y0 - 0.36, 1.42), (0.2, 0.66, 0.07), ['2f7fd6', 'ffffff'][i % 2], rx=0.36)
            box((-0.15 + i * 0.2, y0 - 0.69, 1.25), (0.2, 0.05, 0.13), ['2f7fd6', 'ffffff'][i % 2])
        for i, c in enumerate(['d4161d', 'ffcf02', '3f8a34', 'f36b36', '8a5882', '00aaad']):
            cyl((-0.02 + i * 0.19, y0 - 0.45, 0.81), 0.065, 0.24, c, 8)
    if stage in (2, 3):
        # tower crane with a swinging beam
        tx, ty = 1.95, 0.1
        for dx in (-0.13, 0.13):
            for dy in (-0.13, 0.13):
                box((tx + dx, ty + dy, 1.75), (0.07, 0.07, 3.5), 'e8a812')
        for i in range(7):
            box((tx, ty - 0.13, 0.3 + i * 0.48), (0.4, 0.055, 0.055), 'c98a0a', ry=0.8 if i % 2 else -0.8)
            box((tx - 0.13, ty, 0.3 + i * 0.48), (0.055, 0.4, 0.055), 'c98a0a', rx=0.8 if i % 2 else -0.8)
        box((tx, ty, 0.1), (0.7, 0.7, 0.18), '9a8a78')
        box((tx, ty, 3.6), (0.44, 0.44, 0.3), 'ffcf02')
        box((tx - 0.85, ty + 0.35, 3.75), (2.2, 0.13, 0.13), 'e8a812', rz=-0.39)
        box((tx + 0.36, ty - 0.15, 3.75), (0.55, 0.13, 0.13), 'e8a812', rz=-0.39)
        box((tx + 0.6, ty - 0.25, 3.66), (0.3, 0.3, 0.3), '5d6b7a')
        hx, hy = 0.4, 0.75
        hook = empty((hx, hy, 3.7))
        box((hx, hy, 3.3), (0.045, 0.045, 0.8), '2b2b33', parent=hook)
        box((hx, hy, 2.88), (0.95, 0.17, 0.12), 'c8853f', parent=hook)
        animate(hook, lambda t, b: {'rotation_euler': Vector((0, 0.14 * wave(t), 0))})
    for x, y in [(-0.55, -1.75), (1.65, -1.65)]:
        cone(x, y)
    for i in range(5):
        box((-1.95 + (i % 3) * 0.2, -0.15 + (i // 3) * 0.12, 0.08 + (i // 3) * 0.13), (0.18, 0.3, 0.12), 'c4502c')
    bush(-2.1, 1.0, 0.3)
    if stage >= 2:
        bush(2.1, 2.05, 0.42)
        bush(-2.05, 2.05, 0.38)
    if stage >= 3:
        crate(1.75, -0.75)
        crate(1.75, -1.12, 0.28)
        bloom(1.1, -1.9)
    if stage == 4:
        tree((2.0, 0.5, 0), 0.9, sway=0.3)
        tree((-2.0, 0.35, 0), 0.75, sway=0.7)
        bench(-1.55, -0.85, math.radians(90))
        lamp(1.9, -0.25)
        bloom(-1.4, -1.6)
        bloom(1.95, -1.7)
        butterfly((-1.1, -1.0, 1.5), 0.3, 'ffcf02', 0.2)


# ---------------------------------------------------------------- KaSosyo: a bahay kubo raised together (bayanihan)

def kubo(cx, cy, stage):
    """A nipa hut on bamboo stilts. 1: stones and stacked bamboo, 2: stilts and floor, 3: walls and thatch, 4: lived in."""
    bamboo, dark, wall, thatch, thatch2 = 'd6b25e', 'a8843a', 'e2c88c', 'c4923f', 'a8762c'
    w, d, lift = 1.7, 1.5, 0.75
    corners = [(cx + sx * w / 2, cy + sy * d / 2) for sx in (-1, 1) for sy in (-1, 1)]
    for x, y in corners + [(cx, cy - d / 2), (cx, cy + d / 2)]:
        box((x, y, 0.08), (0.3, 0.3, 0.16), random.choice(['9a8a78', '8a7a6a']))
    if stage == 1:
        for i in range(5):
            cyl((cx - 0.6 + (i % 3) * 0.13, cy - 1.25 + (i // 3) * 0.13, 0.08 + (i // 3) * 0.12), 0.07, 1.6, bamboo, 8, ry=1.5708)
        for i in range(4):
            cyl((cx + 1.15, cy - 0.2 + i * 0.16, 0.08), 0.07, 1.2, dark if i % 2 else bamboo, 8, rx=1.5708)
        return
    for x, y in corners:
        cyl((x, y, lift / 2 + 0.1), 0.085, lift + 0.2, bamboo, 8)
    box((cx, cy, lift + 0.1), (w + 0.25, d + 0.25, 0.12), 'b9813f')
    for i in range(7):
        box((cx - w / 2 - 0.05 + i * (w + 0.1) / 6, cy, lift + 0.18), (0.09, d + 0.25, 0.04), 'a8762c')
    # ladder up to the door
    for i in range(4):
        box((cx - 0.15, cy - d / 2 - 0.42 + i * 0.1, 0.18 + i * 0.19), (0.6, 0.12, 0.05), dark)
    for sx in (-1, 1):
        cyl((cx - 0.15 + sx * 0.3, cy - d / 2 - 0.27, 0.5), 0.04, 1.05, bamboo, 6, rx=-0.32)
    top = lift + 0.16
    if stage == 2:
        for x, y in corners:
            cyl((x, y, top + 0.6), 0.075, 1.2, bamboo, 8)
        for z in (top + 0.6, top + 1.18):
            for y in (cy - d / 2, cy + d / 2):
                cyl((cx, y, z), 0.05, w, bamboo, 6, ry=1.5708)
            for x in (cx - w / 2, cx + w / 2):
                cyl((x, cy, z), 0.05, d, bamboo, 6, rx=1.5708)
        return
    # woven bamboo walls with a door and windows facing the yard
    box((cx, cy, top + 0.55), (w, d, 1.1), wall)
    for i in range(9):
        box((cx - w / 2 + 0.1 + i * (w - 0.2) / 8, cy - d / 2 - 0.01, top + 0.55), (0.04, 0.03, 1.1), 'c9ad70')
    for z in (top + 0.12, top + 1.02):
        box((cx, cy - d / 2 - 0.03, z), (w + 0.06, 0.07, 0.08), dark)
    box((cx - 0.15, cy - d / 2 - 0.02, top + 0.42), (0.42, 0.06, 0.8), '6e4a2c')
    lit = 'ffd34d' if stage == 4 else '4a3a2a'
    for x in (cx + 0.5,):
        box((x, cy - d / 2 - 0.03, top + 0.62), (0.4, 0.05, 0.34), lit)
    box((cx + w / 2 + 0.02, cy, top + 0.62), (0.05, 0.4, 0.34), lit)
    # steep nipa thatch, layered
    for k in range(6):
        t = k / 6
        box((cx, cy, top + 1.1 + t * 1.0), ((w + 0.75) * (1 - t * 0.92), (d + 0.75) * (1 - t * 0.92), 0.2), thatch if k % 2 == 0 else thatch2)
    box((cx, cy, top + 2.15), (0.24, 0.24, 0.12), dark)
    if stage == 4:
        # porch, a lamp at the door, and the vegetable garden from the "Bahay Kubo" song
        box((cx - 0.15, cy - d / 2 - 0.12, top - 0.02), (w + 0.25, 0.3, 0.08), 'b9813f')
        ball((cx + 0.22, cy - d / 2 - 0.12, top + 0.95), 0.07, 'ffd34d', 1)
        for i in range(3):
            for j in range(4):
                gx, gy = cx + 1.25 + i * 0.32, cy - 1.15 + j * 0.3
                box((gx, gy, 0.05), (0.26, 0.22, 0.08), '6b4226')
                ball((gx, gy, 0.16), (0.1, 0.1, 0.09), ['3f8a34', '57a63c', 'd4161d', '8a5882'][(i + j) % 4], 1)


def kasosyo(stage):
    island()
    kubo(-0.25, 0.65, stage)
    bush(-1.95, 1.9, 0.36)
    bloom(-0.4, -1.8)
    bloom(1.2, -1.5)
    if stage >= 2:
        fence((-2.4, 0.9), (-2.4, -1.0), 6)
        bench(-1.7, -0.55, math.radians(90))
        bush(-1.25, 2.05, 0.34)
        bush(-2.05, 1.25, 0.3)
    if stage >= 3:
        bench(0.95, -1.15, 0.0)
        bush(2.05, 1.9, 0.38)
        tree((2.0, 0.6, 0), 0.8, sway=0.4)
    if stage == 4:
        tree((-2.0, 0.1, 0), 0.7, sway=0.8)
        bush(1.5, -2.0, 0.27, True)
        fence((0.4, 2.4), (2.4, 2.4), 7)
        lamp(1.0, -2.15)
        bloom(1.95, -1.55)
        bloom(-1.5, -1.5)
        butterfly((-1.7, -0.9, 1.4), 0.3, 'ffcf02', 0.25)


# ---------------------------------------------------------------- SEDPI: the welcome plaza where the tour starts

def sedpi(stage=1):
    island()
    # a small white office with a teal roof, its door facing the plaza
    ox, oy = 0.55, 1.35
    box((ox, oy, 0.75), (2.2, 1.1, 1.5), 'f4f1e8')
    box((ox, oy, 1.55), (2.35, 1.25, 0.12), '1f8a8f')
    for k in range(3):
        box((ox, oy, 1.68 + k * 0.14), (2.0 - k * 0.6, 1.0 - k * 0.25, 0.14), '27a3a8' if k % 2 == 0 else '1f8a8f')
    box((ox - 0.55, oy - 0.56, 0.5), (0.5, 0.06, 0.95), '1f6f74')
    for x in (ox + 0.25, ox + 0.85):
        box((x, oy - 0.56, 0.9), (0.42, 0.05, 0.42), '9fd8f0')
    # the six programme colours along the eaves
    for i, c in enumerate(['e81e26', 'f36b36', 'ffcf02', 'b3d334', '00aaad', '8a5882']):
        box((ox - 0.92 + i * 0.37, oy - 0.62, 1.45), (0.37, 0.05, 0.12), c)
    # a little stage where Sir Vince talks to the town, benches facing it
    sx, sy = -1.35, 0.55
    box((sx, sy, 0.15), (1.35, 1.05, 0.3), 'b9813f')
    for i in range(5):
        box((sx - 0.55 + i * 0.27, sy - 0.53, 0.15), (0.05, 0.03, 0.3), '8f5c34')
    box((sx, sy + 0.45, 0.95), (1.3, 0.1, 1.0), '1f6f74')
    box((sx, sy + 0.39, 0.98), (1.05, 0.04, 0.7), 'fdf3dc')
    for i, c in enumerate(['e81e26', 'ffcf02', '00aaad']):
        box((sx - 0.3 + i * 0.3, sy + 0.36, 1.1 - i * 0.12), (0.2, 0.03, 0.08), c)
    cyl((sx + 0.35, sy - 0.1, 0.55), 0.03, 0.55, '2b2b33', 6)
    ball((sx + 0.35, sy - 0.1, 0.86), 0.06, '2b2b33', 1)
    for i in range(2):
        bench(sx + 0.15 + i * 0.05, sy - 1.25 - i * 0.55, 0.0)
    # plaza fountain where the path meets the office
    cyl((0.25, -0.2, 0.12), 0.55, 0.24, 'c9b9a0', 12)
    cyl((0.25, -0.2, 0.2), 0.45, 0.1, '58b7e8', 12)
    cyl((0.25, -0.2, 0.42), 0.09, 0.45, 'c9b9a0', 8)
    spout = empty((0.25, -0.2, 0.7))
    ball((0.25, -0.2, 0.72), (0.14, 0.14, 0.1), '9fd8f0', 2, parent=spout)
    animate(spout, lambda t, b: {'scale': Vector((1, 1, 0.75 + 0.35 * (1 + wave(t)) / 2))})
    tree((2.0, -0.2, 0), 0.85, sway=0.3)
    tree((-2.05, 2.0, 0), 0.7, sway=0.6)
    lamp(1.25, -1.0)
    lamp(-0.55, -1.6)
    bush(2.1, 2.05, 0.34, True)
    bush(-2.15, -0.6, 0.3, True)
    bloom(1.7, -1.7)
    bloom(-1.0, 1.7)
    board(1.95, 0.9)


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


for name, fn in (('usapang', usapang), ('kanegosyo', kanegosyo), ('kasosyo', kasosyo)):
    for stage in (1, 2, 3, 4):
        build(f'{name}-{stage}', lambda fn=fn, s=stage: fn(s))
build('sedpi-1', sedpi)
build('bare', island)  # the empty island: town-paths.py compares each town against it to find open ground
print('ISLANDS DONE')
