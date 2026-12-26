// The last scene: two hands, one light, twelve coins going round it. Then the footer.
import { IDS } from '../coins.js';
import { $, $$, calm, clamp, ss, touch } from '../lib/util.js';
import { sound } from '../lib/sound.js';
import config from '../../site.config.js';
export function join(ctx) {
  const el = $('#join'), orbit = $('.orbit', el), sun = $('.sun', el), hands = $$('.reach', el), f = $('.mail', el), box = $('input', f), said = $('.reply', el); orbit.innerHTML = IDS.map(id => `<i data-coin="${id}"></i>`).join('');
  const coins = [...orbit.children].map((e, i) => ({ e, a: i / 12 * Math.PI * 2, k: [1, .94, 1.08][i % 3], s: [1, .72, .86, .64][i % 4] })); let x = 0, y = 0;
  const draw = (t, dt) => { const b = el.getBoundingClientRect(), H = innerHeight, W = innerWidth, k = clamp((H - b.top) / (b.height)), port = W / H < .8, rx = port ? W * .64 : Math.min(W * .47, H * .98), ry = port ? H * .39 : H * .33, S = port ? 56 : clamp(W * .068, 64, 118); x += ((ctx.mx || 0) - x) * Math.min(1, dt * 3); y += ((ctx.my || 0) - y) * Math.min(1, dt * 3);
    for (const c of coins) { const a = c.a + t * .13 + ctx.turned * .0007, z = Math.sin(a), X = Math.cos(a) * rx * c.k, Y = z * ry * c.k + Math.cos(a) * ry * -.12, s = c.s * (1 + z * .34); c.e.style.cssText = `--s:${S}px;transform:translate(${(X + x * 14 * z).toFixed(1)}px,${(Y + y * 10 * z).toFixed(1)}px) scale(${s.toFixed(3)}) rotate(${(Math.sin(a * 2) * 14).toFixed(1)}deg);z-index:${z > 0 ? 2 : 0};opacity:${(.62 + .38 * ss(-1, .2, z)).toFixed(2)}`; }
    const r = calm ? 1 : ss(.1, .72, k), beat = 1 + Math.sin(t * 1.1) * .012; sun.style.transform = `translate(-50%,-50%) scale(${((.62 + r * .38) * beat).toFixed(4)})`; hands.forEach((h, i) => { const d = i ? 1 : -1; h.style.transform = `translate3d(${(d * (1 - r) * 34 + d * x * -.8 + Math.sin(t * .7 + i * 2) * .5).toFixed(2)}%,${((1 - r) * 30 + y * 1.2 + Math.cos(t * .8 + i) * .7).toFixed(2)}%,0) rotate(${(d * (1 - r) * -7).toFixed(2)}deg)`; }); };
  calm ? draw(0, 1) : ctx.loop(el, draw); if (calm) addEventListener('resize', () => draw(0, 1));
  f.addEventListener('submit', async e => { e.preventDefault(); const v = box.value.trim(), b = $('button', f); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { said.textContent = v ? 'That email doesn’t look finished. Check it and try again.' : 'Type your email first.'; box.setAttribute('aria-invalid', 'true'); box.focus(); return; } box.removeAttribute('aria-invalid');
    if (!config.signupEndpoint) { said.textContent = 'Sign-ups open soon. Your email hasn’t been sent anywhere.'; return; } b.disabled = true; said.textContent = 'One second…'; try { const r = await fetch(config.signupEndpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: v }) }); if (!r.ok) throw 0; said.textContent = 'You’re in. Check your inbox to finish.'; f.reset(); sound.coin(); } catch { said.textContent = 'That didn’t go through. Try again in a minute.'; } b.disabled = false; });
}
export function foot(ctx) {
  const el = $('.foot'), snd = $('.snd', el), l = $('.links2', el), ship = $('.ship', el), list = config.links.filter(l => l.href); l.innerHTML = list.map(a => `<li><a href="${a.href}">${a.label}</a></li>`).join(''); if (!list.length) l.remove(); $('.c2 small', el).textContent = `© ${new Date().getFullYear()} ${config.name}`;
  snd.onclick = () => { const on = sound.toggle(); snd.setAttribute('aria-pressed', on); $('span', snd).textContent = on ? 'Sound is on' : 'Sound is off'; if (on) sound.coin(); };
  if (!calm) ctx.loop(el, t => { const b = el.getBoundingClientRect(), k = clamp((innerHeight - b.top) / b.height); ship.style.transform = `translate(${((1 - k) * -40).toFixed(1)}%,${((1 - k) * 120 + Math.sin(t * 1.4) * 3).toFixed(1)}%) rotate(${(Math.sin(t * .9) * 3).toFixed(2)}deg)`; });
}
