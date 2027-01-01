// a portrait begins in the middle of the picture and makes room when the next thing comes
import { seg, type Stage } from './kit';
export function slide(s: Stage, W: { q: { x: number } }[], T: number, d = 1.3, from = 960) { const X = W.map((o) => o.q.x); s.on((t) => { const e = seg(t, T, T + d); W.forEach((o, i) => (o.q.x = from + (X[i] - from) * e)); }); }
