// The two pickers that slide up over the app in the film.
import { put } from './gl/sprites.js';
import { COINS } from '../src/coins.js';
import { feed, amount, money } from '../src/lib/feed.js';
const WALLET = [['usdc', 900], ['sol', 14], ['doge', 12000], ['btc', .05], ['xrp', 640], ['bnb', 2.4], ['ltc', 9]], GRID = ['btc', 'sol', 'xrp', 'bnb', 'doge', 'usdt', 'eth', 'usdc', 'ada', 'avax', 'link', 'ltc'];
export function sheets(x, S, { T, D, box, say, W, H }) {
  if (S.mark > 0) { const g = x.createLinearGradient(196, 0, 346, 0); g.addColorStop(0, '#ff2d8d'); g.addColorStop(1, '#b98bff'); x.save(); x.globalAlpha = Math.min(1, S.mark * 3); x.fillStyle = g; x.shadowColor = '#b98bff'; x.shadowBlur = 30; box(346 - 150 * S.mark, 355, 150 * S.mark, 3, 1.5); x.fill(); x.restore(); }
  const s = S.sheet || 0; if (s <= 0) return; const y0 = H - (H - 318) * s; x.fillStyle = `rgba(5,2,12,${.62 * s})`; x.fillRect(0, 0, W, H);
  x.save(); box(0, y0, W, H, 38); x.fillStyle = '#190c36'; x.fill(); const g = x.createLinearGradient(0, y0, W, y0); g.addColorStop(0, S.which ? 'rgba(160,90,255,.15)' : 'rgba(255,70,160,.95)'); g.addColorStop(1, S.which ? 'rgba(170,100,255,.95)' : 'rgba(255,70,160,.15)'); x.strokeStyle = g; x.lineWidth = 1.6; x.stroke(); x.clip();
  x.fillStyle = 'rgba(255,255,255,.3)'; box(W / 2 - 22, y0 + 11, 44, 5, 2.5); x.fill(); D(500, 27); say(S.which ? 'What do you want?' : 'What are you giving?', 24, y0 + 60, '#fff');
  if (!S.which) { x.beginPath(); x.rect(0, y0 + 80, W, H); x.clip(); WALLET.forEach(([id, n], i) => { const y = y0 + 98 + i * 76 - (S.scroll || 0), hit = id === 'btc' ? S.hit || 0 : 0; if (hit) { box(12, y - 6, W - 24, 72, 20); x.fillStyle = `rgba(240,36,132,${.94 * hit})`; x.fill(); } put(x, id, 24, y + 5, 52); D(500, 20.5); say(COINS[id].name, 92, y + 28, '#fff'); T(300, 15); say(id.toUpperCase(), 92, y + 47, 'rgba(255,255,255,.72)'); D(500, 20.5); say(amount(n), W - 26, y + 28, '#fff', 'right'); T(300, 15); say(money(n * feed.price(id)), W - 26, y + 47, 'rgba(255,255,255,.72)', 'right'); }); }
  else GRID.forEach((id, i) => { const c = i % 4, r = Math.floor(i / 4), in_ = Math.min(1, Math.max(0, (S.pop ?? 1) * 2.6 - (c + r * 1.4) * .26)), up = 1 - Math.pow(1 - in_, 3), X = 62 + c * 85.3, y = y0 + 124 + r * 118 + (1 - up) * 46, hit = id === 'eth' ? S.hit || 0 : 0; x.globalAlpha = up; if (hit) { box(X - 40, y - 42, 80, 108, 22); x.fillStyle = `rgba(122,43,255,${.96 * hit})`; x.fill(); } put(x, id, X - 30, y - 30, 60); T(500, 16.5); say(id.toUpperCase(), X, y + 54, '#fff', 'center'); x.globalAlpha = 1; });
  x.restore(); if (S.tap > 0 && S.tap < 1) { x.globalAlpha = 1 - S.tap; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(236, 583, 14 + 60 * S.tap, 0, 7); x.stroke(); x.globalAlpha = 1; }
}
