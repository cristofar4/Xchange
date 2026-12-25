// All sound is made here, on the spot. Silent until someone asks for it.
let ctx, out, on = false;
const start = () => { if (ctx) return; ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = .5; const c = ctx.createDynamicsCompressor(); out.connect(c); c.connect(ctx.destination); };
const string = (f, len, g, bright = .5) => { // plucked string (Karplus-Strong), rendered once per note
  const sr = ctx.sampleRate, n = Math.floor(sr * len), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), N = Math.round(sr / f), r = new Float32Array(N); for (let i = 0; i < N; i++) r[i] = Math.random() * 2 - 1;
  let p = 0, l = 0; for (let i = 0; i < n; i++) { const v = r[p], w = r[(p + 1) % N]; l = (v + w) * .5 * .9965; r[p] = l * bright + l * (1 - bright); d[i] = v * Math.exp(-i / sr * 1.2); p = (p + 1) % N; }
  const s = ctx.createBufferSource(), a = ctx.createGain(), q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = 3800; s.buffer = b; a.gain.value = g; s.connect(q); q.connect(a); a.connect(out); s.start();
};
const ping = (f, g, t = .5, type = 'sine') => { const o = ctx.createOscillator(), a = ctx.createGain(), n = ctx.currentTime; o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, n); a.gain.linearRampToValueAtTime(g, n + .003); a.gain.exponentialRampToValueAtTime(.0001, n + t); o.connect(a); a.connect(out); o.start(); o.stop(n + t); };
const air = (t, g, f0, f1) => { const n = ctx.sampleRate * t, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n); const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), a = ctx.createGain(); q.type = 'bandpass'; q.Q.value = 1.1; q.frequency.setValueAtTime(f0, ctx.currentTime); q.frequency.exponentialRampToValueAtTime(f1, ctx.currentTime + t); a.gain.value = g; s.buffer = b; s.connect(q); q.connect(a); a.connect(out); s.start(); };
export const sound = {
  get on() { return on; },
  toggle(v = !on) { on = v; if (on) { start(); ctx.resume(); this.pluck(1); } return on; },
  pluck(k = 1) { if (on) { string(98, 1.6, .5 * k); string(147, 1.4, .22 * k); } },
  coin() { if (on) [3140, 4710, 6230].forEach((f, i) => ping(f * (1 + Math.random() * .01), .07 / (i + 1), .5 - i * .12)); },
  tick() { if (on) ping(1900, .03, .04, 'square'); },
  whoosh() { if (on) air(.7, .5, 240, 1900); },
  thud() { if (on) { ping(70, .5, .25); air(.12, .25, 900, 200); } },
};
