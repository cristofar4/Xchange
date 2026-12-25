// Flat pictures of the 3D coins, photographed once at start-up, for use on 2D canvases and in the page.
import * as THREE from 'three';
import { stage } from './stage.js';
import { COINS, makeCoin } from './coin.js';

const shots = {};
export function shoot(size = 256, yaw = -.24, pitch = -.16) {
  if (!stage.ok) return shots; const r = stage.renderer, rt = new THREE.WebGLRenderTarget(size, size, { samples: 4, colorSpace: THREE.SRGBColorSpace }), s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 1, 100); s.environment = stage.env; cam.position.z = 6.1;
  const c = makeCoin({ radius: 1, detail: 'hi' }); c.rotation.set(pitch, yaw, 0); s.add(c); const buf = new Uint8Array(size * size * 4), old = r.getRenderTarget();
  for (const id of Object.keys(COINS)) {
    c.set(id); r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(s, cam); r.readRenderTargetPixels(rt, 0, 0, size, size, buf);
    const cv = document.createElement('canvas'); cv.width = cv.height = size; const x = cv.getContext('2d'), im = x.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let i = 0; i < size; i++) { const a = ((size - 1 - y) * size + i) * 4, b = (y * size + i) * 4, al = buf[a + 3] / 255 || 1; for (let k = 0; k < 3; k++) im.data[b + k] = Math.min(255, buf[a + k] / al); im.data[b + 3] = buf[a + 3]; }
    x.putImageData(im, 0, 0); shots[id] = cv;
  }
  r.setRenderTarget(old); rt.dispose(); c.material.dispose(); return shots;
}
// no WebGL: the same pictures, taken beforehand
export const flat = (base = './img/flat/') => Promise.all(Object.keys(COINS).map(id => { const i = new Image(); i.src = base + id + '.webp'; return i.decode().then(() => { shots[id] = i; }, () => {}); }));
export const sprite = id => shots[id];
// put a coin picture into an element: <i data-coin="btc">
export function dress(root = document) { root.querySelectorAll('[data-coin]').forEach(e => { const id = e.dataset.coin; if (!shots[id] || e.dressed === id) return; e.dressed = id; const c = document.createElement('canvas'), n = Math.round((e.clientWidth || 40) * Math.min(3, devicePixelRatio || 1)); let q = shots[id]; while (q.width > n * 2) { const h = document.createElement('canvas'); h.width = h.height = q.width / 2; h.getContext('2d').drawImage(q, 0, 0, h.width, h.width); q = h; } c.width = c.height = n; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(q, 0, 0, n, n); e.replaceChildren(c); }); }
