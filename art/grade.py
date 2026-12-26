# grade.py in.npy out.webp [bloom=.35] [exp=1] [size=0] [q=86] [sat=1.08] [vig=.0] : bloom, film curve, colour, grain
import os, sys
import cv2, numpy as np
from PIL import Image
a = sys.argv; k = dict(x.split('=') for x in a[3:]); f = lambda n, d: float(k.get(n, d))
im = np.load(a[1]).astype(np.float32); al = im[..., 3:4]; c = im[..., :3] * f('exp', 1); c = np.nan_to_num(c, posinf=50); H, W = c.shape[:2]
hi = np.minimum(c, 14.); L = hi.max(2, keepdims=True); hi = hi * np.clip((L - .55) / (L + 1e-4), 0, 1); b = 0
for s, w in ((.004, .5), (.012, .3), (.035, .2), (.09, .13)): g = cv2.GaussianBlur(cv2.resize(hi, (W // 2, H // 2), interpolation=cv2.INTER_AREA), (0, 0), s * W / 2); b = b + cv2.resize(g, (W, H), interpolation=cv2.INTER_CUBIC) * w
glow = np.maximum(b, 0) * f('bloom', .35); c = c + glow
if f('vig', 0): y, x = np.mgrid[0:H, 0:W]; r = np.hypot((x / W - .5) * 2, (y / H - .5) * 2); c = c * (1 - f('vig', 0) * np.clip(r - .5, 0, 1) ** 1.6)[..., None]
m = c.max(2, keepdims=True); t = m * (1 + m / 9.) / (1 + m) ; out = c / (m + 1e-6) * t; des = np.clip((m - 2.2) / 14, 0, .75); out = out + (t - out) * des      # keep the hue while it brightens, then burn to white
l = (out * [.2126, .7152, .0722]).sum(2, keepdims=True); out = l + (out - l) * f('sat', 1.08); out = np.clip(out, 0, 1); s = np.where(out <= .0031308, out * 12.92, 1.055 * out ** (1 / 2.4) - .055); rng = np.random.default_rng(3)
s = s + rng.normal(0, .004, (H, W, 1)); A = np.clip(al + (glow.max(2, keepdims=True) * 1.2 if k.get('halo') else 0), 0, 1)
if al.min() < .999: s = np.where(A > 1e-3, s, 0)
o = np.clip(np.concatenate([s, A], 2) * 255 + .5, 0, 255).astype(np.uint8); o = Image.fromarray(o if al.min() < .999 else o[..., :3])
z = int(f('size', 0)); o = o.resize((z, round(z * H / W)), Image.LANCZOS) if z and z != W else o
o.save(a[2], quality=int(f('q', 86)), method=6) if a[2].endswith('webp') else o.save(a[2], quality=92) if o.mode == 'RGB' else o.save(a[2]); print(a[2], o.size, os.path.getsize(a[2]) // 1024, 'KB')
