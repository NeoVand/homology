// one point always stays
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_maps';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('take a disk') - 0.4, t1 = w('john nash') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.brouwer, { a: 0, b: t0, plan: pl([0, 412.6], [t0, 420.2]), z: 1, x: 960, y: 540, fin: 0, text: () => false }),
	brouwer: film(S.brouwer, { a: t0, b: t1, plan: P, z: 1, x: 960, y: 540, ts: 1, text: (src) => (src.includes('f(x)') ? false : undefined) }),
	nash: film(S.nash, { a: t1, b: P.end, plan: P, to: S.nash.b + 4, z: 1, x: 960, y: 540, ts: 1, fout: 0.5, text: (src) => (src.includes('p,q') ? false : undefined), extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
