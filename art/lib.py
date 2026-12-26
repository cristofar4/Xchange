# lib.py : small toolbox for the 3D art. Everything is built from code; glyph shapes come from glyph/*.png
import bpy, math, os, random, warnings
import numpy as np
from mathutils import Vector, Matrix, Euler
warnings.filterwarnings('ignore', category=DeprecationWarning)
R = math.radians; HERE = os.path.dirname(os.path.abspath(__file__)); GLYPH = HERE + '/glyph/'
def lin(h):  # '#rrggbb' -> linear
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]; return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)
def rgba(c): return (*(lin(c) if isinstance(c, str) else c), 1)

def reset(w=1024, h=1024, spp=96, alpha=False, thr=.025, bounces=9):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = thr
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = bounces; c.transmission_bounces = bounces; c.glossy_bounces = 5; c.diffuse_bounces = 3; c.transparent_max_bounces = 16; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 5
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.film_transparent = alpha; sc.view_settings.view_transform = 'Raw'
    s = sc.render.image_settings; s.file_format = 'OPEN_EXR'; s.color_mode = 'RGBA'; s.color_depth = '16'; return sc
def scene(): return bpy.context.scene
def link(o, parent=None):
    if o.name not in scene().collection.objects: scene().collection.objects.link(o)
    if parent: o.parent = parent
    return o
def empty(loc=(0, 0, 0), rot=(0, 0, 0), parent=None, scale=1): e = bpy.data.objects.new('e', None); e.location = loc; e.rotation_euler = [R(a) for a in rot]; e.scale = (scale,) * 3 if not hasattr(scale, '__len__') else scale; return link(e, parent)
def dump(name):
    im = bpy.data.images.load(f'{HERE}/exr/{name}.exr'); w, h = im.size; px = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(px); np.save(f'{HERE}/exr/{name}.npy', px.reshape(h, w, 4)[::-1].astype(np.float16)); bpy.data.images.remove(im); os.remove(f'{HERE}/exr/{name}.exr')
def render(name): sc = scene(); sc.render.filepath = f'{HERE}/exr/{name}.exr'; bpy.ops.render.render(write_still=True); dump(name); print('DONE', name, flush=True)

# ---------- node helpers ----------
class N:
    def __init__(s, tree): s.t = tree
    def __call__(s, kind, _in=None, **k):
        n = s.t.nodes.new('ShaderNode' + kind)
        for a, v in k.items(): setattr(n, a, v)
        for a, v in (_in or {}).items():
            i = n.inputs[a]
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, i)
            else: i.default_value = v
        return n
    def math(s, op, a, b=0., c=0.): return s('Math', {0: a, 1: b, 2: c}, operation=op).outputs[0]
    def map(s, v, a, b, c=0., d=1., smooth=True): return s('MapRange', {0: v, 1: a, 2: b, 3: c, 4: d}, interpolation_type='SMOOTHSTEP' if smooth else 'LINEAR').outputs[0]
    def ramp(s, v, stops):
        n = s('ValToRGB', {0: v}); e = n.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for x, (p, c) in zip(e, stops): x.position = p; x.color = rgba(c)
        return n.outputs[0]
    def mix(s, f, a, b): n = s('Mix', data_type='RGBA'); s.t.links.new(f, n.inputs[0]) if isinstance(f, bpy.types.NodeSocket) else setattr(n.inputs[0], 'default_value', f); [s.t.links.new(v, n.inputs[i]) if isinstance(v, bpy.types.NodeSocket) else setattr(n.inputs[i], 'default_value', rgba(v)) for i, v in ((6, a), (7, b))]; return n.outputs[2]
