// The opening shot. The same cards are an arc, then a ring of screens around you, then two rows of
// doors with a hand reaching out of each side. Scrolling is the camera.
import * as THREE from 'three';
import { stage } from '../gl/stage.js';
import { COINS, IDS } from '../coins.js';
import { arts, advert, board, note, paper, makeCard, mirror } from '../gl/cards.js';
import { horizon, floor, figure, hand, dots } from '../gl/world.js';
import { lavaCoin, halo, embers, GLOW } from '../gl/lavacoin.js';
import { feed } from '../lib/feed.js';
import { $, lerp, clamp, ss, damp, mod, calm, touch } from '../lib/util.js';

const white = new THREE.Color('#fff'), tmpC = new THREE.Color(), D2R = Math.PI / 180, V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), out = x => 1 - (1 - x) ** 3, io = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
const TIERS = [
  { r: 2.6, y: .98, w: 1.36, h: .9, lean: -.3, turn: .2, list: ['b:btc', 'a:eth', 'b:sol', 'a:usdc', 'b:xrp', 'a:doge', 'b:ada', 'a:link'] },
  { r: 4.6, y: 2.5, w: 2.3, h: 1.52, lean: -.12, turn: .05, list: ['a:btc', 'a:sol', 'b:eth', 'a:ltc', 'a:avax', 'a:bnb', 'b:doge', 'a:usdt', 'a:ada', 'a:xrp'] },
  { r: 7.5, y: 4.85, w: 3.55, h: 2.36, lean: .04, turn: .28, list: ['n:0.1%|one flat fee,|already in the number', 'A:eth', 'b:usdt', 'A:sol', 'n:24/7|open when|you are', 'A:btc', 'b:link', 'A:avax', 'n:No codes|we never ask|for one', 'A:usdt', 'b:bnb', 'A:doge'] },
];
export const P = { fan: 0, ring: 1.95, swap: 4.55, end: 5.25 }; // where each scene rests, in screens

