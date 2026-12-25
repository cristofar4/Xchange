// The moon slides over the sun, and the dark in the middle is where you sign up.
// Then the chart you have been drawing all the way down, yours to keep.
import * as THREE from 'three';
import cfg from '../../site.config.js';
import { stage } from '../gl/stage.js';
import { makeEclipse } from '../gl/eclipse.js';
import { sound } from '../lib/sound.js';
import { clamp, lerp, near, ss } from '../lib/util.js';

export function start({ calm, bar }) {
  const el = document.querySelector('.start'), ecl = el.querySelector('.ecl'), inn = el.querySelector('.ecl-in'), form = el.querySelector('.join'), said = el.querySelector('.said'), mail = form.email, cv = el.querySelector('.mine canvas'), tale = el.querySelector('.tale'), save = el.querySelector('.save');
  el.querySelector('.links').innerHTML = cfg.links.filter(l => l.href).map(l => `<li><a href="${l.href}">${l.label}</a></li>`).join(''); if (!el.querySelector('.links').children.length) el.querySelector('.foot nav').remove(); el.querySelector('.cr').textContent = `© ${new Date().getFullYear()} ${cfg.name}`;

  form.addEventListener('submit', async e => {
    e.preventDefault(); const v = mail.value.trim(); if (!/^\S+@\S+\.\S{2,}$/.test(v)) { said.textContent = v ? 'That email is missing something. Check it and try again.' : 'Type your email first.'; mail.setAttribute('aria-invalid', 'true'); mail.focus(); return; } mail.removeAttribute('aria-invalid');
    if (!cfg.signupEndpoint) { said.textContent = 'Sign-ups open soon. Your email hasn’t been sent anywhere.'; return; }
    const b = form.querySelector('button'); b.disabled = true; said.textContent = 'Sending…'; try { const r = await fetch(cfg.signupEndpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: v }) }); if (!r.ok) throw 0; said.textContent = 'You’re in. Check your inbox to finish.'; form.reset(); sound.coin(); } catch { said.textContent = 'That didn’t go through. Try again in a minute.'; } b.disabled = false;
  });

  // ---- the eclipse
  if (stage.ok) {
    const m = makeEclipse(), u = m.userData.u; const g = new THREE.Group(); g.add(m); let W, H, port;
    stage.add({ el: ecl, group: g, resize(w, h) { W = w; H = inn.offsetHeight; port = w < 860; u.c.value.z = port ? Math.min(W * .62, H * .40) : Math.min(H * .405, W * .34); }, update(t, dt, r) { const span = r.height - H, p = calm ? 1 : clamp((-r.top + H * .55) / (span + H * .42)); const topY = r.top < 0 ? Math.min(0, r.bottom - H) : r.top; u.u.value = p; u.t.value = t; u.sz.value.set(W, H); u.c.value.x = W / 2; u.c.value.y = H * (port ? .47 : .50); m.scale.set(W, H, 1); m.position.set(0, stage.y(topY + H / 2), 0); u.k.value = ss(-.02, .22, 1 - topY / H - .1); inn.style.opacity = ss(.60, .86, p).toFixed(3); inn.style.visibility = p > .55 ? '' : 'hidden'; } });
  }

  // ---- your chart
  const mmss = s => s < 60 ? `${Math.round(s)} second${Math.round(s) === 1 ? '' : 's'}` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`;
  function chart(c, W, H, k, big) {
    const x = c.getContext('2d'); c.width = W * k; c.height = H * k; x.scale(k, k); const L = big ? 70 : 6, T = big ? 250 : 26, B = H - (big ? 250 : W < 480 ? 86 : 58), Rr = W - (big ? 190 : 84), D = bar.candle, cw = (Rr - L) / D.length, done = D.filter(d => d.o !== null); let lo = Math.min(...done.map(d => d.l)), hi = Math.max(...done.map(d => d.h)); const mid = (lo + hi) / 2, sp = Math.max(6, (hi - lo) * 1.12); lo = mid - sp / 2; hi = mid + sp / 2; const Y = v => lerp(B, T, (v - lo) / (hi - lo)), fs = big ? 24 : clamp(cw * .19, 11, 15), vm = Math.max(...D.map(d => d.vol), 1);
    if (big) { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3a1206'); g.addColorStop(.42, '#07070d'); g.addColorStop(.62, '#07070d'); g.addColorStop(1, '#0b2292'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 1; const st = sp > 24 ? 10 : sp > 12 ? 4 : 2; x.font = `500 ${big ? 22 : 13}px "Instrument Sans"`; x.fillStyle = 'rgba(255,255,255,.65)'; x.textAlign = 'left'; const last = bar.candle[bar.live], q = last.c ?? 100, ty = Y(q), tw = big ? 118 : 66, th = big ? 44 : 27; for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) { x.beginPath(); x.moveTo(L, Y(v)); x.lineTo(Rr, Y(v)); x.stroke(); if (Math.abs(Y(v) - ty) > th / 2 + (big ? 14 : 9)) x.fillText(v.toFixed(0), Rr + 14, Y(v) + 5); }
    D.forEach((d, i) => { const cx = L + cw * (i + .5), bw = Math.min(cw * .46, big ? 60 : 46); x.textAlign = 'center'; x.fillStyle = d.o === null ? 'rgba(255,255,255,.45)' : 'rgba(255,255,255,.9)'; x.font = `550 ${fs}px "Instrument Sans"`; if (cw < 50) { x.save(); x.translate(cx + 4, B + 14); x.rotate(-.95); x.textAlign = 'right'; x.fillText(d.name, 0, 4); x.restore(); } else { const words = d.name.split(' '), two = x.measureText(d.name).width > cw - 4 && words.length > 1; (two ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [d.name]).forEach((w, j) => x.fillText(w, cx, B + (big ? 44 : 27) + j * fs * 1.15)); } if (d.o === null) { x.setLineDash([3, 4]); x.strokeStyle = 'rgba(255,255,255,.35)'; x.strokeRect(cx - bw / 2, Y(D.find((q, j) => j > i && q.o !== null)?.o ?? mid) - 9, bw, 18); x.setLineDash([]); return; }
      const up = d.c >= d.o, a = Y(Math.max(d.o, d.c)), b = Math.max(a + 3, Y(Math.min(d.o, d.c))); const g = x.createLinearGradient(0, B, 0, B - (B - T) * .2); g.addColorStop(0, 'rgba(120,150,255,.30)'); g.addColorStop(1, 'rgba(120,150,255,.05)'); x.fillStyle = g; const vh = d.vol / vm * (B - T) * .2; x.fillRect(cx - bw / 2 - 5, B - vh, bw + 10, vh); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = big ? 4 : 2.5; x.beginPath(); x.moveTo(cx, Y(d.h)); x.lineTo(cx, Y(d.l)); x.stroke(); if (up) { x.shadowColor = '#4a78ff'; x.shadowBlur = big ? 34 : 18; x.fillRect(cx - bw / 2, a, bw, b - a); x.shadowBlur = 0; } else { x.fillStyle = big ? '#0a0a12' : '#030409'; x.fillRect(cx - bw / 2, a, bw, b - a); x.strokeRect(cx - bw / 2 + 1, a + 1, bw - 2, Math.max(2, b - a - 2)); } });
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(Rr + 2, ty); x.lineTo(Rr + 12, ty - th / 2); x.lineTo(Rr + 12 + tw, ty - th / 2); x.lineTo(Rr + 12 + tw, ty + th / 2); x.lineTo(Rr + 12, ty + th / 2); x.fill(); x.fillStyle = '#0b0b10'; x.font = `750 ${big ? 25 : 14.5}px "Science Gothic"`; x.textAlign = 'center'; x.fillText(q.toFixed(2), Rr + 12 + tw / 2, ty + (big ? 9 : 5));
    if (big) { x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '850 84px "Science Gothic"'; x.fillText('I was the market.', 66, 150); x.font = '500 30px "Instrument Sans"'; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText(line(), 70, H - 74); x.textAlign = 'right'; x.font = '800 40px "Science Gothic"'; x.fillStyle = '#fff'; x.fillText('Xchange', W - 66, H - 70); }
  }
  const line = () => { const D = bar.candle.filter(d => d.o !== null), s = D.reduce((a, d) => a + d.vol, 0), q = bar.candle[bar.live].c ?? 100, ch = q - 100; return `${mmss(s)}, closed at ${q.toFixed(2)}, ${ch >= 0 ? 'up' : 'down'} ${Math.abs(ch).toFixed(1)}%`; };
  const write = () => { const D = bar.candle.filter(d => d.o !== null), s = D.reduce((a, d) => a + d.vol, 0), top = D.reduce((a, d) => d.vol > a.vol ? d : a), fell = D.filter(d => d.c < d.o - .6), q = bar.candle[bar.live].c ?? 100, ch = q - 100; tale.textContent = `Every section you read was a candle in the menu. You stayed ${mmss(s)}, ${top.name} held you longest${fell.length ? `, and you raced past ${fell.length === 1 ? fell[0].name : fell.length + ' of them'}` : ''}. The page closed at ${q.toFixed(2)}, ${ch >= 0 ? 'up' : 'down'} ${Math.abs(ch).toFixed(1)}%.`; };
  let on = false, lt = 0; near(el.querySelector('.mine'), v => { on = v; }, '10%');
  // built-in browsers (Instagram, WhatsApp, an embedded page) block downloads, so there the picture is shown to save by hand
  const show = b => { const d = document.createElement('dialog'), u = URL.createObjectURL(b); d.className = 'keepsake'; d.innerHTML = `<img alt="A candle chart of your visit"><p>${matchMedia('(pointer: coarse)').matches ? 'Press and hold' : 'Right-click'} the picture to save it.</p><button type="button" class="btn glass"><span>Close</span></button>`; d.querySelector('img').src = u; d.addEventListener('close', () => { URL.revokeObjectURL(u); d.remove(); save.focus({ preventScroll: true }); }); d.addEventListener('click', e => { if (e.target === d || e.target.closest('button')) d.close(); }); document.body.append(d); d.showModal(); };
  save.addEventListener('click', async () => {
    const c = document.createElement('canvas'); chart(c, 1600, 1000, 1, true); const b = await new Promise(r => c.toBlob(r, 'image/png')), f = new File([b], 'my-xchange-chart.png', { type: 'image/png' }), touch = matchMedia('(pointer: coarse)').matches;
    if (touch && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    if (touch || self !== top) return show(b);
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  return { chart, frame(t) { if (!on || t - lt < .2) return; lt = t; write(); chart(cv, cv.clientWidth, cv.clientHeight, Math.min(2, devicePixelRatio || 1)); } };
}
