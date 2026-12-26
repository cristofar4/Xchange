// The bar at the top. Its bottom edge is a wire, and a coin hangs from it. The coin's weight bends
// the wire, it slides along to whatever you are reading, and it swings when the page moves.
// Desktop: drag the coin along the wire to travel. Phone: pull it down like a lamp cord and the menu comes with it.
import { $, $$, clamp, lerp, calm } from './lib/util.js';
import { sound } from './lib/sound.js';

export function nav(ctx) {
  const el = $('.nav'), svg = $('.bar', el), skin = $('.skin', svg), wire = $('.wire', svg), bob = $('.bob', el), face = $('.face', bob), cord = $('.cord', svg), links = $$('.links a', el), menu = $('.menu', el), sheet = $('.curtain', el), N = 44, y = new Float32Array(N), v = new Float32Array(N);
  const S = { W: 0, H: 0, h: 0, r: 0, x: 0, vx: 0, tx: 0, a: 0, va: 0, drop: 0, vd: 0, open: false, hold: null, on: '', idle: 0, scroll: 0, small: false, up: 0 };
  const stops = [...$$('main > section[data-coin-nav]')].map(s => ({ el: s, id: s.id, coin: s.dataset.coinNav, link: links.find(a => a.hash === '#' + s.id) }));
  const mid = e => { const r = e.getBoundingClientRect(), b = el.getBoundingClientRect(); return r.left - b.left + r.width / 2; };
  const fit = () => { const b = el.getBoundingClientRect(); S.W = b.width; S.H = $('.row', el).offsetHeight; S.r = S.H / 2; S.small = getComputedStyle(menu).display !== 'none'; S.full = sheet.scrollHeight; svg.setAttribute('width', S.W); svg.setAttribute('height', S.H + S.full + 160); place(true); S.idle = 0; };
  const place = now => { const s = stops.find(s => s.id === S.on) || stops[0]; S.tx = S.small ? mid(menu) : s?.link ? mid(s.link) : s?.id === 'join' ? mid($('.btn', el)) : mid($('.logo svg', el)); if (now) S.x = S.tx; };
  const is = id => { if (S.on === id) return; S.on = id; const s = stops.find(s => s.id === id); links.forEach(a => a.toggleAttribute('aria-current', a === s.link)); $$('a', sheet).forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + id)); place(); S.va += 3.4; flip(s.coin); S.idle = 0; };
  const flip = c => { if (face.dataset.coin === c) return; if (calm) { face.dataset.coin = c; return; } face.getAnimations().forEach(a => a.cancel()); face.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(90deg)' }], { duration: 170, easing: 'ease-in' }).onfinish = () => { face.dataset.coin = c; face.animate([{ transform: 'rotateY(-90deg)' }, { transform: 'rotateY(14deg)', offset: .7 }, { transform: 'rotateY(0)' }], { duration: 460, easing: 'ease-out' }); }; };
  const pluck = (x, k) => { const i = clamp(Math.round((x - S.r) / (S.W - 2 * S.r) * (N - 1)), 2, N - 3); for (let d = -3; d <= 3; d++) if (v[i + d] !== undefined) v[i + d] += k * (1 - Math.abs(d) / 4); S.idle = 0; };

  function open(o) { S.open = o; menu.setAttribute('aria-expanded', o); menu.textContent = o ? 'Close' : 'Menu'; el.classList.toggle('open', o); sheet.inert = !o; S.idle = 0; if (o) sound.whoosh(); else sound.pluck(.5); }
  menu.onclick = () => open(!S.open); sheet.inert = true; addEventListener('keydown', e => { if (e.key === 'Escape' && S.open) { open(false); menu.focus(); } });
  document.addEventListener('pointerdown', e => { if (S.open && !el.contains(e.target)) open(false); });
  $$('a', el).forEach(a => a.addEventListener('click', () => S.open && open(false)));
  links.forEach(a => a.addEventListener('pointerenter', () => { pluck(mid(a), 110); sound.tick(); }));

  // take hold of the coin
  bob.addEventListener('pointerdown', e => { bob.setPointerCapture(e.pointerId); S.hold = { x: e.clientX, y: e.clientY, px: S.x, t: performance.now(), far: 0 }; S.idle = 0; e.preventDefault(); });
  bob.addEventListener('pointermove', e => { const h = S.hold; if (!h) return; h.dx = e.clientX - h.x; h.dy = e.clientY - h.y; h.far = Math.max(h.far, Math.hypot(h.dx, h.dy)); S.idle = 0; if (!S.small) { S.tx = clamp(h.px + h.dx, 26, S.W - 26); const n = closest(S.tx); if (n !== h.n) { h.n = n; links.forEach(a => a.classList.toggle('near', a === n?.link)); sound.tick(); } } });
  const closest = x => stops.map(s => ({ s, d: Math.abs((s.link ? mid(s.link) : s.id === 'join' ? mid($('.btn', el)) : mid($('.logo svg', el))) - x) })).sort((a, b) => a.d - b.d)[0]?.s;
  const drop = () => { const h = S.hold; if (!h) return; S.hold = null; links.forEach(a => a.classList.remove('near')); S.idle = 0; sound.pluck(); if (S.small) { if (h.far < 7) open(!S.open); else if (!S.open && h.dy > 64) open(true); else if (S.open && h.dy < -40) open(false); return; } if (h.far < 5) { S.va += 7; flip(['btc', 'eth', 'sol', 'doge', 'bnb'][Math.random() * 5 | 0]); return; } const s = closest(S.x); if (s) ctx.go('#' + s.id); if (s?.id === S.on) place(); };
  bob.addEventListener('pointerup', drop); bob.addEventListener('pointercancel', drop); bob.addEventListener('dragstart', e => e.preventDefault());

  // words come first: when a heading passes under the coin, the coin is reeled in until it has gone by
  const under = new Map(), wide = e => { const r = document.createRange(); r.selectNodeContents(e); const b = (e.tagName === 'IMG' ? e : r).getBoundingClientRect(), o = el.getBoundingClientRect().left; return [b.left - o, b.right - o]; }; let eye;
  const watch = () => { eye?.disconnect(); under.clear(); eye = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? under.set(e.target, wide(e.target)) : under.delete(e.target); S.idle = 0; }), { rootMargin: `-${S.H}px 0px ${-(innerHeight - S.H - 104)}px 0px` }); $$('main h2, main h3, .top p, .line1 small, .pass > p, .count, .why .gem, .win p').forEach(e => eye.observe(e)); };
  let last = scrollY, seen = 0;
  function step(t, dt) {
    const sy = scrollY, ds = sy - last; last = sy; if (Math.abs(ds) > .5) { S.idle = 0; S.va += clamp(ds * .035, -1.4, 1.4); }
    if (t - seen > .12) { seen = t; const m = innerHeight * .42; let c = stops[0]; for (const s of stops) if (s.el.getBoundingClientRect().top < m) c = s; if (!S.hold) is(c.id); const max = document.documentElement.scrollHeight - innerHeight; el.style.setProperty('--p', clamp(sy / max).toFixed(4)); el.classList.toggle('off', sy > 40); }
    S.idle += dt; if (S.idle > 4 && !S.open) return;
    const h = S.hold, busy = !h && !S.open && [...under.values()].some(([a, b]) => a < S.x + 34 && b > S.x - 34); S.up += ((busy ? 1 : 0) - S.up) * Math.min(1, dt * (busy ? 11 : 6)); const L = S.W - 2 * S.r, want = h ? S.small ? clamp(h.dy || 0, -8, 420) : clamp((h.dy || 0) * .8, -10, 74) : 0, n = Math.max(1, Math.ceil(dt / .007)), q = dt / n; let i0 = 1, k = 0;
    for (let s = 0; s < n; s++) {
      const was = S.vx; S.vx += (190 * (S.tx - S.x) - 22 * S.vx) * q; S.x += S.vx * q; const ax = (S.vx - was) / q;
      const f = clamp((S.x - S.r) / L * (N - 1), 1, N - 2.001); i0 = Math.floor(f); k = f - i0;
      // the menu comes down behind the coin once the wire cannot stretch any further
      const goal = S.open ? S.full + (h ? Math.min(0, h.dy || 0) : 0) : h && S.small ? Math.max(0, want - 44) : 0; S.vd += (190 * (goal - S.drop) - 21 * S.vd) * q; S.drop += S.vd * q; if (S.drop < 0) { S.drop = 0; S.vd = Math.max(0, S.vd); }
      // the wire: a row of beads pulled together, with the coin's weight (or your finger) on two of them
      const at = lerp(y[i0], y[i0 + 1], k), hold = h && !S.open, load = hold ? 26000 * (Math.min(want, 44 + want * .1) - at) - 160 * lerp(v[i0], v[i0 + 1], k) : (6400 + Math.min(Math.abs(ax) * .25, 2400)) * (1 - S.up * .85);
      for (let i = 1; i < N - 1; i++) { let F = 5200 * (y[i - 1] - 2 * y[i] + y[i + 1]) - 7 * v[i]; if (i === i0) F += load * (1 - k); else if (i === i0 + 1) F += load * k; v[i] += F * q; } for (let i = 1; i < N - 1; i++) y[i] += v[i] * q;
      S.va += (-(62 * Math.sin(S.a)) - 2.1 * S.va - clamp(ax, -9000, 9000) * .0062 * Math.cos(S.a)) * q; S.a = clamp(S.a + S.va * q, -1.35, 1.35);                            // the coin swings under it
    }
    const at = lerp(y[i0], y[i0 + 1], k), H = S.H + S.drop, rx = i => S.r + i / (N - 1) * L, ry = i => H + y[i]; let d = `M${rx(0)} ${H}`; for (let i = 1; i < N - 1; i++) d += `Q${rx(i).toFixed(1)} ${ry(i).toFixed(2)} ${((rx(i) + rx(i + 1)) / 2).toFixed(1)} ${((ry(i) + ry(i + 1)) / 2).toFixed(2)}`; d += `L${rx(N - 1)} ${H}`; wire.setAttribute('d', d);
    const r = Math.min(S.r, 31); skin.setAttribute('d', `${d}C${S.W - S.r + r * .55} ${H} ${S.W} ${H - r * .45} ${S.W} ${H - r}V${r}A${r} ${r} 0 0 0 ${S.W - r} 0H${r}A${r} ${r} 0 0 0 0 ${r}V${H - r}C0 ${H - r * .45} ${S.r - r * .55} ${H} ${S.r} ${H}Z`);
    sheet.style.height = Math.max(0, S.drop) + 'px'; el.classList.toggle('pull', S.drop > 3); bob.style.transform = `translate(${S.x.toFixed(2)}px,${(H + at - S.up * 62).toFixed(2)}px) rotate(${(-S.a * 57.3).toFixed(2)}deg)`; bob.style.opacity = (1 - S.up * 1.15).toFixed(3); bob.style.pointerEvents = S.up > .5 ? 'none' : '';
  }
  addEventListener('resize', () => { fit(); watch(); }); document.fonts?.ready.then(() => { fit(); watch(); }); fit(); is(stops[0].id); place(true); if (!calm) setTimeout(() => { S.va += 5; pluck(S.x, 260); }, 900);
  return { step, fit, pluck };
}
