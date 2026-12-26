// The cards: one curved, round-cornered screen that can be any shape, and the pictures drawn on it.
import * as THREE from 'three';
import { COINS, IDS } from '../coins.js';
import { feed, money, signed } from '../lib/feed.js';

const W = 720, H = 480, tint = (x, stops, ...a) => { const g = x.createLinearGradient(...a); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
const canvas = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const pill = (x, X, Y, w, h, fill) => { x.beginPath(); x.roundRect(X, Y, w, h, h / 2); x.fillStyle = fill; x.fill(); };

// an advert that lies over the coin's picture
export function advert(id) {
  const c = canvas(), x = c.getContext('2d'), { name, ad } = COINS[id]; x.fillStyle = tint(x, [[0, 'rgba(6,3,16,.86)'], [.42, 'rgba(6,3,16,.5)'], [.72, 'rgba(6,3,16,0)']], 0, 0, W, 0); x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff'; x.font = '500 27px Kanit'; x.fillText(name.toUpperCase(), 46, 74); x.font = 'italic 500 60px "Playfair Display"'; x.letterSpacing = '-1px'; let s = 60; const fit = w => { x.font = `italic 500 ${s}px "Playfair Display"`; return x.measureText(w).width; }; while (Math.max(...ad.map(fit)) > W * .66) s -= 2; ad.forEach((l, i) => x.fillText(l, 44, 196 + i * s * 1.12)); x.letterSpacing = '0px';
  pill(x, 46, H - 104, 178, 56, 'rgba(255,255,255,.94)'); x.fillStyle = '#12061f'; x.font = '500 23px Kanit'; x.textAlign = 'center'; x.fillText('SWAP NOW', 46 + 89, H - 68); return c;
}
// a live price board
export function board(id, c = canvas()) {
  const x = c.getContext('2d'), up = feed.change(id, 1), h = feed.hist[id].slice(-30), lo = Math.min(...h), hi = Math.max(...h), on = up >= 0 ? '#7dffc4' : '#ff7ab0'; x.clearRect(0, 0, W, H);
  x.fillStyle = tint(x, [[0, '#2a0f63'], [.55, '#150735'], [1, '#0a0420']], 0, 0, W, H); x.fillRect(0, 0, W, H);
  const X = i => W * i / (h.length - 1), Y = v => H - 40 - (hi > lo ? (v - lo) / (hi - lo) : .5) * 170; x.beginPath(); h.forEach((v, i) => x[i ? 'lineTo' : 'moveTo'](X(i), Y(v))); x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = tint(x, [[0, '#6a2bff'], [.6, '#c04dff'], [1, '#fff']], 0, 0, W, 0); x.stroke(); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fillStyle = tint(x, [[0, 'rgba(168,77,255,.55)'], [1, 'rgba(168,77,255,0)']], 0, H - 210, 0, H); x.fill();
  x.fillStyle = '#fff'; x.font = '500 34px Kanit'; x.fillText(COINS[id].name, 44, 76); x.fillStyle = 'rgba(255,255,255,.6)'; x.font = '300 28px Kanit'; x.fillText(id.toUpperCase(), 44, 114); x.font = '500 86px Kanit'; x.fillStyle = '#fff'; const m = money(feed.px[id]); let s = 86; while (x.measureText(m).width > W - 90) { s -= 4; x.font = `500 ${s}px Kanit`; } x.fillText(m, 40, 212);
  x.font = '500 30px Kanit'; const t = signed(up), w = x.measureText(t).width + 40; pill(x, W - 44 - w, 44, w, 52, 'rgba(255,255,255,.1)'); x.fillStyle = on; x.fillText(t, W - 24 - w, 81); return c;
}
// plain statements, white-hot type on lava
export function note(big, small) {
  const c = canvas(), x = c.getContext('2d'); x.fillStyle = '#0b0518'; x.fillRect(0, 0, W, H); for (const [cx, cy, r, a, b] of [[W * .2, H * 1.1, 520, '#8b2bff', 1], [W * .95, H * .9, 420, '#ff2d8d', .8], [W * .6, H * 1.25, 380, '#ffd9ff', .7]]) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, a); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = b; x.fillStyle = g; x.fillRect(0, 0, W, H); } x.globalAlpha = 1;
  x.fillStyle = '#fff'; let s = 170; do { s -= 4; x.font = `500 ${s}px Kanit`; } while (x.measureText(big).width > W - 90); x.fillText(big, 40, 60 + s * .86); x.font = '300 36px Kanit'; small.split('|').forEach((l, i) => x.fillText(l, 46, H - 84 + i * 42)); return c;
}

