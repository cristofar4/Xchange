// 0:36  A coin the size of the screen. Somewhere in it is our fee, cut to scale.
import * as THREE from 'three';
import cfg from '../../site.config.js';
import { word, letters } from '../type.js';
import { Cord } from '../cord.js';
import { key, hit, wob, lerp, clamp, ss, E, rad, TAU } from '../keys.js';
import { place, RC, XF, YF, ANG, AT, V0 } from '../roll.js';
import { W, H, D, SC, TALL, rng } from '../studio.js';
const V = (...a) => new THREE.Vector3(...a);
export async function fee(st) {
  const s = st.set({ glow: .16, vig: .22, ca: .4 }), { scene, cam } = s, F = cfg.feePercent, half = Math.PI * F / 100; cam.near = .02; cam.updateProjectionMatrix();
  const bg = s.back(`vec2 q = (v - vec2(.66,.52))*vec2(sz.x/sz.y,1.); float d = length(q); col = mix(vec3(1.,.50,.20), vec3(1.,.30,.055), smoothstep(0.,.45,d)); col = mix(col, vec3(.72,.14,.0), smoothstep(.35,1.25,d)); col = mix(col, vec3(1.,.62,.30), hot); col *= .97 + .05*ns(q*3. + t*.2);`, { hot: { value: 0 } });
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { a: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v = uv*2. - 1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float a; void main(){ gl_FragColor = vec4(.20,.02,0., .62*a*smoothstep(1.,.25,length(v))); }' })); sh.renderOrder = 1; scene.add(sh);
  const coin = s.coin({ a: 'eth', radius: 1 }), cut = s.coin({ a: 'eth', radius: 1 }); coin.renderOrder = 6; cut.renderOrder = 8; coin.userData.u.uCut.value.set(ANG, half, 0); cut.userData.u.uCut.value.set(ANG, half, 1); cut.material.emissive = new THREE.Color('#ffffff'); cut.material.emissiveIntensity = .28;
  const beam = new Cord(scene, 40, { width: 16, core: .06, glow: 1, c0: '#ff7a2a', c1: '#ff9a50', order: 5 }), P = TALL ? 190 : 178, t1 = letters('Find', P, { wght: 850, align: 'l', order: 20 }), t2 = letters('our fee.', P, { wght: 850, align: 'l', order: 20 }); t1.position.set(TALL ? -470 : -868, TALL ? 640 : 40, 20); t2.position.set(TALL ? -470 : -868, (TALL ? 640 : 40) - P * .96, 20); scene.add(t1, t2);
  // the answer, fixed to the lens
  const hud = new THREE.Group(); scene.add(hud); const n = word(`${F}%`, TALL ? 170 : 250, { wght: 850, align: 'r', order: 60 }), th = word('There it is.', TALL ? 60 : 98, { wght: 720, align: 'l', order: 60 }); hud.add(n, th);
  const look = V(), aim = V(), v = V(), T = { zoom: 36.95, land: 37.5, dive: 37.78, end: 38 };
  s.draw = t => {
    place(coin, t); coin.updateMatrixWorld(true); cut.position.copy(coin.position); cut.rotation.copy(coin.rotation); cut.scale.copy(coin.scale); const up = key(t, [37.42, 0], [37.62, 1, 'back']) , lift = .058 * up; v.set(Math.cos(ANG) * lift, Math.sin(ANG) * lift, .004 * up); cut.position.add(v.applyEuler(coin.rotation).multiplyScalar(RC)); sh.position.set(coin.position.x + RC * .12, coin.position.y - RC * .22, -80); sh.scale.set(RC * 1.42, RC * 1.36, 1);
    const p0 = V(Math.cos(ANG) * .2, Math.sin(ANG) * .2, -.02), p1 = V(Math.cos(ANG) * 1.004, Math.sin(ANG) * 1.004, -.02); coin.localToWorld(p0); coin.localToWorld(p1); beam.set(u => [lerp(p0.x, p1.x, u), lerp(p0.y, p1.y, u)], p0.z); beam.u.e.value = lerp(0, 1.2, ss(37.2, 37.5, t)) + 3 * ss(T.dive, T.end, t);
    for (const [g, at] of [[t1, 36.25], [t2, 36.5]]) g.L.forEach(m => { const q = clamp((t - at + .05 - m.i * .012) / .16), e = E.back(q); m.visible = q > 0 && t < 37.35; m.position.set(m.home.x, m.home.y + (1 - e) * -P * .7, 0); m.rotation.z = (1 - q) * .25 * (m.i % 2 ? 1 : -1); m.u.a.value = clamp(q * 2.5); });
    // the crash zoom: turn until the cut stands upright, then keep going
    const k = E.io5(clamp((t - T.zoom) / (T.land - T.zoom))), dv = E.in(clamp((t - T.dive) / (T.end - T.dive))), big = (TALL ? 9 : 13.5) * (1 + .10 * ss(T.land, T.dive, t)), zoom = Math.exp(lerp(lerp(0, Math.log(big), k), Math.log(1500), dv)) * lerp(1.0, 1.03, ss(36.1, 36.95, t)) * (1 + .03 * hit(t, 36, .01, .3)); const ar = lerp(TALL ? .97 : .992, .93, dv); aim.set(Math.cos(ANG) * ar, Math.sin(ANG) * ar, .092); coin.localToWorld(aim); look.set(0, 0, 0).lerp(aim, clamp(E.io(clamp((t - T.zoom) / .34)))); const sh_ = hit(t, 36, .01, .35) * 20 + hit(t, 36.25, .02, .2) * 4 + hit(t, 36.5, .02, .2) * 6, roll = k * (ANG - Math.PI / 2), d = D / zoom, ya = -.10 * k * (1 - dv), pi = .30 * k * (1 - dv); const f = V(Math.sin(ya) * Math.cos(pi), -Math.sin(pi), Math.cos(ya) * Math.cos(pi)); const c = Math.cos(roll), z = Math.sin(roll), fx = f.x * c - f.y * z, fy = f.x * z + f.y * c;
    cam.position.set(look.x + fx * d + Math.sin(t * 97) * sh_, look.y + fy * d + Math.cos(t * 83) * sh_, look.z + f.z * d); cam.up.set(-Math.sin(roll), Math.cos(roll), 0); if (sh_ < .01) cam.lookAt(look); else { v.copy(look); v.x += Math.sin(t * 97) * sh_; v.y += Math.cos(t * 83) * sh_; cam.lookAt(v); } cam.updateMatrixWorld(true);
    hud.position.copy(cam.position); hud.quaternion.copy(cam.quaternion); hud.scale.setScalar(1 / zoom); v.set(0, 0, -1).applyQuaternion(cam.quaternion); hud.position.addScaledVector(v, D / zoom); const q = clamp((t - 37.46) / .14), e = E.back(q), go = 1 + 2.2 * E.in(clamp((t - T.dive) / .16)); n.visible = th.visible = q > 0 && t < 37.95; n.position.set(-(TALL ? 50 : 70) * go - (1 - e) * 200, TALL ? 260 : 150, 0); th.position.set((TALL ? 50 : 80) * go + (1 - clamp((t - 37.58) / .14)) * 200, TALL ? 262 : 154, 0); n.u.a.value = clamp(q * 2); th.u.a.value = clamp((t - 37.58) / .1);
    bg.u.t.value = t; bg.u.hot.value = lerp(0, 1, ss(T.dive, T.end, t)); s.look.foc = [.5, .5, 8 * ss(.6, 1, k) * (1 - dv), .46]; coin.userData.u.uDim.value = lerp(1, .50, k); cut.userData.u.uDim.value = lerp(1, .9, k); s.look.white = .8 * ss(37.88, 38, t) * .4; s.look.ca = .4 + 2.2 * Math.sin(Math.PI * k) * (k < 1 ? 1 : 0) + 1.6 * hit(t, 36, .01, .3) + 2 * dv; s.look.glow = .16 + .5 * dv;
  };
  return s;
}
