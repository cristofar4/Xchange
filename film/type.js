// Type as an object: words and letters as planes in the scene, in world pixels, baseline at y = 0.
import * as THREE from 'three';
export const ST = ['ultra-condensed', 'extra-condensed', 'condensed', 'semi-condensed', 'normal', 'semi-expanded', 'expanded', 'extra-expanded', 'ultra-expanded'];
const probe = document.createElement('canvas').getContext('2d');
const face = (x, px, { wght = 850, st = 'normal', font = 'Science Gothic', track = -.012, italic = false }) => { x.font = `${italic ? 'italic ' : ''}${wght} ${px}px "${font}"`; x.fontStretch = st; x.letterSpacing = px * track + 'px'; };
export const measure = (s, px, o = {}) => { face(probe, px, o); return probe.measureText(s).width; };
// what a glyph can do: take a colour, fade, and be cut by the line (seam = nx, ny, d in canvas pixels; keep -1 or 1 = which side stays)
const VS = 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const mat = (map, color, o) => new THREE.ShaderMaterial({ transparent: true, depthTest: !!o.depth, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { map: { value: map }, c: { value: new THREE.Color(color).convertLinearToSRGB() }, c2: { value: new THREE.Color(o.color2 || color).convertLinearToSRGB() }, a: { value: 1 }, seam: { value: new THREE.Vector3(1, 0, 0) }, keep: { value: 0 }, soft: { value: .8 }, wipe: { value: new THREE.Vector2(-1, 2) }, edge: { value: 0 } }, vertexShader: VS, fragmentShader: `varying vec2 v; uniform sampler2D map; uniform vec3 c, c2, seam; uniform float a, keep, edge, soft; uniform vec2 wipe;
  void main(){ float k = texture2D(map, v).a*a; float s = dot(gl_FragCoord.xy, seam.xy) - seam.z; if (keep != 0.) k *= clamp(s*keep/(2.*soft) + .5, 0., 1.); k *= step(wipe.x, v.x)*step(v.x, wipe.y); if (k < .003) discard; vec3 o = mix(c, c2, v.x); if (edge > 0.) o += vec3(1.,.8,.7)*exp(-abs(s)*.05)*edge; gl_FragColor = vec4(o, k); }` });
export function word(s, px, o = {}) {
  const res = o.res || 1.5, cv = document.createElement('canvas'), x = cv.getContext('2d'), w = measure(s, px, o), pad = px * .12, up = px * (o.up || .98), dn = px * (o.dn || .30); cv.width = Math.ceil((w + pad * 2) * res); cv.height = Math.ceil((up + dn) * res); x.scale(res, res); face(x, px, o); if (o.line) { x.lineWidth = o.line; x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.strokeText(s, pad, up); } else { x.fillStyle = '#fff'; x.fillText(s, pad, up); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.premultiplyAlpha = false; const W = w + pad * 2, H = up + dn, g = new THREE.PlaneGeometry(W, H), al = o.align || 'c'; g.translate(al === 'l' ? W / 2 - pad : al === 'r' ? -W / 2 + pad : 0, H / 2 - dn, 0); const m = new THREE.Mesh(g, mat(t, o.color || '#fff', o)); m.renderOrder = o.order ?? 40; m.w = w; m.px = px; m.u = m.material.uniforms; return m;
}
// the same word as separate letters: g.L[i] has its resting place in .home
export function letters(s, px, o = {}) {
  const g = new THREE.Group(), total = measure(s, px, o), al = o.align || 'c', x0 = al === 'l' ? 0 : al === 'r' ? -total : -total / 2; g.L = []; g.w = total; [...s].forEach((c, i) => { const a = measure(s.slice(0, i), px, o), b = measure(s.slice(0, i + 1), px, o); if (c === ' ') return; const m = word(c, px, { ...o, align: 'c' }); m.home = new THREE.Vector3(x0 + (a + b) / 2, 0, 0); m.i = g.L.length; m.ch = c; m.at = i; m.position.copy(m.home); g.add(m); g.L.push(m); }); return g;
}
