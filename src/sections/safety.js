// Someone is behind the glass. The messages are his; run the light over one to read what it really says.
import * as THREE from 'three';
import { stage } from '../gl/stage.js';
import { makeGlass } from '../gl/glass.js';
import { sound } from '../lib/sound.js';
import { clamp, near } from '../lib/util.js';

export function safety({ calm, seams }) {
  const el = document.querySelector('.safety'), wins = [...el.querySelectorAll('.wins button')]; let touched = false, n = 0, timer;
  const set = (b, v) => { b.setAttribute('aria-pressed', v); b.style.removeProperty('--cut'); };
  wins.forEach(b => {
    b.addEventListener('click', () => { touched = true; const v = b.getAttribute('aria-pressed') !== 'true'; b.classList.remove('live'); set(b, v); sound.pluck(v ? .8 : .4); });
    b.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm) return; touched = true; const r = b.getBoundingClientRect(); b.classList.add('live'); b.style.setProperty('--cut', clamp((e.clientX - r.left) / r.width * 112 - 6, 0, 100) + '%'); });
    b.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse' || calm) return; const v = parseFloat(b.style.getPropertyValue('--cut')) > 50; b.classList.remove('live'); requestAnimationFrame(() => set(b, v)); });
  });
  // until someone touches them, they answer one by one
  near(el.querySelector('.wins'), on => { clearInterval(timer); if (on && !touched) timer = setInterval(() => { if (touched || n >= wins.length) return clearInterval(timer); set(wins[n++], true); }, calm ? 10 : 1500); }, '-22%');

  if (!stage.ok) return {};
  const t0 = new THREE.TextureLoader().load('./img/glass.webp'); t0.colorSpace = THREE.NoColorSpace; const m = makeGlass(t0), u = m.userData.u;
  const g = new THREE.Group(); g.add(m); let W, H, port, mx = 0;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') u.m.value.set(e.clientX / innerWidth * 2 - 1, 0); });
  stage.add({ el, group: g, resize(w) { W = w; H = el.offsetHeight; port = w < 860; m.scale.set(W, H, 1); u.sz.value.set(W, H); const vh = innerHeight; port ? u.fg.value.set(W * .5, H * .43, Math.max(W * .98, 330)) : u.fg.value.set(W * .70, H * .50, Math.max(vh * 1.02, H * .88)); }, update(t, dt, r) { u.t.value = calm ? 3 : t; m.position.set(0, stage.y(r.top + H / 2), 0); } });
  return {};
}
