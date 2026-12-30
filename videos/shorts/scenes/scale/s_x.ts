// who looks most like Descartes
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_tiles';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('start with a single') - 0.4, t1 = w("so let's go") - 0.4, t2 = w('look too closely') - 0.4, t3 = w('go through all') - 0.4, f = words('scale');
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.between, { a: 0, b: t0, plan: pl([0, f('so how closely') + 0.3], [t0, f('so how closely') + 5.2]), z: 0.69, y: 740, fin: 0, ts: 0.9 }),
	one: film(S.one, { a: t0, b: t1, plan: P, z: 0.66, y: 760, ts: 1 }),
	fine: film(S.fine, { a: t1, b: t2, plan: P, z: 0.66, y: 740, ts: 1, text: (src, q) => { if (src.includes('times')) { q.x = 480; q.y = 1200; } } }),
	between: film(S.between, { a: t2, b: t3, plan: P, z: 0.69, y: 740, ts: 0.9, text: () => false }),
	keep: film(S.keep, { a: t3, b: P.end, plan: P, to: S.keep.b, z: 0.58, y: 770, x: 470, ts: 1, fout: 0.5, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
