// The words and controls that lie over the opening shot.
import { COINS, IDS } from '../coins.js';
import { feed, amount } from '../lib/feed.js';
import { $, $$, clamp, svg, calm } from '../lib/util.js';
import { sound } from '../lib/sound.js';
import config from '../../site.config.js';

export function top(ctx) {
  const pill = $('.rate'), [i1, i2] = $$('i', pill), num = $('b', pill), cg = $('.cur.give'), ct = $('.cur.get'); let pair = ['btc', 'eth'];
  const say = () => { const [a, b] = pair; i1.dataset.coin = a; i2.dataset.coin = b; num.textContent = `1 ${a.toUpperCase()} = ${amount(feed.rate(a, b))} ${b.toUpperCase()}`; };
  ctx.onFan = (now, was) => { pair = now === was ? pair : [was, now]; say(); if (!calm) pill.animate([{ transform: 'scale(.94)' }, { transform: 'scale(1.03)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }; say(); feed.on(say);
  $$('.dial .arr').forEach(b => b.onclick = () => { ctx.j?.step(+b.dataset.step); sound.tick(); });
  // two name tags, the way people point at things in a shared file
  const tags = (t, S, a, arc) => { const F = S.fan, port = S.port, R = F.h * arc, x = F.x - Math.sin(a) * R, y = F.y + (1 - Math.cos(a)) * R, on = clamp((S.intro - .8) * 5) , k = Math.abs(S.f - Math.round(S.f)); cg.style.opacity = ct.style.opacity = on; cg.style.transform = `translate(${x + (port ? F.w * .02 : -F.w * .12) + Math.sin(t * .9) * 7 + k * 26}px,${y + F.h * .10 + Math.cos(t * 1.1) * 6}px)`; ct.style.transform = `translate(${F.x + F.w * .20 + Math.cos(t * .8) * 7 + k * 40}px,${F.y + F.h * .16 + Math.sin(t * 1.2) * 6 - k * 20}px)`; };

  // ---------- the real swap ----------
  const f = $('.swapper'), amt = $('#amt'), got = $('#got'), note = $('#dealrate'), sel = [$('#give'), $('#get')], fee = config.feePercent / 100; sel.forEach((s, k) => { s.innerHTML = IDS.map(i => `<option value="${i}">${i.toUpperCase()}</option>`).join(''); s.value = ['btc', 'eth'][k]; });
  const count = () => { const [a, b] = sel.map(s => s.value), v = parseFloat(amt.value.replace(/[^\d.]/g, '')) || 0; got.value = v ? amount(v * feed.rate(a, b) * (1 - fee)) : '0'; note.textContent = `1 ${a.toUpperCase()} = ${amount(feed.rate(a, b))} ${b.toUpperCase()}. Our ${config.feePercent}% is already taken off the number above. ${feed.live ? 'Prices are live.' : `Prices from ${new Date(feed.asOf + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.`}`; };
  const choose = k => { const o = 1 - k; if (sel[0].value === sel[1].value) { sel[o].value = sel[k].dataset.was; ctx.j?.choose(o ? 1 : -1, sel[o].value); $(`.side.${o ? 'get' : 'give'} i`, f).dataset.coin = sel[o].value; } sel.forEach(s => s.dataset.was = s.value); $(`.side.${k ? 'get' : 'give'} i`, f).dataset.coin = sel[k].value; ctx.j?.choose(k ? 1 : -1, sel[k].value); count(); sound.coin(); };
  sel.forEach((s, k) => { s.dataset.was = s.value; s.onchange = () => choose(k); }); amt.oninput = count; feed.on(count); count(); f.onsubmit = e => { e.preventDefault(); ctx.go('#join'); };
  const turn = $('.turn', f); turn.innerHTML = svg('<path d="M4 8h14l-4-4M20 16H6l4 4"/>'); turn.onclick = () => { const v = got.value.replace(/,/g, ''), [a, b] = sel.map(s => s.value); sel[0].value = b; sel[1].value = a; sel.forEach((s, k) => { s.dataset.was = s.value; $(`.side.${k ? 'get' : 'give'} i`, f).dataset.coin = s.value; ctx.j?.choose(k ? 1 : -1, s.value); }); if (parseFloat(v) > 0) amt.value = +(+v).toPrecision(6); count(); ctx.j?.melt(); sound.whoosh(); };
  ctx.pick = (a, b) => { sel[0].value = a; sel[1].value = b === a ? (a === 'usdt' ? 'btc' : 'usdt') : b; sel.forEach((s, k) => { s.dataset.was = s.value; $(`.side.${k ? 'get' : 'give'} i`, f).dataset.coin = s.value; ctx.j?.choose(k ? 1 : -1, s.value); }); count(); };
  ctx.want = id => { const a = sel[0].value; ctx.pick(a === id ? (id === 'btc' ? 'eth' : 'btc') : a, id); ctx.go('#swap'); };
  const live = $('.live span'), tell = () => { live.textContent = feed.live ? 'Every screen is a live price' : 'Real prices on every screen'; }; tell(); feed.on(tell);
  return { tags };
}