def mat(name='m'):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; return m, N(t), t.nodes['Principled BSDF']
def P(p, **k):
    names = dict(base='Base Color', metal='Metallic', rough='Roughness', ior='IOR', trans='Transmission Weight', disp='Transmission Dispersion Scale', coat='Coat Weight', coatr='Coat Roughness', emit='Emission Color', power='Emission Strength', film='Thin Film Thickness', filmi='Thin Film IOR', sss='Subsurface Weight', ssr='Subsurface Radius', sss_s='Subsurface Scale', spec='Specular IOR Level', normal='Normal', sheen='Sheen Weight', sheenc='Sheen Tint', sheenr='Sheen Roughness', tint='Specular Tint', aniso='Anisotropic', alpha='Alpha')
    for a, v in k.items():
        i = p.inputs[names[a]]
        if isinstance(v, bpy.types.NodeSocket): p.id_data.links.new(v, i)
        else: i.default_value = rgba(v) if isinstance(v, str) else (*v, 1) if a in ('base', 'emit', 'sheenc', 'tint') and len(v) == 3 else v
    return p
def solid(c, rough=.35, metal=0., coat=0., bump=0., bscale=60., **k):
    m, n, p = mat(); P(p, base=c, rough=rough, metal=metal, coat=coat, coatr=.06, **k)
    if bump: tc = n('TexCoord').outputs['Object']; no = n('TexNoise', {'Vector': tc, 'Scale': bscale, 'Detail': 6., 'Roughness': .65}); P(p, normal=n('Bump', {'Height': no.outputs[0], 'Strength': bump, 'Distance': .02}).outputs[0])
    return m
def glass(c='#ffffff', rough=.0, ior=1.45, disp=0., dens=0., dc=None, film=0., glow=None, power=0.):
    m, n, p = mat(); P(p, base=c, rough=rough, ior=ior, trans=1., disp=disp, film=film, filmi=1.35)
    if glow: P(p, emit=glow, power=power)
    if dens: v = n('VolumeAbsorption', {'Color': rgba(dc or c), 'Density': dens}); m.node_tree.links.new(v.outputs[0], m.node_tree.nodes['Material Output'].inputs['Volume'])
    return m
def neon(c, power=8.): m, n, p = mat(); P(p, base='#000000', emit=c, power=power, rough=.5); return m
def grad(axis, stops, rough=.25, metal=0., coat=.6, power=0., trans=0., lo=-1., hi=1., space='Object'):
    m, n, p = mat(); s = n('SeparateXYZ', {0: n('TexCoord').outputs[space]}); c = n.ramp(n.map(s.outputs[axis], lo, hi, smooth=False), stops); P(p, base=c, rough=rough, metal=metal, coat=coat, trans=trans)
    if power: P(p, emit=c, power=power)
    return m
def lava(base='#0b0910', hot='#b04dff', core='#f4dcff', power=16., scale=1.5, width=.035, rough=.42, metal=.75, cover=.5, seed=0., fine=True, bump=.35):
    """dark cast metal, split by glowing cracks"""
    m, n, p = mat('lava'); tc = n('Mapping', {'Vector': n('TexCoord').outputs['Object'], 'Location': (seed, seed * .7, seed * .3)}).outputs[0]
    warp = n('TexNoise', {'Vector': tc, 'Scale': scale * 2.6, 'Detail': 7., 'Roughness': .68}); w = n('VectorMath', {0: n('VectorMath', {0: warp.outputs[1], 1: (.5, .5, .5)}, operation='SUBTRACT').outputs[0], 3: .34}, operation='SCALE').outputs[0]
    v = n('VectorMath', {0: tc, 1: w}, operation='ADD').outputs[0]
    e1 = n('TexVoronoi', {'Vector': v, 'Scale': scale, 'Randomness': 1.}, feature='DISTANCE_TO_EDGE').outputs[0]
    zone = n.map(n('TexNoise', {'Vector': tc, 'Scale': scale * .8, 'Detail': 2.}).outputs[0], .5 - cover * .22, .5 + .12)
    wd = n.math('MULTIPLY', zone, width); g1 = n.map(n.math('DIVIDE', e1, n.math('ADD', wd, .0004)), 1., 0.)
    if fine:
        e2 = n('TexVoronoi', {'Vector': v, 'Scale': scale * 3.1, 'Randomness': 1.}, feature='DISTANCE_TO_EDGE').outputs[0]; near = n.map(e1, .16, .0); g2 = n.map(n.math('DIVIDE', e2, n.math('ADD', n.math('MULTIPLY', n.math('MULTIPLY', zone, near), width * .8), .0004)), 1., 0.); g1 = n.math('MAXIMUM', g1, n.math('MULTIPLY', g2, .7))
    P(p, base=base, rough=rough, metal=metal, coat=.15, coatr=.3, emit=n.ramp(g1, ((0, '#000000'), (.18, hot), (.8, hot), (1, core))), power=n.math('MULTIPLY', n.math('POWER', g1, 1.4), power))
    no = n('TexNoise', {'Vector': tc, 'Scale': 34., 'Detail': 8., 'Roughness': .7}).outputs[0]; mu = n('TexNoise', {'Vector': tc, 'Scale': 7., 'Detail': 5.}).outputs[0]
    P(p, normal=n('Bump', {'Height': n.math('ADD', n.math('MULTIPLY', no, .5), n.math('SUBTRACT', mu, n.math('MULTIPLY', g1, 1.4))), 'Strength': bump, 'Distance': .05}).outputs[0]); return m

