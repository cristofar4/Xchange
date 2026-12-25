// Prices. The page ships with a dated set of real daily closes, so it is never empty,
// then switches to the first public source that answers. "live" is only true while real
// ticks are arriving, and changes over 1, 7 and 30 days always come from the same source
// as the price they sit next to.
import days from './days.json';

const IDS = Object.keys(days).filter(k => k !== 'dates');
const subs = new Set(), px = {}, ref = {}, hist = {}, DAY = 864e5;
const ago = (dates, n) => { const t = Date.parse(dates.at(-1)) - n * DAY; let i = 0; dates.forEach((d, k) => { if (Date.parse(d) <= t) i = k; }); return i; };
IDS.forEach(i => { hist[i] = days[i]; px[i] = days[i].at(-1); ref[i] = Object.fromEntries([1, 7, 30].map(n => [n, days[i][ago(days.dates, n)]])); });

let last = 0, mode = 'saved', queued = false;
const tell = () => { if (queued) return; queued = true; setTimeout(() => { queued = false; subs.forEach(f => f()); }, 250); };
const tick = (id, p) => { p = +p; if (!px[id] || !(p > 0)) return; px[id] = p; last = Date.now(); tell(); };
const json = (u, ms = 6000) => fetch(u, { signal: AbortSignal.timeout(ms) }).then(r => { if (!r.ok) throw r.status; return r.json(); });
const history = (id, closes) => { if (closes.length < 31) return; hist[id] = closes; ref[id] = { 1: ref[id][1], 7: closes.at(-8), 30: closes.at(-31) }; tell(); };

const sources = {
  async binance() {
    const ids = IDS.filter(i => i !== 'usdt'), sym = i => i.toUpperCase() + 'USDT', id = s => s.slice(0, -4).toLowerCase(), api = 'https://data-api.binance.vision/api/v3/';
    const r = await json(api + 'ticker/24hr?symbols=' + encodeURIComponent(JSON.stringify(ids.map(sym))));
    r.forEach(t => { ref[id(t.symbol)][1] = +t.openPrice; tick(id(t.symbol), t.lastPrice); });
    ids.forEach(i => json(`${api}klines?symbol=${sym(i)}&interval=1d&limit=60`).then(k => history(i, k.map(c => +c[4]))).catch(() => {}));
    let wait = 2000; const open = () => { const ws = new WebSocket('wss://data-stream.binance.vision/stream?streams=' + ids.map(i => sym(i).toLowerCase() + '@miniTicker').join('/')); ws.onopen = () => { wait = 2000; }; ws.onmessage = e => { const d = JSON.parse(e.data).data; if (d?.s) tick(id(d.s), d.c); }; ws.onclose = () => setTimeout(open, wait = Math.min(wait * 2, 60e3)); }; open();
  },
  async coinbase() {
    const go = async () => { const r = await json('https://api.coinbase.com/v2/exchange-rates?currency=USD'); IDS.forEach(i => { const v = r.data.rates[i.toUpperCase()]; if (v) tick(i, 1 / v); }); };
    await go(); setInterval(() => document.hidden || go().catch(() => {}), 20e3);
    IDS.forEach(i => json(`https://api.exchange.coinbase.com/products/${i.toUpperCase()}-USD/candles?granularity=86400`).then(k => { const c = k.slice(0, 60).map(x => x[4]).reverse(); ref[i][1] = c.at(-2) ?? ref[i][1]; history(i, c); }).catch(() => {}));
  },
  async daily() {
    const at = async d => (await json(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${d}/v1/currencies/usd.min.json`)).usd, iso = n => new Date(Date.now() - n * DAY).toISOString().slice(0, 10);
    const [now, ...past] = await Promise.all(['latest', iso(1), iso(7), iso(30)].map(at)); IDS.forEach(i => { if (!now[i]) return; px[i] = 1 / now[i]; [1, 7, 30].forEach((n, k) => { ref[i][n] = 1 / past[k][i]; }); }); tell();
  },
};

export const feed = {
  ids: IDS, px, hist,
  get mode() { return mode; },
  get live() { return Date.now() - last < 45e3; },
  get asOf() { return days.dates.at(-1); },
  price: id => px[id], rate: (a, b) => px[a] / px[b],
  change: (id, d = 1) => (px[id] / ref[id][d] - 1) * 100,
  on(f) { subs.add(f); return () => subs.delete(f); },
  async start() { for (const [k, go] of Object.entries(sources)) { try { await go(); mode = k; tell(); return k; } catch {} } return mode; },
};

const nf = o => new Intl.NumberFormat('en-US', o), A = nf({ maximumSignificantDigits: 6 }), B = nf({ maximumFractionDigits: 2 }), S = nf({ maximumSignificantDigits: 5 });
export const amount = v => v >= 1000 ? B.format(v) : v >= 1 ? A.format(+v.toFixed(4)) : S.format(v);
export const money = v => '$' + (v >= 1 ? nf({ minimumFractionDigits: 2, maximumFractionDigits: 2 }) : nf({ minimumSignificantDigits: 3, maximumSignificantDigits: 4 })).format(v);
export const signed = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(Math.abs(v) < 9.95 ? 1 : 0) + '%';
