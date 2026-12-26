import gsap from 'gsap';
import Lenis from 'lenis';
import { stage } from './gl/stage.js';
import { feed } from './lib/feed.js';
import { $, clamp, damp, calm, touch, near } from './lib/util.js';
import * as THREE from 'three';
import { headings, play } from './lib/type.js';
import { crack } from './lib/crack.js';
import { journey } from './sections/journey.js';
import { top } from './sections/top.js';
import { how } from './sections/how.js';
import { markets } from './sections/markets.js';
import { limit } from './sections/limit.js';
import { cast } from './sections/cast.js';
import { safe, pass } from './sections/safe.js';
import { why } from './sections/why.js';
import { uses } from './sections/uses.js';
import { join, foot } from './sections/join.js';
import { nav } from './nav.js';

const root = document.documentElement; root.classList.toggle('calm', calm); if (!location.hash) { history.scrollRestoration = 'manual'; scrollTo(0, 0); }
const lenis = calm || touch ? null : new Lenis({ lerp: .1, wheelMultiplier: 1, anchors: false }), loops = [];
// what the sections share: a clock that only runs for what is on screen, the pointer, and how fast the page is moving
const ctx = { gsap, lenis, calm, vel: 0, turned: 0, mx: 0, my: 0, loop(el, f) { const o = { f, on: false }; loops.push(o); near(el, v => { o.on = v; }, '15%'); return o; } };
ctx.go = to => { const e = $(to); if (!e) return; const y = to === '#swap' ? $('.journey').offsetTop + innerHeight * 4.6 : to === '#top' ? 0 : e.getBoundingClientRect().top + scrollY + 1; lenis ? lenis.scrollTo(y, { duration: clamp(Math.abs(y - scrollY) / 2600, .9, 2.2), easing: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2 }) : scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); };
addEventListener('pointermove', e => { ctx.mx = e.clientX / innerWidth * 2 - 1; ctx.my = e.clientY / innerHeight * 2 - 1; }, { passive: true });

stage.init($('#gl'), $('.glbox'));
// the way in. The crack is as long as the loading is far; nobody waits more than a few seconds for it
const gate = $('.gate'), h1 = $('.hero h1'); let far = 0, goal = .12; const creep = () => { far += (goal - far) * .12; gate.style.setProperty('--p', far.toFixed(4)); if (!ctx.opened) requestAnimationFrame(creep); }; if (!calm) { h1.classList.add('wait', 'pour'); creep(); } THREE.DefaultLoadingManager.onProgress = (u, a, b) => { goal = Math.max(goal, .3 + .6 * a / Math.max(b, 24)); };
const enter = () => { if (ctx.opened) return; ctx.opened = true; gate.style.animation = 'none'; if (calm) { gate.remove(); return; }
  const a = $('.half.a', gate), b = $('.half.b', gate), ga = $('g.a', gate), gb = $('g.b', gate), glow = $('.lava', gate), svg = $('svg', gate); const o = { p: far, y: 0, x: 0 }, put = () => { gate.style.setProperty('--p', o.p); a.style.transform = `translate(${o.x}%,${-o.y}%)`; b.style.transform = `translate(${-o.x}%,${o.y}%)`; ga.setAttribute('transform', `translate(${o.x} ${-o.y})`); gb.setAttribute('transform', `translate(${-o.x} ${o.y})`); };
  gsap.timeline({ onUpdate: put, onComplete: () => gate.remove() }).to(o, { p: 1.02, duration: .42, ease: 'power2.in' }).set(glow, { visibility: 'visible' }).set(svg, { clipPath: 'none' }).to(o, { y: 1.3, x: .35, duration: .16, ease: 'power4.out' }).to(o, { y: 2.1, x: -.2, duration: .30, ease: 'sine.inOut' }).to(o, { y: 66, x: .8, duration: 1.05, ease: 'expo.inOut' }).to(glow, { '--core': 0, duration: .5, ease: 'power2.out' }, '-=.9').to(glow, { opacity: 0, duration: .6, ease: 'power2.inOut' }, '-=.34').to(svg, { opacity: 0, duration: .5 }, '-=.5').call(() => play(h1), null, .98); };
setTimeout(enter, 5200);
await Promise.all(['500 40px Kanit', '400 40px Kanit', '300 40px Kanit', 'italic 500 40px "Playfair Display"'].map(f => document.fonts.load(f))).catch(() => {});
const { tags } = top(ctx); ctx.tags = tags;
how(ctx); markets(ctx); cast(ctx); safe(ctx); pass(); why(ctx); uses(ctx); join(ctx); foot(ctx);
[['.moves', 11], ['.all', 29], ['.bento', 47]].forEach(([s, n]) => crack(ctx, $(s), n)); headings('main h2, .moves h3, .all h3');
const j = ctx.j = await journey(ctx), bar = nav(ctx), lim = limit(ctx);

document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.hash.length < 2 || !$(a.hash)) return; e.preventDefault(); ctx.go(a.hash); history.replaceState(null, '', a.hash); });
let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw && touch) return; lw = innerWidth; stage.resize(); });
let last = scrollY; gsap.ticker.lagSmoothing(500, 33);
gsap.ticker.add((t, ms) => { const dt = Math.min(ms / 1000, .06); lenis?.raf(t * 1000); const y = scrollY, d = y - last; last = y; ctx.turned += d; ctx.vel = damp(ctx.vel, dt > 0 ? d / dt : 0, 9, dt); stage.frame(t, dt); bar.step(t, dt); for (const o of loops) if (o.on) o.f(t, dt); });
root.classList.add('ready'); goal = 1; enter(); feed.start(); if (location.hash && $(location.hash)) requestAnimationFrame(() => ctx.go(location.hash));
if (import.meta.env.DEV) window.__x = { stage, j, lim, lenis, feed, ctx, go: s => { const y = s * innerHeight; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); }, at: (s, k = 0) => { const y = $(s).getBoundingClientRect().top + scrollY + k * innerHeight; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); return y; } };
