// What stands around the cards: the lava horizon, the polished floor, the person, the hands, the dots.
import * as THREE from 'three';
export const NOISE = `float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); } float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*n2(p); p = p*2.03 + 7.1; a *= .5; } return s; }`;
export const HEAT = `vec3 heat(float x){ vec3 c = vec3(.027,.016,.059); c = mix(c, vec3(.13,.04,.34), smoothstep(.04,.30,x)); c = mix(c, vec3(.42,.10,.86), smoothstep(.26,.54,x)); c = mix(c, vec3(.70,.33,1.), smoothstep(.50,.72,x)); c = mix(c, vec3(.87,.68,1.), smoothstep(.70,.88,x)); return mix(c, vec3(.96,.89,1.), smoothstep(.88,1.05,x)); }`;
const full = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy*2., .9999, 1.); }';
const quad = () => new THREE.PlaneGeometry(1, 1);

// The glow under the first screen: a slow purple melt that breaks up into square blocks at its edge.
export function horizon() {
  const u = { t: { value: 0 }, e: { value: 1 }, px: { value: new THREE.Vector2(1, 1) }, top: { value: .42 }, sun: { value: new THREE.Vector3(.5, .4, .3) }, m: { value: new THREE.Vector2(.5, .5) }, cell: { value: 26 }, up: { value: 0 }, cap: { value: 4 }, dusk: { value: 0 } };
  const o = new THREE.Mesh(quad(), new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, transparent: true, vertexShader: full, fragmentShader: `varying vec2 v; uniform float t, e, top, cell, up, cap, dusk; uniform vec2 px, m; uniform vec3 sun; ${NOISE}${HEAT}
    float field(vec2 q){ float x = (q.x/px.x - .5)*2., y = q.y/px.y - up*.9; float line = top - .30*pow(abs(x),2.2)*.9 + (fbm(vec2(x*1.9 + t*.03, t*.05)) - .5)*.16;
      float blob = 0.; for (int i = 0; i < 5; i++) { float f = float(i), s = fract(f*.618 + .13), k = fract(t*(.018 + .012*s) + s*7.); vec2 c = vec2((s*2. - 1.)*.82 + sin(t*.17 + f*2.)*.06, mix(-.18, line + .10, k)); vec2 d = vec2((x - c.x)*px.x/px.y*.5, y - c.y); blob += (.0036 + .0034*s)*(1. - k*.7)/(dot(d,d) + .0040); } blob *= 1. - min(up*1.6, 1.);
      vec2 md = (q/px - m)*vec2(px.x/px.y, 1.); return 1.02 - smoothstep(-.30, 1., y/max(line,.05))*1.12 + min(blob, 1.)*.20 + exp(-dot(md,md)*30.)*.10; }
    void main(){ vec2 q = v*px, g = q/cell, id = floor(g), f = fract(g); float smooth_ = field(q), hard = field((id + .5)*cell), r = h1(id + 3.); float tw = .5 + .5*sin(t*(.5 + r*1.4) + r*40.); smooth_ *= 1. - up*.34; hard *= 1. - up*.34; float edge = smoothstep(.16,.34,hard)*(1. - smoothstep(.62,.86,hard)); float pick = step(.62, h1(id*1.7 + 9.));
      float x = mix(smooth_, hard + (r - .5)*.26*tw, edge*pick*.85); x -= dusk*smoothstep(top*1.02, top*.12, v.y); float sm = clamp(.5 + .5*(cap - x)/.09, 0., 1.); x = mix(cap, x, sm) - .09*sm*(1. - sm); vec3 c = heat(x);
      float ln = max(smoothstep(1. - 1.6/cell, 1., f.x), smoothstep(1. - 1.6/cell, 1., f.y)); c += vec3(.55,.38,1.)*ln*.055*(1. - smoothstep(.5,.8,x));
      vec2 d = (v - sun.xy)*vec2(px.x/px.y, 1.); c += vec3(.44,.14,.95)*exp(-dot(d,d)/(sun.z*sun.z))*.42; c += (h1(q + t) - .5)*.018; gl_FragColor = vec4(c, e); }` })); o.frustumCulled = false; o.renderOrder = -100; o.userData.u = u; return o;
}

