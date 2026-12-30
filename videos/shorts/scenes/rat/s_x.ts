// the torus in the brain of a rat
import { type Shot, words, seg, lerp } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_run';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('the rat runs') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1280, x = 730) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.rat, { a: 0, b: t0, plan: pl([0, 1141], [t0, 1144]), z: 0.98, y: 760, fin: 0, text: () => false }),
	rat: film(S.rat, { a: t0, b: P.end, plan: P, z: 0.98, y: 760, ts: 0.92, fout: 0.5, extra: mark(1290, 850) })
}; void seg; void lerp; void pl; void mark;
