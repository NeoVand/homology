// a ball will never be a ring, and counting proves it
import { type Shot, words, seg, lerp } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as I } from './_many';
import { shots as E } from './_euler';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'),t1 = w('take a cube') - 0.4, t2 = w('draw a new edge') - 0.4, t3 = w('now cut a torus') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1280, x = 730) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	two: film(I.two, { a: 0, b: t1, plan: { ...P, parts: P.parts.slice(1, 2) }, z: 0.55, fin: 0 }),
	count: film(E.count, { a: t1, b: t2, plan: P, z: 1 }),
	cut: film(E.cut, { a: t2, b: t3, plan: P, z: 1, ts: 0.98, text: (src, q) => { if (src.includes('p{n}')) q.s = 74; } }),
	toruscut: film(E.toruscut, { a: t3, b: P.end, plan: P, z: 0.9, y: 700, to: E.toruscut.b + 4, fout: 0.5, extra: mark(1240, 800) })
}; void seg; void lerp; void pl; void mark;
