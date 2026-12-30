// the coin that turns twice
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_coin';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('these two coins') - 0.4, t1 = w('one turn because') - 0.4, t2 = w('in 1982 a question') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1290, x = 850) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.sat, { a: 0, b: t0, plan: pl([0, 1090.6], [w('all five were'), 1094.2], [t0, 1097.8]), z: 0.74, y: 600, fin: 0, ts: 1, text: (src) => (src === '1982' ? false : undefined) }),
	coin: film(S.coin, { a: t0, b: t1, plan: P, z: 0.86, y: 640, ts: 0.85 }),
	road: film(S.road, { a: t1, b: t2, plan: P, z: 0.8, y: 720, ts: 1 }),
	sat: film(S.sat, { a: t2, b: P.end, plan: P, to: S.sat.b - 0.8, z: 0.74, y: 600, ts: 1, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
