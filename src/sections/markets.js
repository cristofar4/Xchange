// The market as a sea. The surface is 0%: coins that went up float over it, coins that
// went down are under it, and how far is how much. Real sunset, real water, real prices.
import * as THREE from 'three';
import { stage } from '../gl/stage.js';
import { makeCoin } from '../gl/coin.js';
import { makeSea } from '../gl/sea.js';
import { dress } from '../gl/sprites.js';
import { feed, money, signed } from '../lib/feed.js';
import { sound } from '../lib/sound.js';
import { Spring, clamp, lerp, near } from '../lib/util.js';

export function markets({ calm, seams }) {
  const el = document.querySelector('.markets'), sea = el.querySelector('.sea'), list = el.querySelector('.sea ul'), tabs = [...el.querySelectorAll('.days button')], when = el.querySelector('.as-of'), h2 = el.querySelector('h2');
  let days = 1, order = [], W = 0, H = 0, wl = 0, cr = 40, port = false;
  list.innerHTML = feed.ids.map(id => `<li data-id="${id}"><div><b>${id.toUpperCase()}</b><strong></strong><span></span></div></li>`).join('');
  const item = Object.fromEntries([...list.children].map(l => [l.dataset.id, { l, box: l.firstChild, pct: l.querySelector('strong'), px: l.querySelector('span'), y: new Spring(0, 46, 8.4), x: new Spring(0, 60, 13), r: Math.random() * 6, was: null }]));

  // ---- pictures
  const root = new THREE.Group(), L = new THREE.TextureLoader(), tx = f => { const t = L.load('./img/' + f); t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; return t; };
  const word = document.createElement('canvas'), wt = new THREE.CanvasTexture(word); wt.colorSpace = THREE.NoColorSpace;
  const { back, skin, U, dip } = makeSea({ up: tx('sea-above.webp'), lo: tx('sea-below.webp'), wd: wt }), dv = new Float32Array(6); root.add(back, skin);
  const stem = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .5, depthTest: false })), coins = feed.ids.map(id => { const c = makeCoin({ a: id, radius: 40, detail: 'lo' }); c.coin = id; c.stem = stem.clone(); c.stem.renderOrder = 4; c.renderOrder = 6; root.add(c, c.stem); if (!stage.ok) { c.flat = document.createElement('i'); c.flat.dataset.coin = id; item[id].l.append(c.flat); } return c; });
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
        const vis = x > -90 && x < W + 90; c.visible = c.stem.visible = vis; const lw = under ? y + cr + 12 : port ? 62 : 84; it.low = lerp(it.low ?? lw, lw, .16); it.box.style.transform = `translate3d(${it.x.v.toFixed(1)}px,${(wl - sr.top + r.top + it.low).toFixed(1)}px,0)`; if (!vis) continue; if (c.flat) c.flat.style.transform = `translate3d(${it.x.v.toFixed(1)}px,${(wl - sr.top + r.top + y).toFixed(1)}px,0)`;
        c.position.set(stage.x(x), stage.y(r.top + wl + y), 0); c.scale.setScalar(cr); c.rotation.set(-.12 + Math.sin(t * .7 + it.r) * .10, Math.sin(t * .5 + it.r * 2) * .34 + it.y.s * .003, clamp(it.x.s * -.0012, -.5, .5) + Math.sin(t * .6 + it.r) * .05); c.userData.u.uWet.value = lerp(c.userData.u.uWet.value, under ? .62 : 0, .12); c.userData.u.uTime.value = t; c.userData.u.uSeam.value.set(1, 0, 1e6);
        const s = Math.max(0, Math.abs(y) - cr); c.stem.scale.set(1.4, s, 1); c.stem.position.set(stage.x(x), stage.y(r.top + wl + (under ? s / 2 : -s / 2)), -2); }
      for (let i = drops.length; i--;) { const m = drops[i], p = m.p; p.vy += 560 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > wl + 8 && p.vy > 0) { root.remove(m); drops.splice(i, 1); continue; } m.position.set(stage.x(p.x), stage.y(r.top + p.y), 6); m.scale.setScalar(p.r); }
    } });
  if (!stage.ok) dress(el);
  return { read, get days() { return days; }, splash };
}
