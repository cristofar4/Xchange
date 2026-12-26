# cast.py id [...] : the coins as characters. Blown-up symbols with faces, each on its own colour
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0]); from lib import *
ids = [a for a in sys.argv[1:] if not a.startswith('--') and not a.isdigit()]; opt = lambda n, d: int(sys.argv[sys.argv.index('--' + n) + 1]) if '--' + n in sys.argv else d
SPP, W = opt('spp', 64), opt('size', 640); H = W * 3 // 2
INK = '#0a0512'
def eyes(e, x=.2, z=0., y=-.4, s=.12, look=(0, 0), lid=0., gap=None, tilt=0):
    """big glossy cartoon eyes that sit on the surface"""
    white, black, dot = solid('#ffffff', .12, 0, 1.), solid(INK, .05, 0, 1.), neon('#ffffff', 1.6)
    for k in (-1, 1):
        g = empty((k * x, y, z), (0, k * tilt, 0), e); b = ball(1, white, g); b.scale = (s, s * .55, s * 1.12); EYES.append((g, s, lid)); shade = solid('#d9cfee', .3, 0, .4)
        if lid: l = ball(1, None, g, (0, -s * .02, s * (1.1 - lid)), seg=48); l.scale = (s * 1.08, s * .66, s * 1.12); l.data.materials.append(LID)
def beads(e, x=.2, z=0., y=-.4, s=.075):
    black, dot = solid(INK, .05, 0, 1.), neon('#ffffff', 1.6)
    for k in (-1, 1): b = ball(1, black, e, (k * x, y, z)); b.scale = (s, s * .6, s * 1.25); ball(s * .3, dot, e, (k * x + s * .3, y - s * .52, z + s * .5))
def mouth(e, kind='smile', z=-.2, y=-.42, w=.16, m=None):
    m = m or solid(INK, .2, 0, .6)
    if kind == 'smile': tube([(-w, y, z + w * .3), (-w * .55, y - .02, z - w * .2), (w * .55, y - .02, z - w * .2), (w, y, z + w * .3)], w * .13, m, e)
    if kind == 'smirk': tube([(-w, y, z), (-w * .2, y - .02, z - w * .12), (w * .6, y - .02, z + w * .1), (w, y, z + w * .5)], w * .13, m, e)
    if kind == 'flat': tube([(-w * .8, y, z), (-w * .2, y - .01, z), (w * .2, y - .01, z), (w * .8, y, z)], w * .13, m, e)
    if kind == 'oh': o = ball(1, m, e, (0, y, z)); o.scale = (w * .42, w * .2, w * .55)
    if kind == 'grin':
        a = np.linspace(0, math.pi, 20); v = [(w * math.cos(t), 0, -w * .8 * math.sin(t)) for t in a]; o = obj(mesh(v, [tuple(range(20))]), m, e, (0, y, z + w * .3), smooth=False); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .06; s.offset = 0; bevel(o, .015, 3)
        box((w * 1.5, .05, w * .24), solid('#ffffff', .25, 0, .6), e, (0, y - .03, z + w * .16), bev=.015); t = ball(1, solid('#ff4f7d', .35, 0, .5), e, (0, y - .015, z - w * .3)); t.scale = (w * .42, .035, w * .2)
def brows(e, x=.2, z=.24, y=-.44, w=.1, a=12, m=None):
    for k in (-1, 1): t = tube([(-w, 0, 0), (-w * .3, -.015, w * .22), (w * .3, -.015, w * .22), (w, 0, 0)], w * .2, m or solid(INK, .3), empty((k * x, y, z), (0, k * a, 0), e))
def cheeks(e, x=.36, z=-.14, y=-.36, s=.07, c='#ff4f9a'):
    for k in (-1, 1): b = ball(1, solid(c, .6, 0, 0), e, (k * x, y, z)); b.scale = (s, s * .25, s * .7)
def shades(e, z=.02, y=-.46, w=.21, m=None):
    g = solid('#0a0614', .04, .2, 1., film=380.); [bevel(sub_(box((w * 1.7, .06, w * 1.08), g, e, (k * w * .98, y, z), (0, k * 4, 0), bev=.09, seg=8)), .0) for k in (-1, 1)]; box((w * .5, .05, .045), g, e, (0, y, z + w * .28), bev=.02); [box((.045, .5, .045), g, e, (k * w * 1.86, y + .24, z + w * .26), (0, 0, k * 8), bev=.02) for k in (-1, 1)]
