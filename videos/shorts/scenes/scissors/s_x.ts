// a number, found with a pair of scissors
import { type Shot, words, seg, lerp } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_cut';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('now take two') - 0.4, t1 = w("there's a beautiful") - 0.4, t2 = w("here's a sheet") - 0.4, t3 = w('why does that') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1280, x = 730) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.sheet, { a: 0, b: t0, plan: pl([0, 225.5], [t0, 232]), z: 0.72, y: 700, text: () => false, fin: 0 }),
	both: film(S.both, { a: t0, b: t1, plan: P, z: 0.54, x: 530, text: (_s, q) => { if (q.c) q.y = 1130; } }),
	euclid: film(S.euclid, { a: t1, b: t2, plan: P, z: 1, y: 720 }),
	sheet: film(S.sheet, { a: t2, b: t3, plan: P, z: 0.72, y: 660, text: (src, q) => { if (src.includes('gcd')) q.y = 1265; } }),
	same: film(S.same, { a: t3, b: P.end, plan: P, z: 0.6, x: 540, y: 600, fout: 0.5, ts: 1.15, text: (src, q) => { if (src.includes('gcd')) { q.x = 480; q.y = 1080; } }, extra: mark(1290, 850) })
}; void seg; void lerp; void pl; void mark;
