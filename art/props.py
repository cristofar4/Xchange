# props.py name [name ...] [--spp N] [--size N] : cut-outs on nothing. lava-<id> (purple), own-<id> (its own colour), hook, crystal, rocket, flame, tile-<kind>
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0]); from lib import *
ids = [a for a in sys.argv[1:] if not a.startswith('--') and not a.isdigit()]; opt = lambda n, d: int(sys.argv[sys.argv.index('--' + n) + 1]) if '--' + n in sys.argv else d
SPP, SIZE = opt('spp', 64), opt('size', 512)
OWN = dict(btc='#ff8a14', eth='#7f6bff', sol='#14e6a8', bnb='#ffc21f', xrp='#5a8cff', doge='#ffcf33', usdt='#17d39a', usdc='#3f86ff', ada='#3c6bff', avax='#ff2b4e', link='#3f6bff', ltc='#b9c9ff')
ORDER = list(OWN)
def studio(k=1., l='#ff4fd0', r='#6c5bff'):
    world(((0, '#030208'), (.5, '#0c0620'), (1, '#1a0c40')), .7); area((-3.4, -2.0, 1.6), power=560 * k, size=1.3, c=l); area((3.6, -1.6, 1.2), power=640 * k, size=1.3, c=r); area((.3, -3.2, 4.2), power=330 * k, size=2.4, c='#e6dcff'); area((0, 2.6, 3.2), power=420 * k, size=2.6, c='#a86bff')
def lavacoin(id, own):
    i = ORDER.index(id); hot = OWN[id] if own else '#9a2cff'; core = '#fff3e0' if own else '#eccbff'; studio(.95, *(('#ff4fd0', '#6c5bff')))
    body = lava('#0b0911', hot, core, 13., 1.32, .046, .34, .88, .72, 1.7 + i * 3.3, bump=.7); sym = lava('#160a24', hot, core, 5., 2.4, .05, .3, .5, .9, 5. + i, bump=.3) if False else neon(hot, 3.2 if own else 3.6)
    e = coin(id, body, sym, neon(hot, 1.5), loc=(0, 0, 0), rot=(5, 0, -16), t=.27, k=1.40); ring(.13, .032, solid('#b9b2cc', .22, 1.), e, (0, 0, 1.115), (0, 90, 0)); cam((0, -9.2, .1), (0, 0, .07), 128)
def hook():
    studio(1.2); m = solid('#c9c2dc', .13, 1.); p = [(0, 0, 1.95), (0, 0, 1.2), (0, 0, .2), (0, 0, -.55), (.03, 0, -1.0), (.2, 0, -1.42), (.55, 0, -1.6), (.9, 0, -1.42), (1.05, 0, -1.02), (1.04, 0, -.62)]; tube(p, .062, m, taper=[1, 1, 1, 1.05, 1.15, 1.2, 1.15, 1., .62, .1]); tube([(1.045, 0, -.76), (.96, 0, -.93), (.86, 0, -1.02)], .034, m, taper=[1, .7, .08]); ring(.15, .05, m, None, (0, 0, 2.08), (90, 0, 0)); cam((.45, -12, .2), (.45, 0, .2), 104)
def crystal():
    studio(1.3); e = empty((0, 0, 0), (12, -16, 28)); G = glass('#efe6ff', .0, 1.62, .4, .35, '#8f6bff', film=420.)
    pts = [(math.cos(t) * r, math.sin(t) * r, z) for r, z in ((.62, .55), (.72, -.2)) for t in [k * math.pi / 3 for k in range(6)]] + [(.12, .05, 1.65), (-.08, 0, -1.5)]; f = [(k, (k + 1) % 6, 12) for k in range(6)] + [(k, 6 + k, 6 + (k + 1) % 6) for k in range(6)] + [(k, 6 + (k + 1) % 6, (k + 1) % 6) for k in range(6)] + [(6 + (k + 1) % 6, 6 + k, 13) for k in range(6)]; o = obj(mesh(pts, f), G, e, smooth=False); bevel(o, .012, 2, 3); obj(mesh([(x * .35, y * .35, z * .45) for x, y, z in pts], f), neon('#a03cff', 2.2), e, smooth=False)
    b = ball(8, solid('#120828', .9), None, (0, 14, 0)); b.visible_camera = False; cam((0, -9, 0), (0, 0, .05), 92)