export async function journey(ctx) {
  const el = $('.journey'), ui = { hero: $('.hero', el), ring: $('.ring', el), deal: $('.deal', el), spot: $('.fan .spot', el), fan: $('.fan', el), doors: $('.doorway', el) };
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(46, 1, .05, 200), ok = stage.ok; const an = ok ? Math.min(8, stage.renderer.capabilities.getMaxAnisotropy()) : 1;
  const tex = ok ? await arts(Math.min(innerWidth, innerHeight) * devicePixelRatio > 1300 || innerWidth > 900 ? './art/' : './art/s/', an) : {}, labs = {}, boards = {}; if (ok) IDS.forEach(id => { labs[id] = paper(advert(id), an); const c = board(id); boards[id] = { c, t: paper(c, an) }; });
  const cards = []; let seed = 0; const world = new THREE.Group(), mirrors = new THREE.Group(); scene.add(mirrors, world);
  TIERS.forEach((T, k) => T.list.forEach((s, j) => { const [kind, rest] = [s[0], s.slice(2)], [big, ...sm] = rest.split('|'), m = makeCard(kind === 'b' ? { lab: boards[rest]?.t, seed: seed += .37 } : kind === 'n' ? { lab: ok ? paper(note(big, sm.join('|')), an) : null, seed: seed += .37 } : { art: tex[rest], lab: labs[rest], seed: seed += .37 }); const r = mirror(m); world.add(m); mirrors.add(r); r.renderOrder = 10; cards.push({ k, j, T, id: kind === 'n' ? null : rest, kind, m, r, u: m.userData.u, ru: r.userData.u, late: ((j * 7 + k * 5) % 11) / 11, pos: V(0, 0, 0), q: Q() }); }));
  const deck = IDS.map(id => cards.find(c => c.kind === 'a' && c.id === id)); deck.forEach((c, i) => { c.i = i; });
  const L = ['btc', 'sol', 'doge', 'link'], Rr = ['eth', 'usdt', 'bnb', 'avax']; [L, Rr].forEach((a, s) => a.forEach((id, n) => { const c = deck[IDS.indexOf(id)]; c.side = s ? 1 : -1; c.n = n; }));
  const sky = horizon(), ground = floor(), wave = dots(touch ? 70 : 110, 30); scene.add(sky, ground, wave); const man = ok ? await figure() : new THREE.Group(); scene.add(man);
  const TL = new THREE.TextureLoader(), hands = []; if (ok) for (const [f, d] of [['give', 1], ['get', -1]]) { const t = await TL.loadAsync(`./img/hand-${f}.webp`); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; const h = hand(t); h.userData.u.dir.value = d; h.userData.ratio = t.image.width / t.image.height; h.renderOrder = 60; scene.add(h); hands.push(h); }

  // without WebGL the arc is five pictures, and the ring and the doors are stills of themselves
  const flat = ok ? null : (() => { const b = document.createElement('div'); b.className = 'flatfan'; b.innerHTML = [-2, -1, 0, 1, 2].map(i => `<img style="--i:${i}" width="512" height="512" alt="">`).join(''); ui.fan.prepend(b); return [...b.children]; })();
  const coin = ok ? await lavaCoin('btc', 'eth') : null, glow = halo(), fire = embers(touch ? 36 : 70); if (coin) { glow.renderOrder = 56; coin.renderOrder = 62; fire.renderOrder = 64; scene.add(glow, coin, fire); }
  const S = { p: 0, f: 0, ft: 0, idle: 0, spin: 0, vs: 0, mx: 0, my: 0, tx: 0, ty: 0, W: 1, H: 1, fan: null, door: null, flip: [0, 0], turn: 0, spun: 0, heat: 0, reach: 0, give: 'btc', get: 'eth', intro: calm ? 1 : 0 };
  const K0 = { p: V(0, 3, 14), t: V(0, 3, 0), f: 40 }, cam = { p: V(0, 0, 0), t: V(0, 0, 0), f: 40 };
  const q1 = Q(), q2 = Q(), v1 = V(0, 0, 0), v2 = V(0, 0, 0), m4 = new THREE.Matrix4(), flipM = new THREE.Matrix4().makeScale(1, -1, 1);

  function resize(W, H) {
    S.W = W; S.H = H; camera.aspect = W / H; const port = S.port = W / H < .8, box = el.querySelector('.pin').getBoundingClientRect(), rel = e => { const r = e.getBoundingClientRect(), k = e.offsetParent ? 1 : 0; return { x: r.left + r.width / 2, y: r.top - box.top + r.height / 2, w: r.width, h: r.height, k }; };
    S.fan = rel(ui.spot); S.door = rel(ui.doors);
    const a = W / H; S.K1 = port ? { p: V(0, 9.4, 9.2), t: V(0, 1.15, -.9), f: 58 } : { p: V(0, 7.6, 8.3), t: V(0, 1.75, -1.1), f: clamp(56 - (a - 1.2) * 6, 46, 58) };
    S.K2 = { p: V(0, 3.1, 5.2), t: V(0, 1.7, -2), f: port ? 58 : 50 }; S.K3 = { p: V(0, 1.7, 1.6), t: V(0, 1.7, -8), f: 42 };
    const u = sky.userData.u; u.px.value.set(W, H); u.cell.value = port ? 20 : 27; u.top.value = port ? .30 : .36; u.sun.value.set(S.fan.x / W, 1 - S.fan.y / H, S.fan.h / H * 1.15); wave.userData.u.k.value = stage.dpr * (port ? 1.5 : 1.9);
  }
  const STEP = () => (S.port ? 13.2 : 13) * D2R, ARC = () => S.port ? 3.62 : 4.15;
  // ---------- where a card is in each of the three pictures ----------
  const fanAt = (c, o) => { // an arc, card c.i steps from the middle
    const F = S.fan, D = 7, s = 2 * D * Math.tan(K0.f * D2R / 2) / S.H, a = mod(c.i - S.f + 6, 12) - 6, step = STEP(), th = a * step, R = F.h * ARC(), near = Math.exp(-a * a * 1.7), sc = lerp(.86, 1.06, near); const px = F.x - S.W / 2 + Math.sin(th) * R, py = S.H / 2 - F.y + (Math.cos(th) - 1) * R; const rise = S.intro < 1 ? (1 - out(clamp(S.intro * 1.9 - Math.abs(a) * .13))) : 0;
    o.pos.set(px * s, K0.p.y + (py - rise * F.h * 1.9) * s, K0.p.z - D + near * .25 - Math.abs(a) * .05); o.q.setFromAxisAngle(Z, -th + rise * .5 * Math.sign(a || 1)).multiply(q1.setFromAxisAngle(Y, clamp(-a * 5, -26, 26) * D2R + S.mx * .16)).multiply(q2.setFromAxisAngle(X, S.my * .10)); o.w = F.w * s * sc; o.h = F.h * s * sc; o.bend = .10; o.show = clamp((5.2 - Math.abs(a)) * 1.6) * (S.intro < 1 ? clamp(S.intro * 4 - Math.abs(a) * .3) : 1); o.hot = near; o.dim = lerp(.82, 1.04, near); o.words = 0; o.blur = Math.max(0, Math.abs(a) - 2.4) * .7; o.rad = .115 * o.w; o.z = 40 - Math.round(Math.abs(a) * 3); return o;
  };
  const ringAt = (c, o, away) => { // three tiers of screens
    const { T, j, k } = c, n = T.list.length, dir = k % 2 ? -1 : 1, ph = (j / n) * Math.PI * 2 + T.turn + S.spin * dir * [1, .7, .42][k], r = T.r * (1 + away * .9); o.pos.set(Math.sin(ph) * r, T.y + away * (k + .4) * 1.6, -Math.cos(ph) * r); o.q.setFromAxisAngle(Y, -ph).multiply(q1.setFromAxisAngle(X, T.lean)); o.w = T.w; o.h = T.h; o.bend = T.w / T.r; o.show = 1 - away; o.hot = 0; const d = o.pos.distanceTo(cam.p); o.dim = clamp(1.12 - .035 * Math.max(0, d - 9)) * lerp(1, .42, ss(.6, 3.2, o.pos.z)); o.words = 1; o.blur = clamp((7.2 - d) * .55, 0, 2.6); o.rad = .05 * T.h; o.z = 24 + k; return o;
  };
  const doorAt = (c, o) => { // tall doors either side of the gap
    const d = S.door, D = 5, K = S.K3, s = 2 * D * Math.tan(K.f * D2R / 2) / S.H, port = S.port, h = d.h * s * (port ? .90 : .82), w = h * (port ? .52 : .50), ang = (port ? 60 : 57) * D2R, gap = d.w * s * (port ? .27 : .19), pitch = w * Math.cos(ang) * (port ? 1.7 : 1.95); const f = c.n === 0 ? S.flip[c.side < 0 ? 0 : 1] : 0, x = c.side * (gap + w * Math.cos(ang) / 2 + c.n * pitch), y = K.p.y + (S.H / 2 - d.y) * s;
    o.pos.set(x, y, K.p.z - D - c.n * .04); o.q.setFromAxisAngle(Y, c.side * -1 * (ang + (Math.PI / 2 - ang) * f) + S.mx * .05); o.w = w; o.h = h; o.bend = 0; o.show = 1 - clamp(c.n - 2.2); o.hot = 0; o.dim = 1 - c.n * .17; o.words = 0; o.blur = c.n * .5; o.rad = .004; o.z = 24 - c.n; return o;
  };
  const A = { pos: V(0, 0, 0), q: Q() }, B = { pos: V(0, 0, 0), q: Q() }, N = ['w', 'h', 'bend', 'show', 'hot', 'dim', 'words', 'blur', 'rad'];
  const blend = (a, b, t, arc) => { a.pos.lerp(b.pos, t); a.pos.y += Math.sin(t * Math.PI) * arc; a.q.slerp(b.q, t); for (const k of N) a[k] = lerp(a[k], b[k], t); a.z = t > .5 ? b.z : a.z; return a; };
  const shot = (a, b, t) => { cam.p.lerpVectors(a.p, b.p, t); cam.t.lerpVectors(a.t, b.t, t); cam.f = lerp(a.f, b.f, t); };

  function update(t, dt, r) {
    const raw = clamp(-r.top / S.H, 0, P.end + 1), p = S.p = calm ? raw < 1 ? 0 : raw < 3.2 ? P.ring : P.swap : raw, e1 = clamp((p - .1) / 1.35), e2 = clamp((p - 2.75) / 1.45), W = S.W, H = S.H; S.mx = damp(S.mx, S.tx, 5, dt); S.my = damp(S.my, S.ty, 5, dt);
    if (S.intro < 1 && ctx.opened) S.intro = Math.min(1, S.intro + dt / 1.7);
    // the arc turns by itself, one coin at a time, until somebody takes hold of it
    if (!S.hold && e1 < .02 && S.intro >= 1) { S.idle += dt; if (S.idle > 3.4 && !calm) { S.idle = 0; S.ft = Math.round(S.ft) + 1; } } S.f = S.hold ? S.f : damp(S.f, S.ft, 5.2, dt); if (e1 < .3) ctx.tags?.(t, S, STEP(), ARC()); const now = mod(Math.round(S.f), 12); if (now !== S.now) { const was = S.now; S.now = now; flat?.forEach((e, i) => { e.src = `./art/s/${IDS[mod(now + i - 2, 12)]}.webp`; }); ctx.onFan?.(IDS[now], IDS[was ?? mod(now - 1, 12)]); }
    S.vs = damp(S.vs, calm ? 0 : .045, 1.6, dt); S.spin += S.vs * dt + (p - (S.lp ?? p)) * .5; S.lp = p;
    const k1 = io(clamp(e1)), k2 = e2;
    if (e2 <= 0) { shot(K0, S.K1, io(clamp(e1 * 1.06))); const w = Math.sin(e1 * Math.PI); cam.p.y += w * 1.2; } else { const a = clamp(k2 / .55), b = clamp((k2 - .45) / .55); shot(S.K1, S.K2, io(a)); const c = { p: cam.p.clone(), t: cam.t.clone(), f: cam.f }; shot(c, S.K3, io(b)); }
    const sway = ss(.6, 1.4, p) * (1 - ss(2.7, 3.4, p)); camera.position.copy(cam.p).add(v1.set(S.mx * 1.1 * sway, -S.my * .5 * sway, 0)); camera.fov = cam.f; camera.updateProjectionMatrix(); camera.lookAt(cam.t);
    const away = io(clamp(k2 * 1.25));
    for (const c of cards) {
      let g; if (e2 <= 0) { const d = c.i !== undefined ? .24 * Math.abs(mod(c.i - S.f + 6, 12) - 6) / 6 : .12 + c.late * .3, tt = io(clamp((e1 * 1.42 - d) / 1.05));
        if (c.i !== undefined) g = blend(fanAt(c, A), ringAt(c, B, 0), tt, .9); else { g = ringAt(c, A, 0); const m = 1 - out(clamp((e1 * 1.5 - .45 - c.late * .4) / .75)); g.pos.multiplyScalar(1 + m * .9); g.pos.y += m * 2.2; g.show *= 1 - m; } }
      else if (c.side) { const tt = io(clamp(k2 * 1.35 - .18 - c.n * .055)); g = blend(ringAt(c, A, 0), doorAt(c, B), tt, .35); }
      else { g = ringAt(c, A, away); g.show *= g.show; }
      if (!(c.i !== undefined && e2 <= 0)) g.show *= ss(1.5, 3.3, g.pos.distanceTo(cam.p)); const m = c.m, u = c.u; m.visible = g.show > .004; if (!m.visible) { c.r.visible = false; continue; }
      m.position.copy(g.pos); m.quaternion.copy(g.q); u.size.value.set(g.w, g.h); u.bend.value = g.bend; u.show.value = g.show; u.hot.value = g.hot; u.dim.value = g.dim; u.blur.value = g.blur; u.rad.value = Math.min(g.rad, g.h * .49); u.pad.value = g.hot > .01 ? g.h * .34 : 0; u.line.value = lerp(.0045, .0125, g.hot) * g.h; if (c.kind !== 'b' && c.kind !== 'n') u.words.value = g.words; u.t.value = t; m.renderOrder = g.z;
      const fl = ground.userData.u.e.value; c.r.visible = ok && fl > .02 && c.k < 2; if (c.r.visible) { m.updateMatrix(); c.r.matrix.multiplyMatrices(flipM, m.matrix); c.ru.mir.value = .34 * fl * (c.k ? .6 : 1) * (1 - k2); }
    }
    const fl = ss(.3, .9, e1) * (1 - ss(.55, .95, k2)), G = ground.userData.u; G.e.value = fl; G.t.value = t; ground.visible = fl > .01; const mu = man.userData.u; if (mu) { mu.e.value = fl * ss(1.5, 2.6, cam.p.distanceTo(v2.set(0, 1.4, 0))); mu.t.value = t; man.visible = mu.e.value > .01; }
    const s = sky.userData.u; s.t.value = t; s.e.value = 1 - ss(.30, .80, e1); s.up.value = ss(0, .62, e1) * 1.15; sky.visible = s.e.value > .005; s.m.value.set(.5 + S.mx * .5, .5 - S.my * .5);
    const w = wave.userData.u; w.e.value = ss(.7, 1, k2) * .9; w.t.value = t; wave.visible = w.e.value > .01; if (wave.visible) { const D = 4.2, sc = 2 * D * Math.tan(S.K3.f * D2R / 2) / H; wave.position.set(0, S.K3.p.y - H * .40 * sc, S.K3.p.z - D); w.wide.value = W * sc * .8; }
    reach(t, dt, k2);
    // the words that lie over the picture
    const set = (e, a, y) => { e.style.opacity = a.toFixed(3); e.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`; e.style.visibility = a < .01 ? 'hidden' : 'visible'; }; set(ui.hero, 1 - ss(.05, .5, p), -p * H * .34); set(ui.ring, ss(1.15, 1.6, p) * (1 - ss(2.75, 3.1, p)), (1 - ss(1.15, 1.7, p)) * 60 - ss(2.7, 3.2, p) * 60); set(ui.deal, ss(3.75, 4.2, p), (1 - ss(3.75, 4.3, p)) * 70); ctx.at?.(p);
  }
  function reach(t, dt, k2) {
    if (!coin) return; const e = ss(.62, 1, k2), on = e > .005; coin.visible = glow.visible = fire.visible = on; hands.forEach(h => h.visible = on); if (!on) return;
    const d = S.door, D = 4.8, K = S.K3, s = 2 * D * Math.tan(K.f * D2R / 2) / S.H, z = K.p.z - D, cy = K.p.y + (S.H / 2 - d.y) * s, port = S.port, R = d.h * s * (port ? .10 : .155), first = cards.find(c => c.side === -1 && c.n === 0), door = first ? Math.abs(first.m.position.x) * D / 5 : 1, half = first ? first.u.size.value.x * .27 : .3;
    hands.forEach((h, i) => { const u = h.userData.u, side = i ? 1 : -1, w = d.w * s * (port ? .52 : .29), hh = w / h.userData.ratio, tip = R * (port ? 1.05 : 1.1), off = (1 - e) * w * .5 + Math.sin(t * .7 + i * 2) * w * .010 - S.reach * R * .55; h.scale.set(w, hh, 1); h.position.set(side * (tip + w / 2 + off), cy + (i ? -hh * .06 : hh * .10) + Math.sin(t * .9 + i) * hh * .018, z);
      u.show.value = ss(0, .5, e); u.key.value.set(side * .8, .55, .35); u.kc.value.set(i ? '#7a5bff' : '#ff3d9a'); u.fill.value.set(i ? '#4f7bff' : '#a04dff'); u.lp.value.set(0, cy, z + .3); u.lc.value.set(GLOW[i ? S.get : S.give]).lerp(white, .5); u.lr.value = R * 2.1; u.li.value = 1.2 + S.heat * 1.6 + .16 * Math.sin(t * 3.1) * Math.sin(t * 1.7); const far = 1 - (door - tip - off) / w; u.cut.value.set(clamp(far - half / w * .5, 0, .8), Math.max(.08, half / w * 1.5)); });
    S.turn += dt * (calm ? 0 : .55); const a = S.turn + S.spun * Math.PI, u = coin.userData.u; coin.scale.setScalar(R * ss(.2, 1, e)); coin.position.set(0, cy + Math.sin(t * 1.1) * R * .06, z + .02); coin.rotation.set(.10 + S.my * .22, a + S.mx * .5, .07 * Math.sin(t * .8)); u.t.value = t; u.show.value = ss(.1, .5, e); const edge = 1 - Math.abs(Math.cos(a)); u.heat.value = clamp(S.heat + edge * edge * .55); const front = Math.cos(a) > 0 ? S.give : S.get;
    glow.position.set(0, cy, z - .05); glow.scale.setScalar(R * 7.5); glow.userData.u.c.value.lerp(tmpC.set(GLOW[front]), 1 - Math.exp(-dt * 5)); glow.userData.u.e.value = (.42 + u.heat.value * .5) * e; fire.position.copy(coin.position); const f = fire.userData.u; f.t.value = t; f.r.value = R; f.k.value = stage.dpr * (port ? 1.7 : 2.2); f.e.value = e * (.8 + S.heat); f.c.value.copy(glow.userData.u.c.value);
  }

  // ---------- hands on ----------
  const drag = { on: null, x: 0 }; const pin = $('.pin', el);
  pin.addEventListener('pointerdown', e => { if (e.target.closest('a,button,input,select,label')) return; const f = S.p < .4 && e.clientY > S.fan.y - S.fan.h * .75, r = S.p > 1.1 && S.p < 2.8; if (!f && !r) return; drag.on = f ? 'fan' : 'ring'; drag.x = e.clientX; drag.y = e.clientY; drag.f = S.f; drag.v = 0; drag.moved = 0; if (f) S.hold = true; }, { passive: true });
  addEventListener('pointermove', e => { S.tx = e.clientX / S.W * 2 - 1; S.ty = e.clientY / S.H * 2 - 1; if (!drag.on) return; const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx)); if (drag.on === 'fan') { S.f = drag.f - dx / (S.fan.w * 1.12); S.idle = -3; } else { const v = (e.clientX - (drag.px ?? drag.x)) / S.W * 2.6; S.spin -= v; S.vs = -v * 40; } drag.px = e.clientX; }, { passive: true });
  const up = e => { if (!drag.on) return; if (drag.on === 'fan') { S.hold = false; S.ft = drag.moved > 6 ? Math.round(S.f) : Math.round(S.f) + pickFan(e); } drag.on = null; drag.px = undefined; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const pickFan = e => { if (e.type !== 'pointerup' || Math.abs(e.clientY - S.fan.y) > S.fan.h * 1.6) return 0; const a = Math.asin(clamp((e.clientX - S.fan.x) / (S.fan.h * ARC()), -1, 1)) / STEP(); return Math.round(a); };
  if (touch) addEventListener('deviceorientation', e => { if (e.gamma == null) return; S.tx = clamp(e.gamma / 28, -1, 1); S.ty = clamp((e.beta - 45) / 40, -1, 1); }, { passive: true });
  let due = 0; feed.on(() => { if (!ok || performance.now() < due) return; due = performance.now() + 4000; IDS.forEach(id => { board(id, boards[id].c); boards[id].t.needsUpdate = true; }); });

  const api = stage.add({ el, over: true, scene, camera, update, resize, S, P, step(n) { S.ft = Math.round(S.ft) + n; S.idle = -4; }, hands,
    // the coin goes white hot and turns over while both hands reach in
    melt(over = true) { if (!ok) return; const g = ctx.gsap; g.killTweensOf(S, 'heat,reach'); g.timeline().to(S, { heat: 1.1, reach: 1, duration: .34, ease: 'power2.out' }).to(S, { heat: 0, duration: 1.3, ease: 'power2.inOut' }, .5).to(S, { reach: 0, duration: 1, ease: 'elastic.out(1,.6)' }, .55); if (over) g.to(S, { spun: Math.round(S.spun) + 2, duration: 1.5, ease: 'power3.inOut' }); },
    // a door swings shut on one coin and opens on another
    choose(side, id) { const i = side < 0 ? 0 : 1, c = cards.find(c => c.side === side && c.n === 0); S[i ? 'get' : 'give'] = id; if (!ok) return; api.melt(false); ctx.gsap.delayedCall(.32, () => coin.set(S.give, S.get)); ctx.gsap.killTweensOf(S.flip, i); ctx.gsap.to(S.flip, { [i]: 1, duration: .26, ease: 'power2.in', onComplete() { c.u.art.value = c.ru.art.value = tex[id]; c.u.lab.value = labs[id]; ctx.gsap.to(S.flip, { [i]: 0, duration: .7, ease: 'elastic.out(1,.7)' }); } }); } });
  return api;
}
