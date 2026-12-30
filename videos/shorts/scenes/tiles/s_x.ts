// the most forgotten tiles
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from '../v2/s_08';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), w8 = words('bracket'), t1 = w('now make it a square') - 0.4, t2 = w('and if you forget') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	floor: film(S.floor, { a: 0, b: t1, plan: P, keys: [[0, S.floor.a + 1.0], [w('thirteen is ten') - 0.6, w8('thirteen is ten') - 0.6]], z: 0.93, y: 720, ts: 0.72, fin: 0, text: (src, q) => { if (src.length > 6) { q.x = 480; q.y = 1240; q.s = 56; } else q.s! *= 1.5; } }),
	square: film(S.square, { a: t1, b: t2, plan: P, z: 0.95, y: 700, ts: 0.95, text: (src, q) => { if (src.length > 6) { q.x = 480; q.y = 1240; q.s = 76; } } }),
	miss: film(S.floor, { a: t2, b: P.end, plan: P, to: S.floor.b + 6, z: 0.93, y: 720, ts: 0.78, fout: 0.5, text: (src, q) => { if (src.length > 6) { q.x = 480; q.y = 1240; q.s = 56; } else q.s! *= 1.4; }, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
