// twice around is nothing
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_bottle';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('this is the klein') - 0.4, t1 = w('with loops it can') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.klein, { a: 0, b: t0, plan: pl([0, 351.9], [t0, 360.2]), z: 0.95, y: 760, fin: 0, text: () => false }),
	klein: film(S.klein, { a: t0, b: t1, plan: P, z: 0.95, y: 760, text: () => false }),
	clock: film(S.clock, { a: t1, b: P.end, plan: P, to: S.clock.b + 4, z: 0.95, y: 760, fout: 0.5, text: () => false, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
