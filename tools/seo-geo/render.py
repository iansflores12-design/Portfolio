"""Secuencia 3D de /agencia/seo-geo/ con Blender (pip install bpy).
   python3 render.py <texturas> <salida> <d|m> <inicio> <fin> [paso] [muestras]
   d = horizontal, m = vertical para móvil. Son 276 cuadros (0 a 275)."""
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
# Google Pixel 11 Pro, en centímetros: 71,9 × 152,7 × 8,4 mm y pantalla de 6,3 pulgadas
W, H, T = 7.19, 15.27, 0.84
SW, SH = 6.64, 14.75
BAR_Y = H/2 - 2.6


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


frame, _ = principled('marco mate', (0.12, 0.12, 0.124), 1, 0.4)
edge, _ = principled('canto', (0.62, 0.60, 0.57), 1, 0.2)
black, _ = principled('vidrio negro', (0.003, 0.003, 0.003), 0, 0.06, 1)
backm, bk = principled('espalda mate', (0.007, 0.007, 0.0075), 0.0, 0.5)
bk.inputs['Specular IOR Level'].default_value = 0.3
visor, _ = principled('cristal de la barra', (0.002, 0.002, 0.002), 0, 0.14)
ring, _ = principled('aro de lente', (0.05, 0.05, 0.053), 1, 0.3)
lens, _ = principled('lente', (0.001, 0.001, 0.002), 0, 0.2, 0.35)
iris, _ = principled('iris', (0.004, 0.007, 0.02), 0, 0.15, 0.4)
hole, _ = principled('hueco', (0.001, 0.001, 0.001), 0, 0.8)
flash, _ = principled('flash', (0.75, 0.72, 0.62), 0, 0.35)
led, hilight = principled('HiLight', (0.10, 0.10, 0.10), 0, 0.4)
hilight.inputs['Emission Color'].default_value = (1, 0.5, 0.07, 1)
chrome, logo = principled('logo', (0.86, 0.85, 0.83), 1, 0.16)
logo.inputs['Emission Color'].default_value = (1, 0.98, 0.94, 1)

rig = bpy.data.objects.new('rig', None); sc.collection.objects.link(rig)
body = bpy.data.objects.new('cuerpo', None); sc.collection.objects.link(body); body.parent = rig
plate('marco', W, H, 1.2, -T/2, T/2, [frame], 0.1, body)
plate('espalda', W - 0.2, H - 0.2, 1.1, -T/2 - 0.012, -T/2 + 0.1, [backm], 0.01, body)
# encendido arriba y volumen debajo, los dos a la derecha
for y, l in ((2.75, 1.0), (0.75, 2.05)):
    plate('boton', 0.09, l, 0.04, -0.13, 0.13, [frame], 0.03, body).location = (W/2 + 0.025, y, 0)
# canto inferior: USB-C, altavoz y micrófono
for x, w, h in ((0, 0.9, 0.3), (1.75, 1.25, 0.13), (-1.75, 1.25, 0.13)):
    o = plate('puerto', w, h, h/2 - 0.001, -0.01, 0.012, [hole], 0, body)
    o.rotation_euler = (math.pi/2, 0, 0); o.location = (x, -H/2, 0)

# barra de cámaras flotante: aro mate y cristal de borde a borde. Vista por detrás, +x queda a la izquierda.
BW, BH, BZ = 6.06, 2.3, 0.34
def disc(d, z0, z1, mat, x, y=0, bevel=0.0):
    o = plate('disco', d, d, d/2 - 0.001, -T/2 - z1, -T/2 - z0, [mat], bevel, body); o.location = (x, BAR_Y + y, 0); return o
o = plate('barra', BW, BH, BH/2 - 0.001, -T/2 - BZ, -T/2, [frame], 0.07, body); o.location = (0, BAR_Y, 0)
o = plate('cristal barra', BW - 0.16, BH - 0.16, BH/2 - 0.081, -T/2 - BZ - 0.012, -T/2 - BZ + 0.05, [visor], 0.02, body); o.location = (0, BAR_Y, 0)
for x, d in ((1.86, 1.36), (0.38, 1.36), (-1.02, 1.22)):
    disc(d, BZ, BZ + 0.022, ring, x, 0, 0.008)
    disc(d - 0.14, BZ, BZ + 0.026, lens, x)
    disc(d * 0.42, BZ, BZ + 0.03, iris, x)
    disc(d * 0.2, BZ, BZ + 0.033, hole, x)
# flash con el anillo HiLight de ocho LED
FX = -2.16
disc(0.34, BZ, BZ + 0.022, flash, FX, 0, 0.005)
for i in range(8):
    a = math.radians(45 * i + 22.5)
    disc(0.1, BZ, BZ + 0.02, led, FX + 0.34 * math.cos(a), 0.34 * math.sin(a))
