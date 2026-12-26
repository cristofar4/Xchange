// Four taps: the film of the phone runs, and the slab beside it presses the step you are watching.
import { $, $$, near, calm, clamp, damp, touch } from '../lib/util.js';
import { sound } from '../lib/sound.js';
const AT = [0, 3.85, 7.75, 12.45, 16];
export function how(ctx) {
  const el = $('#how'), v = $('video', el), li = $$('.slab li', el), slab = $('.slab', el); let on = -1, loaded = false, seen = false, x = 0, y = 0, tx = 0, ty = 0;
  const load = () => { if (loaded) return; loaded = true; v.innerHTML = '<source src="./media/how.mp4" type="video/mp4"><source src="./media/how.webm" type="video/webm">'; v.load(); };
  const is = i => { if (i === on) return; on = i; li.forEach((e, k) => { e.classList.toggle('on', k === i); $('button', e).setAttribute('aria-current', k === i ? 'step' : 'false'); }); };
  const run = () => v.play().catch(() => { v.controls = true; });
  near(el, n => n && load(), '120%'); near($('.film', el), n => { seen = n; if (!loaded || calm) return; n ? run() : v.pause(); }, '-8%'); if (calm) v.controls = true;
  li.forEach((e, i) => { $('button', e).onclick = () => { load(); is(i); sound.tick(); const to = () => { v.currentTime = AT[i] + .02; if (!calm) run(); }; v.readyState ? to() : v.addEventListener('loadedmetadata', to, { once: true }); }; }); is(0);
  if (!touch) el.addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  ctx.loop(el, (t, dt) => { const s = v.currentTime || 0; if (seen && !v.paused) { let i = 0; while (i < 3 && s >= AT[i + 1]) i++; is(i); } const k = clamp((s - AT[on]) / (AT[on + 1] - AT[on])); li[on]?.style.setProperty('--k', k.toFixed(3)); if (calm) return; if (touch) { tx = Math.sin(t * .5) * .5; ty = Math.cos(t * .4) * .5; } x = damp(x, tx, 4, dt); y = damp(y, ty, 4, dt); slab.style.setProperty('--tx', x.toFixed(3)); slab.style.setProperty('--ty', y.toFixed(3)); });
}
