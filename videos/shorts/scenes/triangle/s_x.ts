// why a triangle has 180 degrees
import { type Shot, words, seg, lerp } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_walk';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t1 = w('and what about') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1280, x = 730) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	around: film(S.around, { a: 0, b: t1, plan: P, z: 0.92, x: 720, y: 600, fin: 0 }),
	inside: film(S.inside, { a: t1, b: P.end, plan: P, to: S.inside.b + 6, z: 0.92, x: 720, y: 600, fout: 0.5, text: (src, q) => { if (src.includes('p{a}')) { q.x = 480; q.y = 1290; } }, extra: mark(1000, 850) })
}; void seg; void lerp; void pl; void mark;
