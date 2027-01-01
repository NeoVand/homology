// he was only curious
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_space';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), h1 = w('and sixty years later einstein') - 0.25, t0 = w('in 1854') - 0.35, t1 = w('and sixty years later albert') - 0.2, f = words('inside');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	he: film(S.riemann, { a: 0, b: h1, plan: pl([0, f('back then that was') - 1.4], [h1, f('back then that was') + 0.2]), z: 0.95, x: 530, y: 740, fin: 0, fout: 0.2 }),
	needed: film(S.einstein, { a: h1, b: t0, plan: pl([h1, f('so light that passes') - 0.2], [t0, f('has to take a') + 2]), z: 0.95, x: 530, y: 740, fin: 0.2 }),
	riemann: film(S.riemann, { a: t0, b: t1, plan: P, z: 0.95, x: 530, y: 740 }),
	einstein: film(S.einstein, { a: t1, b: P.end, plan: pl([t1, f('needed exactly that') - 0.3], [w('the sun bends'), f('the sun bends')], [P.end, f('the sun bends') + P.end - w('the sun bends')]), z: 0.95, x: 530, y: 740, hold: 6, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
