// The navbar is a chart, and you are the market.
// Every section of the page is one candle. Reading makes the price climb, rushing past
// makes it fall, and the candle you are on is lit. Leave a section and its candle is
// closed for good: open, high, low, close, and how long you stayed (that is the volume).
import gsap from 'gsap';
import { sound } from './lib/sound.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;

export function nav({ calm, go }) {
  const root = document.querySelector('.nav'), cv = root.querySelector('canvas'), x = cv.getContext('2d'), links = [...root.querySelectorAll('.chart a')], tag = root.querySelector('.last'), px = tag.querySelector('b'), chart = root.querySelector('.chart'), hint = root.querySelector('.cross'), here = root.querySelector('.here');
  const secs = [...document.querySelectorAll('[data-candle]')], N = secs.length;
  const candle = secs.map((el, i) => ({ el, i, name: el.dataset.candle, o: null, h: null, l: null, c: null, vol: 0, pop: 0 }));
  let W, H, cw, k, bl = 0, tp = 0, live = 0, p = 100, lo = 88, hi = 112, wob = 0, speed = 0, lastY = scrollY, lean = 0, flame = 1, out = 0, small = false, visible = !document.hidden, hover = -1, fx = null, idle = 0;
  const smoke = [], sparks = [];

  // on a phone the canvas is 20px wider on each side and 12px taller than the chart, so the glow of the flame is never cut
  const size = () => { const r = cv.getBoundingClientRect(); small = matchMedia('(max-width: 860px)').matches; bl = small ? 20 : 0; tp = small ? 12 : 0; W = r.width - bl * 2; H = r.height - tp; k = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * k; cv.height = r.height * k; cw = W / N; };
  const X = i => cw * (i + .5);
  const top = () => small ? 34 : 30, bot = () => small ? H - 13 : H - 34;
  const Y = v => lerp(bot(), top(), clamp((v - lo) / (hi - lo), -.2, 1.2));

  // which section is under a point of the bar, given that sections meet on a slope
  const tilt = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tilt')) || 0;
  let tl = 0, rects = [];
  const under = (cx, cy) => { let r = 0; for (let i = 0; i < N; i++) if (cy >= rects[i] + tl * (1 - cx / innerWidth)) r = i; return r; };
  const inkAt = (cx, cy) => { const s = secs[under(cx, cy)]; return s.inkAt ? s.inkAt(cx, cy) : s.dataset.ink || 'light'; };

  function enter(i) {
    const c = candle[i]; if (c.o === null) { c.o = c.h = c.l = c.c = p; c.pop = 1; gsap.fromTo(c, { pop: 0 }, { pop: 1, duration: .7, ease: 'back.out(2)' }); } else p = c.c;
    links.forEach((a, j) => a.toggleAttribute('aria-current', j === i)); live = i; here.textContent = c.name; root.style.setProperty('--live', i); root.dispatchEvent(new CustomEvent('section', { detail: i }));
  }

  function frame(t, dt) {
    dt = Math.min(dt, .05); const y = scrollY, mv = y > 24; if (mv !== root.mv) root.classList.toggle('moved', root.mv = mv); const dy = y - lastY; lastY = y; const v = Math.abs(dy) / innerHeight / Math.max(dt, .008); speed = lerp(speed, v, .18); lean = lerp(lean, clamp(dy * .05, -1.4, 1.4), .14); idle = v > .01 ? 0 : idle + dt;
    rects = secs.map(s => s.getBoundingClientRect().top); tl = tiltPx;
    // current section = the one under the middle of the screen
    let i = 0; for (let j = 0; j < N; j++) if (rects[j] < innerHeight * .5) i = j; if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) i = N - 1; if (i !== live || candle[live].o === null) enter(i);
    // the market
    const c = candle[live], calmRead = speed < 1.5;
    if (visible) {
      if (calmRead) p += (idle < 25 ? 1.35 : .1) / (1 + c.vol / 9) * dt; else p -= Math.min(16, (speed - 1.5) * 5.5) * dt;
      wob = lerp(wob, (Math.random() - .5) * clamp(.25 + speed * 2.4, 0, 3.2), .3); c.vol += dt;
    }
    const q = p + wob; c.c = q; c.h = Math.max(c.h, q); c.l = Math.min(c.l, q);
    let mn = 1e9, mx = -1e9; for (const d of candle) if (d.o !== null) { mn = Math.min(mn, d.l); mx = Math.max(mx, d.h); } const need = Math.max(7, (mx - mn) * 1.18), mid = (mn + mx) / 2; lo = lerp(lo, mid - need / 2, .07); hi = lerp(hi, mid + need / 2, .07);
    // the flame: leans with your scroll, dies if you race, comes back when you slow down
    if (speed > 5.2 && flame > .5 && !calm) { out = 1.0; for (let s = 0; s < 5; s++) smoke.push({ x: X(live) + (Math.random() - .5) * 4, y: Y(c.h) - 8, r: 2 + Math.random() * 2, a: .5, vx: lean * 14 }); }
    out = Math.max(0, out - dt); flame = lerp(flame, out > 0 ? 0 : 1, out > 0 ? .4 : .09);
    draw(t, dt, q);
    // ink: each label takes the colour that reads on whatever is really behind it
    const base = small ? innerHeight - H / 2 : 60; let ox = chartLeft; links.forEach((a, j) => { const k = small ? 'light' : inkAt(ox + X(j), base); if (a.ink !== k) { a.ink = k; a.dataset.on = k; } });
    const l0 = inkAt(60, 40), l1 = inkAt(innerWidth - 80, small ? 40 : 60); if (root.l0 !== l0) root.dataset.logo = root.l0 = l0; if (root.l1 !== l1) root.dataset.tag = root.l1 = l1;
    if (!small) tag.style.transform = `translate3d(0,${(Y(q) - tagH / 2).toFixed(2)}px,0)`; const lk = links[N - 1].ink; if (tag.ink !== lk) { tag.ink = lk; tag.dataset.on = lk; } const s = q.toFixed(2); if (px.textContent !== s && Math.floor(t * 8) !== root.b) { root.b = Math.floor(t * 8); px.textContent = s; }
  }

  const INK = { light: '#ffffff', dark: '#0b0b10' };
  function draw(t, dt, q) {
    x.setTransform(k, 0, 0, k, bl * k, tp * k); x.clearRect(-bl, -tp, W + bl * 2, H + tp); const yq = Y(q), ink = j => INK[links[j].ink || 'light'];
    // price line: solid behind you, dotted ahead
    for (let j = 0; j < N; j++) { x.strokeStyle = x.fillStyle = ink(j); x.globalAlpha = .55; x.lineWidth = 1; x.setLineDash([1.5, 4.5]); x.beginPath(); x.moveTo(cw * j, yq); x.lineTo(cw * (j + 1), yq); x.stroke(); } x.setLineDash([]); x.globalAlpha = 1;
    const bw = small ? 11 : 13, vmax = Math.max(14, ...candle.map(c => c.vol));
    for (let j = 0; j < N; j++) {
      const c = candle[j], cx = X(j), I = ink(j); x.strokeStyle = x.fillStyle = I;
      if (c.o === null) { x.globalAlpha = hover === j ? .95 : .42; x.setLineDash([2, 2.5]); x.lineWidth = 1.2; const h = hover === j ? 22 : 13; x.strokeRect(cx - bw / 2, yq - h / 2, bw, h); x.setLineDash([]); x.globalAlpha = 1; continue; }
      const up = c.c >= c.o, a = Y(Math.max(c.o, c.c)), b = Math.max(a + 2.5, Y(Math.min(c.o, c.c))), g = c.pop; const m = (a + b) / 2;
      x.globalAlpha = .18; x.fillRect(cx - bw / 2 - 3, H, bw + 6, -clamp(c.vol / vmax) * (small ? 9 : 15)); x.globalAlpha = 1;     // volume = time
      x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx, m + (Y(c.h) - (j === live ? 4 : 0) - m) * g); x.lineTo(cx, m + (Y(c.l) - m) * g); x.stroke();
      const T = m + (a - m) * g, B = m + (b - m) * g; if (up) x.fillRect(cx - bw / 2, T, bw, B - T); else { x.clearRect(cx - bw / 2, T, bw, B - T); x.strokeRect(cx - bw / 2 + .75, T + .75, bw - 1.5, Math.max(1, B - T - 1.5)); }
      if (hover === j && j !== live) { x.globalAlpha = .9; x.strokeRect(cx - bw / 2 - 4, T - 4, bw + 8, B - T + 8); x.globalAlpha = 1; }
    }
    // smoke, sparks, flame
    for (let s = smoke.length; s--;) { const m = smoke[s]; m.y -= 26 * dt; m.x += (m.vx + Math.sin(t * 5 + s) * 8) * dt; m.r += 7 * dt; m.a -= .55 * dt; if (m.a <= 0) { smoke.splice(s, 1); continue; } x.globalAlpha = m.a * .5; x.fillStyle = ink(live); x.beginPath(); x.arc(m.x, m.y, m.r, 0, 7); x.fill(); } x.globalAlpha = 1;
    const c = candle[live], tx = X(live), ty = Y(c.h) - 5; if (fx) fire(fx.x, fx.y, t, 1.15, fx.lean, 1); else if (flame > .03) fire(tx, ty, t, flame, lean, small ? .85 : 1);
    for (let s = sparks.length; s--;) { const m = sparks[s]; m.life -= dt; if (m.life <= 0) { sparks.splice(s, 1); continue; } m.vy += 60 * dt; m.x += m.vx * dt; m.y += m.vy * dt; x.globalAlpha = clamp(m.life * 2.5); x.fillStyle = m.c; x.fillRect(m.x - 1, m.y - 1, 2, 2); } x.globalAlpha = 1;
  }

  // a small honest flame: blue where it is hottest, white in the middle, orange where it cools
  function fire(x0, y0, t, f, ln, s) {
    const n = calm ? 0 : Math.sin(t * 13) * .5 + Math.sin(t * 23.7 + 1) * .3 + Math.sin(t * 41) * .2, h = 25 * s * f * (1 + n * .07) * (1 - Math.min(.35, Math.abs(ln) * .2)), w = 6.2 * s * Math.sqrt(f), bend = -ln * 11 * s + n * 1.3;
    const leaf = (W, H, B, up) => { x.beginPath(); x.moveTo(x0, y0 + 1.5 - up); x.bezierCurveTo(x0 - W * 1.25, y0 - H * .12 - up, x0 - W * .95 + B * .35, y0 - H * .55 - up, x0 + B, y0 - H - up); x.bezierCurveTo(x0 + W * .95 + B * .35, y0 - H * .55 - up, x0 + W * 1.25, y0 - H * .12 - up, x0, y0 + 1.5 - up); x.closePath(); };
    let g = x.createRadialGradient(x0 + bend * .3, y0 - h * .4, 0, x0 + bend * .3, y0 - h * .4, 26 * s); g.addColorStop(0, `rgba(255,170,70,${.5 * f})`); g.addColorStop(1, 'rgba(255,120,30,0)'); x.fillStyle = g; x.fillRect(x0 - 34, y0 - h - 26, 68, h + 50);
    g = x.createLinearGradient(x0, y0, x0 + bend, y0 - h); g.addColorStop(0, '#2f6bff'); g.addColorStop(.16, '#7fa4ff'); g.addColorStop(.34, '#ffd479'); g.addColorStop(.66, '#ff8a24'); g.addColorStop(1, 'rgba(255,75,18,.0)'); leaf(w, h, bend, 0); x.fillStyle = g; x.fill();
    g = x.createLinearGradient(x0, y0, x0 + bend * .7, y0 - h * .7); g.addColorStop(0, 'rgba(120,160,255,.2)'); g.addColorStop(.25, '#fffdf2'); g.addColorStop(.8, '#ffe9a8'); g.addColorStop(1, 'rgba(255,220,130,0)'); leaf(w * .52, h * .66, bend * .62, 1.5); x.fillStyle = g; x.fill();
  }

  // ------- going somewhere: the flame jumps from candle to candle
  function leap(j) {
    if (calm || j === live) return; const a = { x: X(live), y: Y(candle[live].h) - 5 }, b = { x: X(j), y: candle[j].o === null ? Y(p) - 12 : Y(candle[j].h) - 5 }, m = { u: 0 }; fx = { x: a.x, y: a.y, lean: 0 };
    gsap.to(m, { u: 1, duration: .55, ease: 'power2.inOut', onUpdate() { const u = m.u, dx = b.x - a.x; fx.x = lerp(a.x, b.x, u); fx.y = lerp(a.y, b.y, u) - Math.sin(u * Math.PI) * 14; fx.lean = Math.sign(dx) * Math.sin(u * Math.PI) * 1.5; if (Math.random() < .6) sparks.push({ x: fx.x, y: fx.y - 6, vx: (Math.random() - .5) * 40 - dx * .1, vy: -20 - Math.random() * 30, life: .5, c: Math.random() < .5 ? '#ff8a24' : '#ffd479' }); }, onComplete() { setTimeout(() => { fx = null; }, 380); } });
  }
  links.forEach((a, j) => { a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); if (drag.moved) return; leap(j); go(secs[j], candle[j].name, j > live ? 1 : -1); }); a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = j; sound.tick(); } }); a.addEventListener('pointerleave', () => { hover = -1; }); a.addEventListener('focus', () => { hover = j; }); a.addEventListener('blur', () => { hover = -1; }); });

  // ------- on a phone: press the chart, slide your thumb, let go where you want to be
  const drag = { on: false, moved: false, x0: 0, j: -1 };
  const aim = e => { const j = clamp(Math.floor((e.clientX - chartLeft) / cw), 0, N - 1); if (j !== drag.j) { drag.j = hover = j; hint.textContent = here.textContent = candle[j].name; navigator.vibrate?.(6); sound.tick(); } hint.style.setProperty('--x', clamp(X(j) + cv.offsetLeft + bl, 60, chart.offsetWidth - 60) + 'px'); };
  chart.addEventListener('pointerdown', e => { if (!small) return; drag.on = true; drag.moved = false; drag.x0 = e.clientX; drag.j = -1; aim(e); root.classList.add('aim'); });
  addEventListener('pointermove', e => { if (!drag.on) return; if (Math.abs(e.clientX - drag.x0) > 10) drag.moved = true; aim(e); });
  const end = () => { if (!drag.on) return; drag.on = false; root.classList.remove('aim'); hover = -1; here.textContent = candle[live].name; if (drag.moved) { const j = drag.j; leap(j); go(secs[j], candle[j].name, j > live ? 1 : -1); setTimeout(() => { drag.moved = false; }, 60); } };
  addEventListener('pointerup', end); addEventListener('pointercancel', () => { drag.on = false; root.classList.remove('aim'); hover = -1; });
  chart.addEventListener('contextmenu', e => { if (small) e.preventDefault(); });

  let tiltPx = 0, chartLeft = 0, tagH = 40; const measure = () => { size(); chartLeft = cv.getBoundingClientRect().left + bl; tagH = tag.offsetHeight; const d = document.createElement('div'); d.style.cssText = 'position:absolute;visibility:hidden;height:var(--tilt)'; document.body.append(d); tiltPx = d.offsetHeight; d.remove(); };
  measure(); addEventListener('resize', measure); document.addEventListener('visibilitychange', () => { visible = !document.hidden; });
  return { frame, candle, measure, get price() { return p; }, get live() { return live; }, leap, root };
}