def sub_(o): return o
def specs(e, z=.0, y=-.47, r=.17, m=None):
    m = m or solid('#120a20', .2, .4, 1.); [(ring(r, .024, m, e, (k * r * 1.18, y, z), (90, 0, 0)), cyl(r, .012, glass('#e8e0ff', 0, 1.1), e, (k * r * 1.18, y, z), (90, 0, 0), bev=0)) for k in (-1, 1)]; tube([(-r * .2, y, z + .03), (-r * .07, y - .03, z + .06), (r * .07, y - .03, z + .06), (r * .2, y, z + .03)], .02, m, e)
def phones(e, z=.4, r=.72, c='#ff4f7d', y=0):
    m, k_ = solid(c, .25, 0, 1.), solid('#160c26', .3, 0, .8); tube([(r * math.cos(a), y, z + r * .92 * math.sin(a)) for a in np.linspace(0, math.pi, 14)], .055, k_, e)
    for k in (-1, 1): cyl(.24, .16, m, e, (k * r, y, z - .02), (0, 90, 0), bev=.05); cyl(.17, .1, k_, e, (k * (r - .1), y, z - .02), (0, 90, 0), bev=.03)
def cap(e, z=.8, r=.42, c='#ff4b12', y=0, tilt=-8):
    g = empty((0, y, z), (0, tilt, 0), e); m = solid(c, .55, 0, .1, sheen=.4); lathe([(0, r * .82)] + [(r * math.sin(a), r * .82 * math.cos(a)) for a in np.linspace(.1, math.pi / 2, 16)] + [(r * .97, -.03)], m, g, n=64); b = cyl(r * .95, .05, m, g, (0, -r * .72, -.01), (6, 0, 0), bev=.02); b.scale = (.92, .95, 1); ball(.045, m, g, (0, 0, r * .84))
def limbs(e, x=.62, z=-.2, y=0., c=INK, up=(0, 0), glove='#ffffff', r=.045):
    m, g = solid(c, .35, 0, .6), solid(glove, .4, 0, .4)
    X_ = x if hasattr(x, '__len__') else (x, x)
    for k, u, x in zip((-1, 1), up, X_):
        end = (k * (x + .34), y - .22, z + (.5 if u else -.42)); tube([(k * x, y, z), (k * (x + .3), y - .04, z + (-.02 if u else -.04)), (k * (x + .38), y - .12, z + (.2 if u else -.24)), end], r, m, e); h = empty(end, (0, k * (-14 if u else 150), 0), e); b = ball(.115, g, h); b.scale = (1, .75, 1.05)
        [tube([(dx * .5, 0, .06), (dx, -.01, .13), (dx * 1.25, -.01, .2)], .036, g, h) for dx in (-.07, 0, .07)]; tube([(k * -.07, -.03, .0), (k * -.14, -.04, .03), (k * -.17, -.04, .08)], .036, g, h)
def legs(e, x=.2, z=-1., l=.5, c=INK, shoe='#ffffff'):
    e.location.z = -1.62 - (z - l - .11) * e.scale[2]
    m, s, w = solid(c, .35, 0, .6), solid(shoe, .35, 0, .6), solid('#ffffff', .5)
    for k in (-1, 1): tube([(k * x, 0, z), (k * x * 1.15, -.02, z - l * .4), (k * x * 1.1, 0, z - l * .7), (k * x * 1.2, 0, z - l)], .05, m, e); f = empty((k * x * 1.25, -.08, z - l - .03), (0, 0, k * 14), e); b = ball(1, s, f, (0, -.06, .03)); b.scale = (.13, .24, .11); q = box((.25, .44, .06), w, f, (0, -.05, -.05), bev=.03)
