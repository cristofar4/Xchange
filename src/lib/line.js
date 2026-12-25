// "The line": an elastic string that things cross. It can be pushed, it snaps back and rings.
export class Line {
  constructor() { this.push = 0; this.at = 0; this.w = 180; this.a = 0; this.t = 9; this.f = 5.2; }
  set(ax, ay, bx, by) { // two points in viewport pixels, y down; a = lower-left end, b = upper-right end
    this.ax = ax; this.ay = ay; this.bx = bx; this.by = by; const dx = bx - ax, dy = by - ay; this.len = Math.hypot(dx, dy); this.dx = dx / this.len; this.dy = dy / this.len;
    this.nx = -this.dy; this.ny = this.dx; // points at the "get" side (right / below)
    return this;
  }
  side(x, y) { return (x - this.ax) * this.nx + (y - this.ay) * this.ny; }
  along(x, y) { return (x - this.ax) * this.dx + (y - this.ay) * this.dy; }
  pluck(amount, at) { this.a = amount; this.t = 0; this.at = at ?? this.at; }
  tick(dt) { this.t += dt; this.bend = this.push + this.a * Math.exp(-this.t * 3.4) * Math.cos(this.t * Math.PI * 2 * this.f); this.energy = Math.abs(this.a) * Math.exp(-this.t * 3.4) + Math.abs(this.push); return this.bend; }
  off(u) { const k = (u - this.at) / this.w; return this.bend * Math.exp(-k * k); }
  // SVG path of the string itself, running past both ends
  d(ext = 60, n = 36) {
    let s = ''; for (let i = 0; i <= n; i++) { const u = -ext + (this.len + ext * 2) * i / n, o = this.off(u); s += (i ? 'L' : 'M') + (this.ax + this.dx * u + this.nx * o).toFixed(1) + ' ' + (this.ay + this.dy * u + this.ny * o).toFixed(1); } return s;
  }
  // feed the same bend to a coin so it changes exactly at the string (gl pixels, y up)
  toCoin(u, stage, top = 0) {
    const k = stage.dpr, H = stage.h; const nx = this.nx, ny = -this.ny, ox = this.ax * k, oy = (H - this.ay) * k;
    u.uSeam.value.set(nx, ny, nx * ox + ny * oy); u.uSeamO.value.set(ox, oy); u.uBend.value = this.bend * k; u.uBendAt.value = this.at * k; u.uBendW.value = this.w * k;
  }
}
