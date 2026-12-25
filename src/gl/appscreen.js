// What is on the phone: the Xchange app, drawn by hand on a canvas. Logical size 380 x 820.
import { sprite } from './sprites.js';
import { COINS } from './coin.js';
import { feed, amount, money } from '../lib/feed.js';
import cfg from '../../site.config.js';

export const APP = { w: 380, h: 820 };
const O = '#ff5a1c', B = '#2f62ff', lerp = (a, b, t) => a + (b - a) * t;

export function makeApp(scale = 2, over = null) {
  const cv = document.createElement('canvas'); cv.width = APP.w * scale; cv.height = APP.h * scale; const x = cv.getContext('2d');
  const S = { a: 'btc', b: 'eth', n: .05, k: .66, done: 0, flip: 1, ea: 0, eb: 0, roll: 1, clock: '', dirty: true };
  const T = (w, px, st = 'normal') => { x.font = `${w} ${px}px "Instrument Sans", system-ui, sans-serif`; if ('fontStretch' in x) x.fontStretch = 'normal'; if ('letterSpacing' in x) x.letterSpacing = '0px'; };
  const D = (w, px, st = 'normal') => { x.font = `${w} ${px}px "Science Gothic", sans-serif`; if ('fontStretch' in x) x.fontStretch = st; if ('letterSpacing' in x) x.letterSpacing = '-0.3px'; };
  const box = (X, Y, W, H, r) => { x.beginPath(); x.roundRect(X, Y, W, H, r); };
  const say = (s, X, Y, c, al = 'left') => { x.fillStyle = c; x.textAlign = al; x.fillText(s, X, Y); };
  const fit = (s, max, w, px, st) => { D(w, px, st); while (px > 15 && x.measureText(s).width > max) D(w, --px, st); };

  function reels(s, X, Y, px, roll) {
    const A = x.globalAlpha; if (A < .01) return; const n = s.length, h = px * 1.12, full = x.measureText(s).width, wd = c => x.measureText(c).width, D10 = Array.from({ length: 10 }, (_, i) => wd(String(i))), dig = k => ((k % 10) + 10) % 10; x.textAlign = 'left'; x.save(); x.beginPath(); x.rect(X - full - 60, Y - px * .92, full + 90, px * 1.16); x.clip(); x.fillStyle = '#fff'; let at = X;
    for (let i = n - 1; i >= 0; i--) { const c = s[i], d = '0123456789'.indexOf(c); if (d < 0) { at -= wd(c); x.fillText(c, at, Y); continue; }
      const q = Math.min(1, Math.max(0, (roll - i * .07) / (1 - .07 * (n - 1)))), N = d + 10 * (1 + Math.ceil(i * .7)), pos = u => d - Math.pow(1 - Math.min(1, u), 4) * N, v = pos(q); const cw = lerp(D10[d], D10[0], (1 - q) ** 2), mid = k => at + (cw - D10[dig(k)]) / 2; at -= cw;
      const dv = q > 0 && q < 1 ? pos(q + (S.dr || 0) / (1 - .07 * (n - 1))) - v : 0, m = Math.max(1, Math.min(9, Math.ceil(dv * 26))); x.globalCompositeOperation = m > 1 ? 'lighter' : 'source-over'; x.globalAlpha = A / m;   // fast digits smear, as they would on film
      for (let j = 0; j < m; j++) { const w = v + dv * j / m, B = Math.floor(w), F = w - B; x.fillText(dig(B), mid(B), Y - F * h); if (F > .001) x.fillText(dig(B + 1), mid(B + 1), Y + (1 - F) * h); } x.globalAlpha = A; x.globalCompositeOperation = 'source-over'; }
    x.restore();
  }
  function card(y, h, id, label, n, col, glow, slide, empty = 0, roll = 1) {
    const X = 14, W = APP.w - 28; x.save(); let g = x.createLinearGradient(X, y, X + W, y + h); g.addColorStop(0, glow[0]); g.addColorStop(1, glow[1]); box(X, y, W, h, 30); x.fillStyle = g; x.fill(); g = x.createLinearGradient(X, y, X + W * .7, y + h); g.addColorStop(0, col + 'cc'); g.addColorStop(.5, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(255,255,255,.05)'); x.strokeStyle = g; x.lineWidth = 1.2; x.stroke(); x.clip();
    T(550, 14.5); say(label, X + 20, y + 31, 'rgba(255,255,255,.72)'); if (empty > .5) { x.globalAlpha = empty * 2 - 1; x.setLineDash([4, 6]); x.lineWidth = 1.6; x.strokeStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(X + 51, y + 84, 29, 0, 7); x.stroke(); x.setLineDash([]); D(700, 21); say('Choose a coin', X + 97, y + 91, 'rgba(255,255,255,.8)'); }
    x.globalAlpha = (1 - Math.abs(slide)) * Math.max(0, 1 - empty * 2); x.translate(slide * 60, 0);
    const im = sprite(id); if (im) x.drawImage(im, X + 11, y + 44, 80, 80); D(750, 22, 'normal'); say(id.toUpperCase(), X + 97, y + 84, '#fff'); T(500, 13.5); say(COINS[id].name, X + 97, y + 104, 'rgba(255,255,255,.62)');
    const s = amount(n); fit(s, 158, 750, 38, 'semi-condensed'); if (roll < 1 || (S.dr && id === S.b)) reels(s, X + W - 20, y + 86, 38, roll); else say(s, X + W - 20, y + 86, '#fff', 'right'); T(500, 13.5); x.globalAlpha *= Math.min(1, Math.max(0, (roll - .7) / .25)); say(money(n * feed.price(id)), X + W - 20, y + 107, 'rgba(255,255,255,.62)', 'right'); x.restore();
  }

  function draw() {
    if (!S.dirty) return false; S.dirty = false; x.setTransform(scale, 0, 0, scale, 0, 0); const W = APP.w, H = APP.h, rate = feed.rate(S.a, S.b), net = rate * (1 - cfg.feePercent / 100);
    x.fillStyle = '#07080f'; x.fillRect(0, 0, W, H); let g = x.createRadialGradient(20, 110, 0, 20, 110, 360); g.addColorStop(0, 'rgba(255,82,22,.50)'); g.addColorStop(1, 'rgba(255,82,22,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); g = x.createRadialGradient(W, 470, 0, W, 470, 420); g.addColorStop(0, 'rgba(30,80,255,.58)'); g.addColorStop(1, 'rgba(30,80,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    // status
    const d = new Date(), hh = ((d.getHours() + 11) % 12) + 1; T(650, 16); say(S.clock || `${hh}:${String(d.getMinutes()).padStart(2, '0')}`, 40, 36, '#fff'); x.fillStyle = '#fff'; [5, 7.5, 10, 12.5].forEach((h, i) => { box(290 + i * 5, 35.5 - h, 3.2, h, 1); x.fill(); }); box(320, 24, 24, 12, 3.6); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.1; x.stroke(); box(322, 26, 16, 8, 2); x.fill();
    D(800, 27, 'semi-expanded'); say('Swap', 22, 92, '#fff'); x.lineWidth = 3.4; x.lineCap = 'butt'; [[O, 1], [B, -1]].forEach(([c, s]) => { x.strokeStyle = c; x.beginPath(); x.moveTo(334, 83.5 + 9 * s); x.lineTo(354, 83.5 - 9 * s); x.stroke(); });
    const sl = S.flip < 1 ? (S.flip < .5 ? -S.flip * 2 : 2 - S.flip * 2) : 0;
    card(112, 142, S.a, 'You give', S.n, '#ff9a6a', ['rgba(255,96,30,.40)', 'rgba(255,96,30,.07)'], sl, S.ea); card(264, 142, S.b, 'You get', S.n * net, '#8fa9ff', ['rgba(52,100,255,.16)', 'rgba(52,100,255,.46)'], sl, S.eb, S.roll);
    // "for"
    x.save(); x.translate(W / 2, 259); box(-34, -19, 68, 38, 19); x.fillStyle = '#0a0b14'; x.fill(); g = x.createLinearGradient(-34, 0, 34, 0); g.addColorStop(0, O); g.addColorStop(1, B); x.strokeStyle = g; x.lineWidth = 2; x.stroke(); D(750, 17, 'normal'); say('for', 0, 6, '#fff', 'center'); x.restore();
    T(550, 14); say(`1 ${S.a.toUpperCase()} = ${amount(rate)} ${S.b.toUpperCase()}`, 24, 438, 'rgba(255,255,255,.86)'); say(`${cfg.feePercent}% fee included`, W - 24, 438, 'rgba(255,255,255,.6)', 'right');
    // how this pair has moved, from real daily closes
    const A = feed.hist[S.a], Z = feed.hist[S.b], n = Math.min(A.length, Z.length), v = Array.from({ length: n }, (_, i) => A[A.length - n + i] / Z[Z.length - n + i]), lo = Math.min(...v), hi = Math.max(...v), px = i => 18 + (W - 36) * i / (n - 1), py = q => 524 - 66 * (q - lo) / (hi - lo || 1);
    x.beginPath(); v.forEach((q, i) => i ? x.lineTo(px(i), py(q)) : x.moveTo(px(i), py(q))); g = x.createLinearGradient(18, 0, W - 18, 0); g.addColorStop(0, O); g.addColorStop(.55, '#ffd9c8'); g.addColorStop(1, '#6f94ff'); x.strokeStyle = g; x.lineWidth = 2.4; x.lineJoin = 'round'; x.stroke(); x.lineTo(px(n - 1), 540); x.lineTo(18, 540); x.closePath(); g = x.createLinearGradient(0, 450, 0, 540); g.addColorStop(0, 'rgba(150,170,255,.20)'); g.addColorStop(1, 'rgba(150,170,255,0)'); x.fillStyle = g; x.fill();
    x.fillStyle = 'rgba(120,150,255,.35)'; x.beginPath(); x.arc(px(n - 1), py(v[n - 1]), 8, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(px(n - 1), py(v[n - 1]), 3.6, 0, 7); x.fill();
    // the slider: the real thumb in the photo is on it
    const ty = 549, th = 68, k0 = 48, kx = k0 + (W - 96) * S.k; box(14, ty, W - 28, th, 34); x.fillStyle = 'rgba(255,255,255,.07)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 1.1; x.stroke();
    x.save(); box(14, ty, W - 28, th, 34); x.clip(); g = x.createLinearGradient(14, 0, kx + 30, 0); g.addColorStop(0, 'rgba(255,90,28,.95)'); g.addColorStop(.72, 'rgba(255,130,80,.75)'); g.addColorStop(1, 'rgba(255,240,230,.95)'); if (S.done) { const e = x.createLinearGradient(14, 0, W, 0); e.addColorStop(0, O); e.addColorStop(1, B); g = e; } x.fillStyle = g; box(14, ty, kx + 20, th, 34); x.fill(); x.restore();
    if (S.done > .02) { x.globalAlpha = S.done; T(700, 17); say('Swapped', 46, ty + 40, '#fff'); x.globalAlpha = 1; } else { x.globalAlpha = Math.max(0, 1 - S.k * 1.7); T(600, 16); say('Slide to swap', 96, ty + 40, 'rgba(255,255,255,.8)'); x.globalAlpha = 1; }
    x.beginPath(); x.arc(kx, ty + th / 2, 27, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 4; [[O, 1], [B, -1]].forEach(([c, s]) => { x.strokeStyle = c; x.beginPath(); x.moveTo(kx - 10, ty + th / 2 + 9 * s); x.lineTo(kx + 10, ty + th / 2 - 9 * s); x.stroke(); });
    // recent coins and tabs
    const row = feed.ids.filter(i => i !== S.a && i !== S.b).slice(0, 5); row.forEach((id, i) => { const im = sprite(id); if (im) x.drawImage(im, 88 + i * 50, 638, 44, 44); });
    x.strokeStyle = 'rgba(255,255,255,.10)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 712); x.lineTo(W, 712); x.stroke(); [[92, .5, 1], [154, .9, 1], [216, .62, 0], [278, .8, 1]].forEach(([X, h, up], i) => { x.globalAlpha = i === 1 ? 1 : .45; x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = 1.6; const cy = 748, hh = 26 * h; x.beginPath(); x.moveTo(X, cy - hh / 2 - 6); x.lineTo(X, cy + hh / 2 + 6); x.stroke(); box(X - 5.5, cy - hh / 2, 11, hh, 2); if (up) x.fill(); else { x.fillStyle = '#090b16'; x.fill(); x.stroke(); } }); x.globalAlpha = 1;
    over?.(x, S, { T, D, box, say, W, H });
    x.fillStyle = 'rgba(255,255,255,.85)'; box(W / 2 - 62, 801, 124, 4.6, 2.3); x.fill();
    return true;
  }
  return { cv, S, draw, set(o) { let ch = false; for (const k in o) if (S[k] !== o[k]) { S[k] = o[k]; ch = true; } if (ch) S.dirty = true; } };
}
