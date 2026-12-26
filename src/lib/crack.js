// A crack across the page. Scrolling tears it open and the light comes through.
import { clamp } from './util.js';
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function crack(ctx, before, seed) {
  const r = rng(seed), W = 1600, H = 260, main = [], twigs = []; let x = -30, y = H * .5; while (x < W + 40) { main.push([x, y]); x += 16 + r() * 62; y = clamp(y + (r() - .5) * 92, 74, H - 74); } main.push([x, y]);
  const path = a => 'M' + a.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'); main.forEach(([mx, my], i) => { if (i < 2 || r() > .52) return; const up = r() < .5 ? -1 : 1, a = [[mx, my]]; let px = mx, py = my, n = 2 + r() * 4 | 0, s = 1; while (n--) { px += (r() - .35) * 60 * s; py += up * (10 + r() * 30) * s; s *= .8; a.push([px, py]); } twigs.push({ d: path(a), at: clamp((mx + 30) / (W + 60)) }); });
  const e = document.createElement('div'); e.className = 'crack'; e.setAttribute('aria-hidden', 'true'); const id = 'ck' + seed, line = d => ['ck1', 'ck2', 'ck3'].map(c => `<path class="${c}" pathLength="1" d="${d}"/>`).join('');
  e.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="${W}" y1="0" y2="0"><stop stop-color="#7a2bff"/><stop offset=".3" stop-color="#ff5ac0"/><stop offset=".55" stop-color="#d9a6ff"/><stop offset=".8" stop-color="#a03cff"/><stop offset="1" stop-color="#ff2d8d"/></linearGradient></defs><g stroke="url(#${id})">${line(path(main))}${twigs.map(t => line(t.d)).join('')}</g></svg>`;
  before.before(e); const p = [...e.querySelectorAll('path')], big = p.slice(0, 3), small = twigs.map((t, i) => ({ at: t.at, p: p.slice(3 + i * 3, 6 + i * 3) })); let was = -1;
  const set = k => { if (Math.abs(k - was) < .002) return; was = k; big.forEach(q => q.setAttribute('stroke-dashoffset', (1 - k).toFixed(4))); small.forEach(({ at, p }) => { const o = (1 - clamp((k - at) * 5)).toFixed(3); if (p[0].o !== o) { p[0].o = o; p.forEach(q => q.setAttribute('stroke-dashoffset', o)); } }); };
  if (ctx.calm) set(1); else { set(0); ctx.loop(e, () => { const b = e.getBoundingClientRect(); set(clamp((innerHeight * .96 - b.top) / (innerHeight * .62))); }); } return e;
}