const T = (c, r) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = r; return t; };
export const paper = (c, r = 4) => T(c, r);
export async function arts(base = './art/', an = 4) {
  const L = new THREE.TextureLoader(), out = {}; await Promise.all(IDS.map(id => L.loadAsync(base + id + '.webp').then(t => { t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = an; out[id] = t; }))); return out;
}

const geo = new THREE.PlaneGeometry(1, 1, 22, 1), blankT = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blankT.needsUpdate = true;
const VS = /* glsl */`uniform vec2 size; uniform float bend, pad; varying vec2 p; varying float far;
void main(){ vec2 s = size + pad*2.; p = position.xy*s; vec3 q = vec3(p, 0.); if (abs(bend) > .0005) { float r = size.x/bend, a = p.x/r; q = vec3(sin(a)*r, p.y, r - cos(a)*r); } vec4 m = modelViewMatrix*vec4(q,1.); far = -m.z; gl_Position = projectionMatrix*m; }`;
const FS = /* glsl */`uniform sampler2D art, lab; uniform vec2 size; uniform float rad, has, words, dim, hot, blur, show, t, seed, line, mir; uniform vec3 tone; varying vec2 p; varying float far;
float box(vec2 q, vec2 b, float r){ q = abs(q) - b + r; return length(max(q,0.)) + min(max(q.x,q.y),0.) - r; }
void main(){
  float d = box(p, size*.5, rad), w = fwidth(d)*.9 + 1e-5, in_ = smoothstep(w, -w, d); vec2 u = p/size; if (!gl_FrontFacing) u.x = -u.x; float k = size.x/size.y; vec2 a = k > 1. ? vec2(u.x, u.y/k) : vec2(u.x*k, u.y);
  vec3 c = has > .5 ? texture2D(art, a + .5, blur).rgb : vec3(.05,.02,.12); vec4 l = texture2D(lab, u + .5, blur); c = mix(c, l.rgb/max(l.a,.001), l.a*words);
  float sweep = exp(-pow((u.x + u.y*.35 - (fract(t*.07 + seed)*5. - 1.6))*5., 2.)); c += sweep*.10*vec3(.85,.75,1.); c *= dim*(1. - .22*dot(u,u)*2.);                    // a slow sheen, darker corners
  float e = smoothstep(line*1.0 + w, line - w, abs(d + line)); c = mix(c, mix(vec3(.72,.55,1.), vec3(.93,.83,1.), hot)*(.55 + .5*hot)*max(dim,.35), e*(.32 + .62*hot));             // lit rim
  float o = exp(-max(d,0.)*(7.5/max(size.y,.001)))*(1. - in_); vec3 gl = tone*o*hot*.85;                                                                                 // spill around the lit card
  float A = in_*show; gl_FragColor = vec4(c*A + gl*show, A); if (mir > 0.) gl_FragColor *= mir;
  if (gl_FragColor.a < .003 && dot(gl_FragColor.rgb, vec3(1.)) < .004) discard; }`;
export function makeCard({ art = null, lab = null, seed = 0 }) {
  const u = { art: { value: art || blankT }, lab: { value: lab || blankT }, size: { value: new THREE.Vector2(1, 1) }, bend: { value: 0 }, pad: { value: 0 }, rad: { value: .06 }, has: { value: art ? 1 : 0 }, words: { value: art ? 0 : 1 }, dim: { value: 1 }, hot: { value: 0 }, blur: { value: 0 }, show: { value: 1 }, t: { value: 0 }, seed: { value: seed }, line: { value: .008 }, tone: { value: new THREE.Vector3(.56, .20, 1.) }, mir: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }), o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.userData.u = u; return o;
}
// the same card, seen in the polished floor
export function mirror(card) { const u = card.userData.u, v = { ...u, mir: { value: .3 }, blur: { value: 2.4 }, hot: { value: 0 } }, m = card.material.clone(); m.uniforms = v; const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.userData.u = v; o.matrixAutoUpdate = false; return o; }
