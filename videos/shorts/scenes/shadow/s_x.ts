// what a shadow hides
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_floor';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('hold a cloud') - 0.4, t1 = w('so what does') - 0.4, t2 = w('turn it and') - 0.3, f = words('shadow');
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.height, { a: 0, b: t0, plan: pl([0, f('look at these two') + 1.4], [w("but they're nowhere") - 0.3, f('but up here') - 0.6], [t0, f('but up here') + 2.4]), z: 0.9, y: 760, fin: 0, ts: 1, text: (src) => (/sqrt/.test(src) ? false : undefined) }),
	floor: film(S.floor, { a: t0, b: t1, plan: P, z: 0.9, y: 760 }),
	height: film(S.height, { a: t1, b: t2, plan: P, to: S.height.b + 6, keys: [[t1, S.height.a + 0.7]], z: 0.9, y: 760, ts: 1, text: (src) => (/sqrt/.test(src) ? false : undefined) }),
	again: film(S.floor, { a: t2, b: P.end, plan: pl([t2, f('now turn it') - 0.2], [t2 + 3, f('and suddenly') + 1.6], [P.end + 5, f('and suddenly') + 2.6]), z: 0.9, y: 760, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