def stage(c, c2, k1='#ffffff', l='#ffffff', r='#ffffff', key=420):
    world(((0, c2), (.5, c), (1, c)), .55); m, n, p = mat(); s = n('SeparateXYZ', {0: n('TexCoord').outputs['Window']}); P(p, base=n.ramp(s.outputs[1], ((0, c2), (.75, c))), rough=.9, spec=.1); pr = [(-9, -1.62)] + [(3.2 + 1.6 * math.sin(a), -1.62 + 1.6 * (1 - math.cos(a))) for a in np.linspace(0, math.pi / 2, 24)] + [(4.8, 9)]; v = [(x, y, z) for x in (-12, 12) for y, z in pr]; q = len(pr); fl = obj(mesh(v, [(i, i + 1, q + i + 1, q + i) for i in range(q - 1)]), m); fl.visible_camera = False
    area((-2.6, -4.2, 4.2), (0, 0, 0), 2.6, key * 1.5, k1); area((1.8, -5.5, .8), (0, 0, 0), 3.4, 260, '#ffffff'); area((3.6, -.2, 2.6), (0, 0, .2), 1.6, 620, r); area((-3.6, .6, 1.4), (0, 0, .2), 1.4, 420, l); cam((0, -9.2, .3), (0, 0, -.02), 74)
