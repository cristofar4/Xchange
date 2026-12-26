# art.py id [id ...] [--spp N] [--size N] : the twelve coin worlds
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0]); from lib import *
ids = [a for a in sys.argv[1:] if not a.startswith('--') and not a.isdigit()]; opt = lambda n, d: int(sys.argv[sys.argv.index('--' + n) + 1]) if '--' + n in sys.argv else d
SPP, SIZE = opt('spp', 96), opt('size', 1024)
def btc():
    world(((0, '#07030f'), (.5, '#1a0b3a'), (1, '#0a0518')), .8); backdrop(((0, '#9a3dff'), (.3, '#5a16c8'), (.65, '#1a0740'), (1, '#04020a')), (0, 7, .5), 20, 1.15, r=.17)
    rock = lava('#07060b', '#8a24ff', '#e9c6ff', 9., 1.15, .036, .55, .55, .62, 3.1, bump=.6); g = plane(1, None, None, (0, 0, -1.02)); g.data = bpy.data.meshes.new('g'); n = 150; v = [((i / n - .5) * 14, (j / n - .35) * 14, 0) for j in range(n + 1) for i in range(n + 1)]; f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]; g.data = mesh(v, f); g.data.materials.append(rock)
    t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = .9; t.noise_depth = 5; d = g.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = .5; d.mid_level = .55; g.data.shade_smooth()
    e = coin('btc', lava('#0c0a12', '#9a2cff', '#eccbff', 11., 1.25, .04, .36, .85, .6, 1.7), neon('#a236ff', 2.6), neon('#8b2bff', 1.6), loc=(0, 0, .12), rot=(4, -9, -27), t=.24, k=1.42); e.scale = (1.12,) * 3
    area((-3.2, -2.4, 2.6), power=420, size=1.6, c='#ff4fd0'); area((3.6, -1.2, 1.8), power=520, size=1.4, c='#6c5bff'); area((0, -4, 3.5), power=140, size=2.5, c='#d8c8ff'); sparks(120, ((-2.6, -2.4, -1), (2.6, 2.5, 2.6)), '#c86bff', 9, (.005, .024)); cam((0, -7.4, .35), (0, 0, .02), 72, 2.2, (0, -.4, 0))
def eth():
    world(((0, '#05030d'), (.5, '#1b1050'), (1, '#0b0726')), .9); backdrop(((0, '#6a55ff'), (.3, '#3c1fd0'), (.65, '#140a42'), (1, '#04020a')), (0, 7, .4), 20, 1.25, r=.17)
    e = empty((0, 0, .12), (0, 0, 33)); a = .92
    def pyr(z0, z1, s, m, k=.0):
        v = [(s, 0, z0), (0, s, z0), (-s, 0, z0), (0, -s, z0), (0, 0, z1), (0, 0, z0 + k)]; q = [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)]; q = q if z1 > z0 else [t[::-1] for t in q]; o = obj(mesh(v, q), m, e, smooth=False); return bevel(o, .018, 3, 5)
    G = glass('#e9e2ff', .0, 1.62, .35, .55, '#8f6bff'); pyr(.02, 1.42, a, G, -.28); pyr(-.44, -1.32, a, G, .16) ; core = neon('#a98cff', 2.6); obj(mesh([(.2, 0, .3), (0, .2, .3), (-.2, 0, .3), (0, -.2, .3), (0, 0, 1.0), (0, 0, .02)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)]), core, e, smooth=False); obj(mesh([(.12, 0, -.62), (0, .12, -.62), (-.12, 0, -.62), (0, -.12, -.62), (0, 0, -.5), (0, 0, -1.0)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)]), core, e, smooth=False)
    dk = solid('#0a0714', .18, .3, 1.); cyl(1.5, .16, dk, None, (0, 0, -1.72), bev=.05); cyl(1.05, .16, dk, None, (0, 0, -1.56), bev=.05); ring(1.27, .016, neon('#7a45ff', 7.), None, (0, 0, -1.63)); ring(.82, .012, neon('#a98cff', 5.), None, (0, 0, -1.475)); plane(40, solid('#07040f', .16, .2, 1.), None, (0, 0, -1.8))
    rnd = random.Random(5)
    for i in range(16): t = rnd.random() * 6.28; r = rnd.uniform(1.2, 2.3); s = rnd.uniform(.04, .15); o = obj(mesh([(1, 0, 0), (0, 1, 0), (-1, 0, 0), (0, -1, 0), (0, 0, 1.6), (0, 0, -1.6)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)]), glass('#d9ceff', 0, 1.6, .3, 0, glow='#7a4dff', power=.5), None, (r * math.cos(t), r * math.sin(t) * .8, rnd.uniform(-1, 1.5)), (rnd.random() * 90, rnd.random() * 90, 0), False); o.scale = (s,) * 3
    area((-3, -2.6, 2.4), power=560, size=1.2, c='#ff5ad2'); area((3.2, -1.8, 2.2), power=640, size=1.2, c='#5f8bff'); area((0, 3.2, 2.4), power=500, size=2.4, c='#b48cff'); sparks(70, ((-2.6, -2, -1.6), (2.6, 2.5, 2.4)), '#a890ff', 7, (.005, .02)); cam((0, -7.6, .5), (0, 0, -.12), 68, 2.8, (0, -.6, 0))

