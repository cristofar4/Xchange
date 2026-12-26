// Headings do what the page is about. In the first half every pair of letters starts out swapped and
// trades places, one going over, one going under; the serif half is poured in as light.
import { $$, calm } from './util.js';

const split = h => { // letters become boxes, each held exactly where the browser first set it
  const em = h.querySelector('em'), e0 = em?.getClientRects()[0], all = [], r = document.createRange(); const words = [], walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); while (walk.nextNode()) if (walk.currentNode.data.trim() && !walk.currentNode.parentElement.closest('em')) words.push(walk.currentNode); for (const n of words) {
    const s = n.textContent, at = [...s].map((_, i) => { r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect(); }), f = document.createDocumentFragment(); let w = null;
    [...s].forEach((c, i) => { if (/\s/.test(c)) { w = null; f.append(c); return; } if (!w) { w = document.createElement('span'); w.className = 'wd'; w.l = []; f.append(w); all.push(w); } const e = document.createElement('span'); e.className = 'ch'; e.textContent = c; e.at = at[i]; w.append(e); w.l.push(e); }); n.replaceWith(f); }
  const L = all.flatMap(w => w.l), now = L.map(e => { r.selectNodeContents(e); return r.getBoundingClientRect(); }); L.forEach((e, i) => { e.style.left = (e.at.left - now[i].left).toFixed(2) + 'px'; e.style.top = (e.at.top - now[i].top).toFixed(2) + 'px'; }); if (em) { const e1 = em.getClientRects()[0]; em.style.position = 'relative'; em.style.left = (e0.left - e1.left).toFixed(2) + 'px'; em.style.top = (e0.top - e1.top).toFixed(2) + 'px'; } return all;
};
export const play = h => {
  const html = h.innerHTML, name = h.textContent.trim().replace(/\s+/g, ' '); h.style.height = h.offsetHeight + 'px'; const words = split(h), em = parseFloat(getComputedStyle(h).fontSize), jobs = []; h.setAttribute('aria-label', name); let k = 0;
  const go = (e, frames, i) => jobs.push(e.animate(frames, { duration: 820, delay: 40 + i * 46, easing: 'cubic-bezier(.45,.05,.15,1)', fill: 'both' }).finished);
  for (const { l } of words) for (let i = 0; i < l.length; i += 2, k++) { const [a, b] = [l[i], l[i + 1]]; if (!b) { go(a, [{ transform: `translateY(${em * .7}px) rotate(14deg)`, opacity: 0 }, { opacity: 1, offset: .4 }, { transform: 'none', opacity: 1 }], k); continue; }
    const wa = a.at.width, wb = b.at.width, y = em * .40; go(a, [{ transform: `translate(${wb}px,0)`, opacity: 0 }, { opacity: 1, offset: .16 }, { transform: `translate(${wb * .5}px,${-y}px) rotate(-16deg)`, offset: .5 }, { transform: 'none', opacity: 1 }], k); go(b, [{ transform: `translate(${-wa}px,0)`, opacity: 0 }, { opacity: 1, offset: .16 }, { transform: `translate(${-wa * .5}px,${y}px) rotate(16deg)`, offset: .5 }, { transform: 'none', opacity: 1 }], k); }
  h.style.setProperty('--wait', Math.max(0, k * 46 - 120) + 'ms'); h.classList.remove('wait'); h.classList.add('go'); const em_ = h.querySelector('em'); if (em_) jobs.push(new Promise(r => setTimeout(r, k * 46 + 1700)));
  Promise.allSettled(jobs).then(() => { h.innerHTML = html; h.style.height = ''; h.removeAttribute('aria-label'); h.classList.remove('go', 'pour'); h.classList.add('in'); });
};
export function headings(sel) {
  const list = $$(sel); if (calm || !Element.prototype.animate) { list.forEach(h => h.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); play(e.target); } }), { rootMargin: '0px 0px -16% 0px', threshold: .3 }); list.forEach(h => { h.classList.add('wait', 'pour'); io.observe(h); });
}
