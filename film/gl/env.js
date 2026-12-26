import * as THREE from 'three';
// The room the phone's metal frame reflects: magenta from the left (what you give), violet from
// the right (what you get), white from above, dark in the middle so edges read.
export function makeEnv(renderer, { warm = '#ff2d8d', cool = '#6a2bff', k = 1 } = {}) {
  const s = new THREE.Scene(), geo = new THREE.PlaneGeometry(1, 1);
  const card = (w, h, x, y, z, c, i) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.scale.set(w, h, 1); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); return m; };
  s.background = new THREE.Color(0x0b0b12);
  card(9, 12, -11, 1, 5, warm, 5 * k); card(9, 12, 11, 1, 5, cool, 6 * k);           // big side cards
  card(16, 6, 0, 12, 6, '#ffffff', 5.5); card(8, 4.2, 0, 5.2, 13, '#fff6ea', 5.2);     // overhead and front-top
  card(.7, 9, -5.4, 1, 11, '#ffffff', 9); card(.7, 9, 5.4, 1, 11, '#ffffff', 9);      // two thin strips for crisp streaks
  card(20, 5, 0, -11, 4, '#3a2a40', 1.4); card(9, 6, 0, -2.5, 15, '#8d86a0', .55); card(14, 14, 0, 0, -14, '#22202c', 1);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.012).texture; p.dispose(); return t;
}