# logo Tree extruido
polys = json.load(open(os.path.join(TEX, 'logo.json')))
cu = bpy.data.curves.new('tree', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = 0.035; cu.bevel_depth = 0.012
for pts in polys:
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
    for q, (x, y) in zip(sp.points, pts): q.co = ((x - 112.5) / 187 * 3.6, -(y - 126.5) / 187 * 3.6, 0, 1)
cu.materials.append(chrome)
tree = bpy.data.objects.new('tree', cu); sc.collection.objects.link(tree); tree.parent = body
tree.rotation_euler = (0, math.pi, 0); tree.location = (0, -1.0, -T/2 - 0.05)

m, mix, s0 = screen_mat('pantalla', ['cerrajero', 'barberia', 'perfil', 'busqueda', 'web', 'reserva', 'panel', 'ia', 'marca', 'generica', 'web', 'agro'], 0.42, 0.05)
front = bpy.data.objects.new('frente', None); sc.collection.objects.link(front); front.parent = rig
plate('cristal', W - 0.14, H - 0.14, 1.13, T/2 - 0.06, T/2 + 0.012, [black, black], 0.02, front)
plate('pantalla', SW, SH, 0.94, T/2 + 0.004, T/2 + 0.02, [black, m], 0, front)
# cámara frontal perforada en la pantalla
for d, z, mat in ((0.4, 0.024, hole), (0.2, 0.027, iris)):
    plate('frontal', d, d, d/2 - 0.001, T/2, T/2 + z, [mat], 0, front).location = (0, SH/2 - 0.5, 0)
layers, strength = [front], [s0]
for f in ('estructura', 'datos', 'ficha'):
    m, _, s = screen_mat(f, [f], 0.38, 0.09)
    o = bpy.data.objects.new(f, None); sc.collection.objects.link(o); o.parent = rig
    plate(f + ' canto', SW, SH, 0.94, -0.09, 0.0, [edge], 0.025, o)
    plate(f + ' cara', SW - 0.1, SH - 0.1, 0.89, -0.02, 0.006, [black, m], 0, o)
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


def flow(f, keys):
    """Curva continua por los puntos (Catmull-Rom): pasa por cada pose sin frenar en ella."""
    if f <= keys[0][0]: return keys[0][1]
    if f >= keys[-1][0]: return keys[-1][1]
    k = next(i for i in range(len(keys) - 1) if keys[i][0] <= f < keys[i + 1][0])
    (f0, v0), (f1, v1) = keys[k], keys[k + 1]
    slope = lambda a, b: (b[1] - a[1]) / (b[0] - a[0])
    m0 = slope(keys[k - 1], keys[k + 1]) if k else slope(keys[k], keys[k + 1])
    m1 = slope(keys[k], keys[k + 2]) if k + 2 < len(keys) else 0
    h = f1 - f0; t = (f - f0) / h
    return v0*(2*t**3 - 3*t**2 + 1) + h*m0*(t**3 - 2*t**2 + t) + v1*(3*t**2 - 2*t**3) + h*m1*(t**3 - t**2)


# cuadro en que cada pantalla empieza a sustituir a la anterior
CUTS = (22, 46, 58, 82, 94, 122, 160, 180, 204, 216, 229)
# capas mientras la IA "lee" la web: diseño, estructura, datos, ficha
BEATS = ((139, 147), (147, 153), (153, 159), (159, 166))


def pose(f):
    ex = ease(f, 140, 152) - ease(f, 159, 170)
    for k, at in enumerate(CUTS): mix[k].default_value = ease(f, at, at + 6)
    # giro: vuelta completa tras la reserva (360) y media vuelta final para enseñar el logo (540)
    ry = flow(f, [(0, -58), (12, -26), (26, 6), (42, 22), (56, -4), (70, -24), (84, -10), (98, 14), (112, 20), (118, 60), (127, 300), (134, 344), (144, 318), (156, 306), (166, 326), (176, 350), (190, 372), (204, 350), (216, 338), (230, 366), (242, 342), (252, 360), (262, 482), (275, 526)])
    rx = flow(f, [(0, 9), (20, -4), (44, 6), (68, -5), (92, 5), (110, -7), (132, 4), (152, 9), (174, -3), (196, 7), (218, -6), (242, 5), (262, 3), (275, 0)])
    rz = flow(f, [(0, -14), (22, 2), (48, -4), (74, 4), (100, -3), (122, 7), (138, 0), (166, 0), (188, 4), (212, -4), (238, 4), (260, -2), (275, 0)])
    s = flow(f, [(0, 1.02), (30, 0.95), (62, 1.0), (88, 0.94), (110, 1.12), (128, 0.92), (138, 0.93), (152, 0.84), (164, 0.88), (180, 1.02), (204, 0.94), (218, 1.06), (244, 0.95), (275, 0.98)])
    x = flow(f, [(0, 6.0), (30, 7.2), (62, 6.2), (92, 7.2), (112, 6.6), (132, 7.0), (152, 6.0), (174, 6.4), (200, 7.2), (222, 6.3), (246, 7.1), (275, 6.8)])
    y = flow(f, [(0, -0.4), (34, 0.3), (66, -0.3), (98, 0.3), (112, -0.5), (134, 0.2), (160, 0), (188, 0.3), (214, -0.3), (240, 0.3), (275, 0)])
    if MOBILE:
        x = (x - 6.6) * 0.5
        y = y - 5.5 + 0.7 * ex
        s = 0.93 + (s - 0.96) * 0.5 - 0.13 * ex
        rx += -62 * ex; rz += 28 * ex; ry += (360 - ry) * ex if 134 < f < 176 else 0
        gap, lift, opened = 2.3, 0, 4.6
    else:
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
    t = ease(f, 250, 275)
    sweep.data.energy = 1500 * t
    logo.inputs['Emission Strength'].default_value = 0.85 * ease(f, 258, 271)
    hilight.inputs['Emission Strength'].default_value = 1.6 * ease(f, 262, 273)
    sweep.location.x = rig.location.x - 16 + 11 * t


t0 = time.time()
for f in range(A, B + 1, STEP):
    sc.render.filepath = os.path.join(OUT, f'{f:03d}.png')
    if os.path.exists(sc.render.filepath): continue  # permite reanudar
    pose(f)
    bpy.ops.render.render(write_still=True)
print('TIEMPO', round(time.time() - t0, 1))
