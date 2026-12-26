"""Secuencia 3D de /agencia/seo-geo/ con Blender (pip install bpy).
   python3 render.py <texturas> <salida> <d|m> <inicio> <fin> [paso] [muestras]
   d = horizontal, m = vertical para móvil. Son 180 cuadros (0 a 179)."""
import bpy, bmesh, json, math, os, sys, time
import addon_utils
from mathutils import Euler

TEX, OUT, KIND, A, B = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
STEP = int(sys.argv[6]) if len(sys.argv) > 6 else 1
SAMPLES = int(sys.argv[7]) if len(sys.argv) > 7 else 48
MOBILE = KIND == 'm'
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable('cycles')
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.samples = SAMPLES
sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = 0.03
sc.cycles.use_denoising = True
sc.cycles.denoiser = 'OPENIMAGEDENOISE'
sc.cycles.max_bounces = 5
sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False
sc.cycles.denoising_quality = 'BALANCED'; sc.cycles.denoising_prefilter = 'FAST'
sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y = (720, 1440) if MOBILE else (1600, 900)
sc.render.image_settings.file_format = 'PNG'
sc.view_settings.view_transform = 'Standard'
sc.world = bpy.data.worlds.new('w')
sc.world.use_nodes = True
sc.world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)

# ---------- geometría ----------
W, H, T = 7.2, 15.14, 0.84
SW, SH = 6.84, 14.82


def outline(w, h, r, n=20):
    pts = []
    for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def plate(name, w, h, r, z0, z1, mats, bevel=0.0, parent=None):
    """Placa redondeada. mats[0] = canto y reverso, mats[1] = cara frontal con UV."""
    bm = bmesh.new()
    pts = outline(w, h, r)
    top = [bm.verts.new((x, y, z1)) for x, y in pts]
    bot = [bm.verts.new((x, y, z0)) for x, y in pts]
    front = bm.faces.new(top)
    bm.faces.new(bot[::-1])
    n = len(pts)
    for i in range(n):
        bm.faces.new((bot[i], bot[(i + 1) % n], top[(i + 1) % n], top[i])).smooth = True
    front.material_index = 1 if len(mats) > 1 else 0
    if bevel:
        edges = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6]
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=6, profile=0.6, affect='EDGES', material=0)
    uv = bm.loops.layers.uv.new()
    for f in bm.faces:
        for l in f.loops:
            l[uv].uv = (l.vert.co.x / w + 0.5, l.vert.co.y / h + 0.5)
        if abs(f.normal.z) < 0.999:
            f.smooth = True
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    ob = bpy.data.objects.new(name, me)
    sc.collection.objects.link(ob)
    ob.parent = parent
    return ob


def principled(name, color, metal, rough, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Coat Roughness'].default_value = 0.03
    return m, p


def screen_mat(name, files, rough=0.12, spec=0.5):
    """Cara emisiva. Devuelve los nodos que mezclan las imágenes y el que da la intensidad."""
    m, p = principled(name, (0.004, 0.004, 0.004), 0, rough)
    p.inputs['Specular IOR Level'].default_value = spec
    nt = m.node_tree; last = None; mixes = []
    for f in files:
        im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(TEX, f + '.png')); im.extension = 'EXTEND'
        if last is None: last = im.outputs['Color']; continue
        mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[0].default_value = 0
        nt.links.new(last, mx.inputs[6]); nt.links.new(im.outputs['Color'], mx.inputs[7])
        last = mx.outputs[2]; mixes.append(mx.inputs[0])
    nt.links.new(last, p.inputs['Emission Color'])
    p.inputs['Emission Strength'].default_value = 1
    return m, mixes, p.inputs['Emission Strength']


titan, _ = principled('titanio', (0.52, 0.505, 0.485), 1, 0.24)
edge, _ = principled('canto', (0.62, 0.60, 0.57), 1, 0.2)
black, _ = principled('vidrio negro', (0.003, 0.003, 0.003), 0, 0.06, 1)
backm, _ = principled('espalda', (0.006, 0.006, 0.0065), 0.0, 0.4, 0.0)
backm.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.3
chrome, logo = principled('logo', (0.86, 0.85, 0.83), 1, 0.16)
logo.inputs['Emission Color'].default_value = (1, 0.98, 0.94, 1)
lens, _ = principled('lente', (0.002, 0.002, 0.004), 0, 0.02, 1)

