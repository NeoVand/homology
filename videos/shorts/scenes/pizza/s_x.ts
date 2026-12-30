// a pizza becomes a rectangle
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from '../v6/s_13';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('cut it into') - 0.4, pu = words('pizza')('and put them side by side');
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.slices, { a: 0, b: t0, plan: pl([0, 365.6], [t0, 366.5]), z: 1, y: 700, fin: 0, fout: 0 }),
	slices: film(S.slices, { a: t0, b: P.end, plan: P, to: S.slices.b - 0.8, z: (t) => lerp(1, 0.66, seg(t, pu - 0.6, pu + 1.6)), x: (t) => lerp(480, 505, seg(t, pu - 0.6, pu + 1.6)), y: 700, ts: 1, fin: 0, fout: 0.5, text: (src, q) => { if (src.includes('p{e}')) { q.x = 480; q.y = 1180; q.s = 108; } }, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
