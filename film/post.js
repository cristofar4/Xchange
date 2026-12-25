// The camera's back end: sub-frames averaged in linear light (real motion blur), then glow,
// focus, lens, grain.
import * as THREE from 'three';
const VS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export class Post {
  constructor(renderer, w, h) {
    this.r = renderer; this.w = w; this.h = h; const o = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }; this.acc = new THREE.WebGLRenderTarget(w, h, o); this.shot = new THREE.FramebufferTexture(w, h); this.shot.minFilter = this.shot.magFilter = THREE.LinearFilter; this.shot.colorSpace = THREE.NoColorSpace;
    this.levels = []; for (let i = 0, a = w >> 1, b = h >> 1; i < 7; i++, a >>= 1, b >>= 1) this.levels.push([new THREE.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), o), new THREE.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), o)]);
    this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const M = (f, u, x = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 v; ' + f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, ...x }), T = () => ({ value: null });
    this.add = M('uniform sampler2D t; uniform float k; void main(){ vec3 c = texture2D(t,v).rgb; gl_FragColor = vec4(pow(c, vec3(2.2))*k, 1.); }', { t: T(), k: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
    this.down = M('uniform sampler2D t; uniform vec2 p; uniform float first; void main(){ vec3 s = texture2D(t,v).rgb*4.; s += texture2D(t,v + p*vec2(-1.,-1.)).rgb + texture2D(t,v + p*vec2(1.,-1.)).rgb + texture2D(t,v + p*vec2(-1.,1.)).rgb + texture2D(t,v + p).rgb; s /= 8.; if (first > .5) { float l = max(s.r,max(s.g,s.b)); s *= smoothstep(.10,.75,l); } gl_FragColor = vec4(s,1.); }', { t: T(), p: { value: new THREE.Vector2() }, first: { value: 0 } });
    this.blur = M('uniform sampler2D t; uniform vec2 p; void main(){ vec3 s = texture2D(t,v).rgb*.227027; s += (texture2D(t,v + p*1.384615).rgb + texture2D(t,v - p*1.384615).rgb)*.316216; s += (texture2D(t,v + p*3.230769).rgb + texture2D(t,v - p*3.230769).rgb)*.070270; gl_FragColor = vec4(s,1.); }', { t: T(), p: { value: new THREE.Vector2() } });
    this.u = { t: T(), b0: T(), b1: T(), b2: T(), b3: T(), b4: T(), b5: T(), b6: T(), glow: { value: .5 }, foc: { value: new THREE.Vector4(.5, .5, 0, .3) }, fr: { value: 0 }, asp: { value: w / h }, px: { value: new THREE.Vector2(1 / w, 1 / h) }, ca: { value: .6 }, vig: { value: .35 }, grain: { value: .035 }, fade: { value: 1 }, white: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) }, expo: { value: 1 }, edge: { value: 0 } };
    this.out = M(`uniform sampler2D t,b0,b1,b2,b3,b4,b5,b6; uniform float glow, fr, asp, ca, vig, grain, fade, white, expo, edge; uniform vec4 foc; uniform vec2 px; uniform vec3 tint;
      float h(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
      vec3 disc(vec2 u, float r){ vec3 s = vec3(0.); float w = 0.; for (int i = 0; i < 40; i++){ float a = float(i)*2.39996, q = sqrt((float(i) + .5)/40.); vec3 c = texture2D(t, u + vec2(cos(a),sin(a))*q*r*px).rgb; float k = 1. + 3.*max(c.r,max(c.g,c.b)); s += c*k; w += k; } return s/w; }
      void main(){ vec2 q = v - .5; float e = dot(q*vec2(asp,1.), q*vec2(asp,1.)); vec2 d = q*e*ca*.022; vec3 c;
        float f = foc.z > .01 ? clamp((length((v - foc.xy)*vec2(asp,1.)) - foc.w)/.55, 0., 1.)*foc.z : 0.;
        if (f*1. > .35) c = disc(v, f); else c = vec3(texture2D(t, v + d).r, texture2D(t, v).g, texture2D(t, v - d).b);
        vec3 b = texture2D(b0,v).rgb*.30 + texture2D(b1,v).rgb*.26 + texture2D(b2,v).rgb*.22 + texture2D(b3,v).rgb*.20 + texture2D(b4,v).rgb*.17 + texture2D(b5,v).rgb*.14 + texture2D(b6,v).rgb*.10; c += b*glow; c *= expo*tint; c *= 1. - vig*smoothstep(.10,.62,e); c = c*(1. + 5.*white) + vec3(1.,.97,.93)*white*white*.9; c *= fade;
        if (edge > 0.) { vec2 m = smoothstep(vec2(0.), vec2(.12,.10), v)*smoothstep(vec2(0.), vec2(.12,.08), 1. - v); c = mix(vec3(.000175,.00026,.0012), c, mix(1., m.x*m.y, edge)); }   // dissolve into the page's own black
        c = c/(1. + max(c - .82, 0.)*.55); c = pow(max(c,0.), vec3(.4545)); float g = h(gl_FragCoord.xy + fr*17.13) + h(gl_FragCoord.xy*1.37 + fr*5.7) - 1.; c += g*grain*(.35 + .65*(1. - abs(dot(c,vec3(.33)) - .4))); gl_FragColor = vec4(c, 1.); }`, this.u);
  }
  pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  begin() { this.r.setRenderTarget(this.acc); this.r.setClearColor(0, 1); this.r.clear(); this.r.setRenderTarget(null); }
  // take what is on the canvas right now as one sub-frame
  take(weight) { const r = this.r; r.copyFramebufferToTexture(this.shot); const ac = r.autoClear; r.autoClear = false; this.add.uniforms.t.value = this.shot; this.add.uniforms.k.value = weight; this.pass(this.add, this.acc); r.autoClear = ac; r.setRenderTarget(null); }
  end(frame) {
    let src = this.acc; const L = this.levels; L.forEach(([a, b], i) => { this.down.uniforms.t.value = src.texture; this.down.uniforms.p.value.set(.75 / src.width, .75 / src.height); this.down.uniforms.first.value = i ? 0 : 1; this.pass(this.down, a); this.blur.uniforms.t.value = a.texture; this.blur.uniforms.p.value.set(1 / a.width, 0); this.pass(this.blur, b); this.blur.uniforms.t.value = b.texture; this.blur.uniforms.p.value.set(0, 1 / a.height); this.pass(this.blur, a); src = a; this.u['b' + i].value = a.texture; });
    this.u.t.value = this.acc.texture; this.u.fr.value = frame % 997; this.pass(this.out, null);
  }
}
