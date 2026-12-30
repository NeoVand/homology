// a needle longer than the box
import { type Shot, words, seg, lerp } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_box';
import { shots as M } from './_squares';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t1 = w("and look at what's") - 0.4, t0 = w("here's a box") - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1280, x = 730) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.stick, { a: 0, b: t0, plan: pl([0, 634], [t0, 643]), z: 0.95, y: 610, fin: 0 }),
	stick: film(S.stick, { a: t0, b: t1, plan: P, z: 0.95, y: 610, ts: 1 }),
	under: film(M.under, { a: t1, b: P.end, plan: P, z: 0.8, y: 700, ts: 0.95, fout: 0.5, text: (src, q) => { if (src.includes('sqrt')) q.y = 330; }, extra: mark(1290, 850) })
}; void seg; void lerp; void pl; void mark;
