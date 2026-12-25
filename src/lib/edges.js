// Every section meets the next on the same elastic line. It rings when you scroll it past
// the middle of the screen, and when you run the mouse through it.
import { Line } from './line.js';
import { sound } from './sound.js';

export function edges({ calm }) {
  const all = [...document.querySelectorAll('.cut')].map(el => {
    const bg = el.querySelector('.bg'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'edge'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = '<path/><path/><path/>'; bg.after(svg);
    return { el, bg, paths: [...svg.children], line: new Line(), rest: true, side: null, W: 0 };
  });
  const measure = () => all.forEach(e => { const W = e.el.offsetWidth, H = e.el.offsetHeight, t = parseFloat(getComputedStyle(e.el).paddingTop) || 0; e.W = W; e.H = H; e.t = t; e.line.set(0, t, W, 0); e.line.w = W * .16; e.rest = false; });
  const paint = e => { const d = e.line.d(40, 40); e.paths.forEach(p => p.setAttribute('d', d)); e.bg.style.clipPath = `path('${d}L${e.W + 80} ${e.H + 2}L-80 ${e.H + 2}Z')`; };
  addEventListener('pointermove', ev => { if (ev.pointerType !== 'mouse' || calm) return; for (const e of all) { if (!e.top && e.top !== 0) continue; const s = e.line.side(ev.clientX, ev.clientY - e.top); if (e.mouse !== undefined && Math.sign(s) !== Math.sign(e.mouse) && Math.abs(s) < 160) { const v = Math.min(46, 10 + Math.abs(s - e.mouse) * .7) * Math.sign(s); e.line.f = 6.5; e.line.w = e.W * .1; e.line.pluck(v, e.line.along(ev.clientX, ev.clientY - e.top)); sound.pluck(Math.min(1, Math.abs(v) / 40)); } e.mouse = s; } });
  let ly = scrollY;
  return { all, measure, frame(dt) {
    const y = scrollY, v = y - ly; ly = y; const mid = innerHeight * .62;
    for (const e of all) {
      e.top = e.el.getBoundingClientRect().top; const on = e.top < innerHeight + 100 && e.top > -e.t - 100, s = e.top + e.t / 2 < mid;
      if (e.side !== null && s !== e.side && !calm && on && Math.abs(v) < innerHeight * .6) { e.line.f = 4.6; e.line.w = e.W * .2; e.line.pluck(Math.max(-60, Math.min(60, v * 1.6 + Math.sign(v) * 14)), e.line.len * .5); sound.pluck(.6); } e.side = s;
      e.line.tick(dt); const moving = e.line.energy > .25; if (on && (moving || !e.rest)) { paint(e); e.rest = !moving; }
    }
  } };
}
