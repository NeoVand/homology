// the staircase that is only wrong as a whole
import { type Shot, words, seg, lerp } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as C } from './_co';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('every flight') - 0.35, t1 = w('nothing is wrong') - 0.4, t2 = w('the same thing happens') - 0.4, t3 = w('cohomology measures') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1280, x = 730) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(C.stairs, { a: 0, b: t0, plan: pl([0, 463], [t0, 468.4]), z: 1, x: 960, y: 540, fin: 0, text: () => false }),
	stairs: film(C.stairs, { a: t0, b: t1, plan: P, z: 1, x: 960, y: 540, ts: 1, text: (src, q) => { if (src.includes('hole{?}')) { q.x = 480; q.y = 1180; } } }),
	tribar: film(C.tribar, { a: t1, b: t2, plan: P, z: 1, x: 960, y: 540, text: (src) => (src.includes('hole{d}') ? false : undefined) }),
	sensors: film(C.sensors, { a: t2, b: t3, plan: P, z: 1, x: 960, y: 540, ts: 0.86 }),
	local: film(C.local, { a: t3, b: P.end, plan: P, to: C.local.b + 4, z: 0.95, y: 720, fout: 0.5, text: () => false, extra: mark(1290, 850) })
}; void seg; void lerp;
