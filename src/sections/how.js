// The film and the four steps run on one clock: the step that is happening slides out of the block.
import { near } from '../lib/util.js';
import { sound } from '../lib/sound.js';

export function how({ calm }) {
  const el = document.querySelector('.how'), v = el.querySelector('video'), li = [...el.querySelectorAll('.slab li')], pp = el.querySelector('.pp'); let on = -1, seen = false, held = calm;
  const T = li.map(l => +l.dataset.t), end = +el.querySelector('.slab').dataset.end;
  const step = i => { if (i === on) return; on = i; li.forEach((l, k) => { l.classList.toggle('on', k === i); l.querySelector('button').toggleAttribute('aria-current', k === i); }); };
  const sync = () => { const t = v.currentTime; let i = 0; T.forEach((s, k) => { if (t >= s - .02) i = k; }); step(i); li.forEach((l, k) => l.style.setProperty('--p', k === i ? Math.min(1, (t - T[k]) / ((T[k + 1] ?? end) - T[k])).toFixed(3) : 0)); };
  const label = () => { const p = v.paused; pp.setAttribute('aria-label', p ? 'Play the film' : 'Pause the film'); pp.classList.toggle('off', p); };
  const load = () => { if (seen) return; seen = true; const s = v.dataset; v.innerHTML = `<source src="${s.webm}" type="video/webm"><source src="${s.mp4}" type="video/mp4">`; v.load(); };
  near(el, n => { if (n) load(); }, '90%'); near(v, n => { if (n) { if (!held) v.play().catch(() => {}); } else v.pause(); }, '-15%');
  ['play', 'pause'].forEach(e => v.addEventListener(e, label)); v.addEventListener('timeupdate', sync); v.addEventListener('seeked', sync);
  pp.addEventListener('click', () => { load(); held = !v.paused; held ? v.pause() : v.play().catch(() => {}); });
  li.forEach((l, k) => l.querySelector('button').addEventListener('click', () => { load(); const go = () => { v.currentTime = T[k] + .02; }; v.readyState ? go() : v.addEventListener('loadedmetadata', go, { once: true }); step(k); sound.tick(); if (!calm) { held = false; v.play().catch(() => {}); } }));
  step(0); label();
  return { v, frame() { if (!v.paused) sync(); } };
}
