// Pieces that travel between shots: the "for" pill, the beam, and the words.
import * as THREE from 'three';
import { GLOW } from '../src/gl/light.js';
import { W, H, SC } from './studio.js';
export const R0 = 430, PILL = 4.4;
// the same pill that sits between the two cards in the app (68 x 38 there), drawn big
export function pill(k = PILL, res = 2) { const w = 68, h = 38, m = 8, cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = (w + m * 2) * k * res; cv.height = (h + m * 2) * k * res; x.scale(k * res, k * res); x.translate(w / 2 + m, h / 2 + m); x.beginPath(); x.roundRect(-34, -19, 68, 38, 19); x.fillStyle = '#0a0b14'; x.fill(); const g = x.createLinearGradient(-34, 0, 34, 0); g.addColorStop(0, '#ff5a1c'); g.addColorStop(1, '#2f62ff'); x.strokeStyle = g; x.lineWidth = 2; x.stroke(); x.font = '750 17px "Science Gothic", sans-serif'; x.letterSpacing = '-0.3px'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText('for', 0, 6);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const q = new THREE.Mesh(new THREE.PlaneGeometry((w + m * 2) * k, (h + m * 2) * k), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); q.renderOrder = 80; return q; }
// the line of light, for shots that sweep it themselves. ln = nx, ny, distance from the centre in px
export function beam(scene, order = 70) { const u = { ln: { value: new THREE.Vector3(1, 0, 0) }, bd: { value: new THREE.Vector3(0, 0, 420) }, sz: { value: new THREE.Vector2(W, H) }, k: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...GLOW, uniforms: u, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 v; uniform vec3 ln, bd; uniform vec2 sz; uniform float k; void main(){ vec2 p = (v - .5)*sz; float s = dot(p, ln.xy) - ln.z - bd.x*exp(-pow((dot(p, vec2(-ln.y,ln.x)) - bd.y)/bd.z, 2.)), a = abs(s); vec3 c = mix(vec3(.15,.38,1.), vec3(1.,.36,.08), step(0.,s)); gl_FragColor = vec4((vec3(1.,.96,.92)*(exp(-pow(a/2.4,2.)) + exp(-a/6.)*.5) + c*(exp(-a/22.)*.75 + exp(-a/90.)*.22))*k, 0.); }` })); m.renderOrder = order; m.frustumCulled = false; m.u = u; scene.add(m); return m; }
// put a line (px from the centre) into the seam a glyph or a coin understands (device pixels from the corner)
export const seam = (v, nx, ny, d) => v.set(nx, ny, (nx * W / 2 + ny * H / 2 + d) * SC);
export const reach = (nx, ny) => (Math.abs(nx) * W + Math.abs(ny) * H) / 2 + 60;
