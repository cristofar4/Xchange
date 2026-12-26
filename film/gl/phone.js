// The phone in the hands. The hands are one photograph with the original phone taken out;
// this is the phone that goes back in, behind the thumbs: a real 3D body with our own screen.
// Units are photo pixels at 1000 wide, so everything lines up with the picture.
import * as THREE from 'three';

export const PLATE = { w: 1000, h: 1128, top: 372, cx: 603.6, cy: 580.5, pw: 304, ph: 628, r: 43, lean: -.0118 };
const L = new THREE.TextureLoader();

export async function makeHands(src = '/film/img/hands-phone.webp') {
  const t = await L.loadAsync(src); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  const C = c => ({ value: new THREE.Color(c) }), V = (...a) => ({ value: new THREE.Vector3(...a) });
  const u = { t: { value: t }, warm: C('#ff3486'), cool: C('#6f3dff'), kw: { value: 1 }, kc: { value: 1 }, amb: { value: .5 }, lp: V(0, 0, 200), lc: C('#ffffff'), li: { value: 0 }, lr: { value: 260 }, sh: { value: new THREE.Vector4(0, 0, 90, 0) }, sh2: { value: new THREE.Vector4(0, 0, 90, 0) }, fade: { value: 0 }, th: { value: new THREE.Vector2() }, bone: { value: new THREE.Vector2() }, scr: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, toneMapped: false,
    // th pushes the tip of the right thumb; bone turns its two joints (x at the base, y in the middle), so it can reach across the screen
    vertexShader: /* glsl */`uniform vec2 th, bone; varying vec2 v; varying vec3 w;
      vec2 turn(vec2 p, vec2 c, float a){ float s = sin(a), k = cos(a); p -= c; return vec2(k*p.x - s*p.y, s*p.x + k*p.y) + c; }
      void main(){ v = uv; vec3 q = position; vec2 P = vec2(uv.x*1000., 372. + (1. - uv.y)*1128.), P0 = P, B = vec2(772.,822.), J = vec2(716.,680.), T = vec2(640.,711.);
        if (bone.x != 0. || bone.y != 0.) {
          vec2 e = T - J, f = J - B; float h = dot(P - J, e)/dot(e,e), g = dot(P - B, f)/dot(f,f); float free = 1. - smoothstep(742., 806., P.x + max(0., 700. - P.y)*.35);
          float tip = smoothstep(-.30,.42,h)*(1. - smoothstep(62.,120., length(P - J - e*clamp(h,0.,1.2)))), arm = smoothstep(.06,.86,max(g, h > 0. ? 1. : g))*(1. - smoothstep(74.,150., min(length(P - B - f*clamp(g,0.,1.)), length(P - J - e*clamp(h,0.,1.2)))))*free;
          P = turn(P, J, bone.y*tip); P = turn(P, B, bone.x*arm); q.xy += vec2(P.x - P0.x, P0.y - P.y); }
        q.xy += th*exp(-pow(distance(P0, vec2(655.,708.))/82., 2.)); vec4 p = modelMatrix*vec4(q,1.); w = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }`,
    fragmentShader: /* glsl */`
      uniform sampler2D t; uniform vec3 warm, cool, lp, lc; uniform float kw, kc, amb, li, lr, fade, scr; uniform vec4 sh, sh2; varying vec2 v; varying vec3 w;
      vec3 skin(float l){ vec3 a = vec3(.013,.005,.004), b = vec3(.21,.085,.05), c = vec3(.80,.47,.33), d = vec3(1.,.86,.74); return l < .34 ? mix(a,b,l/.34) : l < .8 ? mix(b,c,(l-.34)/.46) : mix(c,d,(l-.8)/.2); }
      void main(){
        vec4 c = texture2D(t, v); if (c.a < .012) discard;
        vec3 n = vec3(c.rg*2. - 1., 0.); n.z = sqrt(max(.015, 1. - dot(n.xy,n.xy))); float l = c.b; vec3 al = skin(l);
        float side = smoothstep(.36, .82, v.x);                                                       // 0 = left arm, 1 = right arm
        vec3 lo = normalize(vec3(-.93,.34,.24)), lb = normalize(vec3(.93,.30,.24)), top = normalize(vec3(.0,.86,.5)), eye = vec3(0.,0.,1.);
        float o = max(dot(n,lo),0.), b = max(dot(n,lb),0.), f = max(dot(n,top),0.); float edge = pow(1. - n.z, 2.2);
        vec3 col = al*amb*(.16 + .5*f*f);
        col += warm*kw*(al*2.1*o*(1. - .62*side) + (pow(max(dot(n,normalize(lo + eye)),0.),15.)*(.20 + .75*l) + edge*max(n.x*-1. + .25,0.)*.75)*(1. - .6*side));
        col += cool*kc*(al*2.5*b*(.36 + .64*side) + (pow(max(dot(n,normalize(lb + eye)),0.),15.)*(.22 + .75*l) + edge*max(n.x + .25,0.)*.95)*(.4 + .6*side));
        vec2 q = vec2(v.x*1000., 372. + (1. - v.y)*1128.); float ph = 1. - smoothstep(0., 150., max(abs(q.x - 603.)-150., 0.) + max(abs(q.y - 580.) - 312., 0.)); col += al*vec3(.78,.60,1.)*scr*ph*.55*(.4 + .6*n.z);   // the screen's own light on the thumbs
        vec3 d = lp - w; float D = length(d); d /= D; float at = 1./(1. + pow(D/lr, 2.6)); col += lc*li*at*(al*2.4*max(dot(n,d),0.) + pow(max(dot(n,normalize(d + eye)),0.),22.)*.55*(.3 + l));
        col *= 1. - sh.w*(1. - smoothstep(.3, 1.3, length((w.xy - sh.xy)/sh.z))); col *= 1. - sh2.w*(1. - smoothstep(.3, 1.3, length((w.xy - sh2.xy)/sh2.z)));
        col = col*(1. + col*.18)/(1. + col*.62); col = pow(col, vec3(.4545));                          // roll the highlights off, then to screen values
        float a = c.a*mix(1., smoothstep(.0, .22, v.y), fade); gl_FragColor = vec4(col, a);
      }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(PLATE.w, PLATE.h, 80, 90), m); mesh.position.set(PLATE.w / 2 - PLATE.cx, PLATE.cy - PLATE.top - PLATE.h / 2, 12); mesh.userData.u = u; return mesh;
}

const rr = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2, k = r * .36; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.bezierCurveTo(x + w - k, y, x + w, y + k, x + w, y + r); s.lineTo(x + w, y + h - r); s.bezierCurveTo(x + w, y + h - k, x + w - k, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.bezierCurveTo(x + k, y + h, x, y + h - k, x, y + h - r); s.lineTo(x, y + r); s.bezierCurveTo(x, y + k, x + k, y, x + r, y); return s; };

export function makePhone(screenCanvas) {
  const g = new THREE.Group(), P = PLATE, bez = 9.5;
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(P.pw - 5, P.ph - 5, P.r - 2), { depth: 16, bevelEnabled: true, bevelThickness: 2.6, bevelSize: 2.6, bevelSegments: 5, curveSegments: 20 }), new THREE.MeshStandardMaterial({ color: '#c3b8d6', metalness: 1, roughness: .27, envMapIntensity: 1.25, transparent: true }));
  body.position.z = -19; g.add(body);
  const tx = new THREE.CanvasTexture(screenCanvas); tx.colorSpace = THREE.NoColorSpace; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 8;
  const W = P.pw - 5.5, H = P.ph - 5.5, u = { t: { value: tx }, sz: { value: new THREE.Vector2(W, H) }, bz: { value: bez }, r: { value: P.r - 2 }, on: { value: 1 }, tilt: { value: new THREE.Vector2() }, flash: { value: 0 }, seam: { value: 0 }, op: { value: 1 } };
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, toneMapped: false,
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: /* glsl */`
      uniform sampler2D t; uniform vec2 sz, tilt; uniform float bz, r, on, flash, op; varying vec2 v;
      float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.)) + min(max(q.x,q.y),0.) - r; }
      void main(){
        vec2 p = (v - .5)*sz; float d = box(p, sz*.5, r), s = box(p, sz*.5 - bz, r - bz*.78), px = fwidth(p.x);
        if (d > px) discard; vec3 c = vec3(.004,.004,.007);
        float rim = smoothstep(-2.2, -.4, d); vec3 rc = mix(vec3(1.,.24,.62), vec3(.50,.28,1.), smoothstep(-.35,.35,v.x - .5 + (v.y - .5)*.18)); c += rc*rim*.55;
        vec2 uv = (p + sz*.5 - bz)/(sz - 2.*bz); vec3 ui = texture2D(t, uv).rgb; float in_ = 1. - smoothstep(-px, px, s);
        float isl = box(p - vec2(0., sz.y*.5 - bz - 17.), vec2(33., 9.4), 9.4); ui = mix(vec3(.0), ui, smoothstep(-px, px, isl));
        vec3 k = ui*on + flash*vec3(.9,.95,1.)*.5; c = mix(c, k, in_);
        float gl = smoothstep(.0,.012, (v.x*.62 + v.y*.36) - .74 - tilt.x*.22)*smoothstep(.0,.6,v.y); c += gl*in_*vec3(.062,.052,.080);                              // one clean reflection across the glass
        gl_FragColor = vec4(c, (1. - smoothstep(-px, px, d))*op);
      }` }));
  glass.position.z = .5; g.add(glass); g.rotation.z = P.lean; g.userData = { u, tx, body, glass }; return g;
}
