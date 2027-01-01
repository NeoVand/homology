// three ways it can end
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_why';
import { say } from '../v1/tall';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('why is the street') - 0.35, t1 = w('mathematicians play') - 0.25, t2 = w('either it never') - 0.35, t3 = w('or it goes around') - 0.3, t4 = w("or there's a ground") - 0.3, t5 = w("and that's how mathematics") - 0.25, f = words('why');/** where a sign stood in the film, from where it stands now */ const fx = (q: any, X: number, z: number) => (q.x - X) / z + 960, fy = (q: any, Y: number, z: number) => (q.y - Y) / z + 540; void fx; void fy; void say;
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.endless, { a: 0, b: t0, plan: pl([0, f('it goes down and down') - 0.8], [t0, f('it goes down and down') + 3.6]), z: 1, x: 540, y: 780, fin: 0 }),
	child: film(S.child, { a: t0, b: t1, plan: P, from: 1.25, z: 1.8, x: (t) => 540 + (960 - lerp(lerp(lerp(545, 790, seg(t, 2.2, 5)), 950, seg(t, f('because the sun lifts') - 2, f('and why does the sun') + 1.2)), 1600, seg(t, f('until one of the') - 1.0, f('until one of the') + 0.9))) * 1.8, y: 960, fin: 0.3 }),
	game: film(S.descend, { a: t1, b: t2, plan: P, z: 0.9, x: 700, y: 780 }),
	endless: film(S.endless, { a: t2, b: t3, plan: P, z: 1, x: 540, y: 780 }),
	round: film(S.round, { a: t3, b: t4, plan: P, z: 0.9, x: 540, y: 740 }),
	floor: film(S.floor, { a: t4, b: t5, plan: P, z: 0.9, x: 540, y: 740 }),
	axiom: film(S.axiom, { a: t5, b: P.end, plan: pl([t5, f("and that's how mathematics") + 0.7], [w('it picks a few'), f('it picks a few')], [P.end, f('it picks a few') + P.end - w('it picks a few')]), z: 1, x: 480, y: 770, hold: 6, fout: 0.5, extra: mark(1290, 870) })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
