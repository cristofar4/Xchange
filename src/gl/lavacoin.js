// The coin: black cast metal split by glowing cracks. Two currencies, one on each face; the hotter
// it gets the more of it is light. The symbols come from one small atlas of outlines, so they stay sharp.
import * as THREE from 'three';
const SLOT = ['btc', 'eth', 'sol', 'xrp', 'bnb', 'doge', 'usdt', 'usdc', 'ada', 'avax', 'link', 'ltc'], HALF = .13;
export const GLOW = { btc: '#ff8a14', eth: '#7f6bff', sol: '#14e6a8', bnb: '#ffb81f', xrp: '#5a8cff', doge: '#ffc933', usdt: '#17d39a', usdc: '#3f86ff', ada: '#4a72ff', avax: '#ff2b4e', link: '#4a72ff', ltc: '#b9c9ff' };
let ready;
const load = () => ready ||= (async () => {
  const L = new THREE.TextureLoader(), get = async f => { const t = await L.loadAsync(f); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; return t; };
  const [atlas, crack] = await Promise.all([get('./img/coins.webp'), get('./gl/cracks.webp')]); crack.wrapS = crack.wrapT = THREE.MirroredRepeatWrapping;
  const p = [], b = .045, arc = (cy, a0, a1) => { for (let k = 0; k <= 5; k++) { const a = a0 + (a1 - a0) * k / 5; p.push(new THREE.Vector2(1 - b + Math.cos(a) * b, cy + Math.sin(a) * b)); } }; p.push(new THREE.Vector2(.0001, -HALF)); arc(-HALF + b, -Math.PI / 2, 0); arc(HALF - b, 0, Math.PI / 2); p.push(new THREE.Vector2(.0001, HALF));
  const geo = new THREE.LatheGeometry(p, 128); geo.rotateX(Math.PI / 2); return { atlas, crack, geo };
})();
export async function lavaCoin(a = 'btc', b = 'eth') {
  const { atlas, crack, geo } = await load(), C = h => ({ value: new THREE.Color(h) });
  const u = { atlas: { value: atlas }, crack: { value: crack }, ia: { value: 0 }, ib: { value: 0 }, ca: C('#fff'), cb: C('#fff'), heat: { value: 0 }, t: { value: 0 }, show: { value: 1 }, lit: { value: 1 }, two: { value: 1 }, seam: { value: new THREE.Vector3(1, 0, 1e9) } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, vertexShader: 'varying vec3 o, on, n, e; void main(){ o = position; on = normal; vec4 p = modelMatrix*vec4(position,1.); n = mat3(modelMatrix)*normal; e = cameraPosition - p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }', fragmentShader: /* glsl */`
    uniform sampler2D atlas, crack; uniform float ia, ib, heat, t, show, lit, two; uniform vec3 ca, cb, seam; uniform mat4 modelMatrix; varying vec3 o, on, n, e;
    float cell(vec2 p, float id){ vec2 u = clamp(p/1.72 + .5, .004, .996), c = vec2(mod(id,4.), floor(id/4.)); return (texture2D(atlas, vec2((c.x + u.x)/4., 1. - (c.y + 1. - u.y)/3.)).r - .5)*.14*1.72; }
    vec3 ck(vec2 p, float id){ float a = id*1.7; return texture2D(crack, mat2(cos(a),sin(a),-sin(a),cos(a))*p*.5 + .5).rgb; }
    float h(vec2 p, float id){ float r = length(p); vec3 k = ck(p, id); return .035*smoothstep(.86,.89,r) + .045*smoothstep(-.003,.026,cell(p,id)) - .05*(1. - smoothstep(0.,.35,k.r)) - .02*(1. - smoothstep(0.,.5,k.g)) + .020*k.b; }
    void main(){
      float back = on.z < 0. ? 1. : 0., sg = 1. - 2.*back, cut = dot(gl_FragCoord.xy, seam.xy) - seam.z, was = abs(back*two - step(0., cut)), id = mix(ia, ib, was), face = smoothstep(.5,.85,abs(on.z)); vec3 tint = mix(ca, cb, was); vec2 p = vec2(o.x*sg, o.y); float px = max(length(dFdx(o.xy)), length(dFdy(o.xy))), q = max(.006, px); if (face < .01) p = vec2(atan(o.y,o.x)*.8, o.z*1.2 + .3);
      vec2 g = face > .01 ? vec2(h(p + vec2(q,0.),id) - h(p - vec2(q,0.),id), h(p + vec2(0.,q),id) - h(p - vec2(0.,q),id))/(2.*q) : vec2(0.); vec3 N = normalize(mat3(modelMatrix)*normalize(on + vec3(-g.x*sg, -g.y, 0.)*face*1.1)), E = normalize(e), R = reflect(-E, N);
      vec3 k = ck(p, id); float r = length(p), d = cell(p, id), sym = smoothstep(-.002 - px*.5, .004 + px*.5, d)*face;
      vec3 c = vec3(.009,.006,.017)*(.5 + .7*k.b);                                                                                                       // obsidian
      float f = pow(1. - max(dot(N,E),0.), 3.); vec3 A = normalize(vec3(-.92,.18,.34)), B = normalize(vec3(.92,.12,.38)), T = normalize(vec3(.1,.86,.5));   // pink from the left, violet from the right, white from above
      c += vec3(1.,.20,.62)*(pow(max(dot(R,A),0.),7.)*.48 + max(dot(N,A),0.)*.018) + vec3(.40,.30,1.)*(pow(max(dot(R,B),0.),7.)*.62 + max(dot(N,B),0.)*.022) + vec3(.92,.86,1.)*pow(max(dot(R,T),0.),16.)*.55 + vec3(.55,.25,1.)*f*.35;
      float beat = .82 + .18*sin(t*1.6 + k.b*9. + r*4.), w = .30 + .55*heat, c1 = 1. - smoothstep(0., w, k.r), c2 = (1. - smoothstep(0., w*1.3, k.g))*.6, ring = face*(1. - smoothstep(.006,.014 + px, abs(r - .925)));
      float hot = max(c1, c2)*(1. - sym*.75)*mix(.75,1.,face); vec3 L = tint*tint*1.05;
      c += (L*hot*1.9 + vec3(1.,.92,.96)*pow(hot, 3.)*1.5)*beat*(1. + heat*1.3)*lit; c += L*exp(-k.r*3.6)*.17*(1. + 2.*heat)*lit; c = mix(c, c*.35 + L*(1.15 + .45*(o.y + .4)) + .22*pow(max(dot(R,T),0.),5.), sym); c += L*ring*1.4 + L*exp(-abs(d)*26.)*.42*face*(1. - sym);
      c = mix(c, L*1.6 + vec3(.95,.80,.9)*(.55 + .45*k.b), smoothstep(.55, 1.25, heat*(.75 + .5*k.b))*.85);                                                   // white hot
      c += vec3(1.,.95,1.)*(exp(-abs(cut)*.16)*1.5 + exp(-abs(cut)*.035)*.28); c = c*(1. + c*.12)/(1. + c*.72); gl_FragColor = vec4(pow(c, vec3(.4545)), show); }` });
  const o = new THREE.Mesh(geo, m); o.frustumCulled = false; o.userData.u = u;
  o.set = (a, b) => { if (a) { u.ia.value = SLOT.indexOf(a); u.ca.value.set(GLOW[a]).convertLinearToSRGB(); } if (b) { u.ib.value = SLOT.indexOf(b); u.cb.value.set(GLOW[b]).convertLinearToSRGB(); } return o; }; return o.set(a, b);
}
// light that hangs around it, and the sparks that leave it
export function halo() {
  const u = { c: { value: new THREE.Color('#a03cff') }, e: { value: 1 } }, o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform vec3 c; uniform float e; void main(){ float r = length(v)*2.; float g = pow(max(1. - r, 0.), 2.6)*.75 + exp(-r*r*18.)*.35; gl_FragColor = vec4(c*g*e, 1.); }' })); o.userData.u = u; return o;
}
export function embers(n = 60) {
  const s = new Float32Array(n * 3).map(() => Math.random()), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(s, 3)); const u = { t: { value: 0 }, e: { value: 1 }, k: { value: 2 }, r: { value: 1 }, c: { value: new THREE.Color('#ff7ad9') } };
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float t, k, r; varying float a; void main(){ vec3 s = position; float f = fract(t*(.10 + .12*s.z) + s.x); float an = s.y*6.283 + f*1.6; float R = r*(.75 + f*(.5 + s.x)); vec4 m = modelViewMatrix*vec4(cos(an)*R*.9, sin(an)*R*.55 + f*r*1.25, 0., 1.); gl_Position = projectionMatrix*m; gl_PointSize = k*(1. + 2.6*s.z*s.z); a = smoothstep(0.,.1,f)*(1. - f)*(.4 + .6*s.x); }', fragmentShader: 'uniform vec3 c; uniform float e; varying float a; void main(){ float d = length(gl_PointCoord - .5)*2.; gl_FragColor = vec4(mix(c, vec3(1.), .4)*smoothstep(1.,.2,d)*a*e, 1.); }' })); o.frustumCulled = false; o.userData.u = u; return o;
}
