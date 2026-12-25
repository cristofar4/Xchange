export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// a spring you can push: value, velocity, stiffness, damping
export class Spring { constructor(v = 0, k = 120, c = 14) { this.v = v; this.to = v; this.s = 0; this.k = k; this.c = c; } step(dt) { const n = Math.ceil(dt / .008), h = dt / n; for (let i = 0; i < n; i++) { this.s += (this.k * (this.to - this.v) - this.c * this.s) * h; this.v += this.s * h; } return this.v; } get rest() { return Math.abs(this.s) < .02 && Math.abs(this.to - this.v) < .02; } }
// run f(true/false) as an element comes near the screen and leaves again
export const near = (el, f, margin = '25%') => { const o = new IntersectionObserver(e => f(e.at(-1).isIntersecting), { rootMargin: `${margin} 0px` }); o.observe(el); return o; };