def bg(a='#8a2dff', b='#4a14b8', c='#160640', p=1.1, z=.4, r=.17, w=.8): world(((0, '#05030b'), (.5, c), (1, '#07041a')), w); backdrop(((0, a), (.3, b), (.65, c), (1, '#04020a')), (0, 7, z), 20, p, r=r)
def rim(l='#ff4fd0', r='#6c5bff', pl=420, pr=520, top=120): area((-3.2, -2.2, 2.5), power=pl, size=1.4, c=l); area((3.5, -1.4, 2.), power=pr, size=1.4, c=r); area((0, -4.2, 3.6), power=top, size=2.6, c='#ded0ff')
def floor(z=-1.5, rough=.16, c='#07040f'): return plane(40, solid(c, rough, .2, 1.), None, (0, 0, z))
def sol():
    bg('#5a35ff', '#2f12c0', '#0d0838', 1.1); e = empty((0, 0, .3), (6, 0, -24)); g = glyph('sol', .42, grad('X', ((0, '#8b2bff'), (.45, '#7a4bff'), (1, '#19f0b0')), .12, 0, 1., .55, lo=-.62, hi=.62), e, size=2.95, bev=.05)
    dk = solid('#0b0820', .2, .5, 1.); rnd = random.Random(9); a = .62
    for i in range(-6, 7):
        for j in range(-3, 9):
            x, y = (i + (j % 2) * .5) * a * 1.06, j * a * .918; h = rnd.choice((0, 0, .1, .24, .42)) * (1.4 if math.hypot(x, y) > 1.6 else .35); z = -1.62 + h; o = cyl(a * .56, .5, dk, None, (x, y - .4, z - .25), (0, 0, 30), v=6, bev=.02, seg=2)
            if rnd.random() < .5: bpy.ops.mesh.primitive_torus_add(major_radius=a * .43, minor_radius=.009, major_segments=6, minor_segments=8); t = bpy.context.object; t.location = (x, y - .4, z + .004); t.rotation_euler = (0, 0, R(30)); t.data.materials.append(neon(rnd.choice(('#5a35ff', '#8b2bff', '#19f0b0', '#5a35ff')), 7.))
    rim('#b04dff', '#29e6c0', 420, 300, 140); sparks(60, ((-2.6, -2, -1.2), (2.6, 2.5, 2.4)), '#8f7bff', 8, (.005, .02)); cam((0, -7.6, 1.5), (0, 0, -.12), 68, 2.8, (0, -.4, .2))
