# cracks.py out.webp : R = distance to the big cracks, G = to the hairline ones, B = rough cast surface
import sys, numpy as np; from scipy.spatial import cKDTree; from scipy import ndimage as ndi; from PIL import Image
N = 768; rng = np.random.default_rng(12); y, x = np.mgrid[-1:1:N * 1j, -1:1:N * 1j]
def noise(s, seed, oct=5, f=.55): r = np.random.default_rng(seed); o = 0; a = 1; [(o := o + a * ndi.zoom(r.normal(size=(int(s * 2 ** k) + 4,) * 2), N / (int(s * 2 ** k) + 1), order=3)[:N, :N], a := a * f) for k in range(oct)]; return o / np.abs(o).max()
def edge(n, seed, wx, wy): r = np.random.default_rng(seed); p = r.uniform(-1.4, 1.4, (n, 2)); q = np.stack([x + wx, y + wy], -1).reshape(-1, 2); d, i = cKDTree(p).query(q, 2); a, b = p[i[:, 0]], p[i[:, 1]]; return ((d[:, 1] ** 2 - d[:, 0] ** 2) / (2 * np.linalg.norm(a - b, axis=1) + 1e-6)).reshape(N, N)
w1, w2 = noise(4, 1) * .22, noise(4, 2) * .22; big = edge(22, 5, w1, w2); fine = edge(150, 8, w1 * 1.2, w2 * 1.2); zone = np.clip(noise(3, 9, 3) * 1.5 + .75, .15, 1); big = big / zone; near = np.clip(1 - big / .22, 0, 1); fine = fine / (near * zone + .02)
rough = noise(24, 4, 4, .7) * .5 + .5; o = np.stack([np.clip(big / .12, 0, 1), np.clip(fine / .06, 0, 1), rough], -1); Image.fromarray((o * 255).astype(np.uint8)).save(sys.argv[1], quality=82, method=6); import os; print(os.path.getsize(sys.argv[1]) // 1024, 'KB')