# ---------- geometry ----------
def obj(me, m=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), smooth=True):
    o = bpy.data.objects.new('o', me); o.location = loc; o.rotation_euler = [R(a) for a in rot]
    if m: o.data.materials.append(m)
    if smooth: me.shade_smooth() if hasattr(me, 'shade_smooth') else None
    return link(o, parent)
def mesh(v, f): me = bpy.data.meshes.new('m'); me.from_pydata([tuple(map(float, a)) for a in v], [], [tuple(map(int, a)) for a in f]); me.update(); return me
def bevel(o, w=.03, s=4, angle=35): b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = s; b.limit_method = 'ANGLE'; b.angle_limit = R(angle); b.harden_normals = False; return o
def sub(o, n=2): s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = n; return o
def _prim(fn, m, parent, loc, rot, smooth, **k): fn(**k); o = bpy.context.object; o.location = loc; o.rotation_euler = [R(a) for a in rot]; o.data.materials.append(m) if m else None; o.data.shade_smooth() if smooth else None; o.parent = parent; return o
def ball(r=1, m=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), seg=64): return _prim(bpy.ops.mesh.primitive_uv_sphere_add, m, parent, loc, rot, True, radius=r, segments=seg, ring_count=seg // 2)
def box(s=(1, 1, 1), m=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), bev=.05, seg=5): o = _prim(bpy.ops.mesh.primitive_cube_add, m, parent, loc, rot, False, size=1); o.data.transform(Matrix.Diagonal((*s, 1))); bevel(o, bev, seg) if bev else None; o.data.shade_smooth(); return o
def cyl(r=1, d=1, m=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), v=128, bev=.03, seg=4): o = _prim(bpy.ops.mesh.primitive_cylinder_add, m, parent, loc, rot, False, radius=r, depth=d, vertices=v); bevel(o, bev, seg) if bev else None; o.data.shade_smooth(); return o
def ring(r=1, t=.05, m=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0)): return _prim(bpy.ops.mesh.primitive_torus_add, m, parent, loc, rot, True, major_radius=r, minor_radius=t, major_segments=160, minor_segments=24)
def plane(s=10, m=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0)): return _prim(bpy.ops.mesh.primitive_plane_add, m, parent, loc, rot, False, size=s)
def tube(pts, r=.03, m=None, parent=None, closed=False, taper=None, res=12):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.resolution_u = res; c.use_fill_caps = True; s = c.splines.new('NURBS' if len(pts) > 3 else 'POLY'); s.points.add(len(pts) - 1)
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = taper[i] if taper else 1
    s.use_endpoint_u = not closed; s.use_cyclic_u = closed; s.order_u = 4; o = bpy.data.objects.new('t', c); o.data.materials.append(m) if m else None; return link(o, parent)
def lathe(prof, m=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), n=96):
    v, f = [], []; k = len(prof)
    for i in range(n): a = 2 * math.pi * i / n; v += [(r * math.cos(a), r * math.sin(a), z) for r, z in prof]
    for i in range(n):
        for j in range(k - 1): a, b = i * k + j, ((i + 1) % n) * k + j; f.append((a, b, b + 1, a + 1))
    o = obj(mesh(v, f), m, parent, loc, rot); return o

