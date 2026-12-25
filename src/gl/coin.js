// The coin. One lathe-turned blank; everything on its face (symbol, rim, lettering,
// engraving, enamel) is worked out per pixel from a small atlas of outlines, so it
// stays sharp at any size. It carries two currencies at once and shows one or the
// other depending on which side of "the line" each pixel is on.
import * as THREE from 'three';

export const COINS = {
  btc:  { i: 0,  name: 'Bitcoin',   metal: '#ffcf86', enamel: '#f07a0a', deep: '#8a3300' },
  eth:  { i: 1,  name: 'Ether',     metal: '#e9efff', enamel: '#3b4682', deep: '#10142e' },
  sol:  { i: 2,  name: 'Solana',    metal: '#f1f4ff', enamel: '#8a3dff', deep: '#0fd6a0' },
  xrp:  { i: 3,  name: 'XRP',       metal: '#eef2f6', enamel: '#1d242b', deep: '#06080a' },
  bnb:  { i: 4,  name: 'BNB',       metal: '#ffe9a6', enamel: '#1b1a17', deep: '#070605' },
  doge: { i: 5,  name: 'Dogecoin',  metal: '#ffe3a1', enamel: '#b58a24', deep: '#5a3f08' },
  usdt: { i: 6,  name: 'Tether',    metal: '#f2fffa', enamel: '#0f9f7a', deep: '#04523f' },
  usdc: { i: 7,  name: 'USD Coin',  metal: '#f3f8ff', enamel: '#1f6fd6', deep: '#0a2f73' },
  ada:  { i: 8,  name: 'Cardano',   metal: '#eaf1ff', enamel: '#1140b8', deep: '#061a55' },
  avax: { i: 9,  name: 'Avalanche', metal: '#fff1ee', enamel: '#d92b2c', deep: '#6b0a0c' },
  link: { i: 10, name: 'Chainlink', metal: '#eef3ff', enamel: '#2750c9', deep: '#0c1f66' },
  ltc:  { i: 11, name: 'Litecoin',  metal: '#f4f6fa', enamel: '#4c6ea8', deep: '#1a2b4d' },
};

let shared;
const HALF = 0.092;

function blank(seg) {
  const p = [], b = 0.034;
  const arc = (cy, a0, a1) => { for (let k = 0; k <= 5; k++) { const a = a0 + (a1 - a0) * k / 5; p.push(new THREE.Vector2(1 - b + Math.cos(a) * b, cy + Math.sin(a) * b)); } };
  p.push(new THREE.Vector2(0.0001, -HALF), new THREE.Vector2(0.5, -HALF));
  arc(-HALF + b, -Math.PI / 2, 0); arc(HALF - b, 0, Math.PI / 2);
  p.push(new THREE.Vector2(0.5, HALF), new THREE.Vector2(0.0001, HALF));
  const g = new THREE.LatheGeometry(p, seg); g.rotateX(Math.PI / 2); return g; // faces look along z
}

export function loadCoinAssets(base = './img/') {
  if (shared) return shared.ready;
  const L = new THREE.TextureLoader(), get = f => L.loadAsync(base + f).then(t => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t; });
  shared = { hi: blank(160), lo: blank(80) };
  shared.ready = Promise.all([get('coins.webp'), get('ring.webp')]).then(([a, r]) => {
    a.generateMipmaps = true; a.minFilter = THREE.LinearMipmapLinearFilter; r.wrapS = THREE.RepeatWrapping; r.generateMipmaps = true; r.minFilter = THREE.LinearMipmapLinearFilter;
    shared.atlas = a; shared.ring = r;
  });
  return shared.ready;
}