// The floor. Dark glass with a pool of light around the person: violet on one side, magenta on the other.
export function floor() {
  const u = { t: { value: 0 }, e: { value: 0 }, a: { value: new THREE.Vector3(.36, .17, 1.) }, b: { value: new THREE.Vector3(1., .15, .55) }, r: { value: 3.4 } };
  const o = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'varying vec2 w; varying float d; void main(){ vec4 p = modelMatrix*vec4(position,1.); w = p.xz; vec4 q = viewMatrix*p; d = -q.z; gl_Position = projectionMatrix*q; }', fragmentShader: `varying vec2 w; varying float d; uniform float t, e, r; uniform vec3 a, b; ${NOISE}
    void main(){ float l = length(w*vec2(1.,.94) + vec2(0.,.5)), k = l/r; float side = smoothstep(-2.3, 2.5, w.x + (fbm(w*.5 + t*.05) - .5)*1.6); vec3 c = mix(a, b, side); c += vec3(.30,.10,.30)*(1. - abs(side*2. - 1.)); float pool = exp(-pow(k*.82, 3.2)), hot = exp(-pow(length(w - vec2(.15,-.75))/1.35, 2.));
      c = c*pool*.74 + mix(vec3(.72,.50,1.), vec3(1.,.55,.82), side)*hot*.60; float sh = exp(-pow(w.x/(.17 + max(w.y,0.)*.05), 2.))*smoothstep(-.25,.15,w.y)*exp(-max(w.y,0.)*.42); c *= 1. - .88*sh; float cov = .72*exp(-pow(k*.5,2.)) + .10; gl_FragColor = vec4(c*e, cov*e); }`, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); o.rotation.x = -Math.PI / 2; o.renderOrder = 20; o.userData.u = u; return o;
}

export async function figure(url = './gl/figure.bin') {
  const b = await (await fetch(url)).arrayBuffer(), [n, f] = new Uint32Array(b, 0, 2), pad = n % 2 ? 2 : 0, p = new Int16Array(b, 8, n * 3), q = new Int8Array(b, 8 + n * 6 + pad, n * 4), i = new Uint16Array(b.slice(8 + n * 6 + pad + n * 4, 8 + n * 6 + pad + n * 4 + f * 6)), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(p, v => v / 32767 * 2), 3)); g.setAttribute('nm', new THREE.BufferAttribute(q, 4, true)); g.setIndex(new THREE.BufferAttribute(i, 1));
  const u = { e: { value: 0 }, t: { value: 0 }, dark: { value: 1 } }, mk = flip => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...u, dark: { value: flip ? .35 : 1 }, fl: { value: flip ? 1 : 0 } }, transparent: true, side: THREE.DoubleSide, vertexShader: 'attribute vec4 nm; uniform float t; varying vec3 n, w, e_; varying float ao; void main(){ vec3 q = position; q.x += sin(t*.9)*.006*smoothstep(.6,1.7,q.y); float hem = smoothstep(1.,.42,q.y)*step(.4,q.y); q.x += sin(t*1.3 + q.y*7. + q.z*9.)*.006*hem; vec4 p = modelMatrix*vec4(q,1.); w = p.xyz; n = nm.xyz; ao = nm.w; e_ = cameraPosition - p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }', fragmentShader: `varying vec3 n, w, e_; varying float ao; uniform float e, dark, fl; void main(){ vec3 N = normalize(n), E = normalize(e_); float f = pow(1. - max(dot(N,E),0.), 2.6);
      vec3 L = normalize(vec3(-.85,.25,-.55)), R = normalize(vec3(.85,.2,-.6)), U = vec3(0.,-1.,-.35); vec3 c = vec3(.030,.020,.048)*(.4 + .6*max(N.y*.5 + .5,0.)); c += vec3(.24,.20,1.)*(pow(max(dot(N,L),0.),1.7)*.42 + f*max(dot(N,L) + .3,0.)*.8); c += vec3(1.,.13,.42)*(pow(max(dot(N,R),0.),1.7)*.52 + f*max(dot(N,R) + .3,0.)*.95); c += vec3(.8,.35,1.)*pow(max(dot(N,normalize(U)),0.),1.5)*.12*smoothstep(1.3,.1,w.y);
      c *= mix(.35, 1., ao)*dark; float a = e*(fl > .5 ? .8*smoothstep(-1.9,-.1,w.y) : 1.); gl_FragColor = vec4(c, a); }` })); m.frustumCulled = false; return m; };
  const o = new THREE.Group(), up = mk(false), dn = mk(true); up.renderOrder = 30; dn.renderOrder = 12; dn.scale.y = -1; o.add(up, dn); o.userData.u = u; return o;
}

