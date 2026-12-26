import gsap from 'gsap';
import Lenis from 'lenis';
import { stage } from './gl/stage.js';
import { feed } from './lib/feed.js';
import { $, clamp, calm, touch } from './lib/util.js';
import { journey } from './sections/journey.js';
import { top } from './sections/top.js';
import { nav } from './nav.js';

document.documentElement.classList.toggle('calm', calm); if (!location.hash) { history.scrollRestoration = 'manual'; scrollTo(0, 0); }
const lenis = calm || touch ? null : new Lenis({ lerp: .1, wheelMultiplier: 1, anchors: false }); const ctx = { gsap, lenis };
ctx.go = to => { const e = $(to); if (!e) return; const y = to === '#swap' ? $('.journey').offsetTop + innerHeight * 4.6 : to === '#top' ? 0 : e.getBoundingClientRect().top + scrollY + 1; lenis ? lenis.scrollTo(y, { duration: clamp(Math.abs(y - scrollY) / 2600, .9, 2.2), easing: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2 }) : scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); };
stage.init($('#gl'), $('.glbox'));
await Promise.all(['500 40px Kanit', '400 40px Kanit', '300 40px Kanit', 'italic 500 40px "Playfair Display"'].map(f => document.fonts.load(f))).catch(() => {});
const { tags } = top(ctx); ctx.tags = tags; const j = ctx.j = await journey(ctx), bar = nav(ctx);
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.hash.length < 2 || !$(a.hash)) return; e.preventDefault(); ctx.go(a.hash); history.replaceState(null, '', a.hash); });
let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw && touch) return; lw = innerWidth; stage.resize(); });
gsap.ticker.lagSmoothing(500, 33); gsap.ticker.add((t, ms) => { const dt = Math.min(ms / 1000, .06); lenis?.raf(t * 1000); stage.frame(t, dt); bar.step(t, dt); });
document.documentElement.classList.add('ready'); feed.start();
if (import.meta.env.DEV) window.__x = { stage, j, lenis, feed, go: s => { const y = s * innerHeight; lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); } };