const HEAD = /* glsl */`
uniform sampler2D uAtlas, uRing; uniform float uIA, uIB, uGlow, uBend, uBendAt, uBendW, uWet, uTime, uDim, uReed;
uniform vec3 uCut; uniform vec3 uMA, uMB, uEA, uEB, uDA, uDB; uniform vec3 uSeam; uniform vec2 uSeamO; uniform vec3 uHot;
uniform mat3 normalMatrix; varying vec3 vO, vON;
float gSide, gEdge;
float cell(vec2 p, float id){
  vec2 u = clamp(p/1.62 + .5, .004, .996); vec2 c = vec2(mod(id,4.), floor(id/4.));
  vec2 t = vec2((c.x + u.x)/4., 1. - (c.y + 1. - u.y)/3.); return (texture2D(uAtlas, t).r - .5)*.14*1.62;
}
float ringD(vec2 p, float r){ float a = atan(p.x, p.y)/3.14159265359 + .5; vec2 u = vec2(a, clamp((r - .795)/.125, .0, 1.)); return (textureGrad(uRing, u, vec2(dFdx(r)*.36,0.), vec2(dFdy(r)*.36,0.)).r - .5)*.075; }
float relief(vec2 p, float id){
  float r = length(p), h = 0.;
  h += .030*smoothstep(.922,.940,r);                                   // rim
  h += .010*(1. - smoothstep(.0,.007,abs(r - .787)));                  // fine line inside the lettering
  float d = cell(p, id); h += .030*smoothstep(-.002,.021,d) + .004*smoothstep(.02,.055,d);  // the symbol, bevelled then softly domed
  if (r > .79 && r < .93) h += .012*smoothstep(-.002,.007, ringD(p, r));
  float f = 1. - smoothstep(-.03,.0,d); f *= 1. - smoothstep(.755,.775,r);
  float th = atan(p.y,p.x); h += f*.00048*sin(th*96. + sin(r*40.)*2.);   // engine turning under the enamel
  return h;
}`;

