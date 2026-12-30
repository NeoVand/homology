// a rope around the Earth, and a cat
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_rope';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('put a rope') - 0.4, tc = w('so yes') - 0.3, t1 = w('the way around is') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.cat, { a: 0, b: t0, plan: pl([0, 288.4], [t0, 291.6]), z: 0.8, y: 800, fin: 0, ts: 1 }),
	earth: film(S.earth, { a: t0, b: tc, plan: P, z: 0.92, y: 640, ts: 0.9 }),
	cat: film(S.cat, { a: tc, b: t1, plan: P, z: 0.8, y: 800, ts: 1, fin: 0 }),
	why: film(S.why, { a: t1, b: P.end, plan: P, keys: [[w('and what about') - 0.2, 309.2], [w('how far does') + 0.6, 310.5], [w("it's sixteen centimeters again") + 0.1, 311.4]], to: S.why.b - 0.9, z: 0.95, y: 640, ts: 0.92, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
