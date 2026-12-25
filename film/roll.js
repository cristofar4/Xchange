// The big silver coin rolls in from the right and wipes the picture as it comes. Two shots draw it at once, so it needs one set of rules.
import { lerp, clamp, E, hit } from './keys.js';
import { W, H, TALL } from './studio.js';
export const RC = TALL ? 400 : 405, XF = TALL ? 0 : 452, YF = TALL ? -150 : 0, AT = 36, V0 = 4000, X0 = W / 2 + RC + 60, FROM = AT - (X0 - XF) / V0, ANG = .72;
export const lineX = t => X0 - (t - FROM) * V0;
export const track = t => { const x = lineX(t); return { d: -x, on: t > FROM && x > -W / 2 - 60 }; };
export function place(c, t) { const q = t - AT; let x = q < 0 ? lineX(t) : XF; if (q >= 0) x = XF - 150 * Math.exp(-5.5 * q) * Math.sin(12 * q); c.position.set(x, YF, 60); c.scale.setScalar(RC); c.rotation.set(-.05, -.10 + .05 * Math.sin(t * 1.4), (XF - x) / RC); }
