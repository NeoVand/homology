// seven never leaves out a day
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_steps';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), tse = words('star')('but nothing goes into seven'), t0 = w('walk around it') - 0.4, t1 = w('then try a clock') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.star, { a: 0, b: t0, plan: pl([0, 111.6], [t0, 120.4]), z: 0.95, y: 740, fin: 0, ts: 1 }),
	star: film(S.star, { a: t0, b: t1, plan: P, z: 0.95, y: 740, ts: 1 }),
	clock: film(S.clock, { a: t1, b: P.end, plan: P, to: S.clock.b + 14, z: (t) => lerp(0.9, 0.7, seg(t, tse - 1.1, tse + 0.2)), y: (t) => lerp(740, 720, seg(t, tse - 1.1, tse + 0.2)), ts: 0.92, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
