// The moon slides over the sun. u = how far (0 to 1), c = centre and radius in pixels from the top left.
import * as THREE from 'three';

export function makeEclipse() {
  const u = { t: { value: 0 }, u: { value: 0 }, sz: { value: new THREE.Vector2(1, 1) }, c: { value: new THREE.Vector3(0, 0, 100) }, top: { value: 0 }, k: { value: 1 }, foot: { value: 1 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: u, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; uniform vec2 sz; uniform vec3 c; uniform float t, u, k, foot;
      float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); } float fb(vec2 p){ return ns(p)*.5 + ns(p*2.1)*.28 + ns(p*4.3)*.15 + ns(p*8.7)*.07; }
      void main(){ vec2 p = vec2(v.x*sz.x, (1. - v.y)*sz.y); vec2 q = (p - c.xy)/c.z; q.y = -q.y; float r = length(q), px = 1.4/c.z; float e = 1. - pow(1. - u, 2.4); vec2 mo = mix(vec2(2.25,-1.35), vec2(0.), e); float rm = length(q - mo), moon = smoothstep(1.018 + px, 1.018 - px, rm), sun = smoothstep(1. + px, 1. - px, r); float tot = smoothstep(.09,.0,length(mo));
        float an = atan(q.y,q.x), side = smoothstep(-.8,.8,q.x + q.y*.25); vec2 dn = q/max(r,.001); float ray = fb(vec2(dn.x*3.2 + 7., dn.y*3.2) + t*.03)*.6 + fb(dn*8. + vec2(r*.7 - t*.05, 3.))*.6; float o = max(r - 1., 0.);
        vec3 warm = vec3(1.,.40,.12), cool = vec3(.16,.36,1.), cor = mix(mix(warm, vec3(1.,.62,.34), .25), mix(warm, cool, side), tot);
        vec3 col = cor*(exp(-o*3.0)*.50*ray + exp(-o*9.)*.62*ray + exp(-o*30.)*.65)*step(1.,r + px)*(.55 + .45*tot);
        float gn = fb(q*5. + t*.05); vec3 sc = mix(vec3(1.,.30,.06), vec3(1.,.90,.70), pow(max(1. - r*r,0.),.42)*(.72 + .4*gn)); col = mix(col, sc*1.05, sun);
        float inside = moon; vec3 dark = vec3(.006,.007,.016) + cool*.05*pow(clamp(rm,0.,1.),6.)*(.3 + .7*smoothstep(-.2,.9,(q - mo).x)); col = mix(col, dark, inside);
        float ringv = exp(-pow((r - 1.012)/.008,2.))*tot; col += mix(vec3(1.,.55,.30), vec3(.45,.62,1.), side)*ringv*(.7 + .6*ns(vec2(an*2., t*.4)));
        float bd = smoothstep(.34,.05,length(mo))*(1. - smoothstep(.995,1.,u)*.55); vec2 bp = vec2(-.79,.62)*1.006; float bdist = length(q - bp); vec2 bv = q - bp; col += vec3(1.,.86,.72)*bd*(exp(-bdist*17.)*2.0 + exp(-bdist*4.2)*.30 + exp(-abs(bv.y*.8 + bv.x)*90.)*exp(-bdist*2.4)*.35 + exp(-abs(bv.y - bv.x*.7)*110.)*exp(-bdist*3.)*.22);
        vec2 sp = floor(p/3.), sr = vec2(h1(sp), h1(sp + 9.)); col += step(.9985, sr.x)*sr.y*(.35 + .65*tot)*(.6 + .4*sin(t*2. + sr.y*40.))*(1. - moon)*smoothstep(1.05,1.6,r);
        col += (h1(p + fract(t)) - .5)/255.*1.6; col *= k*mix(1., smoothstep(0., .26, v.y), foot); gl_FragColor = vec4(max(col,0.), 0.); }` }));
  m.material.blending = THREE.CustomBlending; m.material.blendSrc = THREE.OneFactor; m.material.blendDst = THREE.OneFactor; m.material.blendSrcAlpha = THREE.ZeroFactor; m.material.blendDstAlpha = THREE.OneFactor; m.renderOrder = -10; m.userData.u = u; return m;
}
