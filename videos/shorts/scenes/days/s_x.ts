// what day is it in two to the hundred days
import { type Shot, words, seg, lerp } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as A } from './_road';
import { shots as B } from '../v3/s_02';
import { shots as H } from './_ring';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), w3 = words('open'), t1 = w('a week is a ring') - 0.4, t2 = w('in one day') - 0.4, t3 = w('but wait') - 0.4, t4 = w('so the steps go around') - 0.4, t5 = w('the sun will be') - 0.5;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1280, x = 730) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	huge: film(A.huge, { a: 0, b: t1, plan: P, keys: [[0, A.huge.a + 1.3], [w("that's a number") - 1, w3('a number with') - 1.4]], z: 0.8, y: 640, ts: 1, text: (src, q) => { if (src.includes('gathered')) { q.y = 620; } else q.y = 370; }, fin: 0 }),
	wind: film(B.wind, { a: t1, b: t2, plan: P, z: 0.95, y: 720 }),
	double: film(H.double, { a: t2, b: t3, plan: P, z: 0.9, y: 610, ts: 1 }),
	but: film(H.but, { a: t3, b: t4, plan: P, z: 0.88, x: 590, y: 700, text: (src, q) => { if (src.includes('equiv')) return false; q.x = 480; q.y = 1200; } }),
	gears: film(H.gears, { a: t4, b: t5, plan: P, z: 0.7, y: 720, ts: 1, text: (src, q) => { if (src.includes('cdot')) q.y = 1290; } }),
	answer: film(H.answer, { a: t5, b: P.end, plan: P, to: H.answer.b + 4, z: 0.95, y: 760, fout: 0.5, text: (src) => (src.includes('equiv') ? false : undefined), extra: mark(1290, 850) })
}; void seg; void lerp; void pl; void mark;
