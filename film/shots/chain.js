// 0:04  Same place, same size, something else. The pill says "for"; everything round takes its turn behind it.
import * as THREE from 'three';
import { key, hit, lerp, clamp, ss, E, rad } from '../keys.js';
import { W, H, TALL, smear } from '../studio.js';
import { pill, beam, reach, R0 } from '../bits.js';
const C = { vinyl: [.5015, .5003, .2983, 1.5096, 0], iris: [.5014, .4984, .4423, .6665, 0], coffee: [.5159, .5423, .2063, 1.4986, 1], pizza: [.5461, .6358, .3671, .7373, 1], orange: [.6657, .4045, .2663, .9324, 0], ball: [.4415, .5304, .3418, .7499, 1], clock: [.494, .4895, .2917, 1.5098, 0], moon: [.4806, .4847, .282, 1.3317, 0], wheel: [.4443, .5623, .262, 1.4967, 1] };
// when the line crosses the middle, what it leaves behind, and the angle it comes from
export const TURNS = [[4.5, 'vinyl', 0], [5.0, 'iris', 200], [5.5, 'coffee', -28], [6.0, 'orange', 160], [6.25, 'ball', 74], [6.5, 'clock', -8], [6.75, 'pizza', 188], [7.0, 'wheel', -58], [7.25, 'moon', 172], [7.5, 'btc', 14], [7.75, 'eth', 194]];
export async function chain(st) {
  const s = st.set({ vig: .16, glow: .16, grain: .03 }), { scene, cam } = s, tx = {}; for (const k in C) tx[k] = await st.tex(`/film/img/r-${k}.webp`, { wrap: C[k][4] ? THREE.MirroredRepeatWrapping : THREE.ClampToEdgeWrapping });
  // the two coins get their picture taken too
  for (const id of ['btc', 'eth']) { const q = st.set(), b = q.back(id === 'btc' ? 'vec2 q = p/sz.y; float d = length(q); col = mix(vec3(1.,.42,.14), vec3(.42,.07,.0), smoothstep(.2,1.,d));' : 'vec2 q = p/sz.y; float d = length(q); col = mix(vec3(.16,.34,1.), vec3(.015,.04,.36), smoothstep(.2,1.,d));'), c = q.coin({ a: id, radius: R0 * .955 }); c.rotation.set(-.05, .06, 0); st.r.setRenderTarget(null); st.r.render(q.scene, q.cam); const t = new THREE.FramebufferTexture(st.cv.width, st.cv.height); t.colorSpace = THREE.NoColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; st.r.copyFramebufferToTexture(t); tx[id] = t; C[id] = [.5, .5, R0 / W, W / H, 0]; }
  const u = { ta: { value: tx.vinyl }, tb: { value: tx.vinyl }, ca: { value: new THREE.Vector4() }, cb: { value: new THREE.Vector4() }, ln: { value: new THREE.Vector3(1, 0, 0) }, bd: { value: new THREE.Vector3(0, 0, 420) }, z: { value: 1 }, ro: { value: 0 }, R0: { value: R0 }, w: { value: 0 } };
  const bg = s.back(`float cs = cos(ro), sn = sin(ro); vec2 q = vec2(cs*p.x - sn*p.y, sn*p.x + cs*p.y)/(R0*z); float s = dot(p, ln.xy) - ln.z - bd.x*exp(-pow((dot(p, vec2(-ln.y,ln.x)) - bd.y)/bd.z, 2.)); vec3 A = texture2D(ta, vec2(ca.x + q.x*ca.z, 1. - ca.y + q.y*ca.z*ca.w)).rgb, B = texture2D(tb, vec2(cb.x + q.x*cb.z, 1. - cb.y + q.y*cb.z*cb.w)).rgb; float m = clamp(s/(2.*max(w,.5)) + .5, 0., 1.); col = mix(B, A, m); float d = length(q); col = pow(col, vec3(1.10))*1.08; col *= 1. - .42*smoothstep(1.02, 2.5, d); col += mix(vec3(.2,.4,1.), vec3(1.,.4,.12), m)*exp(-abs(s)*.018)*.20;`, u);
  const bm = beam(scene), pl = pill(); scene.add(pl);
  s.draw = t => {
    let i = -1; while (i + 1 < TURNS.length && t >= TURNS[i + 1][0] - .13) i++; const cur = TURNS[Math.max(0, i)], prev = TURNS[Math.max(0, i - 1)], dur = cur[0] < 6 ? .34 : .22, qa = x => E.io(clamp((x - cur[0] + dur * .5) / dur)), q = qa(t), an = rad(cur[2]), nx = Math.cos(an), ny = Math.sin(an), far = reach(nx, ny), d = i <= 0 ? far : lerp(-far, far, q);
    u.ta.value = tx[prev[1]]; u.tb.value = tx[cur[1]]; u.ca.value.set(...C[prev[1]].slice(0, 4)); u.cb.value.set(...C[cur[1]].slice(0, 4)); bg.u.ln.value.set(nx, ny, d); bg.u.bd.value.set(-Math.sin(q * Math.PI) * 90, 0, 460); bm.u.ln.value.copy(bg.u.ln.value); bm.u.bd.value.copy(bg.u.bd.value); bm.u.k.value = i > 0 && q > 0 && q < 1 ? 1 : 0; bg.u.w.value = bm.u.w.value = i > 0 ? smear(x => lerp(-far, far, qa(x)), t) : 0;
    const beat = Math.max(...TURNS.map(x => hit(t, x[0], .05, .28))); u.z.value = 1.0 + .10 * E.in(clamp((t - 4.4) / 3.6)) + .035 * beat; u.ro.value = rad(lerp(5, -13, clamp((t - 4.4) / 3.6))); pl.scale.setScalar(1 + .10 * beat); s.look.ca = .3 + beat * 1.2; s.look.white = 0;
  };
  return s;
}
