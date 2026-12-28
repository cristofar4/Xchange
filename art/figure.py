# figure.py out.json : a person in a long coat, seen from behind, as a small mesh for the web page
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0]); from lib import *
h = .0075; X, Y, Z = np.meshgrid(np.arange(-.42, .42, h), np.arange(-.03, 1.88, h), np.arange(-.30, .30, h), indexing='ij'); X, Y, Z = [a.astype(np.float32) for a in (X, Y, Z)]
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def smin(a, b, k): q = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * q - k * q * (1 - q)
def cap(p, q, r0, r1): p, q = np.array(p), np.array(q); d = q - p; t = np.clip(((X - p[0]) * d[0] + (Y - p[1]) * d[1] + (Z - p[2]) * d[2]) / (d @ d), 0, 1); return np.sqrt((X - p[0] - d[0] * t) ** 2 + (Y - p[1] - d[1] * t) ** 2 + (Z - p[2] - d[2] * t) ** 2) - (r0 + (r1 - r0) * t)
def ell(c, r): k = np.sqrt(((X - c[0]) / r[0]) ** 2 + ((Y - c[1]) / r[1]) ** 2 + ((Z - c[2]) / r[2]) ** 2); return (k - 1) * min(r)
ys = [.40, .55, .75, .98, 1.16, 1.32, 1.42, 1.48, 1.54]; wx = np.interp(Y, ys, [.262, .245, .216, .182, .19, .212, .196, .13, .07]); wz = np.interp(Y, ys, [.196, .182, .16, .128, .13, .134, .116, .088, .066]); th = np.arctan2(Z, X)
coat = (np.sqrt((X / wx) ** 2 + (Z / wz) ** 2) - 1) * np.minimum(wx, wz); A = .017 * sm(1.12, .45, Y); coat += A * np.sin(th * 8 + 2.2 * np.sin(Y * 3.2)) + A * .5 * np.sin(th * 15 + 1.3 + Y * 2) - .006 * sm(1.02, .96, Y) * sm(.9, .96, Y)
coat = np.maximum(coat, .42 + .018 * np.sin(th * 3) - Y); coat = np.maximum(coat, Y - 1.56); slit = np.maximum(np.maximum(np.abs(X - .01) - (.004 + .05 * sm(.9, .42, Y)), Y - .88), -Z + .02); coat = np.maximum(coat, -slit)
inner = (np.sqrt((X / (wx - .02)) ** 2 + (Z / (wz - .02)) ** 2) - 1) * .12; coat = np.maximum(coat, -np.maximum(inner, Y - .8))
d = coat
for s in (-1, 1):
    d = smin(d, cap((s * .188, 1.405, 0), (s * .262, 1.13, .022), .066, .056), .035); d = smin(d, cap((s * .262, 1.13, .022), (s * .27, .885, -.035), .056, .05) + .004 * np.sin(Y * 90) * sm(.98, 1.1, Y) * sm(1.24, 1.12, Y), .02); d = np.minimum(d, ell((s * .268, .81, -.045), (.03, .066, .043)))
    d = np.minimum(d, cap((s * .082, .7, 0), (s * .098, .12, .008), .072, .054) + .003 * np.sin(Y * 60 + s)); d = np.minimum(d, np.maximum(smin(ell((s * .104, .05, -.055), (.047, .05, .125)), ell((s * .102, .06, .03), (.046, .06, .055)), .03), -Y))
d = np.minimum(d, cap((0, 1.45, .005), (0, 1.62, -.005), .064, .057)); rr = np.sqrt((X / 1.05) ** 2 + (Z - .004) ** 2); col = np.maximum(np.abs(rr - .082 - (Y - 1.5) * .16) - .011, np.abs(Y - 1.515) - .052); d = smin(d, col, .012)
hd = smin(ell((0, 1.682, -.012), (.075, .108, .096)), ell((0, 1.632, -.045), (.055, .07, .05)), .03); n = np.sin(X * 90 + 2 * np.sin(Z * 60)) * np.sin(Y * 80) * np.sin(Z * 85); hair = ell((0, 1.7, .008), (.083, .102, .103)) + n * .0035; hair = np.maximum(hair, -(Y - 1.6 + (Z - .02) * .9)); hd = np.minimum(hd, hair)
for s in (-1, 1): hd = np.minimum(hd, ell((s * .08, 1.665, -.004), (.012, .028, .018)))
d = np.minimum(d, hd); d = ndi.gaussian_filter(d, .55); v, f, _, _ = measure.marching_cubes(d, 0.0, spacing=(h, h, h)); v += [-.42, -.03, -.30]; print('raw', len(v), len(f))
bpy.ops.wm.read_factory_settings(use_empty=True); o = obj(mesh(v, f)); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = 11000 / len(f); dg = bpy.context.evaluated_depsgraph_get(); me = o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); P_ = np.array([a.co[:] for a in me.vertices], np.float32); T = np.array([t.vertices[:] for t in me.loop_triangles], np.uint32)
N_ = np.zeros_like(P_); fn = np.cross(P_[T[:, 1]] - P_[T[:, 0]], P_[T[:, 2]] - P_[T[:, 0]]); [np.add.at(N_, T[:, k], fn) for k in range(3)]; N_ /= np.linalg.norm(N_, axis=1, keepdims=True) + 1e-9
if (N_ * (P_ - [0, .9, 0]) * [1, 0, 1]).sum() < 0: N_ *= -1; T = T[:, ::-1]
# how open each spot is to the sky: soft shade in the folds and between arm and coat
aoN = 40; rng = np.random.default_rng(1); D = rng.normal(size=(aoN, 3)); D /= np.linalg.norm(D, axis=1, keepdims=True); occ = np.zeros(len(P_))
for q in D:
    q = np.where((N_ @ q)[:, None] < 0, -q, q)
    for s in (.03, .07, .12): i = np.round((P_ + N_ * .01 + q * s - [-.42, -.03, -.30]) / h).astype(int); i = np.clip(i, 0, np.array(d.shape) - 1); occ += (d[i[:, 0], i[:, 1], i[:, 2]] < 0) / 3
ao = np.clip(1 - occ / aoN * 1.5, .12, 1)
b = np.array([len(P_), len(T)], np.uint32).tobytes() + np.round(P_ / 2 * 32767).astype('<i2').tobytes() + (b'' if len(P_) % 2 == 0 else b'\0\0') + np.concatenate([np.round(N_ * 127), np.round(ao * 127)[:, None]], 1).astype(np.int8).tobytes() + T.astype('<u2').tobytes(); import base64, json; open(sys.argv[1], 'w').write(json.dumps(base64.b64encode(b).decode())); print(len(P_), len(T), len(b) // 1024, 'KB', P_.min(0), P_.max(0))
if '--look' in sys.argv:
    reset(420, 560, 32); world(((0, '#05030b'), (1, '#160640')), 1.); q = obj(mesh(P_[:, [0, 2, 1]] * [1, -1, 1], T), solid('#141020', .6), smooth=True); plane(20, solid('#1a0a40', .2, 0, 1.)); area((-3, 3, 2.5), (0, 0, 1), 1.5, 260, '#5a7bff'); area((3, 3, 2.5), (0, 0, 1), 1.5, 300, '#ff3d9a'); area((0, -4, 4), (0, 0, 1), 2, 60); cam((0, -3.6, 3.1), (0, 0, .85), 60); render('figure')
