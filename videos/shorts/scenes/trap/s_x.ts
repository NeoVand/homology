// how to measure what no ruler fits
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_trap';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t1 = w('in 1424') - 0.4, t2 = w('it never ends') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	trap: film(S.trap, { a: 0, b: t1, plan: P, keys: [[0, S.trap.a + 1.4]], z: 0.76, y: 895, ts: 0.85, fin: 0, text: (src, q) => { if (src === 'Archimedes') q.y += 42; else if (src.startsWith('around 287')) q.y += 56; } }),
	kashi: film(S.kashi, { a: t1, b: t2, plan: P, z: 0.85, y: 700, ts: 0.66 }),
	digits: film(S.digits, { a: t2, b: P.end, plan: P, to: S.digits.b - 0.8, z: 0.62, y: 700, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
