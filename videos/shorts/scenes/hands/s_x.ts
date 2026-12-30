// count too much on purpose
import { type Shot, words, seg, lerp } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_shake';
import { shots as G } from './_bars';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('seven people meet') - 0.4, t1 = w('we can check it') - 0.4, t2 = w('and now all') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1280, x = 730) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(G.pairs, { a: 0, b: t0, plan: pl([0, 511], [t0, 519]), z: 0.9, y: 590, ts: 1, fin: 0 }),
	hands: film(S.hands, { a: t0, b: t1, plan: P, z: 0.9, y: 640, text: (_s, q) => { q.x = 480; q.y = 1190; } }),
	arrive: film(S.arrive, { a: t1, b: t2, plan: P, z: 0.84, y: 760, ts: 0.6, text: (_s, q) => { q.y = 1260; } }),
	pairs: film(G.pairs, { a: t2, b: P.end, plan: P, from: G.pairs.a - 4, to: G.pairs.b + 4, z: 0.9, y: 590, ts: 1, fout: 0.5, extra: mark(1290, 890) })
}; void seg; void lerp; void pl; void mark;