def bnb():
    bg('#a03cff', '#5a16c8', '#1c0846', 1.05); gold = solid('#ffb52e', .26, .62, .8, bump=.03, bscale=22); e = empty((0, 0, .1), (8, 0, 26)); glyph('bnb', .5, gold, e, size=3.1, bev=.06)
    rnd = random.Random(4)
    for i in range(17): t = rnd.random() * 6.28; r = rnd.uniform(1.5, 2.6); s = rnd.uniform(.05, .2); box((s,) * 3, gold if rnd.random() < .7 else solid('#12091f', .15, .4, 1.), None, (r * math.cos(t), r * math.sin(t) * .7 + .2, rnd.uniform(-1.3, 1.7)), [rnd.random() * 90 for _ in '123'], s * .12, 3)
    floor(-1.62); rim('#ff9a4a', '#a88bff', 640, 720, 420); area((-1.2, -4.5, .4), power=160, size=1.2, c='#fff0d0'); sparks(50, ((-2.6, -2, -1.4), (2.6, 2.5, 2.4)), '#ffb45c', 8, (.005, .02)); cam((0, -7.5, .55), (0, 0, .02), 70, 2.8, (0, -.5, 0))
def xrp():
    bg('#3f6bff', '#2a22d0', '#0a0c3a', 1.1); n = 260; S = 15; v = []
    for j in range(n + 1):
        for i in range(n + 1): x, y = (i / n - .5) * S, (j / n - .32) * S; r = math.hypot(x, y + .1); v.append((x, y, .085 * math.cos(r * 9.5) * math.exp(-r * .62) + .012 * math.sin(x * 3.1 + y) * math.cos(y * 2.3)))
    f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]; obj(mesh(v, f), solid('#060a22', .05, .35, 1.), None, (0, 0, -1.32))
    ch = solid('#dfe4ff', .06, 1.); e = empty((0, 0, .26), (4, 0, -20)); puffy('xrp', ch, e, size=3.5, fat=.24, grow=.05)
    for x, y, z, r in ((.1, -.2, -1.0, .1), (-.1, .1, -.86, .045), (.62, -.5, -1.05, .05), (-.8, -.3, -.95, .07), (1.25, .2, -.5, .06), (-1.35, .1, -.2, .05)): ball(r, ch, None, (x, y, z))
    rim('#a04dff', '#3f8bff', 520, 560, 200); area((0, 3, 1), (0, 0, -1), 5, 130, '#5a7bff'); area((-1.6, -4.4, 1.6), power=260, size=3.4, c='#cfd8ff', sy=.5); area((1.8, -4.4, -.2), power=160, size=2.4, c='#c04dff', sy=.4); cam((0, -7.5, 1.35), (0, 0, -.1), 68, 2.8, (0, -.4, 0))
def rocket(parent=None, face=False):
    e = empty(parent=parent); blk = solid('#0c0914', .16, .2, 1.); vio = solid('#6a1fff', .18, .1, 1.); pr = [(0, 1.55), (.1, 1.47), (.22, 1.28), (.345, .98), (.43, .6), (.46, .2), (.45, -.2), (.4, -.58), (.33, -.86), (0, -.86)]; b = lathe(pr, blk, e, n=128); sub(b, 1)
    lathe([(0, 1.6), (.1, 1.5), (.235, 1.27), (.33, 1.02), (.342, 1.0), (0, 1.0)], vio, e, n=96); ring(.452, .02, neon('#a04dff', 4.), e, (0, 0, .2 - .34)); ring(.4, .018, neon('#a04dff', 4.), e, (0, 0, -.6))
    if not face: cyl(.2, .1, solid('#2a1a4a', .2, .9, 1.), e, (0, -.42, .42), (84, 0, 0), bev=.02); ball(.155, glass('#cda8ff', 0, 1.4, glow='#9a3dff', power=1.6), e, (0, -.43, .42))
    for k in range(3): a = R(90 + 120 * k + 30); c, s = math.cos(a), math.sin(a); o = obj(mesh([(x, y, z) for y in (-.035, .035) for x, z in ((.38, -.1), (.62, -.42), (.86, -.98), (.8, -1.12), (.36, -.72))], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5), *[(i, 5 + i, 5 + (i + 1) % 5, (i + 1) % 5) for i in range(5)]]), vio, e, rot=(0, 0, math.degrees(a)), smooth=False); bevel(o, .02, 3)
    lathe([(.2, -.84), (.3, -.88), (.34, -1.08), (.27, -1.08), (.2, -.9)], solid('#8a83a0', .25, 1.), e, n=64); return e
