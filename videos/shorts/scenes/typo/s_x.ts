// the button that is a typo
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_bow';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('in india') - 0.4, t1 = w('so the most famous') - 0.4, fl = words('sine')('somebody translated');
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.typo, { a: 0, b: t0, plan: pl([0, 694.2], [t0, 699]), z: 0.95, y: 760, fin: 0, ts: 1 }),
	bow: film(S.bow, { a: t0, b: t1, plan: P, z: (t) => lerp(0.9, 0.74, seg(t, fl - 0.2, fl + 1)), y: 570, ts: 1 }),
	typo: film(S.typo, { a: t1, b: P.end, plan: P, to: S.typo.b - 0.8, z: 0.95, y: 760, ts: 1, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