// Two real hands, kept as a map of which way every bit of skin faces, so any light can fall on them.
export function hand(tex) {
  const u = { m: { value: tex }, key: { value: new THREE.Vector3(-.7, .5, .5) }, kc: { value: new THREE.Color('#b04dff') }, fill: { value: new THREE.Color('#ff3d8d') }, lp: { value: new THREE.Vector3() }, lc: { value: new THREE.Color('#ffd0f4') }, li: { value: 1 }, lr: { value: 1.1 }, show: { value: 0 }, cut: { value: new THREE.Vector2(0, .1) }, dir: { value: 1 } };
  const o = new THREE.Mesh(quad(), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, vertexShader: 'varying vec2 v; varying vec3 w; void main(){ v = uv; vec4 p = modelMatrix*vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }', fragmentShader: `uniform sampler2D m; uniform vec3 key, kc, fill, lp, lc; uniform float li, lr, show, dir; uniform vec2 cut; varying vec2 v; varying vec3 w;
    vec3 skin(float l){ vec3 a = vec3(.013,.005,.006), b = vec3(.21,.085,.06), c = vec3(.80,.47,.36), d = vec3(1.,.86,.78); return l < .34 ? mix(a,b,l/.34) : l < .8 ? mix(b,c,(l-.34)/.46) : mix(c,d,(l-.8)/.2); }
    void main(){ vec4 c = texture2D(m, v); if (c.a < .01) discard; vec3 n = vec3(c.rg*2. - 1., 0.); n.z = sqrt(max(.02, 1. - dot(n.xy,n.xy))); vec3 al = skin(c.b), eye = vec3(0.,0.,1.); vec3 k = normalize(key), f = normalize(vec3(-key.x*.6, -.75, .3)); float rim = pow(1. - n.z, 2.);
      vec3 col = al*vec3(.17,.11,.30); col += kc*(al*2.3*max(dot(n,k),0.) + pow(max(dot(n,normalize(k + eye)),0.),16.)*(.12 + .6*c.b)*.8 + rim*max(dot(n,k) + .35,0.)*.7); col += fill*(al*1.0*max(dot(n,f),0.) + rim*max(dot(n,f) + .2,0.)*.7);
      vec3 d = lp - w; float D = length(d); d /= D; float at = 1./(1. + pow(D/lr, 2.4)); col += lc*li*at*(al*3.*max(dot(n,d),0.) + pow(max(dot(n,normalize(d + eye)),0.),20.)*.6*(.25 + c.b)); col = col*(1. + col*.16)/(1. + col*.66); col = pow(col, vec3(.4545));
      float x = dir > 0. ? v.x : 1. - v.x; float a = c.a*show*smoothstep(cut.x, cut.x + cut.y, x); gl_FragColor = vec4(col, a); }` })); o.frustumCulled = false; o.userData.u = u; return o;
}

// a sheet of dots rolling under everything, from the "discover, collect" design
export function dots(nx = 110, nz = 34) {
  const p = new Float32Array(nx * nz * 3); let k = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { p[k++] = i / (nx - 1) * 2 - 1; p[k++] = 0; p[k++] = j / (nz - 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const u = { t: { value: 0 }, e: { value: 0 }, k: { value: 2 }, wide: { value: 6 } };
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float t, k, wide; varying float a; varying float x; void main(){ vec3 q = position; x = q.x; float z = q.z; vec3 w = vec3(q.x*wide, sin(q.x*3.4 + t*.55 + z*2.6)*.26 + sin(q.x*7. - t*.4 + z*5.)*.09 - z*.1, -z*3.6); vec4 m = modelViewMatrix*vec4(w,1.); gl_Position = projectionMatrix*m; gl_PointSize = k*(1.2 + 1.8*(1. - z))*(5./-m.z); a = (1. - z)*(.35 + .65*smoothstep(-.3,.3,w.y)); }', fragmentShader: 'varying float a, x; uniform float e; void main(){ float r = length(gl_PointCoord - .5)*2.; vec3 c = mix(vec3(.42,.30,1.), vec3(1.,.30,.62), smoothstep(-.6,.7,x)); gl_FragColor = vec4(c, smoothstep(1.,.4,r)*a*e); }' })); o.frustumCulled = false; o.renderOrder = 5; o.userData.u = u; return o;
}