export function makeCoin({ a = 'btc', b = null, radius = 100, detail = 'hi', env = null } = {}) {
  const u = {
    uAtlas: { value: shared.atlas }, uRing: { value: shared.ring }, uIA: { value: 0 }, uIB: { value: 0 }, uTime: { value: 0 }, uDim: { value: 1 },
    uMA: { value: new THREE.Color() }, uMB: { value: new THREE.Color() }, uEA: { value: new THREE.Color() }, uEB: { value: new THREE.Color() }, uDA: { value: new THREE.Color() }, uDB: { value: new THREE.Color() },
    uSeam: { value: new THREE.Vector3(1, 0, 1e6) }, uSeamO: { value: new THREE.Vector2() }, uBend: { value: 0 }, uBendAt: { value: 0 }, uBendW: { value: 200 }, uGlow: { value: 0 }, uHot: { value: new THREE.Color(1.0, .93, .82) }, uWet: { value: 0 }, uReed: { value: 1 }, uCut: { value: new THREE.Vector3() },
  };
  const m = new THREE.MeshStandardMaterial({ transparent: true, color: 0xffffff, metalness: 1, roughness: .25, envMap: env, envMapIntensity: 1.25 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO, vON;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position; vON = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + HEAD)
      .replace('#include <map_fragment>', /* glsl */`
        if (uCut.y > 0.) { float da = abs(mod(atan(vO.y, vO.x) - uCut.x + 3.14159265, 6.2831853) - 3.14159265)*length(vO.xy), hw = uCut.y*length(vO.xy), pw = max(fwidth(vO.x), fwidth(vO.y))*.75; float in_ = smoothstep(hw + pw, hw - pw, da); diffuseColor.a *= uCut.z > .5 ? in_ : 1. - in_; if (diffuseColor.a < .004) discard; }
        vec2 fc = gl_FragCoord.xy; float along = dot(fc - uSeamO, vec2(-uSeam.y, uSeam.x));
        float bend = uBend*exp(-pow((along - uBendAt)/uBendW, 2.));
        gSide = dot(fc, uSeam.xy) - uSeam.z - bend; float B = step(0., gSide);
        float id = mix(uIA, uIB, B); vec3 cm = mix(uMA,uMB,B), ce = mix(uEA,uEB,B), cd = mix(uDA,uDB,B);
        float face = smoothstep(.55,.8,abs(vON.z)), sg = vON.z < 0. ? -1. : 1.; vec2 p = vec2(vO.x*sg, vO.y); float r = length(p);
        float px = max(length(dFdx(vO.xy)), length(dFdy(vO.xy))); float e = max(.0026, px*.8);
        float d0 = cell(p, id); float sym = smoothstep(-.001 - px*.5, .003 + px*.5, d0);
        float fld = (1. - smoothstep(.775,.775 + .008 + px, r))*(1. - sym)*face;
        float grad = clamp(.5 + dot(p, vec2(.35,-.62)), 0., 1.); vec3 en = mix(cd, ce, smoothstep(.0,.95,grad)); en *= 1. - .28*smoothstep(.2,.8,r);
        float ao = mix(.42, 1., smoothstep(-.05, -.004, -abs(min(d0,0.)) - .0) ); ao = mix(1., mix(.5,1.,smoothstep(.0,.05,-d0)), fld);
        diffuseColor.rgb = mix(cm, en, fld)*ao;
        float lt = (r > .79 && r < .93) ? 1. - smoothstep(-.004,.004, ringD(p,r)) : 0.; diffuseColor.rgb *= 1. - .42*lt*face;`)
      .replace('#include <roughnessmap_fragment>', /* glsl */`float roughnessFactor = mix(.24, .34, fld); roughnessFactor = mix(roughnessFactor, .40, lt*face); roughnessFactor = mix(.20, roughnessFactor, face);`)
      .replace('#include <metalnessmap_fragment>', /* glsl */`float metalnessFactor = mix(1., .55, fld);`)
      .replace('#include <normal_fragment_maps>', /* glsl */`
        { vec3 on = normalize(vON);
          if (face > .01) { vec2 ex = vec2(e,0.), ey = vec2(0.,e);
            float hx = relief(p + ex, id) - relief(p - ex, id), hy = relief(p + ey, id) - relief(p - ey, id);
            vec2 g = vec2(hx, hy)/(2.*e); on = normalize(on + vec3(-g.x*sg, -g.y, 0.)*face); }
          else { float a = atan(vO.y, vO.x)*132.; float k = (1. - smoothstep(.05,.075,abs(vO.z)))*(1. - smoothstep(.02,.05,px))*uReed; on = normalize(on + vec3(-vO.y, vO.x, 0.)*cos(a)*.55*k); }
          normal = normalize(normalMatrix*on); }`)
      .replace('#include <emissivemap_fragment>', /* glsl */`
        float w = 1.6; gEdge = exp(-pow(gSide/(w*2.2),2.))*1.6 + exp(-abs(gSide)/(w*11.))*.55; totalEmissiveRadiance += uHot*gEdge*uGlow;`)
      .replace('#include <opaque_fragment>', /* glsl */`
        if (uWet > 0.) { float c = sin(vViewPosition.x*.02 + uTime*1.3 + sin(vViewPosition.y*.017 + uTime))*sin(vViewPosition.y*.023 - uTime*1.1); outgoingLight = mix(outgoingLight, outgoingLight*vec3(.22,.55,.95) + vec3(0.,.02,.06), uWet) + uWet*vec3(.25,.5,.6)*pow(max(c,0.),3.)*max(normal.y,0.)*.9; }
        outgoingLight *= uDim;
        #include <opaque_fragment>`);
  };
  const mesh = new THREE.Mesh(detail === 'hi' ? shared.hi : shared.lo, m); mesh.scale.setScalar(radius); mesh.userData.u = u;
  const set = (id, s) => { const c = COINS[id]; u['uI' + s].value = c.i; u['uM' + s].value.set(c.metal); u['uE' + s].value.set(c.enamel); u['uD' + s].value.set(c.deep); };
  mesh.set = (a, b = a) => { set(a, 'A'); set(b, 'B'); mesh.userData.a = a; mesh.userData.b = b; return mesh; };
  return mesh.set(a, b || a);
}

// The room the metal reflects: warm light from the left (what you give), cool from the
// right (what you get), white from above, dark in the middle so edges read.
export function makeEnv(renderer, { warm = '#ff5a1c', cool = '#1f52ff', k = 1 } = {}) {
  const s = new THREE.Scene(), geo = new THREE.PlaneGeometry(1, 1);
  const card = (w, h, x, y, z, c, i) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.scale.set(w, h, 1); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); return m; };
  s.background = new THREE.Color(0x0b0b12);
  card(9, 12, -11, 1, 5, warm, 5 * k); card(9, 12, 11, 1, 5, cool, 6 * k);           // big side cards
  card(16, 6, 0, 12, 6, '#ffffff', 5.5); card(8, 4.2, 0, 5.2, 13, '#fff6ea', 5.2);     // overhead and front-top
  card(.7, 9, -5.4, 1, 11, '#ffffff', 9); card(.7, 9, 5.4, 1, 11, '#ffffff', 9);      // two thin strips for crisp streaks
  card(20, 5, 0, -11, 4, '#3a2a40', 1.4); card(9, 6, 0, -2.5, 15, '#8d86a0', .55); card(14, 14, 0, 0, -14, '#22202c', 1);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.012).texture; p.dispose(); return t;
}