def flame(e, z=-1.05, s=1.):
    for r, l, c, p in ((.27, 1.15, '#7a1cff', 2.6), (.19, .85, '#c04dff', 5.), (.11, .5, '#ffd9ff', 9.)): lathe([(r * s * w, z - l * s * h) for h, w in ((0, .9), (.12, 1.05), (.3, .95), (.55, .62), (.8, .28), (1, 0))], neon(c, p) if p > 8 else fire(c, p), e, n=48)
def fire(c, p):
    m = bpy.data.materials.new('f'); m.use_nodes = True; t = m.node_tree; n = N(t); [t.nodes.remove(x) for x in list(t.nodes) if x.type == 'BSDF_PRINCIPLED']; f = n('LayerWeight', {0: .35}).outputs[1]; mx = n('MixShader', {0: n.math('POWER', f, .8)}); t.links.new(n('Emission', {0: rgba(c), 1: p}).outputs[0], mx.inputs[1]); t.links.new(n('BsdfTransparent').outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], t.nodes['Material Output'].inputs[0]); return m
def moon(r=1.5, loc=(0, 0, 0), c='#c9b6ff'):
    m, n, p = mat(); tc = n('TexCoord').outputs['Object']; v = n('TexVoronoi', {'Vector': tc, 'Scale': 2.6 / r}, feature='F1').outputs[0]; v2 = n('TexVoronoi', {'Vector': tc, 'Scale': 6.5 / r}, feature='F1').outputs[0]; no = n('TexNoise', {'Vector': tc, 'Scale': 2.2 / r, 'Detail': 9., 'Roughness': .62}).outputs[0]; cr = n.math('ADD', n.math('MULTIPLY', n.map(v, .16, .36), .8), n.math('MULTIPLY', n.map(v2, .14, .3), .35))
    P(p, base=n.ramp(n.math('MULTIPLY', no, n.map(v, .1, .45, .7, 1.)), ((.25, '#4a3a86'), (.5, c), (.8, '#f2eaff'))), rough=.95, normal=n('Bump', {'Height': n.math('ADD', cr, n.math('MULTIPLY', no, .7)), 'Strength': .8, 'Distance': .16 * r}).outputs[0]); return ball(r, m, None, loc, seg=128)
def doge():
    bg('#7a2bff', '#3c12a8', '#10062e', .75); moon(1.7, (.95, 2.6, .75)); e = empty((-.12, 0, .16), (0, 32, 0)); r = rocket(e); r.scale = (.92,) * 3; r.rotation_euler = (0, 0, R(-18)); flame(r, s=1.15); glyph('doge', .06, neon('#e9d2ff', 1.6), r, (0, -.452, -.36), (0, 0, 0), .62, .006).rotation_euler = (R(-3), 0, 0)
    rnd = random.Random(8); puff = solid('#2a1458', .9, sheen=.5)
    for i in range(24): a = rnd.random(); ball(rnd.uniform(.12, .34) * (.6 + a * .6), puff, None, (-1.05 - a * .75 + rnd.uniform(-.3, .3), rnd.uniform(-.5, .5), -1.25 - a * .5 + rnd.uniform(-.2, .2)), seg=32)
    point((-.95, -.2, -1.05), 90, '#a04dff', .2); rim('#ff4fd0', '#7a6bff', 420, 620, 170); sparks(90, ((-3, .5, -2.4), (3, 6, 3)), '#e2d0ff', 5, (.006, .02), 3); cam((0, -7.6, .1), (0, 0, .05), 66, 3.2, (0, -.3, .1))
def ada():
    bg('#3a5bff', '#1f22c8', '#080c3c', 1.05); a = mask('ada', 1024, 1.) > .5; lb, n = ndi.label(a); e = empty((0, 0, .12), (4, 0, -22)); rnd = random.Random(2); m = [solid(c, .12, .0, 1., film=420.) for c in ('#2f4bff', '#5a7bff', '#8f5bff', '#e8ecff')]
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lb == i); r = math.sqrt(len(xs) / math.pi) / 1024 * 3.75; x, z = (xs.mean() / 1024 - .5) * 3.75, (.5 - ys.mean() / 1024) * 3.75; d = math.hypot(x, z); ball(r * 1.12, m[0] if r > .15 else m[1] if r > .1 else m[2] if r > .07 else m[3], e, (x, d * d * .16 - .1, z), seg=48)
    area((0, -4.4, .6), power=130, size=2.2, c='#e8ecff')
    floor(-1.62); rim('#c04dff', '#4f9bff', 520, 560, 220); sparks(60, ((-2.6, -2, -1.4), (2.6, 2.5, 2.4)), '#a8b6ff', 7, (.005, .02)); cam((0, -7.5, .5), (0, 0, .04), 68, 2.8, (0, -.4, 0))
