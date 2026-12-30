// the order of two turns
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_turns';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('with steps on') - 0.4, t1 = w('take a block') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.tip, { a: 0, b: t0, plan: pl([0, 137.3], [t0, 142]), z: 0.88, y: 740, fin: 0 }),
	order: film(S.order, { a: t0, b: t1, plan: P, keys: [[t0, S.order.a + 3.2]], z: 0.5, y: 700, ts: 1, text: (src, q) => { if (src.includes('cyc')) { q.x = 480; q.y = 1080; } } }),
	tip: film(S.tip, { a: t1, b: P.end, plan: P, to: S.tip.b + 6, z: 0.88, y: 740, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
