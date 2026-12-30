// one sheet of glass, four curves
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_cut';
import { shots as O } from './_orbit';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('two cones') - 0.4, t1 = w('take a flat sheet') - 0.4, t2 = w('the greeks knew') - 0.4, f = words('conics');
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.tilt, { a: 0, b: t0, plan: pl([0, f('take a flat') + 2.4], [t0, f('and even steeper') + 3]), z: 0.71, y: 490, fin: 0, text: () => false }),
	cones: film(S.cones, { a: t0, b: t1, plan: P, z: 0.71, y: 490, text: () => false }),
	tilt: film(S.tilt, { a: t1, b: t2, plan: P, z: 0.71, y: 490 }),
	orbit: film(O.tilt, { a: t2, b: P.end, plan: pl([t2, f("that's the path of a comet") + 0.4], [P.end + 1, f("that's the path of a comet") + 0.4 + P.end + 1 - t2]), to: 700, z: 0.71, y: 490, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
