// The market as a sea. The surface is 0%: coins that went up float over it, coins that
// went down are under it, and how far is how much. Real sunset, real water, real prices.
import * as THREE from 'three';
import { stage } from '../gl/stage.js';
import { makeCoin } from '../gl/coin.js';
import { feed, money, signed } from '../lib/feed.js';
import { sound } from '../lib/sound.js';
import { Spring, clamp, lerp, near } from '../lib/util.js';

const NOISE = 'float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }';
const WAVE = `uniform float t, wl, dip[6]; uniform vec2 sz; ${NOISE}
  float wave(float x){ float k = sz.x > 900. ? 1. : .62; float w = sin(x*.0061 + t*.72)*9. + sin(x*.0147 - t*1.05 + 1.3)*5.2 + sin(x*.031 + t*1.7)*2.2 + sin(x*.067 - t*2.3)*.9; for (int i = 0; i < 6; i++){ float d = (x - (float(i) + .5)*sz.x/6.)/(sz.x*.11); w += dip[i]*exp(-d*d); } return w*k; }
  float caustic(vec2 uv){ vec2 p = mod(uv*6.2831853, 6.2831853) - 250., i = p; float c = 1., it = .0052; for (int n = 0; n < 4; n++){ float q = t*.62*(1. - 3.4/float(n + 1)); i = p + vec2(cos(q - i.x) + sin(q + i.y), sin(q - i.y) + cos(q + i.x)); c += 1./length(vec2(p.x/(sin(i.x + q)/it), p.y/(cos(i.y + q)/it))); } c /= 4.; c = 1.17 - pow(c, 1.4); return clamp(pow(abs(c), 8.), 0., 1.5); }`;

