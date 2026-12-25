// A sloth holds your price. Lift the line and it rises, let go and it swings.
import { feed, money } from '../lib/feed.js';
import { sound } from '../lib/sound.js';
import { Spring, clamp, lerp, near } from '../lib/util.js';

const PAWS = [[.0703, .0432], [.2828, .087], [.4822, .1368], [.9612, .1302]], AR = 1600 / 1300, TURN = -5.6 * Math.PI / 180, MIN = 1, MAX = 34;

export function limits({ calm }) {
  const el = document.querySelector('.limits'), $ = s => el.querySelector(s), svg = $('.rope'), p1 = $('#rope1'), p2 = $('#rope2'), str = [...el.querySelectorAll('.string path')], hist = $('.rope .hist'), area = $('.rope .area'), now = $('.rope .now'), dot = $('.dot'), l0 = $('.l0'), l1 = $('.l1'), beast = $('.sloth'), tag = $('.tagline'), grab = $('.grab'), nowtag = $('.nowtag'), picks = [...el.querySelectorAll('.pick button')], then = $('.then');
  let id = 'btc', pct = 24, W = 1, H = 1, port = false, yNow = 1, K = 1, sw = 1, sx = 1, sag = 1, fs = 10, lift = 0, on = false, drag = null, idle = 0, blink = 3, lid = 0;
  const line = new Spring(0, 190, 15), body = new Spring(0, 62, 6.4), sway = new Spring(0, 30, 2.1);
  then.innerHTML = [...'Then do nothing.'].map((c, i, a) => `<i style="font-variation-settings:'wdth' ${Math.round(lerp(100, 122, i / a.length))},'wght' ${Math.round(lerp(880, 110, Math.pow(i / (a.length - 1), .8)))}">${c === ' ' ? '&nbsp;' : c}</i>`).join('');
  l1.firstElementChild.setAttribute('startOffset', '50%'); l0.firstElementChild.setAttribute('startOffset', '50%'); [l0, l1].forEach(t => t.setAttribute('text-anchor', 'middle'));

  const Y = v => yNow - v * K;
  function fit() {
    W = el.offsetWidth; H = el.offsetHeight; port = W < 860; const t = parseFloat(getComputedStyle(el).paddingTop) || 0, vh = H - t * 1.7; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    l0.firstElementChild.textContent = port ? 'Name your' : ''; l1.firstElementChild.textContent = port ? 'price.' : 'Name your price.';
    const pad = port ? 20 : clamp(W * .032, 20, 56), set = (e, s, w) => { e.style.fontSize = s + 'px'; e.style.fontVariationSettings = `"wdth" ${w},"wght" 850`; }; const main = port ? l0 : l1; set(main, 100, 100); fs = Math.min(100 * (W - pad * 2 - 4) / main.getComputedTextLength(), port ? 96 : vh * .235); set(main, fs, 100);
    if (port) { let a = 100, b = 200; for (let i = 0; i < 9; i++) { const c = (a + b) / 2; set(l1, fs, c); l1.getComputedTextLength() > W - pad * 2 ? b = c : a = c; } }
    sw = port ? Math.min(W * .74, 330) : Math.min(vh * .47, W * .32); sx = port ? W * .60 : W * .643; sag = sw * .115;
    lift = port ? sw * .125 : 0; const yTop = t + (port ? 74 + fs * 1.62 + lift : fs * .92 + 64), yRest = yTop + (port ? 26 : vh * .035); yNow = port ? yRest + sw * AR * 1.02 : t + vh * .855; K = (yNow - yTop) / MAX; pct = clamp(pct, MIN, MAX); if (!fit.done) { pct = (yNow - yRest) / K; fit.done = true; }
    line.v = line.to = Y(pct); body.v = body.to = line.v; beast.style.width = sw + 'px'; beast.style.transformOrigin = '50% 11%'; chart(); draw(0, 0); say();
  }
  function chart() { const h = feed.hist[id], p = feed.price(id), n = h.length, x1 = W - (port ? 20 : 56); const pts = h.map((v, i) => [-20 + (x1 + 20) * i / n, yNow - (v / p - 1) * 100 * K]); pts.push([x1, yNow]); const c = curve(pts); hist.setAttribute('d', c); area.setAttribute('d', c + `L${x1} ${H}L-20 ${H}Z`); now.setAttribute('d', `M0 ${yNow}H${W}`); dot.setAttribute('cx', x1); dot.setAttribute('cy', yNow); nowtag.style.transform = `translate3d(0,${yNow + 16}px,0)`; nowtag.textContent = `1 ${id.toUpperCase()} is ${money(p)} now`; }
  const price = () => feed.price(id) * (1 + pct / 100), nice = v => { const m = Math.pow(10, Math.floor(Math.log10(v)) - 2); return Math.round(v / m) * m; };
  const say = () => { const v = nice(price()), s = '$' + v.toLocaleString('en-US', { maximumFractionDigits: v < 10 ? 2 : 0 }); grab.firstElementChild.textContent = s; const d = `+${pct.toFixed(pct < 9.95 ? 1 : 0)}% from now`; grab.lastElementChild.textContent = d; grab.setAttribute('aria-valuemin', MIN); grab.setAttribute('aria-valuemax', MAX); grab.setAttribute('aria-valuenow', pct.toFixed(1)); grab.setAttribute('aria-valuetext', `${s} for one ${id.toUpperCase()}, ${d}`); };

  // smooth curve through points
  const curve = (P, dy = 0) => { let s = `M${P[0][0].toFixed(1)} ${(P[0][1] + dy).toFixed(1)}`; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], h = c[0] - b[0]; const m1 = (c[1] - a[1]) / (c[0] - a[0] || 1), m2 = (d[1] - b[1]) / (d[0] - b[0] || 1); s += `C${(b[0] + h / 3).toFixed(1)} ${(b[1] + m1 * h / 3 + dy).toFixed(1)} ${(c[0] - h / 3).toFixed(1)} ${(c[1] - m2 * h / 3 + dy).toFixed(1)} ${c[0].toFixed(1)} ${(c[1] + dy).toFixed(1)}`; } return s; };
  let R = [];
  function draw(t, dt) {
    const y = line.v, g = sag + (body.v - y) * .55, a = TURN + sway.v * .017 + (calm ? 0 : Math.sin(t * .7) * .012), hy = y + Math.max(6, g), sh = sw * AR, co = Math.cos(a), si = Math.sin(a);
    const P = PAWS.map(([fx, fy]) => { const u = (fx - .5) * sw, v = (fy - .11) * sh; return [sx + u * co - v * si, hy + u * si + v * co]; }), rise = W * .022, L = P[0], Q = P[3];
    R = [[-80, y + rise], [lerp(-80, L[0], .55), lerp(y + rise, L[1], .42)], ...P, [lerp(Q[0], W + 80, .5), lerp(Q[1], y - rise, .62)], [W + 80, y - rise]]; if (Q[0] > W - 60) R.splice(6, 1);
    const d = curve(R); p1.setAttribute('d', curve(R, -fs * .10 - lift)); if (port) p2.setAttribute('d', curve(R, -fs * .92 - lift)); str.forEach(s => s.setAttribute('d', d));
    beast.style.transform = `translate3d(${(sx - sw / 2).toFixed(1)}px,${(hy - sh * .11).toFixed(1)}px,0) rotate(${a.toFixed(4)}rad)`;
    const tw = grab.offsetWidth, tx = port ? 12 : W - tw - clamp(W * .032, 20, 56), at = x => { for (let i = 1; i < R.length; i++) if (R[i][0] >= x) { const k = (x - R[i - 1][0]) / (R[i][0] - R[i - 1][0]); return lerp(R[i - 1][1], R[i][1], k); } return y; }; tag.style.transform = `translate3d(${tx}px,${(at(tx + tw / 2) + 20).toFixed(1)}px,0)`;
  }
  const to = v => { pct = clamp(v, MIN, MAX); line.to = Y(pct); idle = 0; say(); };
  let tk = 0; const move = e => { if (!drag) return; const v = (yNow - (e.clientY - el.getBoundingClientRect().top - drag.off)) / K, o = pct; to(v); sway.s += clamp((o - pct) * 3.2, -9, 9) + (e.movementX || 0) * .12; if (Math.abs(pct - tk) > 1) { tk = pct; sound.tick(); } };
  const down = e => { const top = el.getBoundingClientRect().top; drag = { off: e.clientY - top - line.to }; e.target.setPointerCapture?.(e.pointerId); el.classList.add('held'); };
  grab.addEventListener('pointerdown', e => { down(e); }); grab.addEventListener('dragstart', e => e.preventDefault());
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || drag || e.target.closest('button,a')) return; const x = e.clientX, y = e.clientY - el.getBoundingClientRect().top; for (let i = 1; i < R.length; i++) if (R[i][0] >= x) { if (Math.abs(y - lerp(R[i - 1][1], R[i][1], (x - R[i - 1][0]) / (R[i][0] - R[i - 1][0]))) < 34 || (Math.abs(x - sx) < sw * .5 && y > line.v && y < line.v + sw * 1.3)) { down(e); e.preventDefault(); } break; } });
  addEventListener('pointermove', move); const up = () => { if (!drag) return; drag = null; el.classList.remove('held'); sound.pluck(.7); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  grab.addEventListener('keydown', e => { const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key]; if (k) { e.preventDefault(); to(pct + k); } else if (e.key === 'Home') { e.preventDefault(); to(MIN); } else if (e.key === 'End') { e.preventDefault(); to(MAX); } });
  picks.forEach(b => b.addEventListener('click', () => { id = b.dataset.id; picks.forEach(x => x.setAttribute('aria-pressed', x === b)); chart(); say(); sway.s += 14; sound.coin(); }));
  let ly = scrollY; near(el, v => { on = v; }, '5%'); feed.on(() => { if (fit.done) { chart(); say(); } });
  return { fit, to, frame(t, dt) {
    const sy = scrollY, v = sy - ly; ly = sy; if (!on) return; if (!calm) { line.s += clamp(v * 4, -160, 160) * .5; sway.s += clamp(v * .05, -2, 2); } line.step(dt); body.to = line.v; body.step(dt); sway.step(dt);
    blink -= dt; if (blink < 0 && !calm) { lid = 1; blink = 3 + Math.random() * 4; } if (lid > 0) { lid = Math.max(0, lid - dt / 1.1); const k = lid > .72 ? (1 - lid) / .28 : lid > .5 ? 1 : lid / .5; beast.style.setProperty('--lid', k.toFixed(2)); }
    draw(t, dt);
  } };
}
