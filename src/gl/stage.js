// One canvas behind the page. Scenes take turns on it: a section that needs 3D is a window
// onto this canvas, every other section simply slides over the top of it.
import * as THREE from 'three';

export const stage = {
  ok: false, w: 0, h: 0, dpr: 1, scenes: [], renderer: null, quality: 1,
  init(canvas, box) {
    this.box = box; const coarse = matchMedia('(pointer: coarse)').matches; this.cap = coarse ? 1.6 : 2;
    try { if (import.meta.env.DEV && location.search.includes('nogl')) throw 0; this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); } catch { document.documentElement.classList.add('no-gl'); this.resize(); return false; }
    this.renderer.setClearColor(0x07040f, 1); this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // every shader here writes final screen values
    canvas.addEventListener('webglcontextrestored', () => this.resize()); this.ok = true; this.resize(); return true;
  },
  resize() {
    const w = document.documentElement.clientWidth, h = this.box.clientHeight; this.w = w; this.h = h; this.dpr = Math.min(devicePixelRatio || 1, this.cap) * this.quality;
    if (this.ok) { this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false); }
    for (const s of this.scenes) s.resize?.(w, h);
  },
  add(s) { this.scenes.push(s); if (this.w) s.resize?.(this.w, this.h); return s; },
  frame(t, dt) {
    let on = null;
    for (const s of this.scenes) { const r = s.el.getBoundingClientRect(), v = r.bottom > (s.over ? this.h : 0) + 1 && r.top < this.h - 1; /* over: the next sheet has slid all the way across it */ if (v !== s.on) { s.on = v; s.toggle?.(v); } if (!v) continue; s.update(t, dt, r); if (!on || r.top < this.h * .5) on = s; }
    if (this.ok && on) { this.renderer.render(on.scene, on.camera); this.govern(dt); }
  },
  // a phone that cannot keep up gets fewer pixels, never fewer frames
  govern(dt) {
    if (document.hidden || dt > .4) return; this.avg = (this.avg ?? .016) * .96 + dt * .04; this.held = (this.held || 0) + dt;
    if (this.held > 2.5 && this.avg > .03 && this.quality > .5) { this.quality *= .8; this.held = 0; this.avg = .016; this.resize(); }
  },
};
