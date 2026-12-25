// Two hands, one phone, and coins that come round as one thing and leave as another.
import * as THREE from 'three';
import gsap from 'gsap';
import { stage } from '../gl/stage.js';
import { makeCoin } from '../gl/coin.js';
import { makeHands, makePhone, PLATE } from '../gl/phone.js';
import { makeApp } from '../gl/appscreen.js';
import { halo, track, dust, blade } from '../gl/light.js';
import { feed, amount } from '../lib/feed.js';
import { sound } from '../lib/sound.js';

const PAIRS = [['btc', 'eth', .05], ['sol', 'eth', 12], ['eth', 'usdc', 1.5], ['doge', 'xrp', 4000], ['bnb', 'sol', 2], ['usdt', 'btc', 500], ['ada', 'link', 900]];
const N = 7, TAU = Math.PI * 2, SLOT = TAU / N;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export async function hero({ calm }) {
  const el = document.querySelector('.hero'), $ = s => el.querySelector(s), T1 = $('.w-this'), T2 = $('.w-that'), T3 = $('.near'), type = $('.hero-type'), ui = $('.hero-ui'), rate = $('.rate'), light = $('.hero-light');
  const q = new THREE.Vector3(), S = { ph: 0, pair: 0, intro: calm ? 1 : 0, wide: 0, flash: 0, k: .66, done: 0, flip: 1, th: 0, halo: calm ? 1 : 0, drag: false, vel: 0, mx: 0, my: 0, tx: 0, ty: 0 };
  const TILT = -1.31, ROLL = -.115; let W, H, port, K, cx, cy, Rx, raise = 0;
  const root = new THREE.Group(), rig = new THREE.Group(), ring = new THREE.Group(); root.add(rig); rig.add(ring);
  const app = makeApp(matchMedia('(pointer: coarse)').matches ? 1.6 : 2), hands = await makeHands(), phone = makePhone(app.cv), ha = halo(), t0 = track(false, N), t1 = track(true, N), du = dust(), bl = blade();
  ha.renderOrder = 0; du.renderOrder = 1; t0.renderOrder = 2; phone.userData.body.renderOrder = 20; phone.userData.glass.renderOrder = 21; hands.renderOrder = 22; t1.renderOrder = 24; bl.renderOrder = 60;
  rig.add(phone, hands); root.add(ha, du, t0, t1, bl);
  const coins = Array.from({ length: N }, (_, i) => { const p = (i + 1) % PAIRS.length, [a, b] = PAIRS[p], c = makeCoin({ a, b, radius: 1, detail: 'hi' }); c.pair = p; c.slot = i; root.add(c); return c; });

  function layout(w, h) {
    W = w; H = ui.offsetHeight || h; port = W < H * .82; el.classList.toggle('port', port);
    const ph = port ? Math.min(H * .435, W * 1.02) : Math.min(H * .655, W * .5); K = ph / PLATE.ph; cx = W / 2 + (port ? 0 : 0); cy = port ? H * .455 : H * .475; Rx = port ? W * .47 : Math.min(W * .365, H * .70);
    hands.userData.u.fade.value = 1; fit(); clear();
  }
  // Short windows: lift the ring until the coin that rests on the left stops short of the words under it.
  function clear() {
    raise = 0; if (port) return; const o = ui.getBoundingClientRect(), p = $('.hero-copy p'), act = $('.hero-act').getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(p); const t = g.getBoundingClientRect(), a = -SLOT / 2, cen = Math.exp(-Math.pow(a / .42, 2)), cam = stage.camera.position.z;
    const at = u => { q.set(Math.sin(a) * Rx, -Math.cos(a) * Rx, 0).applyEuler(new THREE.Euler(TILT, 0, ROLL, 'ZXY')); const f = cam / (cam - q.z - cen * 40), r = size() * (1 + cen * .34) * f; return { x: cx + q.x * f, y: stage.h / 2 - (stage.h / 2 - (cy + H * .012 - u) + q.y) * f, r }; };
    const free = u => { const c = at(u), lap = b => b.height && c.x - c.r < b.right + 12 && c.y + c.r > b.top - o.top - 12; return !lap(t) && !lap(act); };
    while (raise < H * .13 && !free(raise)) raise += H * .01;
  }
  const size = () => Math.min(H * .083, W * (port ? .118 : .062));
  // the two words take all the room there is on each side of the phone
  let w1 = 120, w2 = 120;
  function fit() { const pw = PLATE.pw * K / 2, room = port ? W * .9 : W / 2 - pw - parseFloat(getComputedStyle(el).getPropertyValue('--padpx') || 40) + pw * .34; const solve = T => { let a = 50, b = 200; for (let i = 0; i < 9; i++) { const c = (a + b) / 2; T.style.fontVariationSettings = `"wdth" ${c},"wght" 850`; T.offsetWidth > room ? b = c : a = c; } return a; }; w1 = solve(T1); w2 = solve(port ? T3 : T2); }

  const quote = () => { const c = front(), [a, b] = PAIRS[c.pair]; app.set({ a, b, n: PAIRS[c.pair][2] }); app.S.dirty = true; rate.querySelector('b').textContent = `1 ${a.toUpperCase()} = ${amount(feed.rate(a, b))} ${b.toUpperCase()}`; rate.classList.toggle('live', feed.live); };
  // angle of a coin on the ring: 0 is dead centre in front, minus is left, plus is right
  const ang = c => (((c.slot + .5) * SLOT - S.ph + Math.PI) % TAU + TAU) % TAU - Math.PI;
  const front = () => coins.reduce((m, c) => { const a = ang(c); return a < .02 && a > -Math.PI * .6 && a > ang2(m) ? c : m; }, null) || coins[0]; const ang2 = c => c ? (ang(c) < .02 ? ang(c) : -9) : -9;
  quote(); feed.on(quote);

  // ---- one swap: the coin on your left goes through the light and lands on your right
  let tl, first; const next = () => {
    if (calm || S.drag) return; tl?.kill(); const to = (Math.round(S.ph / SLOT) - 1) * SLOT;
    tl = gsap.timeline({ onComplete: next }).to(S, { k: 1, duration: .5, ease: 'power2.in' }, 1.35).to(S, { th: 1, duration: .42, ease: 'power2.in' }, 1.35).to(S, { th: 0, duration: 1.1, ease: 'power2.inOut' }, 2.3).to(S, { ph: to, duration: 1.5, ease: 'power3.inOut' }, 1.3).to(S, { wide: 1, duration: .7, ease: 'power2.inOut' }, 1.7).to(S, { done: 1, duration: .25 }, 2.0).to(S, { flip: 0, duration: .01 }, 2.75).to(S, { flip: 1, duration: .55, ease: 'power2.inOut' }, 2.76).call(quote, null, 3.02).to(S, { done: 0, duration: .2 }, 2.95).set(S, { k: 0 }, 3.02).to(S, { k: .66, duration: .75, ease: 'power3.out' }, 3.1).to(S, { wide: 0, duration: 1.1, ease: 'power2.inOut' }, 2.9);
  };

  // ---- spin the ring yourself
  let lx = 0, lt = 0; const canGrab = e => !e.target.closest('a,button,input');
  el.addEventListener('pointerdown', e => { if (!canGrab(e) || e.button) return; S.press = { x: e.clientX, y: e.clientY }; lx = e.clientX; lt = e.timeStamp; });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { S.tx = e.clientX / innerWidth * 2 - 1; S.ty = e.clientY / innerHeight * 2 - 1; } if (!S.press) return; if (!S.drag && Math.abs(e.clientX - S.press.x) > 8 && Math.abs(e.clientX - S.press.x) > Math.abs(e.clientY - S.press.y)) { S.drag = true; tl?.kill(); el.classList.add('grabbing'); } if (S.drag) { const d = -(e.clientX - lx) / (Rx * 1.05); S.ph += d; S.vel = lerp(S.vel, d / Math.max(.008, (e.timeStamp - lt) / 1000), .4); lx = e.clientX; lt = e.timeStamp; } });
  const up = () => { S.press = null; if (!S.drag) return; S.drag = false; el.classList.remove('grabbing'); const to = Math.round((S.ph + S.vel * .28) / SLOT) * SLOT; tl = gsap.timeline({ onComplete: () => { quote(); gsap.to(S, { k: .66, done: 0, flip: 1, wide: 0, th: 0, duration: .5 }); next(); } }).to(S, { ph: to, duration: .9, ease: 'power3.out' }); S.vel = 0; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up);

  let sc = 0;
  stage.add({ el, group: root, resize: layout, toggle(on) { on ? tl?.play() : tl?.pause(); },
    update(t, dt, r) {
      const I = S.intro, oy = r.top; S.mx = lerp(S.mx, S.tx, .06); S.my = lerp(S.my, S.ty, .06); const sh = clamp(-oy / (r.height - H || 1)); sc = lerp(sc, sh, .25); const z = sc * sc;
      const X = x => stage.x(x), top = Math.max(oy, -(r.height - H)), Y = y => stage.y(y + (oy < 0 ? Math.min(0, oy + r.height - H) : oy));
      const k = K * (1 + z * 3.4), px = cx + S.mx * 7, py = cy + S.my * 5 + (1 - I) * H * .75 + Math.sin(t * .8) * 3 * (1 - sc) + sc * H * .02;
      rig.position.set(X(px), Y(py), 0); rig.scale.setScalar(k); rig.rotation.z = (1 - I) * .10 + Math.sin(t * .55) * .0035; phone.rotation.y = S.mx * .035; phone.rotation.x = S.my * .03; hands.position.x = PLATE.w / 2 - PLATE.cx - S.mx * 1.2;
      const pu = phone.userData.u; pu.tilt.value.set(S.mx, S.my);
      // ring of light
      const hr = (port ? Math.min(W * .47, H * .262) : H * .352) * (1 + z * 2.6); ha.position.set(X(cx - S.mx * 10), Y(cy - H * (port ? .035 : .004)), -60); ha.scale.setScalar(hr * 1.9); const hu = ha.material.uniforms; hu.t.value = t; hu.e.value = (.80 + S.flash * .5 + Math.sin(t * 1.7) * .03) * (1 - ss(.55, 1, sc)); hu.open.value = S.halo;
      // track
      const tilt = TILT + S.my * .05, roll = ROLL + S.mx * .03, ey = cy + H * .012 - raise, R = Rx * (1 + z * 1.6) * lerp(1.7, 1, I);
      for (const [m, f] of [[t0, 0], [t1, 1]]) { m.position.set(X(cx), Y(ey), 0); m.rotation.set(tilt, 0, 0); m.rotation.order = 'ZXY'; m.rotation.z = roll; m.scale.setScalar(R); const u = m.material.uniforms; u.t.value = t; u.ph.value = -Math.PI / 2 - S.ph + SLOT * .5; u.e.value = (f ? 1 : .62) * I * (1 - ss(.3, .7, sc)) * (.85 + S.flash * .8); }
      // coins
      const dp = stage.dpr, cr = size(); let fl = 0, near = null, nd = 9;
      for (const c of coins) {
        const a = ang(c), sa = Math.sin(a), ca = Math.cos(a); // ca: 1 in front, -1 behind
        if (c.last !== undefined && c.last > 2.2 && a < -2.2) { c.pair = (c.pair + N) % PAIRS.length; c.set(...PAIRS[c.pair]); }
        if (c.last !== undefined && !S.drag && c.last < 0 && a >= 0 && a < 1) { sound.pluck(.9); sound.coin(); } c.last = a;
        q.set(sa * R, -ca * R, 0).applyEuler(t1.rotation); const front = ca > 0, cen = Math.exp(-Math.pow(a / .42, 2)); c.visible = I > .05;
        c.position.set(X(cx) + q.x, Y(ey) + q.y, (q.z) + cen * 40); const s = cr * (1 + cen * .34) * (1 + z * .8); c.scale.setScalar(s); c.renderOrder = front ? 30 + Math.round(ca * 20) : 3 + Math.round((ca + 1) * 10);
        c.rotation.set(-.20 + S.my * .12 + Math.sin(t * .9 + c.slot) * .06, clamp(sa * .85, -.8, .8) + (S.drag ? 0 : ss(-.5, .5, a) * TAU) + Math.sin(t * .6 + c.slot * 2) * .10, .10 * sa + .05);
        const u = c.userData.u; u.uDim.value = lerp(.34, 1, ss(-1, .55, ca)) * (1 - ss(.35, .75, sc)); const g = Math.exp(-Math.pow(a / .20, 2)); u.uGlow.value = g * 1.1; if (g > fl) { fl = g; } if (front && Math.abs(a) < nd) { nd = Math.abs(a); near = c; }
        // each pixel of the coin asks which side of the blade it is on; behind the phone the answer is simply left or right
        const n = q.set(.955, -.297, 0), f = c.position.z / (stage.camera.position.z - c.position.z), sx = (cx) * dp, sy = (stage.h - ey - top * 0 - (oy < 0 ? Math.min(0, oy + r.height - H) : oy)) * dp; u.uSeam.value.set(n.x, n.y, front ? n.x * sx + n.y * sy : (a > 0 ? -1e6 : 1e6)); u.uTime.value = t;
      }
      S.flash = Math.max(S.flash * Math.exp(-dt * 5), fl); bl.position.set(X(cx), Y(ey), 90); bl.rotation.z = -.301; bl.scale.set(cr * 3.6, cr * 2.5 + S.flash * cr * .8, 1); bl.material.uniforms.e.value = fl * .95 * (1 - sc);
      pu.flash.value = fl * .16; pu.on.value = lerp(.25, 1, ss(.6, 1, I));
      // light on the hands follows what is really there: the ring, the screen, the coin going by
      const u = hands.userData.u; u.th.value.set(S.th * 30, S.th * -5); u.kw.value = (.72 + S.flash * .5) * (.4 + .6 * I); u.kc.value = (.86 + S.flash * .5) * (.4 + .6 * I); u.amb.value = .62; u.scr.value = .5; if (near) { u.lp.value.copy(near.position).add(q.set(0, 10, 130)); u.lr.value = cr * 3.2; u.li.value = .30 + fl * .9; u.lc.value.set(near.last < 0 ? '#ffb98f' : '#a9c0ff'); u.sh.value.set(near.position.x, near.position.y - cr * .5, cr * 1.5, .55 * ss(1.1, .4, nd)); }
      du.position.set(X(W / 2), Y(H / 2), 0); du.material.uniforms.sz.value.set(W * .55, H * .55, 260); du.material.uniforms.t.value = t; du.material.uniforms.k.value = dp * 1.5; du.material.uniforms.e.value = I * (1 - sc);
      // words
      const wa = w1 * lerp(1, .80, S.wide), wb = w2 * lerp(.80, 1, S.wide); T1.style.fontVariationSettings = `"wdth" ${wa.toFixed(1)},"wght" 850`; (port ? T3 : T2).style.fontVariationSettings = `"wdth" ${wb.toFixed(1)},"wght" 850`;
      const out = sc * W * .5 + (1 - I) * W * .3; T1.style.transform = `translate3d(${(-out - S.mx * 14).toFixed(1)}px,0,0)`; (port ? T3 : T2).style.transform = `translate3d(${(out - S.mx * 14).toFixed(1)}px,0,0)`; type.style.opacity = (I * (1 - ss(.35, .8, sc))).toFixed(3); ui.style.opacity = (ss(.55, 1, I) * (1 - ss(.08, .4, sc))).toFixed(3); ui.style.visibility = sc > .5 ? 'hidden' : ''; if (light) light.style.opacity = (I * (1 - ss(.6, 1, sc))).toFixed(3);
      app.set({ k: S.k, done: S.done, flip: S.flip }); const mn = new Date().getMinutes(); if (mn !== S.mn) { S.mn = mn; app.S.dirty = true; } if (stage.ok && (S.fr = (S.fr || 0) + 1) % 2 === 0 && app.draw()) phone.userData.tx.needsUpdate = true;
    } });

  return { S, app, coins, pose(p = 0) { tl?.kill(); first?.kill(); S.intro = 1; S.halo = 1; S.ph = -p * SLOT; }, start() {
    if (calm) { S.intro = S.halo = 1; return; }
    first = gsap.timeline().to(S, { halo: 1, duration: 1.4, ease: 'power2.inOut' }).to(S, { intro: 1, duration: 1.7, ease: 'expo.out' }, .35).call(next, null, 1.5);
  } };
}
