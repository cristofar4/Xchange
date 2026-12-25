import gsap from 'gsap';
import Lenis from 'lenis';
import { stage } from './gl/stage.js';
import { loadCoinAssets } from './gl/coin.js';
import { feed } from './lib/feed.js';
import { sound } from './lib/sound.js';
import { edges } from './lib/edges.js';
import { nav } from './nav.js';
import { shoot, flat, dress } from './gl/sprites.js';
import { hero } from './sections/hero.js';
import { how } from './sections/how.js';
import { markets } from './sections/markets.js';
import { limits } from './sections/limits.js';
import { safety } from './sections/safety.js';
import { uses } from './sections/uses.js';
import { fees } from './sections/fees.js';
import { start } from './sections/start.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = s => document.querySelector(s);
document.documentElement.classList.toggle('calm', calm);
if (!location.hash) { history.scrollRestoration = 'manual'; scrollTo(0, 0); }

// one link per candle
$('.chart ul').innerHTML = [...document.querySelectorAll('[data-candle]')].map(s => `<li><a href="#${s.id}"><span>${s.dataset.candle.replace(/ .+/, '<i>$&</i>')}</span></a></li>`).join('');

const lenis = calm ? null : new Lenis({ lerp: .11, wheelMultiplier: 1, anchors: false });
stage.box = $('.glbox'); const gl = stage.init($('#gl'));

// The wipe: orange comes from the left, blue from the right, they meet on the line,
// then part again somewhere else.
let going = false;
function go(el, name) {
  const to = () => { const y = el.id === 'swap' ? 0 : el.getBoundingClientRect().top + scrollY + ((el.classList.contains('cut') && parseFloat(getComputedStyle(el).paddingTop)) || 0) * .55; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); history.replaceState(null, '', '#' + el.id); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); };
  if (calm) return to(); if (going) return; going = true;
  const w = $('.wipe'), o = w.querySelector('.o'), b = w.querySelector('.b'), W = innerWidth, H = innerHeight, land = W > H, k = land ? H * .21 : -H * .1, m = { o: -1, b: 1 };
  w.querySelectorAll('strong').forEach(s => { s.textContent = name; });
  // the seam sits at offset u (in widths) from the middle; each half keeps its own side of it
  const draw = () => { if (land) { const x = W / 2 + m.o * (W / 2 + H * .3), y = W / 2 + m.b * (W / 2 + H * .3); o.style.clipPath = `polygon(-9px -9px, ${x + k}px -9px, ${x - k}px ${H + 9}px, -9px ${H + 9}px)`; b.style.clipPath = `polygon(${y + k}px -9px, ${W + 9}px -9px, ${W + 9}px ${H + 9}px, ${y - k}px ${H + 9}px)`; } else { const x = H / 2 + m.o * (H / 2 + H * .2), y = H / 2 + m.b * (H / 2 + H * .2); o.style.clipPath = `polygon(-9px -9px, ${W + 9}px -9px, ${W + 9}px ${x + k}px, -9px ${x - k}px)`; b.style.clipPath = `polygon(-9px ${y - k}px, ${W + 9}px ${y + k}px, ${W + 9}px ${H + 9}px, -9px ${H + 9}px)`; } };
  draw(); w.style.visibility = 'visible'; sound.whoosh();
  gsap.timeline({ onUpdate: draw, onComplete() { w.style.visibility = ''; going = false; } }).to(m, { o: .001, b: -.001, duration: .52, ease: 'power3.in' }).call(() => { to(); sound.pluck(1); }).to(m, { o: -1, duration: .75, ease: 'expo.inOut' }, '+=.16').to(m, { b: 1, duration: .75, ease: 'expo.inOut' }, '<');
}
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.closest('.chart') || e.defaultPrevented) return; const el = document.querySelector(a.getAttribute('href')); if (!el) return; e.preventDefault(); bar.leap(bar.candle.findIndex(c => c.el === el)); go(el, el.dataset.candle); });

const seams = stage.seams = edges({ calm }); let bar, parts = [];
const fit = () => { seams.measure(); bar?.measure(); };
await document.fonts.ready.catch(() => {});
fit(); bar = nav({ calm, go });
await loadCoinAssets('./img/'); gl ? shoot() : await flat(); dress();
const h = await hero({ calm }), ctx = { calm, seams, bar }, lim = limits(ctx); parts = [how(ctx), markets(ctx), lim, safety(ctx), uses(ctx), fees(ctx), start(ctx)]; lim.fit(); fit(); stage.resize();
const snd = $('.snd'); snd.addEventListener('click', () => snd.setAttribute('aria-pressed', sound.toggle()));

let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw && matchMedia('(pointer: coarse)').matches) return; lw = innerWidth; lim.fit(); fit(); stage.resize(); });
gsap.ticker.lagSmoothing(500, 33);
gsap.ticker.add((t, ms) => { const dt = Math.min(ms / 1000, .06); lenis?.raf(t * 1000); seams.frame(dt); bar.frame(t, dt); for (const p of parts) p.frame?.(t, dt); stage.frame(t, dt); });
h.start(); feed.start(); document.documentElement.classList.add('ready');
if (import.meta.env.DEV) window.__x = { stage, bar, lenis, feed, h, sound, parts, to: (id, f = 0) => { const e = document.getElementById(id), y = e.getBoundingClientRect().top + scrollY + f * innerHeight; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); } };
