// The edit: which shot, from when, and how it takes over from the one before.
import { studio, Q } from './studio.js';
import { open } from './shots/open.js';
import { chain } from './shots/chain.js';
import { phone } from './shots/phone.js';
import { sea } from './shots/sea.js';
import { sloth } from './shots/sloth.js';
import { glass } from './shots/glass.js';
import { pins } from './shots/pins.js';
import { fee } from './shots/fee.js';
import { end } from './shots/end.js';
import { track } from './roll.js';
const st = await studio(), rad = d => d * Math.PI / 180, want = Q.get('only')?.split(','), from = +(Q.get('from') ?? 0), to = +(Q.get('to') ?? 46);
const list = [
  { name: 'open', at: 0, make: open },
  { name: 'chain', at: 4.5, make: chain, dur: .34, ang: rad(0), bend: -90, ease: 'io' },
  { name: 'phone', at: 8, make: phone },
  { name: 'sea', at: 20, make: sea },
  { name: 'sloth', at: 26, make: sloth, dur: .5, ang: rad(90), bend: 60, ease: 'io' },
  { name: 'glass', at: 30, make: glass },
  { name: 'pins', at: 34, make: pins },
  { name: 'fee', at: 36, make: fee, track },
  { name: 'end', at: 38, make: end },
];
// a piece of the film only needs the scenes it shows
for (const [i, c] of list.entries()) if (want ? want.includes(c.name) : c.at < to + .5 && (list[i + 1]?.at ?? 99) > from - .5) c.shot = await c.make(st);
st.cuts.push(...list.filter(c => c.shot));
// how much motion there is, so how many sub-frames a frame gets
const FAST = [[1.35, 2.05, 12], [2.05, 2.15, 6], [2.45, 2.62, 7], [2.75, 3.4, 9], [3.5, 4.02, 12], [4.3, 8, 7], [8, 8.6, 14], [8.6, 8.95, 8], [9.45, 10.1, 6], [10.95, 11.6, 6], [11.6, 12.3, 10], [13.9, 14.6, 10], [14.6, 14.7, 6], [15.1, 16.5, 9], [16.75, 17.4, 12], [17.4, 20, 8], [20, 20.8, 10], [21.2, 22.4, 8], [22.4, 24.1, 6], [24.45, 25.3, 7], [25.7, 26.5, 7], [26.4, 27.5, 6], [29, 29.95, 7], [30, 30.35, 9], [30.35, 31.2, 6], [31.9, 33.4, 6], [33.45, 33.98, 8], [33.98, 34.5, 14], [34.5, 35.68, 11], [35.68, 36.1, 16], [36.1, 36.8, 6], [36.94, 37.4, 16], [37.4, 37.65, 7], [37.75, 38.5, 10], [42, 42.6, 13], [42.6, 43.4, 9]];
const busy = t => Math.max(4, ...FAST.map(([a, b, n]) => t >= a && t < b ? n : 0));
window.film = { ready: true, dur: 46, busy, frame: st.frame, st, list };
