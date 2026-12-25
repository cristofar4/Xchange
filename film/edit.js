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
const st = await studio(), rad = d => d * Math.PI / 180, want = Q.get('only')?.split(',');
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
for (const c of list) if (!want || want.includes(c.name)) c.shot = await c.make(st); st.cuts.push(...list.filter(c => c.shot));
window.film = { ready: true, dur: 46, frame: st.frame, st, list };
