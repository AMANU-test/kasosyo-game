# Builds the four "Tree of Wisdom" growth stages as chunky flat-colour models, one .blend each,
# for the pixel-art renderer (blender-pixel-assets skill). Usage:
#   Blender -b -P scripts/plant.py -- <blend-dir>
#   Blender -b <blend-dir>/plant-N.blend --python <skill>/scripts/pixel_sprites.py -- \
#     --collection Plant --name plant-N --palette scripts/sedpi.hex --tile-width 48 --tilt 73 --saturation 1.2 --no-preview --out <sprite-dir>
import bpy, math, os, random, sys
from mathutils import Vector, Quaternion, noise

OUT = sys.argv[sys.argv.index('--') + 1]
SOIL_Z = 0.86


def srgb(h):
    return tuple(((int(h[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in (0, 2, 4))


def flat(h):
    m = bpy.data.materials.get(h)
    if not m:
        m = bpy.data.materials.new(h)
        m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*srgb(h), 1)
        b.inputs['Roughness'].default_value = 0.75
    return m


def obj(name, verts, faces, material, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.materials.append(material)
    for p in me.polygons:
        p.use_smooth = smooth
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o


def lathe(name, profile, material, seg=96):
    verts, faces = [], []
    for r, z in profile:
        for i in range(seg):
            a = 2 * math.pi * i / seg
            verts.append((r * math.cos(a), r * math.sin(a), z))
    for k in range(len(profile) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            faces.append((k * seg + i, k * seg + j, (k + 1) * seg + j, (k + 1) * seg + i))
    return obj(name, verts, faces, material)


def leaf_mesh(material):
    """One leaf along +Y, length 1: pointed tip, folded along the midrib, gently drooping."""
    rows, cols = 18, 8
    verts, faces = [], []
    for r in range(rows + 1):
        t = r / rows
        width = 0.27 * math.sin(math.pi * min(1, t ** 0.75)) ** 0.9 * (1 - 0.25 * t)
        for c in range(cols + 1):
            s = c / cols * 2 - 1
            x = s * width
            z = abs(s) * width * 0.45 - 0.22 * t * t + 0.012 * math.sin(t * 11) * abs(s)
            verts.append((x, t, z))
    for r in range(rows):
        for c in range(cols):
            a = r * (cols + 1) + c
            faces.append((a, a + 1, a + cols + 2, a + cols + 1))
    o = obj('leafproto', verts, faces, material)
    me = o.data
    bpy.data.objects.remove(o)
    return me


def place_leaf(me, pos, direction, size, roll=0.0):
    o = bpy.data.objects.new('leaf', me)
    bpy.context.collection.objects.link(o)
    o.location = pos
    q = Vector(direction).normalized().to_track_quat('Y', 'Z')
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = q @ Quaternion((0, 1, 0), roll)
    o.scale = (size, size, size)
    return o


def limb(points, r0, r1, material):
    cu = bpy.data.curves.new('limb', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = 1.0
    cu.bevel_resolution = 6
    cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(points) - 1)
    for i, p in enumerate(points):
        bp = sp.bezier_points[i]
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
        bp.radius = r0 + (r1 - r0) * i / (len(points) - 1)
    cu.materials.append(material)
    o = bpy.data.objects.new('limb', cu)
    bpy.context.collection.objects.link(o)
    return o


def jitter(v, k):
    return Vector(v) + Vector((random.uniform(-k, k), random.uniform(-k, k), random.uniform(-k, k)))


def rand_dir(up=0.2):
    a = random.uniform(0, 2 * math.pi)
    return Vector((math.cos(a), math.sin(a), random.uniform(-0.35, 0.7) + up)).normalized()


def blob(name, pos, scale, material, sub=4, rough=0.0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1, location=pos)
    o = bpy.context.object
    o.name = name
    if rough:
        for v in o.data.vertices:
            v.co *= 1 + rough * noise.noise(v.co * 2.3)
    o.scale = scale
    o.data.materials.append(material)
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def ring(name, r, z0, z1, colour):
    lathe(name, [(r - 0.03, z0), (r, z0), (r, z1), (r - 0.03, z1)], flat(colour))


def flower(at, petal, size=0.09, facing=(0, -1, 0.5)):
    n = Vector(facing).normalized()
    u = n.orthogonal().normalized()
    v = n.cross(u)
    for i in range(5):
        a = i * 2 * math.pi / 5
        p = Vector(at) + (u * math.cos(a) + v * math.sin(a)) * size
        blob('petal', p, (size * 0.75,) * 3, flat(petal), 2)
    blob('heart', Vector(at) + n * size * 0.6, (size * 0.6,) * 3, flat('ffcf02' if petal != 'ffcf02' else 'f36b36'), 2)


def butterfly(at, colour):
    p = Vector(at)
    for sx in (-1, 1):
        w = blob('wing', p + Vector((sx * 0.09, 0, 0.03)), (0.1, 0.03, 0.085), flat(colour), 2)
        w.rotation_euler = (0, sx * -0.5, 0)
        w2 = blob('wing2', p + Vector((sx * 0.07, 0, -0.07)), (0.065, 0.03, 0.055), flat('fff07a'), 2)
    blob('body', p, (0.025, 0.03, 0.11), flat('2b1d14'), 2)


def scene(stage):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(7 + stage)

    # SEDPI-coral pot: yellow rim, teal band, a dot for each of the programme colours
    lathe('saucer', [(0.001, 0.0), (0.68, 0.0), (0.74, 0.03), (0.75, 0.12), (0.66, 0.08), (0.001, 0.08)], flat('00aaad'))
    lathe('pot', [(0.001, 0.07), (0.52, 0.07), (0.69, 0.80), (0.66, 0.80), (0.001, 0.80)], flat('e81e26'))
    lathe('rim', [(0.66, 0.77), (0.79, 0.78), (0.79, 0.99), (0.69, 1.0), (0.67, 0.84)], flat('ffcf02'))
    ring('band', 0.635, 0.40, 0.55, '00aaad')
    for i in range(14):
        a = i * 2 * math.pi / 14
        c = ['8a5882', 'ffcf02', 'f36b36', 'b3d334'][i % 4]
        blob('dot', (0.665 * math.cos(a), 0.665 * math.sin(a), 0.66), (0.065, 0.065, 0.065), flat(c), 2)
    lathe('soil', [(0.001, SOIL_Z + 0.09), (0.35, SOIL_Z + 0.08), (0.68, SOIL_Z)], flat('4a2e1e'))
    for _ in range(26):
        a, r = random.uniform(0, 6.28), random.uniform(0.1, 0.6)
        blob('crumb', (r * math.cos(a), r * math.sin(a), SOIL_Z + 0.09 - r * 0.09), (0.05, 0.05, 0.035), flat(random.choice(['6b4226', '3a2416'])), 1)

    greens = [leaf_mesh(flat(c)) for c in ('2f8a3a', '4fb04a', '86a81f')]
    tender = leaf_mesh(flat('b3d334'))
    base = Vector((0, 0, SOIL_Z))

    def foliage(at, n, spread, size):
        for _ in range(n):
            d = rand_dir()
            place_leaf(random.choice(greens), Vector(at) + d * random.uniform(0, spread), d, size * random.uniform(0.8, 1.15), random.uniform(-0.5, 0.5))

    if stage == 1:
        o = blob('seed', (0.04, -0.12, SOIL_Z + 0.18), (0.28, 0.2, 0.17), flat('e8c99a'), 3)
        o.rotation_euler = (0.1, -0.35, 0.3)
        tip = Vector((-0.06, -0.1, SOIL_Z + 0.74))
        limb([Vector((0.0, -0.12, SOIL_Z + 0.28)), Vector((0.07, -0.11, SOIL_Z + 0.52)), tip], 0.055, 0.04, flat('86a81f'))
        place_leaf(tender, tip, (-1, -0.2, 0.5), 0.48, 0.2)
        place_leaf(tender, tip, (1, -0.1, 0.65), 0.44, -0.2)
        flower((0.42, -0.36, SOIL_Z + 0.12), '8a5882', 0.07)

    if stage == 2:
        pts = [base, Vector((0.07, 0, SOIL_Z + 0.45)), Vector((-0.03, 0, SOIL_Z + 0.85)), Vector((0.03, 0, SOIL_Z + 1.2))]
        limb(pts, 0.075, 0.04, flat('86a81f'))
        for i, (p, size) in enumerate([(pts[1], 0.72), (pts[2], 0.68)]):
            turn = i * 0.9 + 0.1
            for side in (0, math.pi):
                d = Vector((math.cos(turn + side), math.sin(turn + side) * 0.6, 0.45))
                place_leaf(tender if i else greens[1], p, d, size, random.uniform(-0.2, 0.2))
        flower(pts[3] + Vector((0, -0.03, 0.05)), 'f36b36', 0.12)
        flower((0.42, -0.36, SOIL_Z + 0.12), '8a5882', 0.08)
        flower((-0.44, -0.28, SOIL_Z + 0.12), 'ffffff', 0.07)

    if stage == 3:
        top = Vector((0.02, 0, SOIL_Z + 1.25))
        limb([base, Vector((-0.07, 0, SOIL_Z + 0.45)), Vector((0.07, 0.01, SOIL_Z + 0.9)), top], 0.12, 0.065, flat('8f5c34'))
        tips = [top + Vector((0, 0, 0.32))]
        limb([top, tips[0]], 0.06, 0.03, flat('8f5c34'))
        for i, h in enumerate([0.85, 1.05, 1.18, 1.22]):
            a = i * 2.4 + 0.5
            start = base + Vector((0.02, 0, h))
            end = start + Vector((math.cos(a) * 0.52, math.sin(a) * 0.38, 0.3))
            limb([start, end], 0.055, 0.025, flat('8f5c34'))
            tips.append(end)
        for t in tips:
            foliage(t, 30, 0.17, 0.38)
        for x, z, c in [(-0.45, 1.6, 'ff5a5f'), (0.35, 1.45, 'ffffff'), (0.08, 1.95, 'b886b0'), (0.55, 1.75, 'f36b36')]:
            flower((x, -0.55, SOIL_Z + z), c, 0.085)
        flower((0.42, -0.36, SOIL_Z + 0.12), '8a5882', 0.08)
        flower((-0.44, -0.28, SOIL_Z + 0.12), 'f36b36', 0.08)

    if stage == 4:
        fork = base + Vector((0.03, 0, 0.8))
        limb([base, base + Vector((-0.08, 0, 0.42)), fork], 0.2, 0.13, flat('8f5c34'))
        crown = [fork + Vector((0, 0, 1.05)), fork + Vector((0, 0, 0.7))]
        for i in range(7):
            a = i * 2.4
            reach = random.uniform(0.55, 0.78)
            end = fork + Vector((math.cos(a) * reach, math.sin(a) * reach * 0.75, random.uniform(0.4, 0.85)))
            limb([fork, end], 0.09, 0.035, flat('8f5c34'))
            crown.append(end)
        for c in crown:
            foliage(c, 52, 0.3, 0.38)
        # mangga at the front of the crown, blossoms in SEDPI colours between them
        for x, z in [(-0.68, 0.38), (-0.22, 0.2), (0.34, 0.36), (0.76, 0.6), (-0.4, 0.92), (0.24, 1.08)]:
            p = fork + Vector((x, -0.9 + abs(x) * 0.2, z))
            blob('mango', p, (0.13, 0.12, 0.18), flat('fff07a' if x < 0 else 'ffcf02'), 3)
            limb([p + Vector((0, 0, 0.16)), p + Vector((0.02, 0.15, 0.3))], 0.02, 0.02, flat('4a2e1e'))
        for x, z, c in [(-0.85, 0.82, 'ff5a5f'), (0.62, 1.05, 'ffffff'), (0.0, 0.72, 'b886b0'), (-0.12, 1.35, 'ff5a5f')]:
            flower(fork + Vector((x, -0.85, z)), c, 0.08)
        butterfly((-1.12, -0.4, SOIL_Z + 2.15), 'f36b36')
        butterfly((1.08, -0.4, SOIL_Z + 0.72), '00aaad')
        flower((0.46, -0.36, SOIL_Z + 0.12), '8a5882', 0.09)
        flower((-0.46, -0.3, SOIL_Z + 0.12), 'ffffff', 0.08)
        flower((0.05, -0.58, SOIL_Z + 0.12), 'ff5a5f', 0.08)

    col = bpy.data.collections.new('Plant')
    bpy.context.scene.collection.children.link(col)
    for o in list(bpy.context.scene.collection.all_objects):
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f'plant-{stage}.blend'))


for s in (1, 2, 3, 4):
    scene(s)
print('PLANTS DONE')
