// The cutting room. A film is a list of shots; every shot can be drawn at any moment, so two of them can share the
// screen, one on each side of a moving line of light. That line is the only transition this film needs.
import * as THREE from 'three';
import { stage } from '../src/gl/stage.js';
import { loadCoinAssets, makeEnv, makeCoin } from '../src/gl/coin.js';
import { shoot } from '../src/gl/sprites.js';
import { Post } from './post.js';
import { E, clamp, lerp } from './keys.js';
export const Q = new URLSearchParams(location.search), W = +(Q.get('w') || 1920), H = +(Q.get('h') || 1080), SC = +(Q.get('s') || 1), TALL = H > W, FOV = 26, D = H / 2 / Math.tan(FOV / 2 * Math.PI / 180);
// how long one sub-frame lasts. Something thin and fast is drawn as wide as the way it covers in that time, so the
// sub-frames join into one smooth smear instead of a row of stripes
export const sub = { dt: 0 }, smear = (f, t) => Math.abs(f(t + sub.dt / 2) - f(t - sub.dt / 2)) / 2;
export const rng = (a = 7) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// every sub-frame looks through a slightly different part of the pixel, so the blur smooths edges as well
const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }, nudge = (cam, i, n) => { const w = Math.round(W * SC), h = Math.round(H * SC); if (n < 2) { cam.clearViewOffset(); return; } cam.setViewOffset(w, h, hal(i + 1, 2) - .5, hal(i + 1, 3) - .5, w, h); };
const HALF = `uniform vec4 ln; uniform vec3 bd; uniform vec2 sz; float cutline(vec2 v){ vec2 p = (v - .5)*sz; float q = dot(p, vec2(-ln.y, ln.x)); return dot(p, ln.xy) - ln.z - bd.x*exp(-pow((q - bd.y)/bd.z, 2.)); }`;
class CutPost extends Post {
  constructor(...a) { super(...a); const M = (f, u) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 v; ' + HALF + f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
    this.L = { ln: { value: new THREE.Vector4(1, 0, 0, 0) }, bd: { value: new THREE.Vector3(0, 0, 300) }, sz: { value: new THREE.Vector2(W, H) } }; this.half = M('uniform sampler2D t; uniform float k, side; void main(){ float s = cutline(v)*side; gl_FragColor = vec4(pow(texture2D(t,v).rgb, vec3(2.2))*k*clamp(s/(2.*max(ln.w,.7)) + .5, 0., 1.), 1.); }', { ...this.L, t: { value: null }, k: { value: 1 }, side: { value: 1 } });
    this.glowline = M(`uniform float k; void main(){ float s = cutline(v), f = max(ln.w - 2.3, 0.), a = max(abs(s) - f, 0.); vec3 c = mix(vec3(.10,.28,1.), vec3(1.,.25,.04), clamp(s/(2.*max(ln.w,.5)) + .5, 0., 1.)); gl_FragColor = vec4((vec3(1.,.95,.90)*(exp(-pow(a/2.6,2.))*2.6 + exp(-a/7.)*.55)*19.7/(19.7 + 6.3*f) + c*(exp(-a/26.)*.85 + exp(-a/110.)*.20)*88./(88. + 2.1*f))*k, 1.); }`, { ...this.L, k: { value: 1 } }); }
  takeHalf(k, side) { const r = this.r; r.copyFramebufferToTexture(this.shot); const ac = r.autoClear; r.autoClear = false; const u = this.half.uniforms; u.t.value = this.shot; u.k.value = k; u.side.value = side; this.pass(this.half, this.acc); r.autoClear = ac; r.setRenderTarget(null); }
  light(k) { const r = this.r, ac = r.autoClear; r.autoClear = false; this.glowline.uniforms.k.value = k; this.pass(this.glowline, this.acc); r.autoClear = ac; r.setRenderTarget(null); }
}
export async function studio() {
  for (const f of ['850 40px "Science Gothic"', '100 40px "Science Gothic"', '600 20px "Instrument Sans"', '500 20px "Shantell"']) await document.fonts.load(f); await document.fonts.ready;
  const cv = document.querySelector('canvas'); cv.width = W * SC; cv.height = H * SC; const r = new THREE.WebGLRenderer({ canvas: cv, antialias: Q.has('aa'), alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(W * SC, H * SC, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.06;
  const env = makeEnv(r); Object.assign(stage, { ok: true, renderer: r, scene: new THREE.Scene(), env, w: W, h: H, dpr: SC }); await loadCoinAssets('/img/'); shoot(320);
  const post = new CutPost(r, Math.round(W * SC), Math.round(H * SC)), L = new THREE.TextureLoader(), tex = async (f, { mip = true, wrap } = {}) => { const t = await L.loadAsync(f); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; if (wrap) t.wrapS = t.wrapT = wrap; if (!mip) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } return t; };
  const set = (o = {}) => { const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, W / H, 20, 40000); cam.position.z = D; scene.environment = env; return { scene, cam, look: { glow: .34, vig: .30, ca: .5, expo: 1, fade: 1, white: 0, grain: .022, foc: [.5, .5, 0, .3], ...o }, coin(q) { const c = makeCoin({ detail: 'hi', ...q }); scene.add(c); return c; },
      // a picture that always fills the frame behind everything: frag gets p (px from the centre, y up), v (0..1), t
      back(frag, u = {}, order = -100) { const uu = { t: { value: 0 }, sz: { value: new THREE.Vector2(W, H) }, ...u }, decl = Object.entries(u).map(([k, x]) => `uniform ${x.value?.isTexture ? 'sampler2D' : x.value?.isColor || x.value?.isVector3 ? 'vec3' : x.value?.isVector4 ? 'vec4' : x.value?.isVector2 ? 'vec2' : 'float'} ${k};`).join(' '); const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: uu, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 v; uniform float t; uniform vec2 sz; ${decl} float h1(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); } float fb(vec2 p){ return ns(p)*.5 + ns(p*2.1 + 9.)*.28 + ns(p*4.3 + 3.)*.15 + ns(p*8.7)*.07; } void main(){ vec2 p = (v - .5)*sz; vec3 col = vec3(0.); ${frag} col += (h1(gl_FragCoord.xy + t) - .5)/200.; gl_FragColor = vec4(max(col, 0.), 1.); }` })); m.renderOrder = order; m.frustumCulled = false; m.u = uu; scene.add(m); return m; } }; };
  // ---- the edit
  const cuts = []; // { at, shot, line: { dur, ang, bend } } in order
  const line = (c, t) => { if (c.track) { const k = c.track(t); return { n: [-1, 0], bend: 0, w: smear(x => c.track(x).d, t), ...k }; } const n = [Math.cos(c.ang), Math.sin(c.ang)], reach = (Math.abs(n[0]) * W + Math.abs(n[1]) * H) / 2 + 40, qa = x => E[c.ease || 'soft'](clamp((x - c.at + c.dur * (c.lead ?? .5)) / c.dur)), da = x => lerp(-reach, reach, qa(x)), q = qa(t); return { n, d: da(t), w: smear(da, t), bend: Math.sin(q * Math.PI) * (c.bend || 0), on: q > 0 && q < 1 }; };
  // a coin that spins too fast to count its ridges does not show them
  const ridges = (c, s) => { const U = c.userData, q = c.quaternion; if (U.qs && s !== U.ts) { const dt = Math.abs(s - U.ts); if (dt < .05) U.rate = q.angleTo(U.qs) / dt; } (U.qs ||= q.clone()).copy(q); U.ts = s; U.u.uReed.value = 1 - clamp(((U.rate || 0) - 5) / 9); };
  const put = (shot, s, i, n) => { shot.draw(s); if (!shot.coins) { shot.coins = []; shot.scene.traverse(o => { if (o.userData.u?.uReed) shot.coins.push(o); }); } for (const c of shot.coins) ridges(c, s); nudge(shot.cam, i, n); r.setRenderTarget(null); r.render(shot.scene, shot.cam); };
  const U = post.u, blend = (a, b, k) => { const la = a.look, lb = b ? b.look : la; for (const f of ['glow', 'vig', 'ca', 'expo', 'fade', 'white', 'grain']) U[f].value = lerp(la[f], lb[f], k); U.foc.value.set(...la.foc.map((x, i) => lerp(x, lb.foc[i], i === 2 ? k : k > .5 ? 1 : 0))); };
  async function frame(T, n = 6, f = 0, q = .95, shutter = st.shutter?.(T) ?? .55, fps = 30) {
    // the shutter is open around T, but never across a hard cut: the frame on the cut belongs to the new shot alone
    const end = T + .5 * shutter / fps, cut = cuts.find(c => !c.dur && !c.track && c.at > 0 && c.at > T - .5 * shutter / fps && c.at <= end), beg = cut ? cut.at : T - .5 * shutter / fps, len = n > 1 ? end - beg : 0;
    post.begin(); sub.dt = len / n; let A, B, mix = 0; for (let i = 0; i < n; i++) { const s = Math.max(0, n > 1 ? beg + (i + .5) / n * len : T); let k = 0; while (k + 1 < cuts.length && s >= cuts[k + 1].at) k++;
      let c = cuts[k + 1], l = (c?.dur || c?.track) && line(c, s); if (!l?.on) { c = cuts[k]; l = k > 0 && (c?.dur || c?.track) && line(c, s); if (!l?.on) c = null; }
      if (!c) { A = cuts[k].shot; put(A, s, i, n); post.take(1 / n); B = null; mix = 0; }
      else { const j = cuts.indexOf(c); A = cuts[j - 1].shot; B = c.shot; const P = post.L; P.ln.value.set(l.n[0], l.n[1], l.d, l.w); P.bd.value.set(l.bend, c.at2 || 0, c.wide || 420); put(A, s, i, n); post.takeHalf(1 / n, 1); put(B, s, i, n); post.takeHalf(1 / n, -1); post.light((c.glow ?? 1) / n); mix = clamp((l.d / W) + .5); } }
    blend(A, B, mix); post.end(f); return cv.toDataURL('image/jpeg', q);
  }
  const st = { r, env, post, set, cuts, frame, tex, cv }; return st;
}
