// tea or coffee? yes
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_tea';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('when we talk') - 0.4, t1 = w("on a page there's") - 0.4;/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	two: film(S.two, { a: 0, b: t0, plan: P, from: 1.35, z: 0.78, x: 540, y: 860, fin: 0 }),
	tidy: film(S.tidy, { a: t0, b: t1, plan: P, z: 0.78, x: 540, y: 860 }),
	agreed: film(S.agreed, { a: t1, b: P.end, plan: P, hold: 6, z: 0.76, y: 680, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
