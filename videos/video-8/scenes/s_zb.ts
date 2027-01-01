import { type Shot } from '../v1/eng';
import { V, seg } from './kit';
import { building } from './building';
import { qmark } from './qm';
export const shots: Record<string, Shot> = { zb: { a: 0, b: 60, async make(s) { const B = building(s), Q = qmark(s, 30); s.on((t) => { const v = Math.floor(t / 10), u = t % 10; s.orbit(-24, 7, 30, [0, 5.0, 0]); const all = v === 0 ? { built: [seg(u, 0, 3), seg(u, 3, 6), seg(u, 6, 8)], lit: [0, 0, 0] } : v === 1 ? { lit: [1, 1, 1], on: [1, 1, 1, 1, 1] } : v === 2 ? { built: [0, 0, 0], plan: [seg(u, 0, 3), seg(u, 2, 5), seg(u, 4, 6), 0] } : { built: [0, 0, 0], plan: [1, 1, 1, 0], take: u / 5 }; B.at(t, V(0, 0, 0), 0, 1, all); B.light(s.cam); Q.at(t, V(7, 0.0, 0), 2.6, 1); }); } } };
