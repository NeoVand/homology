// one walk, seen from three sides
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_coil';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('we take the circle') - 0.4, t1 = w('if you look at it from') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.sides, { a: 0, b: t0, plan: pl([0, 805.6], [t0, 820]), z: 0.74, y: 760, fin: 0, text: () => false }),
	spring: film(S.spring, { a: t0, b: t1, plan: P, z: 0.84, y: 760, ts: 1, text: (src, q) => { if (/^-?\d$/.test(src) && (q.s ?? 0) > 100) { q.x = 480; q.y = 1180; } } }),
	sides: film(S.sides, { a: t1, b: P.end, plan: P, to: S.sides.b - 0.8, z: 0.74, y: 760, ts: 1, fout: 0.5, text: (src, q) => { if (src.includes('2')) { q.x = 480; q.y = 1180; } }, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
