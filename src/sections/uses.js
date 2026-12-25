// Photographs on pins. They swing when you scroll and when you pull them.
import { feed, amount } from '../lib/feed.js';
import { sound } from '../lib/sound.js';
import { Spring, clamp, near } from '../lib/util.js';

export function uses({ calm }) {
  const el = document.querySelector('.uses'), P = [...el.querySelectorAll('.pola')], svg = el.querySelector('.arrows'); let on = false, ly = scrollY; const ids = feed.ids.filter(i => !['usdt', 'usdc'].includes(i));
  const S = P.map((p, i) => { const r = parseFloat(p.style.getPropertyValue('--r')), s = new Spring(calm ? r : r * 4, 34 + i * 3, 2.5); s.rest_ = r; s.to = r; const pin = new Image(); pin.src = './img/pin.webp'; pin.alt = ''; pin.className = 'pin'; pin.draggable = false; p.append(pin); return s; });
  const say = () => P.forEach(p => { const id = p.dataset.id, v = p.dataset.usd / feed.price(id); p.querySelector('b').textContent = `${v >= 1 ? amount(+v.toPrecision(2)) : +v.toPrecision(2) < 1e-4 ? (+v.toPrecision(2)).toFixed(6) : amount(+v.toPrecision(2))} ${id.toUpperCase()}`; }); say(); feed.on(say);
  // arrows, drawn by hand from one photo to the next
  svg.innerHTML = ['M262 128C300 96 338 110 352 150M352 150 334 138M352 150 356 126', 'M508 372C540 392 562 372 566 340M566 340 550 356M566 340 580 354', 'M746 112C786 78 826 92 842 138M842 138 824 126M842 138 848 114'].map(d => `<path d="${d}" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:${calm ? 0 : 1};transition:stroke-dashoffset 1.1s cubic-bezier(.5,0,.2,1)"/>`).join('');
  near(el.querySelector('.board'), v => { on = v; }, '10%'); near(svg, v => { if (v) [...svg.children].forEach((p, i) => { p.style.transitionDelay = .3 + i * .35 + 's'; p.style.strokeDashoffset = 0; }); }, '-30%');
  let d = null; P.forEach((p, i) => { p.addEventListener('pointerdown', e => { if (e.button) return; d = { i, x: e.clientX, y: e.clientY, a: S[i].v, moved: false }; p.setPointerCapture(e.pointerId); }); p.addEventListener('pointermove', e => { if (d?.i !== i) return; if (Math.abs(e.clientX - d.x) > 5) d.moved = true; const r = p.getBoundingClientRect(), h = p.offsetHeight; const cx = r.left + r.width / 2; d.to = clamp(d.a - Math.atan2(e.clientX - d.x, h * .8) * 57.3, -48, 48); S[i].s += (d.to - S[i].v) * 6; S[i].v += (d.to - S[i].v) * .35; });
    const up = () => { if (d?.i !== i) return; if (!d.moved) { const k = ids.indexOf(p.dataset.id); p.dataset.id = ids[(k + 1) % ids.length]; say(); S[i].s += 90; sound.coin(); } d = null; }; p.addEventListener('pointerup', up); p.addEventListener('pointercancel', up); });
  return { frame(t, dt) { const y = scrollY, v = y - ly; ly = y; if (!on) return; S.forEach((s, i) => { if (!calm) s.s += clamp(v * .42, -26, 26) * (i % 2 ? 1 : -1) * .5 + Math.sin(t * .8 + i * 2) * .05; if (d?.i !== i || !d.moved) s.step(dt); P[i].style.transform = `rotate(${s.v.toFixed(2)}deg)`; }); } };
}