export function markets({ calm, seams }) {
  const el = document.querySelector('.markets'), sea = el.querySelector('.sea'), list = el.querySelector('.sea ul'), tabs = [...el.querySelectorAll('.days button')], when = el.querySelector('.as-of'), h2 = el.querySelector('h2');
  let days = 1, order = [], W = 0, H = 0, wl = 0, cr = 40, port = false;
  list.innerHTML = feed.ids.map(id => `<li data-id="${id}"><div><b>${id.toUpperCase()}</b><strong></strong><span></span></div></li>`).join('');
  const item = Object.fromEntries([...list.children].map(l => [l.dataset.id, { l, box: l.firstChild, pct: l.querySelector('strong'), px: l.querySelector('span'), y: new Spring(0, 46, 8.4), x: new Spring(0, 60, 13), r: Math.random() * 6, was: null }]));

  // ---- pictures
  const root = new THREE.Group(), L = new THREE.TextureLoader(), tx = f => { const t = L.load('./img/' + f); t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; return t; };
  const word = document.createElement('canvas'), wt = new THREE.CanvasTexture(word); wt.colorSpace = THREE.NoColorSpace;
  const dip = new Float32Array(6), dv = new Float32Array(6), U = { t: { value: 0 }, wl: { value: 0 }, sz: { value: new THREE.Vector2(1, 1) }, dip: { value: dip } };
  const plane = (frag, extra = {}) => new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { ...U, ...extra }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; ${WAVE} ${frag}` }));
  const back = plane(`uniform sampler2D up, lo, wd; uniform float land;
    vec3 above(vec2 p){ // p in px from the top left. The horizon of the photo sits a little over the waterline
      float s = land > .5 ? sz.x : wl*1.62*1.5; vec2 q = vec2((p.x - sz.x*.5)/s + .5, .533 + (p.y - (wl - sz.y*.155))/(s/1.5)); float dq = max(0., q.y - .54); q.x += (ns(vec2(q.x*16. + t*.25, q.y*60. - t*.5)) - .5)*dq*.05; q.y += (ns(vec2(q.x*22. - t*.2, q.y*46. + t*.55)) - .5)*dq*.075; return texture2D(up, vec2(q.x, 1. - clamp(q.y,.002,.998))).rgb; }
    void main(){
      vec2 p = vec2(v.x*sz.x, (1. - v.y)*sz.y); float w = wl + wave(p.x), d = p.y - w; vec3 col; float a = 0.;
      if (d < 0.) { col = above(p); vec4 tw = texture2D(wd, v); col = mix(col, tw.rgb, tw.a); col = mix(col, vec3(1.,.72,.45), exp(d*.10)*.22); }
      else {
        float dp = clamp(d/(sz.y - wl), 0., 1.); vec2 bend = vec2(sin(p.y*.045 + t*1.5) + sin(p.y*.017 - t*.9 + p.x*.01), cos(p.x*.03 + t*1.2))*vec2(5.,3.)*smoothstep(0.,40.,d);
        vec2 q = vec2((p.x + bend.x)/sz.x, .80 - dp*.8); q.x = (q.x - .5)*(land > .5 ? 1. : .52) + .5; col = texture2D(lo, q).rgb; col *= mix(vec3(1.05), vec3(.05,.07,.26), pow(dp,.62)*.94);
        float ray = pow(ns(vec2((p.x - sz.x*.5)/(1. + dp*1.6)*.011 + t*.05, t*.13)), 2.6)*(1. - dp); col += vec3(.25,.5,1.)*ray*.75;
        float ca = caustic(vec2((p.x - sz.x*.5)/(1. + dp*.9)/330., pow(d + 6., .62)/46. + .13*sin(p.x*.004))); col += vec3(.45,.72,1.)*ca*(exp(-d*.0105)*.62 + .05);
        vec4 tw = texture2D(wd, (vec2(p.x + bend.x*1.7, sz.y - p.y - bend.y*1.6 + 6.))/sz); col = mix(col, tw.rgb*vec3(.60,.80,1.12) + ca*.2*exp(-d*.012), tw.a*.90);
        vec3 fl = above(vec2(p.x + bend.x*3., w - d*.8)); col = mix(col, fl*vec3(.9,.85,1.05), exp(-d*.16)*.85);
      }
      gl_FragColor = vec4(col, 1.); }`, { up: { value: tx('sea-above.webp') }, lo: { value: tx('sea-below.webp') }, wd: { value: wt }, land: { value: 1 } });
  // in front of the coins: the skin of the water, and blue over whatever is under it
  const skin = plane(`void main(){ vec2 p = vec2(v.x*sz.x, (1. - v.y)*sz.y); float w = wl + wave(p.x), d = p.y - w; if (d < -14.) discard; float dp = clamp(d/(sz.y - wl), 0., 1.);
      float in_ = smoothstep(-.8,.8,d); vec3 col = mix(vec3(.08,.28,1.), vec3(.02,.05,.30), dp); float a = in_*(.30 + .30*dp); 
      vec3 add = vec3(0.); float g = .55 + .45*ns(vec2(p.x*.02 + t*.4, t*.3)); add += vec3(1.,.86,.74)*exp(-pow((d + .6)/1.5,2.))*1.05*g + vec3(1.,.55,.30)*exp(-abs(d - 5.)/6.)*.34*in_*g + vec3(.5,.75,1.)*exp(-pow((d - 11.)/2.6,2.))*.22*g;
      gl_FragColor = vec4(col*a + add, a); }`);
  back.material.blending = skin.material.blending = THREE.CustomBlending; for (const m of [back.material, skin.material]) { m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; }
  back.renderOrder = -20; skin.renderOrder = 60; root.add(back, skin);
  const stem = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .5, depthTest: false })), coins = stage.ok ? feed.ids.map(id => { const c = makeCoin({ a: id, radius: 40, detail: 'lo' }); c.coin = id; c.stem = stem.clone(); c.stem.renderOrder = 4; c.renderOrder = 6; root.add(c, c.stem); return c; }) : [];
  const drops = []; const dg = new THREE.CircleGeometry(1, 10), dm = new THREE.MeshBasicMaterial({ color: '#bcd4ff', transparent: true, depthTest: false });

  // ---- numbers
  const top = () => Math.max(3, ...feed.ids.map(i => Math.abs(feed.change(i, days))));
  function read(first) {
    order = [...feed.ids].sort((a, b) => feed.change(b, days) - feed.change(a, days)); const m = top(), up = wl - (port ? 128 : 176), dn = H - wl - (port ? 250 : 260);
    order.forEach((id, k) => { const it = item[id], c = feed.change(id, days); it.l.style.order = k; it.c = c; it.y.to = c >= 0 ? -(cr * .62 + Math.pow(c / m, .5) * Math.max(20, up - cr)) : cr * .72 + Math.pow(-c / m, .8) * Math.max(20, dn - cr); if (first) { it.y.v = it.y.to; } it.pct.textContent = signed(c); it.px.textContent = money(feed.price(id)); it.k = k; });
    const n = order.filter(i => feed.change(i, days) > 0).length; when.textContent = feed.live ? 'Live prices' : feed.mode === 'daily' ? "Today's prices" : `Prices from ${new Date(feed.asOf + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`; when.classList.toggle('live', feed.live); el.querySelector('.count').textContent = `${n} of ${order.length} coins are up ${days === 1 ? 'today' : `over ${days} days`}.`;
  }
  tabs.forEach(b => b.addEventListener('click', () => { days = +b.dataset.d; tabs.forEach(t => t.setAttribute('aria-pressed', t === b)); read(); sound.tick(); }));
  const splash = (x, k) => { const i = clamp(Math.floor(x / W * 6), 0, 5); dv[i] += k; if (calm || !stage.ok) return; for (let n = 0; n < 9 && drops.length < 90; n++) { const m = new THREE.Mesh(dg, dm); m.renderOrder = 61; m.p = { x: x + (Math.random() - .5) * cr, y: wl, vx: (Math.random() - .5) * 170, vy: -90 - Math.random() * 230, r: 1.2 + Math.random() * 2.8 }; root.add(m); drops.push(m); } };

  // the headline is part of the picture, so the water can cover it
  function type() {
    const k = Math.min(stage.dpr || 1, 1.5), x = word.getContext('2d'); word.width = W * k; word.height = H * k; x.scale(k, k); x.clearRect(0, 0, W, H); x.textAlign = 'center'; x.fillStyle = '#fff'; const lines = port ? ['Who’s', 'above', 'water?'] : ['Who’s above', 'water?']; const f = s => { x.font = `850 ${s}px "Science Gothic"`; if ('fontStretch' in x) x.fontStretch = 'normal'; if ('letterSpacing' in x) x.letterSpacing = -s * .012 + 'px'; };
    let s = 100; f(s); const w = Math.max(...lines.map(l => x.measureText(l).width)); s = Math.min(s * (W - (port ? 44 : 100)) / w, (port ? .165 : .30) * H); f(s); const lh = s * .84, base = wl + s * (port ? .20 : .17); lines.forEach((l, i) => x.fillText(l, W / 2, base - (lines.length - 1 - i) * lh)); wt.needsUpdate = true; h2.style.fontSize = s + 'px';
  }
  let mx = null; el.addEventListener('pointermove', e => { const y = e.clientY - el.getBoundingClientRect().top; if (mx && Math.abs(y - wl) < 90) { const v = clamp((e.clientY - mx.y) * 1.5 + Math.abs(e.clientX - mx.x) * .25, -26, 26); const i = clamp(Math.floor(e.clientX / W * 6), 0, 5); dv[i] += v * 1.4; if (Math.abs(v) > 12) sound.pluck(.15); } mx = { x: e.clientX, y: e.clientY }; });
  feed.on(() => read());

  stage.add({ el, group: root, resize(w, h) { W = w; H = el.offsetHeight; port = w < 760; wl = Math.round(H * (port ? .50 : .505)); cr = port ? 33 : clamp(w * .0305, 30, 52); el.style.setProperty('--wl', wl + 'px'); U.sz.value.set(W, H); U.wl.value = wl; back.material.uniforms.land.value = W / H > .9 ? 1 : 0; back.scale.set(W, H, 1); skin.scale.set(W, H, 1); type(); read(true); for (const id of feed.ids) item[id].x.v = item[id].x.to = 0; },
    update(t, dt, r) {
      U.t.value = t; const cy = stage.y(r.top + H / 2); back.position.set(0, cy, 0); skin.position.set(0, cy, 0);
      for (let i = 0; i < 6; i++) { const n = (dip[i - 1] || 0) + (dip[i + 1] || 0) - 2 * dip[i]; dv[i] += (-46 * dip[i] + n * 26 - 2.6 * dv[i]) * dt; dip[i] += dv[i] * dt; }
      const sr = sea.getBoundingClientRect(); const bob = x => { const i = clamp(Math.floor(x / W * 6), 0, 5); return Math.sin(x * .0061 + t * .72) * 7 + dip[i] * .7; };
      for (const c of coins) { const it = item[c.coin], b = it.l.getBoundingClientRect(), x0 = b.left + b.width / 2; if (it.lx === undefined || Math.abs(it.sl - sea.scrollLeft) > .5) it.x.v += 0; it.sl = sea.scrollLeft; it.x.to = 0; if (it.home !== undefined && Math.abs(it.home - (x0 + sea.scrollLeft)) > 2) it.x.v += it.home - (x0 + sea.scrollLeft); it.home = x0 + sea.scrollLeft; it.x.step(dt); it.y.step(dt); const x = x0 + it.x.v, y = it.y.v + bob(x) * (it.y.v > 0 ? .5 : .75) + Math.sin(t * .9 + it.r) * 3; const under = it.y.v > 0; if (it.was !== null && it.was !== under) { splash(x, under ? 190 : -190); sound.pluck(.35); } it.was = under;
        const vis = x > -90 && x < W + 90; c.visible = c.stem.visible = vis; const lw = under ? y + cr + 12 : port ? 62 : 84; it.low = lerp(it.low ?? lw, lw, .16); it.box.style.transform = `translate3d(${it.x.v.toFixed(1)}px,${(wl - sr.top + r.top + it.low).toFixed(1)}px,0)`; if (!vis) continue;
        c.position.set(stage.x(x), stage.y(r.top + wl + y), 0); c.scale.setScalar(cr); c.rotation.set(-.12 + Math.sin(t * .7 + it.r) * .10, Math.sin(t * .5 + it.r * 2) * .34 + it.y.s * .003, clamp(it.x.s * -.0012, -.5, .5) + Math.sin(t * .6 + it.r) * .05); c.userData.u.uWet.value = lerp(c.userData.u.uWet.value, under ? .62 : 0, .12); c.userData.u.uTime.value = t; c.userData.u.uSeam.value.set(1, 0, 1e6);
        const s = Math.max(0, Math.abs(y) - cr); c.stem.scale.set(1.4, s, 1); c.stem.position.set(stage.x(x), stage.y(r.top + wl + (under ? s / 2 : -s / 2)), -2); }
      for (let i = drops.length; i--;) { const m = drops[i], p = m.p; p.vy += 560 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > wl + 8 && p.vy > 0) { root.remove(m); drops.splice(i, 1); continue; } m.position.set(stage.x(p.x), stage.y(r.top + p.y), 6); m.scale.setScalar(p.r); }
    } });
  if (!stage.ok) { W = innerWidth; H = el.offsetHeight; read(true); }
  return { read, get days() { return days; }, splash };
}