LID = None; EYES = []
def foil(c, metal=.0, rough=.22, **k): return solid(c, rough, metal, 1., bump=.02, bscale=7, **k)
def cast(id):
    global LID; e = empty((0, 0, .1), (0, 0, 0)); body = lambda c, size=3., fat=.42, g=.04, rot=(0, 0, 0), loc=(0, 0, 0), **k: puffy(id, foil(c, **k), e, loc, rot, size, fat, grow=g)
    if id == 'btc': stage('#7a2bff', '#4a12c0', r='#ff9ad0'); body('#ff9a1f', 3.3, .46); shades(e, .34, -.56, .27); mouth(e, 'smirk', -.12, -.5, .16); limbs(e, .62, .1, 0, up=(1, 0)); legs(e, .24, -.84, .62); e.rotation_euler = (0, 0, R(-8))
    if id == 'eth': stage('#ff6a8a', '#e23d6e', r='#c0b0ff'); LID = solid('#5a4bff', .25, 0, 1.); body('#8a7bff', 3.4, .5, .05); eyes(e, .2, .22, -.44, .16, (.3, -.2), .5); mouth(e, 'flat', -.08, -.5, .11); limbs(e, .52, .1, 0, up=(0, 0)); legs(e, .16, -.95, .5); e.rotation_euler = (0, 0, R(8))
    if id == 'sol': stage('#14092e', '#0a0418', r='#19f0b0', l='#b04dff'); o = body('#ffffff', 3.3, .3, .05); o.data.materials[0] = grad('X', ((0, '#a03cff'), (.5, '#6a7bff'), (1, '#19f0b0')), .2, 0, 1., 0, lo=-1., hi=1.); eyes(e, .24, .58, -.32, .15, (.5, 0)); mouth(e, 'grin', .0, -.34, .2); limbs(e, .86, .1, 0, c='#ffffff', up=(1, 1)); legs(e, .3, -.82, .6, c='#ffffff', shoe='#19f0b0')
    if id == 'bnb': stage('#2b1a66', '#170b40', r='#ffb45c'); body('#ffc21f', 3.4, .42, .05); eyes(e, .16, .14, -.42, .125); mouth(e, 'smile', -.1, -.45, .11); cheeks(e, .34, -.04, -.4, .06, '#ff5a3d'); limbs(e, .98, .0, 0, up=(1, 0)); legs(e, .16, -.86, .66); e.scale = (.88,) * 3; e.location.z = -1.62 + 1.63 * .88
    if id == 'xrp': stage('#19b8c9', '#0a7f98', r='#ffffff'); body('#f2f4ff', 3.4, .32, .05, metal=.25, rough=.16); eyes(e, .24, .42, -.36, .17, (-.4, .1)); mouth(e, 'oh', .02, -.36, .17); limbs(e, .8, .62, 0, up=(1, 1)); legs(e, .5, -.9, .5)
    if id == 'doge': stage('#ffd23d', '#f2a81f', r='#ffffff'); body('#c98a2e', 3.3, .46, .04, metal=.2, rough=.25); eyes(e, .24, .36, -.48, .15, (0, .6)); mouth(e, 'grin', -.06, -.5, .2); phones(e, .42, .88, '#ff4f7d'); limbs(e, .78, -.2, 0, up=(0, 1)); legs(e, .22, -1.0, .46)
    if id == 'ada': stage('#c9b6ff', '#9a7bff', r='#ffffff'); a = mask('ada', 1024, 1.) > .5; lb, n = ndi.label(a); mm = [solid(c, .2, 0, 1.) for c in ('#2f4bff', '#4f6bff', '#7a5bff')]; [ball((r := math.sqrt((lb == i).sum() / math.pi) / 1024 * 3.6) * 1.22, mm[0] if r > .15 else mm[1] if r > .1 else mm[2], e, ((xs := np.nonzero(lb == i))[1].mean() / 1024 * 3.6 - 1.8, 0, 1.8 - xs[0].mean() / 1024 * 3.6), seg=40) for i in range(1, n + 1)]; ball(.42, mm[0], e); ball(.62, mm[0], e); specs(e, .14, -.72, .235); eyes(e, .275, .14, -.56, .155); mouth(e, 'smile', -.2, -.62, .16); limbs(e, .56, -.1, 0, up=(0, 1)); legs(e, .2, -.5, 1.0)
    if id == 'avax': stage('#ffe3ec', '#ffb3cc', r='#ff8ab0'); body('#ff2447', 3.4, .46, .04); LID = solid('#c40f30', .25, 0, 1.); g = empty((-.12, 0, .1), (0, 0, 0), e); eyes(g, .17, .1, -.46, .14, (.4, -.1), .35, tilt=0); brows(g, .17, .34, -.46, .09, 16); mouth(g, 'smirk', -.18, -.5, .13); limbs(e, .72, -.2, 0, up=(0, 1)); legs(e, .5, -.98, .46)
    if id == 'link': stage('#0f1a5c', '#080c34', r='#6f9bff'); body('#2f5bff', 3.4, .3, .04); ball(.62, solid('#dfe6ff', .3, 0, 1.), e, (0, .16, 0)); eyes(e, .23, .1, -.44, .17, (.0, .0)); mouth(e, 'smile', -.2, -.48, .15); limbs(e, .84, -.1, 0, c='#dfe6ff', up=(1, 0)); legs(e, .24, -.98, .46, c='#dfe6ff', shoe='#ff4b8d')
    if id == 'ltc': stage('#d7ff3e', '#a8e01a', r='#ffffff'); body('#eef0fa', 3.3, .46, .04, metal=.35, rough=.18); eyes(e, .2, .42, -.46, .14, (.2, .3)); mouth(e, 'smile', .1, -.5, .14); cap(e, 1.02, .44, '#7a2bff', 0, 10); limbs(e, (.6, .2), -.04, 0, up=(0, 1)); legs(e, .26, -1.02, .44)
    if id == 'usdt': stage('#0c3b34', '#06221e', r='#8affd6'); body('#19d6a0', 3.6, .44, .05); specs(e, .74, -.56, .22, solid('#fff3d0', .2, .2, 1.)); eyes(e, .26, .74, -.44, .145); mouth(e, 'flat', .4, -.48, .13); limbs(e, .4, -.2, 0, c='#dffff4', up=(0, 0)); legs(e, .16, -1.06, .42, c='#dffff4', shoe='#ff9a1f')
    if id == 'usdc': stage('#ff9a4a', '#ff6a2a', r='#ffffff'); c = cyl(1.12, .5, foil('#2f6bff'), e, rot=(90, 0, 0), bev=.2, seg=8); glyph('usdc', .1, solid('#ffffff', .3, 0, .6), e, (0, -.23, 0), size=2.5, bev=.03) if False else ring(.92, .05, solid('#ffffff', .3, 0, .6), e, (0, -.24, 0), (90, 0, 0)); eyes(e, .28, .2, -.3, .2, (0, 0)); mouth(e, 'grin', -.26, -.32, .26); limbs(e, 1.06, -.1, 0, up=(1, 1)); legs(e, .34, -1.06, .42)
if __name__ == '__main__':
    import time, json; from bpy_extras.object_utils import world_to_camera_view as view
    for i in ids:
        t = time.time(); EYES.clear(); sc = reset(W, H, SPP, True, thr=.04, bounces=6); cast(i); bpy.context.view_layer.update(); out = []
        for g, sz, lid in EYES: a = view(sc, sc.camera, g.matrix_world @ Vector((0, -sz * .55, 0))); b = view(sc, sc.camera, g.matrix_world @ Vector((sz, 0, 0))); c = view(sc, sc.camera, g.matrix_world @ Vector((0, 0, 0))); out.append([round(a.x, 4), round(1 - a.y, 4), round(math.hypot(b.x - c.x, (b.y - c.y) * 1.5), 4), lid])
        json.dump(out, open(f'{HERE}/exr/cast-{i}.json', 'w')); render('cast-' + i); print(i, round(time.time() - t, 1), 's', out, flush=True)