rig = bpy.data.objects.new('rig', None); sc.collection.objects.link(rig)
body = bpy.data.objects.new('cuerpo', None); sc.collection.objects.link(body); body.parent = rig
plate('marco', W, H, 1.16, -T/2, T/2, [titan], 0.17, body)
plate('espalda', W - 0.3, H - 0.3, 1.02, -T/2 - 0.012, -T/2 + 0.1, [backm], 0.01, body)
for y in (2.9, 1.2):
    plate('boton', 0.09, 1.25, 0.04, -0.12, 0.12, [titan], 0.03, body).location = (-W/2 - 0.02, y, 0)
plate('boton', 0.09, 2.0, 0.04, -0.12, 0.12, [titan], 0.03, body).location = (W/2 + 0.02, 2.2, 0)
# módulo de cámaras
plate('isla', 2.5, 4.4, 1.2, -T/2 - 0.16, -T/2, [backm], 0.05, body).location = (1.95, 4.75, 0)
for y in (5.75, 3.75):
    for r, z, mat in ((0.92, 0.26, titan), (0.78, 0.275, lens), (0.34, 0.28, black)):
        plate('lente', r*2, r*2, r - 0.001, -T/2 - z, -T/2, [mat], 0.02, body).location = (1.95, y, 0)
# logo Tree extruido
polys = json.load(open(os.path.join(TEX, 'logo.json')))
cu = bpy.data.curves.new('tree', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = 0.035; cu.bevel_depth = 0.012
for pts in polys:
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
    for q, (x, y) in zip(sp.points, pts): q.co = ((x - 112.5) / 187 * 4.1, -(y - 126.5) / 187 * 4.1, 0, 1)
cu.materials.append(chrome)
tree = bpy.data.objects.new('tree', cu); sc.collection.objects.link(tree); tree.parent = body
tree.rotation_euler = (0, math.pi, 0); tree.location = (0, -1.2, -T/2 - 0.05)

m, mix, s0 = screen_mat('pantalla', ['busqueda', 'web', 'ia'], 0.42, 0.05)
front = bpy.data.objects.new('frente', None); sc.collection.objects.link(front); front.parent = rig
plate('cristal', W - 0.24, H - 0.24, 1.05, T/2 - 0.06, T/2 + 0.012, [edge, black], 0.02, front)
plate('pantalla', SW, SH, 0.98, T/2 + 0.004, T/2 + 0.02, [black, m], 0, front)
layers, strength = [front], [s0]
for f in ('estructura', 'datos', 'ficha'):
    m, _, s = screen_mat(f, [f], 0.38, 0.09)
    o = bpy.data.objects.new(f, None); sc.collection.objects.link(o); o.parent = rig
    plate(f + ' canto', SW, SH, 0.98, -0.09, 0.0, [edge], 0.025, o)
    plate(f + ' cara', SW - 0.1, SH - 0.1, 0.93, -0.02, 0.006, [black, m], 0, o)
    layers.append(o); strength.append(s)

# ---------- luces ----------
def area(loc, sx, sy, power, target=(0, 0, 0), color=(1, 1, 1)):
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = power; l.color = color
    o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (o.location - __import__('mathutils').Vector(target)).to_track_quat('Z', 'Y').to_euler()
    o.visible_camera = False
    return o


cx = 0 if MOBILE else 6.6
boost = 1.7 if MOBILE else 1
key = area((cx - 24, 5, 9), 4, 34, 6800 * boost, (cx, 0, 0), (1, 0.97, 0.92))
area((cx + 25, 3, 2), 4, 34, 6200 * boost, (cx, 0, 0), (0.93, 0.96, 1))
area((cx, 26, 4), 22, 4, 5200, (cx, 0, 0))
area((cx, -26, 3), 22, 4, 2200, (cx, 0, 0))
sweep = area((cx, 4, 30), 5, 20, 0, (cx, 0, 0))

cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
cam.lens = 70; cam.sensor_fit = 'VERTICAL' if MOBILE else 'HORIZONTAL'; cam.sensor_width = cam.sensor_height = 36
co.location = (0, 0, 54.0 if MOBILE else 62.0)

# ---------- movimiento ----------
def ease(f, a, b):
    t = min(max((f - a) / (b - a), 0), 1)
    return t * t * t * (t * (6 * t - 15) + 10)


def track(f, keys):
    v = keys[0][1]
    for (fa, va), (fb, vb) in zip(keys, keys[1:]):
        if f >= fa: v = va + (vb - va) * ease(f, fa, fb)
    return v


BEATS = ((72, 84), (84, 96), (96, 108), (108, 120))  # diseño, estructura, datos, ficha


def pose(f):
    ex = ease(f, 56, 76) - ease(f, 121, 139)
    mix[0].default_value = ease(f, 44, 52)
    mix[1].default_value = ease(f, 124, 132)
    if MOBILE:
        rx = track(f, [(0, -16), (30, 0), (54, 0), (76, -56), (121, -58), (141, 0), (158, 0), (178, 0)])
        ry = track(f, [(0, -48), (30, 9), (54, -9), (76, 0), (121, 0), (141, 9), (158, -7), (178, -188)])
        rz = track(f, [(0, 9), (30, 0), (54, 0), (76, 30), (121, 24), (141, 0), (178, 0)])
        x = 0
        y = track(f, [(0, -5.2), (30, -5.4), (54, -5.4), (76, -5.0), (121, -5.0), (141, -5.4), (158, -5.4), (178, -4.6)])
        s = track(f, [(0, 1.04), (30, 0.98), (54, 0.98), (76, 0.76), (121, 0.76), (141, 0.98), (178, 0.98)])
        gap, lift, opened = 2.3, 0, 4.6
        rig.rotation_mode = 'XYZ'
        rot = Euler((math.radians(rx), 0, 0)).to_matrix() @ Euler((0, math.radians(ry), 0)).to_matrix() @ Euler((0, 0, math.radians(rz))).to_matrix()
    else:
        rx = track(f, [(0, 6), (30, 0), (54, 0), (76, 9), (121, 9), (141, 0), (178, 0)])
        ry = track(f, [(0, -64), (30, -14), (54, -20), (76, -50), (121, -56), (141, -16), (158, -8), (178, -196)])
        rz = track(f, [(0, -13), (30, 0), (178, 0)])
        x = track(f, [(0, 6.2), (30, 6.8), (54, 6.8), (76, 6.0), (121, 6.0), (141, 6.8), (158, 6.8), (178, 6.8)])
        y = 0
        s = track(f, [(0, 1.06), (30, 1), (54, 1), (76, 0.84), (121, 0.84), (141, 1), (178, 1)])
        gap, lift, opened = 4.5, 0.8, 1.9
        rot = Euler((math.radians(rx), 0, 0)).to_matrix() @ Euler((0, math.radians(ry), 0)).to_matrix() @ Euler((0, 0, math.radians(rz))).to_matrix()
    rig.rotation_euler = rot.to_euler(); rig.location = (x, y, 0); rig.scale = (s, s, s)
    act = [ease(f, a - 4, a + 3) - ease(f, b - 4, b + 3) for a, b in BEATS]
    shift = opened * sum(act[1:]) / 2  # la pila se abre justo encima de la capa activa
    body.location.z = (-2 * gap - shift) * ex
    for i, o in enumerate(layers):
        on = act[i]
        rest = 0 if i == 0 else 0.22 - i * 0.13
        o.location.z = rest * (1 - ex) + ((2 - i) * gap + opened * sum(act[i + 1:]) - shift) * ex
        o.location.y = lift * on * ex
        # la capa activa brilla; las demás bajan
        strength[i].default_value = 1 - 0.75 * ex * (1 - on)
        if i:
            for c in o.children: c.hide_render = ex < 0.02
    t = ease(f, 156, 179)
    sweep.data.energy = 1500 * t
    logo.inputs['Emission Strength'].default_value = 0.85 * ease(f, 166, 179)
    sweep.location.x = rig.location.x - 16 + 11 * t


t0 = time.time()
for f in range(A, B + 1, STEP):
    sc.render.filepath = os.path.join(OUT, f'{f:03d}.png')
    if os.path.exists(sc.render.filepath): continue  # permite reanudar
    pose(f)
    bpy.ops.render.render(write_still=True)
print('TIEMPO', round(time.time() - t0, 1))
