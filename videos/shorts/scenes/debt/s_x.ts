// a theft that makes you richer
import { THREE, type Shot, words, seg, lerp } from '../v1/eng';
import { film, rise, type Plan } from '../v1/tall';
import { cornerMark } from '../v1/ergo';
import { shots as S } from './_coins';
import plan from './plan.json';
const P = plan as unknown as Plan, w = words('x'), t0 = w('think of coins') - 0.4, f = words('debt');
const pl = (...k: [number, number][]): Plan => ({ end: 0, parts: k.slice(1).map((q, i) => ({ at: [k[i][0], q[0]], film: [k[i][1], q[1]] })) }) as Plan;
/* the mark keeps the time of the short, whatever the film's clock does */ const mark = (y = 1290, x = 850) => (s: any, _F: any, now: any) => cornerMark({ layer: s.layer, on: (f: any) => s.on(() => f(now())) } as any, P.end - 2.7, 190, x, y, 2);
export const shots: Record<string, Shot> = {
	hook: film(S.debt, { a: 0, b: t0, plan: pl([0, f('takes away the debt') - 1.2], [t0, f('takes away the debt') + 3.2]), z: 1.08, y: 760, fin: 0, text: () => false }),
	debt: film(S.debt, { a: t0, b: P.end, plan: P, to: S.debt.b + 8, z: 1.08, y: 760, ts: 0.9, fout: 0.5, text: (src, q) => { if (src === '?') return false; if (src.startsWith('5')) { q.x = 480; q.y = 1210; } }, extra: mark() })
}; void seg; void lerp; void pl; void mark; void THREE; void rise;
