// Pictures of the molten coins, for the phone's screen and the page-like parts of the film.
import { IDS } from '../../src/coins.js';
const shots = {};
export const sprites = (base = '/film/img/coin-') => Promise.all(IDS.map(id => { const i = new Image(); i.src = `${base}${id}.webp`; return i.decode().then(() => { shots[id] = i; }); }));
export const sprite = id => shots[id];
// the picture carries a little ring on top, so it is drawn slightly bigger and lower than the disc itself
export const put = (x, id, X, Y, S) => { const im = shots[id]; if (im) x.drawImage(im, X - S * .164, Y - S * .2, S * 1.312, S * 1.312); };
