// One set, one light rig, one phone in two hands: everything the film is shot on.
import * as THREE from 'three';
import { stage } from '../src/gl/stage.js';
import { lavaCoin } from '../src/gl/lavacoin.js';
import { makeEnv } from './gl/env.js';
import { sprites } from './gl/sprites.js';
import { makeHands, makePhone, PLATE } from './gl/phone.js';
import { makeApp } from './gl/appscreen.js';
import { halo, track, dust, blade, beams, GLOW, VS } from './gl/light.js';
import { Post } from './post.js';
import { sheets } from './views.js';

// every sub-frame looks through a slightly different part of the pixel, so the blur smooths edges as well
const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
export const nudge = (cam, i, n) => { const w = Math.round(W * SC), h = Math.round(H * SC); if (n < 2) { cam.clearViewOffset(); return; } cam.setViewOffset(w, h, hal(i + 1, 2) - .5, hal(i + 1, 3) - .5, w, h); };
export const rng = (a = 7) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const Q = new URLSearchParams(location.search), W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1350), SC = +(Q.get('s') || 1); // SC: draw the same frame smaller or bigger

export async function world() {
  await Promise.all(['300 20px Kanit', '400 20px Kanit', '500 20px Kanit', '600 20px Kanit', 'italic 500 20px "Playfair Display"'].map(f => document.fonts.load(f))); await document.fonts.ready;
  const cv = document.querySelector('canvas'); cv.width = W * SC; cv.height = H * SC; const r = new THREE.WebGLRenderer({ canvas: cv, antialias: Q.has('aa'), alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(W * SC, H * SC, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.06; r.autoClear = true;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, W / H, 20, 30000); cam.position.z = H / 2 / Math.tan(13 * Math.PI / 180); scene.environment = makeEnv(r); Object.assign(stage, { ok: true, renderer: r, scene, camera: cam, env: scene.environment, w: W, h: H, dpr: SC });
  await sprites(); const app = makeApp(+(Q.get('ui') || 3.6), sheets), hands = await makeHands('/film/img/hands-phone.webp'), phone = makePhone(app.cv), rig = new THREE.Group(); rig.add(phone, hands); phone.userData.body.renderOrder = 20; phone.userData.glass.renderOrder = 21; hands.renderOrder = 22; phone.userData.tx.anisotropy = 16;
  const R = rng(3), ha = halo(), t0 = track(false, 1), t1 = track(true, 1), bl = blade(), du = dust(220, R), be = beams(); be.renderOrder = -90; be.material.uniforms.asp.value = W / H; ha.renderOrder = 0; du.renderOrder = 50; t0.renderOrder = 2; t1.renderOrder = 24; bl.renderOrder = 60;
  // the air: magenta from the left, violet from the right
  const air = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { a: { value: 1 }, b: { value: 1 }, sz: { value: new THREE.Vector2(W, H) }, sp: { value: 1 }, base: { value: new THREE.Color(.0275, .0157, .0588) }, win: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 v; uniform float a, b, sp, win; uniform vec2 sz; uniform vec3 base; void main(){ vec2 p = (v - .5)*sz/sz.y; float w = sz.x/sz.y*.5; vec2 l = (p - vec2(-w*.62, .02))/vec2(.62,.62)/sp, r = (p - vec2(w*.62, -.02))/vec2(.62,.62)/sp; float k = mix(1., smoothstep(0.,.30,v.x)*smoothstep(1.,.70,v.x)*smoothstep(0.,.24,v.y)*smoothstep(1.,.78,v.y), win); vec3 c = base + (vec3(.95,.10,.50)*a*.34*exp(-dot(l,l)*3.4) + vec3(.34,.10,1.)*b*.52*exp(-dot(r,r)*3.4))*k; gl_FragColor = vec4(c, 1.); }' })); air.renderOrder = -100; air.frustumCulled = false;
  scene.add(air, be, ha, t0, t1, du, bl, rig);
  // sparks and shock rings, worked out from time alone so any frame can be drawn on its own
  const bursts = []; const burst = (at, x, y, z, col, n = 70, v = 520, size = 5, life = 1.3) => { const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = R() * 6.283, u = Math.pow(R(), .6); s.set([Math.cos(a) * u, Math.sin(a) * u * .9 + .25, (R() - .3), .35 + R() * .65], i * 4); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 4)); const m = new THREE.ShaderMaterial({ ...GLOW, uniforms: { q: { value: -1 }, v: { value: v }, k: { value: size * SC }, c: { value: new THREE.Color(col) } }, vertexShader: 'attribute vec4 s; uniform float q, v, k; varying float a; void main(){ float t = max(q,0.); float d = (1. - exp(-t*3.2))/3.2; vec3 p = s.xyz*v*d*1.9; p.y -= 260.*t*t*.5; a = step(0.,q)*(1. - smoothstep(s.w*.5, s.w, t/1.3)); vec4 e = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*e; gl_PointSize = k*(1.6 - t*.7)*(.5 + s.w); }', fragmentShader: 'uniform vec3 c; varying float a; void main(){ float r = length(gl_PointCoord - .5)*2.; gl_FragColor = vec4((c + .5*exp(-r*r*9.))*exp(-r*r*3.)*smoothstep(1.,.7,r)*a*1.4, 0.); }' }); const o = new THREE.Points(g, m); o.position.set(x, y, z); o.frustumCulled = false; o.renderOrder = 58; scene.add(o); const ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...GLOW, uniforms: { q: { value: -1 }, c: { value: new THREE.Color(col) } }, vertexShader: VS, fragmentShader: 'varying vec2 v; uniform float q; uniform vec3 c; void main(){ if (q < 0. || q > 1.) discard; float r = length(v), R = .15 + .8*(1. - pow(1. - q, 3.)), w = .004 + .020*(1. - q); float d = (r - R)/w; float e = exp(-d*d) + .16*exp(-abs(r - R)*16.)*step(r,R); gl_FragColor = vec4((c + .35*exp(-d*d*3.))*e*pow(1. - q, 1.8)*.62, 0.); }' })); ring.position.set(x, y, z - 5); ring.scale.setScalar(v * .8); ring.renderOrder = 57; scene.add(ring); bursts.push({ at, o, ring, life }); return { o, ring }; };
  const post = new Post(r, Math.round(W * SC), Math.round(H * SC));
  const world = { r, scene, cam, rig, app, hands, phone, ha, t0, t1, bl, du, be, air, burst, bursts, post, async coin(a, b) { const c = await lavaCoin(a, b); scene.add(c); return c; }, PLATE,
    // where a point of the app screen is in the world
    ui(x, y, z = 0) { const k = (PLATE.pw - 24.5) / 380; return phone.localToWorld(new THREE.Vector3((x - 190) * k, (410 - y) * k, z)); },
    // draw at one instant; draw(t) sets everything
    async frame(draw, t, n = 6, f = 0, q = .95, shutter = .55, fps = 30) { post.begin(); for (let i = 0; i < n; i++) { const s = t + (n > 1 ? (i + .5) / n - .5 : 0) * shutter / fps; for (const b of bursts) { b.o.material.uniforms.q.value = s - b.at; b.ring.material.uniforms.q.value = (s - b.at) / .55; b.o.visible = s > b.at && s < b.at + b.life; b.ring.visible = s > b.at && s < b.at + .55; } draw(s); nudge(cam, i, n); if (app.draw()) phone.userData.tx.needsUpdate = true; r.setRenderTarget(null); r.render(scene, cam); post.take(1 / n); } post.end(f); return cv.toDataURL('image/jpeg', q); } };
  return world;
}
