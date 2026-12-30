// two pendulums, one torus
import { type Shot, words, seg, lerp } from '../v1/eng';
import { film, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_swing';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w("here's a pendulum") - 0.4, t1 = w('now hang a second') - 0.4;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
const mark = (y = 1280, x = 730) => (s: any, F: any) => cornerMark(s, F(P.end - 2.7), 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.torus, { a: 0, b: t0, plan: pl([0, 769], [t0, 774]), z: 1, y: 800, fin: 0 }),
	pendulum: film(S.pendulum, { a: t0, b: t1, plan: P, z: 1, y: 800 }),
	torus: film(S.torus, { a: t1, b: P.end, plan: P, to: S.torus.b + 12, z: 1, y: 800, fout: 0.5, extra: mark(1290, 850) })
}; void seg; void lerp; void pl; void mark;