def avax():
    bg('#ff2f6a', '#8a12a0', '#24062e', .95); n = 200; S = 14; rng = np.random.default_rng(4); h = sum(ndi.gaussian_filter(rng.normal(size=(n + 1, n + 1)), s, mode='wrap') * s * k for s, k in ((22, .9), (9, .5), (3.5, .22), (1.4, .07))); v = [((i / n - .5) * S, (j / n - .3) * S, h[j, i] * .55 + max(0, (j / n - .5)) * 1.8 * abs(math.sin(i * .11 + 1)) ) for j in range(n + 1) for i in range(n + 1)]
    f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]; obj(mesh(v, f), solid('#b9a8e6', .8, 0, .1, bump=.25, bscale=40, sss=.2, sss_s=.08), None, (0, 0, -1.52))
    e = empty((.1, 0, .2), (3, 0, -13)); glyph('avax', .6, solid('#ff1f45', .12, .1, 1., emit='#ff1030', power=.16), e, size=3.25, bev=.07); glyph('avax', .1, neon('#ff5a7a', 2.2), e, size=3.05, bev=.01).location = (0, .34, 0)
    rim('#ff3d8a', '#7a6bff', 420, 560, 220); sparks(260, ((-3, -3, -1.4), (3, 3, 2.8)), '#ffffff', 1.4, (.006, .026), 6); cam((0, -7.6, .75), (0, 0, .02), 68, 2.6, (0, -.4, .1))
def chainlink(m, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), r=.62, t=.17): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=t, major_segments=6, minor_segments=8); o = bpy.context.object; o.data.materials.append(m); o.parent = parent; o.location = loc; o.rotation_euler = [R(a) for a in rot]; o.scale = (1, 1, 1.15); bevel(o, .05, 5, 20); o.data.shade_smooth(); return o
def linkc():
    bg('#3f55ff', '#2a1ed0', '#0a0a3c', 1.1); m1 = solid('#1f3dff', .13, .25, 1.); m2 = glass('#a9b8ff', .02, 1.5, .1, .9, '#3f55ff'); e = empty((0, 0, .06), (0, 38, 0), scale=1.08)
    for i, k in enumerate((-2, -1, 0, 1, 2)): a = k * 1.02; chainlink(m1 if i % 2 == 0 else m2, e, (a, 0, 0), (90, 30, 0) if i % 2 == 0 else (0, 0, 30))
    chainlink(neon('#6f8bff', 2.2), e, (0, 0, 0), (90, 30, 0), .62, .05).location = (0, -.13, 0)
    floor(-1.9); rim('#c04dff', '#3f8bff', 560, 620, 200); sparks(70, ((-2.6, -2, -1.6), (2.6, 2.5, 2.4)), '#9fb0ff', 8, (.005, .02)); cam((0, -7.5, .4), (0, 0, .02), 66, 2.8, (0, -.4, 0))
