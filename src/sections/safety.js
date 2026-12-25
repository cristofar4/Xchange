// Someone is behind the glass. The messages are his; run the light over one to read what it really says.
import * as THREE from 'three';
import { stage } from '../gl/stage.js';
import { sound } from '../lib/sound.js';
import { clamp, near } from '../lib/util.js';

export function safety({ calm, seams }) {
  const el = document.querySelector('.safety'), wins = [...el.querySelectorAll('.wins button')]; let touched = false, n = 0, timer;
  const set = (b, v) => { b.setAttribute('aria-pressed', v); b.style.removeProperty('--cut'); };
  wins.forEach(b => {
    b.addEventListener('click', () => { touched = true; const v = b.getAttribute('aria-pressed') !== 'true'; b.classList.remove('live'); set(b, v); sound.pluck(v ? .8 : .4); });
    b.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm) return; touched = true; const r = b.getBoundingClientRect(); b.classList.add('live'); b.style.setProperty('--cut', clamp((e.clientX - r.left) / r.width * 112 - 6, 0, 100) + '%'); });
    b.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse' || calm) return; const v = parseFloat(b.style.getPropertyValue('--cut')) > 50; b.classList.remove('live'); requestAnimationFrame(() => set(b, v)); });
  });
  // until someone touches them, they answer one by one
  near(el.querySelector('.wins'), on => { clearInterval(timer); if (on && !touched) timer = setInterval(() => { if (touched || n >= wins.length) return clearInterval(timer); set(wins[n++], true); }, calm ? 10 : 1500); }, '-22%');

  if (!stage.ok) return {};
  const t0 = new THREE.TextureLoader().load('./img/glass.webp'); t0.colorSpace = THREE.NoColorSpace; const u = { t: { value: 0 }, tx: { value: t0 }, sz: { value: new THREE.Vector2(1, 1) }, m: { value: new THREE.Vector2() }, fg: { value: new THREE.Vector3(.5, .5, 1) } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: u, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; uniform sampler2D tx; uniform vec2 sz, m; uniform vec3 fg; uniform float t; 
    float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vec2(v.x*sz.x, (1. - v.y)*sz.y);
      vec2 q = (p - fg.xy)/(fg.z*vec2(1.3333,1.)) + vec2(.505,.47);                                 // where we are in the photograph
      float hands = smoothstep(.11,.05, distance(q, vec2(.262,.625))) + smoothstep(.11,.05, distance(q, vec2(.722,.625)));                      // the hands are on the glass, the rest of him is not
      vec2 mv = vec2(sin(t*.43)*.016 + sin(t*.9)*.004 + m.x*.012, sin(t*.61)*.008)*(1. - clamp(hands,0.,1.))*smoothstep(.5,.1,abs(q.x - .5));
      float gr = h1(floor(p*.75)) - .5; vec2 fr = vec2(ns(p*.22), ns(p*.22 + 40.)) - .5; vec2 s = q + mv + fr*.0030 + gr*.0011;
      float L = texture2D(tx, vec2(clamp(s.x,.004,.996), 1. - clamp(s.y,.004,.996))).r; float br = ns(vec2(p.x*.006, p.y*.0016 + t*.02))*.5 + ns(p*.004)*.5;
      vec2 k = (p - fg.xy)/sz.y; float side = smoothstep(-.42,.42, k.x + .10*sin(t*.23) + (br - .5)*.3); float far = exp(-dot(k*vec2(.86,1.05),k*vec2(.86,1.05))*2.5);
      vec3 lamp = mix(vec3(1.,.27,.05), vec3(.07,.24,1.), side)*(.16 + 1.25*far); float meet = exp(-pow((side - .5)*3.6,2.))*far; lamp += vec3(1.,.74,.62)*meet*.85; lamp *= .86 + .28*br;
      vec3 col = lamp*pow(L, 2.1)*1.18 + vec3(.012,.014,.032); col *= .955 + .09*gr*1.2; col += vec3(.5,.6,1.)*pow(max(0., ns(vec2(p.x*.5, p.y*.012)) - .72), 2.)*.6*L;    // frost, and a few dry streaks
      col = 1. - exp(-col*1.5); col += (h1(p + fract(t)) - .5)/255.*2.; gl_FragColor = vec4(col, 1.); }` }));
  m.material.blending = THREE.CustomBlending; m.material.blendSrc = THREE.OneFactor; m.material.blendDst = THREE.OneMinusSrcAlphaFactor; m.renderOrder = -20; const g = new THREE.Group(); g.add(m); let W, H, port, mx = 0;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') u.m.value.set(e.clientX / innerWidth * 2 - 1, 0); });
  stage.add({ el, group: g, resize(w) { W = w; H = el.offsetHeight; port = w < 860; m.scale.set(W, H, 1); u.sz.value.set(W, H); const vh = innerHeight; port ? u.fg.value.set(W * .5, H * .43, Math.max(W * .98, 330)) : u.fg.value.set(W * .70, H * .50, Math.max(vh * 1.02, H * .88)); }, update(t, dt, r) { u.t.value = calm ? 3 : t; m.position.set(0, stage.y(r.top + H / 2), 0); } });
  return {};
}
