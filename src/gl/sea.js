// The sea: a real sunset over the waterline and real water under it, in pixels from the top left.
// back goes behind the coins, skin (the surface, and the blue over whatever is under it) in front of them.
import * as THREE from 'three';

const NOISE = 'float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }';
const WAVE = `uniform float t, wl, dip[6]; uniform vec2 sz; ${NOISE}
  float wave(float x){ float k = sz.x > 900. ? 1. : .62; float w = sin(x*.0061 + t*.72)*9. + sin(x*.0147 - t*1.05 + 1.3)*5.2 + sin(x*.031 + t*1.7)*2.2 + sin(x*.067 - t*2.3)*.9; for (int i = 0; i < 6; i++){ float d = (x - (float(i) + .5)*sz.x/6.)/(sz.x*.11); w += dip[i]*exp(-d*d); } return w*k; }
  float caustic(vec2 uv){ vec2 p = mod(uv*6.2831853, 6.2831853) - 250., i = p; float c = 1., it = .0052; for (int n = 0; n < 4; n++){ float q = t*.62*(1. - 3.4/float(n + 1)); i = p + vec2(cos(q - i.x) + sin(q + i.y), sin(q - i.y) + cos(q + i.x)); c += 1./length(vec2(p.x/(sin(i.x + q)/it), p.y/(cos(i.y + q)/it))); } c /= 4.; c = 1.17 - pow(c, 1.4); return clamp(pow(abs(c), 8.), 0., 1.5); }`;
const VS = 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';

export function makeSea({ up, lo, wd }) {
  const dip = new Float32Array(6), U = { t: { value: 0 }, wl: { value: 0 }, sz: { value: new THREE.Vector2(1, 1) }, dip: { value: dip } };
  const plane = (frag, extra = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { ...U, ...extra }, vertexShader: VS, fragmentShader: `varying vec2 v; ${WAVE} ${frag}` })); m.material.blending = THREE.CustomBlending; m.material.blendSrc = THREE.OneFactor; m.material.blendDst = THREE.OneMinusSrcAlphaFactor; m.material.blendSrcAlpha = THREE.OneFactor; m.material.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; return m; };
  const back = plane(`uniform sampler2D up, lo, wd; uniform float land, rise;
    vec3 above(vec2 p){ // p in px from the top left. The horizon of the photo sits a little over the waterline
      float s = land > .5 ? sz.x : wl*1.62*1.5; vec2 q = vec2((p.x - sz.x*.5)/s + .5, .533 + (p.y - (wl - sz.y*.155))/(s/1.5)); float dq = max(0., q.y - .54); q.x += (ns(vec2(q.x*16. + t*.25, q.y*60. - t*.5)) - .5)*dq*.05; q.y += (ns(vec2(q.x*22. - t*.2, q.y*46. + t*.55)) - .5)*dq*.075; return texture2D(up, vec2(q.x, 1. - clamp(q.y,.002,.998))).rgb; }
    void main(){
      vec2 p = vec2(v.x*sz.x, (1. - v.y)*sz.y); float w = wl + wave(p.x), d = p.y - w; vec3 col; float a = 0.;
      if (d < 0.) { col = above(p); vec4 tw = texture2D(wd, v + vec2(0., rise)); col = mix(col, tw.rgb, tw.a); col = mix(col, vec3(1.,.72,.45), exp(d*.10)*.22); }
      else {
        float dp = clamp(d/(sz.y - wl), 0., 1.); vec2 bend = vec2(sin(p.y*.045 + t*1.5) + sin(p.y*.017 - t*.9 + p.x*.01), cos(p.x*.03 + t*1.2))*vec2(5.,3.)*smoothstep(0.,40.,d);
        vec2 q = vec2((p.x + bend.x)/sz.x, .80 - dp*.8); q.x = (q.x - .5)*(land > .5 ? 1. : .52) + .5; col = texture2D(lo, q).rgb; col *= mix(vec3(1.05), vec3(.05,.07,.26), pow(dp,.62)*.94);
        float ray = pow(ns(vec2((p.x - sz.x*.5)/(1. + dp*1.6)*.011 + t*.05, t*.13)), 2.6)*(1. - dp); col += vec3(.25,.5,1.)*ray*.75;
        float ca = caustic(vec2((p.x - sz.x*.5)/(1. + dp*.9)/330., pow(d + 6., .62)/46. + .13*sin(p.x*.004))); col += vec3(.45,.72,1.)*ca*(exp(-d*.0105)*.62 + .05);
        vec4 tw = texture2D(wd, (vec2(p.x + bend.x*1.7, sz.y - p.y - bend.y*1.6 + 6.))/sz + vec2(0., rise)); col = mix(col, tw.rgb*vec3(.60,.80,1.12) + ca*.2*exp(-d*.012), tw.a*.90);
        vec3 fl = above(vec2(p.x + bend.x*3., w - d*.8)); col = mix(col, fl*vec3(.9,.85,1.05), exp(-d*.16)*.85);
      }
      gl_FragColor = vec4(col, 1.); }`, { up: { value: up }, lo: { value: lo }, wd: { value: wd }, land: { value: 1 }, rise: { value: 0 } });
  const skin = plane(`void main(){ vec2 p = vec2(v.x*sz.x, (1. - v.y)*sz.y); float w = wl + wave(p.x), d = p.y - w; if (d < -14.) discard; float dp = clamp(d/(sz.y - wl), 0., 1.);
      float in_ = smoothstep(-.8,.8,d); vec3 col = mix(vec3(.08,.28,1.), vec3(.02,.05,.30), dp); float a = in_*(.30 + .30*dp); 
      vec3 add = vec3(0.); float g = .55 + .45*ns(vec2(p.x*.02 + t*.4, t*.3)); add += vec3(1.,.86,.74)*exp(-pow((d + .6)/1.5,2.))*1.05*g + vec3(1.,.55,.30)*exp(-abs(d - 5.)/6.)*.34*in_*g + vec3(.5,.75,1.)*exp(-pow((d - 11.)/2.6,2.))*.22*g;
      gl_FragColor = vec4(col*a + add, a); }`);
  back.renderOrder = -20; skin.renderOrder = 60; return { back, skin, U, dip };
}
