// a ring that nobody drew
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_cloud';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('there are no lines') - 0.4, t1 = w('we start at zero') - 0.4, f = words('cloud');
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.cloud, { a: 0, b: t0, plan: pl([0, f("here's a cloud") + 1.5], [t0, f('there are no lines') - 0.5]), z: 0.9, y: 760, fin: 0, text: () => false }),
	cloud: film(S.cloud, { a: t0, b: t1, plan: P, z: 0.9, y: 760, ts: 1 }),
	grow: film(S.grow, { a: t1, b: P.end, plan: P, z: 0.9, y: 760, ts: 1, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
