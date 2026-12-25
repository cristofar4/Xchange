// The two pickers that slide up over the app in the film.
import { sprite } from '../src/gl/sprites.js';
import { COINS } from '../src/gl/coin.js';
import { feed, amount, money } from '../src/lib/feed.js';
const WALLET = [['usdc', 900], ['sol', 14], ['doge', 12000], ['btc', .05], ['xrp', 640], ['bnb', 2.4], ['ltc', 9]], GRID = ['btc', 'sol', 'xrp', 'bnb', 'doge', 'usdt', 'eth', 'usdc', 'ada', 'avax', 'link', 'ltc'];
export function sheets(x, S, { T, D, box, say, W, H }) {
  const s = S.sheet || 0; if (s <= 0) return; const y0 = H - (H - 318) * s; x.fillStyle = `rgba(3,4,10,${.62 * s})`; x.fillRect(0, 0, W, H);
  x.save(); box(0, y0, W, H, 38); x.fillStyle = '#12142a'; x.fill(); const g = x.createLinearGradient(0, y0, W, y0); g.addColorStop(0, S.which ? 'rgba(70,110,255,.15)' : 'rgba(255,110,50,.9)'); g.addColorStop(1, S.which ? 'rgba(90,130,255,.9)' : 'rgba(255,110,50,.15)'); x.strokeStyle = g; x.lineWidth = 1.6; x.stroke(); x.clip();
  x.fillStyle = 'rgba(255,255,255,.3)'; box(W / 2 - 22, y0 + 11, 44, 5, 2.5); x.fill(); D(760, 24); say(S.which ? 'What do you want?' : 'What are you giving?', 24, y0 + 60, '#fff');
  if (!S.which) { x.beginPath(); x.rect(0, y0 + 80, W, H); x.clip(); WALLET.forEach(([id, n], i) => { const y = y0 + 98 + i * 76 - (S.scroll || 0), hit = id === 'btc' ? S.hit || 0 : 0; if (hit) { box(12, y - 6, W - 24, 72, 20); x.fillStyle = `rgba(255,86,24,${.92 * hit})`; x.fill(); } const im = sprite(id); if (im) x.drawImage(im, 20, y, 60, 60); D(720, 18); say(COINS[id].name, 92, y + 27, '#fff'); T(500, 14); say(id.toUpperCase(), 92, y + 47, 'rgba(255,255,255,.6)'); D(720, 18); say(amount(n), W - 26, y + 27, '#fff', 'right'); T(500, 14); say(money(n * feed.price(id)), W - 26, y + 47, 'rgba(255,255,255,.6)', 'right'); }); }
  else GRID.forEach((id, i) => { const c = i % 4, r = Math.floor(i / 4), X = 62 + c * 85.3, y = y0 + 124 + r * 118, hit = id === 'eth' ? S.hit || 0 : 0; if (hit) { box(X - 40, y - 42, 80, 108, 22); x.fillStyle = `rgba(28,80,255,${.95 * hit})`; x.fill(); } const im = sprite(id); if (im) x.drawImage(im, X - 36, y - 38, 72, 72); T(650, 14.5); say(id.toUpperCase(), X, y + 54, '#fff', 'center'); });
  x.restore(); if (S.tap > 0 && S.tap < 1) { x.globalAlpha = 1 - S.tap; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(236, 583, 14 + 60 * S.tap, 0, 7); x.stroke(); x.globalAlpha = 1; }
}
