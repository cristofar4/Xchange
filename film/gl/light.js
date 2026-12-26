// Light: the ring, the track the coins run on, the blade they pass through, and dust in the air.
// All of it is added on top of the page (alpha stays 0), so it glows over anything.
import * as THREE from 'three';
const TAU = Math.PI * 2;
export const GLOW = { transparent: true, depthWrite: false, depthTest: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
export const VS = 'varying vec2 v; void main(){ v = uv*2. - 1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';
export const NOISE = 'float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }';

// the ring of light: magenta where you give, violet where you get, white where they meet
export const halo = () => new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...GLOW, uniforms: { t: { value: 0 }, e: { value: 1 }, open: { value: 1 } }, vertexShader: VS, fragmentShader: `varying vec2 v; uniform float t, e, open; ${NOISE}
  void main(){ vec2 p = v*1.9; float r = length(p), a = atan(p.y,p.x); vec2 cs = p/max(r,.001); float w = ns(cs*1.7 + vec2(t*.12, 4. + t*.16))*.034 + ns(cs*5. + vec2(9. - t*.2, t*.24))*.010; float d = r - 1. - w + .03; float side = smoothstep(-.62,.62, p.x + p.y*.30);
    vec3 col = mix(vec3(1.,.13,.50), vec3(.38,.14,1.), side); float meet = exp(-pow((side - .5)*5.2, 2.)); vec3 hot = mix(col*1.25 + .10, vec3(1.,.92,1.), .30 + .70*meet);
    float flow = .62 + .38*sin(a*2. - t*.9 + ns(cs*2.6 + vec2(3., t*.35))*3.); float inn = d < 0. ? 1. : .72; float ad = abs(d);
    float core = exp(-pow(ad/.0075,2.))*(.85 + meet*.5), g1 = exp(-ad*24.)*.62, g2 = exp(-ad*7.)*.34*inn, g3 = exp(-ad*2.4)*.12;
    float fil = exp(-pow((d + .055 + .02*sin(a*3. + t*.7))/.005,2.))*.35 + exp(-pow((d - .05 - .025*sin(a*2. - t*.5))/.004,2.))*.28;
    float arc = smoothstep(open*3.9, open*3.9 - .5, abs(atan(p.x, -p.y))); vec3 c = hot*core*1.5 + col*((g1 + g2)*flow + g3 + fil*flow) + hot*meet*(g1*.8); float edge = smoothstep(1.9, 1.35, r); gl_FragColor = vec4(c*e*arc*edge, 0.); }` }));

// the track the coins run on; drawn as two halves so the phone can stand inside it
export const track = (front, N = 7) => { const g = new THREE.RingGeometry(.80, 1.20, 160, 1, front ? Math.PI : 0, Math.PI); return new THREE.Mesh(g, new THREE.ShaderMaterial({ ...GLOW, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, e: { value: 1 }, ph: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 q; uniform float t, e, ph; void main(){ float r = length(q), a = atan(q.y,q.x); float s = smoothstep(-.7,.7,q.x); vec3 c = mix(vec3(1.,.20,.56), vec3(.46,.22,1.), s);
    float l = exp(-pow((r - 1.)/.0042,2.))*.85 + exp(-pow((r - .955)/.0026,2.))*.34 + exp(-pow((r - 1.05)/.0026,2.))*.30 + exp(-abs(r - 1.)*26.)*.20; float k = fract((a - ph)/6.28318*${N}.); float tail = pow(1. - k, 3.); gl_FragColor = vec4(c*l*(.34 + tail*1.0)*e + vec3(1.,.9,1.)*exp(-pow((r - 1.)/.006,2.))*pow(1. - k, 16.)*.6*e, 0.); }` })); };

export const dust = (n = 150, rnd = Math.random) => { const p = new Float32Array(n * 3), s = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = rnd() * 2 - 1; p[i * 3 + 1] = rnd() * 2 - 1; p[i * 3 + 2] = rnd() * 2 - 1; s[i * 3] = rnd(); s[i * 3 + 1] = rnd() * TAU; s[i * 3 + 2] = .3 + rnd() * .7; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 3)); const m = new THREE.ShaderMaterial({ ...GLOW, uniforms: { t: { value: 0 }, sz: { value: new THREE.Vector3(1, 1, 1) }, k: { value: 1 }, e: { value: 1 } }, vertexShader: 'attribute vec3 s; uniform float t, k; uniform vec3 sz; varying vec3 c; void main(){ vec3 p = position; p.y = fract((p.y + 1.)*.5 + t*.012*(.4 + s.z))*2. - 1.; p.x += sin(t*.2*s.z + s.y)*.03; float side = smoothstep(-.4,.4,p.x); c = mix(vec3(1.,.42,.74), vec3(.62,.42,1.), side)*(.35 + .65*sin(t*(.6 + s.x) + s.y))*s.z; vec4 q = modelViewMatrix*vec4(p*sz,1.); gl_Position = projectionMatrix*q; gl_PointSize = k*(1.2 + s.x*s.x*4.5); }', fragmentShader: 'varying vec3 c; uniform float e; void main(){ float r = length(gl_PointCoord - .5)*2.; gl_FragColor = vec4(max(c,0.)*exp(-r*r*3.5)*smoothstep(1.,.6,r)*e, 0.); }' }); const o = new THREE.Points(g, m); o.frustumCulled = false; return o; };


export const blade = () => new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...GLOW, uniforms: { e: { value: 0 } }, vertexShader: VS, fragmentShader: 'varying vec2 v; uniform float e; void main(){ float d = abs(v.x)*60., f = exp(-pow(abs(v.y)*1.25,4.)); gl_FragColor = vec4((vec3(1.,.95,1.)*exp(-d*d*.9)*1.3 + mix(vec3(1.,.25,.62), vec3(.5,.28,1.), step(0.,v.x))*exp(-d*.55)*.5)*f*e, 0.); }' }));

// shafts of light coming up from below, behind everything; t goes once round the circle per loop
export const beams = () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...GLOW, uniforms: { t: { value: 0 }, e: { value: 1 }, asp: { value: .8 }, lift: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 v; uniform float t, e, asp, lift; ${NOISE}
  float shaft(vec2 p, float x, float w, float lean, float h, float s){ float y = p.y, d = (p.x - x - lean*y)/(w*(.62 + y*.75)); return smoothstep(-1.,-.72,d)*smoothstep(1.,-.35,d*s)*pow(clamp(1. - y/h, 0., 1.), 1.35); }
  void main(){ vec2 p = vec2((v.x - .5)*asp, v.y + .06 - lift); float a = 0.;
    a += shaft(p, -.33, .070, -.10, .80, 1.)*(.62 + .38*sin(t + 1.)); a += shaft(p, -.17, .105, -.03, 1.12, -1.)*(.66 + .34*sin(t*2. + 2.4)); a += shaft(p, .02, .050, .02, .72, 1.)*(.55 + .45*sin(t*3. + .3)); a += shaft(p, .15, .125, .05, 1.20, 1.)*(.70 + .30*sin(t + 4.)); a += shaft(p, .31, .075, .12, .92, -1.)*(.6 + .4*sin(t*2. + 5.2));
    vec3 c = mix(vec3(.30,.08,.95), vec3(.74,.42,1.), smoothstep(.75,.0,p.y)); float low = exp(-p.y*3.4)*(1. - smoothstep(.2,.62,abs(p.x))); gl_FragColor = vec4((c*a*.62 + vec3(.40,.12,1.)*low*.42)*e, 0.); }` })); m.frustumCulled = false; return m; };
