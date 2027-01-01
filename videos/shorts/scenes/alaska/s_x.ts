// why past Alaska?
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_flight';
import { shots as T } from './_string';
import { shots as B } from './_ball';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('on a ball the') - 0.35, t1 = w('pull a string') - 0.35, t2 = w('on a flight from') - 0.35, f = words('inside');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.flight, { a: 0, b: t0, plan: pl([0, f('on a flight from') + 0.6], [t0, f("or you'll wonder") + 0.5]), z: 0.92, x: 520, y: 740, fin: 0 }),
	ball: film(B.globe, { a: t0, b: t1, plan: P, to: words('worlds')("here's one of them") - 0.75, z: 0.92, x: 520, y: 740 }),
	string: film(T.flight, { a: t1, b: t2, plan: pl([t1, f("or you'll wonder") - 0.6], [w("and that's where"), f("or you'll wonder") + 1.9], [t2, f("or you'll wonder") + 2.6]), hold: 1, z: 0.92, x: 520, y: 740, fin: 0.18, fout: 0.18 }),
	flight: film(S.flight, { a: t2, b: P.end, plan: pl([t2, f('on a flight from') + 0.6], [w("or you'll wonder"), f("or you'll wonder")], [P.end, f("or you'll wonder") + P.end - w("or you'll wonder")]), z: 0.92, x: 520, y: 740, hold: 6, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
