// everything inside cancels
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from '../v2/s_05';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('look at two') - 0.4, t1 = w('now take many') - 0.4, t2 = w('and what if they') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.many, { a: 0, b: t0, plan: pl([0, 212.8], [t0, 217.6]), z: 0.9, y: 760, fin: 0 }),
	two: film(S.two, { a: t0, b: t1, plan: P, z: 1, y: 760 }),
	many: film(S.many, { a: t1, b: t2, plan: P, z: 0.9, y: 760 }),
	closed: film(S.closed, { a: t2, b: P.end, plan: P, z: 0.95, y: 760, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
