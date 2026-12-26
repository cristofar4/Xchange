// Safety: the messages people really get, over a face that has heard them all. Close them and they are gone.
import { $, $$, calm, near } from '../lib/util.js';
import { sound } from '../lib/sound.js';
const MSG = [ // who, what, and where it sits: x y on a desktop, x y on a phone, tilt
  ['Support team', 'Your account is locked! Send me the code we just texted you.', 7, 19, 4, 15.5, -2],
  ['FINAL WARNING', 'Your coins will be deleted in 10 minutes unless you reply with your PIN.', 69, 14, 40, 23.5, 1.5],
  ['A very kind stranger', 'Send me one coin and I send back two. Guaranteed. Today only.', 3.5, 40, 3, 56, 2],
  ['Prize desk', 'Congratulations!!! You won 2 BTC. Pay a small fee to collect it.', 73, 36, 39, 63, -1.5],
  ['“Xchange” help', 'It’s really us, promise. Now read me your twelve words.', 9, 60, 4, 70.5, -1],
  ['New number', 'Mum, I dropped my phone in the sink. Can you send the money here?', 66, 57, 37, 77.5, 2] ];
const NOISE = [['System', 'Click here to verify.', 28, 11, 190], ['Bank??', 'Urgent: act now', 58, 32, 170], ['Agent 42', 'Hello dear', 24, 41, 160], ['Refund', 'We owe you $4,000', 60, 58, 200], ['Admin', 'Your PIN please', 31, 62, 170], ['Lottery', 'You are number 1', 86, 32, 180], ['Friend', 'is this you in this video', -4, 36, 200]];
const FONT = { 0: '01110 10001 10011 10101 11001 10001 01110', t: '0100 0100 1110 0100 0100 0101 0010', i: '010 000 110 010 010 010 111', m: '00000 00000 11010 10101 10101 10101 10101', e: '0000 0000 0110 1001 1111 1000 0111', s: '0000 0000 0111 1000 0110 0001 1110' };
export function safe(ctx) {
  const el = $('#safe'), front = $('.wins.front', el), back_ = $('.wins.back', el), count = $('.count', el), face = $('.face1', el), px = $('.px', el);
  front.innerHTML = MSG.map(([a, b, x, y, xm, ym, r], i) => `<div class="win shut" style="--x:${x}%;--y:${y}%;--xm:${xm}%;--ym:${ym}%;--r:${r}deg"><header>${a}<button type="button" aria-label="Close the message from ${a.replace(/[“”]/g, '')}">✕</button></header><p>${b}</p></div>`).join(''); back_.innerHTML = NOISE.map(([a, b, x, y, w]) => `<div class="win" style="--x:${x}%;--y:${y}%;--w:${w}px;--wm:${w * .7}px"><header>${a}</header><p>${b}</p></div>`).join('');
  const wins = $$('.win', front); let left = wins.length, timer = 0, rounds = 0;
  const tell = () => { count.textContent = left === wins.length ? rounds ? 'They always come back. So does the answer.' : 'Six messages. Close them all.' : left ? `${['', 'One', 'Two', 'Three', 'Four', 'Five'][left]} to go` : 'None of them were us.'; };
  const open = () => { left = wins.length; wins.forEach((w, i) => setTimeout(() => { w.classList.remove('shut'); w.inert = false; if (i % 2 === 0) sound.tick(); }, calm ? 0 : i * 170)); tell(); }; wins.forEach(w => { w.inert = true; $('button', w).onclick = () => { if (w.classList.contains('shut')) return; w.classList.add('shut'); const n = wins[(wins.indexOf(w) + 1) % wins.length]; w.inert = true; left--; sound.thud(); tell(); if (left) (wins.find(q => !q.classList.contains('shut') && wins.indexOf(q) > wins.indexOf(w)) || wins.find(q => !q.classList.contains('shut')) || n).querySelector('button').focus({ preventScroll: true }); else { clearTimeout(timer); timer = setTimeout(() => { rounds++; open(); }, 9000); } }; }); tell();
  let seen = false; near($('.poster', el), v => { if (v && !seen) { seen = true; open(); } }, '-28%');
  // the big zero, set in squares that fly together
  let x = 0; const dots = []; for (const c of '0 times') { if (c === ' ') { x += 3; continue; } const g = FONT[c].split(' '); g.forEach((row, y) => [...row].forEach((b, k) => { if (b === '1') dots.push([x + k, y]); })); x += g[0].length + 1; } px.setAttribute('viewBox', `0 0 ${x - 1} 7`); px.innerHTML = dots.map(([a, b]) => `<rect x="${a + .04}" y="${b + .04}" width=".92" height=".92" style="--dx:${((Math.random() - .5) * 26).toFixed(1)}px;--dy:${((Math.random() - .3) * 16).toFixed(1)}px;--dl:${(a * 18 + Math.random() * 380) | 0}ms"/>`).join(''); near(px, v => v && px.classList.add('in'), '-6%');
  if (calm) return; let q = 0; ctx.loop(el, (t, dt) => { const b = el.getBoundingClientRect(), k = -b.top / innerHeight; q += ((ctx.mx || 0) - q) * Math.min(1, dt * 4); face.style.transform = `translate(calc(-50% + ${(q * -10).toFixed(1)}px),${(k * 5).toFixed(2)}%)`; back_.style.transform = `translate(${(q * 14).toFixed(1)}px,${(k * -46).toFixed(1)}px)`; front.style.transform = `translate(${(q * 26).toFixed(1)}px,${(k * -92).toFixed(1)}px)`; });
}
export function pass() {
  const s = $('.streaks'), C = ['#ff2d8d', '#7a2bff', '#ffb3ea', '#b13cff', '#4b5bff', '#ff6a3d']; s.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="--y:${(i * 37 % 100)}%;--h:${2 + i * 7 % 13}px;--w:${28 + i * 13 % 46}vw;--c:${C[i % 6]};--t:${(2.6 + i * 1.7 % 4.4).toFixed(1)}s;--d:-${(i * 1.3 % 7).toFixed(1)}s"></i>`).join('');
}