def ltc():
    bg('#7a4bff', '#3c1ac0', '#110838', .85); e = empty((0, 0, .28), (0, -8, 0)); g = glass('#ffffff', 0, 1.18, 0, 0, film=300.); pr = [(.0, 1.18)] + [(.98 * math.sin(a), .22 + .96 * math.cos(a)) for a in np.linspace(.08, 2.15, 34)] + [(.6, -.52), (.46, -.74), (.4, -.92), (.39, -1.0)]; b = lathe(pr, g, e, n=128); s = b.modifiers.new('s', 'SOLIDIFY'); s.thickness = .02
    st = solid('#c9c4dd', .22, 1.); pf = [(.0, -.96), (.42, -.96)] + [(.4 + .028 * math.cos(k * 1.05), -.98 - k * .017) for k in range(34)] + [(.3, -1.6), (.18, -1.7), (0, -1.72)]; lathe(pf, st, e, n=96); cyl(.12, .1, solid('#14101f', .3), e, (0, 0, -1.74), bev=.02)
    G = glyph('ltc', .1, neon('#d3a0ff', 4.2), e, (0, 0, .2), size=1.75, bev=.02); [tube([(x * .3, 0, -.96), (x * .5, 0, -.6), (x * .34, 0, -.3), (x * .16, 0, -.18)], .012, st, e) for x in (-1, 1)]
    point((0, -.4, .3), 30, '#c98bff', .3); floor(-1.95); rim('#ff4fd0', '#6c5bff', 420, 520, 120); sparks(60, ((-2.6, -2, -1.6), (2.6, 2.5, 2.4)), '#d9c0ff', 7, (.005, .02)); cam((0, -7.6, .3), (0, 0, -.02), 66, 2.8, (0, -.3, .1))
def usdt():
    bg('#7a2bff', '#3a14b0', '#120634', 1.); m, n, p = mat(); tc = n('TexCoord').outputs['Object']; w = n('TexNoise', {'Vector': tc, 'Scale': 5., 'Detail': 3., 'Distortion': 1.2}).outputs[0]; P(p, base='#19f0b4', metal=.6, rough=.2, coat=1., coatr=.03, normal=n('Bump', {'Height': w, 'Strength': .16, 'Distance': .09}).outputs[0]); e = empty((.06, 0, .42), (0, 5, -20)); puffy('usdt', m, e, size=3.7, fat=.36, grow=.05)
    rope = solid('#d9cff5', .5); tube([(.05, 0, -.5), (.0, 0, -.8), (.08, 0, -1.15), (0, -.05, -1.5)], .014, rope); ir = solid('#15101f', .32, .9, .3, bump=.12, bscale=30); cyl(.34, .3, ir, None, (0, -.05, -1.66), bev=.07); ring(.075, .02, ir, None, (0, -.05, -1.47), (90, 0, 0)); ring(.345, .008, neon('#19f0b0', 4.), None, (0, -.05, -1.66))
    floor(-1.81); rim('#ff4fd0', '#29e6c0', 460, 420, 260); area((0, 2.8, 2), power=300, size=2.4, c='#8a5bff'); area((-1, -4.6, 1), power=220, size=2.6, c='#e8fff8'); sparks(50, ((-2.6, -2, -1.6), (2.6, 2.5, 2.4)), '#9ff5dc', 6, (.005, .02)); cam((0, -7.6, .35), (0, 0, -.06), 66, 2.8, (0, -.4, .2))
def usdc():
    bg('#3f7bff', '#2430d8', '#0a103e', 1.1); e = empty((0, 0, .1), (0, 0, -14)); ball(1.12, glass('#d9e6ff', 0, 1.33, .15, .28, '#3f7bff', film=350.), e, seg=128); glyph('usdc', .16, neon('#dfeaff', 1.7), e, (0, 0, 0), size=1.5, bev=.02); ball(.98, solid('#1230c0', .4, 0, 0, alpha=.22), e, (0, .06, 0), seg=96) if False else None
    m = solid('#2f6bff', .12, .3, 1.); [ring(r, t, m if k % 2 else solid('#0c1230', .15, .5, 1.), None, (0, 0, .1), ro) for k, (r, t, ro) in enumerate(((1.5, .07, (74, 18, 0)), (1.76, .045, (70, 14, 0)), (1.98, .03, (66, 10, 0))))]; ring(1.62, .008, neon('#8fb6ff', 5.), None, (0, 0, .1), (72, 16, 0))
    floor(-1.62); rim('#b04dff', '#3fa0ff', 520, 560, 220); sparks(60, ((-2.6, -2, -1.4), (2.6, 2.5, 2.4)), '#a8c4ff', 7, (.005, .02)); cam((0, -7.5, .5), (0, 0, .04), 68, 2.8, (0, -.6, 0))
link_ = linkc
if __name__ == '__main__':
    import time
    for i in ids: t = time.time(); reset(SIZE, SIZE, SPP); globals()['linkc' if i == 'link' else i](); render('art-' + i); print(i, round(time.time() - t, 1), 's', flush=True)
