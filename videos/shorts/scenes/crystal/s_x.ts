// a crystal that counts
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_steps';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('cool a very') - 0.4, t1 = w('and put it') - 0.3, t2 = w('they come from') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.hall, { a: 0, b: t0, plan: pl([0, 575.2], [t0, 581.6]), z: 1, x: 960, y: 540, ts: 1, fin: 0, text: (src) => (/sigma|frac/.test(src) ? false : undefined) }),
	thin: film(S.crystal2, { a: t0, b: t1, plan: P, z: 0.8, y: 700 }),
	hall: film(S.hall, { a: t1, b: t2, plan: P, z: 1, x: 960, y: 540, ts: 1, text: (src) => (/sigma|frac/.test(src) ? false : undefined) }),
	chern: film(S.chern, { a: t2, b: P.end, plan: P, to: S.chern.b + 5, z: 1, x: 960, y: 540, ts: 1, fout: 0.5, text: (src) => (!src.includes('<img') && /int|2016/.test(src) ? false : undefined), extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
