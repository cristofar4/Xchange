// Reasons, in numbers, and a set of tiles that do things.
import { $, $$, calm, near } from '../lib/util.js';
import { sound } from '../lib/sound.js';
import config from '../../site.config.js';
export function why(ctx) {
  const el = $('#why'), fee = config.feePercent + '%';
  $$('.nums b', el).forEach(b => { const raw = b.dataset.n; if (raw === 'fee') b.textContent = fee; if (!raw || calm) return; const end = raw === 'fee' ? config.feePercent : +raw, dp = raw === 'fee' ? (String(config.feePercent).split('.')[1] || '').length : 0, put = v => { b.textContent = v.toFixed(dp) + (raw === 'fee' ? '%' : ''); }; const o = { v: raw === 'fee' ? end * 30 : 0 }; let off = near(b, v => { if (!v) return; off.disconnect(); ctx.gsap.to(o, { v: end, duration: 1.6, ease: 'power4.out', onUpdate: () => put(o.v), onComplete: () => put(end) }); }, '-12%'); });
  // what it costs
  const r = $('#feeamt'), out = $('.amt', el), cut = $('.cut', el), usd = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: v % 1 || v < 10 ? 2 : 0, maximumFractionDigits: 2 }), show = () => { let v = 10 * 10 ** (r.value / 100 * 5); const m = 10 ** (Math.floor(Math.log10(v)) - 1); v = Math.round(v / m) * m; const c = +(v * config.feePercent / 100).toFixed(2); out.textContent = usd(v); cut.innerHTML = `it costs <b>${usd(c)}</b>, and ${usd(+(v - c).toFixed(2))} gets through.`; r.setAttribute('aria-valuetext', usd(v)); }; r.oninput = () => { show(); sound.tick(); }; show();
  const k = $('.clock', el), tick = () => { const d = new Date(); k.textContent = `It’s ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} on ${d.toLocaleDateString('en-GB', { weekday: 'long' })} where you are.`; }; tick(); setInterval(tick, 5000);
}