from PIL import Image
from skimage import measure
from scipy import ndimage as ndi
def mask(id, n=512, blur=2.): a = Image.open(f'{GLYPH}{id}.png').convert('L').resize((n, n), Image.LANCZOS); return ndi.gaussian_filter(np.asarray(a, np.float32) / 255, blur)
def glyph(id, depth=.2, m=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), size=2., bev=.03, seg=4, src=None, tol=.35):
    """the symbol as a bevelled solid, facing -Y, `size` wide for a full tile"""
    a = np.pad(mask(id, 1024, 1.6) if src is None else src, 2); n = a.shape[0]; c = bpy.data.curves.new('g', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = depth / 2 - bev; c.bevel_depth = bev; c.bevel_resolution = seg; c.offset = -bev * .6
    for q in measure.find_contours(a, .5):
        q = measure.approximate_polygon(q, tol)[:-1]
        if len(q) < 5: continue
        s = c.splines.new('POLY'); s.points.add(len(q) - 1); s.use_cyclic_u = True
        for i, (y, x) in enumerate(q): s.points[i].co = ((x / n - .5) * size, (.5 - y / n) * size, 0, 1)
    o = bpy.data.objects.new('g', c); link(o); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    me.transform(Matrix.Rotation(R(90), 4, 'X')); o = obj(me, m, parent, loc, rot, True); e = o.modifiers.new('w', 'WEIGHTED_NORMAL'); e.keep_sharp = True; return o
def puffy(id, m=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), size=2., fat=.3, n=230, soft=1.6, grow=0., src=None):
    """the symbol blown up like a foil balloon, facing -Y"""
    a = np.pad(mask(id, n, 1.2) if src is None else src, 12); k = a.shape[0]; ins = ndi.distance_transform_edt(a > .5) ; out = ndi.distance_transform_edt(a <= .5); d = (ins - out) / n * size + grow; rr = fat
    h = np.where(d > 0, np.sqrt(np.clip(rr * rr - (rr - np.minimum(d, rr)) ** 2, 0, None)), d * 1.4); h = ndi.gaussian_filter(h, soft); step = size / n; nz = int(rr * 2.6 / step) | 1; z = (np.arange(nz) - nz // 2) * step
    vol = h[:, :, None] - np.abs(z)[None, None, :] ; vol = np.where(h[:, :, None] > 0, h[:, :, None] ** 2 - z ** 2, h[:, :, None] * .1 - z ** 2); v, f, _, _ = measure.marching_cubes(vol, 0.0)
    p = np.stack([(v[:, 1] - k / 2) * step, (v[:, 2] - nz // 2) * step, (k / 2 - v[:, 0]) * step], 1); o = obj(mesh(p, f), m, parent, loc, rot); s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 6; return o

# ---------- light and camera ----------
def aim(o, t): o.rotation_euler = (Vector(t) - Vector(o.location)).to_track_quat('-Z', 'Y').to_euler(); return o
def area(loc, to=(0, 0, 0), size=2., power=300., c='#ffffff', sy=None, cam=False):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.color = lin(c); l.size = size
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = bpy.data.objects.new('a', l); o.location = loc; link(o); o.visible_camera = cam; return aim(o, to)
def cam(loc=(0, -7, 0), to=(0, 0, 0), lens=60., fstop=None, focus=None):
    c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); o.location = loc; link(o); aim(o, to); scene().camera = o
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus if focus else to) - Vector(loc)).length
    return o
def world(stops=((0, '#05030b'), (.5, '#120a26'), (1, '#05030b')), power=1.):
    w = bpy.data.worlds.new('w'); w.use_nodes = True; scene().world = w; n = N(w.node_tree); s = n('SeparateXYZ', {0: n('TexCoord').outputs['Generated']}); bg = w.node_tree.nodes['Background']; w.node_tree.links.new(n.ramp(n.map(s.outputs[2], -1., 1., smooth=False), stops), bg.inputs[0]); bg.inputs[1].default_value = power; return w
def backdrop(stops, loc=(0, 6, 0), size=26, power=1., center=(0., 0.), r=.5):
    """a big soft glow behind everything: three bell curves on top of each other, so no edge can show. stops = core, middle, outer, dark"""
    m = bpy.data.materials.new('bd'); m.use_nodes = True; t = m.node_tree; n = N(t); [t.nodes.remove(x) for x in list(t.nodes) if x.type == 'BSDF_PRINCIPLED']; col = [lin(c) for _, c in stops]
    s = n('SeparateXYZ', {0: n('TexCoord').outputs['Generated']}); dx = n.math('SUBTRACT', s.outputs[0], .5 + center[0]); dy = n.math('SUBTRACT', s.outputs[1], .5 + center[1]); d2 = n.math('ADD', n.math('MULTIPLY', dx, dx), n.math('MULTIPLY', dy, dy)); tot = None
    for c, w, k in ((col[0], .30, .62), (col[1], .62, .8), (col[2], 1.25, 1.)):
        g = n.math('MULTIPLY', n.math('EXPONENT', n.math('MULTIPLY', d2, -1 / (2 * (r * w) ** 2))), k); v = n('VectorMath', {0: c, 3: g}, operation='SCALE').outputs[0]; tot = v if tot is None else n('VectorMath', {0: tot, 1: v}, operation='ADD').outputs[0]
    e = n('Emission', {0: n('VectorMath', {0: tot, 1: col[3]}, operation='ADD').outputs[0], 1: power}); t.links.new(e.outputs[0], t.nodes['Material Output'].inputs[0]); o = plane(size, m, None, loc, (90, 0, 0)); o.visible_shadow = False; return o
def point(loc, power=60, c='#c98bff', soft=.3, parent=None): l = bpy.data.lights.new('p', 'POINT'); l.energy = power; l.color = lin(c); l.shadow_soft_size = soft; o = bpy.data.objects.new('p', l); o.location = loc; o.visible_camera = o.visible_transmission = o.visible_glossy = False; return link(o, parent)
def sparks(n=60, box_=((-3, -2, -2), (3, 3, 3)), c='#c77dff', power=30., r=(.006, .03), seed=1):
    rnd = random.Random(seed); m = neon(c, power); base = bpy.data.meshes.new('sp'); import bmesh; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=2, radius=1); b.to_mesh(base); b.free(); base.materials.append(m)
    for _ in range(n): o = bpy.data.objects.new('sp', base); o.location = [rnd.uniform(a, b) for a, b in zip(*box_)]; s = r[0] + (r[1] - r[0]) * rnd.random() ** 3; o.scale = (s, s, s); link(o)
