// One transparent canvas for the whole page. One unit = one CSS pixel, so 3D things
// can be placed exactly where the layout wants them.
import * as THREE from 'three';
import { makeEnv } from './coin.js';

export const stage = {
  ok: false, w: 0, h: 0, dpr: 1, parts: [], renderer: null, scene: null, camera: null, env: null, frames: 0,

  // Without WebGL the page still runs: every part keeps its layout and its words moving, nothing is
  // drawn, and the stylesheet puts pictures where the 3D would have been (.no-gl).
  init(canvas) {
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(26, 1, 50, 20000);
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, stencil: true, powerPreference: 'high-performance' });
    } catch { document.documentElement.classList.add('no-gl'); this.resize(); return false; }
    const r = this.renderer; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.06; r.setClearColor(0, 0); r.sortObjects = true;
    this.env = this.scene.environment = makeEnv(r);
    // a phone may take the graphics away while you are in another app; three.js brings back everything but the light
    canvas.addEventListener('webglcontextrestored', () => { this.env = this.scene.environment = makeEnv(r); this.resize(); });
    this.ok = true; this.resize(); return true;
  },
  resize() {
    if (!this.camera) return;
    const w = document.documentElement.clientWidth, h = this.box ? this.box.clientHeight : innerHeight;
    this.w = w; this.h = h; this.dpr = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.75 : 2);
    if (this.quality) this.dpr *= this.quality;
    this.renderer?.setPixelRatio(this.dpr); this.renderer?.setSize(w, h, false);
    const c = this.camera; c.aspect = w / h; c.position.z = h / 2 / Math.tan(c.fov * Math.PI / 360); c.near = c.position.z / 20; c.far = c.position.z * 5; c.updateProjectionMatrix();
    for (const p of this.parts) p.resize?.(w, h);
  },
  // part: { el, group, update(t, dt, rect), resize(w,h) }
  add(part) {
    part.group = part.group || new THREE.Group(); part.group.visible = false; this.scene.add(part.group); this.parts.push(part); part.ref = this.parts.length; if (this.ok) this.cut(part); if (this.w) part.resize?.(this.w, this.h); return part;
  },
  // Each part may only draw inside its own section. The shape between a section's elastic edge and
  // the next one goes into the stencil buffer, and everything the part owns is tested against it.
  cut(part) {
    const n = 33, g = new THREE.BufferGeometry(), i = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3)); for (let k = 0; k < n - 1; k++) { const a = k * 2; i.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } g.setIndex(i);
    const m = part.mask = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: part.ref, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp })); m.frustumCulled = false; m.renderOrder = -1000; m.visible = false; this.scene.add(m);
    const all = this.seams?.all || [], sec = part.el.closest('section,footer'), at = all.findIndex(e => e.el === sec); part.top = all[at]; part.end = at < 0 ? all[0] : all[at + 1]; part.sec = sec;
  },
  own(part) { part.count = part.group.children.length; part.group.traverse(o => { if (!o.material || o.material.stencilRef === part.ref) return; const m = o.material; m.stencilWrite = true; m.stencilRef = part.ref; m.stencilFunc = THREE.EqualStencilFunc; m.stencilWriteMask = 0; }); },
  shape(part) {
    const a = part.mask.geometry.attributes.position, n = a.count / 2, W = this.w + 4, r = part.sec.getBoundingClientRect(); const row = (e, k, y0) => { for (let i = 0; i < n; i++) { const x = -2 + W * i / (n - 1); let y = y0; if (e) { const l = e.line, u = (x - l.ax) / l.dx, o = l.bend ? l.off(u) : 0; y = e.el.getBoundingClientRect().top + l.ay + l.dy * u + o / l.dx * -1 * -1; } a.setXYZ(i * 2 + k, this.x(x), this.y(y), 0); } };
    row(part.top, 0, r.top); row(part.end, 1, r.bottom); a.needsUpdate = true;
  },
  x(px) { return px - this.w / 2; }, y(px) { return this.h / 2 - px; },
  frame(t, dt) {
    let any = false;
    for (const p of this.parts) { p.rect = p.el.getBoundingClientRect(); p.on = p.rect.bottom > -(p.pad || 0) && p.rect.top < this.h + (p.pad || 0); }
    for (const p of this.parts) { if (p.on !== p.was) { p.was = p.on; p.group.visible = p.on; if (p.mask) p.mask.visible = p.on; p.toggle?.(p.on); } if (!p.on) continue; p.update(t, dt, p.rect); if (!this.ok) continue; if (p.count !== p.group.children.length) this.own(p); this.shape(p); any = true; }
    if (!this.ok) return;
    if (any || this.dirty) { this.renderer.render(this.scene, this.camera); this.frames++; } this.dirty = any;
    this.govern(dt);
  },
  // If a phone cannot keep up, draw fewer pixels rather than fewer frames.
  govern(dt) {
    if (document.hidden || dt > .4) return; this.avg = (this.avg ?? .016) * .96 + dt * .04; this.held = (this.held || 0) + dt;
    if (this.held > 3 && this.avg > .034 && (this.quality ?? 1) > .55) { this.quality = (this.quality ?? 1) * .8; this.held = 0; this.avg = .016; this.resize(); }
  },
};