def rocket():
    studio(1.25); e = empty((.1, 0, .1), (0, 40, 0)); w = solid('#f1ecff', .18, .0, 1.); d = solid('#120a22', .16, .5, 1.); v = grad('Z', ((0, '#5a16ff'), (1, '#c04dff')), .16, 0, 1., .35, lo=-1, hi=.6)
    lathe([(0, 1.62), (.10, 1.5), (.24, 1.25), (.38, .92), (.47, .5), (.5, .05), (.46, -.42), (.36, -.8), (.30, -.92), (0, -.92)], d, e); lathe([(.0, 1.625), (.104, 1.502), (.246, 1.25), (.345, 1.01), (.33, 1.0), (0, 1.4)], v, e); ring(.485, .03, v, e, (0, 0, .28)); ring(.375, .035, v, e, (0, 0, -.79))
    ring(.22, .055, w, e, (-.02, -.44, .52), (82, 0, 0)); ball(.2, glass('#bfe9ff', .02, 1.3, glow='#6a4dff', power=1.4), e, (-.02, -.4, .52)); lathe([(.24, -.92), (.33, -1.12), (.28, -1.12), (.2, -.94)], w, e)
    for a in (90, 210, 330):
        q = empty((0, 0, 0), (0, 0, a - 20), e); s = [(.40, -.30), (.62, -.55), (.86, -.98), (.90, -1.22), (.70, -1.08), (.42, -.88), (.36, -.7)]; n = len(s); t = .045; o = obj(mesh([(x, -t, z) for x, z in s] + [(x, t, z) for x, z in s], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(k, (k + 1) % n + 0, (k + 1) % n + n, k + n) for k in range(n)]), v, q, smooth=False); bevel(o, .03, 3, 40)
    m, n, p = mat(); f = n('LayerWeight', {'Blend': .5}).outputs['Facing']; P(p, base='#000000', emit=n.ramp(f, ((0, '#ffffff'), (.22, '#ffd0f0'), (.45, '#ff4fb0'), (.75, '#8a1cff'), (1, '#5a0cff'))), power=n.map(f, 0., .8, 5., 1.6), alpha=n.map(f, .62, .98, 1., 0.))
    lathe([(0, -.9), (.2, -.98), (.29, -1.18), (.31, -1.4), (.25, -1.68), (.13, -1.96), (0, -2.2)], m, e)
    cam((0, -9.4, 0), (-.15, 0, -.18), 78)
def flame():
    studio(.7); n = 200; yy, xx = np.mgrid[1:-1:n * 1j, -1:1:n * 1j]; x, y = xx, yy
    def drop(cx, cy, r, h, lean): t = np.clip((y - cy) / h, -1, 1); c = cx + lean * np.clip(t, 0, 1) ** 2; w = np.where(t < 0, np.sqrt(np.clip(r * r - (y - cy) ** 2, 0, None)), r * (1 - t) ** .8 * (1 + .55 * t)); return w - np.abs(x - c)
    a = np.maximum(np.maximum(drop(0, -.32, .5, 1.25, .16), drop(-.34, -.36, .3, .74, -.12)), drop(.36, -.38, .29, .66, .14)); s = ndi.gaussian_filter((a > 0).astype(np.float32), 3.2); a2 = drop(.02, -.5, .24, .62, .07); s2 = ndi.gaussian_filter((a2 > 0).astype(np.float32), 2.4)
    puffy('', grad('Z', ((0, '#5a0cff'), (.55, '#9a2cff'), (1, '#e9b8ff')), .14, 0, 1., .9, lo=-.8, hi=.9), None, (0, 0, 0), (0, 0, -14), 2., .3, n, 2., src=s); puffy('', neon('#f6dcff', 3.4), None, (0, -.24, 0), (0, 0, -14), 2., .12, n, 2., src=s2); cam((0, -9, 0), (0, 0, 0), 128)
for id in ids:
    a, _, b = id.partition('-'); reset(SIZE, SIZE * 2 if a == 'hook' else SIZE, SPP, alpha=True, thr=.03, bounces=10 if a == 'crystal' else 7)
    if a in ('lava', 'own'): lavacoin(b, a == 'own')
    else: globals()[a](*([b] if b else []))
    render(f'p-{id}')