def fog(size=12, dens=.02, c='#8a4dff', loc=(0, 0, 0), aniso=.3):
    m = bpy.data.materials.new('f'); m.use_nodes = True; t = m.node_tree; [t.nodes.remove(x) for x in list(t.nodes) if x.type == 'BSDF_PRINCIPLED']; n = N(t); v = n('VolumeScatter', {'Color': rgba(c), 'Density': dens, 'Anisotropy': aniso}); t.links.new(v.outputs[0], t.nodes['Material Output'].inputs['Volume']); return box((size,) * 3, m, None, loc, bev=0)
def coin(id, body=None, sym=None, rim=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), t=.2, k=1.36, hole=False):
    """radius 1, facing -Y"""
    e = empty(loc, rot, parent); body = body or lava(); sym = sym or neon('#a54dff', 5.); n = 220; pr = [(0, -t * .34), (.8, -t * .34), (.835, -t * .42), (.86, -t * .5), (.975, -t * .5), (1., -t * .38), (1., t * .38), (.975, t * .5), (.86, t * .5), (.835, t * .42), (.8, t * .34), (0, t * .34)]
    c = lathe(pr, body, e, rot=(90, 0, 0), n=n); bevel(c, .008, 2, 20)
    if rim: ring(.918, .012, rim, e, (0, -t * .5, 0), (90, 0, 0))
    glyph(id, t * 1.1, sym, e, (0, 0, 0), size=k, bev=.012); return e
