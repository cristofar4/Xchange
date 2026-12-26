export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
export const mod = (a, n) => ((a % n) + n) % n;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(pointer: coarse)').matches;
// a spring you can push
export class Spring { constructor(v = 0, k = 120, c = 14) { this.v = v; this.to = v; this.s = 0; this.k = k; this.c = c; } step(dt) { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) { this.s += (this.k * (this.to - this.v) - this.c * this.s) * h; this.v += this.s * h; } return this.v; } }
export const near = (el, f, margin = '25%') => { const o = new IntersectionObserver(e => f(e.at(-1).isIntersecting), { rootMargin: `${margin} 0px` }); o.observe(el); return o; };
export const svg = (d, v = 24, x = '') => `<svg viewBox="0 0 ${v} ${v}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
